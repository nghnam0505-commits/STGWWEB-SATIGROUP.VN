import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProductGrid } from '@/components/catalog/ProductCard'
import { ProjectCard } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { Rich } from '@/components/content/Rich'
import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getProjects, getSolutionBySlug, mediaOf, publicProductCards } from '@/lib/content/queries'
import type { Category } from '@/payload-types'
import { ogImages } from '@/lib/media/og'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getSolutionBySlug((await params).slug)
  if (!s) return { title: 'Không tìm thấy giải pháp' }
  const img = mediaOf(s.image)
  return {
    title: s.seo?.title || `Giải pháp ${s.title}`,
    description: s.seo?.description || s.summary,
    alternates: { canonical: s.seo?.canonical || `/giai-phap/${s.slug}` },
    openGraph: img?.url ? { images: ogImages(img) } : undefined,
  }
}

export default async function SolutionPage({ params }: Props) {
  const s = await getSolutionBySlug((await params).slug)
  if (!s) notFound()
  const [products, projects] = await Promise.all([publicProductCards(s.featuredProducts as unknown[]), getProjects({ solutionId: s.id })])
  const cats = (s.relatedCategories ?? []).filter((c): c is Category => typeof c === 'object' && c !== null)
  const img = mediaOf(s.image)

  return (
    <>
      <PageHeader crumbs={[{ label: 'Giải pháp', href: '/giai-phap' }, { label: s.title }]} title={s.title} intro={s.summary}>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/yeu-cau-bao-gia?giai-phap=${s.slug}`}>Nhận tư vấn giải pháp</ButtonLink>
          <ButtonLink href="/gui-boq" variant="outline">Gửi BOQ</ButtonLink>
        </div>
      </PageHeader>
      <Container className="grid gap-12 py-10 md:py-14 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          {img?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.sizes?.large?.url || img.url} alt={img.alt} className="w-full rounded-card" />
          ) : null}
          <Rich data={s.content} />
        </div>
        <aside className="space-y-6">
          {s.benefits?.length ? (
            <div className="rounded-card border border-gray-100 bg-white p-5 shadow-card">
              <h2 className="mb-3 font-bold text-navy-900">Điểm chính</h2>
              <ul className="space-y-2 text-sm">
                {s.benefits.map((b, i) => (
                  <li key={b.id ?? i} className="flex gap-2">
                    <span aria-hidden className="text-brand-600">✓</span>
                    {b.text}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {cats.length ? (
            <div className="rounded-card border border-gray-100 bg-white p-5 shadow-card">
              <h2 className="mb-3 font-bold text-navy-900">Danh mục thiết bị</h2>
              <ul className="space-y-1.5 text-sm">
                {cats.map((c) => (
                  <li key={c.id}>
                    <Link href={`/danh-muc/${c.slug}`} className="flex items-center gap-2 text-brand-600 hover:underline">
                      <CategoryIcon code={c.code} size="sm" />
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </Container>
      {products.length ? (
        <section className="bg-gray-50">
          <Container className="py-12">
            <h2 className="mb-6 text-2xl font-bold text-navy-900">Thiết bị đề xuất</h2>
            <ProductGrid items={products} />
          </Container>
        </section>
      ) : null}
      {projects.length ? (
        <Container className="py-12">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Dự án liên quan</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {projects.slice(0, 3).map((p) => (
              <li key={p.id}>
                <ProjectCard p={p} />
              </li>
            ))}
          </ul>
        </Container>
      ) : null}
    </>
  )
}
