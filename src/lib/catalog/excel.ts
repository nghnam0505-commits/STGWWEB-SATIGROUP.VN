import ExcelJS from 'exceljs'
import { commitTransaction, initTransaction, killTransaction, type Payload, type PayloadRequest } from 'payload'

import { roleOf } from '@/access'
import { can } from '@/access/roles'
import type { Product, SpecDefinition } from '@/payload-types'

import { PRICE_DISPLAYS } from './constants'
import { parseCsv } from './csv'
import { normalizeModel, slugify } from './normalize'

/**
 * Import / export sản phẩm bằng Excel.
 * Quy tắc an toàn:
 * - Import KHÔNG đổi trạng thái xác minh / công khai. Sản phẩm mới luôn là "Chờ xác minh" + "Nháp".
 * - Thông số nhập từ Excel luôn ở trạng thái "chưa xác minh" (kỹ thuật xác minh trong admin).
 * - Dòng trùng sản phẩm đã xác minh bị bỏ qua, trừ khi người import xác nhận ghi đè.
 * - Mỗi lần ghi lưu ảnh chụp dữ liệu cũ để rollback.
 */

export const BASE_COLUMNS = [
  { key: 'product_code', header: 'product_code', note: 'Mã SatiGroup. Để trống khi thêm mới (hệ thống tự sinh). Có giá trị = cập nhật sản phẩm đó.' },
  { key: 'brand', header: 'brand', note: 'Tên thương hiệu đã có trong hệ thống (bắt buộc).' },
  { key: 'manufacturer_model', header: 'manufacturer_model', note: 'Model gốc của hãng, giữ nguyên (bắt buộc).' },
  { key: 'name', header: 'name', note: 'Tên hiển thị. Để trống = "Hãng + Model".' },
  { key: 'category_code', header: 'category_code', note: 'Mã danh mục, ví dụ NET, SRV, UPS (bắt buộc khi thêm mới).' },
  { key: 'model_kind', header: 'model_kind', note: 'model hoặc family_or_series.' },
  { key: 'short_description', header: 'short_description', note: 'Mô tả ngắn.' },
  { key: 'warranty', header: 'warranty', note: 'Chỉ điền khi đã có thông tin chính thức.' },
  { key: 'price_display', header: 'price_display', note: 'request_quote | public | project.' },
  { key: 'public_price_vnd', header: 'public_price_vnd', note: 'Giá công khai (VND, > 0). Để trống = không đổi.' },
] as const

const SPEC_PREFIX = 'spec.'
const MAX_ROWS = 2000
export const MAX_FILE_BYTES = 5 * 1024 * 1024

export type PlanAction = 'create' | 'update' | 'unchanged' | 'skip_verified' | 'error'
export type PlanRow = {
  row: number
  action: PlanAction
  productId?: string
  productCode?: string
  label: string
  messages: string[]
  data?: Record<string, unknown>
  price?: number
}

type Ctx = {
  brands: Map<string, { id: string; name: string }>
  categories: Map<string, { id: string; code: string; specIds: Set<string> }>
  specs: Map<string, SpecDefinition>
}

async function loadContext(payload: Payload): Promise<Ctx> {
  const [brands, cats, specs] = await Promise.all([
    payload.find({ collection: 'brands', pagination: false, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'categories', pagination: false, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'spec-definitions', pagination: false, depth: 0, overrideAccess: true }),
  ])
  const categories = new Map<string, { id: string; code: string; specIds: Set<string> }>()
  for (const c of cats.docs) {
    const v = { id: c.id, code: c.code ?? '', specIds: new Set((c.specDefinitions ?? []).map((s) => String(typeof s.definition === 'object' ? s.definition.id : s.definition))) }
    if (c.code) categories.set(c.code.toUpperCase(), v)
    categories.set(c.slug.toUpperCase(), v)
  }
  return {
    brands: new Map(brands.docs.map((b) => [normalizeModel(b.name), { id: b.id, name: b.name }])),
    categories,
    specs: new Map(specs.docs.map((s) => [s.key, s])),
  }
}

// ---------- Đọc file ----------

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return ''
  if (typeof v === 'object') {
    if ('richText' in v) return v.richText.map((t) => t.text).join('')
    if ('text' in v && typeof v.text === 'string') return v.text
    if ('result' in v) return v.result == null ? '' : String(v.result)
    if (v instanceof Date) return v.toISOString()
  }
  return String(v)
}

