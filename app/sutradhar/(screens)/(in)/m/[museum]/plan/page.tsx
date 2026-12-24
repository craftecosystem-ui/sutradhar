import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Plan } from '@/ui/screens/Plan'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Rooms and plan' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Plan />
    </Suspense>
  )
}
