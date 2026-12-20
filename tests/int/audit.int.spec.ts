import { describe, expect, it } from 'vitest'

import { computeDiff } from '@/hooks/auditLog'

describe('Audit log diff', () => {
  it('chỉ ghi trường thay đổi', () => {
    expect(computeDiff({ name: 'A', role: 'viewer' }, { name: 'B', role: 'viewer' })).toEqual({
      name: { from: 'A', to: 'B' },
    })
  })

  it('không bao giờ ghi mật khẩu, hash, salt, token', () => {
    const diff = computeDiff(
      { hash: 'x', salt: 'y', resetPasswordToken: 'a' },
      { hash: 'z', salt: 'w', resetPasswordToken: 'b', password: 'secret' },
    )
    expect(diff).toEqual({})
  })

  it('bỏ qua updatedAt', () => {
    expect(computeDiff({ updatedAt: '1' }, { updatedAt: '2' })).toEqual({})
  })

  it('cắt bớt giá trị quá dài', () => {
    const diff = computeDiff({ note: '' }, { note: 'a'.repeat(5000) })
    expect(String(diff.note.to)).toContain('cắt bớt')
  })
})
