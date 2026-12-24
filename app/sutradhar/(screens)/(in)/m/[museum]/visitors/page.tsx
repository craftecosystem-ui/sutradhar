import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Visitors } from '@/ui/screens/Visitors'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Visitors' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Visitors />
    </Suspense>
  )
}
