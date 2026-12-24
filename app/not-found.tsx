import Link from 'next/link'
import { BASE } from '../src/shared/base'

export default function NotFound() {
  return (
    <main id="page" className="page">
      <div className="state">
        <h1>This page does not exist</h1>
        <p>The address may be old, or have a letter wrong.</p>
        <Link className="btn main" href={BASE}>
          To the museums
        </Link>
      </div>
    </main>
  )
}
