import type { Metadata } from 'next'
import { Suspense } from 'react'
import { People } from '@/ui/screens/People'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'People and access' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <People />
    </Suspense>
  )
}
