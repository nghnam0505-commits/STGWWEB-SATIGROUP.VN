import { redirect } from 'next/navigation'

import type { SP } from '@/lib/catalog/params'

/** /tim-kiem?q=… → trang sản phẩm có tìm kiếm */
export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const q = (await searchParams).q
  const term = (Array.isArray(q) ? q[0] : q) ?? ''
  redirect(term ? `/san-pham?q=${encodeURIComponent(term.slice(0, 100))}` : '/san-pham')
}
