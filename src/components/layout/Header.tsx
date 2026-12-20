import Link from 'next/link'
import React from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Display'
import { getSiteSettings } from '@/lib/content/queries'
import { MAIN_NAV } from '@/lib/site'

import { MobileMenu } from './MobileMenu'

export async function Header() {
  const SITE = await getSiteSettings()
  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="hidden border-b-2 border-brand-500 bg-navy-900 text-xs text-gray-100 md:block">
        <Container className="flex h-9 items-center gap-6">
          <a href={SITE.hotlineHref} className="hover:text-white">☎ {SITE.hotline}</a>
          <a href={`mailto:${SITE.email}`} className="hover:text-white">✉ {SITE.email}</a>
        </Container>
      </div>
      <Container className="flex h-16 items-center gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Sati Group – Trang chủ">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-square.png" alt="" width={44} height={44} className="size-11 rounded-sm" />
          <span className="leading-tight">
            <span className="block text-base font-extrabold uppercase tracking-tight text-navy-900">Sati Group</span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-wide text-brand-700 xl:block">Hợp tác kinh doanh – Chia sẻ giá trị</span>
          </span>
        </Link>
        <nav aria-label="Menu chính" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-5 text-sm font-medium text-navy-900">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-brand-600">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ButtonLink href="/yeu-cau-bao-gia" size="sm" className="hidden sm:inline-flex">
            Yêu cầu báo giá
          </ButtonLink>
          <MobileMenu hotline={SITE.hotline} hotlineHref={SITE.hotlineHref} email={SITE.email} />
        </div>
      </Container>
    </header>
  )
}
