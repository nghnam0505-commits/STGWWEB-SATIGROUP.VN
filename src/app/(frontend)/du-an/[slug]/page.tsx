import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProductGrid } from '@/components/catalog/ProductCard'
import { SolutionCard } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { Rich } from '@/components/content/Rich'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getProjectBySlug, mediaOf, publicProductCards } from '@/lib/content/queries'
import type { Solution } from '@/payload-types'
import { ogImages } from '@/lib/media/og'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug)
  if (!p) return { title: 'Không tìm thấy dự án' }
  const img = (p.gallery ?? []).filter((g) => g.ownedBySatigroup).map((g) => mediaOf(g.image)).find((m) => m?.url)
  return {
    openGraph: img?.url ? { images: ogImages(img) } : undefined,
    title: p.seo?.title || p.title,
    description: p.seo?.description || p.summary || `${p.title}${p.location ? ` – ${p.location}` : ''}`,
    alternates: { canonical: p.seo?.canonical || `/du-an/${p.slug}` },
  }
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProjectBySlug((await params).slug)
  if (!p) notFound()
  // Chỉ hiện ảnh do SatiGroup sở hữu
  const images = (p.gallery ?? []).filter((g) => g.ownedBySatigroup).map((g) => mediaOf(g.image)).filter((m) => m?.url)
  const products = await publicProductCards(p.products as unknown[])
  const solutions = (p.solutions ?? []).filter((s): s is Solution => typeof s === 'object' && s !== null && s.status === 'published')

  return (
    <>
      <PageHeader crumbs={[{ label: 'Dự án', href: '/du-an' }, { label: p.title }]} title={p.title} intro={p.summary} />
      <Container className="grid gap-12 py-10 md:py-14 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          {images.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {images.map((m) => (
                <li key={m!.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m!.sizes?.large?.url || m!.url!} alt={m!.alt} loading="lazy" className="w-full rounded-card object-cover" />
                </li>
              ))}
            </ul>
          ) : null}
          {p.content ? <Rich data={p.content} /> : null}
          {p.scope?.length ? (
            <section>
              <h2 className="mb-3 text-xl font-bold text-navy-900">Phạm vi công việc</h2>
              <ul className="list-disc space-y-1 pl-5">
                {p.scope.map((x, i) => (
                  <li key={x.id ?? i}>{x.text}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        <aside className="space-y-4">
          <dl className="rounded-card border border-gray-100 bg-white p-5 text-sm shadow-card">
            {p.clientPublic && p.clientName ? (
              <>
                <dt className="text-gray-600">Khách hàng</dt>
                <dd className="mb-3 font-semibold text-navy-900">{p.clientName}</dd>
              </>
            ) : null}
            {p.location ? (
              <>
                <dt className="text-gray-600">Địa điểm</dt>
                <dd className="mb-3 font-semibold text-navy-900">{p.location}</dd>
              </>
            ) : null}
            {p.year ? (
              <>
                <dt className="text-gray-600">Năm</dt>
                <dd className="font-semibold text-navy-900">{p.year}</dd>
              </>
            ) : null}
          </dl>
          <ButtonLink href="/lien-he">Tư vấn dự án tương tự</ButtonLink>
        </aside>
      </Container>
      {solutions.length ? (
        <Container className="pb-12">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Giải pháp áp dụng</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {solutions.map((s) => (
              <li key={s.id}>
                <SolutionCard s={s} />
              </li>
            ))}
          </ul>
        </Container>
      ) : null}
      {products.length ? (
        <Container className="pb-12">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Thiết bị sử dụng</h2>
          <ProductGrid items={products} />
        </Container>
      ) : null}
    </>
  )
}
