import type { Metadata } from 'next'
import { SignIn } from '@/ui/screens/SignIn'
import { BASE } from '@/shared/base'

export const metadata: Metadata = { title: 'Sign in' }
export default async function Page({ searchParams }: { searchParams: Promise<{ to?: string | string[] }> }) {
  const { to } = await searchParams
  return <SignIn to={typeof to === 'string' ? to : BASE} />
}
