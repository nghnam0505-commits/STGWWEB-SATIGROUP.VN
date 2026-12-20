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
    'Sati Group cung cấp giải pháp viễn thông, Data Center, hạ tầng CNTT, camera, kiểm soát ra vào, PCCC, âm thanh, cơ điện M&E và nội thất văn phòng. Thiết bị chính hãng, thi công trọn gói.',
  applicationName: 'SatiGroup',
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '32x32' }, { url: '/brand/favicon-64.png', type: 'image/png', sizes: '64x64' }],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'SatiGroup',
    images: [{ url: '/brand/og-default.jpg', width: 1200, height: 630, alt: 'Công ty Cổ phần Sati Group' }],
  },
  twitter: { card: 'summary_large_image', images: ['/brand/og-default.jpg'] },
  formatDetection: { telephone: true, email: true, address: false },
  // Chặn index cho đến khi go-live (Phase 7)
  robots: process.env.ALLOW_INDEXING === 'true' ? undefined : { index: false, follow: false },
}

// Không chặn phóng to (khắc phục lỗi user-scalable=no của site cũ)
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ff8426',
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
