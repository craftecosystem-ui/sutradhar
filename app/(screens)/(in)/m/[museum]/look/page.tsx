import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Look } from '@/ui/screens/Look'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Pages and look' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Look />
    </Suspense>
  )
}
