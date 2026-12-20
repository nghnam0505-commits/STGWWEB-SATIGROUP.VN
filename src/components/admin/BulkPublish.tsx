'use client'

import { useAuth, useSelection } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { can, isRole } from '@/access/roles'

type Result = { done: number; unchanged: number; skipped: { id: string; label: string; reason: string }[] }

const btn: React.CSSProperties = { padding: '6px 12px', borderRadius: 6, border: '1px solid var(--theme-elevation-250)', background: 'var(--theme-elevation-50)', cursor: 'pointer', fontWeight: 600, fontSize: 13 }
const primary: React.CSSProperties = { ...btn, background: '#d9600c', color: '#fff', borderColor: '#d9600c' }
const success: React.CSSProperties = { ...btn, background: '#15803d', color: '#fff', borderColor: '#15803d' }
const row: React.CSSProperties = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }
const label: React.CSSProperties = { fontSize: 13, minWidth: 150 }

/**
 * Thanh thao tác hàng loạt trên danh sách sản phẩm:
 * - Xác minh hàng loạt: Super Admin, Kỹ thuật.
 * - Công khai hàng loạt: Super Admin, Product Manager.
 */
export function BulkPublish() {
  const { user } = useAuth<{ role?: string; active?: boolean }>()
  const { selectedIDs, selectAll } = useSelection()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string; skipped?: Result['skipped'] } | null>(null)

  const role = user && isRole(user.role) && user.active !== false ? user.role : null
  const canVerify = can(role, 'products', 'verify')
  const canPublish = can(role, 'products', 'publish')
  if (!canVerify && !canPublish) return null

  const ids = selectedIDs.map(String)
  const allPages = selectAll === 'allAvailable'
  const noSelection = busy || !ids.length || allPages
  const dim = (disabled: boolean) => ({ opacity: disabled ? 0.5 : 1 })

  async function call(path: string, body: Record<string, unknown>): Promise<Result> {
    const res = await fetch(`/api/products/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Thao tác thất bại.')
    return data as Result
  }

  async function run(steps: { path: string; body: Record<string, unknown> }[], confirmText: string) {
    if (!window.confirm(confirmText)) return
    setBusy(true)
    setMsg(null)
    try {
      const total: Result = { done: 0, unchanged: 0, skipped: [] }
      for (const s of steps) {
        const r = await call(s.path, s.body)
        total.done += r.done
        total.unchanged += r.unchanged
        total.skipped.push(...r.skipped)
      }
      setMsg({
        ok: true,
        text: `Đã cập nhật ${total.done} lượt. Không đổi: ${total.unchanged}. Bỏ qua: ${total.skipped.length}.`,
        skipped: total.skipped,
      })
      router.refresh()
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'Không kết nối được máy chủ.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: 12, marginBottom: 16, display: 'grid', gap: 10 }}>
      {canVerify ? (
        <div style={row}>
          <strong style={label}>Xác minh hàng loạt:</strong>
          <button
            type="button"
            style={{ ...success, ...dim(noSelection) }}
            disabled={noSelection}
            onClick={() =>
              run(
                [{ path: 'bulk-verify', body: { action: 'verify', ids } }],
                `Xác minh ${ids.length} sản phẩm đã chọn? Các dòng thông số đã nhập cũng được đánh dấu "Đã xác minh".`,
              )
            }
          >
            Xác minh đã chọn ({ids.length})
          </button>
          <button
            type="button"
            style={{ ...btn, ...dim(noSelection) }}
            disabled={noSelection}
            onClick={() =>
              run(
                [{ path: 'bulk-verify', body: { action: 'unverify', ids } }],
                `Đưa ${ids.length} sản phẩm về "Chờ xác minh"? Sản phẩm đang công khai sẽ bị gỡ khỏi website.`,
              )
            }
          >
            Bỏ xác minh đã chọn
          </button>
          <button
            type="button"
            style={{ ...btn, ...dim(busy) }}
            disabled={busy}
            onClick={() =>
              run([{ path: 'bulk-verify', body: { action: 'verify', allPending: true } }], 'Xác minh TẤT CẢ sản phẩm đang "Chờ xác minh"?')
            }
          >
            Xác minh tất cả SP chờ xác minh
          </button>
        </div>
      ) : null}

      {canPublish ? (
        <div style={row}>
          <strong style={label}>Công khai hàng loạt:</strong>
          <button
            type="button"
            style={{ ...primary, ...dim(noSelection) }}
            disabled={noSelection}
            onClick={() =>
              run([{ path: 'bulk-publish', body: { action: 'publish', ids } }], `Công khai ${ids.length} sản phẩm đã chọn? Sản phẩm chưa xác minh sẽ được bỏ qua.`)
            }
          >
            Công khai đã chọn ({ids.length})
          </button>
          <button
            type="button"
            style={{ ...btn, ...dim(noSelection) }}
            disabled={noSelection}
            onClick={() => run([{ path: 'bulk-publish', body: { action: 'unpublish', ids } }], `Gỡ ${ids.length} sản phẩm đã chọn khỏi website (về Nháp)?`)}
          >
            Gỡ công khai đã chọn
          </button>
          <button
            type="button"
            style={{ ...btn, ...dim(busy) }}
            disabled={busy}
            onClick={() =>
              run([{ path: 'bulk-publish', body: { action: 'publish', allVerifiedDrafts: true } }], 'Công khai TẤT CẢ sản phẩm đã xác minh nhưng chưa công khai?')
            }
          >
            Công khai tất cả SP đã xác minh
          </button>
          {canVerify ? (
            <button
              type="button"
              style={{ ...primary, ...dim(noSelection) }}
              disabled={noSelection}
              onClick={() =>
                run(
                  [
                    { path: 'bulk-verify', body: { action: 'verify', ids } },
                    { path: 'bulk-publish', body: { action: 'publish', ids } },
                  ],
                  `Xác minh và công khai ngay ${ids.length} sản phẩm đã chọn?`,
                )
              }
            >
              Xác minh + công khai đã chọn
            </button>
          ) : null}
        </div>
      ) : null}

      <span style={{ fontSize: 12, color: 'var(--theme-elevation-500)' }}>
        {allPages
          ? 'Đang chọn mọi trang: hãy chọn theo trang, hoặc dùng nút "… tất cả".'
          : 'Tick ô bên trái từng dòng để chọn. Sản phẩm chưa xác minh không bao giờ được công khai.'}
      </span>

      {msg ? (
        <div role="status" style={{ fontSize: 13, color: msg.ok ? '#15803d' : '#c62828' }}>
          {msg.text}
          {msg.skipped?.length ? (
            <ul style={{ margin: '4px 0 0 16px', color: 'var(--theme-elevation-700)' }}>
              {msg.skipped.slice(0, 20).map((s, i) => (
                <li key={`${s.id}-${i}`}>
                  {s.label}: {s.reason}
                </li>
              ))}
              {msg.skipped.length > 20 ? <li>… và {msg.skipped.length - 20} mục khác</li> : null}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
