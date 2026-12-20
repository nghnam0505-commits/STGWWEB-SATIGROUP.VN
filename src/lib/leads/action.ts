'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { getPayloadClient } from '@/lib/catalog/queries'

import { submitLead } from './submit'
import type { LeadErrors } from './validate'

export type LeadFormState = { errors?: LeadErrors; values?: Record<string, string>; attempt: number }

const KEEP = ['name', 'phone', 'email', 'company', 'taxCode', 'province', 'message']

export async function submitLeadAction(prev: LeadFormState, fd: FormData): Promise<LeadFormState> {
  const h = await headers()
  // Nginx đặt X-Real-IP; lấy IP đầu tiên của X-Forwarded-For nếu không có
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const payload = await getPayloadClient()
  const res = await submitLead(payload, fd, { ip, userAgent: h.get('user-agent') ?? undefined })
  if (res.ok) {
    const type = String(fd.get('type') ?? '')
    redirect(`/cam-on?ma=${encodeURIComponent(res.code)}&loai=${encodeURIComponent(type)}`)
  }
  const values: Record<string, string> = {}
  for (const [k, v] of fd.entries()) {
    if (typeof v === 'string' && (KEEP.includes(k) || /^items\.\d+\.(model|quantity)$/.test(k))) values[k] = v.slice(0, 5000)
  }
  return { errors: res.errors, values, attempt: prev.attempt + 1 }
}
