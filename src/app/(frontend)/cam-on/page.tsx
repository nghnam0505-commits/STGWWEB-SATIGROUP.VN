import type { Metadata } from 'next'
import React from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getSiteSettings } from '@/lib/content/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Cảm ơn bạn',
  robots: { index: false, follow: false },
}

type SP = Promise<Record<string, string | string[] | undefined>>

export default async function ThanksPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const raw = Array.isArray(sp.ma) ? sp.ma[0] : sp.ma
  const code = raw && /^RFQ-\d{6}-[A-Z0-9]{4}$/.test(raw) ? raw : null
  const site = await getSiteSettings()
  return (
    <Container className="max-w-2xl py-16 text-center md:py-24">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-brand-50 text-3xl text-brand-600" aria-hidden="true">
        ✓
      </div>
      <h1 className="text-3xl font-bold text-navy-900">SatiGroup đã nhận yêu cầu của bạn</h1>
      {code ? (
        <p className="mt-4 text-gray-700">
          Mã yêu cầu: <strong className="font-mono text-navy-900">{code}</strong>
        </p>
      ) : null}
      <p className="mt-3 text-gray-600">
        Bộ phận kinh doanh sẽ liên hệ lại trong giờ làm việc. Email xác nhận đã được gửi tới hộp thư của bạn. Cần hỗ trợ gấp, gọi{' '}
        <a href={site.hotlineHref} className="font-semibold text-brand-700">
          {site.hotline}
        </a>
        .
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/san-pham">Xem sản phẩm</ButtonLink>
        <ButtonLink href="/giai-phap" variant="outline">
          Giải pháp
        </ButtonLink>
      </div>
    </Container>
  )
}
