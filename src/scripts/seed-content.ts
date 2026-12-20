/**
 * Seed nội dung Phase 4 (idempotent): giải pháp, dự án kế thừa, trang hệ thống, cài đặt trang chủ.
 * Chạy: pnpm seed:content
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { lexical } from '@/lib/lexical'

import { COMMITMENTS, HOME_BRANDS, LEGACY_PROJECTS, PAGES, PROCESS, SOLUTIONS, STATS } from './content-data'

const payload = await getPayload({ config })
const ctx = { skipAudit: true }
const findOne = async (collection: 'solutions' | 'projects' | 'pages' | 'categories' | 'brands' | 'redirects', field: string, value: string) =>
  (await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]

const catIds = async (slugs: string[]) => (await Promise.all(slugs.map((s) => findOne('categories', 'slug', s)))).filter(Boolean).map((c) => c!.id)

let n = 0
for (const [i, s] of SOLUTIONS.entries()) {
  if (await findOne('solutions', 'slug', s.slug)) continue
  await payload.create({
    collection: 'solutions',
    overrideAccess: true,
    context: ctx,
    data: {
      title: s.title,
      slug: s.slug,
      summary: s.summary,
      benefits: s.benefits.map((text) => ({ text })),
      content: lexical(s.content) as never,
      relatedCategories: await catIds(s.categories),
      isFeatured: Boolean(s.featured),
      sortOrder: i,
      status: 'published',
    },
  })
  n++
}
payload.logger.info(`Giải pháp: tạo ${n}`)

n = 0
for (const [i, p] of LEGACY_PROJECTS.entries()) {
  if (await findOne('projects', 'slug', p.slug)) continue
  const sol = (await Promise.all(p.solutions.map((s) => findOne('solutions', 'slug', s)))).filter(Boolean).map((x) => x!.id)
  await payload.create({
    collection: 'projects',
    overrideAccess: true,
    context: ctx,
    data: {
      title: p.title,
      slug: p.slug,
      location: p.location,
      clientName: p.clientName,
      clientPublic: false,
      summary: p.summary,
      solutions: sol,
      dataSource: 'legacy_site',
      isFeatured: i < 3,
      sortOrder: i,
      status: 'published',
    },
  })
  n++
}
payload.logger.info(`Dự án: tạo ${n}`)

n = 0
for (const p of PAGES) {
  if (await findOne('pages', 'slug', p.slug)) continue
  await payload.create({
    collection: 'pages',
    overrideAccess: true,
    context: ctx,
    data: { title: p.title, slug: p.slug, intro: p.intro, content: lexical(p.content) as never, status: 'published' },
  })
  n++
}
payload.logger.info(`Trang: tạo ${n}`)

const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
if (!settings.stats?.length && !settings.processSteps?.length) {
  await payload.updateGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    context: ctx,
    data: { stats: STATS, processSteps: PROCESS, commitments: COMMITMENTS },
  })
  payload.logger.info('Cài đặt trang chủ: đã khởi tạo')
}

for (const name of HOME_BRANDS) {
  const b = await findOne('brands', 'name', name)
  if (b && !(b as { showOnHome?: boolean }).showOnHome) await payload.update({ collection: 'brands', id: b.id, overrideAccess: true, context: ctx, data: { showOnHome: true } })
}
// Chuyển hướng URL của website cũ (landing 1 trang có tham số ?lang=)
const LEGACY_REDIRECTS = [
  { from: '/?lang=en', to: '/', note: 'Website cũ – bản tiếng Anh' },
  { from: '/?lang=vi', to: '/', note: 'Website cũ – bản tiếng Việt' },
  { from: '/index.html', to: '/', note: 'Website cũ' },
]
n = 0
for (const r of LEGACY_REDIRECTS) {
  if (await findOne('redirects', 'from', r.from)) continue
  await payload.create({ collection: 'redirects', overrideAccess: true, context: ctx, data: { ...r, permanent: true, active: true } })
  n++
}
payload.logger.info(`Chuyển hướng: tạo ${n}`)

payload.logger.info('Xong.')
process.exit(0)
