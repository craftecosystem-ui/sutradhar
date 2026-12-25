import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { BASE } from '../src/shared/base'
import '../src/ui/styles/tokens.css'
import '../src/ui/styles/fonts.css'
import '../src/ui/styles/base.css'
import '../src/ui/styles/controls.css'
import '../src/ui/styles/shell.css'
import '../src/ui/styles/door.css'
import '../src/ui/shell/bench.css'
import { COMFORT_SCRIPT } from '../src/ui/shell/comfort'

export const metadata: Metadata = { title: { default: 'Sutradhar', template: 'Sutradhar' }, description: 'One place to look after every museum', robots: { index: false, follow: false }, icons: { icon: BASE + '/icon.svg' } }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#12163a' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* larger text, contrast and motion before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: COMFORT_SCRIPT }} />
        {children}
      </body>
    </html>
  )
}
