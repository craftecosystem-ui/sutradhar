import type { Metadata } from 'next'
import { Later } from '@/ui/screens/Later'

export const metadata: Metadata = { title: 'New museum' }
export default function Page() {
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Later name="New museum" />
    </main>
  )
}
