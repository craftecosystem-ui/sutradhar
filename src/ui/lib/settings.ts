/** Settings: those the manifest names, under their headings; and those of the design that no museum reads yet, by name only. */
import type { ContentType, Manifest, Setting } from '../../shared/manifest'

export const WISHED: Record<string, string[]> = {
  'Light and hours': ['Opening hour', 'Where the sun stands', 'Season', 'Weather', 'Strength of the sun', 'Light in the rooms', 'Warmth of lamps', 'Flicker of flames', 'Mist', 'The eye gets used to the dark'],
  Walking: ['Walking speed', 'Running speed', 'Eye height', 'Swaying of the walk', 'Click the floor to walk', 'Ripple where you click', 'Jumping', 'Swimming', 'Speed of looking round', 'Helped out when stuck'],
  'Picture quality': ['Quality at the start', 'Full models at every quality', 'Reflections in water', 'Soft shadows', 'Sharpness of pictures on walls', 'Glow round lights', 'Rooms loaded ahead', 'Memory to use at most'],
  Sound: ['Music', 'Sound of the place', 'Footsteps', 'Echo of the rooms', 'Spoken guide', 'Voice', 'Silent until the first click'],
  Works: ['Look closely', 'Turn a work by hand', 'Visitor’s own lamp', 'Show real size', 'Label opens at', 'Next and previous work', 'Show works with unconfirmed facts', 'Share a work'],
  'Buttons and menus': ['Map', 'Hour of the day', 'Photograph', 'Films', 'Headset (VR)', 'Whole screen', 'Side panel', 'Hints for newcomers'],
  'Arriving and leaving': ['Film on arrival', 'Can be skipped', 'Begin in', 'Passport with stamps', 'Card to take home'],
  'Together with others': ['See other visitors', 'Live guided tours', 'People in one tour', 'Comments', 'Visitors’ own prints'],
  Shop: ['Shop open', 'Pay online', 'Currency', 'Show unconfirmed prices as “About”', 'Orders go to'],
  'For every visitor': ['Text-only guide', 'Captions on films', 'Calm motion when the computer asks for it', 'Smallest text size', 'Strong contrast', 'Everything works by keyboard', 'Read labels aloud'],
}
/** What a museum reads under another name than the design's. */
const SAME: Record<string, RegExp> = { 'Opening hour': /hour a visit begins|time.*(open|begin|start)|opening hour/i, Weather: /^weather/i, Music: /music/i, 'Sound of the place': /ambien|sound of the place/i, 'Flicker of flames': /flicker/i }

export interface Heading {
  name: string
  settings: Setting[]
  unread: string[]
}
export function headings(m: Manifest): Heading[] {
  const names = [...new Set([...m.settings.map((s) => s.heading), ...Object.keys(WISHED)])]
  return names.map((name) => ({ name, settings: m.settings.filter((s) => s.heading === name), unread: (WISHED[name] ?? []).filter((w) => !m.settings.some((s) => s.label.toLowerCase() === w.toLowerCase() || SAME[w]?.test(s.label))) }))
}
/** Which record holds a setting. One of an exhibition, with no id given, is of the exhibition on show. */
export const holder = (m: Manifest, s: Pick<Setting, 'type' | 'item'>, t: ContentType): string | undefined => (!t.many ? t.id : (s.item ?? (t.store.table === 'exhibitions' ? (m.exhibitions.find((e) => e.isDefault) ?? m.exhibitions[0])?.id : undefined)))
