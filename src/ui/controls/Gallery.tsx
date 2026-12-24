'use client'
/** Every control in every state, on one page: for the eye, and for the tests that press all of it. Never on a live site. */
import { useState, type ReactNode } from 'react'
import { Combobox } from './Combobox'
import { LongField, Segments, SelectField, TextField, Tick } from './Field'
import { Icon, ICONS } from './icons'
import { Menu } from './Menu'
import { NumberField } from './NumberField'
import { Empty, Wait } from './State'
import { Tabs } from './Tabs'

const TECHNIQUES = ['Ajrakh', 'Bagru', 'Balotra', 'Dabu', 'Kalamkari', 'Sanganeri'].map((x) => ({ value: x.toLowerCase(), label: x }))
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
  return (
    <div className="gallery">
      <Part name="Buttons">
        <div className="line">
          <button type="button" className="btn main">Publish</button>
          <button type="button" className="btn">Check</button>
          <button type="button" className="btn"><Icon name="plus" size={18} /><span>New artwork</span></button>
          <button type="button" className="btn quiet">Later</button>
          <button type="button" className="btn danger">Take away</button>
          <button type="button" className="btn main danger">Delete for good</button>
          <button type="button" className="btn small">Small</button>
          <button type="button" className="btn main" data-busy aria-disabled="true"><span>Publish</span><i className="turn" /></button>
          <button type="button" className="btn" disabled>Undo all</button>
          <button type="button" className="btn main" disabled>Publish</button>
        </div>
        <div className="line">
          {(['search', 'filter', 'undo', 'bin', 'more'] as const).map((i) => (
            <button key={i} type="button" className={'ib' + (i === 'bin' ? ' danger' : '')} aria-label={i}><Icon name={i} /></button>
          ))}
          <button type="button" className="ib" aria-label="table" aria-pressed="true"><Icon name="table" /></button>
          <button type="button" className="ib" aria-label="locked" disabled><Icon name="lock" /></button>
          <Menu label="More" items={[{ label: 'Copy', onPick: () => undefined }, { label: 'Move to a room', onPick: () => undefined }, { label: 'Publish', not: 'Nothing has changed', onPick: () => undefined }, { label: 'Take away', danger: true, onPick: () => undefined }]} />
        </div>
      </Part>
      <Part name="Fields">
        <div className="gallery-grid">
          <TextField label="Title" must value={w} onText={setW} />
          <TextField label="Maker" placeholder="Name of the maker" note="Shown on the label beside the work." />
          <TextField label="Year" value="18 hundred" wrong="Write the year in figures, for example 1890." onText={() => undefined} />
          <TextField label="Address" value="hand-block/ajrakh" readOnly />
          <TextField label="Region" value="Kutch, Gujarat" disabled />
          <SelectField label="Tradition" options={TECHNIQUES} value={kind} onPick={setKind} />
          <Combobox label="Find a tradition" options={TECHNIQUES} value={maker} onPick={setMaker} none="None" />
          <SelectField label="Room" options={TECHNIQUES} value="" empty="Not chosen" disabled onPick={() => undefined} />
          <NumberField label="Light" unit="%" min={0} max={100} value={n} onValue={setN} />
          <LongField label="Description" value="Resist-printed cotton, dyed with indigo and madder." onText={() => undefined} />
        </div>
      </Part>
      <Part name="Choices">
        <div className="gallery-grid">
          <div>
            <Tick label="Shown to visitors" checked={on} onFlip={setOn} note="Takes effect when it is published." />
            <Tick label="In the guided tour" checked={!on} onFlip={(v) => setOn(!v)} />
            <Tick label="Cannot be changed" checked disabled onFlip={() => undefined} />
            <Tick label="Not here" checked={false} disabled onFlip={() => undefined} />
          </div>
          <div role="radiogroup" aria-label="Which to keep">
            {['Yours', 'Theirs'].map((x) => <label key={x} className="tick"><input type="radio" name="g-keep" defaultChecked={x === 'Yours'} />{x}</label>)}
            <label className="tick"><input type="radio" name="g-keep" disabled />Neither</label>
          </div>
          <div>
            <label className="tick"><input type="checkbox" role="switch" defaultChecked />Sound in the rooms</label>
            <label className="tick"><input type="checkbox" role="switch" />Night look</label>
            <label className="tick"><input type="checkbox" role="switch" disabled />Not in this museum</label>
          </div>
        </div>
        <div className="line">
          <Segments label="View" options={[{ value: 'pictures', label: 'Pictures' }, { value: 'table', label: 'Table' }, { value: 'plan', label: 'Plan' }, { value: 'none', label: 'Film', off: true }]} value={view} onPick={setView} />
        </div>
        <Tabs label="Parts" panelId="g-panel" value={tab} onPick={setTab} tabs={[{ value: 'label', label: 'Label' }, { value: 'place', label: 'Place' }, { value: 'light', label: 'Light', count: 3 }, { value: 'words', label: 'Words' }]} />
        <div id="g-panel" role="tabpanel" aria-labelledby={'g-panel-' + tab} className="mute">The part called {tab}.</div>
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
