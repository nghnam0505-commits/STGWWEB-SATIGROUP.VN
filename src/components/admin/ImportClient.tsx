'use client'

import React, { useState } from 'react'

type Row = { row: number; action: string; label: string; productCode?: string; messages: string[] }
type Summary = { create: number; update: number; unchanged: number; skip_verified: number; error: number; total: number }
type Batch = { id: string; fileName: string; status: string; summary: string; createdAt: string; createdBy: string }

const ACTION_LABEL: Record<string, { text: string; color: string }> = {
  create: { text: 'Thêm mới', color: '#15803d' },
  update: { text: 'Cập nhật', color: '#1565d8' },
  unchanged: { text: 'Không đổi', color: '#5b6675' },
  skip_verified: { text: 'Bỏ qua (đã xác minh)', color: '#b45309' },
  error: { text: 'Lỗi', color: '#c62828' },
}

const box: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: 16, marginTop: 16 }
const btn: React.CSSProperties = { padding: '8px 14px', borderRadius: 6, border: '1px solid var(--theme-elevation-250)', background: 'var(--theme-elevation-50)', cursor: 'pointer', fontWeight: 600 }
const primary: React.CSSProperties = { ...btn, background: '#1565d8', color: '#fff', borderColor: '#1565d8' }

export function ImportClient({ batches: initialBatches }: { batches: Batch[] }) {
  const [file, setFile] = useState<File | null>(null)
  const [overwrite, setOverwrite] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  const [preview, setPreview] = useState<{ summary: Summary; rows: Row[] } | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [batches, setBatches] = useState(initialBatches)

  async function send(mode: 'preview' | 'commit') {
    if (!file) return
    setBusy(true)
    setMessage(null)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('mode', mode)
    fd.append('overwriteVerified', String(overwrite))
    try {
      const res = await fetch('/api/products/import', { method: 'POST', body: fd, credentials: 'include' })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ tone: 'err', text: data.error ?? 'Lỗi không xác định.' })
        return
      }
      if (mode === 'preview') {
        setPreview(data)
      } else {
        setMessage({ tone: 'ok', text: `Đã ghi: thêm ${data.summary.create}, cập nhật ${data.summary.update}. Có thể rollback ở “Lịch sử import” bên dưới.` })
        setPreview(null)
        setFile(null)
        window.location.reload()
      }
    } catch {
      setMessage({ tone: 'err', text: 'Không kết nối được máy chủ.' })
    } finally {
      setBusy(false)
    }
  }

  async function rollback(id: string) {
    if (!window.confirm('Hoàn tác lô import này? Sản phẩm được thêm bởi lô sẽ bị xóa, sản phẩm được cập nhật sẽ trở về dữ liệu cũ.')) return
    setBusy(true)
    const res = await fetch(`/api/import-batches/${id}/rollback`, { method: 'POST', credentials: 'include' })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) return setMessage({ tone: 'err', text: data.error ?? 'Rollback thất bại.' })
    setMessage({ tone: 'ok', text: 'Đã rollback.' })
    setBatches((b) => b.map((x) => (x.id === id ? { ...x, status: 'rolled_back' } : x)))
  }

  const rows = preview?.rows.filter((r) => filter === 'all' || r.action === filter) ?? []
  const canCommit = preview && preview.summary.error === 0 && preview.summary.create + preview.summary.update > 0

  return (
    <div style={{ maxWidth: 1100 }}>
      <p style={{ color: 'var(--theme-elevation-600)' }}>
        Import không đổi trạng thái xác minh/công khai. Sản phẩm mới luôn ở “Chờ xác minh”. Thông số nhập từ Excel luôn ở trạng thái chưa xác minh.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {/* Tải file: dùng <a download>, không phải điều hướng trang */}
        { }
        <a href="/api/products/import-template" download style={btn}>Tải file mẫu</a>
        { }
        <a href="/api/products/export" download style={btn}>Xuất toàn bộ sản phẩm</a>
      </div>

      <div style={box}>
        <h3 style={{ marginTop: 0 }}>1. Chọn file (.xlsx hoặc .csv, tối đa 5MB / 2000 dòng)</h3>
        <input
          type="file"
          accept=".xlsx,.csv"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null)
            setPreview(null)
          }}
        />
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
          <input type="checkbox" checked={overwrite} onChange={(e) => { setOverwrite(e.target.checked); setPreview(null) }} />
          Cho phép ghi đè sản phẩm đã xác minh (chỉ chọn khi chắc chắn)
        </label>
        <div style={{ marginTop: 12 }}>
          <button type="button" style={primary} disabled={!file || busy} onClick={() => send('preview')}>
            {busy ? 'Đang xử lý…' : '2. Xem trước'}
          </button>
        </div>
      </div>

      {message ? (
        <p role="status" style={{ marginTop: 16, padding: 12, borderRadius: 6, background: message.tone === 'ok' ? '#e7f6ec' : '#fdecea', color: message.tone === 'ok' ? '#15803d' : '#c62828' }}>
          {message.text}
        </p>
      ) : null}

      {preview ? (
        <div style={box}>
          <h3 style={{ marginTop: 0 }}>Kết quả xem trước ({preview.summary.total} dòng)</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {(['all', 'create', 'update', 'unchanged', 'skip_verified', 'error'] as const).map((k) => (
              <button key={k} type="button" style={{ ...btn, ...(filter === k ? { borderColor: '#1565d8' } : {}) }} onClick={() => setFilter(k)}>
                {k === 'all' ? `Tất cả (${preview.summary.total})` : `${ACTION_LABEL[k].text} (${preview.summary[k]})`}
              </button>
            ))}
          </div>
          <div style={{ maxHeight: 420, overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: 'left' }}>
                  <th style={{ padding: 6 }}>Dòng</th>
                  <th style={{ padding: 6 }}>Kết quả</th>
                  <th style={{ padding: 6 }}>Sản phẩm</th>
                  <th style={{ padding: 6 }}>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.row} style={{ borderTop: '1px solid var(--theme-elevation-100)' }}>
                    <td style={{ padding: 6 }}>{r.row}</td>
                    <td style={{ padding: 6, color: ACTION_LABEL[r.action]?.color, fontWeight: 600 }}>{ACTION_LABEL[r.action]?.text ?? r.action}</td>
                    <td style={{ padding: 6 }}>
                      {r.label}
                      {r.productCode ? <span style={{ color: 'var(--theme-elevation-500)' }}> · {r.productCode}</span> : null}
                    </td>
                    <td style={{ padding: 6 }}>{r.messages.join(' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
            <button type="button" style={{ ...primary, opacity: !canCommit || busy ? 0.5 : 1 }} disabled={!canCommit || busy} onClick={() => send('commit')}>
              3. Ghi vào hệ thống
            </button>
            {preview.summary.error > 0 ? <span style={{ color: '#c62828' }}>Còn dòng lỗi: sửa file rồi xem trước lại. Hệ thống không ghi một phần.</span> : null}
          </div>
        </div>
      ) : null}

      <div style={box}>
        <h3 style={{ marginTop: 0 }}>Lịch sử import (10 lô gần nhất)</h3>
        {batches.length ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id} style={{ borderTop: '1px solid var(--theme-elevation-100)' }}>
                  <td style={{ padding: 6 }}>{new Date(b.createdAt).toLocaleString('vi-VN')}</td>
                  <td style={{ padding: 6 }}>{b.fileName}</td>
                  <td style={{ padding: 6 }}>{b.createdBy}</td>
                  <td style={{ padding: 6 }}>{b.summary}</td>
                  <td style={{ padding: 6 }}>
                    {b.status === 'committed' ? (
                      <button type="button" style={btn} disabled={busy} onClick={() => rollback(b.id)}>Rollback</button>
                    ) : (
                      <span style={{ color: 'var(--theme-elevation-500)' }}>Đã rollback</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Chưa có lô import nào.</p>
        )}
      </div>
    </div>
  )
}
