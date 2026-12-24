import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Tasks } from '@/ui/screens/Tasks'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Tasks' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Tasks />
    </Suspense>
  )
}
