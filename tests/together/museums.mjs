/** The museums of this run: where each one's public code lies, and one kind of record to change. What is built is `main`: what is released. */
export const MUSEUMS = {
  stone: { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough-stone.git', type: 'sculptures', content: '/api/stone/content', slow: 3, unmeasured: 'without a graphics card a picture of it takes 7 to 75 seconds, and its rooms are measured from ten pictures in ten seconds; clay and hand block carry the same code' },
  clay: { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough-clay.git', type: 'artworks', content: '/api/content' },
  'hand-block': { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough.git', type: 'artworks', content: '/api/content' },
}
export const OFFICE = 'https://sutradhar.museum.test'
export const site = (id) => `https://${id}.museum.test`
/** Who signs in. No such person exists. */
export const OWNER = 'owner@example.org'
