/** The browser's own voice, where it has one for the language. */
export async function voiceFor(lang: string): Promise<SpeechSynthesisVoice | null> {
  if (typeof speechSynthesis === 'undefined') return null
  const find = () => speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().replace('_', '-').split('-')[0] === lang) ?? null
  if (speechSynthesis.getVoices().length) return find()
  return new Promise((ok) => {
    const t = setTimeout(() => ok(find()), 1500)
    speechSynthesis.addEventListener('voiceschanged', () => (clearTimeout(t), ok(find())), { once: true })
  })
}
export async function speak(text: string, lang: string): Promise<boolean> {
  const v = await voiceFor(lang)
  if (!v || !text.trim()) return false
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.voice = v
  u.lang = v.lang
  speechSynthesis.speak(u)
  return true
}
