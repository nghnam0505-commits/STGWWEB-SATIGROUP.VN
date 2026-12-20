'use client'

import { useRouter } from 'next/navigation'
import React, { useEffect, useId, useRef, useState } from 'react'

type Suggestion = { slug: string; name: string; manufacturerModel: string; brandName: string }

/**
 * Ô tìm kiếm có gợi ý (autocomplete) theo model / tên / hãng.
 * Không có JS vẫn hoạt động: form GET tới /san-pham?q=...
 */
export function SearchBox({ defaultValue = '', className = '' }: { defaultValue?: string; className?: string }) {
  const router = useRouter()
  const listId = useId()
  const [q, setQ] = useState(defaultValue)
  const [items, setItems] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const term = q.trim()
    if (term.length < 2) return
    const t = setTimeout(async () => {
      abortRef.current?.abort()
      const ac = new AbortController()
      abortRef.current = ac
      try {
        const res = await fetch(`/api/products/suggest?q=${encodeURIComponent(term)}`, { signal: ac.signal })
        if (!res.ok) return
        const data = (await res.json()) as { results: Suggestion[] }
        setItems(data.results)
        setActive(-1)
        setOpen(true)
      } catch {
        /* bỏ qua khi bị hủy hoặc mất mạng */
      }
    }, 200)
    return () => clearTimeout(t)
  }, [q])

  // Gợi ý chỉ hiển thị khi chuỗi tìm đủ dài
  const shown = q.trim().length >= 2 ? items : []

  const go = (slug: string) => {
    setOpen(false)
    router.push(`/san-pham/${slug}`)
  }

  return (
    <form action="/san-pham" method="get" role="search" className={`relative ${className}`} onSubmit={(e) => {
      if (active >= 0 && shown[active]) {
        e.preventDefault()
        go(shown[active].slug)
      }
    }}>
      <label htmlFor={`${listId}-input`} className="sr-only">
        Tìm theo model, mã sản phẩm, tên hoặc thương hiệu
      </label>
      <div className="flex">
        <input
          id={`${listId}-input`}
          name="q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => shown.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!open || !shown.length) return
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(shown.length - 1, a + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(-1, a - 1))
            } else if (e.key === 'Escape') {
              setOpen(false)
            }
          }}
          placeholder="Nhập model, ví dụ: RG-ES226GC-P"
          autoComplete="off"
          role="combobox"
          aria-expanded={open && shown.length > 0}
          aria-controls={`${listId}-list`}
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          maxLength={100}
          className="h-11 w-full rounded-l-md border border-gray-200 px-3 text-sm outline-none focus:border-brand-600"
        />
        <button type="submit" className="h-11 rounded-r-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
          Tìm
        </button>
      </div>
      {open && shown.length > 0 ? (
        <ul id={`${listId}-list`} role="listbox" className="absolute inset-x-0 top-full z-40 mt-1 max-h-80 overflow-auto rounded-md border border-gray-100 bg-white py-1 shadow-card">
          {shown.map((it, i) => (
            <li
              key={it.slug}
              id={`${listId}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault()
                go(it.slug)
              }}
              className={`cursor-pointer px-3 py-2 text-sm ${i === active ? 'bg-brand-50' : 'hover:bg-gray-50'}`}
            >
              <span className="font-mono font-semibold text-navy-900">{it.manufacturerModel}</span>
              <span className="ml-2 text-xs text-gray-600">{it.brandName}</span>
              <span className="block truncate text-xs text-gray-400">{it.name}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  )
}
