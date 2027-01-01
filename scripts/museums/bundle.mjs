/**
 * How a museum's own code gets into a gate: as it is, with these exceptions, each of which takes away a machine the
 * check does not need and none of which changes a rule.
 *
 *   Request handlers (src/server/handlers) hold the rules between "read the body" and "write the row". They are bundled
 *   with "async" and "await" taken out, on a pretended server that keeps the row instead of writing it (adapters/server.mjs).
 *   Everything else under src/server except util.ts is that pretended server.
 *   ItemEditor.tsx is a React page; the one function in it that says what may not be saved is lifted out by its name.
 *   A few functions that a module keeps to itself are given a way out (OPENED).
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

/** Taken whole, up to the closing brace at the margin. */
const LIFTED = {
  'src/admin/pages/content/ItemEditor.tsx': { names: ['validate', 'refWarnings'], head: "import { getPath, surfaceRange, surfaceWarning, type FieldDef } from '../../fields'\nimport { isBlank } from './model'\ntype ContentRefs = { exists(target: string, id: string): boolean | null }\n" },
}
const OPENED = { 'src/museum/content/content.ts': ['placeable', 'bundledWins', 'RETIRED_IDS'], 'src/museum/content/giveWay.ts': ['OLD_PLACES'] }

/** `words`: also the words of the other languages, which the museum fetches only when a visitor asks; but not the labels of its works. */
export function museumPlugin(root, inputs, words = false) {
  const rel = (p) => relative(root, p).replaceAll('\\', '/')
  const file = (from, to) => {
    const p = join(from, to)
    for (const e of ['', '.ts', '.tsx', '.mjs', '.json', '/index.ts', '/index.tsx']) if (existsSync(p + e) && statSync(p + e).isFile()) return p + e
    return null
  }
  return {
    name: 'museum',
    setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => {
        if (a.kind === 'entry-point') return undefined
        // fetched by the museum only when a visitor asks for it (the words of another language)
        if (a.kind === 'dynamic-import' && !(words && a.path.startsWith('.') && !a.path.endsWith('/labels'))) return { path: a.path, namespace: 'package', sideEffects: false }
        const own = join(root, '.sutradhar')
        if (!a.path.startsWith('.')) return a.path === 'zustand' ? { path: join(own, 'zustand.mjs'), sideEffects: false } : { path: a.path, namespace: 'package', sideEffects: false }
        const path = file(a.resolveDir, a.path)
        if (!path) return undefined
        const r = rel(path)
        if (r.startsWith('src/server/') && !r.startsWith('src/server/handlers/') && r !== 'src/server/util.ts') return { path: join(own, 'server.mjs'), sideEffects: false }
        return { path, sideEffects: false }
      })
      if (words) b.onLoad({ filter: /\/labels$/, namespace: 'package' }, () => ({ contents: 'export const stringsOf = () => ({})' }))
      // React and the like are imported at the head of modules of which only a list or a rule is used
      b.onLoad({ filter: /.*/, namespace: 'package' }, () => ({ contents: 'module.exports = new Proxy({}, { get: () => () => undefined })' }))
      // a plan that reads a list from beside itself gets it bundled
      b.onLoad({ filter: /plan\.mjs$/ }, ({ path }) => {
        const names = [], text = readFileSync(path, 'utf8').replace(/JSON\.parse\(fs\.readFileSync\(new URL\('(\.\/[\w-]+\.json)', import\.meta\.url\), 'utf8'\)\)/g, (_, f) => `__beside${names.push(f)}`)
        return { contents: names.map((f, i) => `import __beside${i + 1} from '${f}'\n`).join('') + text, loader: 'js', resolveDir: dirname(path) }
      })
      b.onLoad({ filter: /\.(ts|tsx)$/ }, ({ path }) => {
        const r = rel(path)
        let text = readFileSync(path, 'utf8')
        const loader = r.endsWith('x') ? 'tsx' : 'ts'
        if (r.startsWith('src/server/handlers/')) text = text.replace(/\b(async|await) /g, '')
        else if (LIFTED[r]) {
          const { names, head } = LIFTED[r]
          text = head + names.map((n) => { const a = text.indexOf(`\nfunction ${n}(`), z = text.indexOf('\n}\n', a); if (a < 0 || z < 0) throw new Error(`${r} no longer has a function “${n}”.`); return `export ${text.slice(a + 1, z + 3)}` }).join('\n')
          inputs.add(r)
          return { contents: text, loader: 'ts', resolveDir: dirname(path) }
        }
        if (OPENED[r]) { const free = OPENED[r].filter((n) => new RegExp(`^(const|function) ${n}\\b`, 'm').test(text)); if (free.length) text += `\nexport { ${free.join(', ')} }\n` }
        return { contents: text, loader, resolveDir: dirname(path) }
      })
    },
  }
}
