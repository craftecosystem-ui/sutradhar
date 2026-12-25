/** The maker's page speaks only words that an owner of the museum has allowed (src/shared/tell-words.ts). Without a link nobody is asked anything, and the page may say so in the telephone's language, or else in English. */
import { TELL, tellWords, type TellWords } from '../../shared/tell-words'

export interface Spoken { w: TellWords; lang: string }
export const TELL_LANGUAGES = Object.keys(TELL)
/** Only for pages on which nobody agrees to anything: that a link is not known, or what can still be taken back. */
export const wordsFor = (lang: string | undefined): Spoken => {
  const w = lang ? tellWords(lang) : null
  return w ? { w, lang: lang! } : { w: TELL.en, lang: 'en' }
}
