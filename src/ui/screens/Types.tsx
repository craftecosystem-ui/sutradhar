'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import type { Field, Manifest } from '../../shared/manifest'
import { SelectField } from '../controls/Field'
import { Empty, Loaded, NotYet } from '../controls/State'
import { Table } from '../controls/Table'
import { useManifest, useMuseumId } from '../lib/museum'
import { count } from '../lib/when'
import { Title } from '../shell/Title'

const KIND: Record<Field['control'], string> = { text: 'Short text', longtext: 'Long text', number: 'Number', slider: 'Number, with a slider', switch: 'Yes or no', choice: 'Choice from a list', date: 'Date', colour: 'Colour', file: 'Picture, sound or model', item: 'Link to another item', room: 'Room', stand: 'Place in the museum', point: 'Point in space', lines: 'Lines of text', pairs: 'Names and values', list: 'Group of fields', json: 'For programmers' } as Record<Field['control'], string>
const WHY = 'What a museum is made of comes from its own program. It cannot be changed here yet.'
export function Types() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the content types">
      {(m) => (m.types.length ? <Inside key={museum} m={m} /> : <><Title>Content types</Title><Empty title="No types yet" /></>)}
    </Loaded>
  )
}
function Inside({ m }: { m: Manifest }) {
  const url = useSearchParams()
  const router = useRouter()
  const t = m.types.find((x) => x.id === url.get('type')) ?? m.types[0]
  const when = (f: Field) => {
    if (!f.when) return ''
    const by = t.fields.find((x) => x.path === f.when?.path)
    return `Only when ${by?.label ?? f.when.path} is ${f.when.in.map((v) => by?.options?.find((o) => o.value === v)?.label ?? String(v)).join(' or ')}`
  }
  return (
    <>
      <Title right={<><NotYet why={WHY}>New type</NotYet><NotYet why={WHY}>Add a field</NotYet></>}>Content types</Title>
      <p>{WHY} Every form, table, import file and language here is made from this list.</p>
      <div className="line end">
        <div style={{ flex: '0 1 300px' }}>
          <SelectField label="Type" value={t.id} options={m.types.map((x) => ({ value: x.id, label: x.name }))} onPick={(v) => router.replace('?type=' + encodeURIComponent(v), { scroll: false })} />
        </div>
        <div role="status" style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
          {count(t.fields.length, 'field')}
        </div>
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
          { key: 'm', head: 'Must be filled', cell: (f) => (f.required ? 'Yes' : 'No') },
          { key: 'l', head: 'In other languages', cell: (f) => (f.translations ? `${f.translations.languages.length}` : 'No') },
          { key: 'p', head: 'Name in the data', cell: (f) => <code>{f.path}</code> },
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
    </>
  )
}
