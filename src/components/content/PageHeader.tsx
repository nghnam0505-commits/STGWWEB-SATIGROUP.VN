import React from 'react'

import { Breadcrumb, Container, type Crumb } from '@/components/ui/Display'

/** Đầu trang nội dung: breadcrumb + tiêu đề + đoạn mở đầu */
export function PageHeader({ crumbs, title, intro, children }: { crumbs: Crumb[]; title: string; intro?: string | null; children?: React.ReactNode }) {
  return (
    <section className="border-b border-gray-100 bg-gray-50">
      <Container className="py-8 md:py-12">
        <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, ...crumbs]} />
        <h1 className="mt-4 text-3xl font-bold text-navy-900 md:text-4xl">{title}</h1>
        {intro ? <p className="mt-3 max-w-3xl text-base text-gray-600 md:text-lg">{intro}</p> : null}
        {children}
      </Container>
    </section>
  )
}
