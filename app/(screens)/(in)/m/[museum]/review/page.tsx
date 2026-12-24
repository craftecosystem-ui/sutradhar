import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Review } from '@/ui/screens/Review'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Walk and review' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Review />
    </Suspense>
  )
}
