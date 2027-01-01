/**
 * The ledger: everything in a museum that somebody could want to change, one line each, read from the museum's own code.
 *
 *   npx tsx scripts/museums/ledger.mjs <path to the repository> --ref <commit> [--apart]   writes museums/<id>/control.json
 *     after a release of that museum also: --released <commit that visitors have>. Then what that commit reads is offered.
 *   npx tsx scripts/museums/ledger.mjs --table                                              writes docs/CONTROL.md from what is there
 *
 * Three sources, in this order:
 *   1. museums/<id>/manifest.json: every field of every kind of record is a line.
 *   2. src/museum/sutradhar/settings.ts of the museum, where the commit has it: every setting is a line.
 *   3. control/things.mjs: what the owner asks for. Where 1 and 2 have it already, its words and its wider reach go to those
 *      lines; where not, it becomes a line of its own, with the place in the code, and with the written reason or open.
 * Then every named value in the code is looked at. One that is behind no line must be in museums/<id>/apart.json, which a
 * person fills with --apart after looking (the reasons are in control/apart.mjs); else it is an open line. So a museum
 * cannot grow unseen. The repository is only read.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as esbuild from 'esbuild'
import { Control } from '../../src/shared/control.ts'
import { APART } from './control/apart.mjs'
import { FIXED, INSTEAD, RESTS, THINGS } from './control/things.mjs'
import { print } from './make.mjs'

const ts = createRequire(import.meta.url)('typescript')
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), OUT = join(ROOT, 'museums')
/** `live`: visitors have a version that reads what the manifest says. `at`: where the museum lies in its repository. */
const MUSEUMS = {
  clay: { family: 'p', own: 'src/museum', live: true, at: '', take: ['src', 'app'], hours: ['morning', 'midday', 'golden', 'dusk', 'night'] },
  'hand-block': { family: 'p', own: 'src/museum', live: true, at: '', take: ['src', 'app'], hours: ['morning', 'midday', 'golden', 'dusk', 'night'] },
  stone: { family: 'm', own: 'src/stone', live: true, at: '', take: ['src', 'app'], hours: ['day', 'gold', 'night'] },
  metal: { family: 'm', own: 'src/metal', live: true, at: 'museum/', take: ['museum/src', 'museum/app'], hours: ['day', 'gold', 'night'] },
}
const QUALITIES = ['low', 'medium', 'high', 'ultra']
/** Where a museum's own texts stand. */
const TEXTS = /(i18n\/(en|more\/(home|pages))|config\/home)\.ts$/
/** Where a museum writes down what can be set: that alone is not reading it. */
const DECLARES = /sutradhar\/(settings|lines)\.ts$/
/** A kind of record → where on the owner's list it belongs. */
const AREA = { introduction: 'home', welcome: 'home', opening: 'home', exhibitions: 'home', tour: 'walks', film: 'walks', makers: 'bazaar', listings: 'bazaar', search: 'search', walking: 'walking', light: 'sky', quality: 'quality', sound: 'sound', works: 'works', pictures: 'works', visit: 'visitors', ease: 'visitors',
  rooms: 'rooms', sky: 'sky', walks: 'walks', games: 'games', map: 'map', home: 'home', front: 'home', words: 'languages', bazaar: 'bazaar', visitors: 'visitors', languages: 'languages', look: 'look' }
