import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Agents } from '@/ui/screens/Agents'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Agents' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Agents />
    </Suspense>
  )
}
