import type { Metadata } from 'next'
import { Get } from '@/ui/screens/Get'

export const metadata: Metadata = { title: 'Your file' }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Get id={(await params).id} />
}
