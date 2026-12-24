import type { Metadata } from 'next'
import { Museums } from '@/ui/screens/Museums'

export const metadata: Metadata = { title: 'Museums' }
export default function Page() {
  return <Museums />
}
