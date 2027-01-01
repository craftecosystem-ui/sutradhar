/**
 * What somebody could want to change in a museum, in the order of the owner's list. Written by a person; everything that can be
 * read (the fields of records, the settings a museum declares, limits, values, lines) is read by ../ledger.mjs and not repeated here.
 *
 *   thing(id, name, { words, wants, met, near, none, form, people })
 *     met    lines made from the museum itself that already are this thing: then they carry `words` and `wants`, and no other line is made
 *     near   where it stands in the code, for each museum that has it: `p` the pavilions (clay and hand block), `m` the mountain and the
 *            bell (stone and metal), or one by its name. "file#CONST.key" gives the line and the value, "file~words" the line.
 *            In `m`, "$/" is src/stone/ or src/metal/. A museum with no entry does not have the thing.
 *     fixed  what is so now, in words, for a thing with `none`; without it, "as built"
 *     none   why it cannot be set from here, for all or { museum: reason }. Without it, and without `met`, the line is open: a gap.
 * A setting that a museum declares (its sutradhar/settings.ts) with the id of a thing is that thing, and needs no `met`.
 */
const M = 'museum', X = 'exhibition', R = 'room', W = 'work', L = 'lang', H = 'hour', Q = 'quality'
/** Fields of records that the museum reads and nobody may type. */
export const FIXED = {
  'objects.props.layoutEpoch': 'The museum writes it itself, to know a record that was placed in an older building.',
  'film.stops.id': 'The museum gives it, once for all: the translations of the line are kept under it.',
  'sculptures.dims': 'It is measured from the file of the model. Its size in the room is set with its scale.',
}
/** Clay and hand block are built alike. */
const GALLERY = [
  [/^exhibitions\./, [X], 'Each exhibition has its own already.'],
  [/^makers\.(portrait|contact|website|shopUrl|commissionUrl|verified|placeholder|sort)$/, [L], 'It is not words: the same for every language.'],
  [/^rooms\.closed$/, [R], 'It is itself a list of rooms.'],
  [/^walks\.(children|short|scholars)$/, [L], 'The stops are places, not words. The name of the walk is under Words, with its own languages.'],
  [/^home\.(newsFrom|newsUntil|newsLink)$/, [L], 'The day and the link are the same for every language. The words of the notice have their own languages.'],
  [/^home\.(cards|features)$/, [L], 'It says which cards there are and in what order. Their words have their own languages.'],
  [/^look\.(headings|letters)$/, [L], 'It chooses the Latin letters. Every other script has letters of its own.'],
  [/^search\.(title|description|picture)$/, [R, W], 'A room or a work has no page of its own that a search engine could list: a link to it opens the museum, with the museum’s own card.'],
]
/**
 * Settings that change nothing while the museum does not offer the thing: the line, the museum's own constant that says so, and what the
 * curators read at the line. The setting stays, and what is set is kept; once the constant is true the words go by themselves.
 */
export const RESTS = [
  ['quality.traced', { clay: 'src/museum/effects/rayTraceStore.ts#OFFERED', 'hand-block': 'src/museum/effects/rayTraceStore.ts#RAY_TRACE_OFFERED' }, 'The museum does not offer these pictures now, so this changes nothing for visitors. What is set here is kept for when they come back.'],
]
/** Wishes that are settled: which lines of a museum, which reach they do not need, and what does it instead. The curators read it at the line. */
export const INSTEAD = {
  clay: GALLERY,
  'hand-block': GALLERY,
  stone: [
    [/^sculptures\.title$/, [L], 'For one language: “Its title in one language”, at the work.'],
    [/^sculptures\.text$/, [L], 'For one language: “Its text in one language”, at the work.'],
    [/^sculptures\.light$/, [H], 'For one hour: “Strength of the lamps on the works”, for this work and that hour.'],
    [/^sculptures\.warmth$/, [H], 'For one hour: “Warmth of the lamps on the works”, for this work and that hour.'],
    [/^film\.stops\.say$/, [L], 'For one language: “The lines of the film in one language”, by the lasting name of the line.'],
    [/^introduction\./, [L], 'This is the English. For another language: the words of the home page, each with its own languages.'],
    [/^opening\.hour$/, [L], 'It is an hour of the day, not words: the same for every language.'],
    [/^exhibitions\./, [X], 'Each exhibition has its own already.'],
    [/^makers\.(portrait|contact|website|shopUrl|commissionUrl|verified|placeholder|sort)$/, [L], 'It is not words: the same for every language.'],
    [/^rooms\.closed$/, [R], 'It is itself a list of rooms.'],
    [/^rooms\.water$/, [R], 'All water is drawn by one program. A program of its own for each room would have to be made while visitors walk, and could hold the picture.'],
    [/^sky\.sunset$/, [H], 'Only the evening sun has this colour, so there is no other hour to set it for.'],
    [/^sky\.night$/, [R], 'There is one sky over all rooms. For one room: “Brightness of the room”, for that room and the night.'],
    [/^quality\.finest$/, [Q], 'It is itself about one level of quality.'],
    [/^walks\.(first|second|third)$/, [L], 'The stops are places, not words. The name of the walk has its own languages.'],
    [/^map\.india$/, [L], 'It shows the names or hides them. The names themselves are words with their own languages.'],
    [/^listings\.title$/, [L], 'For one language: “The title of a thing in one language”, at the thing.'],
    [/^listings\.description$/, [L], 'For one language: “The text of a thing in one language”, at the thing.'],
    [/^listings\.material$/, [L], 'For one language: “The material of a thing in one language”, at the thing.'],
    [/^listings\.size$/, [L], 'For one language: “The size of a thing in one language”, at the thing.'],
    [/^listings\.leadTime$/, [L], 'For one language: “How long a thing takes, in one language”, at the thing.'],
    [/^makers\.name$/, [L], 'For one script: “The name of a maker in one script”, at the maker.'],
    [/^makers\.cluster$/, [L], 'For one language: “Where a maker works, in one language”, at the maker.'],
    [/^makers\.craft$/, [L], 'For one language: “The craft of a maker in one language”, at the maker.'],
    [/^makers\.bio$/, [L], 'For one language: “The story of a maker in one language”, at the maker.'],
    [/^look\.(headings|letters)$/, [L], 'This choice is for English. Every other language has letters that were chosen for its script and hold all its signs; the typefaces offered here have only Latin ones.'],
    [/^walks\.makingFilms$/, [W], 'Each demonstration already has a length of its own that fits its steps, and a visitor can move through it by hand. This speed is for all of them together.'],
    [/^(listings|bazaar)\.(category|categories)$/, [L], 'It says which kinds there are. Their names are words with their own languages.'],
    [/^search\.(title|description|picture)$/, [R, W], 'A room or a work has no page of its own that a search engine could list: a link to it opens the museum, with the museum’s own card.'],
  ],
  metal: [
    [/^opening\.hour$/, [L], 'It is an hour of the day, not words: the same for every language.'],
    [/^exhibitions\./, [X], 'Each exhibition has its own already.'],
    [/^makers\.(portrait|contact|website|shopUrl|commissionUrl|verified|placeholder|sort)$/, [L], 'It is not words: the same for every language.'],
    [/^rooms\.closed$/, [R], 'It is itself a list of rooms.'],
    [/^quality\.finest$/, [Q], 'It is itself about one level of quality.'],
    [/^walks\.(first|second|third)$/, [L], 'The stops are places, not words. The name of the walk has its own languages.'],
    [/^look\.(headings|letters)$/, [L], 'This choice is for English. Every other language has letters that were chosen for its script and hold all its signs; the typefaces offered here have only Latin ones.'],
    [/^(listings|bazaar)\.(category|categories)$/, [L], 'It says which kinds there are. Their names are words with their own languages.'],
    [/^introduction\./, [L], 'This is the English. For another language: the words of the home page and of the page to read, each with its own languages.'],
    [/^search\.(title|description|picture)$/, [R, W], 'A room or a work has no page of its own that a search engine could list: a link to it opens the museum.'],
    [/^(sculptures|listings|makers|film)\.(?!(category|portrait|contact|website|shopUrl|commissionUrl|verified|placeholder|sort)$)/, [L], 'This is the English. The other languages are files of the museum itself in this release: a changed text is shown in English there until its translation comes with an update.'],
    [/^bazaar\.delivery$/, [L], 'One sentence for all: once it is changed, a visitor reads it as it is written there in every language.'],
  ],
}
const areas = {}
let area = ''
const thing = (id, name, o = {}) => areas[area].push({ id: `${area}.${id}`, area, name, ...o })
const under = (a, f) => { area = a; areas[a] = []; f() }
const BAKE = 'It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop.'
/** `re`, or the setting with one of these ids. */
const or = (re, ...ids) => new RegExp([re?.source, ...ids.map((x) => `^${x.replaceAll('.', '\\.')}$`)].filter(Boolean).join('|'))
const num = (min, max, step, unit) => ({ control: 'slider', min, max, step, ...(unit ? { unit } : {}) })
const TIMES = num(0, 2, 0.05), YES = { control: 'switch' }, TEXT = { control: 'text' }, LONG = { control: 'longtext' }

