'use client'
/** Loading, empty and refused, in plain words. */
import type { ReactNode } from 'react'
import type { ApiError } from '../lib/api'
import type { Got } from '../lib/useGet'
import { to } from '../lib/base'

export const Wait = ({ what = 'Loading' }: { what?: string }) => (
  <div className="wait" role="status">
    {what}
  </div>
)
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="state">
    <h2>{title}</h2>
    {children}
  </div>
)
export function Refused({ error, again }: { error: ApiError; again?: () => void }) {
  const title = error.status === 401 ? 'Please sign in' : error.status === 403 ? 'You may not see this' : error.unbuilt ? 'The server cannot do this yet' : error.status === 404 ? 'This is not here' : error.lost ? 'No connection' : 'This could not be loaded'
  return (
    <div className="state" role="alert">
      <h2>{title}</h2>
      <p>{error.unbuilt && error.status === 404 ? 'This part of the server is still being built. Nothing you did is lost.' : error.message}</p>
      {error.status === 401 ? (
        <a className="btn main" href={to('/signin') + (typeof window === 'undefined' ? '' : '?to=' + encodeURIComponent(window.location.pathname + window.location.search))}>
          Sign in
        </a>
      ) : again && error.status !== 403 && !error.unbuilt ? (
        <button type="button" className="btn" onClick={again}>
          Try again
        </button>
      ) : null}
    </div>
  )
}
/** Shows what was read; while there is nothing yet, why. Older data stays in sight when only the newest reading failed. */
export function Loaded<T>({ got, what, children }: { got: Got<T>; what?: string; children: (data: T) => ReactNode }) {
  if (got.data !== undefined)
    return (
      <>
        {got.error ? (
          <div role="status" className="mute">
            The newest state could not be read. {got.error.message}{' '}
            <button type="button" className="word" onClick={got.again}>
              Try again
            </button>
          </div>
        ) : null}
        {children(got.data)}
      </>
    )
  return got.error ? <Refused error={got.error} again={got.again} /> : <Wait what={what} />
}
/** A control of the design whose other half does not exist yet: it says so and does nothing else. */
export const NotYet = ({ children, why = 'This does not work yet.' }: { children: ReactNode; why?: string }) => (
  <button type="button" className="btn" aria-disabled="true" title={why}>
    {children}
    <span className="hide">. {why}</span>
  </button>
)
