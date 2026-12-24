/** Speech into words, where the browser can. Chrome sends the sound to Google for it, so it starts only when asked. */
interface Heard { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>; resultIndex: number }
interface Ear { lang: string; continuous: boolean; interimResults: boolean; onresult: ((e: Heard) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null; start(): void; stop(): void }
type Win = { SpeechRecognition?: new () => Ear; webkitSpeechRecognition?: new () => Ear }
const Kind = () => (typeof window === 'undefined' ? undefined : ((window as unknown as Win).SpeechRecognition ?? (window as unknown as Win).webkitSpeechRecognition))
export const canListen = () => !!Kind()
export function listen(onWords: (s: string) => void, onEnd: (wrong?: string) => void): () => void {
  const K = Kind()
  if (!K) {
    onEnd('This browser cannot turn speech into words.')
    return () => undefined
  }
  const e = new K()
  let wrong: string | undefined
  e.lang = 'en-IN'
  e.continuous = true
  e.interimResults = false
  e.onresult = (r) => {
    for (let i = r.resultIndex; i < r.results.length; i++) if (r.results[i].isFinal) onWords(r.results[i][0].transcript.trim())
  }
  e.onerror = (x) => {
    wrong = x.error === 'not-allowed' ? 'The browser did not allow the microphone.' : x.error === 'no-speech' ? 'Nothing was heard.' : 'The speech could not be read.'
  }
  e.onend = () => onEnd(wrong)
  e.start()
  return () => e.stop()
}
