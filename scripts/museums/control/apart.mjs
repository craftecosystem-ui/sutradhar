/**
 * Named values in the museums' code that nobody would want to set, and why. ledger.mjs walks every named value; one that is
 * neither behind a line of things.mjs nor here becomes an open line of its own, so that a museum cannot grow unseen.
 * [files, names, reason]; the first that fits holds.
 */
export const APART = [
  [/\/server\/|\/api\/|(^|\/)app\/media\//, /./, 'Limits, names of tables and rules of the server: they keep content and visitors safe.'],
  [/\.(ts|tsx)$/, /(^|_)(KEY|CSS|VS|FS|VERT|FRAG|GLSL|HEAD|NOISE|DECLS)$|^(K_|STORE_KEY|CSS|VERT|FRAG)|^(dynamic|runtime|revalidate|viewport)$/, 'Names of what is kept on the visitor’s device, and small programs for the graphics chip.'],
  [/\.(ts|tsx)$/, /^[a-z]/, 'What the program remembers while it runs.'],
  [/\/(models|architecture|making|materials|exhibits|furniture|amenities|deepzoom|games)\//, /./, 'Shape and matter of things that are drawn by code: their measures fit each other.'],
  [/\/world\/|design\/plan|\/config\/(layout|satellites|museum|plan|grandObjects|spectacleObjects|.*generated|objects|exhibits|sourced|workshop)/, /./, 'Places and measures of the building and its fittings, from which the light is drawn beforehand.'],
  [/\/(analytics|live|live-visitors|share|staff|debug|utils|xr)\//, /./, 'How messages, codes and devices are handled; what a person could want of it has its own line.'],
  [/\/(engine|lighting|effects|navigation|interaction|aloft|sutradhar)\//, /./, 'Measures of the engine: how soon, how near, how many. What they are for has its own line.'],
  [/\/(sound|media|sky)\//, /./, 'How a sound or the sun is reckoned. Loudness, echo and hour have their own lines.'],
  [/\/(i18n|content)\//, /./, 'Words and rules for them; the words themselves are under Languages and at each work.'],
  [/\/(ui|closer|tour|trail|spectacle|market|a11y)\//, /./, 'Measures and drawings of the panels.'],
  [/(^|\/)app\/|src\/App|next\.config|office\.ts|visits\.ts|site\.ts/, /./, 'Names of pages and parts of their addresses.'],
  [/(^|\/)scripts\//, /./, 'Checks of the workshop on what it builds; the museum never runs them.'],
  [/\/config\//, /./, 'Lists the museum brings itself: each entry is a record on Content.'],
]
