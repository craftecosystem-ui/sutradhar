/** The Carved Mountain's gate: its studio's rules (src/stone/content, src/stone/market), which run in the browser and again on its server. */
import { checkContent, guardPiece, isOpening, isShown, normalizeFilm, normalizePiece } from '../src/stone/content/check'
import { FILM_STOPS } from '../src/stone/content/film'
import { bundledPieces } from '../src/stone/content/seed'
import { normalizeListing, pieceRefusal, problems } from '../src/stone/market/rules'
import { ask, gate, refuse, shared } from './gate.mjs'

/** src/server/contentStore.ts guardStone: `guardPiece`, then who may lift a hold. facts-stone.mjs makes sure that line is still there. */
function sculpture(item, previous, writer) {
  const out = ask(() => guardPiece(previous, item, writer.restoring === true))
  if (previous?.held === true && !out.held && !writer.admin) refuse('held', 'Only an admin can lift a hold.', true)
  return out
}
const film = (item) => ({ id: 'film', title: 'Film', stops: renamed(() => normalizeFilm(item.stops)) })
/** The museum calls the third stop's time film[2].t; in the record it is stops[2].t. */
function renamed(run) {
  try { return ask(run) } catch (e) { if (e.refusal) refuse(e.refusal.field.replace(/^film/, 'stops'), e.refusal.message); throw e }
}
const opening = (item) => (isOpening(item.hour) ? { id: 'opening', title: 'Opening hour', hour: item.hour } : refuse('hour', 'The opening hour is day, gold, night or local.'))
const listing = (item) => ask(() => normalizeListing(item))

export default gate({ sculptures: sculpture, film, opening, introduction: shared.introduction, listings: listing, makers: shared.makers, exhibitions: shared.exhibitions }, (content, { quick = false }) => {
  const out = [], pieces = []
  for (const p of content.sculptures ?? bundledPieces()) { try { pieces.push(normalizePiece(p)) } catch (e) { out.push({ level: 'block', on: String(p.id), type: 'sculptures', ...(e.field ? { field: e.field } : {}), message: e.message }) } }
  const stops = content.film?.[0]?.stops ?? FILM_STOPS
  for (const p of checkContent({ pieces, film: stops }, { routes: !quick })) {
    const single = p.on === 'film', whole = p.on === 'route' || p.on === 'collection'
    out.push({ ...p, ...(single ? { type: 'film', field: p.field?.replace(/^film/, 'stops') } : whole ? {} : { type: 'sculptures' }) })
  }
  // a listing is published by itself, so what is wrong with one never stops the museum's release
  const now = new Map(pieces.map((p) => [p.id, p])), makers = content.makers && new Set(content.makers.map((m) => m.id))
  for (const l of content.listings ?? []) {
    const add = (field, message, level = 'block') => out.push({ level, on: l.id, type: 'listings', field, message })
    for (const p of problems(l)) add(p.field, p.message)
    if (l.piece) { const why = pieceRefusal(l.piece, now.get(l.piece)); if (why) add('piece', why); else if (!isShown(now.get(l.piece))) add('piece', 'It is not on show in the museum now, so visitors will not see its model.', 'warn') }
    if (l.maker && makers && !makers.has(l.maker)) add('maker', 'Choose a maker from the Makers page.')
  }
  return out
})
