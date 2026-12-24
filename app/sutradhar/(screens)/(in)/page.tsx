import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Wait } from '@/ui/controls/State'
import { Home } from '@/ui/screens/Home'

export const metadata: Metadata = { title: 'Museums' }
export default function Page() {
  return (
    <Suspense fallback={<Wait what="Loading" />}>
      <Home />
    </Suspense>
  )
}
