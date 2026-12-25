'use client'
/** What goes on while you work on: files on their way, a museum being read. In the corner, folded to one line, never in the way of the page. */
import { useId, useState, type ReactNode } from 'react'
import { IconButton } from './Button'
import { Progress } from './FileDrop'
import { Icon } from './icons'

export interface Going { key: string; label: string; /** 0 to 1; left out: it only goes on. */ part?: number; done?: boolean; wrong?: ReactNode; onStop?: () => void; onAgain?: () => void }
export function Tray({ title, items, onClose }: { title: string; items: readonly Going[]; /** Everything that is done goes. */ onClose: () => void }) {
  const id = useId()
  const [folded, setFolded] = useState(false)
  if (!items.length) return null
  const live = items.filter((x) => !x.done && !x.wrong), bad = items.filter((x) => x.wrong).length
  const says = live.length ? `${items.length - live.length - bad} of ${items.length}` : bad ? `${bad} did not arrive` : 'All done'
  return (
    <section className="going" aria-labelledby={id}>
      <div className="goinghead">
        <span id={id} className="bold">{title}</span>
        <span className="mute small num grow" role="status">{says}</span>
        <IconButton icon={folded ? 'up' : 'down'} label={folded ? 'Show each' : 'Fold'} small aria-expanded={!folded} onClick={() => setFolded(!folded)} />
        {live.length ? null : <IconButton icon="close" label="Close" small onClick={onClose} />}
      </div>
      {folded ? null : (
        <ul className="scrolls">
          {items.map((x) => (
            <li key={x.key}>
              <div className="grow">{x.done || x.wrong ? <span className="cut small">{x.label}</span> : <Progress label={x.label} part={x.part} />}{x.wrong ? <span className="bad small">{x.wrong}</span> : null}</div>
              {x.done ? <span className="goingdone"><Icon name="check" size={18} /><span className="hide">Done</span></span> : x.wrong ? (x.onAgain ? <IconButton icon="undo" label={`Try again: ${x.label}`} small onClick={x.onAgain} /> : null) : x.onStop ? <IconButton icon="close" label={`Stop: ${x.label}`} small onClick={x.onStop} /> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
