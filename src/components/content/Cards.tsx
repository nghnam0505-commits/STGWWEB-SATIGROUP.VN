import Link from 'next/link'
import React from 'react'

import { Badge } from '@/components/ui/Display'
import { mediaOf } from '@/lib/content/queries'
import type { Post, Project, Solution } from '@/payload-types'

const ICONS: Record<string, string> = {
  'ict-infrastructure': '🖧',
  'data-center': '🗄',
  'network-wifi': '📶',
  'cctv-security': '📹',
  'access-control': '🔐',
  'fire-alarm': '🔥',
  'pa-va': '📢',
  bms: '🏢',
  me: '⚡',
  'office-interior': '🪑',
  'smart-office': '💡',
  'video-conference': '🎥',
}

export function SolutionCard({ s }: { s: Solution }) {
  const img = mediaOf(s.image)
  return (
    <Link href={`/giai-phap/${s.slug}`} className="group flex h-full flex-col rounded-card border border-gray-100 bg-white p-5 shadow-card transition hover:border-brand-500">
      {img?.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.sizes?.card?.url || img.url} alt={img.alt} loading="lazy" className="mb-4 aspect-[16/9] w-full rounded object-cover" />
      ) : (
        <span aria-hidden className="mb-3 flex size-11 items-center justify-center rounded-lg bg-brand-50 text-2xl">
          {ICONS[s.slug] ?? '◆'}
        </span>
      )}
      <h3 className="text-lg font-semibold text-navy-900 group-hover:text-brand-700">{s.title}</h3>
      <p className="mt-2 flex-1 text-sm text-gray-600">{s.summary}</p>
      <span className="mt-4 text-sm font-semibold text-brand-600">Xem giải pháp →</span>
    </Link>
  )
}

export function ProjectCard({ p }: { p: Project }) {
  const img = (p.gallery ?? []).map((g) => (g.ownedBySatigroup ? mediaOf(g.image) : null)).find(Boolean)
  return (
    <Link href={`/du-an/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-card border border-gray-100 bg-white shadow-card transition hover:border-brand-500">
      <div className="flex aspect-[16/9] items-center justify-center bg-navy-900">
        {img?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.sizes?.card?.url || img.url} alt={img.alt} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="px-6 text-center text-lg font-semibold text-white/90">{p.title}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap gap-1.5 text-xs text-gray-600">
          {p.location ? <span>📍 {p.location}</span> : null}
          {p.year ? <span>· {p.year}</span> : null}
        </div>
        <h3 className="text-lg font-semibold text-navy-900 group-hover:text-brand-700">{p.title}</h3>
        {p.summary ? <p className="text-sm text-gray-600">{p.summary}</p> : null}
      </div>
    </Link>
  )
}

const CATEGORY: Record<string, string> = { technical: 'Kiến thức kỹ thuật', company: 'Tin công ty', product: 'Sản phẩm mới', project: 'Dự án' }
export const postCategoryLabel = (v?: string | null) => (v ? (CATEGORY[v] ?? v) : '')
export const POST_CATEGORIES = Object.entries(CATEGORY).map(([value, label]) => ({ value, label }))

export const formatDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '')

export function PostCard({ p }: { p: Post }) {
  const img = mediaOf(p.cover)
  return (
    <Link href={`/tin-tuc/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-card border border-gray-100 bg-white shadow-card transition hover:border-brand-500">
      <div className="aspect-[16/9] bg-gray-50">
        {img?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.sizes?.card?.url || img.url} alt={img.alt} loading="lazy" className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Badge tone="brand">{postCategoryLabel(p.category)}</Badge>
          <time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt)}</time>
        </div>
        <h3 className="text-lg font-semibold leading-snug text-navy-900 group-hover:text-brand-700">{p.title}</h3>
        {p.excerpt ? <p className="line-clamp-3 text-sm text-gray-600">{p.excerpt}</p> : null}
      </div>
    </Link>
  )
}
