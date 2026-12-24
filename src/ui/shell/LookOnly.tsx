'use client'
import { useMuseums } from '../lib/museum'

/** The server's own sentence when nothing goes from here to a museum's visitors for now; otherwise null. What it would refuse is not offered. */
export function useLookOnly(museum: string): string | null {
  const says: unknown = useMuseums().data?.items.find((m) => m.id === museum)?.lookOnly
  return typeof says === 'string' && says ? says : null
}
export function LookOnly({ museum }: { museum: string }) {
  const says = useLookOnly(museum)
  return says ? <p role="note" className="panel lookonly">{says}</p> : null
}
