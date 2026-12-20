// Tạo bucket S3 (public + private) nếu chưa có. Chạy bằng Node thay cho aws-cli
// vì image aws-cli không chạy trên CPU không hỗ trợ x86-64-v2.
import { S3Client, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3'

const env = process.env
const client = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION || 'us-east-1',
  forcePathStyle: env.S3_FORCE_PATH_STYLE !== 'false',
  credentials: { accessKeyId: env.S3_ACCESS_KEY_ID ?? '', secretAccessKey: env.S3_SECRET_ACCESS_KEY ?? '' },
})
const buckets = [env.S3_BUCKET_PUBLIC, env.S3_BUCKET_PRIVATE].filter(Boolean)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let failed = false
for (const Bucket of buckets) {
  let ok = false
  let lastErr
  for (let i = 0; i < 30 && !ok; i++) {
    try {
      await client.send(new HeadBucketCommand({ Bucket }))
      ok = true
    } catch {
      try {
        await client.send(new CreateBucketCommand({ Bucket }))
        ok = true
      } catch (e) {
        lastErr = e
        await sleep(3000)
      }
    }
  }
  if (ok) console.log(`Bucket ${Bucket}: OK`)
  else {
    failed = true
    console.error(`Không tạo được bucket ${Bucket}: ${lastErr?.name ?? ''} ${lastErr?.message ?? ''}`)
  }
}
process.exit(failed ? 1 : 0)
