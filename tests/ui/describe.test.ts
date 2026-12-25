import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ContentType } from '../../src/shared/manifest'
import { pictureFor, placesOf, untold } from '../../src/ui/lib/describe'

const f = (path: string, x: object = {}) => ({ path, label: path, group: 'Words', control: 'text', ...x })
const t = { id: 'works', picturePath: 'image', fields: [f('closeUp', { control: 'file', accept: 'image' }), f('image', { control: 'file', accept: 'image' }), f('alt'), f('photos', { control: 'list' }), f('photos[].src', { control: 'file', accept: 'image' }), f('photos[].alt'), f('film', { control: 'file', accept: 'video' })] } as unknown as ContentType

test('words for a picture belong to the picture at the same level, the one of the lists first', () => {
  const item = { image: '/a.jpg', closeUp: '/b.jpg', photos: [{ src: '/1.jpg', alt: 'One' }, { src: '/2.jpg' }, {}] }
  assert.equal(pictureFor(t, item, 'alt'), '/a.jpg')
  assert.equal(pictureFor(t, item, 'photos[1].alt'), '/2.jpg')
  assert.deepEqual(placesOf(item, 'photos[].alt'), ['photos[0].alt', 'photos[1].alt', 'photos[2].alt'])
  // what has words, and what has no picture, is not asked for
  assert.deepEqual(untold(t, item), ['alt', 'photos[1].alt'])
  assert.deepEqual(untold(t, { image: '/a.jpg', alt: ' ' }), ['alt'])
  assert.deepEqual(untold(t, null), [])
})
