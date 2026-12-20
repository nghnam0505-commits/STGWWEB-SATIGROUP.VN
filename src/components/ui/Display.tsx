import Link from 'next/link'
import React from 'react'

import { JsonLd } from '@/components/seo/JsonLd'
import { cn } from '@/lib/cn'
import { SITE } from '@/lib/site'

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('rounded-card border border-gray-100 bg-white shadow-card', className)}>{children}</div>
}

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger'
const tones: Record<Tone, string> = {
  neutral: 'bg-gray-100 text-gray-800',
  brand: 'bg-brand-100 text-brand-700',
  success: 'bg-green-100 text-success-600',
  warning: 'bg-amber-100 text-warning-600',
  danger: 'bg-red-100 text-danger-600',
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold', tones[tone])}>{children}</span>
}

export type Crumb = { label: string; href?: string }

/** Breadcrumb (schema BreadcrumbList sẽ được thêm ở Phase 6) */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  const base = SITE.url.replace(/\/$/, '')
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${base}${item.href}` } : {}),
    })),
  }
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
      <JsonLd data={ld} />
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1">
            {i > 0 ? <span aria-hidden>›</span> : null}
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className="hover:text-brand-600">
                {item.label}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? 'page' : undefined} className="text-navy-900">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )
  return (
    <nav aria-label="Phân trang" className="flex items-center justify-center gap-1">
      {page > 1 ? (
        <Link className="rounded px-3 py-2 text-sm hover:bg-gray-50" href={hrefFor(page - 1)} rel="prev">
          ‹ Trước
        </Link>
      ) : null}
      {pages.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && p - pages[i - 1] > 1 ? <span className="px-1 text-gray-400">…</span> : null}
          <Link
            href={hrefFor(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'min-w-10 rounded px-3 py-2 text-center text-sm',
              p === page ? 'bg-navy-900 text-white' : 'hover:bg-gray-50',
            )}
          >
            {p}
          </Link>
        </React.Fragment>
      ))}
      {page < totalPages ? (
        <Link className="rounded px-3 py-2 text-sm hover:bg-gray-50" href={hrefFor(page + 1)} rel="next">
          Sau ›
        </Link>
      ) : null}
    </nav>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-gray-100', className)} aria-hidden />
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-gray-200 px-6 py-12 text-center">
      <p className="text-lg font-semibold text-navy-900">{title}</p>
      {description ? <p className="max-w-md text-sm text-gray-600">{description}</p> : null}
      {action}
    </div>
  )
}

export function ErrorState({ title = 'Đã có lỗi xảy ra', description, action }: { title?: string; description?: string; action?: React.ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-red-200 bg-red-50 px-6 py-12 text-center">
      <p className="text-lg font-semibold text-danger-600">{title}</p>
      {description ? <p className="max-w-md text-sm text-gray-800">{description}</p> : null}
      {action}
    </div>
  )
}

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}