under('works', () => {
  const art = 'src/museum/config/artworks.ts', st = '$/content/types.ts'
  const own = /^(artworks|exhibits|infographics|videos|objects|sculptures)\./
  const f = (re) => new RegExp(own.source + `(${re})$`)
  const each = { near: { p: `${art}~interface ArtworkConfig`, m: `${st}~interface` } }
  thing('title', 'Title of a work', { ...each, met: f('title'), wants: [L] })
  thing('text', 'Text of a work', { ...each, met: f('description|text|body|summary|label'), words: ['label', 'caption', 'description'], wants: [L] })
  thing('spoken', 'Recording of the text, read aloud', { ...each, met: f('narrationAudio.*|audio|voice'), form: { control: 'file', accept: 'audio' }, words: ['voice', 'audio guide', 'spoken text'], wants: [W, L] })
  thing('picture', 'Picture of a work', { ...each, met: f('image|deepZoom|highRes|poster|picture|photo'), none: { stone: 'Works here are figures in the round. Each shows its own model, and its small pictures are made from it.', metal: 'Works here are vessels, bells and figures in the round. Each shows its own model, and its small pictures are made from it.' } })
  thing('model', 'Model file', { ...each, met: f('model.*|glb|file|url'), words: ['3D', 'scan', 'glb'] })
  thing('source', 'Where the model or picture comes from', { ...each, met: f('source.*|credit(\\.(author|source|title))?'), words: ['credit', 'author'] })
  thing('licence', 'Licence', { ...each, met: f('(credit\\.)?licen[sc]e.*'), words: ['rights', 'copyright'] })
  thing('place', 'Place in the room', { ...each, met: f('placement.*|position|stand|place'), words: ['move', 'position', 'where'] })
  thing('turn', 'Turn', { ...each, met: f('rotationDeg|turn|yaw.*|placement\\.yaw.*'), words: ['rotate', 'face'] })
  thing('height', 'Height at which it hangs or stands', { ...each, met: f('placement\\.center(Y|Height)|placement\\.height|lift|raise'), words: ['higher', 'lower'], none: { stone: 'It rests on a stand of the building, whose shadow is drawn beforehand. Another stand, under “Stands at”, gives another height.', metal: 'It rests on a stand of the building, whose shadow is drawn beforehand. Another stand, under “Stands at”, gives another height.' } })
  thing('size', 'Size', { ...each, met: f('width|height|size.*|scale|real|displayHeight|props\\.scale|dimensions.*'), words: ['bigger', 'smaller'] })
  thing('stand', 'What it stands on or hangs in', { ...each, met: f('frame.*|stand.*|plinth.*|base.*|display.*|mount'), words: ['plinth', 'frame', 'podium', 'table'], none: { stone: 'The stands are part of the building, and their shadows are drawn beforehand. Another one is chosen under “Stands at” of the work.', metal: 'The stands are part of the building, and their shadows are drawn beforehand. Another one is chosen under “Stands at” of the work.' } })
  thing('lamp', 'Its lamp: on or off', { near: { p: 'src/museum/lighting/SpotPool.tsx~penumbra', stone: '$/engine/alight.ts#DIM', metal: '$/engine/works.ts#REACH' }, met: or(f('spotlight|lamp|light\\.on'), 'light.lamps'), form: YES, words: ['spotlight'], wants: [W, H] })
  thing('lampStrength', 'Strength of its lamp', { near: { p: 'src/museum/lighting/SpotPool.tsx~intensity', stone: '$/engine/alight.ts#DIM', metal: '$/engine/works.ts#REACH' }, met: or(f('light|light\\.power|spotIntensity|lampPower'), 'light.lamps'), form: TIMES, words: ['brighter', 'darker', 'spotlight'], wants: [W, H] })
  thing('lampWarmth', 'Warmth of its lamp', { near: { p: 'src/museum/lighting/SpotPool.tsx~color', stone: '$/engine/lamps.ts#WARM', metal: '$/content/check.ts#RANGE' }, met: or(f('warmth|light\\.warmth|spotColor'), 'light.warmth'), form: num(1800, 9000, 100, 'K'), words: ['colour temperature', 'yellow', 'white'], wants: [W, H] })
  thing('lampAngle', 'Angle of its lamp', { near: { p: 'src/museum/lighting/SpotPool.tsx~angle', stone: '$/engine/alight.ts#DUSK', metal: '$/engine/works.ts#REACH' }, met: or(f('spotAngle|light\\.angle|beam'), 'light.width'), form: num(5, 60, 1, '°'), words: ['beam', 'cone'], wants: [W], none: { stone: 'An oil flame shines to all sides: there is no beam that could be wider or narrower. Its strength and warmth can be set.', metal: 'The shadows a work throws on itself are drawn beforehand for the direction its lamp has now. From another side the light would fall through the metal. Its strength and warmth can be set.' } })
  thing('labelSide', 'Side on which its label stands', { near: { 'hand-block': 'src/museum/exhibits/Artwork.tsx~function WallLabel', clay: 'src/museum/exhibits/WallGraphics.tsx#LABEL_RAIL', stone: '$/engine/panels.ts~export', metal: '$/ui/WorkLabel.tsx~export const WorkLabel' }, met: f('label(Side|\\.side|Offset)'), form: { control: 'choice', options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }, { value: 'none', label: 'No label' }] }, wants: [W], none: { stone: 'No label stands in the room. The name comes up on the visitor’s own screen, always at the same place.', metal: 'No label stands in the room. The name comes up on the screen when one stands at the work, where nothing covers it.' } })
  thing('labelSize', 'Size of its label', { near: { 'hand-block': 'src/museum/exhibits/Artwork.tsx~function WallLabel', clay: 'src/museum/exhibits/WallGraphics.tsx#LABEL_RAIL.width', stone: '$/engine/panels.ts~export', metal: '$/ui/WorkLabel.tsx~export const WorkLabel' }, met: f('label(Size|\\.size)'), form: num(0.7, 1.6, 0.05), wants: [W, R], none: { stone: 'No label stands in the room. The name comes up on the visitor’s own screen, and its letters follow “Larger letters from the start”.', metal: 'No label stands in the room; the name comes up on the screen. Larger letters are set for the whole museum under Visitors.' } })
  thing('press', 'What a press on it does', { ...each, met: f('interaction|interactive|onPress|inspect.*|action'), form: { control: 'choice', options: [{ value: 'panel', label: 'Opens its text' }, { value: 'closer', label: 'Opens it to turn and come closer' }, { value: 'none', label: 'Nothing' }] }, words: ['click', 'tap', 'open'], wants: [W] })
  thing('walks', 'In which walks it is', { ...each, met: or(/^(tour|walk)\.stops\.(target|work|shows|focus).*/, 'walks.first', 'walks.second', 'walks.third'), words: ['tour', 'stop'], none: { clay: 'It follows from the walks: a work is in each that has a stop about it.', 'hand-block': 'It follows from the walks: a work is in each that has a stop about it.' } })
  thing('shown', 'Shown or hidden', { ...each, met: f('hidden|shown|visible|published|status'), form: YES, words: ['hide', 'show', 'remove'], wants: [W] })
  thing('dates', 'Shown from and until', { ...each, met: or(f('from|until|visibleFrom|visibleUntil'), 'works.from', 'works.until'), form: { control: 'date' }, words: ['loan', 'temporary', 'schedule'], wants: [W] })
  thing('order', 'Order in lists', { ...each, met: f('sort|order'), form: { control: 'number', step: 1 }, wants: [W] })
  thing('related', 'Works that belong with it', { ...each, met: f('related.*|with'), form: { control: 'list' }, words: ['see also', 'similar'], wants: [W] })
  thing('sale', 'For sale or not', { ...each, met: f('forSale|listing|shop.*|product.*|buy.*'), form: YES, words: ['price', 'buy', 'shop'], wants: [W] })
  thing('finish', 'How stone and metal look: polish, roughness, colour', { near: { clay: 'src/museum/materials/sourcedFinish.ts#FINISHES', stone: '$/content/check.ts#RANGE.polish', metal: '$/content/check.ts#RANGE' }, met: f('polish|grey|tint|colou?r|finish'), words: ['shiny', 'matt'], wants: [W] })
  thing('frameKinds', 'The kinds of frame', { near: { p: 'src/museum/config/frames.ts#FRAME_STYLES' }, wants: [M], met: or(null, 'works.frameWidth', 'works.matWidth', 'works.frameColour') })
  thing('hoods', 'Glass over a work', { near: { clay: 'src/museum/config/layout.ts#PODIUM_HOODS' }, form: YES, words: ['glass', 'case', 'vitrine'], wants: [W], met: or(null, 'works.hood') })
  thing('ahead', 'How far ahead works are fetched', { near: { stone: '$/engine/ahead.ts#SIGHT', metal: '$/engine/works.ts#SIGHT' }, none: 'The engine finds it by itself from the speed of the line, so that nothing unfinished is seen.' })
})

