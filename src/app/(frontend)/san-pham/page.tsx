import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { CatalogListing } from '@/components/catalog/CatalogListing'
import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { SearchBox } from '@/components/catalog/SearchBox'
import { Breadcrumb, Container } from '@/components/ui/Display'
import { isFilteredView, readListParams, type SP } from '@/lib/catalog/params'
import { getCategories, getCategoryCounts, listPublicProducts } from '@/lib/catalog/queries'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const p = readListParams(await searchParams)
  return {
    title: p.q ? `Tìm “${p.q}”` : 'Sản phẩm',
    description: 'Danh mục thiết bị ICT, Data Center, ELV, M&E và nội thất văn phòng do SatiGroup cung cấp. Tra cứu theo model, thương hiệu, thông số.',
    alternates: { canonical: '/san-pham' },
    robots: isFilteredView(p) ? { index: false, follow: true } : undefined,
  }
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const p = readListParams(await searchParams)
  const [categories, counts, result] = await Promise.all([
    getCategories(),
    getCategoryCounts(),
    listPublicProducts({ q: p.q, sort: p.sort, page: p.page, brandSlugs: p.brands }),
  ])
  const topLevel = categories.filter((c) => !c.parent)

  return (
    <Container className="py-8">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Sản phẩm' }]} />
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 md:text-3xl">Sản phẩm</h1>
          <p className="mt-1 text-sm text-gray-600">Tìm theo model, mã sản phẩm, tên hoặc thương hiệu. Gõ không dấu cũng được.</p>
        </div>
        <SearchBox defaultValue={p.q} className="w-full md:max-w-md" />
      </div>

      {!p.q ? (
        <nav aria-label="Danh mục sản phẩm" className="mt-6">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {topLevel.map((c) => (
              <li key={c.id}>
                <Link href={`/danh-muc/${c.slug}`} className="group flex h-full items-center gap-3 rounded-card border border-gray-100 bg-white px-4 py-3 text-sm font-medium text-navy-900 shadow-card transition hover:border-brand-500">
                  <CategoryIcon code={c.code} className="transition group-hover:bg-brand-500 group-hover:text-navy-950" />
                  <span className="flex-1">{c.name}</span>
                  {counts.byCategory.get(c.id) ? <span className="text-xs text-gray-400">{counts.byCategory.get(c.id)}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mt-8">
        <CatalogListing basePath="/san-pham" result={result} q={p.q} sort={p.sort} selected={{}} selectedBrands={p.brands} />
      </div>
    </Container>
  )
}
