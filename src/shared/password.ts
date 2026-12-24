/** One rule for the page and the server: long enough, and not one that is tried first. No rules about signs: they make passwords worse, not better. */
export const LEAST = 12, MOST = 200

/** What those who guess try first, in the lengths we allow, and what is made by repeating or counting. */
const WORDS = ['password', 'passw0rd', 'qwerty', 'qwertyuiop', 'asdfgh', 'zxcvbn', 'letmein', 'welcome', 'iloveyou', 'admin', 'administrator', 'changeme', 'secret', 'login', 'master', 'dragon', 'monkey', 'football', 'cricket', 'sunshine', 'princess', 'india', 'bharat', 'krishna', 'ganesh', 'jaishreeram', 'omnamahshivaya', 'museum', 'sutradhar', 'craft', 'user', 'test', 'guest', 'google', 'gmail', 'hello', 'abc', 'qaz', 'wsx', 'edc', 'my', 'is', 'the', 'new', 'and', 'love', 'pass', 'word', 'iitkgp', 'iit', 'kgp']
const LIKE: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' }
const ROWS = ['abcdefghijklmnopqrstuvwxyz', 'qwertyuiopasdfghjklzxcvbnm', '01234567890123456789', '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p', 'q1w2e3r4t5y6u7i8o9p0']
const inRow = (s: string) => ROWS.some((r) => r.includes(s) || [...r].reverse().join('').includes(s))

/** How many letters are left when known words, repetitions and rows of keys are taken out. */
function rest(password: string, own: readonly string[]): number {
  let s = password.toLowerCase()
  for (const w of own) if (w.length >= 3) s = s.replaceAll(w, '\u0001')
  // as it is, and with the usual signs in place of letters
  const plain = s.replace(/[013457@$!]/g, (c) => LIKE[c])
  let best = s.length
  for (let t of [s, plain]) {
    for (const w of [...WORDS].sort((a, b) => b.length - a.length)) t = t.replaceAll(w, '\u0001')
    let n = 0
    for (let i = 0; i < t.length; ) {
      let k = 1
      if (t[i] !== '\u0001') { while (i + k < t.length && t[i + k] === t[i]) k++; if (k < 3) { k = 1; while (i + k < t.length && inRow(t.slice(i, i + k + 1))) k++; if (k < 4) k = 1 } }
      n++
      i += k
    }
    // the same piece again and again
    const m = /^(.{1,12}?)\1+$/.exec(t)
    best = Math.min(best, m ? Math.min(n, m[1].length) : n)
  }
  return best
}
export interface Strength { ok: boolean; level: 0 | 1 | 2 | 3; words: string }
/** `about`: the address and name, which are guessed first of all. */
export function strengthOf(password: string, about: readonly string[] = []): Strength {
  const n = [...password].length
  if (n < LEAST) return { ok: false, level: 0, words: n ? `Too short: ${LEAST} letters or signs at least, ${LEAST - n} more.` : `${LEAST} letters or signs at least. A few words in a row are good.` }
  if (n > MOST) return { ok: false, level: 0, words: `Too long: ${MOST} at most.` }
  const own = about.flatMap((a) => a.toLowerCase().split(/[^\p{L}\p{N}]+/u)), left = rest(password, own)
  if (left < 6) return { ok: false, level: 0, words: 'This is one of those that are guessed first. Take words that do not belong together.' }
  return left < 12 ? { ok: true, level: 1, words: 'Good enough. Longer is better.' } : left < 18 ? { ok: true, level: 2, words: 'Good.' } : { ok: true, level: 3, words: 'Very good.' }
}