/** Đọc .xlsx (sheet đầu tiên) hoặc .csv thành mảng dòng {header: giá trị} */
export async function readRows(buffer: Buffer, fileName: string): Promise<Record<string, string>[]> {
  if (/\.csv$/i.test(fileName)) return parseCsv(buffer.toString('utf8'))
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(buffer as unknown as ArrayBuffer)
  const ws = wb.worksheets[0]
  if (!ws) return []
  const headers: string[] = []
  ws.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => {
    headers[col] = cellText(cell.value).trim()
  })
  const rows: Record<string, string>[] = []
  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r)
    const rec: Record<string, string> = {}
    let any = false
    headers.forEach((h, col) => {
      if (!h) return
      const t = cellText(row.getCell(col).value).trim()
      rec[h] = t
      if (t) any = true
    })
    if (any) rows.push(rec)
  }
  return rows
}

// ---------- Chuyển giá trị thông số ----------

type SpecRow = NonNullable<Product['specifications']>[number]

export function parseSpecCell(def: Pick<SpecDefinition, 'dataType' | 'options'>, raw: string): { value?: Partial<SpecRow>; error?: string } {
  const s = raw.trim()
  const num = (x: string) => {
    const n = Number(x.replace(/\s/g, '').replace(',', '.'))
    return Number.isFinite(n) ? n : null
  }
  const allowed = (def.options ?? []).map((o) => o.value)
  switch (def.dataType) {
    case 'number': {
      const n = num(s)
      return n == null ? { error: `"${s}" không phải số` } : { value: { valueNumber: n } }
    }
    case 'range': {
      const m = s.split(/\s*[-–~]\s*/)
      const a = num(m[0] ?? '')
      const b = m[1] != null ? num(m[1]) : a
      return a == null || b == null ? { error: `"${s}" không phải khoảng số (vd 100-240)` } : { value: { valueNumber: a, valueNumberMax: b } }
    }
    case 'boolean': {
      const t = s.toLowerCase()
      if (['1', 'true', 'yes', 'có', 'co', 'x'].includes(t)) return { value: { valueBool: true } }
      if (['0', 'false', 'no', 'không', 'khong'].includes(t)) return { value: { valueBool: false } }
      return { error: `"${s}" không phải Có/Không` }
    }
    case 'enum':
    case 'multi_enum': {
      const vals = def.dataType === 'enum' ? [s] : s.split(/\s*[;,]\s*/).filter(Boolean)
      const bad = allowed.length ? vals.filter((v) => !allowed.includes(v)) : []
      if (bad.length) return { error: `giá trị "${bad.join(', ')}" không nằm trong danh sách cho phép (${allowed.join(', ')})` }
      return { value: { valueOptions: vals } }
    }
    default:
      return { value: { valueText: s } }
  }
}

const sameSpec = (a: Partial<SpecRow>, b: Partial<SpecRow>) =>
  (a.valueText ?? null) === (b.valueText ?? null) &&
  (a.valueNumber ?? null) === (b.valueNumber ?? null) &&
  (a.valueNumberMax ?? null) === (b.valueNumberMax ?? null) &&
  (a.valueBool ?? null) === (b.valueBool ?? null) &&
  JSON.stringify(a.valueOptions ?? []) === JSON.stringify(b.valueOptions ?? [])

const idOf = (v: unknown) => (v && typeof v === 'object' ? String((v as { id: string }).id) : v == null ? null : String(v))

// ---------- Lập kế hoạch (xem trước) ----------

