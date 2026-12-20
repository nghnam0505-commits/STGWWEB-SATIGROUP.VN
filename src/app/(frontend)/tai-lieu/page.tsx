import type { Metadata } from 'next'
import React from 'react'

import { PageHeader } from '@/components/content/PageHeader'
import { ButtonLink } from '@/components/ui/Button'
import { Container, EmptyState, Pagination } from '@/components/ui/Display'
import { DOCUMENT_TYPES } from '@/lib/catalog/constants'
import { parsePage } from '@/lib/catalog/format'
import type { SP } from '@/lib/catalog/params'
import { getBrands } from '@/lib/catalog/queries'
import { getPublicDocuments } from '@/lib/content/queries'
import type { Brand } from '@/payload-types'

export const dynamic = 'force-dynamic'

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams
  return {
    title: 'Tài liệu kỹ thuật',
    description: 'Datasheet, catalogue, hướng dẫn sử dụng và chứng chỉ chính hãng của thiết bị SatiGroup cung cấp.',
    alternates: { canonical: '/tai-lieu' },
    robots: sp.hang || sp.loai || sp.q || sp.page ? { index: false, follow: true } : undefined,
  }
}

const fmtSize = (n?: number | null) => (n ? (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`) : '')

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const brands = await getBrands()
  const brandSlug = one(sp.hang)
  const brand = brands.find((b) => b.slug === brandSlug)
  const docType = DOCUMENT_TYPES.some((d) => d.value === one(sp.loai)) ? one(sp.loai) : ''
  const q = one(sp.q).trim().slice(0, 80)
  const page = parsePage(sp.page)
  const res = await getPublicDocuments({ page, brandId: brand?.id, docType: docType || undefined, q: q || undefined })
  const href = (p: number) => {
    const u = new URLSearchParams()
    if (brandSlug) u.set('hang', brandSlug)
    if (docType) u.set('loai', docType)
    if (q) u.set('q', q)
    if (p > 1) u.set('page', String(p))
    const s = u.toString()
    return s ? `/tai-lieu?${s}` : '/tai-lieu'
  }
  return (
    <>
      <PageHeader crumbs={[{ label: 'Tài liệu kỹ thuật' }]} title="Tài liệu kỹ thuật" intro="Tài liệu chính hãng, ghi rõ nguồn. Cần tài liệu chưa có? Hãy gửi yêu cầu cho SatiGroup." />
      <Container className="py-10 md:py-14">
        <form method="get" action="/tai-lieu" className="mb-6 grid gap-3 md:grid-cols-[1fr_200px_200px_auto]">
          <label className="sr-only" htmlFor="doc-q">Tìm tài liệu</label>
          <input id="doc-q" name="q" defaultValue={q} placeholder="Tên tài liệu, model…" className="h-10 rounded-md border border-gray-200 px-3 text-sm" />
          <label className="sr-only" htmlFor="doc-brand">Thương hiệu</label>
          <select id="doc-brand" name="hang" defaultValue={brandSlug} className="h-10 rounded-md border border-gray-200 px-2 text-sm">
            <option value="">Tất cả thương hiệu</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>{b.name}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="doc-type">Loại tài liệu</label>
          <select id="doc-type" name="loai" defaultValue={docType} className="h-10 rounded-md border border-gray-200 px-2 text-sm">
            <option value="">Tất cả loại</option>
            {DOCUMENT_TYPES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
          <button type="submit" className="h-10 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">Lọc</button>
        </form>
        {res.docs.length ? (
          <>
            <ul className="divide-y divide-gray-100 rounded-card border border-gray-100 bg-white">
              {res.docs.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <a href={d.url ?? '#'} target="_blank" rel="noopener" className="font-semibold text-navy-900 hover:text-brand-600">{d.title}</a>
                    <p className="text-xs text-gray-600">
                      {DOCUMENT_TYPES.find((t) => t.value === d.docType)?.label}
                      {typeof d.brand === 'object' && d.brand ? ` · ${(d.brand as Brand).name}` : ''}
                      {d.filesize ? ` · PDF ${fmtSize(d.filesize)}` : ''}
                      {d.sourceUrl ? <> · <a href={d.sourceUrl} target="_blank" rel="nofollow noopener" className="underline">Nguồn hãng</a></> : null}
                    </p>
                  </div>
                  <a href={d.url ?? '#'} target="_blank" rel="noopener" className="rounded border border-gray-200 px-3 py-1.5 text-sm hover:border-brand-500">Tải PDF</a>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Pagination page={res.page ?? 1} totalPages={res.totalPages} hrefFor={href} />
            </div>
          </>
        ) : (
          <EmptyState
            title="Chưa có tài liệu phù hợp"
            description="Tài liệu chính hãng đang được cập nhật. Gửi yêu cầu để SatiGroup gửi datasheet bạn cần."
            action={<ButtonLink href="/lien-he">Yêu cầu tài liệu</ButtonLink>}
          />
        )}
      </Container>
    </>
  )
}
