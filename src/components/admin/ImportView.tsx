import { DefaultTemplate } from '@payloadcms/next/templates'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import React from 'react'

import { can, isRole } from '@/access/roles'

import { ImportClient } from './ImportClient'

/** Trang admin /admin/import-excel: import/export sản phẩm bằng Excel */
export async function ImportView(props: AdminViewServerProps) {
  const { initPageResult, params, searchParams } = props
  const { req, visibleEntities, permissions, locale } = initPageResult
  const user = req.user as { role?: string; active?: boolean } | null
  if (!user) redirect('/admin/login')
  const role = isRole(user.role) && user.active !== false ? user.role : null
  const allowed = can(role, 'products', 'create') && can(role, 'products', 'update')

  const batches = allowed
    ? (
        await req.payload.find({ collection: 'import-batches', sort: '-createdAt', limit: 10, depth: 1, overrideAccess: false, user: req.user })
      ).docs.map((b) => ({
        id: b.id,
        fileName: b.fileName ?? '',
        status: b.status ?? 'committed',
        summary: b.summary ?? '',
        createdAt: b.createdAt,
        createdBy: typeof b.createdBy === 'object' && b.createdBy ? b.createdBy.email : '',
      }))
    : []

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <div className="gutter--left gutter--right" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <h1 style={{ marginBottom: 8 }}>Import / Export sản phẩm (Excel)</h1>
        {allowed ? <ImportClient batches={batches} /> : <p>Bạn không có quyền import sản phẩm.</p>}
      </div>
    </DefaultTemplate>
  )
}

export function ImportNavLink() {
  return (
    <Link href="/admin/import-excel" style={{ display: 'block', padding: '6px 0', fontWeight: 600 }}>
      ⇅ Import / Export Excel
    </Link>
  )
}
