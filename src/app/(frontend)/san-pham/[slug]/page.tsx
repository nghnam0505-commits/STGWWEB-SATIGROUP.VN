import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { CompareBar, CompareToggle } from '@/components/catalog/CompareToggle'
import { ProductGrid } from '@/components/catalog/ProductCard'
import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { ButtonLink } from '@/components/ui/Button'
import { Badge, Breadcrumb, Container } from '@/components/ui/Display'
import { DOCUMENT_TYPES } from '@/lib/catalog/constants'
import { getPublicProductBySlug } from '@/lib/catalog/queries'
import { SITE } from '@/lib/site'
import { ogImages } from '@/lib/media/og'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getPublicProductBySlug(slug)
  if (!data) return { title: 'Không tìm thấy sản phẩm', robots: { index: false } }
  const { product, card } = data
  const description =
    product.seo?.description ||
    product.shortDescription ||
    `${product.name} (model ${product.manufacturerModel}) – ${card.brand?.name ?? ''}. Tư vấn kỹ thuật và báo giá dự án từ SatiGroup.`
  return {
    title: product.seo?.title || `${product.name} – ${product.manufacturerModel}`,
    description,
    alternates: { canonical: product.seo?.canonical || `/san-pham/${product.slug}` },
    openGraph: { title: product.name, description, images:
        ogImages(typeof product.seo?.ogImage === 'object' ? product.seo.ogImage : null) ??
        (data.images[0] ? [{ url: data.images[0].url, alt: data.images[0].alt }] : undefined),
    },
  }
}

