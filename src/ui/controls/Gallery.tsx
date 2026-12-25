'use client'
/** Every control in every state, on one page: for the eye, and for the tests that press all of it. Never on a live site. */
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Button, IconButton } from './Button'
import { CodeField } from './CodeField'
import { Combobox } from './Combobox'
import { ColourField } from './ColourField'
import { FileDrop, Progress } from './FileDrop'
import { RadioField } from './Radio'
import { BeforeAfter } from './BeforeAfter'
import { MuseumSwitch } from './MuseumSwitch'
import { Planner } from './Planner'
import { Compare, RangeSlider, Slider } from './Slider'
import { Sound } from './Sound'
import { Shape, Steps } from './Steps'
import { Tray } from './Tray'
import { Tree } from './Tree'
import { Voices } from './Voices'
import { TagsField } from './TagsField'
import { Columns } from './Columns'
import { DateField, DateTimeField, RangeField, unread, type Range } from './DateField'
import { months, plus, today } from './days'
import { Dialog, Sure } from './Dialog'
import { LongField, Segments, SelectField, TextField, Tick } from './Field'
import { Popover } from './float'
import { Icon, ICONS } from './icons'
import { Menu } from './Menu'
import { Message } from './Message'
import { NumberField } from './NumberField'
import { PasswordField } from './PasswordField'
import { Person } from './Person'
import { Pill, type Choice } from './Select'
import { SidePanel } from './SidePanel'
import { Empty, Wait } from './State'
import { Table, type Order } from './Table'
import { Tabs } from './Tabs'
import { useToast } from './Toast'

