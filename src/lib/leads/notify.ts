import type { PayloadRequest } from 'payload'

import { LEAD_TYPES } from './validate'

type LeadDoc = {
  id: string
  code?: string | null
  type: string
  name: string
  company?: string | null
  phone: string
  email: string
  taxCode?: string | null
  province?: string | null
  message?: string | null
  items?: { model: string; quantity?: number | null; note?: string | null }[] | null
  files?: unknown[] | null
  sourceUrl?: string | null
}

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const notifyRecipient = () => process.env.RFQ_NOTIFY_EMAIL || 'admin@satigroup.vn'

const typeLabel = (t: string) => LEAD_TYPES.find((x) => x.value === t)?.label ?? t

export function buildStaffEmail(doc: LeadDoc, serverUrl: string) {
  const rows: [string, unknown][] = [
    ['Mã', doc.code],
    ['Loại', typeLabel(doc.type)],
    ['Họ tên', doc.name],
    ['Công ty', doc.company],
    ['Điện thoại', doc.phone],
    ['Email', doc.email],
    ['MST', doc.taxCode],
    ['Tỉnh/TP', doc.province],
    ['Gửi từ trang', doc.sourceUrl],
    ['File đính kèm', doc.files?.length ? `${doc.files.length} file` : ''],
  ]
  const items = (doc.items ?? [])
    .map((i) => `<tr><td>${esc(i.model)}</td><td style="text-align:right">${esc(i.quantity ?? 1)}</td><td>${esc(i.note)}</td></tr>`)
    .join('')
  const link = `${serverUrl.replace(/\/$/, '')}/admin/collections/rfq-requests/${doc.id}`
  const html = `<h2>${esc(typeLabel(doc.type))} mới – ${esc(doc.code)}</h2>
<table cellpadding="4">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`)
    .join('')}</table>
${doc.message ? `<p><b>Nội dung:</b><br>${esc(doc.message).replace(/\n/g, '<br>')}</p>` : ''}
${items ? `<table border="1" cellpadding="4" style="border-collapse:collapse"><tr><th>Model</th><th>SL</th><th>Ghi chú</th></tr>${items}</table>` : ''}
<p><a href="${esc(link)}">Mở yêu cầu trong trang quản trị</a></p>`
  return { subject: `[SatiGroup] ${typeLabel(doc.type)} ${doc.code} – ${doc.name}${doc.company ? ` (${doc.company})` : ''}`, html }
}

export function buildCustomerEmail(doc: LeadDoc, hotline: string) {
  const html = `<p>Chào ${esc(doc.name)},</p>
<p>SatiGroup đã nhận ${esc(typeLabel(doc.type).toLowerCase())} của bạn với mã <b>${esc(doc.code)}</b>.
Bộ phận kinh doanh sẽ liên hệ lại trong giờ làm việc.</p>
<p>Cần hỗ trợ gấp, vui lòng gọi hotline <b>${esc(hotline)}</b> và đọc mã yêu cầu.</p>
<p>Trân trọng,<br>Công ty Cổ phần SatiGroup</p>`
  return { subject: `SatiGroup đã nhận yêu cầu ${doc.code}`, html }
}

/** Gửi email cho bộ phận kinh doanh và email xác nhận cho khách. Lỗi gửi không làm mất yêu cầu. */
export async function notifyNewLead(req: PayloadRequest, doc: LeadDoc) {
  const { payload } = req
  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, req }).catch(() => null)
  const hotline = (settings as { hotline?: string } | null)?.hotline || '0901.800.118'

  const staff = buildStaffEmail(doc, serverUrl)
  await payload.sendEmail({ to: notifyRecipient(), replyTo: doc.email, ...staff })
  const customer = buildCustomerEmail(doc, hotline)
  await payload.sendEmail({ to: doc.email, ...customer }).catch((err: unknown) => payload.logger.warn({ err }, 'Không gửi được email xác nhận cho khách'))

  await payload.update({
    collection: 'rfq-requests',
    id: doc.id,
    data: { notifiedAt: new Date().toISOString() },
    overrideAccess: true,
    context: { skipNotify: true },
    req,
  })
}
