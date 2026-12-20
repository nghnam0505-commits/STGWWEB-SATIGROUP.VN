import type { Metadata } from 'next'
import React from 'react'

import { PageHeader } from '@/components/content/PageHeader'
import { LeadForm } from '@/components/leads/LeadForm'
import { Container } from '@/components/ui/Display'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Gửi BOQ dự án',
  description: 'Gửi BOQ, bản vẽ hoặc danh mục thiết bị dự án để SatiGroup tư vấn và báo giá trọn gói.',
  alternates: { canonical: '/gui-boq' },
}

const STEPS = [
  ['Gửi BOQ / bản vẽ', 'Excel, PDF, Word hoặc DWG – tối đa 5 file.'],
  ['Kỹ sư rà soát', 'Kiểm tra thông số, đề xuất thiết bị tương đương nếu cần.'],
  ['Nhận báo giá', 'Báo giá chi tiết theo từng hạng mục, kèm tư vấn triển khai.'],
]

export default function BoqPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Gửi BOQ dự án' }]}
        title="Gửi BOQ dự án"
        intro="Tải lên bảng khối lượng (BOQ), bản vẽ hoặc danh mục thiết bị. File chỉ bộ phận kinh doanh – kỹ thuật của SatiGroup xem được."
      />
      <Container className="grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_20rem]">
        <div className="rounded-card border border-gray-100 bg-white p-6 shadow-card">
          <LeadForm
            type="boq"
            showFiles
            requireFiles
            messageLabel="Thông tin dự án"
            messagePlaceholder="Tên dự án, địa điểm, tiến độ, yêu cầu về thương hiệu/xuất xứ…"
            submitLabel="Gửi BOQ"
          />
        </div>
        <aside>
          <ol className="space-y-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-3 rounded-card bg-gray-50 p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                <div>
                  <p className="font-semibold text-navy-900">{t}</p>
                  <p className="text-sm text-gray-600">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </Container>
    </>
  )
}
