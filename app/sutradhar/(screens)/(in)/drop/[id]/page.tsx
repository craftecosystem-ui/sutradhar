import type { Metadata } from 'next'
import { Drop } from '@/ui/screens/Drop'

export const metadata: Metadata = { title: 'Give a file' }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Drop id={(await params).id} />
}
