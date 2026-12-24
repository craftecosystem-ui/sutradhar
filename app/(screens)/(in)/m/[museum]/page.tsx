import { redirect } from 'next/navigation'

export default async function Page({ params }: { params: Promise<{ museum: string }> }) {
  redirect(`/m/${(await params).museum}/content`)
}
