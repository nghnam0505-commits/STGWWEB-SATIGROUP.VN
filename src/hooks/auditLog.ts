import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  PayloadRequest,
} from 'payload'

export const AUDIT_COLLECTION = 'audit-logs'

/** Các trường không bao giờ được ghi vào nhật ký */
const SENSITIVE_KEYS = new Set([
  'password',
  'hash',
  'salt',
  'resetPasswordToken',
  'resetPasswordExpiration',
  'sessions',
  'loginAttempts',
  'lockUntil',
  'apiKey',
  'apiKeyIndex',
])
const IGNORED_KEYS = new Set(['updatedAt', 'createdAt', 'updatedBy', 'createdBy'])
const MAX_VALUE_LENGTH = 2000

type Diff = Record<string, { from: unknown; to: unknown }>

function clip(value: unknown): unknown {
  if (value === undefined) return null
  const json = JSON.stringify(value)
  if (json && json.length > MAX_VALUE_LENGTH) return `${json.slice(0, MAX_VALUE_LENGTH)}…(cắt bớt)`
  return value
}

/** So sánh nông 2 phiên bản tài liệu, loại bỏ trường nhạy cảm */
export function computeDiff(
  before: Record<string, unknown> | null | undefined,
  after: Record<string, unknown> | null | undefined,
): Diff {
  const diff: Diff = {}
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])
  for (const key of keys) {
    if (SENSITIVE_KEYS.has(key) || IGNORED_KEYS.has(key)) continue
    const from = before?.[key]
    const to = after?.[key]
    if (JSON.stringify(from) !== JSON.stringify(to)) diff[key] = { from: clip(from), to: clip(to) }
  }
  return diff
}

export function requestMeta(req: PayloadRequest) {
  const forwarded = req.headers?.get('x-forwarded-for')
  return {
    ip: forwarded?.split(',')[0]?.trim() || req.headers?.get('x-real-ip') || null,
    userAgent: req.headers?.get('user-agent')?.slice(0, 500) || null,
  }
}

export async function writeAuditLog(
  req: PayloadRequest,
  entry: {
    action: 'create' | 'update' | 'delete' | 'login' | 'logout'
    collection: string
    documentId?: string | number | null
    summary?: string
    diff?: Diff | null
    /** Ghi đè người thực hiện (dùng khi req.user chưa được gán, ví dụ lúc đăng nhập) */
    actor?: { id: string | number; email?: string | null }
  },
) {
  const actor =
    entry.actor ??
    (req.user?.collection === 'users'
      ? { id: req.user.id, email: (req.user as { email?: string }).email }
      : null)
  await req.payload.create({
    collection: AUDIT_COLLECTION,
    overrideAccess: true,
    req,
    data: {
      action: entry.action,
      targetCollection: entry.collection,
      documentId: entry.documentId != null ? String(entry.documentId) : null,
      summary: entry.summary ?? null,
      diff: entry.diff ?? null,
      user: actor ? String(actor.id) : null,
      userEmail: actor?.email ?? null,
      ...requestMeta(req),
    },
  })
}

const afterChange =
  (slug: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, operation, req, context }) => {
    if (context?.skipAudit) return doc
    const diff = operation === 'update' ? computeDiff(previousDoc, doc) : null
    if (operation === 'update' && diff && Object.keys(diff).length === 0) return doc
    await writeAuditLog(req, {
      action: operation,
      collection: slug,
      documentId: doc.id,
      diff,
      summary: operation === 'create' ? 'Tạo mới' : `Cập nhật ${Object.keys(diff ?? {}).join(', ')}`,
    })
    return doc
  }

const afterDelete =
  (slug: string): CollectionAfterDeleteHook =>
  async ({ doc, req, context }) => {
    if (context?.skipAudit) return doc
    await writeAuditLog(req, {
      action: 'delete',
      collection: slug,
      documentId: doc?.id,
      summary: 'Xóa',
    })
    return doc
  }

/** Gắn hook nhật ký cho mọi collection (trừ chính audit-logs) */
export function withAuditLog(collections: CollectionConfig[]): CollectionConfig[] {
  return collections.map((collection) => {
    if (collection.slug === AUDIT_COLLECTION) return collection
    const hooks = collection.hooks ?? {}
    return {
      ...collection,
      hooks: {
        ...hooks,
        afterChange: [...(hooks.afterChange ?? []), afterChange(collection.slug)],
        afterDelete: [...(hooks.afterDelete ?? []), afterDelete(collection.slug)],
        ...(collection.auth
          ? {
              afterLogin: [
                ...(hooks.afterLogin ?? []),
                async ({ req, user }) => {
                  await writeAuditLog(req, {
                    action: 'login',
                    collection: collection.slug,
                    documentId: user.id,
                    summary: 'Đăng nhập',
                    actor: { id: user.id, email: user.email },
                  })
                },
              ],
            }
          : {}),
      },
    }
  })
}
