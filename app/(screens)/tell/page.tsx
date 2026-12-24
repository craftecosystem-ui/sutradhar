import type { Metadata } from 'next'
import { Tell } from '@/ui/screens/Tell'

export const metadata: Metadata = { title: 'Tell us', referrer: 'no-referrer' }
export default function Page() {
  return <Tell />
}
