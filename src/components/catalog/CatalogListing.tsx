import React from 'react'

import { EmptyState, Pagination } from '@/components/ui/Display'
import { ButtonLink } from '@/components/ui/Button'
import type { SortValue } from '@/lib/catalog/format'
import type { ListResult } from '@/lib/catalog/queries'

import { CompareBar } from './CompareToggle'
import { Filters, SortSelect } from './Filters'
import { ProductGrid } from './ProductCard'

type Props = {
  basePath: string
  result: ListResult
  q?: string
  sort: SortValue
  selected: Record<string, string[]>
  selectedBrands: string[]
  showBrandFacet?: boolean
}

/** Khung danh sách sản phẩm dùng chung cho /san-pham, /danh-muc/[slug], /thuong-hieu/[slug] */
export function CatalogListing({ basePath, result, q, sort, selected, selectedBrands, showBrandFacet = true }: Props) {
  const keep: Record<string, string[]> = {}
  if (q) keep.q = [q]
  if (selectedBrands.length) keep.hang = selectedBrands
  for (const [k, v] of Object.entries(selected)) keep[`f.${k}`] = v

  const hrefFor = (p: number) => {
    const sp = new URLSearchParams()
    for (const [k, vals] of Object.entries(keep)) vals.forEach((v) => sp.append(k, v))
    if (sort !== 'relevance') sp.set('sort', sort)
    if (p > 1) sp.set('page', String(p))
    const s = sp.toString()
    return s ? `${basePath}?${s}` : basePath
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <details className="rounded-card border border-gray-100 bg-white p-4 lg:open:block" open>
          <summary className="cursor-pointer text-sm font-semibold text-navy-900 lg:hidden">Bộ lọc</summary>
          <div className="mt-3 lg:mt-0">
            <Filters
              basePath={basePath}
              q={q}
              sort={sort}
              facets={result.facets}
              brandFacet={showBrandFacet ? result.brandFacet : undefined}
              selected={selected}
              selectedBrands={selectedBrands}
            />
          </div>
        </details>
      </aside>
      <section aria-label="Kết quả">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600" aria-live="polite">
            {result.total} sản phẩm{q ? <> cho “<strong className="text-navy-900">{q}</strong>”</> : null}
          </p>
          <SortSelect basePath={basePath} current={sort} keep={keep} />
        </div>
        {result.docs.length ? (
          <>
            <ProductGrid items={result.docs} />
            <div className="mt-8">
              <Pagination page={result.page} totalPages={result.totalPages} hrefFor={hrefFor} />
            </div>
          </>
        ) : (
          <EmptyState
            title={q ? 'Không tìm thấy sản phẩm phù hợp' : 'Chưa có sản phẩm công khai'}
            description={
              q
                ? 'Thử nhập một phần model (ví dụ "ES226"), bỏ bớt bộ lọc, hoặc gửi yêu cầu để SatiGroup tìm giúp bạn.'
                : 'Sản phẩm trong nhóm này đang được kỹ thuật xác minh thông số. Bạn vẫn có thể gửi yêu cầu báo giá theo model cần tìm.'
            }
            action={<ButtonLink href={`/yeu-cau-bao-gia${q ? `?model=${encodeURIComponent(q)}` : ''}`}>Gửi yêu cầu báo giá</ButtonLink>}
          />
        )}
      </section>
      <CompareBar />
    </div>
  )
}
