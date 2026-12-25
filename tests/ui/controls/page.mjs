/** node page.mjs <folder>: the page of all controls as one folder of plain files, that opens without a server. */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(import.meta.dirname, '../../..'), out = path.resolve(process.argv[2] ?? 'out-controls')
fs.mkdirSync(out, { recursive: true })
await build({
  stdin: { contents: `import { createRoot } from 'react-dom/client'\nimport { Gallery } from './src/ui/controls/Gallery'\nimport { Toasts } from './src/ui/controls/Toast'\ncreateRoot(document.getElementById('all')).render(<Toasts><main><h1 className="hide">Controls</h1><Gallery /></main></Toasts>)`, resolveDir: root, loader: 'tsx' },
  bundle: true, jsx: 'automatic', outfile: out + '/page.js', define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none', logLevel: 'warning',
})
const layout = fs.readFileSync(root + '/app/layout.tsx', 'utf8')
const sheets = [...layout.matchAll(/styles\/([\w-]+\.css)'/g)].map((m) => m[1])
const css = [...sheets, 'gallery.css'].map((f) => fs.readFileSync(`${root}/src/ui/styles/${f}`, 'utf8')).join('\n').replaceAll('/sutradhar/fonts/', pathToFileURL(root + '/public/sutradhar/fonts').href + '/')
fs.writeFileSync(out + '/page.css', css)
// ?theme=dark&density=close&dir=rtl
fs.writeFileSync(out + '/index.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Controls</title><link rel="stylesheet" href="page.css"><script>const q = new URLSearchParams(location.search), h = document.documentElement; for (const k of ['theme', 'density', 'text', 'contrast']) if (q.get(k)) h.dataset[k] = q.get(k); if (q.get('dir')) h.dir = q.get('dir'); if (q.get('size')) h.style.fontSize = q.get('size') + 'px'</script><body><div id="all"></div><script src="page.js"></script></body></html>`)
console.log(pathToFileURL(out + '/index.html').href)
