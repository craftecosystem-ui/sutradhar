'use client'
/** The same list on the plan of the museum: a press on a stand opens what stands there. */
import { useEffect, useState } from 'react'
import type { ContentType, Manifest } from '../../../shared/manifest'
import type { RecordRow } from '../../../shared/types'
import { Segments } from '../../controls/Field'
import { recordHref, roomName } from '../../lib/museum'
import { count } from '../../lib/when'
import { PlanDrawing } from '../PlanDrawing'

export function OnPlan({ museum, m, type, rows, next, more, open, onOpen }: { museum: string; m: Manifest; type: ContentType; rows: RecordRow[]; next: string | null; more: () => void; open: RecordRow | undefined; onOpen: (r: RecordRow) => void }) {
  const [level, setLevel] = useState<string | null>(null)
  const [at, setAt] = useState<{ stand?: string; room?: string }>({})
  // on a plan everything has its place, so all of the list is asked for
  useEffect(() => {
    if (next) more()
  }, [next, more, rows.length])
  const stand = m.stands.find((s) => s.id === (open ? open.stand : at.stand))
  const room = m.rooms.find((r) => r.id === (stand?.room ?? open?.room ?? at.room))
  const now = level ?? room?.level ?? m.levels[0]?.id ?? m.rooms[0].level
  const on = Map.groupBy(rows.filter((r) => r.stand), (r) => r.stand as string)
  const here = room ? rows.filter((r) => r.room === room.id) : []
  const nowhere = rows.filter((r) => !r.stand && !r.room)
  return (
    <div className="stack">
      {m.levels.length > 1 ? <Segments label="Level" value={now} options={m.levels.map((l) => ({ value: l.id, label: l.name }))} onPick={(v) => { setLevel(v); setAt({}) }} /> : null}
      <PlanDrawing
        m={m} rooms={m.rooms.filter((r) => r.level === now)} show="all" stand={stand} room={undefined} bad={[]} on={on}
        onStand={(s) => { setAt({ stand: s.id }); const r = on.get(s.id)?.[0]; if (r) onOpen(r) }}
        onRoom={(r) => setAt({ room: r.id })}
      />
      <p role="status" className="s">
        {at.stand && !on.get(at.stand)?.length ? `Nothing of this list stands on ${m.stands.find((s) => s.id === at.stand)?.name ?? 'stand ' + at.stand}.` : room ? `${room.name}: ${here.length ? count(here.length, type.name.toLowerCase(), type.plural.toLowerCase()) : 'nothing of this list'}` : 'Press a stand to open what stands there.'}
        {nowhere.length ? ` ${count(nowhere.length, 'record')} in no room.` : ''}
      </p>
      {room && here.length ? (
        <ul className="strip">
          {here.map((r) => (
            <li key={`${r.exhibition ?? ''}/${r.id}`} data-key={`${r.exhibition ?? ''}/${r.id}`}>
              <a href={recordHref(museum, r.type, r.id, r.exhibition)} aria-current={r === open ? 'true' : undefined} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); onOpen(r) }}>
                <b>{r.title || r.id}{r.twin ? <span className="s num"> {r.twin.at} of {r.twin.of}</span> : null}</b>
                <span className="s">{m.stands.find((s) => s.id === r.stand)?.name ?? roomName(m, r.room)}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
