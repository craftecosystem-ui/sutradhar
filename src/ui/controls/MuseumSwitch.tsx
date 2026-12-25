'use client'
/** From one museum to another, by its picture and name. */
import { Select, type SelectProps } from './Select'

export interface MuseumChoice { id: string; name: string; picture?: string | null; /** "12 changes wait". */ more?: string; group?: string }
export const MuseumPicture = ({ name, src }: { name: string; src?: string | null }) => (
  <span className="museumpic" aria-hidden="true" style={src ? { backgroundImage: `url("${src.replace(/["\\\n]/g, encodeURIComponent)}")` } : undefined}>{src ? null : [...name][0]}</span>
)
export function MuseumSwitch({ museums, value, onPick, ...rest }: { museums: readonly MuseumChoice[]; value: string; onPick: (id: string) => void } & Omit<SelectProps, 'options' | 'value' | 'onPick' | 'said'>) {
  return <Select {...rest} said="Museum" aria-label="Museum" className="museumswitch" value={value} onPick={onPick} options={museums.map((m) => ({ value: m.id, label: m.name, more: m.more, group: m.group, mark: <MuseumPicture name={m.name} src={m.picture} /> }))} />
}