under('rooms', () => {
  const lay = { p: 'src/museum/config/layout.ts~ZONES', m: '$/world/plan.ts~ZONES' }
  thing('name', 'Name of a room', { near: { p: 'src/museum/config/layout.ts~name:', stone: '$/world/plan.ts#ZONES', metal: '$/world/base.ts#NAMES' }, form: TEXT, wants: [R, L] })
  thing('line', 'The line under its name', { near: { stone: '$/world/plan.ts#ZONES', metal: '$/world/plan.ts#LINES' }, form: TEXT, wants: [R, L] })
  thing('about', 'What is told about a room', { near: { stone: '$/i18n/core.ts#ABOUT', metal: '$/i18n/en.ts#ROOMS' }, form: LONG, words: ['description', 'words'], wants: [R, L] })
  thing('open', 'Open or closed', { near: lay, form: YES, words: ['shut', 'closed for work'], wants: [R], met: or(null, 'rooms.closed') })
  thing('light', 'Brightness of a room', { near: { clay: 'src/museum/config/lighting.ts#ZONE_LIGHT', 'hand-block': 'src/museum/config/lighting.ts~intensity', stone: '$/engine/engine.ts#EXPO', metal: '$/engine/engine.ts#EXPO' }, met: /^light\.brightness$/, form: TIMES, words: ['too dark', 'too bright', 'exposure'], wants: [R, H] })
  thing('exposure', 'Exposure of the picture', { near: { p: 'src/museum/config/lighting.ts~exposure', stone: '$/engine/engine.ts#EXPO', metal: '$/engine/engine.ts#EXPO' }, form: TIMES, wants: [R, H, Q], met: or(null, 'light.brightness') })
  thing('colour', 'Colour of the light in a room', { near: { clay: 'src/museum/config/lighting.ts#ZONE_LIGHT', 'hand-block': 'src/museum/config/lighting.ts~colorK', stone: '$/engine/engine.ts#WHITE', metal: '$/engine/plain.ts#HUE' }, form: num(1800, 9000, 100, 'K'), words: ['warm', 'cold', 'white balance'], wants: [R, H], met: or(null, 'light.warmth') })
  thing('haze', 'Haze', { near: { clay: 'src/museum/lighting/atmosphere/Motes.tsx#MAX', stone: '$/engine/shaders.ts~haze' }, met: /props\.(fog|haze|motes|shafts?).*$/, form: TIMES, words: ['fog', 'mist', 'dust'], wants: [R, H] })
  thing('lamps', 'Lamps of a room, by group', { near: { clay: 'src/museum/config/accents.ts#GALLERY_K', 'hand-block': 'src/museum/lighting/tracks.ts~export', stone: '$/engine/lamps.ts#LAMP', metal: '$/engine/beams.ts#FLAME_POWER' }, met: /^light\.lamps$/, form: TIMES, words: ['spotlights', 'bowls', 'chandelier'], wants: [R, H] })
  thing('lampsWarmth', 'Warmth of the lamps of a room', { near: { clay: 'src/museum/config/accents.ts#GALLERY_K', stone: '$/engine/lamps.ts#WARM', metal: '$/engine/beams.ts#FLAME', 'hand-block': 'src/museum/lighting/SpotPool.tsx~color' }, met: /^light\.warmth$/, form: num(1800, 6500, 100, 'K'), wants: [R] })
  thing('sounds', 'Loudness of a room’s own sounds', { near: { p: 'src/museum/media/soundscape.ts#FILE_LEVEL', stone: '$/sound/index.ts#SKY', metal: '$/sound/index.ts#HUM' }, met: /^(sound\.rooms|objects\.props\.ambience.*)$/, form: TIMES, words: ['ambience', 'quiet', 'loud'], wants: [R, H] })
  thing('music', 'Music in a room', { near: { clay: 'src/museum/config/spectacleObjects/craft.ts#ZONE_CHAPTER' }, met: /props\.music.*$/, words: ['drone'], wants: [R] })
  thing('echo', 'Echo of a room', { near: { clay: 'src/museum/config/spectacleObjects/craft.ts#ZONE_REVERB', 'hand-block': 'src/museum/media/soundscape.ts~REVERB', m: '$/sound/rooms.ts#ABSORB' }, met: /^sound\.echo$/, form: TIMES, words: ['reverberation', 'reverb'], wants: [R] })
  thing('arrive', 'Where one arrives, and looks', { near: { p: 'src/museum/config/layout.ts~spawn', stone: '$/world/plan.ts#ZONES', metal: '$/world/plan.ts#ARRIVE' }, form: { control: 'point' }, words: ['start', 'entry point'], wants: [R] })
  thing('doors', 'Doors open or closed', { near: lay, none: BAKE, words: ['door'] })
  thing('signs', 'Signs in a room', { near: { clay: 'src/museum/exhibits/WallGraphics.tsx#ARCH_SIGNS', 'hand-block': 'src/museum/amenities/signTextures.ts~cutIn', stone: '$/world/signs.ts#BOARD', metal: '$/ui/Signs.ts#SCALE' }, form: TEXT, words: ['board', 'way'], wants: [R, L], met: or(null, 'rooms.sign'), none: { clay: 'They carry the name of the room they lead to and follow it when it is changed.', 'hand-block': 'They carry the name of the room they lead to and follow it when it is changed.', metal: 'They carry the name of the room they lead to and follow it when it is changed.' } })
  thing('limits', 'Where one can walk', { near: { p: 'src/museum/navigation/collision.ts~export', m: '$/world/collide.ts#FLOOR' }, none: 'It follows from the walls and the works. A work that is moved moves its own limit.' })
  thing('slowest', 'Slowest computer a room is given to', { near: { p: 'src/museum/navigation/zoneCulling.tsx#MARGIN', stone: '$/engine/engine.ts#INDOOR', metal: '$/engine/house.ts#HOLD' }, form: { control: 'choice', options: ['low', 'medium', 'high', 'ultra'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) })) }, wants: [R], met: or(null, 'rooms.closed') })
  thing('order', 'Order of the rooms in lists', { near: { clay: 'app/guide/guideData.ts#ROOM_ORDER', 'hand-block': 'app/guide/guideData.ts~ROOM', stone: 'app/landing/cards.ts#ROOM_GROUPS', metal: '$/world/plan.ts#LINES' }, form: { control: 'list' }, wants: [M] })
  thing('building', 'Shape and size of the rooms', { near: { p: 'src/museum/config/museum.ts#MUSEUM', stone: '$/world/base.ts#COURT', metal: '$/world/plan.ts#GROUND_LEVEL' }, none: BAKE })
  thing('walls', 'Colour and matter of walls and floors', { near: { p: 'src/museum/materials/materials.ts~export', stone: '$/engine/shaders.ts#NOISE', metal: '$/engine/metal.ts#LOOK' }, none: BAKE, words: ['paint', 'plaster', 'floor'] })
  thing('benches', 'Benches', { near: { clay: 'src/museum/config/layout.ts#BENCHES', 'hand-block': 'src/museum/config/layout.ts~BENCH', stone: '$/world/north.ts#NORTH_BENCHES' }, none: BAKE, words: ['seat'] })
  thing('ornament', 'Painted and carved ornament', { near: { p: 'src/museum/config/decor.ts#DECOR', stone: '$/world/plan.ts#RELIEFS' }, none: BAKE })
  thing('decorLamps', 'Little oil lamps', { near: { clay: 'src/museum/config/diyas.ts#DIYA_SETS', stone: '$/world/plan.ts#WALK_BOWLS' }, met: /props\.(diya|festival|lamps).*$/, form: TIMES, words: ['diya', 'candles', 'Diwali'], wants: [R, H] })
  thing('water', 'Water: ripples and colour', { near: { clay: 'src/museum/materials/waterShader.ts#MAX_RIPPLES', stone: '$/engine/water.ts#BITS' }, form: TIMES, words: ['pool', 'waterfall', 'tank'], wants: [R] })
  thing('life', 'Birds, fish and moving things', { near: { stone: '$/engine/life.ts#PATCHES' }, form: YES, words: ['pigeons', 'birds'], wants: [M] })
  thing('figures', 'Figures of people outside', { near: { metal: '$/engine/folk.ts~Crowd' }, form: YES, words: ['people', 'crowd', 'persons', 'statues on the bridge'], wants: [M] })
})