export async function planImport(
  payload: Payload,
  rows: Record<string, string>[],
  opts: { overwriteVerified?: boolean; canPrice?: boolean } = {},
): Promise<PlanRow[]> {
  if (rows.length > MAX_ROWS) throw new Error(`File có ${rows.length} dòng, tối đa ${MAX_ROWS} dòng mỗi lần import.`)
  const ctx = await loadContext(payload)
  const existing = await payload.find({ collection: 'products', pagination: false, depth: 0, overrideAccess: true, locale: 'vi' })
  const byCode = new Map(existing.docs.filter((p) => p.productCode).map((p) => [p.productCode!.toUpperCase(), p]))
  const byKey = new Map(existing.docs.map((p) => [`${idOf(p.brand)}|${p.modelNormalized}`, p]))
  const seen = new Map<string, number>()
  const plan: PlanRow[] = []

  rows.forEach((r, i) => {
    const rowNo = i + 2 // dòng 1 là tiêu đề
    const msgs: string[] = []
    const model = (r.manufacturer_model ?? '').trim()
    const brandName = (r.brand ?? '').trim()
    const code = (r.product_code ?? '').trim().toUpperCase()
    const label = [brandName, model].filter(Boolean).join(' ') || code || `Dòng ${rowNo}`
    const fail = (m: string) => plan.push({ row: rowNo, action: 'error', label, messages: [...msgs, m] })

    if (!model) return fail('Thiếu manufacturer_model.')
    if (!brandName) return fail('Thiếu brand.')
    const brand = ctx.brands.get(normalizeModel(brandName))
    if (!brand) return fail(`Thương hiệu "${brandName}" chưa có trong hệ thống. Tạo thương hiệu trong admin trước.`)

    const key = `${brand.id}|${normalizeModel(model)}`
    if (seen.has(key)) return fail(`Trùng với dòng ${seen.get(key)} trong cùng file.`)
    seen.set(key, rowNo)

    let current = code ? byCode.get(code) : undefined
    if (code && !current) return fail(`Không tìm thấy product_code ${code}.`)
    const byModel = byKey.get(key)
    if (current && byModel && byModel.id !== current.id) return fail(`Model này đã thuộc sản phẩm khác (${byModel.productCode}).`)
    current = current ?? byModel
    if (current && normalizeModel(current.manufacturerModel) !== normalizeModel(model)) {
      return fail(`Không đổi model qua import (hiện tại: ${current.manufacturerModel}).`)
    }
    if (current && idOf(current.brand) !== brand.id) return fail('Không đổi thương hiệu qua import.')

    const data: Record<string, unknown> = {}
    const catCode = (r.category_code ?? '').trim().toUpperCase()
    let categoryId = current ? idOf(current.primaryCategory) : null
    if (catCode) {
      const cat = ctx.categories.get(catCode)
      if (!cat) return fail(`Danh mục "${catCode}" không tồn tại.`)
      if (cat.id !== categoryId) data.primaryCategory = cat.id
      categoryId = cat.id
    } else if (!current) return fail('Thiếu category_code cho sản phẩm mới.')

    const setText = (col: string, field: keyof Product, max = 2000) => {
      const v = (r[col] ?? '').trim()
      if (!v) return
      if (v.length > max) msgs.push(`${col} dài quá ${max} ký tự, đã cắt bớt.`)
      const val = v.slice(0, max)
      if (!current || (current[field] ?? '') !== val) data[field] = val
    }
    setText('name', 'name', 200)
    setText('short_description', 'shortDescription')
    setText('warranty', 'warranty', 200)

    const mk = (r.model_kind ?? '').trim()
    if (mk) {
      if (mk !== 'model' && mk !== 'family_or_series') return fail('model_kind chỉ nhận "model" hoặc "family_or_series".')
      if (!current || current.modelKind !== mk) data.modelKind = mk
    }
    const pd = (r.price_display ?? '').trim()
    if (pd) {
      if (!PRICE_DISPLAYS.some((x) => x.value === pd)) return fail('price_display chỉ nhận request_quote | public | project.')
      if (!current || current.priceDisplay !== pd) data.priceDisplay = pd
    }

    let price: number | undefined
    const pr = (r.public_price_vnd ?? '').replace(/[.\s,đ]/g, '')
    if (pr) {
      const n = Number(pr)
      if (!Number.isFinite(n) || n <= 0) return fail('public_price_vnd phải là số > 0 (không nhập 0).')
      if (!opts.canPrice) return fail('Bạn không có quyền nhập giá.')
      price = Math.round(n)
    }

    // Thông số
    const catSpecs = categoryId ? [...ctx.categories.values()].find((c) => c.id === categoryId)?.specIds : undefined
    const specs: SpecRow[] = (current?.specifications ?? []).map((s) => ({ ...s, definition: idOf(s.definition)! }))
    let specChanged = false
    for (const [col, raw] of Object.entries(r)) {
      if (!col.startsWith(SPEC_PREFIX) || !raw.trim()) continue
      const def = ctx.specs.get(col.slice(SPEC_PREFIX.length))
      if (!def) {
        msgs.push(`Cột ${col}: không có thông số này, bỏ qua.`)
        continue
      }
      if (catSpecs && !catSpecs.has(def.id)) msgs.push(`Cột ${col}: thông số không thuộc bộ thông số của danh mục.`)
      const parsed = parseSpecCell(def, raw)
      if (parsed.error) return fail(`Cột ${col}: ${parsed.error}`)
      const idx = specs.findIndex((s) => s.definition === def.id && !s.variant)
      if (idx >= 0 && sameSpec(specs[idx], parsed.value!)) continue
      const next: SpecRow = { definition: def.id, verified: false, ...parsed.value }
      if (idx >= 0) specs[idx] = next
      else specs.push(next)
      specChanged = true
    }
    if (specChanged) data.specifications = specs.map(({ id: _id, ...rest }) => rest)

    if (!current) {
      data.brand = brand.id
      data.manufacturerModel = model
      data.primaryCategory = categoryId
      data.name ??= `${brand.name} ${model}`
      data.slug = slugify(`${brand.name} ${model}`)
      data.verificationStatus = 'pending_verification'
      data.publishStatus = 'draft'
      plan.push({ row: rowNo, action: 'create', label, messages: msgs, data, price })
      return
    }

    const changed = Object.keys(data).length > 0 || price !== undefined
    if (!changed) {
      plan.push({ row: rowNo, action: 'unchanged', productId: current.id, productCode: current.productCode ?? undefined, label, messages: msgs })
      return
    }
    if (current.verificationStatus === 'verified' && !opts.overwriteVerified) {
      plan.push({
        row: rowNo,
        action: 'skip_verified',
        productId: current.id,
        productCode: current.productCode ?? undefined,
        label,
        messages: [...msgs, 'Sản phẩm đã xác minh: bỏ qua. Chọn "Cho phép ghi đè sản phẩm đã xác minh" nếu chắc chắn.'],
      })
      return
    }
    plan.push({ row: rowNo, action: 'update', productId: current.id, productCode: current.productCode ?? undefined, label, messages: msgs, data, price })
  })
  return plan
}

