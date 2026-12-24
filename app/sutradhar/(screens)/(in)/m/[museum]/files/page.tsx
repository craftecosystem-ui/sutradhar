import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Files } from '@/ui/screens/Files'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Files' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Files />
    </Suspense>
  )
}