under('sky', () => {
  thing('hour', 'Hour at the start', { near: { p: 'src/museum/ui/timeOfDay.ts~KEY', m: '$/ui/daylight.ts#state' }, met: /^(light\.hour|opening\..*|objects\.props\.defaultTime.*)$/, words: ['time of day', 'morning', 'night'], wants: [X] })
  thing('hourChoice', 'Visitors may choose the hour', { near: { p: 'src/museum/ui/timeOfDay.ts~TIME_OPTIONS', m: '$/ui/Menus.tsx#HOURS' }, met: /props\.allowScrub.*$/, form: YES, wants: [M], none: { metal: 'Every visitor may choose day, evening or night, always. The hour a visit begins in can be set.' } })
  thing('hours', 'Which hours there are', { near: { p: 'src/museum/ui/timeOfDay.ts#TIME_OPTIONS', m: '$/ui/Menus.tsx#HOURS' }, form: { control: 'list' }, wants: [M], none: { metal: 'Day, evening and night. The light of each is drawn beforehand, so another hour needs a new drawing by the workshop.' } })
  thing('place', 'The visitor’s own place, by permission', { near: { clay: 'src/museum/lighting/place.ts~export', m: '$/sky/place.ts#Z' }, met: or(null, 'sky.place'), form: YES, words: ['location', 'where I am', 'sunrise'], wants: [M], none: { metal: 'It is asked only when a visitor presses for it among the hours, and stays on their device. In this release it cannot be taken away from here.' } })
  thing('home', 'Place whose sun is shown when none is known', { near: { p: 'src/museum/config/lighting.ts~LIGHTING', clay: 'src/museum/lighting/place.ts~export', m: '$/ui/daylight.ts#state.place' }, form: { control: 'pairs' }, words: ['latitude', 'Kharagpur', 'Kolkata'], wants: [M], met: or(null, 'sky.lat', 'sky.lon'), none: { 'hand-block': 'Its sun stands at five fixed hours and does not follow the clock, so no place is asked for.', metal: 'It is told from the time zone of the visitor’s device. In this release no other can be set from here.' } })
  thing('season', 'Season of the sun', { near: { clay: 'src/museum/sutradhar/season.ts~DAYS' }, met: /^light\.season$/ })
  thing('sun', 'Strength of the sun', { near: { p: 'src/museum/config/lighting.ts~sun', stone: '$/sky/sun.ts#HOURS', metal: '$/sky/sun.ts~export' }, met: /^light\.sun$/, form: TIMES, words: ['sunlight'], wants: [H] })
  thing('sunset', 'Colours of morning and evening', { near: { clay: 'src/museum/lighting/atmosphere/dayCurve.ts#SUNSET', 'hand-block': 'src/museum/lighting/SkyAndSun.tsx~duskSunDir', stone: '$/sky/sun.ts#HOURS', metal: '$/engine/sky.ts#SKY' }, form: TIMES, words: ['dusk', 'dawn', 'golden hour'], wants: [H] })
  thing('dayLength', 'How fast the hour glides to another', { near: { clay: 'src/museum/lighting/NightLights.tsx#GLIDE_S', 'hand-block': 'src/museum/lighting/NightLights.tsx~EASE_PER_S' }, form: num(0, 6, 0.1, 's'), wants: [M] })
  thing('clouds', 'Clouds', { near: { p: 'src/museum/lighting/nightSky.ts#DECLS', stone: '$/engine/engine.ts~private cloud()', metal: '$/engine/sky.ts~skyCloud' }, met: /props\.(cloud|overcast).*$/, form: TIMES, wants: [H] })
  thing('stars', 'Stars', { near: { p: 'src/museum/lighting/nightSky.ts~star' }, form: TIMES, wants: [M] })
  thing('moon', 'Size of the moon', { near: { p: 'src/museum/lighting/nightSky.ts~moon', stone: '$/engine/moon.ts#MOON', metal: '$/engine/hours.ts#MOON_WIDE' }, form: num(0, 3, 0.1), words: ['bigger moon'], wants: [M], none: { metal: 'The light of the night is drawn for this moon. In this release it cannot be set from here.' } })
  thing('moonPhase', 'Phase of the moon', { near: { p: 'src/museum/lighting/nightSky.ts~moon', stone: '$/engine/moon.ts~export' }, form: { control: 'choice', options: [{ value: 'real', label: 'As it is tonight' }, { value: 'full', label: 'Always full' }] }, wants: [M] })
  thing('night', 'How dark the night is', { near: { clay: 'src/museum/config/lighting.ts~nightFloor', 'hand-block': 'src/museum/lighting/NightLights.tsx~night', stone: '$/engine/engine.ts#MOONLIT', metal: '$/engine/hours.ts#NIGHT' }, met: /^light\.night$/, form: TIMES, wants: [R], none: { metal: 'The light of the night is drawn beforehand. “Brightness of the room” holds for every hour.' } })
  thing('rain', 'Rain', { near: { clay: 'src/museum/lighting/weather/weatherState.ts#RAIN_IN_PER_S', stone: '$/engine/rain.ts~uRain', metal: '$/sky/sun.ts#SKIES' }, met: /props\.(weather(\.atmosphere)?|rain)$/, form: YES, words: ['turn off the rain', 'raining', 'weather', 'monsoon'], wants: [M], none: { metal: 'It rains only when a visitor asks for it, and stops when they choose a clear sky. It cannot be taken away from here in this release.' } })
  thing('rainStrength', 'Strength of the rain', { near: { clay: 'src/museum/lighting/weather/Monsoon.tsx~count', stone: '$/engine/rain.ts~uRain' }, form: TIMES, wants: [M] })
  thing('stormChance', 'Chance of a storm in a visit', { near: { clay: 'src/museum/lighting/weather/weatherState.ts~rain', stone: '$/sound/storm.ts#RAIN', metal: '$/sky/sun.ts#SKIES' }, met: /props\.monsoonChance$/, fixed: 'only when a visitor asks for it', none: { metal: 'A storm comes only when a visitor asks for it.', stone: 'A storm comes only when a visitor asks for it, in this release. One that nobody asked for could hold the picture for about a second on a slow computer. A clock for it may come in an update.' }, form: num(0, 100, 5, '%'), words: ['thunderstorm'], wants: [M] })
  thing('stormLength', 'Length of a storm', { near: { clay: 'src/museum/lighting/weather/weatherState.ts#RAIN_OUT_PER_S', stone: '$/sound/storm.ts#PACE' }, met: /props\.monsoonSec$/, fixed: 'until the visitor chooses another sky', none: { stone: 'The visitor who asked for the storm also ends it, in this release: it stays until they choose another sky. A length of its own may come in an update, together with a storm that comes by itself.' }, form: num(1, 20, 1, 'min'), wants: [M] })
  thing('lightning', 'Lightning: how bright and how often', { near: { clay: 'src/museum/lighting/weather/weatherState.ts#FLASH_GAP_SEC', stone: '$/sound/storm.ts#THROUGH' }, form: TIMES, words: ['flash'], wants: [M] })
  thing('wind', 'Wind', { near: { stone: '$/sound/index.ts#WIND', metal: '$/sound/index.ts#WIND' }, form: TIMES, wants: [H, R], met: or(null, 'sound.wind') })
  thing('festivals', 'Festivals and their dates', { near: { clay: 'src/museum/lighting/diyas/diyaState.ts#diyaNow' }, met: /props\.festival.*$/, form: { control: 'list' }, words: ['Diwali', 'lamps'], wants: [M] })
  thing('curves', 'How sun, sky and exposure go with the height of the sun', { near: { clay: 'src/museum/lighting/atmosphere/dayCurve.ts#EXPOSURE' }, none: 'The curves are measured to fit each other; brightness, night, sun and warmth set the look without breaking them.' })
})

