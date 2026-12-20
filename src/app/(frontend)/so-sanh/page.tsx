import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { Breadcrumb, Container, EmptyState } from '@/components/ui/Display'
import type { SP } from '@/lib/catalog/params'
import { getProductsForCompare } from '@/lib/catalog/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'So sánh sản phẩm', robots: { index: false, follow: true }, alternates: { canonical: '/so-sanh' } }

export default async function ComparePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const raw = Array.isArray(sp.sp) ? sp.sp.join(',') : (sp.sp ?? '')
  const items = await getProductsForCompare(raw.split(',').map((s) => s.trim()).filter(Boolean))

  // Hợp các thông số (theo thứ tự định nghĩa)
  const rows = new Map<string, { label: string; unitSort: number }>()
  for (const it of items) for (const s of it.specs) if (!rows.has(s.def.key)) rows.set(s.def.key, { label: s.def.label, unitSort: s.def.sortOrder ?? 0 })
  const rowList = Array.from(rows.entries()).sort((a, b) => a[1].unitSort - b[1].unitSort)

  return (
    <Container className="py-8">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Sản phẩm', href: '/san-pham' }, { label: 'So sánh' }]} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy-900 md:text-3xl">So sánh sản phẩm</h1>
        {items.length >= 2 ? (
          <ButtonLink href={`/yeu-cau-bao-gia?sp=${items.map((it) => encodeURIComponent(it.card.slug)).join(',')}`} size="sm">
            Báo giá tất cả ({items.length})
          </ButtonLink>
        ) : null}
      </div>
      {items.length < 2 ? (
        <div className="mt-6">
          <EmptyState
            title="Chọn ít nhất 2 sản phẩm để so sánh"
            description="Bấm “+ So sánh” trên thẻ sản phẩm (tối đa 4 sản phẩm)."
            action={<ButtonLink href="/san-pham">Xem sản phẩm</ButtonLink>}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr>
                <th scope="col" className="w-48 p-3 text-left align-bottom text-gray-600">
                  Sản phẩm
                </th>
                {items.map(({ card }) => (
                  <th key={card.id} scope="col" className="p-3 text-left align-bottom">
                    <Link href={`/san-pham/${card.slug}`} className="font-semibold text-navy-900 hover:text-brand-600">
                      {card.name}
                    </Link>
                    <div className="font-mono text-xs font-normal text-gray-600">{card.manufacturerModel}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-100">
                <th scope="row" className="p-3 text-left font-normal text-gray-600">Thương hiệu</th>
                {items.map(({ card }) => <td key={card.id} className="p-3">{card.brand?.name ?? '—'}</td>)}
              </tr>
              <tr className="border-t border-gray-100">
                <th scope="row" className="p-3 text-left font-normal text-gray-600">Giá</th>
                {items.map(({ card }) => <td key={card.id} className="p-3 font-semibold">{card.price.text}</td>)}
              </tr>
              {rowList.map(([key, r]) => (
                <tr key={key} className="border-t border-gray-100">
                  <th scope="row" className="p-3 text-left font-normal text-gray-600">{r.label}</th>
                  {items.map(({ card, specs }) => (
                    <td key={card.id} className="p-3">{specs.find((s) => s.def.key === key)?.value ?? <span className="text-gray-400">Chưa có dữ liệu</span>}</td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-gray-100">
                <td />
                {items.map(({ card }) => (
                  <td key={card.id} className="p-3">
                    <ButtonLink href={`/yeu-cau-bao-gia?sp=${encodeURIComponent(card.slug)}`} size="sm">Yêu cầu báo giá</ButtonLink>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Container>
  )
}
