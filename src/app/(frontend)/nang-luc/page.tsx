import type { Metadata } from 'next'
import React from 'react'

import { PageHeader } from '@/components/content/PageHeader'
import { Rich } from '@/components/content/Rich'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getPageBySlug, getSiteSettings, mediaOf } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('nang-luc')
  return {
    title: page?.seo?.title || page?.title || 'Năng lực doanh nghiệp',
    description: page?.seo?.description || page?.intro || 'Năng lực tư vấn, cung cấp và thi công hệ thống công nghệ của SatiGroup.',
    alternates: { canonical: '/nang-luc' },
  }
}

export default async function CapabilitiesPage() {
  const [page, site] = await Promise.all([getPageBySlug('nang-luc'), getSiteSettings()])
  const s = site.raw
  const stats = s?.stats ?? []
  const steps = s?.processSteps ?? []
  const certs = s?.certificates ?? []
  return (
    <>
      <PageHeader crumbs={[{ label: 'Năng lực' }]} title={page?.title || 'Năng lực doanh nghiệp'} intro={page?.intro} />
      {stats.length ? (
        <section className="bg-navy-900 text-white">
          <Container className="py-10">
            <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {stats.map((x, i) => (
                <div key={x.id ?? i}>
                  <dt className="sr-only">{x.label}</dt>
                  <dd className="text-3xl font-extrabold">{x.value}</dd>
                  <dd className="mt-1 text-sm text-gray-200">{x.label}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      ) : null}
      <Container className="grid gap-12 py-10 md:py-14 lg:grid-cols-[2fr_1fr]">
        <div>{page ? <Rich data={page.content} /> : null}</div>
        <aside className="space-y-6">
          {steps.length ? (
            <div className="rounded-card border border-gray-100 bg-white p-5 shadow-card">
              <h2 className="mb-3 font-bold text-navy-900">Quy trình triển khai</h2>
              <ol className="space-y-3">
                {steps.map((st, i) => (
                  <li key={st.id ?? i} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                    <div>
                      <p className="font-semibold text-navy-900">{st.title}</p>
                      {st.description ? <p className="text-sm text-gray-600">{st.description}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          {certs.length ? (
            <div className="rounded-card border border-gray-100 bg-white p-5 shadow-card">
              <h2 className="mb-3 font-bold text-navy-900">Chứng nhận</h2>
              <ul className="space-y-3">
                {certs.map((c, i) => {
                  const img = mediaOf(c.image)
                  return (
                    <li key={c.id ?? i} className="flex items-center gap-3">
                      {img?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img.sizes?.thumbnail?.url || img.url} alt={img.alt} className="h-12 w-auto rounded border" loading="lazy" />
                      ) : null}
                      <span className="text-sm">
                        {c.title}
                        {c.issuer ? <span className="text-gray-600"> · {c.issuer}</span> : null}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}
          <ButtonLink href="/lien-he">Nhận hồ sơ năng lực</ButtonLink>
        </aside>
      </Container>
    </>
  )
}
