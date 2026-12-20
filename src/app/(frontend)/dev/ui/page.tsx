import { notFound } from 'next/navigation'
import React from 'react'

import { Button } from '@/components/ui/Button'
import { Badge, Breadcrumb, Card, Container, EmptyState, ErrorState, Pagination, Skeleton } from '@/components/ui/Display'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Tabs } from '@/components/ui/Tabs'

export const metadata = { title: 'Design system', robots: { index: false } }

/** Trang duyệt design system – chỉ có ở môi trường dev/staging */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_DEV_PAGES !== 'true') notFound()

  const colors = ['navy-950', 'navy-900', 'navy-700', 'brand-700', 'brand-600', 'brand-100', 'gray-50', 'gray-200', 'gray-600', 'gray-800']
  return (
    <Container className="space-y-12 py-12">
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Dev' }, { label: 'Design system' }]} />
      <h1 className="text-3xl font-bold text-navy-900">Design system</h1>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Màu</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {colors.map((c) => (
            <div key={c} className="text-xs">
              <div className="h-14 rounded-md border border-gray-100" style={{ background: `var(--color-${c})` }} />
              {c}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Nút</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Yêu cầu báo giá</Button>
          <Button variant="secondary">Liên hệ tư vấn</Button>
          <Button variant="outline">Tải datasheet</Button>
          <Button variant="ghost">So sánh</Button>
          <Button loading>Đang gửi</Button>
          <Button disabled>Vô hiệu</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Badge</h2>
        <div className="flex flex-wrap gap-2">
          <Badge>Liên hệ báo giá</Badge>
          <Badge tone="brand">Mới</Badge>
          <Badge tone="success">Đã xác minh</Badge>
          <Badge tone="warning">Chờ xác minh</Badge>
          <Badge tone="danger">Ngừng sản xuất</Badge>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Field id="name" label="Họ tên" required>
          <Input id="name" placeholder="Nguyễn Văn A" />
        </Field>
        <Field id="email" label="Email" required error="Email không hợp lệ">
          <Input id="email" invalid defaultValue="abc@" aria-describedby="email-error" />
        </Field>
        <Field id="need" label="Nhu cầu">
          <Select id="need" defaultValue="ict">
            <option value="ict">ICT Infrastructure</option>
            <option value="dc">Data Center</option>
          </Select>
        </Field>
        <Field id="msg" label="Nội dung" hint="Tối đa 2.000 ký tự">
          <Textarea id="msg" />
        </Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <Skeleton className="mb-3 aspect-square" />
          <Skeleton className="mb-2 h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase text-gray-600">Ruijie</p>
          <p className="font-semibold text-navy-900">RG-ES226GC-P</p>
          <p className="mt-2 text-sm text-gray-600">Thẻ sản phẩm mẫu</p>
          <div className="mt-3"><Badge>Liên hệ báo giá</Badge></div>
        </Card>
      </section>

      <Tabs
        tabs={[
          { label: 'Thông số kỹ thuật', content: <p>Bảng thông số</p> },
          { label: 'Mô tả', content: <p>Mô tả chi tiết</p> },
          { label: 'Tài liệu', content: <p>Datasheet</p> },
        ]}
      />

      <Pagination page={3} totalPages={9} hrefFor={(p) => `/dev/ui?page=${p}`} />

      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState title="Không có sản phẩm phù hợp" description="Thử bỏ bớt bộ lọc." action={<Button variant="outline">Xóa bộ lọc</Button>} />
        <ErrorState description="Không tải được dữ liệu." action={<Button>Thử lại</Button>} />
      </div>
    </Container>
  )
}
