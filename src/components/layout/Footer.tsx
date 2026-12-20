import Link from 'next/link'
import React from 'react'

import { Container } from '@/components/ui/Display'
import { PRODUCT_GROUPS, SITE, SOLUTION_GROUPS } from '@/lib/site'

export function Footer() {
  return (
    <footer className="mt-24 bg-navy-950 text-sm text-gray-200">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <p className="text-base font-bold uppercase text-white">{SITE.legalName}</p>
          <p>MST: {SITE.taxCode}</p>
          <p>{SITE.address}</p>
          <p>
            <a href={SITE.hotlineHref} className="hover:text-white">Hotline: {SITE.hotline}</a>
          </p>
          <p>
            <a href={`mailto:${SITE.email}`} className="hover:text-white">{SITE.email}</a>
          </p>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Giải pháp</p>
          <ul className="space-y-1.5">
            {SOLUTION_GROUPS.slice(0, 6).map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Sản phẩm</p>
          <ul className="space-y-1.5">
            {PRODUCT_GROUPS.slice(0, 6).map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Hỗ trợ</p>
          <ul className="space-y-1.5">
            <li><Link href="/yeu-cau-bao-gia" className="hover:text-white">Yêu cầu báo giá</Link></li>
            <li><Link href="/gui-boq" className="hover:text-white">Gửi BOQ</Link></li>
            <li><Link href="/tai-lieu" className="hover:text-white">Tài liệu kỹ thuật</Link></li>
            <li><Link href="/lien-he" className="hover:text-white">Liên hệ</Link></li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-gray-400 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.legalName}.</p>
          <p className="flex gap-4">
            <Link href="/chinh-sach-bao-mat" className="hover:text-white">Chính sách bảo mật</Link>
            <Link href="/dieu-khoan-su-dung" className="hover:text-white">Điều khoản sử dụng</Link>
          </p>
        </Container>
      </div>
    </footer>
  )
}
