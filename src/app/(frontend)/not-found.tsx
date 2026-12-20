import React from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { Container, EmptyState } from '@/components/ui/Display'

export default function NotFound() {
  return (
    <Container className="py-24">
      <EmptyState
        title="Không tìm thấy trang"
        description="Trang bạn tìm có thể đã được di chuyển hoặc không còn tồn tại."
        action={<ButtonLink href="/">Về trang chủ</ButtonLink>}
      />
    </Container>
  )
}