export function summarize(plan: PlanRow[]) {
  const c = (a: PlanAction) => plan.filter((p) => p.action === a).length
  return { create: c('create'), update: c('update'), unchanged: c('unchanged'), skip_verified: c('skip_verified'), error: c('error'), total: plan.length }
}

// ---------- Ghi dữ liệu ----------

type Snapshot = {
  created: string[]
  updated: { id: string; before: Record<string, unknown> }[]
  pricesCreated: string[]
  pricesUpdated: { id: string; amount: number }[]
}

const SNAP_FIELDS = ['name', 'primaryCategory', 'modelKind', 'shortDescription', 'warranty', 'priceDisplay', 'specifications'] as const

async function upsertPublicPrice(req: PayloadRequest, productId: string, amount: number, snap: Snapshot) {
  const { payload } = req
  const variant = (
    await payload.find({ collection: 'product-variants', where: { and: [{ product: { equals: productId } }, { isDefault: { equals: true } }] }, limit: 1, depth: 0, overrideAccess: true, req })
  ).docs[0]
  if (!variant) throw new Error('Sản phẩm không có biến thể mặc định.')
  const existing = (
    await payload.find({ collection: 'product-prices', where: { and: [{ variant: { equals: variant.id } }, { priceType: { equals: 'public' } }] }, sort: '-createdAt', limit: 1, depth: 0, overrideAccess: true, req })
  ).docs[0]
  if (existing) {
    if (existing.amount === amount) return
    snap.pricesUpdated.push({ id: existing.id, amount: existing.amount })
    await payload.update({ collection: 'product-prices', id: existing.id, data: { amount }, overrideAccess: false, user: req.user, req })
  } else {
    const created = await payload.create({
      collection: 'product-prices',
      data: { variant: variant.id, priceType: 'public', amount, currency: 'VND', vatIncluded: true, note: 'Import Excel' },
      overrideAccess: false,
      user: req.user,
      req,
    })
    snap.pricesCreated.push(created.id)
  }
}

