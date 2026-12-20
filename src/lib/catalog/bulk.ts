import type { PayloadRequest, Where } from 'payload'

import { roleOf } from '@/access'
import { can } from '@/access/roles'

export const BULK_MAX = 1000

export type BulkResult = {
  done: number
  unchanged: number
  skipped: { id: string; label: string; reason: string }[]
}

/**
 * Công khai / gỡ công khai hàng loạt.
 * - Chỉ vai trò có quyền "publish" (Super Admin, Product Manager).
 * - Sản phẩm chưa xác minh bị bỏ qua kèm lý do (không bao giờ công khai sản phẩm chưa xác minh).
 * - Mỗi sản phẩm cập nhật qua Payload để chạy đủ hook kiểm tra và ghi nhật ký.
 */
export async function bulkSetPublish(
  req: PayloadRequest,
  opts: { action: 'publish' | 'unpublish'; ids?: string[]; allVerifiedDrafts?: boolean; categoryId?: string },
): Promise<BulkResult> {
  if (!req.user || !can(roleOf(req), 'products', 'publish')) throw new Error('Bạn không có quyền công khai sản phẩm.')
  const { payload } = req

  let where: Where
  if (opts.allVerifiedDrafts) {
    if (opts.action !== 'publish') throw new Error('Thao tác không hợp lệ.')
    const and: Where[] = [{ verificationStatus: { equals: 'verified' } }, { publishStatus: { not_equals: 'published' } }]
    if (opts.categoryId) and.push({ categories: { in: [opts.categoryId] } })
    where = { and }
  } else {
    const ids = Array.from(new Set((opts.ids ?? []).map(String))).filter((x) => /^[0-9a-f-]{36}$/i.test(x))
    if (!ids.length) throw new Error('Chưa chọn sản phẩm nào.')
    if (ids.length > BULK_MAX) throw new Error(`Tối đa ${BULK_MAX} sản phẩm mỗi lần.`)
    where = { id: { in: ids } }
  }

  const found = await payload.find({
    collection: 'products',
    where,
    limit: BULK_MAX,
    depth: 0,
    overrideAccess: false,
    user: req.user,
    select: { name: true, productCode: true, verificationStatus: true, publishStatus: true },
  })

  const result: BulkResult = { done: 0, unchanged: 0, skipped: [] }
  const target = opts.action === 'publish' ? 'published' : 'draft'
  for (const p of found.docs) {
    const label = `${p.productCode ?? ''} ${p.name}`.trim()
    if (opts.action === 'publish' && p.verificationStatus !== 'verified') {
      result.skipped.push({ id: p.id, label, reason: 'Chưa xác minh' })
      continue
    }
    if (opts.action === 'publish' ? p.publishStatus === 'published' : p.publishStatus !== 'published') {
      result.unchanged++
      continue
    }
    try {
      await payload.update({ collection: 'products', id: p.id, data: { publishStatus: target }, overrideAccess: false, user: req.user, req })
      result.done++
    } catch (e) {
      result.skipped.push({ id: p.id, label, reason: e instanceof Error ? e.message : 'Lỗi' })
    }
  }
  return result
}
