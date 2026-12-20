import type { Metadata, Viewport } from 'next'
import React from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SITE } from '@/lib/site'

import './globals.css'

// Header/footer đọc cài đặt từ CMS ở mỗi request: không prerender lúc build (build không có database)
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'SatiGroup – Giải pháp ICT, Data Center, ELV, M&E và Nội thất văn phòng',
    template: '%s | SatiGroup',
  },
  description:
    'SatiGroup cung cấp giải pháp tích hợp hệ thống, thiết bị công nghệ, thi công hạ tầng ICT, Data Center, M&E, ELV và nội thất văn phòng.',
  // Chặn index cho đến khi go-live (Phase 7)
  robots: process.env.ALLOW_INDEXING === 'true' ? undefined : { index: false, follow: false },
}

// Không chặn phóng to (khắc phục lỗi user-scalable=no của site cũ)
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b1f3a',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:p-2">
          Bỏ qua đến nội dung chính
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
