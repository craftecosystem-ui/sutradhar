import type { ReactNode } from 'react'
import { Frame } from '@/ui/shell/Frame'

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ museum: string }> }) {
  const { museum } = await params
  return <Frame museum={decodeURIComponent(museum)}>{children}</Frame>
}
