import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Later } from '@/ui/screens/Later'
import { SCREENS } from '@/ui/lib/pages'

type P = { params: Promise<{ museum: string; screen: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { screen } = await params
  return { title: SCREENS.find((s) => s.slug === screen)?.name }
}
export default async function Page({ params }: P) {
  const { screen } = await params
  const s = SCREENS.find((x) => x.slug === screen)
  return s ? <Later name={s.name} /> : notFound()
}