under('walking', () => {
  const v = 'src/museum/config/museum.ts~visitor', b = '$/engine/visitor.ts'
  thing('speed', 'Speed of walking', { near: { p: v, stone: '$/world/body.ts~a.run ? 5.9', metal: '$/world/way.ts#WALK' }, met: /^walking\.speed$/, form: num(0.6, 4, 0.05, 'm/s'), wants: [M] })
  thing('run', 'Speed of running', { near: { p: v, stone: `${b}~run`, metal: '$/world/way.ts#RUN' }, met: /^walking\.run$/, form: num(1, 8, 0.1, 'm/s'), words: ['fast'], wants: [M] })
  thing('eyes', 'Height of the eye', { near: { p: v, stone: '$/world/plan.ts#EYE', metal: `${b}~EYE` }, met: /^walking\.eyes$/, form: num(1.1, 1.9, 0.01, 'm'), words: ['child', 'wheelchair', 'tall'], wants: [M] })
  thing('soft', 'Softness of starting, stopping and turning', { near: { clay: 'src/museum/navigation/VisitorController.tsx#LEAD_RATE', 'hand-block': 'src/museum/navigation/VisitorController.tsx~V.acceleration', m: `${b}#FOLLOW` }, form: TIMES, words: ['smooth', 'glide'], wants: [M] })
  thing('click', 'Click on the floor to walk', { near: { clay: 'src/museum/architecture/Floor.tsx~CLICK', 'hand-block': 'src/museum/navigation/WalkFloor.tsx~setting', m: '$/engine/walkto.ts#DEEP' }, met: /^walking\.click$/, form: YES, wants: [M] })
  thing('ripple', 'Ripple where one clicked', { near: { clay: 'src/museum/navigation/goalMark.ts~RIPPLE', 'hand-block': 'src/museum/navigation/WalkFloor.tsx~RIPPLE_S', m: '$/engine/walkto.ts#RIPPLE' }, met: /^walking\.ripple$/, form: YES, wants: [M] })
  thing('look', 'Speed of looking round', { near: { p: v, m: `${b}#LOOK` }, met: /^walking\.look$/, form: TIMES, words: ['mouse', 'sensitivity', 'drag'], wants: [M] })
  thing('turnKeys', 'Speed of turning with keys', { near: { p: 'src/museum/navigation/VisitorController.tsx#TURN_SPEED', m: `${b}#TURN` }, form: num(0.5, 3, 0.1), wants: [M] })
  thing('wide', 'Field of view', { near: { p: v, m: `${b}#WIDTH` }, met: /^walking\.wide$/, form: num(45, 90, 1, '°'), words: ['field of view', 'wide angle', 'lens', 'zoom'], wants: [M] })
  thing('distance', 'Distance kept from walls and works', { near: { p: 'src/museum/navigation/collision.ts~radius', m: '$/world/body.ts#WIDE' }, none: 'Narrow doors and ways are measured for this body: another width shuts some of them.' })
  thing('jump', 'Jumping', { near: { m: '$/world/body.ts#JUMP' }, form: YES, wants: [M] })
  thing('swim', 'Swimming and diving', { near: { stone: '$/world/body.ts#STRIDE' }, form: YES, wants: [R] })
  thing('film', 'The flight at the entrance', { near: { p: 'src/museum/navigation/ArrivalFlight.tsx#ARRIVAL_SECONDS', stone: '$/content/film.ts#FILM_STOPS', metal: '$/content/film.ts#FILM_STOPS' }, met: /^(visit\.film|objects\.props\.arrival.*|film\..*)$/, form: YES, words: ['opening film', 'arrival', 'intro'], wants: [X] })
  thing('filmLength', 'Length of the flight at the entrance', { near: { p: 'src/museum/navigation/ArrivalFlight.tsx#ARRIVAL_SECONDS' }, form: num(4, 30, 1, 's'), wants: [M] })
  thing('views', 'Places to look down from', { near: { clay: 'src/museum/navigation/perch.ts#PERCH_IDS', stone: '$/aloft/perch.ts#PERCHES' }, form: { control: 'list' }, words: ['balcony', 'lookout', 'from above'], wants: [M], met: or(null, 'walks.views') })
  thing('ride', 'Speed of the ride to a high place', { near: { clay: 'src/museum/navigation/perch.ts#RIDE_SPEED', stone: '$/aloft/lift.ts~touched' }, form: num(1, 10, 0.1, 'm/s'), wants: [M] })
  thing('gong', 'The gong that carries one up and down', { near: { metal: '$/world/gong.ts#FAST' }, form: num(1, 6, 0.1, 'm/s'), words: ['lift', 'elevator'], wants: [M] })
  thing('way', 'How the way to a place is found', { near: { p: 'src/museum/navigation/way.ts~export', m: '$/world/way.ts#G' }, none: 'A safety limit of the engine: finding the way must not hold the picture.' })
  thing('still', 'Less movement', { near: { p: 'src/museum/a11y/A11ySettings.tsx#ROWS', m: '$/ui/prefs.ts#prefs.still' }, met: /^ease\.calm$/, form: YES, words: ['reduced motion', 'dizzy', 'motion sickness'], wants: [M] })
  thing('touch', 'The stick on a telephone', { near: { p: 'src/museum/ui/TouchJoystick.tsx#DEADZONE', m: '$/engine/pad.ts#LOOK' }, form: YES, words: ['joystick', 'phone'], wants: [M] })
  thing('buzz', 'Trembling of the telephone', { near: { 'hand-block': 'src/museum/utils/buzz.ts~export', clay: 'src/museum/ui/TouchJoystick.tsx~export', m: '$/engine/buzz.ts#TREMOR' }, form: YES, words: ['vibration', 'haptic'], wants: [M] })
  thing('headsetTurn', 'Walking and turning in a headset', { near: { p: 'src/museum/xr/VRRig.tsx#ARC_SPEED', m: '$/xr/rig.ts~turn' }, form: { control: 'choice', options: [{ value: 'steps', label: 'In steps' }, { value: 'smooth', label: 'Smoothly' }] }, wants: [M] })
})

under('quality', () => {
  const q = { p: 'src/museum/config/quality.ts#QUALITY_PRESETS', m: '$/engine/engine.ts#TIERS' }
  thing('start', 'Quality at the start', { near: q, met: /^quality\.start$/, words: ['slow computer', 'low', 'high'], wants: [M] })
  thing('startPhone', 'Quality at the start on telephones', { near: { p: 'src/museum/config/quality.ts~coarse', stone: '$/engine/engine.ts#TIERS', metal: '$/engine/engine.ts#TIERS' }, form: { control: 'choice', options: ['auto', 'low', 'medium', 'high'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) })) }, wants: [M] })
  thing('finest', 'Ultra can be chosen', { near: q, met: /^quality\.finest$/, form: YES, wants: [M] })
  thing('shadows', 'Shadows of the sun', { near: q, met: /^quality\.shadows$/, form: YES, wants: [Q], none: { stone: 'The shadow is what shows the carving. Each level of quality already has the finest one its graphics memory holds.', metal: 'The shadows are drawn beforehand and cost nothing while one walks, so leaving them out would make the picture poorer and nothing faster.' } })
  thing('mirrors', 'Reflections', { near: q, met: /^quality\.mirrors$/, form: YES, words: ['mirror', 'water', 'floor'], wants: [Q], none: { metal: 'Metal is seen by what it reflects: without it every work would look like clay. What it reflects is drawn beforehand and is the same at each level.' } })
  thing('glow', 'Glow of bright things', { near: { p: 'src/museum/effects/PostFX.tsx~Bloom', stone: '$/engine/post.ts#H', metal: '$/engine/post.ts~export' }, met: /^quality\.glow$/, form: YES, words: ['bloom'], wants: [Q] })
  thing('sharp', 'Sharpness of the picture at each level', { near: q, form: num(0.5, 2, 0.05), words: ['resolution', 'pixels', 'blurry'], wants: [Q], met: or(null, 'quality.finest') })
  thing('levels', 'What else each level holds', { near: q, none: 'Shadow sheets, samples and the count of lamps are measured on slow computers; other numbers can empty the memory of a telephone.' })
  thing('grade', 'Tone and contrast of the whole picture', { near: { clay: 'src/museum/effects/ClayGrade.ts#SPLIT', 'hand-block': 'src/museum/effects/PostFX.tsx~export', stone: '$/engine/post.ts~export', metal: '$/engine/post.ts#FILM_AT' }, met: or(/props\.grade.*$/, 'quality.contrast', 'quality.colours'), form: TIMES, words: ['contrast', 'grading', 'saturation'], wants: [M] })
  thing('pause', 'Rest while nobody moves', { near: { stone: '$/engine/engine.ts#REST' }, none: 'A safety limit of the engine: it saves the battery and is not seen.' })
  thing('traced', 'The slow picture that is reckoned ray by ray', { near: { p: 'src/museum/effects/rayTraceStore.ts#KEY' }, form: YES, words: ['ray tracing', 'path tracing'], wants: [M] })
})

under('sound', () => {
  const g = (id, name, o) => thing(id, name, { form: TIMES, wants: [M, H], ...o })
  thing('on', 'Sound at the start', { near: { p: 'src/museum/state/store.ts~soundOn', m: '$/ui/prefs.ts#prefs.sound' }, met: /^sound\.on$/, form: YES, words: ['mute', 'silent'], wants: [M] })
  g('all', 'Loudness of everything', { near: { p: 'src/museum/media/audioEngine.ts#MASTER_FADE', stone: '$/sound/index.ts#USUAL', metal: '$/sound/index.ts~this.vol' }, words: ['volume'], wants: [M] })
  g('steps', 'Footsteps', { near: { p: 'src/museum/media/soundscape.ts~playStep', m: '$/sound/index.ts~step' }, met: /^sound\.steps$/, wants: [R] })
  g('water', 'Water', { near: { clay: 'src/museum/media/soundscape/craft.ts~drip', stone: '$/sound/recorded.ts#LEVEL.body' }, words: ['waterfall', 'fountain'] })
  g('wind', 'Wind', { near: { p: 'src/museum/media/soundscape/outdoor.ts~const bed = (level', stone: '$/sound/recorded.ts#LEVEL.wind', metal: '$/sound/index.ts#WIND' } })
  g('birds', 'Birds', { near: { p: 'src/museum/media/soundscape/outdoor.ts~bird', stone: '$/sound/captions.ts#CHIRP' } })
  g('crickets', 'Crickets at night', { near: { p: 'src/museum/media/soundscape/outdoor.ts~cricket', stone: '$/sound/crickets.ts#RATE', metal: '$/sound/crickets.ts#SHY' }, none: { metal: 'They sing at night in the open air only. They have no loudness of their own here and follow “Loudness of everything”.' } })
  g('rain', 'Rain', { near: { clay: 'src/museum/media/soundscape/craft.ts~rain', stone: '$/sound/storm.ts#RAIN', metal: '$/sound/storm.ts#RAIN' }, none: { metal: 'It has no loudness of its own here and follows “Loudness of everything”.' } })
  g('thunder', 'Thunder', { near: { stone: '$/sound/storm.ts#THROUGH', metal: '$/sound/storm.ts#STORM' }, none: { metal: 'It has no loudness of its own here and follows “Loudness of everything”.' } })
  g('work', 'Tools and fire of the workshop', { near: { clay: 'src/museum/media/soundscape/craft.ts#CAP', stone: '$/sound/synth.ts#WORK', metal: '$/sound/captions.ts#HEARD' }, words: ['chisel', 'kiln', 'hammer', 'wheel'], none: { metal: 'The hammers below and the sounds of the games have no loudness of their own here and follow “Loudness of everything”. Flames are among the sounds of a room, under “Loudness of a room’s own sounds”.' } })
  g('bells', 'Bells', { near: { clay: 'src/museum/media/soundscape/craft.ts#BELL_NEAR', metal: '$/sound/tuning.ts#SA' }, wants: [M, R] })
  g('music', 'Music', { near: { clay: 'src/museum/spectacle/music.ts#BASE_LEVEL' }, met: /props\.music.*$/, words: ['drone', 'tanpura'], wants: [R] })
  g('films', 'Films in the rooms', { near: { p: 'src/museum/media/videoAudio.ts~gain' }, met: /^videos\.(volume|audio.*|sound.*)$/, words: ['video'], wants: [W] })
  thing('guide', 'The spoken guide', { near: { p: 'src/museum/tour/engine.ts~narrationSupported', m: '$/ui/prefs.ts#prefs.voice' }, met: /^sound\.guide$/, form: YES, words: ['voice', 'narration'], wants: [M] })
  thing('echo', 'One’s own voice in the gong', { near: { metal: '$/ui/GongVoice.tsx~export function GongVoice' }, form: YES, words: ['microphone', 'speak', 'own voice', 'record'], wants: [M] })
  thing('pace', 'Speed of the guide’s voice', { near: { p: 'src/museum/config/tour.ts#TOUR.narrationRate', m: '$/sound/narration.ts~rate' }, met: /^sound\.pace$/, form: num(0.6, 1.4, 0.05), wants: [L] })
  thing('voice', 'Which voice speaks', { near: { p: 'src/museum/tour/engine.ts~pickVoice', m: '$/tour/guide.ts~voice' }, form: { control: 'choice', options: [{ value: 'any', label: 'The device’s own' }, { value: 'female', label: 'A woman’s, where there is one' }, { value: 'male', label: 'A man’s, where there is one' }] }, wants: [L] })
  thing('captions', 'Words for what is heard', { near: { clay: 'src/museum/spectacle/captions.ts#STORE_KEY', m: '$/ui/prefs.ts#prefs.captions' }, met: /^ease\.captions$/, form: YES, words: ['captions', 'subtitles', 'deaf'], wants: [M] })
  thing('captionStay', 'How long a caption stays', { near: { clay: 'src/museum/spectacle/captions.ts#DEFAULT_MS', m: '$/sound/captions.ts#STAY' }, form: num(1000, 10000, 500, 'ms'), wants: [M] })
  thing('hush', 'How far other sounds fall while somebody speaks', { near: { p: 'src/museum/media/audioEngine.ts#DUCK_DEPTH', stone: '$/sound/storm.ts#HUSH', metal: '$/sound/index.ts~hush' }, form: num(0, 1, 0.05), words: ['ducking', 'quieter'], wants: [M] })
  thing('quietHours', 'When it is quiet', { near: { p: 'src/museum/media/soundscape/outdoor.ts#TODS', m: '$/sound/index.ts~hour' }, form: { control: 'list' }, wants: [M], met: or(null, 'sound.rooms'), none: { metal: 'No hour is quieter than another here; at night the crickets come to it. The loudness of each room can be set.' } })
})

