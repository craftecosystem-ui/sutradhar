import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

export const metadata: Metadata = { title: 'Controls' }
/** Every control in every state, on a computer where somebody works on them. The live site has no such page, nor its code. */
export default async function Page() {
  if (process.env.NODE_ENV === 'production') notFound()
  else {
    const [{ Gallery }, { Toasts }] = await Promise.all([import('@/ui/controls/Gallery'), import('@/ui/controls/Toast'), import('@/ui/styles/gallery.css')])
    return (
      <Toasts>
        <main>
          <h1 className="hide">Controls</h1>
          <Gallery />
        </main>
      </Toasts>
    )
  }
}
