/** What the stone museum tells about each room by itself, in each of its languages. */
import { LANGS, wordsOf } from '../src/stone/i18n/core'
import { ZONES } from '../src/stone/world/plan'
import { toldOf } from './told.mjs'

export default () => toldOf(ZONES.map((z) => z.id), LANGS, wordsOf)
