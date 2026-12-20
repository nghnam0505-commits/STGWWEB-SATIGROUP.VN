import Link from 'next/link'
import React from 'react'

import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { Badge } from '@/components/ui/Display'
import type { ProductCard as Card } from '@/lib/catalog/queries'

import { CompareToggle } from './CompareToggle'

export function ProductCard({ p }: { p: Card }) {
  return (
    <article className="group flex h-full flex-col rounded-card border border-gray-100 bg-white shadow-card transition hover:border-brand-500">
      <Link href={`/san-pham/${p.slug}`} className="block">
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-t-card bg-gray-50">
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image.url} alt={p.image.alt} width={p.image.width ?? undefined} height={p.image.height ?? undefined} loading="lazy" className="h-full w-full object-contain p-4" />
          ) : (
            <span className="flex flex-col items-center gap-2 px-4 text-center">
              <CategoryIcon code={p.category?.code} size="lg" />
              <span className="text-sm font-semibold text-gray-500">{p.brand?.name ?? 'Sati Group'}</span>
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {p.brand ? <Badge>{p.brand.name}</Badge> : null}
          {p.isNew ? <Badge tone="brand">Mới</Badge> : null}
          {p.modelKind === 'family_or_series' ? <Badge tone="warning">Dòng sản phẩm</Badge> : null}
        </div>
        <h3 className="text-base font-semibold leading-snug text-navy-900">
          <Link href={`/san-pham/${p.slug}`} className="hover:text-brand-600">
            {p.name}
          </Link>
        </h3>
        <p className="font-mono text-xs text-gray-600">Model: {p.manufacturerModel}</p>
        {p.cardSpecs.length ? (
          <ul className="space-y-0.5 text-xs text-gray-600">
            {p.cardSpecs.map((s) => (
              <li key={s.label}>
                <span className="text-gray-400">{s.label}:</span> {s.value}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className={p.price.isQuote ? 'text-sm font-semibold text-brand-700' : 'text-lg font-bold text-navy-900'}>{p.price.text}</p>
            {p.price.note ? <p className="text-xs text-gray-400">{p.price.note}</p> : null}
          </div>
          <CompareToggle slug={p.slug} name={p.name} />
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ items }: { items: Card[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((p) => (
        <li key={p.id}>
          <ProductCard p={p} />
        </li>
      ))}
    </ul>
  )
}