under('walks', () => {
  const t = { p: 'src/museum/config/tour.ts#TOUR_STOPS', m: '$/tour/stops.ts#STOPS' }
  const stop = (re) => new RegExp(`^(tour|walk|film)\\.stops\\.(${re})$`)
  thing('stops', 'Stops and their order', { near: t, met: stop('id|title|work|target.*|room|t'), form: { control: 'list' }, words: ['tour', 'route', 'guided walk'], wants: [X] })
  thing('words', 'Words at a stop', { near: t, met: stop('text|say|body|title'), form: LONG, wants: [L] })
  thing('time', 'Time at a stop', { near: { p: 'src/museum/config/tour.ts#TOUR.dwellSec', m: '$/tour/guide.ts#THINK' }, met: stop('dwellSec|stays|t'), form: num(3, 90, 1, 's'), wants: [X] })
  thing('camera', 'Where one stands and looks', { near: t, met: stop('view.*|p|l|eye|looks.*'), form: { control: 'point' }, wants: [X] })
  thing('light', 'Hour and music at a stop', { near: t, met: stop('cue.*|hour|chapter|timeOfDay'), form: { control: 'choice', options: [{ value: 'keep', label: 'As it is' }] }, wants: [X] })
  thing('recording', 'Recording at a stop', { near: t, met: or(stop('narrationAudio.*|audio.*'), 'rooms.spoken', 'works.spoken'), form: { control: 'file', accept: 'audio' }, wants: [L] })
  thing('more', 'Several walks: for children, for scholars, for a short visit', { near: t, form: { control: 'list' }, words: ['children', 'school', 'short'], wants: [X, L], met: or(null, 'walks.children', 'walks.short', 'walks.scholars', 'walks.first', 'walks.second', 'walks.third') })
  thing('on', 'Offer the guided walk', { near: t, met: /^visit\.tour$/, form: YES, wants: [M] })
  thing('film', 'The opening film', { near: { stone: '$/content/film.ts#FILM_STOPS', metal: '$/content/film.ts#FILM_STOPS' }, met: /^film\..*$/, wants: [X] })
  thing('makingFilms', 'How a thing is made, step by step', { near: { clay: 'src/museum/config/spectacleObjects/court.ts#POTTER_LOOP', stone: '$/making/words.ts#SCRIPT' }, form: num(20, 180, 1, 's'), words: ['making', 'demonstration'], wants: [W], met: /^objects\.props\.loopSec$/ })
  thing('photoPlaces', 'Places for photographs', { near: { clay: 'src/museum/config/spectacleObjects/experience.ts#FRAMES', m: '$/world/frames.ts#FRAMES' }, form: { control: 'list' }, words: ['photo spots', 'frames'], wants: [M], met: or(null, 'works.shown') })
  thing('moments', 'Moments shown in the help', { near: { clay: 'src/museum/spectacle/momentList.ts#MOMENTS', m: '$/world/moments.ts#MOMENTS' }, form: { control: 'list' }, wants: [M] })
})

under('games', () => {
  const s = (id, name, stone, o = {}) => thing(id, name, { near: { stone: `$/${stone}` }, form: YES, wants: [M], ...o })
  thing('on', 'Games and stations: on or off', { near: { clay: 'src/museum/config/museum.ts#GRAND_FLAGS.clayStudio', stone: '$/games/kit.ts#KEY', metal: '$/ui/Todo.tsx#KINDS' }, form: YES, words: ['play'], wants: [M], met: or(null, 'games.passport', 'works.shown'), none: { metal: 'The games stand in the rooms as part of them, and go only with a room that is closed. Their entry in the side panel is under “Entries of the side panel”, the passport under “The passport and its seals”, the stall under “The bazaar is open”.' } })
  thing('order', 'Order of games and stations', { near: { stone: '$/ui/Todo.tsx#KINDS', metal: '$/ui/Todo.tsx#KINDS' }, form: { control: 'list' }, wants: [M], none: { metal: 'They are listed as one meets them on the way through the rooms.' } })
  s('hunt', 'The eye: how many works to find', 'games/hunt/pick.ts#FIVE', { form: num(3, 10, 1), words: ['treasure hunt'] })
  s('mendHard', 'Mending: how exact it must be', 'games/mend/rules.ts#CLOSE', { form: TIMES, words: ['difficulty', 'puzzle'] })
  s('mendFigures', 'Mending: which figures', 'games/mend/Mend.tsx#FIGURES', { form: { control: 'list' } })
  s('inlay', 'Inlay: patterns, stones and borders', 'games/inlay/design.ts#STARTS', { form: { control: 'list' } })
  s('carve', 'Carving: tools and depth', 'games/carve/block.ts#LEAVE', { form: TIMES, words: ['chisel'] })
  s('atlas', 'Where stones come from: how many to place', 'games/atlas/Atlas.tsx#N', { form: num(3, 12, 1), words: ['map game'] })
  s('makings', 'Benches of the workshop', 'making/words.ts#SCRIPT', { words: ['workshop', 'stations'] })
  thing('texts', 'Words in the games', { near: { stone: '$/i18n/more/games.ts#games' }, form: TEXT, wants: [L], met: /^words\.(game|hunt|mend|carve|inlay|atlas)\./ })
  thing('trail', 'The trail for children', { near: { p: 'src/museum/trail/trail.ts#KEY', stone: '$/trail/beasts.ts#BEASTS' }, met: /^visit\.trail$/, form: YES, words: ['children', 'search'], wants: [M] })
  thing('trailWorks', 'What is searched for in the trail', { near: { p: 'src/museum/trail/trail.ts~export', stone: '$/trail/beasts.ts#BEASTS' }, met: /\.(trail|trailClue|clue).*$/, form: { control: 'list' }, wants: [M] })
  thing('stamps', 'Stamps in the passport', { near: { clay: 'src/museum/trail/passport.ts#ALL_STAMPS', stone: '$/ui/seals.ts#MOTIF', metal: '$/ui/seals.ts#MOTIF' }, form: { control: 'list' }, words: ['reward', 'passport', 'seal'], wants: [M] })
  thing('pot', 'The pot one shapes', { near: { clay: 'src/museum/config/objects.ts#CLAY_STUDIO' }, met: /^objects\.props\.(clayAmount|potter|pot).*$/, form: YES, words: ['potter', 'wheel'], wants: [M] })
  thing('strike', 'Bells one can strike', { near: { clay: 'src/museum/media/soundscape/craft.ts#BELL_RESET', metal: '$/ui/Strike.tsx#REST' }, form: YES, wants: [M], met: or(null, 'sound.bells') })
})

