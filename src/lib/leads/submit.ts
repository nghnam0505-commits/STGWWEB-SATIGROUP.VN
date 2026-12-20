import { createHash } from 'crypto'
import type { Payload } from 'payload'

import { hit } from './rateLimit'
import { checkFiles, MIN_FILL_MS, parseLeadForm, type LeadErrors } from './validate'
import { scanBuffer } from './virusScan'

export type LeadResult = { ok: true; code: string } | { ok: false; errors: LeadErrors }

export const hashIp = (ip: string) =>
  createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${ip}`)
    .digest('hex')
    .slice(0, 32)

const fakeCode = () => `RFQ-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

/** Xử lý form khách gửi: chống spam, kiểm tra dữ liệu & file, lưu yêu cầu. Email gửi trong hook của collection. */
export async function submitLead(payload: Payload, fd: FormData, meta: { ip: string; userAgent?: string; now?: number }): Promise<LeadResult> {
  const now = meta.now ?? Date.now()
  // Bẫy bot: trường ẩn bị điền hoặc gửi quá nhanh → giả vờ thành công, không lưu
  const honeypot = fd.get('website')
  const startedAt = Number(fd.get('startedAt'))
  if ((typeof honeypot === 'string' && honeypot.trim()) || (Number.isFinite(startedAt) && startedAt > 0 && now - startedAt < MIN_FILL_MS)) {
    payload.logger.info('Chặn form nghi spam (honeypot/thời gian)')
    return { ok: true, code: fakeCode() }
  }

  const ipHash = hashIp(meta.ip || 'unknown')
  if (!hit(ipHash, now)) {
    return { ok: false, errors: { form: 'Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau ít phút hoặc gọi hotline.' } }
  }

  const { data, errors } = parseLeadForm(fd)

  const rawFiles = fd.getAll('files').filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f)
  const loaded = await Promise.all(rawFiles.map(async (f) => ({ name: f.name, size: f.size, bytes: new Uint8Array(await f.arrayBuffer()) })))
  const checked = checkFiles(loaded)
  if (checked.error) errors.files = checked.error
  if (data.type === 'boq' && checked.files.length === 0 && !errors.files) errors.files = 'Vui lòng đính kèm file BOQ hoặc bản vẽ.'

  if (Object.keys(errors).length) return { ok: false, errors }

  // Quét virus (nếu đã cấu hình ClamAV). Nhiễm → từ chối; ClamAV lỗi → vẫn nhận nhưng ghi log
  for (const f of checked.files) {
    const scan = await scanBuffer(f.data)
    if (scan.status === 'infected') {
      payload.logger.warn({ signature: scan.signature }, 'Chặn file nhiễm mã độc từ form khách')
      return { ok: false, errors: { files: `File "${f.name}" không an toàn và đã bị từ chối.` } }
    }
    if (scan.status === 'error') payload.logger.error({ message: scan.message }, 'Không quét được virus file khách gửi')
  }

  // Chỉ giữ liên kết tới sản phẩm/giải pháp đang công khai
  const productIds = [...new Set(data.items.map((i) => i.product).filter(Boolean))] as string[]
  const visible = productIds.length
    ? new Set(
        (await payload.find({ collection: 'products', where: { id: { in: productIds } }, overrideAccess: false, limit: productIds.length, depth: 0, select: {} })).docs.map((d) => d.id),
      )
    : new Set<string>()
  let solution = data.solution
  if (solution) {
    const s = await payload.find({ collection: 'solutions', where: { id: { equals: solution } }, overrideAccess: false, limit: 1, depth: 0, select: {} })
    if (!s.docs.length) solution = undefined
  }

  const fileIds: string[] = []
  try {
    for (const f of checked.files) {
      const doc = await payload.create({ collection: 'rfq-files', data: {}, file: { data: f.data, mimetype: f.mimetype, name: f.name, size: f.size }, overrideAccess: true })
      fileIds.push(doc.id)
    }
    const doc = await payload.create({
      collection: 'rfq-requests',
      overrideAccess: true,
      data: {
        type: data.type,
        status: 'new',
        name: data.name,
        company: data.company,
        phone: data.phone,
        email: data.email,
        taxCode: data.taxCode,
        province: data.province,
        message: data.message,
        solution,
        items: data.items.map((i) => ({ model: i.model, quantity: i.quantity, note: i.note, product: i.product && visible.has(i.product) ? i.product : undefined })),
        files: fileIds,
        sourceUrl: data.sourceUrl,
        consentAt: new Date(now).toISOString(),
        ipHash,
        userAgent: meta.userAgent?.slice(0, 300),
      },
    })
    return { ok: true, code: doc.code! }
  } catch (err) {
    payload.logger.error({ err }, 'Lưu yêu cầu khách gửi thất bại')
    if (fileIds.length) await payload.delete({ collection: 'rfq-files', where: { id: { in: fileIds } }, overrideAccess: true }).catch(() => undefined)
    return { ok: false, errors: { form: 'Chưa gửi được yêu cầu do lỗi hệ thống. Vui lòng thử lại hoặc gọi hotline.' } }
  }
}
