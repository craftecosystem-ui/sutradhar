/**
 * Makes what Sutradhar knows of a museum from that museum's own repository, which is only read:
 *
 *   museums/<id>/manifest.json   what the museum has and reads (src/shared/manifest.ts)
 *   museums/<id>/content.json    the records its build brings, as its gate would store them: what "the museum's own" means
 *   museums/<id>/gate.mjs        its own checks in one file, with no imports
 *   museums/<id>/plan.svg        a drawing of its rooms
 *   museums/<id>/told.json       what it tells about each room by itself, in its languages, where that is read aloud (stone, metal)
 *   museums/<id>/old.json        sentences it says no more, also where a saved copy still has them (hand block, clay)
 *   museums/<id>/old-places.json where it once hung a thing and does no more, also where a saved copy still has it there (clay)
 *   museums/<id>/puts-up.json    the objects it puts up itself where no saved row has them (hand block, clay)
 *
 *   node scripts/museums/make.mjs <path to the repository> [--ref <branch>]           writes them
 *   node scripts/museums/make.mjs <path to the repository> [--ref <branch>] --check   writes nothing; ends with 1 when they are out of date
 *
 * The files of one commit are taken with `git archive`, so what lies uncommitted in the working folder plays no part. The
 * museum's own code is bundled and run, never copied by hand: a list, a limit or a room is what the code says it is. The
 * plain words around it, and what belongs to which heading, are in adapters/. The same commit gives the same bytes.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync, cpSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as esbuild from 'esbuild'
import { Manifest } from '../../src/shared/manifest.ts'
import { museumPlugin } from './bundle.mjs'
import { drawPlan } from './plan.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const OUT = resolve(HERE, '../../museums')
/** The branch a museum is made from, when no other is named, and the folders that are read. `at`: where the museum lies in a repository that holds more than it. */
const MUSEUMS = {
  'hand-block': { ref: 'main', take: ['src', 'app'], gate: true },
  clay: { ref: 'main', take: ['src', 'app'], gate: true },
  stone: { ref: 'main', take: ['src', 'app'], gate: true, told: true },
  metal: { ref: 'main', at: 'museum/', take: ['src', 'app'], gate: true, told: true },
}
/** A gate must answer the same in a browser and on a server, so its code finds neither page nor address. */
const NOWHERE = ['window', 'document', 'location', 'navigator', 'localStorage', 'sessionStorage', 'fetch']
/** Where the file that says which museum it is may be. */
const SITES = ['src/site.ts', 'museum/src/site.ts']

const git = (repo, ...args) => execFileSync('git', ['-C', repo, '-c', 'core.autocrlf=false', '-c', 'core.eol=lf', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const tryGit = (repo, ...args) => { try { return git(repo, ...args) } catch { return null } }

/** Which museum a repository holds, by its own word. */
function museumOf(repo, ref) {
  for (const at of ref ? [ref] : ['HEAD', ...new Set(Object.values(MUSEUMS).map((m) => m.ref))]) {
    for (const file of SITES) {
      const id = /\bid: '([a-z-]+)'/.exec(tryGit(repo, 'show', `${at}:${file}`) ?? '')?.[1]
      if (id && MUSEUMS[id]) return id
    }
  }
  throw new Error(`${repo} is not one of the museums known here (${Object.keys(MUSEUMS).join(', ')}).`)
}

/** Keys in one order, numbers without the dust of floating point, nothing undefined. */
const tidy = (v) => {
  if (Array.isArray(v)) return v.map(tidy)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, tidy(x)]))
  return typeof v === 'number' ? Math.round(v * 1e6) / 1e6 + 0 : v
}
/** As JSON.stringify would (what is undefined is left out), with one entry a line where it is short, so that a change can be read in a diff and the file stays small. */
export function print(v, indent = '') {
  const flat = JSON.stringify(v)
  if (v === null || typeof v !== 'object' || flat.length + indent.length <= 160) return flat
  const more = `${indent} `
  const inside = Array.isArray(v) ? v.map((x) => more + print(x, more)) : Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${more}${JSON.stringify(k)}: ${print(x, more)}`)
  const [a, b] = Array.isArray(v) ? '[]' : '{}'
  return `${a}\n${inside.join(',\n')}\n${indent}${b}`
}

/** Files of the commit, for finding the line that reads something. */
function reader(root, at = '') {
  const files = []
  const go = (d) => { for (const e of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${e.name}` : e.name; if (e.isDirectory()) { if (e.name !== '.sutradhar') go(p) } else if (/\.(ts|tsx|mjs)$/.test(e.name)) files.push(p) } }
  go('')
  files.sort()
  const lines = new Map(), used = new Set()
  const read = (f) => { if (!lines.has(f)) lines.set(f, readFileSync(join(root, f), 'utf8').split('\n')); return lines.get(f) }
  const evidence = (file, i) => { used.add(file); return { file: at + file, line: i + 1, text: read(file)[i].trim().slice(0, 200) } }
  const comment = (l) => /^\s*(\*|\/\/|\/\*)/.test(l)
  return {
    used,
    /** The first line of `file` that holds `text`. A museum that no longer has it needs a new look, so this stops everything. */
    at(file, text) {
      const i = existsSync(join(root, file)) ? read(file).findIndex((l) => l.includes(text) && !comment(l)) : -1
      if (i < 0) throw new Error(`${file} no longer holds “${text}”: look at it again and mend scripts/museums/adapters.`)
      return evidence(file, i)
    },
    /** The first line under `dirs` that matches, or null. `having`: only in files that also hold one of these. */
    find(pattern, { dirs = ['src/museum', 'app'], not = /\/(config|i18n|staff|api|debug|content)\/|propSchemas|\.test\./, having } = {}) {
      const re = new RegExp(pattern)
      for (const f of files) {
        if (!dirs.some((d) => f.startsWith(`${d}/`)) || not.test(f)) continue
        const l = read(f)
        if (having && !l.some((x) => having.some((h) => x.includes(h)))) continue
        const i = l.findIndex((x) => re.test(x) && !comment(x))
        if (i >= 0) return evidence(f, i)
      }
      return null
    },
  }
}

