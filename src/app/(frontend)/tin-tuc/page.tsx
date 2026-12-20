import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { POST_CATEGORIES, PostCard } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { Container, EmptyState, Pagination } from '@/components/ui/Display'
import { parsePage } from '@/lib/catalog/format'
import type { SP } from '@/lib/catalog/params'
import { getPosts } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams
  return {
    title: 'Tin tức',
    description: 'Tin tức, kiến thức kỹ thuật và cập nhật sản phẩm từ SatiGroup.',
    alternates: { canonical: '/tin-tuc' },
    robots: sp.chuyen_muc || sp.page ? { index: false, follow: true } : undefined,
  }
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const page = parsePage(sp.page)
  const cat = typeof sp.chuyen_muc === 'string' && POST_CATEGORIES.some((c) => c.value === sp.chuyen_muc) ? sp.chuyen_muc : undefined
  const res = await getPosts(page, cat)
  const href = (p: number) => {
    const q = new URLSearchParams()
    if (cat) q.set('chuyen_muc', cat)
    if (p > 1) q.set('page', String(p))
    const s = q.toString()
    return s ? `/tin-tuc?${s}` : '/tin-tuc'
  }
  return (
    <>
      <PageHeader crumbs={[{ label: 'Tin tức' }]} title="Tin tức & kiến thức kỹ thuật" />
      <Container className="py-10 md:py-14">
        <nav aria-label="Chuyên mục" className="mb-6 flex flex-wrap gap-2 text-sm">
          <Link href="/tin-tuc" aria-current={!cat ? 'page' : undefined} className="rounded-full border border-gray-200 px-3 py-1 aria-[current=page]:border-brand-600 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700">
            Tất cả
          </Link>
          {POST_CATEGORIES.map((c) => (
            <Link key={c.value} href={`/tin-tuc?chuyen_muc=${c.value}`} aria-current={cat === c.value ? 'page' : undefined} className="rounded-full border border-gray-200 px-3 py-1 aria-[current=page]:border-brand-600 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700">
              {c.label}
            </Link>
          ))}
        </nav>
        {res.docs.length ? (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {res.docs.map((p) => (
                <li key={p.id}>
                  <PostCard p={p} />
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Pagination page={res.page ?? 1} totalPages={res.totalPages} hrefFor={href} />
            </div>
          </>
        ) : (
          <EmptyState title="Chưa có bài viết" description="Tin tức và kiến thức kỹ thuật sẽ sớm được cập nhật." />
        )}
      </Container>
    </>
  )
}
