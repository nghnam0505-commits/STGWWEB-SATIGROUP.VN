import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProductGrid } from '@/components/catalog/ProductCard'
import { formatDate, postCategoryLabel } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { Rich } from '@/components/content/Rich'
import { Container } from '@/components/ui/Display'
import { getPostBySlug, getSiteSettings, mediaOf, publicProductCards } from '@/lib/content/queries'
import { lexicalToText } from '@/lib/lexical'
import { SITE } from '@/lib/site'
import { ogImages } from '@/lib/media/og'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPostBySlug((await params).slug)
  if (!p) return { title: 'Không tìm thấy bài viết' }
  const img = mediaOf(p.cover)
  const description = p.seo?.description || p.excerpt || lexicalToText(p.content, 160)
  return {
    title: p.seo?.title || p.title,
    description,
    alternates: { canonical: p.seo?.canonical || `/tin-tuc/${p.slug}` },
    openGraph: { type: 'article', title: p.title, description, publishedTime: p.publishedAt ?? undefined, images: ogImages(img) },
  }
}

export default async function PostPage({ params }: Props) {
  const p = await getPostBySlug((await params).slug)
  if (!p) notFound()
  const [products, site] = await Promise.all([publicProductCards(p.relatedProducts as unknown[]), getSiteSettings()])
  const img = mediaOf(p.cover)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: p.title,
    datePublished: p.publishedAt ?? p.createdAt,
    dateModified: p.updatedAt,
    image: img?.url ? [img.url] : undefined,
    publisher: { '@type': 'Organization', name: site.legalName },
    mainEntityOfPage: `${SITE.url}/tin-tuc/${p.slug}`,
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <PageHeader crumbs={[{ label: 'Tin tức', href: '/tin-tuc' }, { label: p.title }]} title={p.title} intro={p.excerpt}>
        <p className="mt-3 text-sm text-gray-600">
          {postCategoryLabel(p.category)} · <time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt)}</time>
        </p>
      </PageHeader>
      <Container className="py-10 md:py-14">
        <article className="mx-auto max-w-3xl">
          {img?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.sizes?.large?.url || img.url} alt={img.alt} className="mb-8 w-full rounded-card" />
          ) : null}
          <Rich data={p.content} />
        </article>
      </Container>
      {products.length ? (
        <Container className="pb-12">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Sản phẩm liên quan</h2>
          <ProductGrid items={products} />
        </Container>
      ) : null}
    </>
  )
}
