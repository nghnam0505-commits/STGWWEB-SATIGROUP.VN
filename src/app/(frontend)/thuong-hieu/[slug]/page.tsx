import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { CatalogListing } from '@/components/catalog/CatalogListing'
import { Badge, Breadcrumb, Container } from '@/components/ui/Display'
import { isFilteredView, readListParams, type SP } from '@/lib/catalog/params'
import { getBrandBySlug, listPublicProducts } from '@/lib/catalog/queries'
import type { Media } from '@/payload-types'
import { ogImages } from '@/lib/media/og'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const brand = await getBrandBySlug(slug)
  if (!brand) return { title: 'Không tìm thấy thương hiệu' }
  const p = readListParams(await searchParams)
  const logo = typeof brand.logo === 'object' ? (brand.logo as Media | null) : null
  return {
    openGraph: logo?.url ? { images: ogImages(logo, `Logo ${brand.name}`) } : undefined,
    title: brand.seo?.title || `Thiết bị ${brand.name}`,
    description: brand.seo?.description || brand.description || `Sản phẩm ${brand.name} – tư vấn, báo giá và tích hợp dự án bởi SatiGroup.`,
    alternates: { canonical: brand.seo?.canonical || `/thuong-hieu/${brand.slug}` },
    robots: isFilteredView(p) ? { index: false, follow: true } : undefined,
  }
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params
  const brand = await getBrandBySlug(slug)
  if (!brand) notFound()
  const p = readListParams(await searchParams)
  const result = await listPublicProducts({ brandId: brand.id, q: p.q, sort: p.sort, page: p.page })
  const logo = typeof brand.logo === 'object' ? (brand.logo as Media | null) : null
  const certified = brand.partnerStatus === 'authorized' && Boolean(brand.partnerCertificate)

  return (
    <Container className="py-8">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Thương hiệu', href: '/thuong-hieu' }, { label: brand.name }]} />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {logo?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.url} alt={logo.alt || brand.name} className="h-12 w-auto object-contain" />
        ) : null}
        <h1 className="text-2xl font-bold text-navy-900 md:text-3xl">{brand.name}</h1>
        {certified ? <Badge tone="success">Đối tác ủy quyền</Badge> : null}
      </div>
      {brand.description ? <p className="mt-2 max-w-3xl text-sm text-gray-600">{brand.description}</p> : null}
      {brand.website ? (
        <p className="mt-1 text-sm">
          <a href={brand.website} rel="nofollow noopener" target="_blank" className="text-brand-600 hover:underline">
            Website chính thức của hãng ↗
          </a>
        </p>
      ) : null}
      <div className="mt-8">
        <CatalogListing basePath={`/thuong-hieu/${brand.slug}`} result={result} q={p.q} sort={p.sort} selected={{}} selectedBrands={[]} showBrandFacet={false} />
      </div>
    </Container>
  )
}
