import Link from 'next/link'
import React from 'react'

import { SearchBox } from '@/components/catalog/SearchBox'
import { PostCard, ProjectCard, SolutionCard } from '@/components/content/Cards'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getCategories, getCategoryCounts } from '@/lib/catalog/queries'
import { getHomeBrands, getPosts, getProjects, getSiteSettings, getSolutions, mediaOf } from '@/lib/content/queries'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'

function Section({ id, title, action, children, muted }: { id?: string; title: string; action?: React.ReactNode; children: React.ReactNode; muted?: boolean }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={muted ? 'bg-gray-50' : undefined}>
      <Container className="py-14 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <h2 id={id ? `${id}-title` : undefined} className="text-2xl font-bold text-navy-900 md:text-3xl">
            {title}
          </h2>
          {action}
        </div>
        {children}
      </Container>
    </section>
  )
}

export default async function HomePage() {
  const [site, solutions, categories, counts, brands, projects, posts] = await Promise.all([
    getSiteSettings(),
    getSolutions(true),
    getCategories(),
    getCategoryCounts(),
    getHomeBrands(),
    getProjects({ featuredOnly: true }),
    getPosts(1),
  ])
  const s = site.raw
  const heroImg = mediaOf(s?.heroImage)
  const stats = s?.stats ?? []
  const steps = s?.processSteps ?? []
  const certs = s?.certificates ?? []
  const commitments = s?.commitments ?? []
  const base = SITE.url.replace(/\/$/, '')
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${base}/#organization`,
    name: 'SatiGroup',
    legalName: site.legalName,
    url: base,
    taxID: site.taxCode,
    email: site.email,
    telephone: site.hotline,
    address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'TP. Hồ Chí Minh', addressCountry: 'VN' },
    contactPoint: [{ '@type': 'ContactPoint', telephone: site.hotline, email: site.email, contactType: 'sales', areaServed: 'VN', availableLanguage: ['vi', 'en'] }],
  }
  const webLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: base,
    name: 'SatiGroup',
    potentialAction: { '@type': 'SearchAction', target: `${base}/san-pham?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
  }

  return (
    <>
      <JsonLd data={[orgLd, webLd]} />
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        {heroImg?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImg.url} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <Container className="relative py-20 md:py-28">
          {s?.heroEyebrow ? <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand-500">{s.heroEyebrow}</p> : null}
          <h1 className="max-w-3xl text-3xl font-bold leading-tight md:text-5xl">{s?.heroTitle || 'Tích hợp hệ thống ICT, Data Center, ELV, M&E và nội thất văn phòng'}</h1>
          {s?.heroSubtitle ? <p className="mt-6 max-w-2xl text-base text-gray-200 md:text-lg">{s.heroSubtitle}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/giai-phap" size="lg">
              Khám phá giải pháp
            </ButtonLink>
            <Link href="/san-pham" className="inline-flex h-12 items-center rounded-md border border-white/40 px-6 font-semibold text-white hover:bg-white/10">
              Tìm sản phẩm
            </Link>
          </div>
          <div className="mt-8 max-w-xl rounded-md bg-white p-1 text-gray-800">
            <SearchBox />
          </div>
        </Container>
      </section>

      {/* 2. Giải pháp cốt lõi */}
      {solutions.length ? (
        <Section id="solutions" title="Giải pháp cốt lõi" action={<Link href="/giai-phap" className="text-sm font-semibold text-brand-600 hover:underline">Xem tất cả giải pháp →</Link>}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {solutions.slice(0, 6).map((x) => (
              <li key={x.id}>
                <SolutionCard s={x} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* 3. Danh mục sản phẩm */}
      <Section id="products" title="Danh mục sản phẩm" muted action={<Link href="/san-pham" className="text-sm font-semibold text-brand-600 hover:underline">Tra cứu sản phẩm →</Link>}>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {categories
            .filter((c) => !c.parent)
            .map((c) => (
              <li key={c.id}>
                <Link href={`/danh-muc/${c.slug}`} className="flex h-full items-center justify-between gap-2 rounded-card border border-gray-100 bg-white px-4 py-4 text-sm font-medium text-navy-900 shadow-card hover:border-brand-500">
                  <span>{c.name}</span>
                  {counts.byCategory.get(c.id) ? <span className="text-xs text-gray-400">{counts.byCategory.get(c.id)}</span> : null}
                </Link>
              </li>
            ))}
        </ul>
      </Section>

      {/* 4. Thương hiệu */}
      {brands.length ? (
        <Section id="brands" title="Thương hiệu chúng tôi cung cấp" action={<Link href="/thuong-hieu" className="text-sm font-semibold text-brand-600 hover:underline">Tất cả thương hiệu →</Link>}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {brands.map((b) => {
              const logo = mediaOf(b.logo)
              return (
                <li key={b.id}>
                  <Link href={`/thuong-hieu/${b.slug}`} className="flex h-20 items-center justify-center rounded-card border border-gray-100 bg-white px-4 grayscale transition hover:border-brand-500 hover:grayscale-0">
                    {logo?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logo.url} alt={logo.alt || b.name} loading="lazy" className="max-h-10 w-auto object-contain" />
                    ) : (
                      <span className="text-base font-bold text-gray-600">{b.name}</span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </Section>
      ) : null}

      {/* 5. Dự án tiêu biểu */}
      {projects.length ? (
        <Section id="portfolio" title="Dự án tiêu biểu" muted action={<Link href="/du-an" className="text-sm font-semibold text-brand-600 hover:underline">Xem dự án →</Link>}>
          <ul className="grid gap-4 md:grid-cols-3">
            {projects.slice(0, 3).map((p) => (
              <li key={p.id}>
                <ProjectCard p={p} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* 6. Quy trình */}
      {steps.length ? (
        <Section id="process" title="Quy trình triển khai">
          <ol className="grid gap-4 md:grid-cols-5">
            {steps.map((st, i) => (
              <li key={st.id ?? i} className="rounded-card border border-gray-100 bg-white p-5 shadow-card">
                <span className="flex size-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-3 font-semibold text-navy-900">{st.title}</h3>
                {st.description ? <p className="mt-1 text-sm text-gray-600">{st.description}</p> : null}
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {/* 7. Năng lực & chứng nhận */}
      {stats.length || certs.length || commitments.length ? (
        <section id="commitment" className="bg-navy-900 text-white">
          <Container className="py-14 md:py-20">
            <h2 className="text-2xl font-bold md:text-3xl">Năng lực & cam kết</h2>
            {stats.length ? (
              <dl className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
                {stats.map((x, i) => (
                  <div key={x.id ?? i}>
                    <dt className="sr-only">{x.label}</dt>
                    <dd className="text-3xl font-extrabold text-white md:text-4xl">{x.value}</dd>
                    <dd className="mt-1 text-sm text-gray-200">{x.label}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {commitments.length ? (
              <ul className="mt-10 grid gap-4 md:grid-cols-3">
                {commitments.map((c, i) => (
                  <li key={c.id ?? i} className="rounded-card border border-white/10 p-5">
                    <h3 className="font-semibold">{c.title}</h3>
                    {c.description ? <p className="mt-1 text-sm text-gray-200">{c.description}</p> : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {certs.length ? (
              <ul className="mt-10 flex flex-wrap gap-3">
                {certs.map((c, i) => (
                  <li key={c.id ?? i} className="rounded bg-white/10 px-3 py-2 text-sm">
                    {c.title}
                    {c.issuer ? <span className="text-gray-200"> · {c.issuer}</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8">
              <Link href="/nang-luc" className="text-sm font-semibold text-brand-500 hover:underline">
                Xem năng lực doanh nghiệp →
              </Link>
            </div>
          </Container>
        </section>
      ) : null}

      {/* 8. Tin tức */}
      {posts.docs.length ? (
        <Section id="news" title="Tin tức & kiến thức kỹ thuật" action={<Link href="/tin-tuc" className="text-sm font-semibold text-brand-600 hover:underline">Tất cả tin tức →</Link>}>
          <ul className="grid gap-4 md:grid-cols-3">
            {posts.docs.slice(0, 3).map((p) => (
              <li key={p.id}>
                <PostCard p={p} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* 9. Tư vấn nhanh */}
      <section id="contact" className="bg-brand-50">
        <Container className="grid gap-8 py-14 md:grid-cols-2 md:py-20">
          <div>
            <h2 className="text-2xl font-bold text-navy-900 md:text-3xl">Cần tư vấn giải pháp hoặc báo giá?</h2>
            <p className="mt-3 text-gray-600">Gửi yêu cầu hoặc danh mục thiết bị (BOQ), kỹ sư SatiGroup sẽ liên hệ lại trong giờ làm việc.</p>
            <p className="mt-4 text-sm text-gray-800">
              Hotline: <a href={site.hotlineHref} className="font-semibold text-brand-700">{site.hotline}</a> · Email:{' '}
              <a href={`mailto:${site.email}`} className="font-semibold text-brand-700">{site.email}</a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <ButtonLink href="/yeu-cau-bao-gia" size="lg">Yêu cầu báo giá</ButtonLink>
            <ButtonLink href="/gui-boq" size="lg" variant="outline">Gửi BOQ dự án</ButtonLink>
            <ButtonLink href="/lien-he" size="lg" variant="ghost">Liên hệ</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  )
}
