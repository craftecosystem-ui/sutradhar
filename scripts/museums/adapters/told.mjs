/** { <room>: { <language>: text } }: only what is really there in that language, not the English that stands in for it. */
export async function toldOf(rooms, langs, wordsOf) {
  const told = Object.fromEntries(rooms.map((r) => [r, {}])), english = (await wordsOf('en')).rooms
  for (const { id } of langs) {
    const words = await wordsOf(id)
    for (const r of rooms) { const s = words.rooms[r]?.about?.trim(); if (s && (id === 'en' || s !== english[r]?.about?.trim())) told[r][id] = s }
  }
  return told
}
