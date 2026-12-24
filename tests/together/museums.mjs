/** The museums of this run: where each one's public code lies, the public commit its bundle stands on, and one record to change. */
export const MUSEUMS = {
  stone: { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough-stone.git', base: '552a658a', type: 'sculptures', content: '/api/stone/content' },
  clay: { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough-clay.git', base: '3ee7fee', type: 'artworks', content: '/api/content' },
  'hand-block': { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough.git', base: '9edb513', type: 'artworks', content: '/api/content' },
}
export const OFFICE = 'https://sutradhar.museum.test'
export const site = (id) => `https://${id}.museum.test`
/** Who signs in. No such person exists. */
export const OWNER = 'owner@example.org'
