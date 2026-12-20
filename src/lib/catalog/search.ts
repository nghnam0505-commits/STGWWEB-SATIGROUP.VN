import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

import { normalizeModel, normalizeQuery } from './normalize'

export type SearchHit = {
  id: string
  slug: string
  name: string
  manufacturerModel: string
  brandName: string
  productCode: string | null
  score: number
}

type Row = {
  id: string
  slug: string
  name: string | null
  manufacturer_model: string
  brand_name: string
  product_code: string | null
  score: number | string
}

/**
 * Tìm sản phẩm công khai theo model / P/N / tên / hãng.
 * - Không phân biệt dấu (unaccent) và hoa thường.
 * - Khớp một phần model: "es226" tìm thấy "RG-ES226GC-P" (so trên model đã chuẩn hóa, bỏ ký tự đặc biệt).
 * - Gõ sai nhẹ: dùng pg_trgm similarity.
 * - CHỈ trả về sản phẩm đã xác minh và đã công khai (tiêu chí nghiệm thu #18).
 * Thứ tự: khớp đúng model > model bắt đầu bằng > model chứa > tên/hãng chứa > gần đúng.
 */
export async function searchPublicProducts(
  payload: Payload,
  rawQuery: string,
  { limit = 20, locale = 'vi' }: { limit?: number; locale?: 'vi' | 'en' } = {},
): Promise<SearchHit[]> {
  const q = normalizeQuery(rawQuery)
  const qModel = normalizeModel(rawQuery)
  if (q.length < 2 && qModel.length < 2) return []

  const like = `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`
  const modelLike = qModel ? `%${qModel}%` : null
  const modelPrefix = qModel ? `${qModel}%` : null
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)))

  const db = payload.db.drizzle
  const result = await db.execute(sql`
    SELECT p.id, p.slug, l.name, p.manufacturer_model, b.name AS brand_name, p.product_code,
      (CASE
        WHEN ${qModel} <> '' AND p.model_normalized = ${qModel} THEN 100
        WHEN ${qModel} <> '' AND v.mpn_hit THEN 95
        WHEN ${modelPrefix}::text IS NOT NULL AND p.model_normalized LIKE ${modelPrefix} THEN 80
        WHEN ${modelLike}::text IS NOT NULL AND p.model_normalized LIKE ${modelLike} THEN 60
        WHEN unaccent(lower(coalesce(l.name, ''))) LIKE ${like} THEN 40
        WHEN unaccent(lower(b.name)) LIKE ${like} THEN 30
        ELSE 0
      END
      + 20 * greatest(
          similarity(p.model_normalized, ${qModel}),
          similarity(unaccent(lower(coalesce(l.name, ''))), ${q})
        )) AS score
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    LEFT JOIN products_locales l ON l._parent_id = p.id AND l._locale = ${locale}
    LEFT JOIN LATERAL (
      SELECT true AS mpn_hit FROM product_variants pv
      WHERE pv.product_id = p.id AND ${qModel} <> '' AND pv.mpn_normalized = ${qModel}
      LIMIT 1
    ) v ON true
    WHERE p.publish_status = 'published'
      AND p.verification_status = 'verified'
      AND (
        (${modelLike}::text IS NOT NULL AND p.model_normalized LIKE ${modelLike})
        OR v.mpn_hit
        OR unaccent(lower(coalesce(l.name, ''))) LIKE ${like}
        OR unaccent(lower(b.name)) LIKE ${like}
        OR lower(coalesce(p.product_code, '')) LIKE ${like}
        OR (${qModel} <> '' AND similarity(p.model_normalized, ${qModel}) > 0.35)
      )
    ORDER BY score DESC, l.name ASC
    LIMIT ${safeLimit}
  `)

  const rows = (result as unknown as { rows: Row[] }).rows
  return rows.map((r) => ({
    id: String(r.id),
    slug: r.slug,
    name: r.name ?? `${r.brand_name} ${r.manufacturer_model}`,
    manufacturerModel: r.manufacturer_model,
    brandName: r.brand_name,
    productCode: r.product_code,
    score: Number(r.score),
  }))
}
