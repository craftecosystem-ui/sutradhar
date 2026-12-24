import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Editor } from '@/ui/screens/Editor'
import { Wait } from '@/ui/controls/State'

export const metadata: Metadata = { title: 'Edit a record' }
export default function Page() {
  return (
    <Suspense fallback={<Wait />}>
      <Editor />
    </Suspense>
  )
}
