'use client'
export default function Failed({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="page" className="page">
      <div className="state" role="alert">
        <h1>This page stopped working</h1>
        <p>What you changed is kept in this browser.</p>
        <button type="button" className="btn main" onClick={() => retry()}>
          Try again
        </button>
      </div>
    </main>
  )
}
