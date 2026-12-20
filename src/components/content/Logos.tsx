import Link from 'next/link'
import React from 'react'

import { mediaOf } from '@/lib/content/queries'
import type { Brand, SiteSetting } from '@/payload-types'

type Client = NonNullable<SiteSetting['clients']>[number]

/** Lưới logo thương hiệu (trang chủ, giới thiệu) */
export function BrandLogoGrid({ brands }: { brands: Brand[] }) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {brands.map((b) => {
        const logo = mediaOf(b.logo)
        return (
          <li key={b.id}>
            <Link
              href={`/thuong-hieu/${b.slug}`}
              title={b.name}
              className="flex h-20 items-center justify-center rounded-card border border-gray-100 bg-white px-3 transition hover:border-brand-500 hover:shadow-card"
            >
              {logo?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo.url} alt={logo.alt || b.name} loading="lazy" className="max-h-12 w-auto max-w-full object-contain" />
              ) : (
                <span className="text-base font-bold text-gray-600">{b.name}</span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Logo khách hàng tiêu biểu (Cài đặt website → Trang chủ → Khách hàng tiêu biểu) */
export function ClientLogos({ clients }: { clients: Client[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
      {clients.map((c, i) => {
        const logo = mediaOf(c.logo)
        return (
          <li key={c.id ?? i} title={c.name} className="flex h-20 items-center justify-center rounded-card border border-gray-100 bg-white px-3">
            {logo?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo.url} alt={c.name} loading="lazy" className="max-h-12 w-auto max-w-full object-contain" />
            ) : (
              <span className="text-center text-sm font-semibold text-gray-600">{c.name}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
