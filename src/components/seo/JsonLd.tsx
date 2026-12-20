import React from 'react'

/** Nhúng dữ liệu cấu trúc schema.org; escape "<" để không thể chèn thẻ script */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
