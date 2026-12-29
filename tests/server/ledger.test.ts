/** The real ledgers and the tools: each line has its tool or a reason, and ordinary sentences find the right line. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { toolOf } from '../../src/server/agent/controls'
import { rank } from '../../src/server/agent/kit/controls'
import { TOOLS } from '../../src/server/agent/tools'
import { Control, offered } from '../../src/shared/control'

const all = fs.readdirSync('museums').filter((m) => fs.existsSync(`museums/${m}/control.json`)).map((m) => Control.parse(JSON.parse(fs.readFileSync(`museums/${m}/control.json`, 'utf8')))), of = (m: string) => all.find((c) => c.museum === m)!.items

test('every line that can be changed today has its tool, or is a person’s', () => {
  assert.equal(all.length, 4)
  for (const c of all) for (const l of c.items) {
    const t = toolOf(l)
    if (offered(l) && !l.people) assert.ok(TOOLS.some((x) => x.name === t && x.routes.includes('POST /museums/:m/changes')), `${c.museum} ${l.id}`)
    else assert.equal(t, null, `${c.museum} ${l.id}`)
  }
})

test('an ordinary sentence finds the line among the first three', () => {
  for (const [m, q, id] of [
    ['stone', 'make the hall brighter', 'rooms.light'], ['stone', 'it is too dark at night', 'sky.night'], ['stone', 'a larger moon', 'sky.moon'], ['stone', 'thunder and lightning less often', 'sky.lightning'], ['stone', 'make running faster', 'walking.run'],
    ['stone', 'quieter footsteps', 'sound.steps'], ['stone', 'camera height of the eyes', 'walking.eyes'], ['stone', 'field of view', 'walking.wide'], ['stone', 'colour of the walls', 'rooms.walls'], ['stone', 'allow visitors to write comments', 'visitors.comments'],
    ['stone', 'position of a sculpture', 'sculptures.place'], ['stone', 'picture quality on slow computers', 'quality.start'], ['clay', 'a larger moon', 'sky.moon'], ['clay', 'quieter footsteps', 'sound.steps'], ['clay', 'colour of the walls', 'rooms.walls'], ['clay', 'height of the eyes', 'walking.eyes'],
    ['metal', 'remove the people outside the bell', 'rooms.figures'], ['metal', 'turn off the microphone', 'sound.echo'], ['metal', 'visitors hear their own voice', 'sound.echo'],
  ] as const) { const first = rank(of(m), q).slice(0, 3).map((l) => l.id); assert.ok(first.includes(id), `${m}, “${q}”: ${first.join(', ')}`) }
})
