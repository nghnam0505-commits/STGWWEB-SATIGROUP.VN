import Link from 'next/link'
import React from 'react'

import type { Facet } from '@/lib/catalog/queries'
import { SORTS, type SortValue } from '@/lib/catalog/format'

type Props = {
  basePath: string
  q?: string
  sort: SortValue
  facets: Facet[]
  brandFacet?: { value: string; label: string; count: number }[]
  selected: Record<string, string[]>
  selectedBrands: string[]
}

/**
 * Bộ lọc dạng form GET: hoạt động không cần JavaScript, URL chia sẻ được.
 * Trang có bộ lọc được đặt noindex (xem generateMetadata của từng trang).
 */
export function Filters({ basePath, q, sort, facets, brandFacet, selected, selectedBrands }: Props) {
  const hasAny = selectedBrands.length > 0 || Object.keys(selected).length > 0
  return (
    <form action={basePath} method="get" className="space-y-5" aria-label="Bộ lọc sản phẩm">
      {q ? <input type="hidden" name="q" value={q} /> : null}
      {sort !== 'relevance' ? <input type="hidden" name="sort" value={sort} /> : null}
      {brandFacet && brandFacet.length > 1 ? (
        <FacetGroup title="Thương hiệu">
          {brandFacet.map((o) => (
            <Check key={o.value} name="hang" value={o.value} label={o.label} count={o.count} checked={selectedBrands.includes(o.value)} />
          ))}
        </FacetGroup>
      ) : null}
      {facets.map((f) => (
        <FacetGroup key={f.key} title={f.label}>
          {f.options.map((o) => (
            <Check key={o.value} name={`f.${f.key}`} value={o.value} label={o.label} count={o.count} checked={selected[f.key]?.includes(o.value) ?? false} />
          ))}
        </FacetGroup>
      ))}
      {brandFacet && brandFacet.length <= 1 && facets.length === 0 ? (
        <p className="text-sm text-gray-600">Bộ lọc thông số sẽ xuất hiện khi sản phẩm trong nhóm được xác minh thông số.</p>
      ) : (
        <div className="flex gap-2">
          <button type="submit" className="rounded bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Áp dụng
          </button>
          {hasAny ? (
            <Link href={q ? `${basePath}?q=${encodeURIComponent(q)}` : basePath} className="rounded px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
              Xóa lọc
            </Link>
          ) : null}
        </div>
      )}
    </form>
  )
}

function FacetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-navy-900">{title}</legend>
      <div className="max-h-56 space-y-1 overflow-auto pr-1">{children}</div>
    </fieldset>
  )
}

function Check({ name, value, label, count, checked }: { name: string; value: string; label: string; count: number; checked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
      <input type="checkbox" name={name} value={value} defaultChecked={checked} className="h-4 w-4 accent-brand-600" />
      <span className="flex-1">{label}</span>
      <span className="text-xs text-gray-400">{count}</span>
    </label>
  )
}

export function SortSelect({ basePath, current, keep }: { basePath: string; current: SortValue; keep: Record<string, string[]> }) {
  return (
    <form action={basePath} method="get" className="flex items-center gap-2">
      {Object.entries(keep).flatMap(([k, vals]) => vals.map((v) => <input key={`${k}=${v}`} type="hidden" name={k} value={v} />))}
      <label htmlFor="sort" className="text-sm text-gray-600">
        Sắp xếp
      </label>
      <select id="sort" name="sort" defaultValue={current} className="h-9 rounded border border-gray-200 px-2 text-sm">
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <button type="submit" className="h-9 rounded border border-gray-200 px-3 text-sm hover:bg-gray-50">
        Áp dụng
      </button>
    </form>
  )
}
