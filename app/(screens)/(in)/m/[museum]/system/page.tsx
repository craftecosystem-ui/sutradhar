import type { Metadata } from 'next'
import { Suspense } from 'react'
import { System } from '@/ui/screens/System'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'System' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <System />
    </Suspense>
  )
}