const docTypeLabel = (v: string) => DOCUMENT_TYPES.find((d) => d.value === v)?.label ?? v

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const data = await getPublicProductBySlug(slug)
  if (!data) notFound()
  const { product, card, specs, images, documents, related } = data

  // Nhóm thông số theo groupLabel của định nghĩa
  const groups = new Map<string, typeof specs>()
  for (const s of specs) {
    const g = s.def.groupLabel || 'Thông số kỹ thuật'
    groups.set(g, [...(groups.get(g) ?? []), s])
  }

  const rfqHref = `/yeu-cau-bao-gia?sp=${encodeURIComponent(product.slug)}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    mpn: product.manufacturerModel,
    sku: product.productCode ?? undefined,
    brand: card.brand ? { '@type': 'Brand', name: card.brand.name } : undefined,
    category: card.category?.name,
    image: images.map((i) => i.url),
    description: product.shortDescription ?? undefined,
    url: `${SITE.url}/san-pham/${product.slug}`,
  }

  return (
    <Container className="py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Breadcrumb
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Sản phẩm', href: '/san-pham' },
          ...(card.category ? [{ label: card.category.name, href: `/danh-muc/${card.category.slug}` }] : []),
          { label: product.manufacturerModel },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          {images.length ? (
            <div className="space-y-3">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-card border border-gray-100 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={images[0].url} alt={images[0].alt} width={images[0].width ?? undefined} height={images[0].height ?? undefined} className="h-full w-full object-contain p-6" />
              </div>
              {images.length > 1 ? (
                <ul className="grid grid-cols-4 gap-2">
                  {images.slice(1, 9).map((img) => (
                    <li key={img.url} className="aspect-square overflow-hidden rounded border border-gray-100 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={img.alt} loading="lazy" className="h-full w-full object-contain p-2" />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-card border border-dashed border-gray-200 bg-gray-50 text-center">
              <CategoryIcon code={card.category?.code} size="lg" />
              <span className="text-xl font-bold text-gray-400">{card.brand?.name}</span>
              <span className="font-mono text-sm text-gray-400">{product.manufacturerModel}</span>
              <span className="text-xs text-gray-400">Hình ảnh đang được cập nhật</span>
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-1.5">
            {card.brand ? (
              <Link href={`/thuong-hieu/${card.brand.slug}`}>
                <Badge>{card.brand.name}</Badge>
              </Link>
            ) : null}
            {card.modelKind === 'family_or_series' ? <Badge tone="warning">Dòng sản phẩm</Badge> : null}
            {card.isNew ? <Badge tone="brand">Mới</Badge> : null}
          </div>
          <h1 className="mt-3 text-2xl font-bold text-navy-900 md:text-3xl">{product.name}</h1>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-gray-600">Model hãng</dt>
            <dd className="font-mono font-semibold text-navy-900">{product.manufacturerModel}</dd>
            {product.productCode ? (
              <>
                <dt className="text-gray-600">Mã SatiGroup</dt>
                <dd className="font-mono">{product.productCode}</dd>
              </>
            ) : null}
            {product.warranty ? (
              <>
                <dt className="text-gray-600">Bảo hành</dt>
                <dd>{product.warranty}</dd>
              </>
            ) : null}
          </dl>
          {card.modelKind === 'family_or_series' ? (
            <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-warning-600">
              Đây là một dòng sản phẩm gồm nhiều cấu hình. SatiGroup sẽ tư vấn mã đặt hàng (P/N) chính xác theo nhu cầu của bạn.
            </p>
          ) : null}
          {product.shortDescription ? <p className="mt-4 text-gray-800">{product.shortDescription}</p> : null}

          <div className="mt-6 rounded-card border border-gray-100 bg-gray-50 p-5">
            <p className={card.price.isQuote ? 'text-lg font-semibold text-brand-700' : 'text-2xl font-bold text-navy-900'}>{card.price.text}</p>
            {card.price.note ? <p className="text-xs text-gray-600">{card.price.note}</p> : null}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <ButtonLink href={rfqHref} size="lg">
                Yêu cầu báo giá
              </ButtonLink>
              <ButtonLink href={SITE.hotlineHref} size="lg" variant="outline">
                Gọi {SITE.hotline}
              </ButtonLink>
              <CompareToggle slug={product.slug} name={product.name} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-10">
          <section aria-labelledby="specs">
            <h2 id="specs" className="mb-4 text-xl font-bold text-navy-900">
              Thông số kỹ thuật
            </h2>
            {specs.length ? (
              <div className="space-y-6">
                {Array.from(groups.entries()).map(([g, rows]) => (
                  <table key={g} className="w-full border-collapse text-sm">
                    <caption className="mb-2 text-left font-semibold text-navy-900">{g}</caption>
                    <tbody>
                      {rows.map((s) => (
                        <tr key={s.raw.id ?? s.def.id} className="border-b border-gray-100">
                          <th scope="row" className="w-2/5 py-2 pr-4 text-left font-normal text-gray-600">
                            {s.def.label}
                          </th>
                          <td className="py-2 text-navy-900">{s.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
                <p className="text-xs text-gray-400">Thông số theo tài liệu chính thức của hãng. Vui lòng liên hệ để xác nhận cấu hình trước khi đặt hàng.</p>
              </div>
            ) : (
              <p className="rounded-md bg-gray-50 p-4 text-sm text-gray-600">
                Thông số chi tiết đang được bộ phận kỹ thuật cập nhật từ tài liệu chính hãng. Liên hệ SatiGroup để nhận datasheet.
              </p>
            )}
          </section>

          {product.fullDescription ? (
            <section aria-labelledby="desc">
              <h2 id="desc" className="mb-4 text-xl font-bold text-navy-900">
                Mô tả
              </h2>
              <div className="prose max-w-none text-gray-800">
                <RichText data={product.fullDescription as never} />
              </div>
            </section>
          ) : null}

          {product.applications ? (
            <section aria-labelledby="apps">
              <h2 id="apps" className="mb-4 text-xl font-bold text-navy-900">
                Ứng dụng
              </h2>
              <div className="prose max-w-none text-gray-800">
                <RichText data={product.applications as never} />
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="docs" className="rounded-card border border-gray-100 bg-white p-5">
            <h2 id="docs" className="mb-3 text-base font-bold text-navy-900">
              Tài liệu
            </h2>
            {documents.length ? (
              <ul className="space-y-3 text-sm">
                {documents.map((d) => (
                  <li key={d.id}>
                    <a href={d.url} className="font-medium text-brand-600 hover:underline" target="_blank" rel="noopener">
                      {d.title} (PDF)
                    </a>
                    <p className="text-xs text-gray-400">
                      {docTypeLabel(d.docType)}
                      {d.sourceUrl ? (
                        <>
                          {' · '}
                          <a href={d.sourceUrl} rel="nofollow noopener" target="_blank" className="underline">
                            Nguồn hãng
                          </a>
                        </>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-600">
                Cần datasheet? <Link href={rfqHref} className="text-brand-600 hover:underline">Gửi yêu cầu</Link>, SatiGroup sẽ gửi tài liệu chính hãng.
              </p>
            )}
          </section>
        </aside>
      </div>

      {related.length ? (
        <section aria-labelledby="related" className="mt-12">
          <h2 id="related" className="mb-4 text-xl font-bold text-navy-900">
            Sản phẩm liên quan
          </h2>
          <ProductGrid items={related.slice(0, 6)} />
        </section>
      ) : null}
      <CompareBar />
    </Container>
  )
}
