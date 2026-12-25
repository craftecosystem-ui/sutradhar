/** Needs the museums' own repositories beside this one; where they are not (a runner), there is nothing to make from. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { manifestOf, urlOf, type MuseumId } from './read'

interface Made { id: string; files: Record<string, string> }
const at = '../../scripts/museums/make.mjs'
const { make } = (await import(at)) as { make: (path: string, o: { commit: string }) => Promise<Made> }
const REPOS: Record<MuseumId, string> = { 'hand-block': 'virtual-walkthrough', clay: 'virtual-walkthrough-clay', stone: 'virtual-walkthrough-stone', metal: 'virtual-walkthrough-metal' }

for (const [id, name] of Object.entries(REPOS)) {
  const repo = fileURLToPath(new URL(`../../../${name}`, import.meta.url))
  const { commit } = manifestOf(id).source!
  const has = () => { try { execFileSync('git', ['-C', repo, 'cat-file', '-e', `${commit}^{commit}`], { stdio: 'ignore' }); return true } catch { return false } }
  test(`${id}: made again from the same commit, every file has the same bytes`, { skip: !(existsSync(repo) && has()) && 'its repository, or this commit of it, is not here' }, async () => {
    const made = await make(repo, { commit })
    assert.equal(made.id, id)
    for (const [f, text] of Object.entries(made.files)) assert.ok(readFileSync(urlOf(`${id}/${f}`), 'utf8') === text, `${id}/${f} differs`)
  })
}
