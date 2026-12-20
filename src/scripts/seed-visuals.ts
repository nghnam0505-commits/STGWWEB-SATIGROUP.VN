/**
 * Nạp hình ảnh & nội dung theo hồ sơ năng lực (idempotent, an toàn khi chạy lại):
 * - Tải ảnh/logo trong seed/assets lên thư viện ảnh (bỏ qua ảnh đã có theo tên file)
 * - Gắn logo hãng (chỉ khi hãng chưa có logo), tạo hãng đối tác còn thiếu
 * - Ảnh giải pháp, giải pháp Viễn thông, 20 dự án tiêu biểu, khách hàng tiêu biểu
 * - Cập nhật trang Giới thiệu / Năng lực và số liệu trang chủ CHỈ KHI còn nội dung mặc định cũ
 *   (không ghi đè nội dung người dùng đã sửa trong admin)
 * Chạy: pnpm seed:visuals
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import { lexical } from '@/lib/lexical'

import { PAGES, STATS } from './content-data'
import {
  ABOUT_PAGE,
  CAPABILITY_PAGE,
  CLIENTS,
  NEW_SOLUTION,
  PHOTO_ALT,
  PROFILE_PARTNERS,
  PROFILE_PROJECTS,
  PROFILE_SOURCE,
  PROFILE_STATS,
  SOLUTION_IMAGES,
} from './visuals-data'

const payload = await getPayload({ config })
const ASSETS = path.resolve(process.cwd(), 'seed/assets')
// Mỗi lệnh một context mới: plugin lưu trữ S3 ghi cờ tạm vào context, dùng chung object sẽ làm bỏ qua upload
const sys = () => ({ overrideAccess: true, context: { skipAudit: true } }) as const

type Coll = 'solutions' | 'projects' | 'pages' | 'categories' | 'brands' | 'media'
const findOne = async (collection: Coll, field: string, value: string) =>
  (await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as
    | (Record<string, unknown> & { id: string })
    | undefined

const mediaCache = new Map<string, string>()
/** Tải 1 file lên Media nếu chưa có (theo tên file gốc), trả về id */
async function media(dir: string, file: string, alt: string, source: string): Promise<string | null> {
  const key = `${dir}/${file}`
  if (mediaCache.has(key)) return mediaCache.get(key)!
  const filePath = path.join(ASSETS, dir, file)
  if (!fs.existsSync(filePath)) {
    payload.logger.warn(`Thiếu file ${filePath}`)
    return null
  }
  const filename = `${dir}-${file}`
  let doc = await findOne('media', 'filename', filename)
  if (!doc) {
    const data = fs.readFileSync(filePath)
    const mimetype = file.endsWith('.png') ? 'image/png' : 'image/jpeg'
    doc = (await payload.create({
      collection: 'media',
      ...sys(),
      data: { alt, source, rightsVerified: true },
      file: { data, mimetype, name: filename, size: data.length },
    })) as unknown as Record<string, unknown> & { id: string }
  }
  mediaCache.set(key, doc.id)
  return doc.id
}
const photo = (k: string) => media('photos', `${k}.jpg`, PHOTO_ALT[k] ?? k, `${PROFILE_SOURCE} – ảnh minh họa`)

// 1. Logo hãng
let n = 0
const partnerSlugs = new Set(PROFILE_PARTNERS.map((p) => p.slug))
const logoFiles = fs.readdirSync(path.join(ASSETS, 'brands')).filter((f) => f.endsWith('.png'))
for (const file of logoFiles) {
  const slug = file.replace(/\.png$/, '')
  const partner = PROFILE_PARTNERS.find((p) => p.slug === slug)
  let brand = await findOne('brands', 'slug', slug)
  if (!brand && partner) {
    brand = (await payload.create({
      collection: 'brands',
      ...sys(),
      data: { name: partner.name, slug, website: partner.website },
    })) as unknown as Record<string, unknown> & { id: string }
  }
  if (!brand) continue
  const data: Record<string, unknown> = {}
  if (!brand.logo) data.logo = await media('brands', file, `Logo ${brand.name as string}`, 'Logo chính thức của hãng')
  if (partner && !brand.showOnHome) {
    data.showOnHome = true
    data.sortOrder = PROFILE_PARTNERS.indexOf(partner)
  }
  if (Object.keys(data).length) {
    await payload.update({ collection: 'brands', id: brand.id, ...sys(), data })
    n++
  }
}
// Hãng đưa lên trang chủ ở bản trước nhưng chưa có logo: ẩn khỏi lưới logo trang chủ
for (const slug of ['vertiv', 'apc']) {
  const b = await findOne('brands', 'slug', slug)
  if (b && b.showOnHome && !b.logo && !partnerSlugs.has(slug)) await payload.update({ collection: 'brands', id: b.id, ...sys(), data: { showOnHome: false } })
}
payload.logger.info(`Thương hiệu: cập nhật ${n}`)

