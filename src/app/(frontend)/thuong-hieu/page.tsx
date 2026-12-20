import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { Badge, Breadcrumb, Container } from '@/components/ui/Display'
import { getBrands, getCategoryCounts } from '@/lib/catalog/queries'
import type { Media } from '@/payload-types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Thương hiệu',
  description: 'Các thương hiệu thiết bị SatiGroup cung cấp và tích hợp trong dự án.',
  alternates: { canonical: '/thuong-hieu' },
}

export default async function BrandsPage() {
  const [brands, counts] = await Promise.all([getBrands(), getCategoryCounts()])
  return (
    <Container className="py-8">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Thương hiệu' }]} />
      <h1 className="mt-4 text-2xl font-bold text-navy-900 md:text-3xl">Thương hiệu</h1>
      <p className="mt-1 text-sm text-gray-600">Trạng thái đối tác chỉ hiển thị khi SatiGroup có giấy chứng nhận còn hiệu lực.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {brands.map((b) => {
          const logo = typeof b.logo === 'object' ? (b.logo as Media | null) : null
          const n = counts.byBrand.get(b.id) ?? 0
          return (
            <li key={b.id}>
              <Link href={`/thuong-hieu/${b.slug}`} className="flex h-full flex-col items-center justify-center gap-2 rounded-card border border-gray-100 bg-white p-4 text-center shadow-card hover:border-brand-500">
                {logo?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo.url} alt={logo.alt || b.name} className="h-10 w-auto object-contain" loading="lazy" />
                ) : (
                  <span className="text-base font-bold text-navy-900">{b.name}</span>
                )}
                {b.partnerStatus === 'authorized' && b.partnerCertificate ? <Badge tone="success">Đối tác ủy quyền</Badge> : null}
                <span className="text-xs text-gray-400">{n > 0 ? `${n} sản phẩm` : 'Liên hệ để được tư vấn'}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Container>
  )
}
