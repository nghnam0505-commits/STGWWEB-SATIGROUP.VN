'use client'

import React from 'react'

import { Button } from '@/components/ui/Button'
import { Container, ErrorState } from '@/components/ui/Display'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="py-24">
      <ErrorState
        description="Vui lòng thử lại sau ít phút hoặc liên hệ hotline để được hỗ trợ."
        action={<Button onClick={reset}>Thử lại</Button>}
      />
    </Container>
  )
}