// 2. Giải pháp
if (!(await findOne('solutions', 'slug', NEW_SOLUTION.slug))) {
  const cats = (await Promise.all(NEW_SOLUTION.categories.map((s) => findOne('categories', 'slug', s)))).filter(Boolean).map((c) => c!.id)
  await payload.create({
    collection: 'solutions',
    ...sys(),
    data: {
      title: NEW_SOLUTION.title,
      slug: NEW_SOLUTION.slug,
      summary: NEW_SOLUTION.summary,
      benefits: NEW_SOLUTION.benefits.map((text) => ({ text })),
      content: lexical(NEW_SOLUTION.content) as never,
      relatedCategories: cats,
      isFeatured: true,
      sortOrder: 2,
      status: 'published',
    },
  })
  payload.logger.info('Giải pháp: tạo Công trình viễn thông')
}
n = 0
for (const [slug, key] of Object.entries(SOLUTION_IMAGES)) {
  const s = await findOne('solutions', 'slug', slug)
  if (!s || s.image) continue
  await payload.update({ collection: 'solutions', id: s.id, ...sys(), data: { image: await photo(key) } })
  n++
}
payload.logger.info(`Giải pháp: gắn ảnh ${n}`)

// 3. Dự án tiêu biểu từ hồ sơ năng lực
n = 0
const solutionId = async (slug: string) => (await findOne('solutions', 'slug', slug))?.id
for (const [i, p] of PROFILE_PROJECTS.entries()) {
  if (await findOne('projects', 'slug', p.slug)) continue
  const gallery = []
  for (const k of p.photos) {
    const id = await photo(k)
    if (id) gallery.push({ image: id, ownedBySatigroup: true })
  }
  await payload.create({
    collection: 'projects',
    ...sys(),
    data: {
      title: p.title,
      slug: p.slug,
      location: p.location,
      year: p.year,
      clientName: p.clientName,
      clientPublic: true,
      summary: p.summary,
      scope: p.scope.map((text) => ({ text })),
      gallery,
      solutions: (await Promise.all(p.solutions.map(solutionId))).filter(Boolean) as string[],
      dataSource: 'confirmed',
      isFeatured: Boolean(p.featured),
      sortOrder: i,
      status: 'published',
    },
  })
  n++
}
// Dự án mẫu kế thừa website cũ (chưa có hồ sơ): bỏ khỏi trang chủ, xếp sau
if (n) {
  const legacy = await payload.find({ collection: 'projects', where: { dataSource: { equals: 'legacy_site' } }, pagination: false, depth: 0, overrideAccess: true })
  for (const d of legacy.docs) await payload.update({ collection: 'projects', id: d.id, ...sys(), data: { isFeatured: false, sortOrder: 100 + (d.sortOrder ?? 0) } })
}
payload.logger.info(`Dự án: tạo ${n}`)

// 4. Trang Giới thiệu / Năng lực (chỉ thay khi còn nội dung khởi tạo cũ)
const oldIntro = (slug: string) => PAGES.find((p) => p.slug === slug)?.intro
for (const [slug, pg] of [
  ['gioi-thieu', ABOUT_PAGE],
  ['nang-luc', CAPABILITY_PAGE],
] as const) {
  const cur = await findOne('pages', 'slug', slug)
  if (!cur) continue
  const data: Record<string, unknown> = {}
  if (cur.intro === oldIntro(slug)) Object.assign(data, { title: pg.title, intro: pg.intro, content: lexical(pg.content) })
  if (!cur.cover) data.cover = await photo(pg.cover)
  if ('gallery' in pg && !(cur.gallery as unknown[] | undefined)?.length) {
    const g = []
    for (const x of pg.gallery) {
      const id = await photo(x.photo)
      if (id) g.push({ image: id, caption: x.caption })
    }
    data.gallery = g
  }
  if (Object.keys(data).length) {
    await payload.update({ collection: 'pages', id: cur.id, ...sys(), data, locale: 'vi' })
    payload.logger.info(`Trang ${slug}: đã cập nhật`)
  }
}

// 5. Cài đặt website
const s = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, depth: 0 })
const g: Record<string, unknown> = {}
if (s.legalName === 'Công ty Cổ phần SatiGroup') g.legalName = 'Công ty Cổ phần Sati Group'
if (s.heroEyebrow === 'Technology Today, Sustainable Tomorrow') g.heroEyebrow = 'Hợp tác kinh doanh – Chia sẻ giá trị'
if (!s.heroImage) g.heroImage = await photo('dc-aisle')
const sameStats = (s.stats ?? []).length === STATS.length && (s.stats ?? []).every((x, i) => x.value === STATS[i].value && x.label === STATS[i].label)
if (sameStats) g.stats = PROFILE_STATS
if (!s.clients?.length) {
  const clients = []
  for (const c of CLIENTS) clients.push({ name: c.name, logo: await media('clients', `${c.key}.png`, `Logo ${c.name}`, PROFILE_SOURCE) })
  g.clients = clients
}
if (Object.keys(g).length) {
  await payload.updateGlobal({ slug: 'site-settings', ...sys(), data: g, locale: 'vi' })
  payload.logger.info(`Cài đặt website: cập nhật ${Object.keys(g).join(', ')}`)
}

payload.logger.info('Xong.')
process.exit(0)
