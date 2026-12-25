import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Everything } from '@/ui/screens/everything/Everything'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Everything' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Everything />
    </Suspense>
  )
}
