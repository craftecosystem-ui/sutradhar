import type { Metadata } from 'next'
import { SetPassword } from '@/ui/screens/SetPassword'

export const metadata: Metadata = { title: 'Choose a password', referrer: 'no-referrer', robots: { index: false } }
export default function Page() {
  return <SetPassword />
}
