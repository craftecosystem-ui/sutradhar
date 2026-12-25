/** A text before and after: what went is struck out, what came is underlined, and both are said to those who do not see it. */
import { difference } from './words'

export function BeforeAfter({ before, after, lang, only }: { before: string; after: string; lang?: string; /** Without the text that went. */ only?: 'after' }) {
  const all = difference(before, after)
  if (!all.some((b) => b.kind !== 'same')) return <p className="diff" lang={lang} dir="auto">{after || <span className="mute">Empty before and after</span>}</p>
  return (
    <p className="diff" lang={lang} dir="auto">
      {all.map((b, i) => {
        if (b.kind === 'same') return <span key={i}>{b.text}</span>
        if (b.kind === 'gone' && only) return null
        // the mark ends with the word, not with the space after it
        const word = b.text.trimEnd(), space = b.text.slice(word.length) || (b.kind === 'gone' && all[i + 1]?.kind === 'new' ? ' ' : '')
        const Mark = b.kind === 'new' ? 'ins' : 'del'
        return (
          <span key={i}>
            {word ? <Mark><span className="hide" lang="en">{b.kind === 'new' ? 'Now: ' : 'Before: '}</span>{word}</Mark> : null}
            {space}
          </span>
        )
      })}
    </p>
  )
}
