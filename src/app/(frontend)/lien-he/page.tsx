import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { PageHeader } from '@/components/content/PageHeader'
import { LeadForm } from '@/components/leads/LeadForm'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getSiteSettings } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Liên hệ',
  description: 'Liên hệ SatiGroup: hotline, email, địa chỉ văn phòng. Tư vấn giải pháp và báo giá thiết bị.',
  alternates: { canonical: '/lien-he' },
}

export default async function ContactPage() {
  const site = await getSiteSettings()
  return (
    <>
      <PageHeader crumbs={[{ label: 'Liên hệ' }]} title="Liên hệ SatiGroup" intro="Gọi hotline, gửi email hoặc gửi yêu cầu, kỹ sư của chúng tôi sẽ phản hồi trong giờ làm việc." />
      <Container className="grid gap-10 py-10 md:py-14 lg:grid-cols-2">
        <div className="space-y-6">
          <dl className="space-y-4 rounded-card border border-gray-100 bg-white p-6 shadow-card">
            <div>
              <dt className="text-sm text-gray-600">Công ty</dt>
              <dd className="font-semibold text-navy-900">{site.legalName}</dd>
              <dd className="text-sm text-gray-600">MST: {site.taxCode}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-600">Địa chỉ</dt>
              <dd className="font-semibold text-navy-900">{site.address}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-600">Hotline</dt>
              <dd><a href={site.hotlineHref} className="text-lg font-bold text-brand-700">{site.hotline}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-gray-600">Email</dt>
              <dd><a href={`mailto:${site.email}`} className="font-semibold text-brand-700">{site.email}</a></dd>
            </div>
            {site.workingHours ? (
              <div>
                <dt className="text-sm text-gray-600">Giờ làm việc</dt>
                <dd className="text-navy-900">{site.workingHours}</dd>
              </div>
            ) : null}
          </dl>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/yeu-cau-bao-gia">Yêu cầu báo giá</ButtonLink>
            <ButtonLink href="/gui-boq" variant="outline">Gửi BOQ</ButtonLink>
            {site.zaloUrl ? <ButtonLink href={site.zaloUrl} variant="ghost">Chat Zalo</ButtonLink> : null}
          </div>
          {site.mapEmbedUrl ? (
            <iframe title="Bản đồ văn phòng SatiGroup" src={site.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full rounded-card border-0" />
          ) : (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`}
              target="_blank"
              rel="noopener"
              className="flex h-80 items-center justify-center rounded-card border border-dashed border-gray-200 bg-gray-50 text-sm font-semibold text-brand-700"
            >
              Xem đường đi trên Google Maps ↗
            </a>
          )}
        </div>
        <div id="contact-form" className="rounded-card border border-gray-100 bg-white p-6 shadow-card">
          <h2 className="mb-1 text-xl font-bold text-navy-900">Gửi yêu cầu tư vấn</h2>
          <p className="mb-5 text-sm text-gray-600">Cần báo giá theo danh sách thiết bị? Dùng form <Link href="/yeu-cau-bao-gia" className="text-brand-600 underline">yêu cầu báo giá</Link> hoặc <Link href="/gui-boq" className="text-brand-600 underline">gửi BOQ</Link>.</p>
          <LeadForm type="contact" messageLabel="Nội dung cần tư vấn" submitLabel="Gửi liên hệ" />
        </div>
      </Container>
    </>
  )
}
