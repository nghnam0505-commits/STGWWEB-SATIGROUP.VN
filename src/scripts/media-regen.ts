/**
 * Tạo lại các cỡ ảnh (thumbnail, card, large, xlarge, og) cho ảnh đã tải lên khi máy chủ
 * chưa chạy được sharp (CPU cũ). Chỉ xử lý ảnh còn thiếu cỡ; chạy lại nhiều lần không sao.
 *   pnpm media:regen          – xử lý mọi ảnh thiếu cỡ
 *   DRY=1 pnpm media:regen    – chỉ đếm
 */
import config from '@payload-config'
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import fs from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'

import type { Media } from '@/payload-types'

const DRY = process.argv.includes('--dry') || process.env.DRY === '1'
const payload = await getPayload({ config })

if (!payload.config.sharp) {
  payload.logger.warn('sharp chưa chạy được trên máy chủ này (CPU cũ?) – bỏ qua tạo lại cỡ ảnh.')
  process.exit(0)
}

const env = process.env
const s3 = env.S3_ENDPOINT
  ? new S3Client({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION || 'us-east-1',
      forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
      credentials: { accessKeyId: env.S3_ACCESS_KEY_ID ?? '', secretAccessKey: env.S3_SECRET_ACCESS_KEY ?? '' },
    })
  : null
const bucket = env.S3_BUCKET_PUBLIC || 'public-media'

async function readOriginal(filename: string): Promise<Buffer | null> {
  try {
    if (s3) {
      const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: filename }))
      return res.Body ? Buffer.from(await res.Body.transformToByteArray()) : null
    }
    const dir = payload.collections.media.config.upload.staticDir || 'media'
    return await fs.readFile(path.resolve(process.cwd(), dir, filename))
  } catch {
    return null
  }
}

/** Ảnh tải lên khi chưa có sharp thì không có cỡ card (khi có sharp, card luôn được tạo, kể cả ảnh nhỏ) */
const needsRegen = (m: Media) => !m.sizes?.card?.filename

let page = 1
let done = 0
let missing = 0
let failed = 0
for (;;) {
  const res = await payload.find({ collection: 'media', limit: 50, page, depth: 0, overrideAccess: true, sort: 'createdAt' })
  for (const m of res.docs) {
    if (!m.filename || !m.mimeType?.startsWith('image/') || !needsRegen(m)) continue
    missing++
    if (DRY) continue
    const data = await readOriginal(m.filename)
    if (!data) {
      failed++
      payload.logger.warn(`Không đọc được file gốc: ${m.filename}`)
      continue
    }
    try {
      await payload.update({
        collection: 'media',
        id: m.id,
        data: {},
        file: { data, mimetype: m.mimeType, name: m.filename, size: data.length },
        overwriteExistingFiles: true,
        overrideAccess: true,
        context: { skipAudit: true },
      })
      done++
    } catch (err) {
      failed++
      payload.logger.warn(`Lỗi tạo cỡ ảnh ${m.filename}: ${err instanceof Error ? err.message : err}`)
    }
  }
  if (!res.hasNextPage) break
  page++
}

payload.logger.info(
  DRY ? `Có ${missing} ảnh cần tạo lại cỡ.` : `Tạo lại cỡ ảnh: ${done}/${missing} ảnh xong, ${failed} lỗi.`,
)
process.exit(0)
