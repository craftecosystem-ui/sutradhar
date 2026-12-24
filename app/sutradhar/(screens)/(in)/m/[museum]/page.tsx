import { redirect } from 'next/navigation'
import { to } from '@/ui/lib/base'

export default async function Page({ params }: { params: Promise<{ museum: string }> }) {
  redirect(to(`/m/${(await params).museum}/content`))
}
