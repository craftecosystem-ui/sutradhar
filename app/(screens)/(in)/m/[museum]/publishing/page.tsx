import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Publishing } from '@/ui/screens/Publishing'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Publishing' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Publishing />
    </Suspense>
  )
}
