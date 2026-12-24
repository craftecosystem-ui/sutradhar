import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Content } from '@/ui/screens/content/Content'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Content' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Content />
    </Suspense>
  )
}
