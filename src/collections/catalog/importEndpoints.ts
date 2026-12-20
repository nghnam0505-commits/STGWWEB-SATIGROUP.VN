import type { Endpoint, PayloadRequest } from 'payload'

import { roleOf } from '@/access'
import { can } from '@/access/roles'
import { BULK_MAX, bulkSetPublish, bulkSetVerification } from '@/lib/catalog/bulk'
import { buildExport, buildTemplate, commitImport, MAX_FILE_BYTES, planImport, readRows, rollbackBatch, summarize } from '@/lib/catalog/excel'

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const err = (status: number, message: string) => Response.json({ error: message }, { status })

function canImport(req: PayloadRequest) {
  const role = roleOf(req)
  return Boolean(req.user) && can(role, 'products', 'create') && can(role, 'products', 'update')
}

const file = (buf: Buffer, name: string) =>
  new Response(new Uint8Array(buf), {
    headers: { 'Content-Type': XLSX, 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' },
  })

/** Endpoint import/export gắn vào collection products: /api/products/... */
export const productImportEndpoints: Endpoint[] = [
  {
    path: '/import-template',
    method: 'get',
    handler: async (req) => {
      if (!canImport(req)) return err(403, 'Không có quyền.')
      return file(await buildTemplate(req.payload), 'mau-import-san-pham.xlsx')
    },
  },
  {
    path: '/export',
    method: 'get',
    handler: async (req) => {
      if (!req.user || !can(roleOf(req), 'products', 'read')) return err(403, 'Không có quyền.')
      const date = new Date().toISOString().slice(0, 10)
      return file(await buildExport(req.payload, req), `san-pham-${date}.xlsx`)
    },
  },
  {
    // POST multipart: file, mode=preview|commit, overwriteVerified=true|false
    path: '/import',
    method: 'post',
    handler: async (req) => {
      if (!canImport(req)) return err(403, 'Bạn không có quyền import sản phẩm.')
      let form: FormData
      try {
        form = await (req as unknown as Request).formData()
      } catch {
        return err(400, 'Yêu cầu không hợp lệ (cần multipart/form-data).')
      }
      const f = form.get('file')
      if (!f || typeof f === 'string') return err(400, 'Chưa chọn file.')
      if (!/\.(xlsx|csv)$/i.test(f.name)) return err(400, 'Chỉ nhận file .xlsx hoặc .csv.')
      if (f.size > MAX_FILE_BYTES) return err(400, 'File vượt quá 5MB.')
      const mode = form.get('mode') === 'commit' ? 'commit' : 'preview'
      const overwriteVerified = form.get('overwriteVerified') === 'true'
      try {
        const rows = await readRows(Buffer.from(await f.arrayBuffer()), f.name)
        if (!rows.length) return err(400, 'File không có dòng dữ liệu nào.')
        const plan = await planImport(req.payload, rows, { overwriteVerified, canPrice: can(roleOf(req), 'prices', 'create') })
        const summary = summarize(plan)
        if (mode === 'preview') return Response.json({ summary, rows: plan.map(({ data: _d, ...r }) => r) })
        if (summary.error > 0) return err(400, `Còn ${summary.error} dòng lỗi. Sửa file rồi import lại (không ghi dòng nào).`)
        if (summary.create + summary.update === 0) return err(400, 'Không có thay đổi nào để ghi.')
        const batch = await commitImport(req, plan, f.name)
        return Response.json({ summary, batchId: batch.id })
      } catch (e) {
        req.payload.logger.error({ err: e }, 'Import Excel lỗi')
        return err(400, e instanceof Error ? e.message : 'Import thất bại.')
      }
    },
  },
]

export const bulkPublishEndpoint: Endpoint = {
  // POST /api/products/bulk-publish  { action: 'publish'|'unpublish', ids?: string[], allVerifiedDrafts?: boolean, categoryId?: string }
  path: '/bulk-publish',
  method: 'post',
  handler: async (req) => {
    if (!req.user || !can(roleOf(req), 'products', 'publish')) return err(403, 'Bạn không có quyền công khai sản phẩm.')
    let body: { action?: string; ids?: unknown; allVerifiedDrafts?: unknown; categoryId?: unknown }
    try {
      body = await (req as unknown as Request).json()
    } catch {
      return err(400, 'Dữ liệu gửi lên không hợp lệ.')
    }
    const action = body.action === 'unpublish' ? 'unpublish' : body.action === 'publish' ? 'publish' : null
    if (!action) return err(400, 'Thao tác không hợp lệ.')
    const ids = Array.isArray(body.ids) ? body.ids.slice(0, BULK_MAX + 1).map(String) : undefined
    try {
      const result = await bulkSetPublish(req, {
        action,
        ids,
        allVerifiedDrafts: body.allVerifiedDrafts === true,
        categoryId: typeof body.categoryId === 'string' ? body.categoryId : undefined,
      })
      return Response.json(result)
    } catch (e) {
      return err(400, e instanceof Error ? e.message : 'Thao tác thất bại.')
    }
  },
}

export const bulkVerifyEndpoint: Endpoint = {
  // POST /api/products/bulk-verify  { action: 'verify'|'unverify', ids?: string[], allPending?: boolean, categoryId?: string, includeSpecs?: boolean }
  path: '/bulk-verify',
  method: 'post',
  handler: async (req) => {
    if (!req.user || !can(roleOf(req), 'products', 'verify')) return err(403, 'Bạn không có quyền xác minh sản phẩm.')
    let body: { action?: string; ids?: unknown; allPending?: unknown; categoryId?: unknown; includeSpecs?: unknown }
    try {
      body = await (req as unknown as Request).json()
    } catch {
      return err(400, 'Dữ liệu gửi lên không hợp lệ.')
    }
    const action = body.action === 'unverify' ? 'unverify' : body.action === 'verify' ? 'verify' : null
    if (!action) return err(400, 'Thao tác không hợp lệ.')
    const ids = Array.isArray(body.ids) ? body.ids.slice(0, BULK_MAX + 1).map(String) : undefined
    try {
      const result = await bulkSetVerification(req, {
        action,
        ids,
        allPending: body.allPending === true,
        categoryId: typeof body.categoryId === 'string' ? body.categoryId : undefined,
        includeSpecs: body.includeSpecs !== false,
      })
      return Response.json(result)
    } catch (e) {
      return err(400, e instanceof Error ? e.message : 'Thao tác thất bại.')
    }
  },
}

export const importBatchEndpoints: Endpoint[] = [
  {
    path: '/:id/rollback',
    method: 'post',
    handler: async (req) => {
      if (!canImport(req)) return err(403, 'Không có quyền.')
      const id = String(req.routeParams?.id ?? '')
      try {
        await rollbackBatch(req, id)
        return Response.json({ ok: true })
      } catch (e) {
        return err(400, e instanceof Error ? e.message : 'Rollback thất bại.')
      }
    },
  },
]
