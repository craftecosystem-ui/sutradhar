import type { Metadata } from 'next'
import { NewMuseum } from '@/ui/screens/NewMuseum'

export const metadata: Metadata = { title: 'New museum' }
export default function Page() {
  return <NewMuseum />
}
