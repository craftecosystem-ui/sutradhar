/** What the metal museum tells about each room by itself, in each of its languages. */
import { LANGS, wordsOf } from '../src/metal/i18n/core'
import { NAMES } from '../src/metal/world/base'
import { toldOf } from './told.mjs'

export default () => toldOf(Object.keys(NAMES), LANGS, wordsOf)