/** Ghi toàn bộ trong 1 transaction: lỗi ở bất kỳ dòng nào → không ghi gì */
export async function commitImport(req: PayloadRequest, plan: PlanRow[], fileName: string) {
  const { payload } = req
  const snap: Snapshot = { created: [], updated: [], pricesCreated: [], pricesUpdated: [] }
  const shouldCommit = await initTransaction(req)
  try {
    for (const p of plan) {
      if (p.action === 'create') {
        const doc = await payload.create({ collection: 'products', data: p.data as never, overrideAccess: false, user: req.user, req, locale: 'vi' })
        snap.created.push(doc.id)
        p.productId = doc.id
        p.productCode = doc.productCode ?? undefined
        if (p.price) await upsertPublicPrice(req, doc.id, p.price, snap)
      } else if (p.action === 'update' && p.productId) {
        const before = await payload.findByID({ collection: 'products', id: p.productId, depth: 0, overrideAccess: true, req, locale: 'vi' })
        const keep: Record<string, unknown> = {}
        for (const f of SNAP_FIELDS) keep[f] = f === 'primaryCategory' ? idOf(before[f]) : (before[f] ?? null)
        snap.updated.push({ id: p.productId, before: keep })
        if (p.data && Object.keys(p.data).length) {
          await payload.update({ collection: 'products', id: p.productId, data: p.data as never, overrideAccess: false, user: req.user, req, locale: 'vi' })
        }
        if (p.price) await upsertPublicPrice(req, p.productId, p.price, snap)
      }
    }
    const s = summarize(plan)
    const batch = await payload.create({
      collection: 'import-batches',
      overrideAccess: true,
      req,
      data: {
        fileName,
        status: 'committed',
        summary: `Thêm ${s.create}, cập nhật ${s.update}, không đổi ${s.unchanged}, bỏ qua (đã xác minh) ${s.skip_verified}, lỗi ${s.error}`,
        rows: plan.map(({ data: _d, ...rest }) => rest),
        snapshot: snap,
        createdBy: req.user?.id,
      },
    })
    if (shouldCommit) await commitTransaction(req)
    return batch
  } catch (e) {
    if (shouldCommit) await killTransaction(req)
    throw e
  }
}

/** Hoàn tác một lô import: xóa sản phẩm/giá đã tạo, khôi phục dữ liệu cũ */
export async function rollbackBatch(req: PayloadRequest, batchId: string) {
  const { payload } = req
  const batch = await payload.findByID({ collection: 'import-batches', id: batchId, overrideAccess: true, req })
  if (batch.status !== 'committed') throw new Error('Lô này đã được rollback trước đó.')
  const snap = batch.snapshot as Snapshot
  const shouldCommit = await initTransaction(req)
  try {
    for (const id of snap.pricesCreated) {
      await payload.delete({ collection: 'product-prices', where: { id: { equals: id } }, overrideAccess: true, req })
    }
    for (const p of snap.pricesUpdated) {
      await payload.update({ collection: 'product-prices', where: { id: { equals: p.id } }, data: { amount: p.amount }, overrideAccess: true, req })
    }
    for (const u of snap.updated) {
      const before = { ...u.before }
      if (Array.isArray(before.specifications)) {
        before.specifications = (before.specifications as SpecRow[]).map(({ id: _id, ...rest }) => ({ ...rest, definition: idOf(rest.definition), variant: idOf(rest.variant) }))
      }
      await payload.update({ collection: 'products', where: { id: { equals: u.id } }, data: before as never, overrideAccess: true, user: req.user, req, locale: 'vi' })
    }
    for (const id of snap.created) {
      await payload.delete({ collection: 'products', where: { id: { equals: id } }, overrideAccess: true, user: req.user, req })
    }
    await payload.update({
      collection: 'import-batches',
      id: batchId,
      overrideAccess: true,
      req,
      data: { status: 'rolled_back', rolledBackAt: new Date().toISOString() },
    })
    if (shouldCommit) await commitTransaction(req)
  } catch (e) {
    if (shouldCommit) await killTransaction(req)
    throw e
  }
}

// ---------- Template & Export ----------

async function specColumns(payload: Payload) {
  const specs = await payload.find({ collection: 'spec-definitions', pagination: false, depth: 0, overrideAccess: true, sort: 'sortOrder', locale: 'vi' })
  return specs.docs
}

function styleHeader(ws: ExcelJS.Worksheet) {
  const h = ws.getRow(1)
  h.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  h.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B1F3A' } }
  ws.views = [{ state: 'frozen', ySplit: 1 }]
}

