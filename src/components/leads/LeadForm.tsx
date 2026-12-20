'use client'

import Link from 'next/link'
import React, { useActionState, useEffect, useRef, useState } from 'react'

import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { submitLeadAction, type LeadFormState } from '@/lib/leads/action'
import { FILE_ACCEPT, MAX_FILES, type LeadType } from '@/lib/leads/validate'

export type PrefillItem = { product?: string; model: string; label?: string; quantity?: number }

type Props = {
  type: LeadType
  items?: PrefillItem[]
  showItems?: boolean
  showFiles?: boolean
  requireFiles?: boolean
  solution?: { id: string; title: string } | null
  messageLabel?: string
  messagePlaceholder?: string
  submitLabel?: string
}

const PROVINCES = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Bình Dương', 'Đồng Nai', 'Cần Thơ', 'Hải Phòng', 'Khác']

export function LeadForm({
  type,
  items: initialItems = [],
  showItems = false,
  showFiles = false,
  requireFiles = false,
  solution,
  messageLabel = 'Nội dung yêu cầu',
  messagePlaceholder = 'Mô tả nhu cầu, quy mô, thời gian cần hàng/triển khai…',
  submitLabel = 'Gửi yêu cầu',
}: Props) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(submitLeadAction, { attempt: 0 })
  const [rows, setRows] = useState<PrefillItem[]>(() => (initialItems.length ? initialItems : [{ model: '', quantity: 1 }]))
  const [startedAt, setStartedAt] = useState(0)
  const [sourceUrl, setSourceUrl] = useState('')
  const errorRef = useRef<HTMLDivElement>(null)
  const e = state.errors ?? {}
  const v = state.values ?? {}

  useEffect(() => {
    // Ghi nhận thời điểm mở form (chống bot) và trang nguồn – chỉ chạy phía trình duyệt
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStartedAt(Date.now())
    setSourceUrl(window.location.pathname + window.location.search)
  }, [])

  useEffect(() => {
    if (state.errors) errorRef.current?.focus()
  }, [state])

  const err = (k: keyof typeof e) => (e[k] ? { invalid: true, 'aria-describedby': `${k}-error` } : {})

  return (
    <form action={action} key={state.attempt} className="space-y-5" noValidate={false}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="startedAt" value={startedAt || ''} />
      <input type="hidden" name="sourceUrl" value={sourceUrl} />
      {solution ? <input type="hidden" name="solution" value={solution.id} /> : null}
      {/* Bẫy bot: người dùng thật không thấy trường này */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`website-${type}`}>Website</label>
        <input id={`website-${type}`} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {Object.keys(e).length ? (
        <div ref={errorRef} tabIndex={-1} role="alert" className="rounded-md border border-danger-600/30 bg-red-50 p-4 text-sm text-danger-600">
          {e.form ?? 'Vui lòng kiểm tra lại các trường được đánh dấu.'}
          {showFiles && !e.form ? <span className="block text-gray-600">Nếu đã chọn file, vui lòng chọn lại trước khi gửi.</span> : null}
        </div>
      ) : null}

      {solution ? (
        <p className="rounded-md bg-brand-50 px-4 py-3 text-sm text-navy-900">
          Giải pháp quan tâm: <strong>{solution.title}</strong>
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`name-${type}`} label="Họ và tên" required error={e.name}>
          <Input id={`name-${type}`} name="name" required autoComplete="name" defaultValue={v.name} {...err('name')} />
        </Field>
        <Field id={`company-${type}`} label="Công ty">
          <Input id={`company-${type}`} name="company" autoComplete="organization" defaultValue={v.company} />
        </Field>
        <Field id={`phone-${type}`} label="Số điện thoại" required error={e.phone}>
          <Input id={`phone-${type}`} name="phone" type="tel" inputMode="tel" required autoComplete="tel" defaultValue={v.phone} {...err('phone')} />
        </Field>
        <Field id={`email-${type}`} label="Email" required error={e.email}>
          <Input id={`email-${type}`} name="email" type="email" required autoComplete="email" defaultValue={v.email} {...err('email')} />
        </Field>
        {type !== 'contact' ? (
          <>
            <Field id={`taxCode-${type}`} label="Mã số thuế" hint="Để xuất hóa đơn/báo giá cho doanh nghiệp" error={e.taxCode}>
              <Input id={`taxCode-${type}`} name="taxCode" inputMode="numeric" defaultValue={v.taxCode} {...err('taxCode')} />
            </Field>
            <Field id={`province-${type}`} label="Tỉnh/Thành phố giao hàng, thi công">
              <Select id={`province-${type}`} name="province" defaultValue={v.province ?? ''}>
                <option value="">— Chọn —</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        ) : null}
      </div>

      {showItems ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-navy-900">Sản phẩm cần báo giá</legend>
          {e.items ? (
            <p id="items-error" role="alert" className="text-sm text-danger-600">
              {e.items}
            </p>
          ) : null}
          {rows.map((row, i) => (
            <div key={i} className="grid grid-cols-[1fr_6rem_auto] items-end gap-2">
              {row.product ? <input type="hidden" name={`items.${i}.product`} value={row.product} /> : null}
              <Field id={`item-model-${i}`} label={i === 0 ? 'Model / mã sản phẩm' : `Sản phẩm ${i + 1}`}>
                <Input id={`item-model-${i}`} name={`items.${i}.model`} defaultValue={v[`items.${i}.model`] ?? row.model} placeholder="Ví dụ: C9300-24P-E" />
              </Field>
              <Field id={`item-qty-${i}`} label="Số lượng">
                <Input id={`item-qty-${i}`} name={`items.${i}.quantity`} type="number" min={1} defaultValue={v[`items.${i}.quantity`] ?? row.quantity ?? 1} />
              </Field>
              <button
                type="button"
                onClick={() => setRows((r) => (r.length > 1 ? r.filter((_, j) => j !== i) : [{ model: '', quantity: 1 }]))}
                className="mb-0.5 h-11 rounded-md px-3 text-sm text-gray-600 hover:bg-gray-50"
                aria-label={`Xóa dòng ${i + 1}`}
              >
                ✕
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setRows((r) => [...r, { model: '', quantity: 1 }])} className="text-sm font-medium text-brand-600 hover:underline">
            + Thêm sản phẩm
          </button>
        </fieldset>
      ) : null}

      <Field id={`message-${type}`} label={messageLabel} required={type === 'contact'} error={e.message}>
        <Textarea id={`message-${type}`} name="message" rows={5} placeholder={messagePlaceholder} defaultValue={v.message} required={type === 'contact'} {...err('message')} />
      </Field>

      {showFiles ? (
        <Field
          id={`files-${type}`}
          label="File đính kèm (BOQ, bản vẽ, danh mục thiết bị)"
          required={requireFiles}
          error={e.files}
          hint={`Tối đa ${MAX_FILES} file, mỗi file ≤ 20 MB. Định dạng: PDF, Excel, Word, CSV, ảnh PNG/JPG, DWG.`}
        >
          <input
            id={`files-${type}`}
            name="files"
            type="file"
            multiple
            accept={FILE_ACCEPT}
            required={requireFiles}
            aria-invalid={e.files ? true : undefined}
            className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-medium file:text-brand-600"
          />
        </Field>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2 text-sm text-gray-700">
          <input type="checkbox" name="consent" required className="mt-1 size-4 accent-brand-600" aria-invalid={e.consent ? true : undefined} />
          <span>
            Tôi đồng ý để SatiGroup sử dụng thông tin trên để liên hệ tư vấn, báo giá theo{' '}
            <Link href="/chinh-sach-bao-mat" className="text-brand-600 underline" target="_blank">
              Chính sách bảo mật
            </Link>
            .
          </span>
        </label>
        {e.consent ? (
          <p id="consent-error" role="alert" className="text-sm text-danger-600">
            {e.consent}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-md bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
      >
        {pending ? 'Đang gửi…' : submitLabel}
      </button>
    </form>
  )
}