/** Everything about one commit of a museum, as the files would be written. */
export async function make(path, { ref: wanted, commit: pinned } = {}) {
  const repo = resolve(path)
  const id = museumOf(repo, pinned ?? wanted), m = MUSEUMS[id], ref = wanted ?? m.ref
  const commit = git(repo, 'rev-parse', `${pinned ?? ref}^{commit}`)
  const tmp = mkdtempSync(join(tmpdir(), 'sutradhar-museum-')), root = join(tmp, 'at')
  try {
    mkdirSync(root)
    git(repo, 'archive', '--format=tar', '-o', join(tmp, 'at.tar'), commit, ...m.take.map((d) => (m.at ?? '') + d))
    execFileSync('tar', ['-xf', '../at.tar'], { cwd: root }) // a plain name: some tars take "C:" for another machine
    // the adapters find every museum at the top
    if (m.at) { for (const d of m.take) renameSync(join(root, m.at, d), join(root, d)); rmSync(join(root, m.at.split('/')[0]), { recursive: true, force: true }) }
    cpSync(join(HERE, 'adapters'), join(root, '.sutradhar'), { recursive: true })
    const inputs = new Set()
    const bundle = async (entry, extra, words = false) => {
      const r = await esbuild.build({
        absWorkingDir: root, entryPoints: [`.sutradhar/${entry}`], bundle: true, write: false, metafile: true, format: 'esm', platform: 'neutral', target: 'es2023',
        charset: 'utf8', legalComments: 'none', banner: { js: 'const NO_ENV = {}' }, logLevel: 'silent', loader: { '.css': 'empty' }, define: { __MUSEUM__: JSON.stringify(id), __COMMIT__: JSON.stringify(commit), 'process.env': 'NO_ENV', 'import.meta.env': 'NO_ENV', ...Object.fromEntries(NOWHERE.map((n) => [n, 'undefined'])) }, plugins: [museumPlugin(root, inputs, words)], ...extra,
      })
      // what really went in: a module of which nothing was used does not count
      for (const [f, x] of Object.entries(Object.values(r.metafile.outputs)[0].inputs)) if (x.bytesInOutput > 0 && !f.includes('.sutradhar') && !f.includes(':')) inputs.add(f)
      return r.outputFiles[0].text
    }
    const files = {}
    let gate = null
    if (m.gate) {
      files['gate.mjs'] = `// Made by scripts/museums/make.mjs from ${id}'s own code at ${commit}. Do not edit: change the museum, then make it again.\n${await bundle(`gate-${id}.mjs`)}`
      writeFileSync(join(tmp, 'gate.mjs'), files['gate.mjs'])
      gate = (await import(pathToFileURL(join(tmp, 'gate.mjs')).href)).default
    }
    writeFileSync(join(tmp, 'facts.mjs'), await bundle(`facts-${id}.mjs`))
    const { default: facts } = await import(pathToFileURL(join(tmp, 'facts.mjs')).href)
    const look = reader(root, m.at)
    const { content, ...known } = facts({ ...look, root: basename(root) })
    for (const f of look.used) inputs.add(f)
    if (m.told) {
      writeFileSync(join(tmp, 'told.mjs'), await bundle(`told-${id}.mjs`, {}, true))
      const { default: told } = await import(pathToFileURL(join(tmp, 'told.mjs')).href), all = await told()
      files['told.json'] = `${print(Object.fromEntries(known.rooms.map((r) => [r.id, all[r.id]])))}\n`
    }
    if (existsSync(join(root, 'src/museum/content/oldTexts.ts'))) {
      writeFileSync(join(tmp, 'old.mjs'), await bundle('old-gallery.mjs'))
      const old = await import(pathToFileURL(join(tmp, 'old.mjs')).href)
      files['old.json'] = `${print(old.default)}\n`
      if (old.places) files['old-places.json'] = `${print(old.places)}\n`
      writeFileSync(join(tmp, 'puts-up.mjs'), await bundle('puts-up.mjs'))
      files['puts-up.json'] = `${print((await import(pathToFileURL(join(tmp, 'puts-up.mjs')).href)).default)}\n`
    }
    const digest = createHash('sha256')
    for (const f of [...inputs].sort()) digest.update(f).update('\0').update(readFileSync(join(root, f))).update('\0')
    const repository = (tryGit(repo, 'remote', 'get-url', 'origin') ?? basename(repo)).replace(/^.*[/:]([^/]+\/[^/]+?)(\.git)?$/, '$1')
    // the small pictures of the rooms are ours (rooms.py)
    known.rooms = known.rooms?.map((r) => (existsSync(join(HERE, `../../public/sutradhar/museums/rooms/${id}/${r.id}.jpg`)) ? { ...r, picture: `/sutradhar/museums/rooms/${id}/${r.id}.jpg` } : r))
    const plan = known.rooms?.length ? drawPlan(known) : null
    if (plan) files['plan.svg'] = plan.svg
    const manifest = Manifest.parse(tidy({ schema: 1, id, ...known, source: { repository, ref, commit, digest: digest.digest('hex') }, ...(plan ? { plan: { picture: 'plan.svg', box: plan.box } } : {}) }))
    files['manifest.json'] = `${print(tidy(manifest))}\n`
    if (content) files['content.json'] = `${print(JSON.parse(JSON.stringify(content)))}\n`
    return { id, ref, commit, files, manifest, content, gate, inputs: [...inputs].sort().map((f) => (m.at ?? '') + f) }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

/** Is what lies in museums/<id> still what the museum's repository gives? */
export async function check(path, options = {}) {
  const now = await make(path, options), dir = join(OUT, now.id)
  if (!existsSync(join(dir, 'manifest.json'))) return { ok: false, id: now.id, says: [`museums/${now.id} has not been made yet.`] }
  const had = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')).source, says = []
  const moved = had.commit !== now.commit
  if (!moved && had.digest !== now.manifest.source.digest) return { ok: false, id: now.id, says: ['The scripts now read other files of the same commit. Make them again.'] }
  if (moved) {
    const n = tryGit(path, 'rev-list', '--count', `${had.commit}..${now.commit}`)
    const changed = (tryGit(path, 'diff', '--name-only', had.commit, now.commit) ?? '').split('\n').filter((f) => now.inputs.includes(f))
    says.push(`${now.ref} has moved on from ${had.commit.slice(0, 7)} to ${now.commit.slice(0, 7)}${n ? ` (${n} commits)` : ''}.`)
    if (had.digest === now.manifest.source.digest) says.push('None of the files the manifest and the gate are made from has changed.')
    else says.push(`Changed among the files they are made from: ${changed.join(', ') || 'files that were not used before'}.`)
  }
  // the same but for the number of the commit and the digest: then nothing Sutradhar shows or refuses is different
  const plain = (s) => s.replaceAll(had.commit, '').replaceAll(now.commit, '').replaceAll(had.digest, '').replaceAll(now.manifest.source.digest, '')
  const differ = Object.entries(now.files).filter(([f, text]) => !existsSync(join(dir, f)) || plain(readFileSync(join(dir, f), 'utf8')) !== plain(text)).map(([f]) => f)
  if (differ.length) says.push(`Out of date: ${differ.join(', ')}. Make them again.`)
  return { ok: !differ.length, id: now.id, says: says.length ? says : [`museums/${now.id} is what ${now.ref} gives (${now.commit.slice(0, 7)}).`] }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2), r = args.indexOf('--ref'), ref = r >= 0 ? args.splice(r, 2)[1] : undefined, k = args.indexOf('--commit'), commit = k >= 0 ? args.splice(k, 2)[1] : undefined
  const only = args.includes('--check'), path = args.find((a) => !a.startsWith('--'))
  if (!path) { console.error('node scripts/museums/make.mjs <path to a museum\'s repository> [--ref <branch>] [--commit <one of it>] [--check]'); process.exit(2) }
  if (only) {
    const c = await check(path, { ref, commit })
    console.log(c.says.join('\n'))
    process.exitCode = c.ok ? 0 : 1
  } else {
    const made = await make(path, { ref, commit }), dir = join(OUT, made.id)
    mkdirSync(dir, { recursive: true })
    for (const [f, text] of Object.entries(made.files)) writeFileSync(join(dir, f), text)
    const m = made.manifest
    console.log(`${made.id} at ${made.commit.slice(0, 7)} (${made.ref}): ${m.types.length} types, ${m.types.reduce((n, t) => n + t.fields.length, 0)} fields, ${m.rooms.length} rooms, ${m.doors.length} doors, ${m.stands.length} stands, ${m.settings.length} settings, ${m.leftOver.length} left over`)
    for (const [f, text] of Object.entries(made.files)) console.log(`  ${f} ${Math.round(Buffer.byteLength(text) / 1024)} KB`)
  }
}