async function baseWorkbook(payload: Payload) {
  const specs = await specColumns(payload)
  const wb = new ExcelJS.Workbook()
  wb.creator = 'SatiGroup CMS'
  const ws = wb.addWorksheet('SanPham')
  ws.columns = [
    ...BASE_COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.key === 'short_description' ? 40 : 22 })),
    ...specs.map((s) => ({ header: `${SPEC_PREFIX}${s.key}`, key: `${SPEC_PREFIX}${s.key}`, width: 18 })),
  ]
  styleHeader(ws)

  const guide = wb.addWorksheet('HuongDan')
  guide.columns = [
    { header: 'Cột', key: 'col', width: 28 },
    { header: 'Ghi chú', key: 'note', width: 100 },
  ]
  styleHeader(guide)
  BASE_COLUMNS.forEach((c) => guide.addRow({ col: c.header, note: c.note }))
  guide.addRow({ col: 'spec.<mã thông số>', note: 'Giá trị thông số theo sheet ThongSo. Nhập từ Excel luôn là "chưa xác minh". Ô trống = không đổi.' })
  guide.addRow({ col: '', note: 'Import không đổi trạng thái xác minh/công khai. Sản phẩm mới luôn ở "Chờ xác minh" và "Nháp".' })
  guide.addRow({ col: '', note: 'Sheet đầu tiên được đọc. Tối đa 2000 dòng / 5MB mỗi lần.' })

  const specSheet = wb.addWorksheet('ThongSo')
  specSheet.columns = [
    { header: 'Cột', key: 'col', width: 32 },
    { header: 'Tên', key: 'label', width: 32 },
    { header: 'Kiểu', key: 'type', width: 14 },
    { header: 'Đơn vị', key: 'unit', width: 10 },
    { header: 'Giá trị cho phép (phân tách bằng ;)', key: 'opts', width: 60 },
  ]
  styleHeader(specSheet)
  specs.forEach((s) =>
    specSheet.addRow({ col: `${SPEC_PREFIX}${s.key}`, label: s.label, type: s.dataType, unit: s.unit ?? '', opts: (s.options ?? []).map((o) => o.value).join('; ') }),
  )
  return { wb, ws, specs }
}

export async function buildTemplate(payload: Payload): Promise<Buffer> {
  const { wb } = await baseWorkbook(payload)
  return Buffer.from(await wb.xlsx.writeBuffer())
}

export async function buildExport(payload: Payload, req: PayloadRequest): Promise<Buffer> {
  const { wb, ws, specs } = await baseWorkbook(payload)
  const canSeePrice = can(roleOf(req), 'prices', 'read')
  const products = await payload.find({ collection: 'products', pagination: false, depth: 1, overrideAccess: false, user: req.user, sort: 'productCode', locale: 'vi' })
  const specKey = new Map(specs.map((s) => [s.id, s]))

  const prices = new Map<string, number>()
  if (canSeePrice) {
    const pr = await payload.find({
      collection: 'product-prices',
      where: { priceType: { equals: 'public' } },
      pagination: false,
      depth: 1,
      overrideAccess: false,
      user: req.user,
    })
    for (const p of pr.docs) {
      const v = typeof p.variant === 'object' ? p.variant : null
      if (v?.isDefault) prices.set(idOf(v.product)!, p.amount)
    }
  }

  ws.getColumn(BASE_COLUMNS.length + specs.length + 1).header = 'verification_status (chỉ đọc)'
  ws.getColumn(BASE_COLUMNS.length + specs.length + 2).header = 'publish_status (chỉ đọc)'
  for (const p of products.docs) {
    const row: Record<string, unknown> = {
      product_code: p.productCode,
      brand: typeof p.brand === 'object' ? p.brand.name : '',
      manufacturer_model: p.manufacturerModel,
      name: p.name,
      category_code: typeof p.primaryCategory === 'object' ? p.primaryCategory.code || p.primaryCategory.slug : '',
      model_kind: p.modelKind,
      short_description: p.shortDescription ?? '',
      warranty: p.warranty ?? '',
      price_display: p.priceDisplay,
      public_price_vnd: prices.get(p.id) ?? '',
    }
    for (const s of p.specifications ?? []) {
      if (s.variant) continue
      const def = specKey.get(idOf(s.definition)!)
      if (!def) continue
      row[`${SPEC_PREFIX}${def.key}`] =
        s.valueOptions?.length ? s.valueOptions.join('; ') : s.valueNumber != null ? (s.valueNumberMax != null && s.valueNumberMax !== s.valueNumber ? `${s.valueNumber}-${s.valueNumberMax}` : s.valueNumber) : s.valueBool != null ? (s.valueBool ? 'có' : 'không') : (s.valueText ?? '')
    }
    const added = ws.addRow(row)
    added.getCell(BASE_COLUMNS.length + specs.length + 1).value = p.verificationStatus
    added.getCell(BASE_COLUMNS.length + specs.length + 2).value = p.publishStatus
  }
  return Buffer.from(await wb.xlsx.writeBuffer())
}
