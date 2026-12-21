import type { Media } from '@/payload-types'

type OgImage = { url: string; alt?: string; width?: number; height?: number }

/** Ảnh Open Graph: ưu tiên cỡ 1200×630 (khi máy chủ tạo được cỡ ảnh), nếu không dùng ảnh gốc */
export function ogImages(m: Media | null | undefined, alt?: string): OgImage[] | undefined {
  if (!m || typeof m !== 'object' || !m.url) return undefined
  const og = m.sizes?.og
  if (og?.url) return [{ url: og.url, alt: alt ?? m.alt, width: og.width ?? 1200, height: og.height ?? 630 }]
  return [{ url: m.url, alt: alt ?? m.alt, width: m.width ?? undefined, height: m.height ?? undefined }]
}
