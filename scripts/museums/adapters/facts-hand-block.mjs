import { galleryFacts, without } from './facts-gallery.mjs'

export default function facts(look) {
  const { site, leftOver, ...f } = without(galleryFacts(look, { outdoors: (z) => z.id === 'courtyard' }), 'own')
  return {
    name: site.defaultExhibitionTitle, names: { short: site.shortName, full: site.name }, craft: 'Hand block printing', state: 'live', address: 'https://hand-block-museum.vercel.app',
    levels: [{ id: 'ground', name: 'Ground floor', y: 0 }], ...f,
    leftOver: [...leftOver, { what: 'Hour of the day, weather, music', why: 'The museum fixes them in its code or lets each visitor choose; it reads none of them from what is stored.' }, { what: 'How long visits are counted', why: 'It is kept in the shared table “meta”, with the museum’s own studio, and does not change what visitors see.' }],
  }
}
