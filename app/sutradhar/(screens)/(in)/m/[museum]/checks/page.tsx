import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Checks } from '@/ui/screens/Checks'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Checks and speed' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Checks />
    </Suspense>
  )
}
