import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { PageHeader } from '@/components/content/PageHeader'
import { LeadForm, type PrefillItem } from '@/components/leads/LeadForm'
import { Container } from '@/components/ui/Display'
import { getPublicProductsBySlugs } from '@/lib/catalog/queries'
import { getSiteSettings, getSolutionBySlug } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Yêu cầu báo giá',
  description: 'Gửi yêu cầu báo giá thiết bị ICT, Data Center, ELV, M&E. SatiGroup phản hồi trong giờ làm việc.',
  alternates: { canonical: '/yeu-cau-bao-gia' },
}

type SP = Promise<Record<string, string | string[] | undefined>>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function QuotePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const [products, solution, site] = await Promise.all([
    getPublicProductsBySlugs(one(sp.sp).split(',')),
    one(sp['giai-phap']) ? getSolutionBySlug(one(sp['giai-phap'])) : Promise.resolve(null),
    getSiteSettings(),
  ])
  const items: PrefillItem[] = products.map((p) => ({ product: p.id, model: p.brand ? `${p.brand} ${p.model}` : p.model, quantity: 1 }))
  // Model khách tìm không thấy trên website (từ trang tìm kiếm) – điền sẵn dạng chữ
  const model = one(sp.model).trim().slice(0, 120)
  if (model && !items.length) items.push({ model, quantity: 1 })

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Yêu cầu báo giá' }]}
        title="Yêu cầu báo giá"
        intro="Điền model và số lượng cần mua, hoặc mô tả nhu cầu. Kỹ sư kinh doanh sẽ liên hệ lại kèm báo giá và tư vấn cấu hình phù hợp."
      />
      <Container className="grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_20rem]">
        <div className="rounded-card border border-gray-100 bg-white p-6 shadow-card">
          <LeadForm
            type="quote"
            items={items}
            showItems
            showFiles
            solution={solution ? { id: solution.id, title: solution.title } : null}
            messageLabel="Ghi chú thêm"
            submitLabel="Gửi yêu cầu báo giá"
          />
        </div>
        <aside className="space-y-4 text-sm text-gray-700">
          <div className="rounded-card bg-gray-50 p-5">
            <h2 className="font-semibold text-navy-900">Cần báo giá nhanh?</h2>
            <p className="mt-2">
              Gọi hotline{' '}
              <a href={site.hotlineHref} className="font-bold text-brand-700">
                {site.hotline}
              </a>{' '}
              hoặc email{' '}
              <a href={`mailto:${site.email}`} className="text-brand-700">
                {site.email}
              </a>
              .
            </p>
          </div>
          <div className="rounded-card bg-gray-50 p-5">
            <h2 className="font-semibold text-navy-900">Có danh mục thiết bị dài?</h2>
            <p className="mt-2">
              Đính kèm file Excel/PDF ngay trong form, hoặc dùng trang{' '}
              <Link href="/gui-boq" className="text-brand-600 underline">
                gửi BOQ dự án
              </Link>
              .
            </p>
          </div>
          <p className="text-xs text-gray-600">Giá, tình trạng hàng và thời gian giao được xác nhận trong báo giá chính thức của SatiGroup.</p>
        </aside>
      </Container>
    </>
  )
}
