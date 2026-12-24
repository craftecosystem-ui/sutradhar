import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Films } from '@/ui/screens/Films'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Walks and films' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Films />
    </Suspense>
  )
}
