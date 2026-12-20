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
      <div className="hidden bg-navy-900 text-xs text-gray-100 md:block">
        <Container className="flex h-9 items-center gap-6">
          <a href={SITE.hotlineHref} className="hover:text-white">☎ {SITE.hotline}</a>
          <a href={`mailto:${SITE.email}`} className="hover:text-white">✉ {SITE.email}</a>
        </Container>
      </div>
      <Container className="flex h-16 items-center gap-6">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-navy-900" aria-label="SatiGroup – Trang chủ">
          Sati<span className="text-brand-600">Group</span>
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
