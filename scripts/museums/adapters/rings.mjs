const area = (r) => r.reduce((a, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return a + x * v - u * z }, 0)
/** A ring of a room's outline: pieces run one way round, holes the other (the rule "nonzero"). */
export const wound = (ring, hole = false) => (area(ring) > 0 === !hole ? ring : [...ring].reverse())
