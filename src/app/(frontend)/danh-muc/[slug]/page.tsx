import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { CatalogListing } from '@/components/catalog/CatalogListing'
import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { SearchBox } from '@/components/catalog/SearchBox'
import { Breadcrumb, Container } from '@/components/ui/Display'
import { isFilteredView, readListParams, type SP } from '@/lib/catalog/params'
import { getCategoryBySlug, listPublicProducts } from '@/lib/catalog/queries'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getCategoryBySlug(slug)
  if (!data) return { title: 'Không tìm thấy danh mục' }
  const { category } = data
  const p = readListParams(await searchParams)
  return {
    title: category.seo?.title || category.name,
    description: category.seo?.description || category.description || `${category.name} – thiết bị chính hãng, tư vấn và báo giá dự án từ SatiGroup.`,
    alternates: { canonical: category.seo?.canonical || `/danh-muc/${category.slug}` },
    robots: isFilteredView(p) ? { index: false, follow: true } : undefined,
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const data = await getCategoryBySlug(slug)
  if (!data) notFound()
  const { category, filterDefs } = data
  const p = readListParams(await searchParams)
  const result = await listPublicProducts(
    { categoryId: category.id, q: p.q, sort: p.sort, page: p.page, brandSlugs: p.brands, filters: p.filters },
    filterDefs,
  )

  return (
    <Container className="py-8">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Sản phẩm', href: '/san-pham' }, { label: category.name }]} />
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4">
          <CategoryIcon code={category.code} size="lg" />
          <div>
          <h1 className="text-2xl font-bold text-navy-900 md:text-3xl">{category.name}</h1>
          {category.description ? <p className="mt-1 max-w-2xl text-sm text-gray-600">{category.description}</p> : null}
          </div>
        </div>
        <SearchBox defaultValue={p.q} className="w-full md:max-w-md" />
      </div>
      <div className="mt-8">
        <CatalogListing basePath={`/danh-muc/${category.slug}`} result={result} q={p.q} sort={p.sort} selected={p.filters} selectedBrands={p.brands} />
      </div>
    </Container>
  )
}
