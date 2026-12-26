/** The museums of this run: where each one's public code lies, and one kind of record to change. What is built is `main`: what is released. */
export const MUSEUMS = {
  stone: { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough-stone.git', type: 'sculptures', content: '/api/stone/content', slow: 3, unmeasured: 'on the machine of a run 7 to 75 seconds passed from one frame to the next (main of 26 December 2026), also with drawing left out, and a room is measured from ten frames in ten seconds; it has no graphics card, and stone is measured on real cards elsewhere. Clay and hand block, tried here, carry the same code' },
  clay: { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough-clay.git', type: 'artworks', content: '/api/content' },
  'hand-block': { repository: 'https://github.com/craftecosystem-ui/virtual-walkthrough.git', type: 'artworks', content: '/api/content' },
}
export const OFFICE = 'https://sutradhar.museum.test'
export const site = (id) => `https://${id}.museum.test`
/** Who signs in. No such person exists. */
export const OWNER = 'owner@example.org'
