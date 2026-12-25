import type { Metadata } from 'next'
import { Decide } from '@/ui/screens/Decide'

export const metadata: Metadata = { title: 'Take or refuse' }
export default async function Page({ params, searchParams }: { params: Promise<{ museum: string }>; searchParams: Promise<{ ids?: string | string[] }> }) {
  const { ids } = await searchParams
  return <Decide museum={(await params).museum} ids={[...new Set(String(ids ?? '').split(',').filter((x) => /^\d{1,15}$/.test(x)))].slice(0, 50)} />
}
