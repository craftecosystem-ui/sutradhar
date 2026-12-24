import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Stories } from '@/ui/screens/Stories'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Stories from makers' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Stories />
    </Suspense>
  )
}
