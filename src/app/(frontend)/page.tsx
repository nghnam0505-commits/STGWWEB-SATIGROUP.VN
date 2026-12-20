import React from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { Card, Container } from '@/components/ui/Display'
import { SOLUTION_GROUPS } from '@/lib/site'

/** Trang chủ tạm (Phase 2). Trang chủ đầy đủ 9 khối được làm ở Phase 4. */
export default function HomePage() {
  return (
    <>
      <section className="bg-navy-900 text-white">
        <Container className="py-20 md:py-28">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand-500">SatiGroup</p>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
            Tích hợp hệ thống ICT, Data Center, ELV, M&amp;E và nội thất văn phòng
          </h1>
          <p className="mt-6 max-w-2xl text-base text-gray-200 md:text-lg">
            Giải pháp, thiết bị công nghệ và thi công hạ tầng cho doanh nghiệp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/giai-phap" size="lg">Khám phá giải pháp</ButtonLink>
            <ButtonLink href="/san-pham" size="lg" variant="outline">Tìm sản phẩm</ButtonLink>
          </div>
        </Container>
      </section>
      <Container className="py-16">
        <h2 className="mb-8 text-2xl font-bold text-navy-900">Lĩnh vực giải pháp</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SOLUTION_GROUPS.map((name) => (
            <li key={name}>
              <Card className="h-full p-5 font-semibold text-navy-900">{name}</Card>
            </li>
          ))}
        </ul>
      </Container>
    </>
  )
}
