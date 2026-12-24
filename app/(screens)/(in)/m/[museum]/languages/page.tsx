import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Languages } from '@/ui/screens/Languages'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Languages' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Languages />
    </Suspense>
  )
}
