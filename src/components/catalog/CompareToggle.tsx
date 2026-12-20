'use client'

import Link from 'next/link'
import React, { useSyncExternalStore } from 'react'

/** Danh sách so sánh lưu ở localStorage (tối đa 4 sản phẩm), đồng bộ giữa các thẻ */
const KEY = 'sati-compare'
const MAX = 4
type Item = { slug: string; name: string }

const listeners = new Set<() => void>()
let cacheRaw: string | null = null
let cacheVal: Item[] = []

function read(): Item[] {
  if (typeof window === 'undefined') return []
  const raw = window.localStorage.getItem(KEY)
  if (raw === cacheRaw) return cacheVal
  cacheRaw = raw
  try {
    const parsed = JSON.parse(raw ?? '[]')
    cacheVal = Array.isArray(parsed) ? parsed.filter((x) => typeof x?.slug === 'string').slice(0, MAX) : []
  } catch {
    cacheVal = []
  }
  return cacheVal
}

function write(items: Item[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)))
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => e.key === KEY && cb()
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

const EMPTY: Item[] = []
export function useCompare() {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export function CompareToggle({ slug, name }: { slug: string; name: string }) {
  const items = useCompare()
  const active = items.some((i) => i.slug === slug)
  const full = !active && items.length >= MAX
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={full}
      title={full ? `Chỉ so sánh tối đa ${MAX} sản phẩm` : undefined}
      onClick={() => write(active ? items.filter((i) => i.slug !== slug) : [...items, { slug, name }])}
      className="shrink-0 rounded border border-gray-200 px-2 py-1 text-xs font-medium text-gray-600 hover:border-brand-500 hover:text-brand-700 disabled:opacity-40 aria-pressed:border-brand-600 aria-pressed:bg-brand-50 aria-pressed:text-brand-700"
    >
      {active ? '✓ Đang so sánh' : '+ So sánh'}
    </button>
  )
}

/** Thanh nổi cuối trang khi đã chọn sản phẩm để so sánh */
export function CompareBar() {
  const items = useCompare()
  if (items.length === 0) return null
  const href = `/so-sanh?sp=${items.map((i) => encodeURIComponent(i.slug)).join(',')}`
  return (
    <div role="region" aria-label="Sản phẩm đang so sánh" className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 shadow-card backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <span className="text-sm font-semibold text-navy-900">So sánh ({items.length}/{MAX}):</span>
        <ul className="flex flex-1 flex-wrap gap-2">
          {items.map((i) => (
            <li key={i.slug} className="flex items-center gap-1 rounded bg-gray-50 px-2 py-1 text-xs">
              <span className="max-w-[14rem] truncate">{i.name}</span>
              <button type="button" aria-label={`Bỏ ${i.name}`} className="px-1 text-gray-400 hover:text-danger-600" onClick={() => write(items.filter((x) => x.slug !== i.slug))}>
                ×
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="text-xs text-gray-600 underline" onClick={() => write([])}>
          Xóa hết
        </button>
        <Link href={href} className="rounded bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 aria-disabled:opacity-50" aria-disabled={items.length < 2}>
          So sánh ngay
        </Link>
      </div>
    </div>
  )
}
