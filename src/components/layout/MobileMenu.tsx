'use client'

import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import { MAIN_NAV } from '@/lib/site'

export function MobileMenu({ hotline, hotlineHref, email }: { hotline: string; hotlineHref: string; email: string }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Đóng menu' : 'Mở menu'}
        onClick={() => setOpen((v) => !v)}
        className="flex size-11 items-center justify-center rounded-md text-2xl text-navy-900 hover:bg-gray-50"
      >
        {open ? '✕' : '☰'}
      </button>
      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-50 flex flex-col overflow-y-auto bg-white px-4 pb-24 pt-4">
          <nav aria-label="Menu di động">
            <ul className="divide-y divide-gray-100">
              {MAIN_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="block py-4 text-base font-medium text-navy-900">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-6 space-y-2 text-sm text-gray-600">
            <a href={hotlineHref} className="block">☎ {hotline}</a>
            <a href={`mailto:${email}`} className="block">✉ {email}</a>
          </div>
          <div className="fixed inset-x-0 bottom-0 border-t border-gray-100 bg-white p-4">
            <Link
              href="/yeu-cau-bao-gia"
              onClick={() => setOpen(false)}
              className="flex h-12 w-full items-center justify-center rounded-md bg-brand-600 font-semibold text-white"
            >
              Yêu cầu báo giá
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}
