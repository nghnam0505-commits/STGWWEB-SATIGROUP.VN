import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { BrandLogoGrid, ClientLogos } from '@/components/content/Logos'
import { PageHeader } from '@/components/content/PageHeader'
import { Rich } from '@/components/content/Rich'
import { Container } from '@/components/ui/Display'
import { getHomeBrands, getPageBySlug, getSiteSettings, mediaOf } from '@/lib/content/queries'
import { lexicalToText } from '@/lib/lexical'
import { ogImages } from '@/lib/media/og'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

/** Trang nội dung do Marketing tạo trong CMS: /gioi-thieu, /chinh-sach-bao-mat, /dieu-khoan-su-dung, … */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPageBySlug((await params).slug)
  if (!page) return { title: 'Không tìm thấy trang' }
  const cover = mediaOf(page.cover)
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || page.intro || lexicalToText(page.content, 160),
    alternates: { canonical: page.seo?.canonical || `/${page.slug}` },
    openGraph: cover?.url ? { images: ogImages(cover) } : undefined,
  }
}

export default async function CmsPage({ params }: Props) {
  const page = await getPageBySlug((await params).slug)
  if (!page) notFound()
  const isAbout = page.slug === 'gioi-thieu'
  const [site, brands] = isAbout ? await Promise.all([getSiteSettings(), getHomeBrands()]) : [null, []]
  const clients = site?.raw?.clients ?? []
  const cover = mediaOf(page.cover)
  const gallery = (page.gallery ?? []).map((g) => ({ id: g.id, caption: g.caption, img: mediaOf(g.image) })).filter((g) => g.img?.url)

  return (
    <>
      <PageHeader crumbs={[{ label: page.title }]} title={page.title} intro={page.intro} />
      <Container className={cover?.url ? 'grid gap-10 py-10 md:py-14 lg:grid-cols-[3fr_2fr]' : 'py-10 md:py-14'}>
        <article className="max-w-3xl">
          <Rich data={page.content} />
        </article>
        {cover?.url ? (
          <figure className="lg:sticky lg:top-24 lg:self-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover.sizes?.large?.url || cover.url} alt={cover.alt} className="w-full rounded-card object-cover shadow-card" />
          </figure>
        ) : null}
      </Container>
      {gallery.length ? (
        <section className="bg-gray-50">
          <Container className="py-12">
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g) => (
                <li key={g.id} className="overflow-hidden rounded-card border border-gray-100 bg-white shadow-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.img!.sizes?.card?.url || g.img!.url!} alt={g.img!.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  {g.caption ? <p className="px-4 py-3 text-sm font-semibold text-navy-900">{g.caption}</p> : null}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
      {isAbout && brands.length ? (
        <Container className="py-12">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Đối tác thương hiệu</h2>
          <BrandLogoGrid brands={brands} />
        </Container>
      ) : null}
      {isAbout && clients.length ? (
        <Container className="pb-14">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Khách hàng tiêu biểu</h2>
          <ClientLogos clients={clients} />
        </Container>
      ) : null}
    </>
  )
}