const nothing = () => undefined
const TECHNIQUES: Choice[] = ['Ajrakh', 'Bagru', 'Balotra', 'Dabu', 'Kalamkari', 'Sanganeri'].map((x) => ({ value: x.toLowerCase(), label: x }))
const ROOMS: Choice[] = [
  ...['Grand Atrium', 'Reception', 'Craft Court'].map((x) => ({ value: x, label: x, group: 'Ground floor' })),
  ...['Gallery A', 'Gallery B', 'Gallery C', 'Gallery D, regional'].map((x) => ({ value: x, label: x, more: 'textiles', group: 'First floor' })),
  { value: 'store', label: 'Store', group: 'Below', off: true }, { value: 'court', label: 'Night Court', group: 'Below' }, { value: 'kiln', label: 'Kiln', group: 'Below' },
]
/** As long as real ones: they must break, never spill. */
const LONG: Choice[] = [
  { value: 'ta', label: 'அருங்காட்சியகத்தின்பாரம்பரியகைவினைப்பொருட்கள்' }, { value: 'ml', label: 'പരമ്പരാഗതകരകൗശലവസ്തുക്കളുടെപ്രദർശനശാല' }, { value: 'ur', label: 'روایتی دستکاریوں کا عجائب گھر' }, { value: 'hi', label: 'पारंपरिक हस्तशिल्प संग्रहालय' },
]
interface Work { id: string; title: string; room: string; maker: string; year: number }
const MAKERS = ['Khatri Workshop', 'Chhipa Family', 'Not known', 'Dabu Cooperative']
const works = (n: number): Work[] => Array.from({ length: n }, (_, i) => ({ id: 'w' + i, title: `${['Mihrab Arches', 'Indigo Abstraction', 'Star Trellis', 'Medallion Pallu', 'Vine Stripes'][i % 5]} ${i + 1}`, room: ROOMS[i % 7].label, maker: MAKERS[i % 4], year: 1800 + (i % 190) }))
const ACTS = [{ label: 'Edit', icon: 'pencil' as const, keys: 'Enter', onPick: nothing }, { label: 'Make a copy', icon: 'copy' as const, keys: 'Ctrl D', onPick: nothing }, { label: 'Publish', icon: 'publish' as const, not: 'Nothing has changed', onPick: nothing }, { label: 'Take away', icon: 'bin' as const, danger: true, apart: true, onPick: nothing }]
const Part = ({ name, children }: { name: string; children: ReactNode }) => (
  <section className="gallery-part" aria-label={name}>
    <h2>{name}</h2>
    {children}
  </section>
)
export function Gallery() {
  const [kind, setKind] = useState('ajrakh')
  const [maker, setMaker] = useState('dabu')
  const [on, setOn] = useState(true)
  const [view, setView] = useState('pictures')
  const [tab, setTab] = useState('label')
  const [n, setN] = useState<number | undefined>(62)
  const [w, setW] = useState('Mihrab Arches')
  const say = useToast()
  const [ink, setInk] = useState('#1d3a8a'), [tags, setTags] = useState<string[]>(['ajrakh', 'indigo']), [lamp, setLamp] = useState(40), [start, setStart] = useState<'empty' | 'clay' | 'old'>('empty'), [files, setFiles] = useState<string[]>([])
  const [sheet, setSheet] = useState(() => works(12)), [shown, setShown] = useState<string[]>(['title', 'room', 'maker', 'year']), [widths, setWidths] = useState<Record<string, number>>({})
  const [place, setPlace] = useState<string | null>('b'), [museum, setMuseum] = useState('hand-block'), [years, setYears] = useState<[number, number]>([1820, 1950]), [voice, setVoice] = useState<string | null>('a'), [tray, setTray] = useState(false)
  const [day, setDay] = useState('2026-12-31'), [hour, setHour] = useState('2026-12-25T21:00'), [span, setSpan] = useState<Range>({ from: '2026-12-08', to: '2026-12-19' })
  const [ends, setEnds] = useState('')
  const [sound, setSound] = useState(true)
  const [cols, setCols] = useState(() => new Set(['Room', 'Maker', 'Year']))
  const [room, setRoom] = useState('Gallery A')
  const [fr, setFr] = useState(''), [fm, setFm] = useState('Khatri Workshop')
  const [long, setLong] = useState('ta')
  const [pw, setPw] = useState('indigo'), [code, setCode] = useState('482')
  const [dialog, setDialog] = useState<'plain' | 'sure' | null>(null)
  const [many, setMany] = useState(6)
  const [order, setOrder] = useState<Order>({ key: 'title', down: false })
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(['w1']))
  const [open, setOpen] = useState<string | null>(null)
  const rows = useMemo(() => works(many), [many])
  const at = rows.findIndex((r) => r.id === open)
  const acts = useCallback((r: Work) => <><IconButton icon="pencil" label={`Edit ${r.title}`} small /><Menu label={`More for ${r.title}`} icon="more" small items={ACTS} /></>, [])
  return (
    <div className="gallery">
      <Part name="Buttons">
        <div className="line">
          <Button main onClick={() => say('Published')}>Publish</Button>
          <Button>Check</Button>
          <Button icon="plus">New artwork</Button>
          <Button quiet>Later</Button>
          <Button danger>Take away</Button>
          <Button main danger>Delete for good</Button>
          <Button small>Small</Button>
          <Button main busy>Publishing</Button>
          <Button disabled>Undo all</Button>
          <Button main disabled>Not yet</Button>
        </div>
        <div className="line" style={{ gap: 4 }}>
          <IconButton icon="search" label="Search" keys="Ctrl K" />
          <IconButton icon="undo" label="Undo" keys="Ctrl Z" />
          <IconButton icon="pencil" label="Edit" />
          <IconButton icon="bin" label="Take away" danger />
          <IconButton icon="table" label="As a table" aria-pressed />
          <IconButton icon="lock" label="Locked" disabled />
          <Menu label="More to do" icon="more" items={ACTS} />
          <span style={{ width: 12 }} />
          <Menu label="With this work" items={ACTS}><span>With this work</span><Icon name="down" size={18} /></Menu>
          <Popover label="Columns" button={(b) => <Button {...b} icon="columns">Columns</Button>}>
            {(['Room', 'Maker', 'Year'] as const).map((x) => <Tick key={x} label={x} checked={cols.has(x)} onFlip={(v) => setCols((c) => { const n = new Set(c); if (v) n.add(x); else n.delete(x); return n })} />)}
          </Popover>
        </div>
      </Part>
      <Part name="Fields">
        <div className="gallery-grid">
          <TextField label="Title" must value={w} onText={setW} />
          <TextField label="Maker" placeholder="Name of the maker" note="Shown on the label beside the work." />
          <TextField label="Year" value="18 hundred" wrong="Write the year in figures, for example 1890." onText={nothing} />
          <TextField label="Address" value="hand-block/ajrakh" readOnly />
          <TextField label="Region" value="Kutch, Gujarat" disabled />
          <SelectField label="Tradition" options={TECHNIQUES} value={kind} onPick={setKind} />
          <Combobox label="Find a tradition" options={TECHNIQUES} value={maker} onPick={setMaker} none="None" />
          <SelectField label="Room" options={TECHNIQUES} value="" empty="Not chosen" disabled onPick={nothing} />
          <SelectField label="Stands in" options={ROOMS} value={room} onPick={setRoom} name="room" />
          <SelectField label="Long names" options={LONG} value={long} onPick={setLong} />
          <NumberField label="Light" unit="%" min={0} max={100} value={n} onValue={setN} />
          <PasswordField label="New password" autoComplete="new-password" value={pw} onText={setPw} strength={pw.length < 12 ? { level: 1, words: 'Too short: 12 at least' } : { level: 3, words: 'Good' }} />
          <CodeField label="Six figures from your telephone" value={code} onText={setCode} />
          <LongField label="Description" value="Resist-printed cotton, dyed with indigo and madder." onText={nothing} />
        </div>
      </Part>
      <Part name="Days and hours">
        <div className="gallery-grid">
          <DateField label="Until" value={day} onText={setDay} min="2026-12-05" marks={new Map([['2026-12-24', 'Published'], ['2027-01-14', 'Planned']])} />
          <DateTimeField label="On show from" value={hour} onText={setHour} />
          <RangeField label="Days" value={span} onRange={setSpan} ready={[{ label: 'The last 7 days', range: () => ({ from: plus(today(), -6), to: today() }) }, { label: 'The last month', range: () => ({ from: months(today(), -1), to: today() }) }]} />
          <DateField label="Closed on" value="" disabled onText={nothing} />
        </div>
        <form className="line end" onSubmit={(e) => { e.preventDefault(); say({ text: `Given until ${ends || 'no end'}.` }) }}>
          <DateField label="Access until" value={ends} onText={setEnds} min="2026-12-05" />
          <Button type="submit">Give access</Button>
          <Button onClick={() => { if (!unread()) say({ text: `Kept until ${ends || 'no end'}.` }) }}>Keep it</Button>
        </form>
      </Part>
      <Part name="Colour, words, files">
        <div className="gallery-grid">
          <ColourField label="Colour of the walls" value={ink} onColour={setInk} own={[{ name: 'Indigo', value: '#1d3a8a' }, { name: 'Madder', value: '#a3312b' }, { name: 'Turmeric', value: '#d99a1c' }, { name: 'Unbleached cotton', value: '#efe6d2' }]} />
          <TagsField label="Words to find it by" value={tags} onTags={setTags} known={['ajrakh', 'bagru', 'dabu', 'indigo', 'madder', 'natural dye', 'resist print', 'sanganer', 'கைவினை']} />
          <Slider label="Brightness of the lamps" value={lamp} onValue={setLamp} say={(v) => v + ' %'} />
          <TagsField label="Kept words" value={['museum', 'craft']} onTags={nothing} readOnly />
        </div>
        <div className="gallery-two">
          <FileDrop label="Drop pictures here" hint="JPEG, PNG or WebP, up to 20 MB each" accept="image/*" many onFiles={(l) => setFiles(l.map((x) => x.name))}>
            {files.length ? <div className="small">{files.join(', ')}</div> : null}
            <Progress label="mihrab-arches.jpg" part={0.62} />
          </FileDrop>
          <Compare label="The nave" says={['Now', 'After']} before={<Cloth from="#8a3b2e" to="#d9b48a" />} after={<Cloth from="#1d3a8a" to="#c9d6ee" />} />
        </div>
        <RadioField cards label="Begin with" value={start} onPick={setStart} choices={[
          { value: 'empty', label: 'An empty museum', more: 'Rooms, and nothing in them.', mark: <Icon name="museum" /> },
          { value: 'clay', label: 'A copy of Clay Traditions', more: 'Its rooms and settings, without its works.', mark: <Icon name="copy" /> },
          { value: 'old', label: 'A copy kept earlier', more: 'None has been kept yet.', mark: <Icon name="clock" />, off: true },
        ]} />
        <Progress label="Reading the museum" />
      </Part>
      <Part name="Choices">
        <div className="gallery-grid">
          <div>
            <Tick label="Shown to visitors" checked={on} onFlip={setOn} note="Takes effect when it is published." />
            <Tick label="In the guided tour" checked={!on} onFlip={(v) => setOn(!v)} />
            <Tick label="Some of the works" checked={false} some onFlip={nothing} />
            <Tick label="Cannot be changed" checked disabled onFlip={nothing} />
            <Tick label="Not here" checked={false} disabled onFlip={nothing} />
          </div>
          <div role="radiogroup" aria-label="Which to keep">
            {['Yours', 'Theirs'].map((x) => <label key={x} className="tick"><input type="radio" name="g-keep" defaultChecked={x === 'Yours'} />{x}</label>)}
            <label className="tick"><input type="radio" name="g-keep" disabled />Neither</label>
          </div>
          <div>
            <Tick swing label="Sound in the rooms" checked={sound} onFlip={setSound} note="Holds at once." />
            <Tick swing label="Night look" checked={!sound} onFlip={(v) => setSound(!v)} />
            <Tick swing label="Not in this museum" checked={false} disabled onFlip={nothing} />
          </div>
        </div>
        <div className="line">
          <Segments label="View" options={[{ value: 'pictures', label: 'Pictures' }, { value: 'table', label: 'Table' }, { value: 'plan', label: 'Plan' }, { value: 'none', label: 'Film', off: true }]} value={view} onPick={setView} />
        </div>
        <Tabs label="Parts" panelId="g-panel" value={tab} onPick={setTab} tabs={[{ value: 'label', label: 'Label' }, { value: 'place', label: 'Place' }, { value: 'light', label: 'Light', count: 3 }, { value: 'words', label: 'Words' }]} />
        <div id="g-panel" role="tabpanel" aria-labelledby={'g-panel-' + tab} className="mute">The part called {tab}.</div>
      </Part>
      <Part name="Table">
        <div className="line">
          <Pill label="Room" options={ROOMS} value={fr} onPick={setFr} empty="Every room" />
          <Pill label="Maker" options={MAKERS.map((x) => ({ value: x, label: x }))} value={fm} onPick={setFm} />
          <Button small className="right" onClick={() => setMany(many === 6 ? 10_000 : 6)}>{many === 6 ? 'Ten thousand lines' : 'Six lines'}</Button>
        </div>
        <Table label="Works" rows={rows} id={(r) => r.id} title={(r) => r.title} chosen={chosen} onChosen={setChosen} order={order} onOrder={setOrder} minWidth={720} onOpen={(r) => setOpen(r.id)} open={open} acts={acts}
          columns={[
            { key: 'title', head: 'Title', sorts: true, cell: (r) => <span className="bold">{r.title}</span> },
            ...(cols.has('Room') ? [{ key: 'room', head: 'Room', sorts: true, cell: (r: Work) => r.room }] : []),
            ...(cols.has('Maker') ? [{ key: 'maker', head: 'Maker', cell: (r: Work) => r.maker }] : []),
            ...(cols.has('Year') ? [{ key: 'year', head: 'Year', number: true, sorts: true, cell: (r: Work) => r.year }] : []),
          ]} />
        {open && rows[at] ? (
          <SidePanel title={rows[at].title} onClose={() => setOpen(null)} onStep={(by) => rows[at + by] && setOpen(rows[at + by].id)} acts={<IconButton icon="expand" label="Open the whole editor" small side="bottom" />} foot={<Button main>Save</Button>}>
            <TextField label="Title" defaultValue={rows[at].title} key={open} />
            <SelectField label="Room" options={ROOMS} value={rows[at].room} onPick={nothing} />
          </SidePanel>
        ) : null}
      </Part>
      <Part name="A sheet">
        <div className="line">
          <span className="mute small grow">Type into a cell, choose several with Shift, copy from a spreadsheet and paste here.</span>
          <Columns all={[{ key: 'title', label: 'Title', always: true }, { key: 'room', label: 'Room' }, { key: 'maker', label: 'Maker' }, { key: 'year', label: 'Year' }]} shown={shown} onShown={setShown} usual={['title', 'room', 'maker', 'year']} />
        </div>
        <Table label="Works as a sheet" tight oneLine rows={sheet} id={(r) => r.id} title={(r) => r.title} minWidth={640} widths={widths} onWidths={setWidths}
          onCells={(all) => {
            setSheet((s) => s.map((r) => { const mine = all.filter((x) => x.row.id === r.id); return mine.length ? mine.reduce((a, x) => ({ ...a, [x.column]: x.column === 'year' ? Number(x.text) || a.year : x.text }), r) : r }))
            say(all.length === 1 ? 'One cell changed.' : `${all.length} cells changed.`)
          }}
          onLeftOut={(l) => say({ text: `${l.length} not taken: ${l[0].why}`, bad: true })}
          columns={shown.map((k) => ({
            title: { key: 'title', head: 'Title', cell: (r: Work) => <span className="bold">{r.title}</span>, text: (r: Work) => r.title },
            room: { key: 'room', head: 'Room', cell: (r: Work) => r.room, text: (r: Work) => r.room, choices: ROOMS.map((x) => x.label) },
            maker: { key: 'maker', head: 'Maker', cell: (r: Work) => r.maker, text: (r: Work) => r.maker },
            year: { key: 'year', head: 'Year', number: true, cell: (r: Work) => r.year, text: (r: Work) => String(r.year), wrong: (_: Work, t: string) => (/^\d{4}$/.test(t) ? null : 'Four figures, for example 1890.') },
          })[k]!)} />
      </Part>
      <Part name="In a narrow place">
        <div className="gallery-box" role="region" aria-label="A box that scrolls" tabIndex={0}>
          <SelectField label="Room, in a box that scrolls" options={ROOMS} value={room} onPick={setRoom} />
          <div style={{ height: 260 }} />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Menu label="At the end of the box" icon="more" items={ACTS} /></div>
        </div>
      </Part>
      <Part name="Places, steps, plans">
        <div className="gallery-grid">
          <Tree label="Rooms" value={place} onPick={setPlace} begin={['ground', 'first']} branches={[
            { key: 'ground', label: 'Ground floor', in: [{ key: 'atrium', label: 'Grand Atrium', more: 12 }, { key: 'court', label: 'Craft Court', more: 8 }] },
            { key: 'first', label: 'First floor', in: [{ key: 'a', label: 'Gallery A', more: 24, in: [{ key: 'a1', label: 'North wall' }, { key: 'a2', label: 'South wall' }] }, { key: 'b', label: 'Gallery B', more: 19 }] },
            { key: 'garden', label: 'Garden' },
          ]} />
          <Steps label="What the agent does" steps={[
            { key: '1', label: 'Read the 41 labels', state: 'done', more: '12 seconds' },
            { key: '2', label: 'Wrote them in Tamil', state: 'done', more: '2 minutes' },
            { key: '3', label: 'Compares them with the dictionary', state: 'now' },
            { key: '4', label: 'Lays them before you', state: 'next' },
          ]} />
          <div className="stack">
            <MuseumSwitch value={museum} onPick={setMuseum} museums={[{ id: 'hand-block', name: 'Hand Block Printing', more: '3 changes wait' }, { id: 'clay', name: 'Clay Traditions' }, { id: 'stone', name: 'The Carved Mountain' }, { id: 'metal', name: 'The Great Bell' }]} />
            <RangeSlider label="Made between" min={1800} max={2000} value={years} onValue={setYears} marks={[{ at: 1800, label: '1800' }, { at: 1900, label: '1900' }, { at: 2000, label: '2000' }]} />
            <Sound src={TONE} label="The bell of the court" seconds={2} />
          </div>
          <Voices label="Voice of the guide" value={voice} onPick={setVoice} voices={[{ value: 'a', name: 'Asha', more: 'Warm and slow', sample: TONE }, { value: 'k', name: 'Kabir', more: 'Clear and lively', sample: TONE }]} onHear={nothing} />
        </div>
        <div className="gallery-two">
          <BeforeAfter before="A cloth printed by hand with wooden blocks, dyed with indigo." after="A cotton cloth printed by hand with carved wooden blocks, dyed with indigo and madder." />
          <Shape lines={3} />
        </div>
        <Planner label="Publications" begin="2026-12-15" onOpen={() => say('Opened.')} items={[
          { key: '1', day: '2026-12-08', time: '21:00', label: 'New lamps in the Nave' },
          { key: '2', day: '2026-12-17', time: '09:30', label: 'Labels in Tamil', ground: 'good' },
          ...['Winter show', 'Shop prices', 'Garden sounds', 'Two new makers'].map((l, i) => ({ key: 'x' + i, day: '2026-12-24', time: `1${i}:00`, label: l })),
          { key: '3', day: '2026-12-30', label: 'Rights of a picture end', ground: 'warn' as const },
        ]} />
        <Button onClick={() => setTray(true)}>Send three files</Button>
        {tray ? <Tray title="Files" onClose={() => setTray(false)} items={[{ key: '1', label: 'mihrab-arches.jpg', part: 1, done: true }, { key: '2', label: 'indigo-abstraction-from-the-workshop-in-the-morning.jpg', part: 0.4, onStop: () => setTray(false) }, { key: '3', label: 'bell.wav', wrong: 'The line broke.', onAgain: nothing }]} /> : null}
      </Part>
      <Part name="People and words that stay">
        <div className="gallery-grid">
          <Person name="Meera Joshi" address="meera@example.org" role="Owner" you />
          <Person name="ரவி குமார்" address="ravi@example.org" role="Translator" />
          <Person address="@example.org" role="Viewer" />
          <Person address="guest@example.net" role="Guest">Until 31 March 2027</Person>
        </div>
        <div className="gallery-grid">
          <Message title="Three changes wait">Nothing reaches visitors until you publish.</Message>
          <Message kind="good">Everything is published.</Message>
          <Message kind="warn" title="This work has no maker" acts={<Button small>Add one</Button>}>The label stays empty.</Message>
          <Message kind="bad">The picture could not be read. Try a smaller one.</Message>
        </div>
      </Part>
      <Part name="Dialogs and passing words">
        <div className="line">
          <Button onClick={() => setDialog('plain')}>Open a dialog</Button>
          <Button danger onClick={() => setDialog('sure')}>Delete a museum</Button>
          <Button onClick={() => say({ text: 'Mihrab Arches was moved to Gallery B.', undo: () => say('Moved back') })}>Say it, with undo</Button>
          <Button onClick={() => say({ text: 'There is no connection.', bad: true })}>Say what went wrong</Button>
        </div>
        {dialog === 'plain' ? (
          <Dialog title="Move to another room" onClose={() => setDialog(null)} foot={<><Button onClick={() => setDialog(null)}>Leave it</Button><Button main onClick={() => setDialog(null)}>Move</Button></>}>
            <p>The work keeps its label. Its place on the plan is chosen afterwards.</p>
            <SelectField label="To" options={ROOMS} value={room} onPick={setRoom} />
          </Dialog>
        ) : null}
        {dialog === 'sure' ? <Sure title="Delete this museum?" yes="Delete for good" danger onYes={() => new Promise((r) => setTimeout(r, 900))} onClose={() => setDialog(null)}><p>Its records, files and drafts are lost. This cannot be undone.</p></Sure> : null}
      </Part>
      <Part name="Icons">
        <ul className="gallery-icons">{ICONS.map((i) => <li key={i}><Icon name={i} /><span>{i}</span></li>)}</ul>
      </Part>
      <Part name="States">
        <Wait what="Reading the works" />
        <Empty title="No files yet"><p>Pictures, sounds and models you upload are kept here.</p></Empty>
      </Part>
    </div>
  )
}
/** A printed cloth, drawn here so that the page needs no picture from anywhere. */
const Cloth = ({ from, to }: { from: string; to: string }) => (
  <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="180" fill={to} />
    {Array.from({ length: 40 }, (_, i) => (
      <path key={i} transform={`translate(${(i % 8) * 40 + 20} ${Math.floor(i / 8) * 40 + 10})`} d="M0-15L5-5 15 0 5 5 0 15-5 5-15 0-5-5z" fill={from} />
    ))}
  </svg>
)
/** Two seconds of a small bell, made here. */
const TONE = (() => {
  const rate = 8000, n = rate * 2, head = 'RIFF\0\0\0\0WAVEfmt ', b = new Uint8Array(44 + n), v = new DataView(b.buffer)
  for (let i = 0; i < head.length; i++) b[i] = head.charCodeAt(i)
  v.setUint32(4, 36 + n, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true)
  for (let i = 0; i < 4; i++) b[36 + i] = 'data'.charCodeAt(i)
  v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) b[44 + i] = 128 + 60 * Math.exp(-i / 5000) * Math.sin((i / rate) * 2 * Math.PI * 620)
  let t = ''
  for (const x of b) t += String.fromCharCode(x)
  return 'data:audio/wav;base64,' + btoa(t)
})()
