import type { Metadata } from 'next'
import { Connect } from '@/ui/screens/Connect'

export const metadata: Metadata = { title: 'Connect an agent' }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Connect id={(await params).id} />
}
