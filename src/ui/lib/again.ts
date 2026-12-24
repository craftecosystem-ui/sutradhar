/** Who may do what is changed only by somebody who signed in lately. The page asks for it, and the same request goes once more. */
let ask: (() => Promise<boolean>) | null = null
let open: Promise<boolean> | null = null
/** The shell says how it is asked; returns how to stop. */
export function onAgain(f: () => Promise<boolean>): () => void {
  ask = f
  return () => {
    if (ask === f) ask = null
  }
}
/** true: signed in again. Several requests at once ask only once. */
export function again(): Promise<boolean> {
  if (!ask) return Promise.resolve(false)
  open ??= ask().finally(() => {
    open = null
  })
  return open
}