under('map', () => {
  thing('open', 'The map at the start', { near: { p: 'src/museum/state/store.ts~mapOpen', m: '$/ui/prefs.ts#prefs' }, met: /^visit\.map$/, form: { control: 'choice', options: [{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }] }, wants: [M] })
  thing('letters', 'Size of the names on the map', { near: { p: 'src/museum/ui/Minimap.tsx~fontSize', m: '$/ui/Map.tsx#LETTERS' }, form: num(0.7, 1.6, 0.05), wants: [M] })
  thing('labels', 'How a room’s name stands on the map', { near: { p: 'src/museum/ui/Minimap.tsx~label', stone: '$/ui/plan2d.ts#AT', metal: '$/ui/plan2d.ts#RIM' }, form: { control: 'pairs' }, wants: [R, L], met: or(null, 'rooms.short', 'map.label') })
  thing('colours', 'Colours of the map', { near: { p: 'src/museum/ui/Minimap.tsx~className', m: '$/ui/Map.tsx~className' }, form: { control: 'colour' }, wants: [M], met: or(null, 'map.floor', 'map.here') })
  thing('span', 'How much the small map shows', { near: { p: 'src/museum/ui/Minimap.tsx~K', stone: '$/ui/Map.tsx#SPAN', metal: '$/ui/Map.tsx#LETTERS' }, form: TIMES, wants: [M], met: or(null, 'map.size') })
  thing('menu', 'Entries of the menu: which, order, names, icons', { near: { p: 'src/museum/ui/HUD.tsx~className="ui-icon-btn', m: '$/ui/Panel.tsx#ENTRIES' }, met: /^visit\.(photo|headset|whole)$/, form: { control: 'list' }, words: ['buttons', 'toolbar', 'side panel'], wants: [M] })
  thing('side', 'The side panel', { near: { stone: '$/ui/column.ts~export', metal: '$/ui/Panel.tsx#ENTRIES' }, form: YES, wants: [M] })
  thing('india', 'Places on the map of India', { near: { p: 'src/museum/exhibits/indiaGeometry.ts~INDIA_BOUNDS', stone: '$/world/atlas.ts#PLACES' }, met: /props\.(places|entries|markers|pins).*$/, form: { control: 'list' }, words: ['atlas', 'craft map'], wants: [M, L] })
  thing('indiaOutline', 'Outline of India', { near: { p: 'src/museum/exhibits/indiaGeometry.ts#INDIA_BOUNDS', m: '$/world/indiaGeometry.ts#INDIA_BOUNDS' }, none: 'It is the outline of the Survey of India and is never changed.', words: ['border'] })
  thing('logos', 'Logos', { near: { p: 'src/museum/config/amenities.ts#AMENITY_OBJECTS', stone: '$/world/atlas.ts#PARTNERS', metal: '$/ui/Mark.tsx#SWING' }, met: or(/props\.(logos?|partners).*$/, 'look.logo', 'look.logoSecond'), form: { control: 'file', accept: 'image' }, words: ['partners', 'sponsors'], wants: [M] })
  thing('hints', 'Hints and help', { near: { p: 'src/museum/ui/HelpOverlay.tsx#HINT_MS', m: '$/ui/Help.tsx#DESK' }, met: /^visit\.hints$/, form: YES, wants: [M] })
})

under('home', () => {
  const words = { stone: 'app/landing/words.ts#en', metal: 'app/page.tsx~export default' }
  thing('cards', 'Cards of rooms: which, order, picture, words', { near: { p: 'src/museum/config/home.ts#SPACES', stone: 'app/landing/cards.ts#ROOM_GROUPS', metal: 'app/page.tsx~export default' }, form: { control: 'list' }, words: ['home page', 'landing'], wants: [M, L] })
  thing('features', 'Cards of what one can do', { near: { p: 'src/museum/config/home.ts#FEATURES', stone: 'app/landing/cards.ts#FEATURE_GROUPS' }, form: { control: 'list' }, wants: [M, L] })
  thing('hero', 'Picture and words at the top', { near: { p: 'app/landing/HeroMedia.tsx~export', ...words }, form: { control: 'list' }, words: ['banner', 'headline'], wants: [M, L], met: /^(home\.(picture|film)|front\.(hero|open|top\d+))$/ })
  thing('sections', 'Sections: which are shown and in what order', { near: { p: 'src/museum/config/home.ts#SECTIONS', ...words }, form: { control: 'list' }, wants: [M] })
  thing('steps', 'How to visit, in steps', { near: { p: 'app/page.tsx~home.step.', ...words }, form: { control: 'list' }, wants: [L], met: /^front\.(step\.\d|visit\.steps\.)/, none: { metal: 'The home page has no steps. How to visit is told on the page to read, and those words can be changed under Words.' } })
  thing('news', 'Announcements, with dates', { near: { p: 'app/page.tsx~export default', m: 'app/page.tsx~export default' }, form: { control: 'list' }, words: ['notice', 'news', 'closed'], wants: [M, L], met: or(null, 'home.newsFrom', 'home.newsUntil', 'home.newsLink') })
  thing('door', 'Words at the door', { near: { p: 'src/museum/config/infographics.ts#EXHIBITION_TITLE', m: '$/ui/Threshold.tsx~export' }, met: /^(introduction|welcome|opening)\./, words: ['name of the museum', 'welcome', 'loading page'], wants: [X, L] })
  thing('tips', 'Tips while the museum loads', { near: { p: 'src/museum/ui/EntryScreen.tsx#TIPS_DESKTOP', m: '$/ui/Threshold.tsx#STEPS' }, form: { control: 'list' }, words: ['loading'], wants: [M, L], met: /^words\.entry\.tip/ })
  thing('about', 'Page about the museum', { near: { metal: 'app/about/page.tsx#PARTS' }, form: LONG, wants: [L], met: /^words\.about\./ })
  thing('credits', 'Page of credits', { near: { clay: 'app/credits/page.tsx~export default', m: 'app/credits/page.tsx~export default' }, none: 'It is made from the sources and licences of the works; those are set at each work.' })
  thing('privacy', 'Page of what the museum keeps', { near: { m: 'app/privacy/page.tsx~export default' }, none: 'It says what the program does. Words that differ from it would be untrue, so it changes with the program.' })
  thing('exhibitions', 'Exhibitions: name, address, who can visit', { near: { p: 'src/server/handlers/content.ts#EXHIBITION_KEYS', m: 'src/server/handlers/content.ts#EXHIBITION_KEYS' }, met: /^exhibitions\./, wants: [X] })
})

under('bazaar', () => {
  const k = { near: { m: '$/market/types.ts~interface' } }, l = (re) => new RegExp(`^listings\\.(${re})$`)
  thing('goods', 'Goods: title, words, matter, size', { ...k, met: l('title|description|material|size|category|leadTime.*'), form: { control: 'list' }, words: ['products', 'shop', 'market'], wants: [L] })
  thing('price', 'Price, marked as an estimate', { near: { stone: '$/market/seed.ts#GUIDES', metal: '$/market/types.ts#GUIDE' }, met: l('price.*|guide.*|currency'), form: { control: 'number', min: 0 }, words: ['cost', 'money'], wants: [W], people: true })
  thing('maker', 'Maker of a thing', { ...k, met: l('maker.*|artisan.*'), wants: [W] })
  thing('makers', 'Makers: name, village, story, portrait', { near: { p: 'src/server/handlers/artisans.ts#TEXT_FIELDS', m: 'src/server/handlers/artisans.ts#TEXT_FIELDS' }, met: /^makers\./, words: ['artisans', 'craftspeople'], wants: [L] })
  thing('photos', 'Pictures of a thing', { ...k, met: l('photos.*|images.*|picture'), form: { control: 'list' }, wants: [W] })
  thing('shown', 'Shown or not', { ...k, met: l('published|status|archived|availability|hidden|state'), form: YES, wants: [W] })
  thing('order', 'Order of the goods', { ...k, met: l('sort|order'), form: { control: 'number', step: 1 }, wants: [W] })
  thing('categories', 'Kinds of goods', { near: { stone: '$/market/types.ts#CURRENCIES', metal: '$/market/types.ts#CATEGORIES' }, form: { control: 'list' }, wants: [M, L] })
  thing('delivery', 'Words on delivery and return', { near: { stone: '$/i18n/more/market.ts#market', metal: '$/market/types.ts#PROMISE' }, form: LONG, words: ['shipping', 'returns'], wants: [M, L], met: or(null, 'words.market.promise', 'words.pay.paid.text') })
  thing('orders', 'What can be ordered: kinds, stones, finishes, sizes', { near: { stone: '$/market/types.ts#TALL', metal: '$/market/types.ts#KINDS' }, form: { control: 'list' }, words: ['commission'], wants: [M] })
  thing('paying', 'Paying', { near: { m: '$/market/pay.ts#LINES' }, none: 'Money is for people: no payment is started or changed from here.', people: true })
  thing('on', 'The bazaar is open', { near: { m: 'app/bazaar/page.tsx~export default' }, form: YES, wants: [M], words: ['hide the bazaar'] })
})

