import type { Metadata } from 'next'
import React from 'react'

import { ProjectCard } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { Container, EmptyState } from '@/components/ui/Display'
import { getProjects } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Dự án',
  description: 'Dự án hạ tầng ICT, Data Center, ELV và nội thất văn phòng SatiGroup đã triển khai.',
  alternates: { canonical: '/du-an' },
}

export default async function ProjectsPage() {
  const projects = await getProjects()
  return (
    <>
      <PageHeader crumbs={[{ label: 'Dự án' }]} title="Dự án" intro="Một số dự án SatiGroup đã tham gia triển khai." />
      <Container className="py-10 md:py-14">
        {projects.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.id}>
                <ProjectCard p={p} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Danh sách dự án đang được cập nhật" description="Liên hệ SatiGroup để nhận hồ sơ năng lực và danh sách dự án." />
        )}
      </Container>
    </>
  )
}
