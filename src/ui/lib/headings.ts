/** Under which heading a line stands on "Everything", when one part of the museum is open. A line that names its owner in brackets stands under that owner; a sentence of the home page stands under the section of the page it is read in; a word of the museum stands with the others of the same thing. */
import type { Area } from '../../shared/control'
import type { ControlLine } from '../../shared/types'
import { AREA, named, word } from './lines'

/** Heading, then the second parts of the ids that stand under it (`front.visit.best` has "visit"). In the order in which they are shown: the page from its top to its foot. The sections are called as in the line "Sections, and their order", but for the first, which would stand beside "Exhibition", the record. */
const FRONT: readonly (readonly [string, string])[] = [
  ['Menu of the page', 'skip sections menu menuOpen menuClose nav brand top language'],
  ['Top of the page', 'hero heroAlt kicker sub enter tour watch guide textGuide scroll'],
  ['Facts under the picture', 'facts'],
  ['About the exhibition', 'about intro'],
  ['Exhibitions', 'expo'],
  ['Rooms', 'spaces space rooms'],
  ['What one can do', 'exp feature features'],
  ['Pictures of the cards', 'picture'],
  ['How to visit', 'visit step'],
  ['For everyone', 'access'],
  ['Presented by', 'iit'],
  ['The last picture', 'open close'],
  ['Foot of the page', 'foot copyright'],
]
/** The same for the words of the museum: in the order in which a visitor meets them. */
const WORDS: readonly (readonly [string, string])[] = [
  ['Name of the museum', 'site'],
  ['Entrance and loading', 'entry door gate land arrival partners'],
  ['Choice of language', 'lang language'],
  ['Buttons and menus', 'hud bar page sheet missing'],
  ['Settings', 'more quality torch'],
  ['What to do here', 'do'],
  ['Moving about', 'hint prompt keys way stairs jump swim aloft'],
  ['Help', 'help tip'],
  ['Map', 'map plan'],
  ['Rooms', 'zone room rooms hall floor half shut again'],
  ['Exhibitions', 'expo'],
  ['Light and weather', 'time hour atmos sky sun place city lamp'],
  ['Sounds and captions', 'caption heard sound voice'],
  ['Guided tour and walks', 'tour walk shared'],
  ['Films', 'film'],
  ['Works', 'work works info kind links link credit exhibit near'],
  ['A close look', 'inspect look closer'],
  ['Labels and boards', 'label panel wall board sign image strata ours'],
  ['Makers', 'maker'],
  ['Photographs', 'photo frame'],
  ['Headset and phone', 'vr ar'],
  ['Experiences', 'xp spectacle'],
  ['Potter’s wheel', 'studio'],
  ['Print it yourself', 'print'],
  ['Bells and cymbals', 'gong bell cymbals note'],
  ['Trails and passport', 'trail mark pass todo'],
  ['Stations and games', 'station game making'],
  ['Carving', 'carve figure'],
  ['Details to find', 'hunt'],
  ['Flowers of inlaid stone', 'inlay parchin'],
  ['Figures in pieces', 'mend'],
  ['Quarry, lathe, screens and gold', 'quarry lathe jali gold'],
  ['The globe of places', 'atlas'],
  ['Tools of the craft', 'tool'],
  ['Bazaar', 'market'],
  ['Basket and wishes', 'basket wish'],
  ['Letters to the workshop', 'form thanks'],
  ['Payment', 'pay'],
  ['Visitors’ accounts', 'auth account'],
  ['Notes and guest book', 'social comments book'],
  ['Sharing', 'share card'],
  ['Live gallery', 'live'],
  ['Curators’ tools', 'staff'],
  ['The museum as text', 'guide'],
  ['For screen readers', 'a11y canvas'],
  ['Numbers and dates', 'unit count date month ago'],
  ['When something goes wrong', 'said stopped nogl trouble update'],
  ['About, credits and privacy', 'about credits privacy'],
]
const byId = (l: typeof FRONT) => new Map(l.flatMap(([name, ids]) => ids.split(' ').map((id) => [id, name] as const)))
const TABLE: Readonly<Record<string, ReadonlyMap<string, string>>> = { front: byId(FRONT), words: byId(WORDS) }
/** Sentences that are read in another section than their id says. */
const ELSEWHERE: Readonly<Record<string, string>> = { 'front.step.inside': 'The last picture', 'front.close.partners': 'Presented by' }
/** What holds for the part as a whole. Where nothing is said here it bears the name of the part. */
const WHOLE: Partial<Record<Area, string>> = { home: 'The page as a whole', works: 'Every work', languages: 'The languages', bazaar: 'The bazaar as a whole', walks: 'All walks and films' }
const FIRST: Partial<Record<Area, readonly string[]>> = {
  home: [WHOLE.home!, 'Exhibition', 'Introduction', 'Welcome', 'Opening hour', ...FRONT.map(([n]) => n)],
  languages: [WHOLE.languages!, ...WORDS.map(([n]) => n)],
}

export function headingOf(l: Pick<ControlLine, 'id' | 'name' | 'area'>): string {
  const [kind, part] = l.id.split('.'), table = TABLE[kind]
  if (table && part) return ELSEWHERE[l.id] ?? table.get(part) ?? word(part)
  const of = named(l)[1]
  return of ? word(of) : (WHOLE[l.area] ?? AREA[l.area])
}
/** Where a heading stands among the others of its part; one that is not in the lists comes after them, and the rest keep the order of the ledger. */
export function placeOf(area: Area, heading: string): number { const l = FIRST[area] ?? [], i = l.indexOf(heading); return i < 0 ? l.length : i }