const git = (repo, ...a) => execFileSync('git', ['-C', repo, '-c', 'core.autocrlf=false', '-c', 'core.eol=lf', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** The code of one commit: lines, and every named value at the top of a file. */
function codeOf(root, at) {
  const files = [], trees = new Map(), read = new Map(), split = new Map()
  const go = (d) => { for (const e of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${e.name}` : e.name; if (e.isDirectory()) go(p); else if (/\.(ts|tsx|css)$/.test(p)) files.push(p) } }
  go('')
  files.sort()
  const text = (f) => { if (!read.has(f)) { let t = null; try { t = readFileSync(join(root, f), 'utf8') } catch { /* not there: null */ } read.set(f, t) } return read.get(f) }
  const lines = (f) => { if (!split.has(f)) split.set(f, text(f).split('\n')); return split.get(f) }
  const evidence = (f, line) => ({ file: f, line, text: lines(f)[line - 1].trim().slice(0, 160) })
  const bare = (n) => { while (n && (ts.isAsExpression(n) || ts.isSatisfiesExpression(n) || ts.isParenthesizedExpression(n) || ts.isNonNullExpression(n))) n = n.expression; return n }
  const tree = (f) => {
    if (!trees.has(f)) {
      const s = ts.createSourceFile(f, text(f), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS), names = new Map()
      for (const st of s.statements) if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) names.set(d.name.text, d.initializer)
      trees.set(f, { s, names })
    }
    return trees.get(f)
  }
  const NONE = Symbol('not a plain value')
  const value = (n) => {
    n = bare(n)
    if (!n) return NONE
    if (ts.isNumericLiteral(n)) return Number(n.text)
    if (ts.isStringLiteralLike(n)) return n.text
    if (n.kind === ts.SyntaxKind.TrueKeyword) return true
    if (n.kind === ts.SyntaxKind.FalseKeyword) return false
    if (ts.isPrefixUnaryExpression(n) && n.operator === ts.SyntaxKind.MinusToken) { const v = value(n.operand); return typeof v === 'number' ? -v : NONE }
    if (ts.isArrayLiteralExpression(n)) { const v = n.elements.map(value); return v.includes(NONE) ? NONE : v }
    if (ts.isObjectLiteralExpression(n)) { const o = {}; for (const p of n.properties) { const v = ts.isPropertyAssignment(p) ? value(p.initializer) : NONE; if (v === NONE) return NONE; o[p.name.text] = v } return o }
    return NONE
  }
  /** Holds it, itself or inside, a number, a text or a switch? */
  const holds = (n) => { n = bare(n); return !!n && (value(n) !== NONE ? !['[]', '{}'].includes(JSON.stringify(value(n))) : ts.isObjectLiteralExpression(n) ? n.properties.some((p) => holds(p.initializer)) : ts.isArrayLiteralExpression(n) && n.elements.some(holds)) }
  return {
    files, lines, evidence, text,
    /** "file#CONST.key" or "file~words" → { code, now, name } or null. */
    at(spec) {
      const cut = spec.search(/[#~]/), f = at + spec.slice(0, cut), what = spec.slice(cut + 1)
      if (text(f) === null) return null
      if (spec[cut] === '~') {
        const i = lines(f).findIndex((l) => l.includes(what) && !/^\s*(\*|\/\/|\/\*)/.test(l))
        return i < 0 ? null : { code: evidence(f, i + 1) }
      }
      const [name, ...keys] = what.split('.'), { s, names } = tree(f)
      let n = names.get(name)
      if (!n) return null
      for (const k of keys) { n = bare(n); n = ts.isObjectLiteralExpression(n) ? n.properties.find((p) => p.name?.text === k)?.initializer : null; if (!n) return null }
      const v = value(n), place = keys.length ? n.parent : n.parent.name
      return { code: evidence(f, s.getLineAndCharacterOfPosition(place.getStart(s)).line + 1), name: `${f.slice(at.length)}#${name}`, ...(v === NONE ? {} : { now: v }) }
    },
    named: () => files.filter((f) => !f.endsWith('.css') && !/\.(test|d)\.|\/(admin|debug|studio)\//.test(f)).flatMap((f) => [...tree(f).names].filter(([, n]) => holds(n)).map(([name, n]) => ({ name: `${f.slice(at.length)}#${name}`, line: tree(f).s.getLineAndCharacterOfPosition(n.parent.getStart()).line + 1, file: f }))),
    /** The first line that names a field, where a field has no line of its own in the manifest. */
    word(key) {
      const re = new RegExp(`\\b${key}\\??['"]?\\s*[:,]`)
      for (const dir of ['src/museum/config', 'src/stone/content', 'src/stone/market', 'src/museum/content', 'src/server', 'src']) for (const f of files) {
        if (!f.startsWith(at + dir) || f.endsWith('.css') || /generated|i18n/.test(f)) continue
        const i = lines(f).findIndex((l) => re.test(l) && !/^\s*(\*|\/\/|\/\*)/.test(l))
        if (i >= 0) return evidence(f, i + 1)
      }
      return null
    },
  }
}

/** What the museum declares: { SETTINGS, REACH }. */
async function settingsOf(root, dir, tmp, name = 'settings') {
  const entry = join(root, dir, 'sutradhar/settings.ts')
  if (!existsSync(entry)) return { SETTINGS: {}, REACH: {} }
  const r = await esbuild.build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' })
  writeFileSync(join(tmp, `${name}.mjs`), r.outputFiles[0].text)
  return import(pathToFileURL(join(tmp, `${name}.mjs`)).href)
}
const formOf = (f) => ({
  number: { control: 'slider', min: f.min, max: f.max, step: f.step, unit: f.unit, least: f.least }, switch: { control: 'switch' }, picture: { control: 'file', accept: 'image' },
  choice: { control: 'choice', options: f.options?.map(([value, label]) => ({ value, label })) }, text: { control: f.long ? 'longtext' : 'text', maxLength: f.most },
  sound: { control: 'file', accept: 'audio' }, colour: { control: 'colour' }, list: { control: 'list', options: f.options?.map(([value, label]) => ({ value, label })), whole: /^(all|as)\b/.test(f.says ?? '') || undefined, least: f.least }, lines: { control: 'lines', maxLength: f.longest }, pairs: { control: 'pairs', maxLength: f.longest },
  date: { control: 'date' }, link: { control: 'text', maxLength: 500 }, point: { control: 'point' }, spot: { control: 'spot' },
})[f.kind]
const FORM = ['control', 'min', 'max', 'step', 'unit', 'maxLength', 'options', 'whole', 'least', 'accept', 'to', 'translations']
/** A value of the museum's own that lies between two steps gets steps that meet it: else the slider could never come back to it. */
const meet = (form, now) => {
  if (typeof now !== 'number' || form?.control !== 'slider') return form
  let step = form.step ?? 1
  const on = (s) => { const n = (now - (form.min ?? 0)) / s; return Math.abs(n - Math.round(n)) < 1e-6 }
  if (!on(step)) step = [0.5, 0.1, 0.05, 0.01, 0.005, 0.001].find((x) => x < step && on(x)) ?? step
  return { ...form, step }
}
const plain = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))
const short = (v) => (v === undefined ? undefined : JSON.stringify(v).length <= 240 ? v : { says: 'as the code has it' })

/** `released`: the commit visitors have now. What it declares can be changed from then on; without it, what could before still can. */
export async function ledger(path, { ref = 'HEAD', released } = {}) {
  const repo = resolve(path), commit = git(repo, 'rev-parse', `${ref}^{commit}`)
  const id = Object.entries(MUSEUMS).map(([, m]) => { try { return /\bid: '([a-z-]+)'/.exec(git(repo, 'show', `${commit}:${m.at}src/site.ts`))?.[1] } catch { return null } }).find((x) => x && MUSEUMS[x])
  if (!id) throw new Error(`${repo} is not one of the museums known here.`)
  const m = MUSEUMS[id], tmp = mkdtempSync(join(tmpdir(), 'sutradhar-ledger-')), root = join(tmp, 'at'), wrong = []
  try {
    mkdirSync(root)
    git(repo, 'archive', '--format=tar', '-o', join(tmp, 'at.tar'), commit, ...m.take)
    execFileSync('tar', ['-xf', '../at.tar'], { cwd: root })
    const code = codeOf(root, m.at), manifest = JSON.parse(readFileSync(join(OUT, id, 'manifest.json'), 'utf8'))
    const content = existsSync(join(OUT, id, 'content.json')) ? JSON.parse(readFileSync(join(OUT, id, 'content.json'), 'utf8')) : {}
    const rooms = new Set(manifest.rooms.map((r) => r.id)), items = [], behind = new Set(), ids = new Set()
    const add = (l) => { ids.add(l.id); items.push({ ...l, form: meet(l.form, l.now) }) }

    // 1. the fields of the museum's records
    for (const t of manifest.types) for (const f of t.fields) {
      const base = `${t.id}.${f.path.replaceAll('[]', '').replace(/\.?\{\w+\}/g, '').replaceAll('*', 'any')}`
      let name = base
      if (ids.has(name) && f.when) name = `${base}.${f.when.in[0]}`
      for (let n = 2; ids.has(name); n++) name = `${base}.${n}`
      const evidence = f.readBy?.length ? f.readBy : f.inherited?.readBy?.length ? f.inherited.readBy : [code.word(f.path.replaceAll('[]', '').split('.').findLast((k) => /^\w+$/.test(k)) ?? t.id)]
      if (!evidence[0]) { wrong.push(`${name}: no line of the code names it`); continue }
      const kind = f.when?.path === 'kind' ? f.when.in[0] : null
      const one = !t.many ? content[t.id]?.[0] : null, now = f.inherited ? ('value' in f.inherited ? f.inherited.value : { says: f.inherited.says ?? `from its ${f.inherited.from}` }) : one && !/[[{]/.test(f.path) ? f.path.split('.').reduce((o, k) => o?.[k], one) : { says: 'its own in each' }
      const fixed = FIXED[name]
      add(plain({
        id: name, area: kind === 'atmosphere' ? 'sky' : AREA[t.id] ?? 'works', name: kind ? `${f.label} (${kind.replaceAll('-', ' ')})` : `${f.label} (${t.name.toLowerCase()})`, help: f.help,
        code: evidence, form: plain(Object.fromEntries(FORM.map((k) => [k, f[k]]))), now: short(now),
        ...(fixed ? { form: null, reach: [], by: { none: fixed }, since: null } : { reach: [t.of, ...(t.many && t.id !== 'exhibitions' ? ['work'] : []), ...(f.translations ? ['lang'] : [])], by: { record: { type: t.id, path: f.path } }, since: m.live ? manifest.source.commit : null }),
      }))
    }
    // 2. what the museum declares
    const declared = await settingsOf(root, m.at + m.own, tmp)
    const file = join(OUT, id, 'control.json'), before = new Map(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).items.filter((l) => l.by.value && l.since).map((l) => [l.id, l]) : [])
    let live = null, since = null
    if (released) {
      since = git(repo, 'rev-parse', `${released}^{commit}`)
      mkdirSync(join(tmp, 'live'))
      git(repo, 'archive', '--format=tar', '-o', join(tmp, 'live.tar'), since, ...m.take)
      execFileSync('tar', ['-xf', '../live.tar'], { cwd: join(tmp, 'live') })
      live = await settingsOf(join(tmp, 'live'), m.at + m.own, tmp, 'live-settings')
    }
    // asked of the museum's own reader: is what is set without a language kept from the other languages?
    const englishOnly = (d, g, k) => (d.settingIn && d.REACH?.[`${g}.${k}`]?.includes('lang') && d.settingIn([{ scope: 'museum', key: `${g}.${k}`, json: '\0' }], g, k, { lang: 'hi' }) !== '\0' ? true : undefined)
    const reachOf = (d, g, k) => [...(d.ONLY?.has(`${g}.${k}`) ? [] : ['museum', 'exhibition']), ...(d.REACH?.[`${g}.${k}`] ?? [])]
    for (const [g, { fields }] of Object.entries(declared.SETTINGS)) for (const [k, f] of Object.entries(fields)) {
      const asks = [`setting('${g}', '${k}'`, ...['rows', 'set', 'r', 'w', 'await settled()'].map((x) => `settingIn(${x}, '${g}', '${k}'`)], named = [`setting('${g}', key`, `settingIn(rows, '${g}', key`, `settingIn(rows, '${g}', \``, `['${g}', key`]
      // a line for each stop of a tour: one small reader, which puts the name of the stop behind the point
      if (k.includes('.')) named.push(`line(\`${k.split('.')[0]}.\${`, `setting('${g}', \`${k.split('.')[0]}.\${`)
      // only a file that holds one of the words is read line by line: a museum with a line for each of its texts has more than a thousand
      const where = (words, says) => code.files.filter((x) => !DECLARES.test(x) && words.some((w) => code.text(x).includes(w))).flatMap((x) => { const i = code.lines(x).findIndex((l) => says(l, x)); return i < 0 ? [] : [code.evidence(x, i + 1)] })
      let read = where([...asks, ...(g === 'search' ? [`w.${k}`] : [])], (l) => asks.some((x) => l.includes(x)) || (g === 'search' && l.includes(`w.${k}`)))
      // a group whose names are made of what there is: the line of the text itself, and the one line that asks by name
      if (!read.length) { const by = where(named, (l) => named.some((x) => l.includes(x))); if (by.length) read = [...where([`'${k}':`, `'home.${k}':`, `${k}: '`], (l, x) => TEXTS.test(x) && (l.trimStart().startsWith(`'${k}':`) || (g === 'front' && l.trimStart().startsWith(`'home.${k}':`)) || l.trimStart().startsWith(`${k}: '`))), ...by] }
      if (!read.length) { wrong.push(`${g}.${k}: the museum declares it and reads it nowhere`); continue }
      add(plain({ id: `${g}.${k}`, area: AREA[g], name: f.label, help: f.help, code: read, now: f.says ? { says: f.says } : f.built, by: { value: true }, english: englishOnly(live?.SETTINGS[g]?.fields[k] ? live : declared, g, k), ...(() => {
        // limits and reach are those of the version visitors have: a wider one would do nothing there
        const has = live?.SETTINGS[g]?.fields[k], was = before.get(`${g}.${k}`)
        return has ? { form: plain(formOf(has)), reach: reachOf(live, g, k), since } : was && !live ? { form: was.form, reach: was.reach, since: was.since } : { form: plain(formOf(f)), reach: reachOf(declared, g, k), since: null }
      })() }))
    }
    // 3. what is asked for
    for (const thing of THINGS) {
      const spec = (thing.near?.[id] ?? thing.near?.[m.family])?.replace('$/', `${m.own}/`), none = typeof thing.none === 'object' ? thing.none[id] : thing.none
      // a setting with the thing's own id is the thing
      const has = items.filter((l) => l.id === thing.id || thing.met?.test(l.id))
      const found = spec ? code.at(spec) : null
      if (spec && !found && !has.length) { wrong.push(`${thing.id}: ${spec} is not there`); continue }
      if (found?.name) behind.add(found.name)
      if (has.length) {
        for (const l of has) {
          if (l.id === thing.id) l.area = thing.area
          if (thing.words) l.words = [...new Set([...(l.words ?? []), ...thing.words])]
          if (thing.people) l.people = true
          const more = (thing.wants ?? []).filter((w) => !l.reach.includes(w) && !(w === 'museum' || (w === 'exhibition' && l.reach.includes('work'))))
          if (more.length && !l.by.none) l.wants = [...new Set([...(l.wants ?? []), ...more])]
        }
        continue
      }
      if (!found) continue
      const by = found.now && typeof found.now === 'object' && !Array.isArray(found.now) ? Object.entries(found.now).filter(([k]) => rooms.has(k)) : []
      add(plain({
        id: thing.id, area: thing.area, name: thing.name, words: thing.words, code: [found.code], form: none ? null : thing.form ?? { control: 'json' },
        now: none ? { says: thing.fixed ?? 'as built' } /* the constant that was found stands near it in the code; it is not the value of it */ : by.length ? { says: 'its own in each room' } : short(found.now), nowAt: by.length ? by.map(([k, value]) => ({ at: `room:${k}`, value })) : undefined,
        reach: [], wants: none ? undefined : thing.wants, by: none ? { none } : { open: true }, since: null, people: thing.people,
      }))
    }
    // what the museum reads and does not offer now, by a constant of its own
    for (const [line, by, why] of RESTS) if (by[id]) {
      const l = items.find((x) => x.id === line), found = code.at(by[id])
      if (!l || typeof found?.now !== 'boolean') { wrong.push(`RESTS: ${line} or ${by[id]} is not there`); continue }
      behind.add(found.name)
      if (!found.now) l.instead = why
    }
    // and every other named value
    const aside = join(OUT, id, 'apart.json'), known = new Set(existsSync(aside) ? JSON.parse(readFileSync(aside, 'utf8')).flatMap((x) => x.names) : [])
    const rest = code.named().filter((n) => !behind.has(n.name)), sorted = new Map()
    for (const n of rest) {
      const why = APART.find(([f, name]) => f.test(`/${n.name.split('#')[0]}`) && name.test(n.name.split('#')[1]))?.[2]
      if (why) sorted.set(why, [...(sorted.get(why) ?? []), n.name])
      if (!known.has(n.name)) add({ id: `unsorted.${n.name.replace(/\.tsx?#/, '.').replace(/[^\w.-]+/g, '_').replace(/\.{2,}/g, '')}`.slice(0, 120), area: 'look', name: `A value nobody has looked at: ${n.name.split('#')[1]}`, code: [code.evidence(n.file, n.line)], form: null, reach: [], by: { open: true }, since: null })
    }
    if (wrong.length) throw new Error(`things.mjs no longer fits ${id}:\n  ${wrong.join('\n  ')}`)
    for (const [re, wants, why] of INSTEAD[id] ?? []) {
      const those = items.filter((l) => re.test(l.id) && l.wants?.some((w) => wants.includes(w)))
      if (!those.length) { wrong.push(`INSTEAD: ${re} settles nothing`); continue }
      for (const l of those) { l.wants = l.wants.filter((w) => !wants.includes(w)); if (!l.wants.length) delete l.wants; l.instead = [l.instead, why].filter(Boolean).join(' ') }
    }
    if (wrong.length) throw new Error(`things.mjs no longer fits ${id}:\n  ${wrong.join('\n  ')}`)
    const control = Control.parse({ schema: 1, museum: id, commit, hours: m.hours, qualities: QUALITIES, items })
    return { id, control, apart: [...sorted].map(([why, names]) => ({ why, names: names.sort() })), unknown: rest.length - [...sorted.values()].flat().length }
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2), take = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : undefined }, ref = take('--ref'), released = take('--released'), sort = args.includes('--apart')
  const path = args.find((a) => !a.startsWith('--'))
  if (path) {
    let made = await ledger(path, { ref, released })
    if (sort) { writeFileSync(join(OUT, made.id, 'apart.json'), `${print(made.apart)}\n`); made = await ledger(path, { ref, released }) }
    writeFileSync(join(OUT, made.id, 'control.json'), `${print(JSON.parse(JSON.stringify(made.control)))}\n`)
    const n = (f) => made.control.items.filter(f).length
    console.log(`${made.id} at ${made.control.commit.slice(0, 7)}: ${n(() => true)} lines; ${n((l) => 'record' in l.by)} in records, ${n((l) => 'value' in l.by)} as values, ${n((l) => 'none' in l.by)} with a reason, ${n((l) => 'open' in l.by)} open; ${made.apart.flatMap((a) => a.names).length} named values set apart`)
  }
  if (args.includes('--table')) { const { table } = await import('./control/table.mjs'); writeFileSync(join(ROOT, 'docs/CONTROL.md'), table()) }
}
