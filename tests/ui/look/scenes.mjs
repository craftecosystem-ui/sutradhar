/** What is photographed. `act` brings the page into a state; `test` proves that a control does what it says, on the real API. */
export const scenes = [
  { name: 'signin', at: '/signin' },
  { name: 'museums', at: '/', test: async ({ fill, has }) => { await fill('Find a museum', 'zzz'); await has('0 of') } },
  { name: 'search', at: '/', act: async ({ page, wait }) => { await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control'); await wait(400) } },
]
