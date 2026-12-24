import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Settings } from '@/ui/screens/Settings'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Settings' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Settings />
    </Suspense>
  )
}
