import type { Metadata } from 'next'
import { ToPeople } from '@/ui/screens/ToPeople'

export const metadata: Metadata = { title: 'People and access' }
export default function Page() {
  return <ToPeople />
}
