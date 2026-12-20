import { RichText } from '@payloadcms/richtext-lexical/react'
import React from 'react'

/** Hiển thị rich text từ CMS với kiểu chữ thống nhất */
export function Rich({ data, className = '' }: { data: unknown; className?: string }) {
  if (!data) return null
  return (
    <div className={`prose max-w-none ${className}`}>
      <RichText data={data as never} />
    </div>
  )
}
