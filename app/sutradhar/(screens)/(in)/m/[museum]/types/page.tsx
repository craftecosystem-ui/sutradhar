import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Types } from '@/ui/screens/Types'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Content types' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Types />
    </Suspense>
  )
}
