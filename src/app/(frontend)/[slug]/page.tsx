import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { PageHeader } from '@/components/content/PageHeader'
import { Rich } from '@/components/content/Rich'
import { Container } from '@/components/ui/Display'
import { getPageBySlug } from '@/lib/content/queries'
import { lexicalToText } from '@/lib/lexical'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

/** Trang nội dung do Marketing tạo trong CMS: /gioi-thieu, /chinh-sach-bao-mat, /dieu-khoan-su-dung, … */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPageBySlug((await params).slug)
  if (!page) return { title: 'Không tìm thấy trang' }
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || page.intro || lexicalToText(page.content, 160),
    alternates: { canonical: page.seo?.canonical || `/${page.slug}` },
  }
}

export default async function CmsPage({ params }: Props) {
  const page = await getPageBySlug((await params).slug)
  if (!page) notFound()
  return (
    <>
      <PageHeader crumbs={[{ label: page.title }]} title={page.title} intro={page.intro} />
      <Container className="py-10 md:py-14">
        <article className="max-w-3xl">
          <Rich data={page.content} />
        </article>
      </Container>
    </>
  )
}
