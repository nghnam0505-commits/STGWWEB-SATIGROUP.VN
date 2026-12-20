import React from 'react'

import { cn } from '@/lib/cn'

const control =
  'w-full rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100 aria-[invalid=true]:border-danger-600'

type FieldProps = { id: string; label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode }

export function Field({ id, label, required, error, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-navy-900">
        {label}
        {required ? <span className="text-danger-600"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-danger-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-gray-600">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({ className, invalid, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input className={cn(control, 'h-11', className)} aria-invalid={invalid || undefined} {...props} />
}

export function Textarea({ className, invalid, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea className={cn(control, 'min-h-28 py-2', className)} aria-invalid={invalid || undefined} {...props} />
}

export function Select({ className, invalid, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select className={cn(control, 'h-11', className)} aria-invalid={invalid || undefined} {...props}>
      {children}
    </select>
  )
}
