import type { CollectionSlug, Payload } from 'payload'
import React from 'react'

type Card = {
  label: string
  /** Collection để đếm; nếu chưa tồn tại (phase sau) thẻ hiển thị "—" */
  collection?: string
  where?: Record<string, unknown>
  phase?: string
}

// 8 chỉ số theo Master Prompt mục 15. Các collection catalog/RFQ được bổ sung ở Phase 3–5.
const CARDS: Card[] = [
  { label: 'Tổng sản phẩm', collection: 'products', phase: 'Phase 3' },
  {
    label: 'Sản phẩm đang công khai',
    collection: 'products',
    where: { publishStatus: { equals: 'published' }, verificationStatus: { equals: 'verified' } },
    phase: 'Phase 3',
  },
  {
    label: 'Chờ xác minh',
    collection: 'products',
    where: { verificationStatus: { equals: 'pending_verification' } },
    phase: 'Phase 3',
  },
  { label: 'Thương hiệu', collection: 'brands', phase: 'Phase 3' },
  { label: 'Danh mục', collection: 'categories', phase: 'Phase 3' },
  { label: 'Yêu cầu báo giá mới', collection: 'rfq-requests', where: { status: { equals: 'new' } }, phase: 'Phase 5' },
  { label: 'Dự án', collection: 'projects', phase: 'Phase 4' },
  { label: 'Nội dung chờ duyệt', collection: 'news', where: { _status: { equals: 'draft' } }, phase: 'Phase 4' },
]

async function countFor(payload: Payload, card: Card): Promise<number | null> {
  if (!card.collection || !payload.collections[card.collection as CollectionSlug]) return null
  try {
    const { totalDocs } = await payload.count({
      collection: card.collection as CollectionSlug,
      where: card.where as never,
      overrideAccess: true,
    })
    return totalDocs
  } catch {
    return null
  }
}

export async function Dashboard({ payload }: { payload: Payload }) {
  const values = await Promise.all(CARDS.map((card) => countFor(payload, card)))

  return (
    <section style={{ marginBottom: 'calc(var(--base) * 2)' }}>
      <h2 style={{ marginBottom: 'var(--base)' }}>Tổng quan</h2>
      <div
        style={{
          display: 'grid',
          gap: 'var(--base)',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        }}
      >
        {CARDS.map((card, i) => (
          <div
            key={card.label}
            style={{
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 8,
              padding: 'var(--base)',
              background: 'var(--theme-elevation-50)',
            }}
          >
            <div style={{ fontSize: 13, color: 'var(--theme-elevation-600)' }}>{card.label}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#0B1F3A', marginTop: 4 }}>
              {values[i] ?? '—'}
            </div>
            {values[i] === null && card.phase ? (
              <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)' }}>Có ở {card.phase}</div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}
