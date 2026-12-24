import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Today } from '@/ui/screens/Today'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Today' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Today />
    </Suspense>
  )
}
