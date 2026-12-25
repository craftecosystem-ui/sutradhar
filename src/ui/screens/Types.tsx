'use client'
import { Icon } from '../controls/icons'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import type { Field, Manifest } from '../../shared/manifest'
import { Sure } from '../controls/Dialog'
import { SelectField } from '../controls/Field'
import { Empty, Loaded } from '../controls/State'
import { Table } from '../controls/Table'
import { may, useMe } from '../lib/me'
import { useManifest, useMuseumId } from '../lib/museum'
import { madeHere, moved, withoutField, withoutType } from '../lib/shape'
import { usedBy, useShape } from '../lib/useShape'
import { count } from '../lib/when'
import { Title } from '../shell/Title'
import { FieldForm, KIND, TypeForm } from './shape-forms'

const WHY = 'What this museum is made of comes from its own program. It can be changed only there.'
export function Types() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the content types">
      {(m) => <Inside key={museum} museum={museum} m={m} />}
    </Loaded>
  )
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const shape = useShape(museum, m)
  const own = madeHere(m)
  const edits = may(useMe(), museum, 'types') && own
  const [open, setOpen] = useState<'type' | 'name' | 'field' | 'delete' | Field | null>(null)
  const url = useSearchParams()
  const router = useRouter()
  const t = m.types.find((x) => x.id === url.get('type')) ?? m.types[0]
  const go = (v: string) => router.replace('?type=' + encodeURIComponent(v), { scroll: false })
  const made = open === 'type' ? <TypeForm shape={shape} onDone={(x) => go(x.types.at(-1)?.id ?? '')} onClose={() => setOpen(null)} /> : null
  const add = edits ? <button type="button" className="btn main" aria-keyshortcuts="n" onClick={() => setOpen('type')}>New type</button> : null
  if (!t)
    return (
      <>
        <Title right={add}>Content types</Title>
        <Empty title="No types yet">
          <p>{edits ? 'A type is a kind of thing the museum shows, such as a sari or a loom. Every form and table is made from it.' : 'An owner makes the first one.'}</p>
        </Empty>
        {made}
      </>
    )
  const when = (f: Field) => {
    if (!f.when) return ''
    const by = t.fields.find((x) => x.path === f.when?.path)
    return `Only when ${by?.label ?? f.when.path} is ${f.when.in.map((v) => by?.options?.find((o) => o.value === v)?.label ?? String(v)).join(' or ')}`
  }
  return (
    <>
      <Title right={<>{add}{edits ? <button type="button" className="btn" onClick={() => setOpen('field')}>Add a field</button> : null}</>}>Content types</Title>
      <p>{own ? '' : WHY + ' '}Every form, table, import file and language here is made from this list.</p>
      <div className="line end">
        <div style={{ flex: '0 1 300px' }}>
          <SelectField label="Type" value={t.id} options={m.types.map((x) => ({ value: x.id, label: x.name }))} onPick={go} />
        </div>
        <div role="status" style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
          {count(t.fields.length, 'field')}
        </div>
        {edits ? (
          <>
            <button type="button" className="btn" onClick={() => setOpen('name')}>
              Rename
            </button>
            <button type="button" className="btn danger" onClick={() => setOpen('delete')}>
              Delete the type
            </button>
          </>
        ) : null}
      </div>
      <Table
        label={'Fields of ' + t.name}
        rows={t.fields.map((f, i) => ({ ...f, key: String(i) }))}
        id={(f) => f.key}
        title={(f) => f.label}
        minWidth={820}
        columns={[
          { key: 'n', head: 'Field', cell: (f) => <><b>{f.label}</b>{when(f) ? <><br /><span className="mute small">{when(f)}</span></> : null}</> },
          { key: 'g', head: 'Part', cell: (f) => f.group },
          { key: 'k', head: 'Kind', cell: (f) => KIND[f.control] ?? f.control },
          { key: 'm', head: 'Must be filled', cell: (f) => (f.required ? <span className="line"><Icon name="tick" size={18} /><span className="hide">Yes</span></span> : <span className="hide">No</span>) },
          { key: 'l', head: 'In other languages', cell: (f) => (f.translations ? `${f.translations.languages.length}` : <span className="hide">No</span>) },
          { key: 'p', head: 'Name in the data', cell: (f) => <code>{f.path}</code> },
          ...(edits
            ? [
                {
                  key: 'x',
                  head: 'Change',
                  cell: (f: Field & { key: string }) => (
                    <div className="line" style={{ flexWrap: 'nowrap' }}>
                      <button type="button" className="btn small" aria-label={'Change ' + f.label} onClick={() => setOpen(t.fields[Number(f.key)])}>
                        Change
                      </button>
                      <button type="button" className="btn small" aria-label={`Move ${f.label} up`} disabled={shape.busy || f.key === '0'} onClick={() => shape.quick((x) => moved(x, t.id, f.path, -1), 'Moved.')}>
                        Up
                      </button>
                      <button type="button" className="btn small" aria-label={`Move ${f.label} down`} disabled={shape.busy || Number(f.key) === t.fields.length - 1} onClick={() => shape.quick((x) => moved(x, t.id, f.path, 1), 'Moved.')}>
                        Down
                      </button>
                      <button type="button" className="btn small danger" aria-label={'Take away ' + f.label} disabled={shape.busy || f.path === t.titlePath} onClick={() => shape.quick(async (x) => {
                          const next = withoutField(x, t.id, f.path)
                          const n = await usedBy(museum, t.id, f.path)
                          if (n > 0) throw new Error(`${count(n, 'record')} still ${n === 1 ? 'has' : 'have'} something in it. Empty it there first.`)
                          return next
                        }, `“${f.label}” is taken away.`)}>
                        Take away
                      </button>
                    </div>
                  ),
                },
              ]
            : []),
        ]}
      />
      {t.kept?.length ? (
        <details>
          <summary>Kept, but nobody edits it</summary>
          <dl>
            {t.kept.map((k) => (
              <div key={k.path}>
                <dt>
                  <code>{k.path}</code>
                </dt>
                <dd>{k.why}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
      {made}
      {open === 'name' ? <TypeForm shape={shape} type={t} onDone={() => undefined} onClose={() => setOpen(null)} /> : null}
      {open === 'field' ? <FieldForm shape={shape} m={m} type={t} onClose={() => setOpen(null)} /> : null}
      {open && typeof open === 'object' ? <FieldForm shape={shape} m={m} type={t} field={open} onClose={() => setOpen(null)} /> : null}
      {open === 'delete' ? <Sure title={`Delete the type “${t.name}”?`} yes="Delete" danger onClose={() => setOpen(null)} onYes={() => shape.save((x) => withoutType(x, t.id), `“${t.name}” is deleted.`)}><p>This works only while there are no {t.plural.toLowerCase()}.</p></Sure> : null}
    </>
  )
}
