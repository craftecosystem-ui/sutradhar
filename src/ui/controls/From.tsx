'use client'
/** "Comes from": who gives a value while nobody set it here, and the way back to that. */
export interface Source {
  /** "the room", "the museum", "the stand": empty when nothing stands behind the value. */
  from: string
  /** What it would be there, in words; left out when it depends on something the CMS cannot know. */
  usual?: string
  own: boolean
  /** Left out: it cannot be taken back here. */
  onBack?: () => void
}
export function From({ from, usual, own, onBack, label }: Source & { label: string }) {
  if (!from) return null
  return (
    <div className="from">
      <span>{own ? `Set here.${usual === undefined ? '' : ` From ${from}: ${usual}`}` : `Comes from ${from}${usual === undefined ? '' : ': ' + usual}`}</span>
      {own && onBack ? (
        <button type="button" className="word" aria-label={`Use the value from ${from} for ${label}`} onClick={onBack}>
          Use that value
        </button>
      ) : null}
    </div>
  )
}
export const NotRead = () => <span className="mute small">Not read by this museum yet</span>
