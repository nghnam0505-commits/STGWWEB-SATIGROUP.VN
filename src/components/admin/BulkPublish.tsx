'use client'

import { useAuth, useSelection } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { can, isRole } from '@/access/roles'

type Result = { done: number; unchanged: number; skipped: { id: string; label: string; reason: string }[] }

const btn: React.CSSProperties = { padding: '6px 12px', borderRadius: 6, border: '1px solid var(--theme-elevation-250)', background: 'var(--theme-elevation-50)', cursor: 'pointer', fontWeight: 600, fontSize: 13 }
const primary: React.CSSProperties = { ...btn, background: '#1565d8', color: '#fff', borderColor: '#1565d8' }

/** Thanh công khai hàng loạt trên danh sách sản phẩm (chỉ Super Admin / Product Manager thấy) */
export function BulkPublish() {
  const { user } = useAuth<{ role?: string; active?: boolean }>()
  const { selectedIDs, selectAll } = useSelection()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string; skipped?: Result['skipped'] } | null>(null)

  const role = user && isRole(user.role) && user.active !== false ? user.role : null
  if (!can(role, 'products', 'publish')) return null

  const ids = selectedIDs.map(String)
  const allPages = selectAll === 'allAvailable'

  async function run(body: Record<string, unknown>, confirmText: string) {
    if (!window.confirm(confirmText)) return
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch('/api/products/bulk-publish', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) return setMsg({ ok: false, text: data.error ?? 'Thao tác thất bại.' })
      const r = data as Result
      setMsg({
        ok: true,
        text: `Đã cập nhật ${r.done} sản phẩm. Không đổi: ${r.unchanged}. Bỏ qua: ${r.skipped.length}.`,
        skipped: r.skipped,
      })
      router.refresh()
    } catch {
      setMsg({ ok: false, text: 'Không kết nối được máy chủ.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: 12, marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <strong style={{ fontSize: 13 }}>Công khai hàng loạt:</strong>
        <button
          type="button"
          style={{ ...primary, opacity: busy || !ids.length || allPages ? 0.5 : 1 }}
          disabled={busy || !ids.length || allPages}
          onClick={() => run({ action: 'publish', ids }, `Công khai ${ids.length} sản phẩm đã chọn? Sản phẩm chưa xác minh sẽ được bỏ qua.`)}
        >
          Công khai đã chọn ({ids.length})
        </button>
        <button
          type="button"
          style={{ ...btn, opacity: busy || !ids.length || allPages ? 0.5 : 1 }}
          disabled={busy || !ids.length || allPages}
          onClick={() => run({ action: 'unpublish', ids }, `Gỡ ${ids.length} sản phẩm đã chọn khỏi website (về Nháp)?`)}
        >
          Gỡ công khai đã chọn
        </button>
        <button
          type="button"
          style={{ ...btn, opacity: busy ? 0.5 : 1 }}
          disabled={busy}
          onClick={() => run({ action: 'publish', allVerifiedDrafts: true }, 'Công khai TẤT CẢ sản phẩm đã xác minh nhưng chưa công khai?')}
        >
          Công khai tất cả SP đã xác minh
        </button>
        <span style={{ fontSize: 12, color: 'var(--theme-elevation-500)' }}>
          {allPages ? 'Đang chọn mọi trang: hãy chọn theo trang, hoặc dùng nút "Công khai tất cả SP đã xác minh".' : 'Tick ô bên trái từng dòng để chọn. Sản phẩm chưa xác minh luôn bị bỏ qua.'}
        </span>
      </div>
      {msg ? (
        <div role="status" style={{ marginTop: 8, fontSize: 13, color: msg.ok ? '#15803d' : '#c62828' }}>
          {msg.text}
          {msg.skipped?.length ? (
            <ul style={{ margin: '4px 0 0 16px', color: 'var(--theme-elevation-700)' }}>
              {msg.skipped.slice(0, 20).map((s) => (
                <li key={s.id}>
                  {s.label}: {s.reason}
                </li>
              ))}
              {msg.skipped.length > 20 ? <li>… và {msg.skipped.length - 20} sản phẩm khác</li> : null}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
