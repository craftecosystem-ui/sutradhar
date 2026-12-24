'use client'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import type { Manifest } from '../../shared/manifest'
import { heard, type Seen } from '../lib/walk'

export interface WalkHandle { point(): void }
/** After this the museum is said not to answer; it may still come. */
const PATIENCE = 45_000
/** The museum itself. It speaks only to this page, and is heard only from its own frame and its own origin. */
export function WalkFrame({ m, url, name, onSeen, onEmpty, onMet, onEscape, handle }: { /** Escape was pressed in the museum, and it had nothing of its own to close. */ onEscape: () => void; m: Manifest; url: string; name: string; onSeen: (s: Seen) => void; onEmpty: () => void; /** Given once, so that it stays the same: whether the museum answers. */ onMet: (is: boolean) => void; handle: Ref<WalkHandle> }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const asked = useRef<string | null>(null)
  const [state, setState] = useState<'opens' | 'here' | 'silent'>('opens')
  const origin = new URL(url).origin
  const live = useRef({ m, onSeen, onEmpty, onEscape })
  useEffect(() => {
    live.current = { m, onSeen, onEmpty, onEscape }
  })
  const tell = (o: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({ sutradhar: 1, ...o }, origin)
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow || e.origin !== origin) return
      const s = heard(e.data, live.current.m, asked.current)
      if (!s) return
      setState('here')
      if (s.type === 'ready') return
      if (s.type === 'escape') return live.current.onEscape()
      if (s.type === 'look') asked.current = null
      if (s.at) live.current.onSeen(s.at)
      else live.current.onEmpty()
    }
    window.addEventListener('message', hear)
    const t = setTimeout(() => setState((x) => (x === 'opens' ? 'silent' : x)), PATIENCE)
    return () => {
      window.removeEventListener('message', hear)
      clearTimeout(t)
    }
  }, [origin])
  useEffect(() => {
    onMet(state === 'here')
    return () => onMet(false)
  }, [state, onMet])
  useImperativeHandle(handle, () => ({
    point: () => {
      asked.current = crypto.randomUUID()
      tell({ type: 'look', id: asked.current })
    },
  }))
  return (
    <>
      <iframe ref={frame} src={url} title={name} className="walk" allow="fullscreen" onLoad={() => tell({ type: 'hello' })} />
      <p role="status" className="mute small">
        {state === 'here' ? 'The museum is connected. Walk to what you mean and press “Point at this”: the place, the hour and the picture come with it.' : state === 'opens' ? 'The museum opens. That can take a while.' : 'The museum does not answer. It may not know this Sutradhar yet. The plan works without it.'}
      </p>
    </>
  )
}
