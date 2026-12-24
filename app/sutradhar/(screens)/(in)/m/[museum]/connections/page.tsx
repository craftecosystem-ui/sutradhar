import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Connections } from '@/ui/screens/Connections'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Connections' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Connections />
    </Suspense>
  )
}