under('visitors', () => {
  thing('comments', 'Comments: allowed, held back until read, longest', { near: { p: 'src/museum/ui/Comments.tsx#MAX', m: '$/ui/GuestBook.tsx#MAX' }, form: { control: 'choice', options: [{ value: 'at-once', label: 'Shown at once' }, { value: 'held', label: 'Shown after somebody has read them' }, { value: 'off', label: 'None' }] }, words: ['guest book', 'moderation'], wants: [M], met: or(null, 'visitors.commentsHeld', 'visitors.commentsLongest') })
  thing('badWords', 'Words that are not let through', { near: { p: 'src/museum/live/chatFilter.ts#WORDS', m: '$/live-visitors/protocol.ts#STEMS' }, form: { control: 'lines' }, words: ['swear words', 'filter'], wants: [M] })
  thing('answer', 'Answers to comments', { near: { p: 'src/server/handlers/comments.ts#BULK_VERB', m: 'src/server/handlers/comments.ts#BULK_VERB' }, none: 'It is done at each comment, on Visitors, and is not a value of the museum.' })
  thing('prints', 'Prints visitors make and hand in', { near: { p: 'src/server/handlers/prints.ts#PUBLIC_LIMIT', m: 'src/server/handlers/prints.ts#PUBLIC_LIMIT' }, form: YES, wants: [M], met: or(null, 'visitors.printsShown'), none: { stone: 'No visitor can make or hand in a print here: this museum has no printing table.', metal: 'No visitor can make or hand in a print here: this museum has no printing table.' } })
  thing('enquiries', 'Enquiries: where they go and what is asked', { near: { m: '$/market/types.ts#ENQUIRY_STATES' }, form: YES, wants: [M] })
  thing('share', 'Sharing', { near: { p: 'src/museum/share/ShareButton.tsx~export', m: '$/ui/Card.tsx#W' }, met: /^works\.share$/, form: YES, words: ['QR', 'link'], wants: [M] })
  thing('live', 'Visits together', { near: { p: 'src/museum/live/config.ts#LIVE', m: '$/live-visitors/protocol.ts#LIVE' }, form: YES, words: ['live', 'other visitors', 'chat'], wants: [M] })
  thing('liveMost', 'How many visitors one sees', { near: { p: 'src/museum/live/config.ts#LIVE.maxVisible', m: '$/live-visitors/protocol.ts#LIVE' }, form: num(0, 100, 1), wants: [M] })
  thing('school', 'Opening for schools', { near: { p: 'src/museum/live/session.ts#K_HOST', m: '$/live-visitors/protocol.ts#LIVE' }, form: { control: 'list' }, words: ['class', 'teacher', 'group'], wants: [M] })
  thing('contrast', 'Strong contrast at the start', { near: { p: 'src/museum/a11y/A11ySettings.tsx#ROWS', m: '$/ui/prefs.ts#prefs' }, met: /^ease\.contrast$/, form: YES, words: ['accessibility', 'eyes'], wants: [M] })
  thing('large', 'Large letters at the start', { near: { p: 'src/museum/a11y/A11ySettings.tsx#ROWS', m: '$/ui/prefs.ts#prefs' }, met: /^ease\.large$/, form: YES, words: ['accessibility', 'text size'], wants: [M] })
  thing('guidePage', 'The museum as a page to read', { near: { p: 'app/guide/guideData.ts~export', m: 'app/guide/page.tsx~export default' }, none: 'It is made from the rooms and works, so it follows every change by itself.' })
  thing('counting', 'What is counted of a visit, and how long it is kept', { near: { p: 'src/server/handlers/curatorAnalytics.ts#DEFAULT_RETENTION_DAYS', m: 'src/server/handlers/curatorAnalytics.ts#DEFAULT_RETENTION_DAYS' }, form: num(7, 365, 1, 'days'), words: ['analytics', 'privacy', 'statistics'], wants: [M], met: or(null, 'visitors.countingDays') })
  thing('photo', 'Photographs by visitors', { near: { p: 'src/museum/ui/PhotoMode.tsx~export', m: '$/ui/Card.tsx#W' }, met: /^visit\.photo$/, form: YES, wants: [M] })
})

under('languages', () => {
  thing('list', 'Languages in the menu', { near: { p: 'src/museum/i18n/core.ts#LANGS', stone: '$/i18n/languages.ts#LANGUAGES', metal: '$/i18n/core.ts#LANGS' }, form: { control: 'list' }, wants: [M], words: ['languages visitors can choose'] })
  thing('start', 'Language at the start', { near: { p: 'src/museum/i18n/index.ts#KEY', m: '$/i18n/index.ts#asked' }, form: { control: 'choice', options: [{ value: 'visitor', label: 'The visitor’s own' }, { value: 'en', label: 'English' }] }, wants: [X] })
  thing('state', 'State of each text: draft, or read by a person', { near: { p: 'src/museum/i18n/core.ts#LANGS', stone: '$/i18n/languages.ts#LANGUAGES', metal: '$/i18n/languages.ts#LANGUAGES' }, form: { control: 'choice', options: [{ value: 'draft', label: 'Draft' }, { value: 'read', label: 'Read by a person' }] }, words: ['translation', 'proofread'], wants: [L], none: 'Whether a person has read a text is kept in Sutradhar, on Languages. The museum itself shows every text alike.' })
  thing('words', 'Words of the buttons, menus and hints', { near: { p: 'src/museum/i18n/en.ts#en', m: '$/i18n/en.ts#en' }, form: { control: 'pairs' }, words: ['interface', 'translate', 'button text'], wants: [L], met: /^words\./ })
  thing('fonts', 'Letters of each script', { near: { p: 'src/museum/amenities/signTextures.ts~cutIn', stone: '$/i18n/typefaces.ts#TYPEFACES', metal: '$/xr/card.ts#CARD' }, form: { control: 'choice', options: [{ value: 'own', label: 'As made' }] }, words: ['font', 'typeface'], wants: [L], met: or(null, 'look.headings', 'look.letters') })
  thing('digits', 'Digits of each script', { near: { stone: '$/i18n/core.ts#ZERO' }, form: { control: 'choice', options: [{ value: 'latn', label: '0 1 2 3' }, { value: 'own', label: 'The script’s own' }] }, words: ['numbers', 'numerals'], wants: [L] })
})

under('search', () => {
  thing('title', 'Title for search engines and shared links', { near: { clay: 'app/linkCard.ts#TITLE', 'hand-block': 'app/linkCard.ts~TITLE', m: 'app/layout.tsx#metadata' }, met: /^search\.title$/, form: { ...TEXT, maxLength: 70 }, words: ['Google', 'SEO'], wants: [X, R, W, L] })
  thing('description', 'Description for search engines and shared links', { near: { clay: 'app/linkCard.ts#DESCRIPTION', 'hand-block': 'app/linkCard.ts~DESCRIPTION', m: 'app/layout.tsx#metadata' }, met: /^search\.description$/, form: { ...TEXT, maxLength: 200 }, wants: [X, R, W, L] })
  thing('picture', 'Picture of a shared link', { near: { clay: 'app/linkCard.ts#PICTURE', 'hand-block': 'app/linkCard.ts~PICTURE', m: 'app/layout.tsx#metadata' }, met: /^search\.picture$/, form: { control: 'file', accept: 'image' }, words: ['preview', 'WhatsApp'], wants: [X, R, W] })
  thing('found', 'Found by search engines', { near: { p: 'app/robots.ts~export', m: 'app/layout.tsx#metadata' }, form: YES, words: ['robots', 'index'], wants: [M, X] })
  thing('forward', 'Old addresses that lead to new ones', { near: { p: 'app/page.tsx~redirect', m: 'app/gallery/[slug]/page.tsx~export default' }, form: { control: 'list' }, words: ['redirect', 'address'], wants: [M] })
})

under('look', () => {
  const css = { p: 'src/styles.css~--accent', stone: 'src/stone/ui/stone-ui.css~--rock', metal: 'src/metal/ui/stone-ui.css~--rock' }
  thing('accent', 'Accent colour', { near: css, met: /^exhibitions\.theme\.accent$/, form: { control: 'colour' }, words: ['colour', 'brand'], wants: [X] })
  thing('colours', 'Colours of the panels', { near: css, form: { control: 'colour' }, words: ['background', 'dark', 'light'], wants: [M], met: or(null, 'look.accent', 'look.paper', 'look.ink') })
  thing('fonts', 'Letters, from our set', { near: css, form: { control: 'choice', options: [{ value: 'own', label: 'As made' }] }, words: ['font', 'typeface'], wants: [M], met: or(null, 'look.headings', 'look.letters') })
  thing('corners', 'Corners of the panels', { near: css, form: num(0, 24, 1, 'px'), words: ['round', 'radius'], wants: [M] })
  thing('logo', 'Logo of the museum', { near: { p: 'app/layout.tsx~icons', m: 'app/layout.tsx~icons' }, form: { control: 'file', accept: 'image' }, words: ['icon', 'favicon'], wants: [M] })
  thing('names', 'Names of the museum', { near: { p: 'src/site.ts#SITE', m: 'src/site.ts#SITE' }, form: TEXT, words: ['title'], wants: [M, L], met: or(null, 'words.site.name', 'words.site.title', 'words.entry.name', 'words.entry.full', 'search.title') })
  thing('address', 'Address of the museum', { near: { p: 'src/site.ts#SITE', m: 'src/site.ts#SITE' }, none: 'An address is bought and joined by people.', people: true })
})

export const THINGS = Object.values(areas).flat()
