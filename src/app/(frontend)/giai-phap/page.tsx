import type { Metadata } from 'next'
import React from 'react'

import { SolutionCard } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { Container, EmptyState } from '@/components/ui/Display'
import { getSolutions } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Giải pháp',
  description: 'Giải pháp hạ tầng ICT, Data Center, ELV, M&E, Smart Office và nội thất văn phòng của SatiGroup.',
  alternates: { canonical: '/giai-phap' },
}

export default async function SolutionsPage() {
  const solutions = await getSolutions()
  return (
    <>
      <PageHeader crumbs={[{ label: 'Giải pháp' }]} title="Giải pháp" intro="Tư vấn, thiết kế, cung cấp thiết bị và thi công trọn gói cho từng lĩnh vực." />
      <Container className="py-10 md:py-14">
        {solutions.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {solutions.map((s) => (
              <li key={s.id}>
                <SolutionCard s={s} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Nội dung giải pháp đang được cập nhật" />
        )}
      </Container>
    </>
  )
}
