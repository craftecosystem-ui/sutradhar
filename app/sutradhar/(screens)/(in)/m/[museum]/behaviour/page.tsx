import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Behaviour } from '@/ui/screens/Behaviour'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Behaviour' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Behaviour />
    </Suspense>
  )
}
