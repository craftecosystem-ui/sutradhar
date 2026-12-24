/** In place of zustand: a store that nothing watches. Modules make theirs when they are loaded. */
export const create = (make) => {
  let s
  const set = (v) => { s = { ...s, ...(typeof v === 'function' ? v(s) : v) } }
  const use = (pick) => (pick ? pick(s) : s)
  s = (make ?? ((f) => create(f)))(set, () => s, use)
  return Object.assign(use, { getState: () => s, setState: set, subscribe: () => () => {} })
}
