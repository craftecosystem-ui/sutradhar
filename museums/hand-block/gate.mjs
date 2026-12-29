// Made by scripts/museums/make.mjs from hand-block's own code at e50d7405a27e1c9bbf75fa58a84ba1119eb2ef8c. Do not edit: change the museum, then make it again.
const NO_ENV = {}

// src/museum/i18n/languages.ts
var LANGUAGES = [
  { id: "en", name: "English", native: "English", tag: "en-IN", script: "Latn", digits: "latn", dir: "ltr", draft: false, shown: true },
  { id: "as", name: "Assamese", native: "অসমীয়া", tag: "as-IN", script: "Beng", digits: "beng", dir: "ltr", draft: true, shown: true },
  { id: "bn", name: "Bengali", native: "বাংলা", tag: "bn-IN", script: "Beng", digits: "beng", dir: "ltr", draft: true, shown: true },
  { id: "brx", name: "Bodo", native: "बर’", tag: "brx-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "doi", name: "Dogri", native: "डोगरी", tag: "doi-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "gu", name: "Gujarati", native: "ગુજરાતી", tag: "gu-IN", script: "Gujr", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "hi", name: "Hindi", native: "हिन्दी", tag: "hi-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "kn", name: "Kannada", native: "ಕನ್ನಡ", tag: "kn-IN", script: "Knda", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "ks", name: "Kashmiri", native: "کٲشُر", tag: "ks-Arab-IN", script: "Arab", digits: "latn", dir: "rtl", draft: true, shown: true },
  { id: "kok", name: "Konkani", native: "कोंकणी", tag: "kok-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "mai", name: "Maithili", native: "मैथिली", tag: "mai-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "ml", name: "Malayalam", native: "മലയാളം", tag: "ml-IN", script: "Mlym", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "mni", name: "Manipuri", native: "ꯃꯤꯇꯩꯂꯣꯟ", tag: "mni-Mtei-IN", script: "Mtei", digits: "mtei", dir: "ltr", draft: true, shown: true },
  { id: "mr", name: "Marathi", native: "मराठी", tag: "mr-IN", script: "Deva", digits: "deva", dir: "ltr", draft: true, shown: true },
  { id: "ne", name: "Nepali", native: "नेपाली", tag: "ne-IN", script: "Deva", digits: "deva", dir: "ltr", draft: true, shown: true },
  { id: "or", name: "Odia", native: "ଓଡ଼ିଆ", tag: "or-IN", script: "Orya", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", tag: "pa-Guru-IN", script: "Guru", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "sa", name: "Sanskrit", native: "संस्कृतम्", tag: "sa-IN", script: "Deva", digits: "deva", dir: "ltr", draft: true, shown: true },
  { id: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", tag: "sat-Olck-IN", script: "Olck", digits: "olck", dir: "ltr", draft: true, shown: true },
  { id: "sd", name: "Sindhi", native: "سنڌي", tag: "sd-Arab-IN", script: "Arab", digits: "latn", dir: "rtl", draft: true, shown: true },
  { id: "ta", name: "Tamil", native: "தமிழ்", tag: "ta-IN", script: "Taml", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "te", name: "Telugu", native: "తెలుగు", tag: "te-IN", script: "Telu", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "ur", name: "Urdu", native: "اردو", tag: "ur-IN", script: "Arab", digits: "latn", dir: "rtl", draft: true, shown: true }
];
var isLanguage = (v) => LANGUAGES.some((l) => l.id === v);
var OTHERS = LANGUAGES.filter((l) => l.id !== "en");

// src/museum/config/frames.ts
var FRAME_STYLES = {
  frameless: {
    frameWidth: 0,
    frameDepth: 0,
    matWidth: 0,
    recess: 0,
    material: "none",
    color: "#ffffff",
    roughness: 0.8,
    matColor: "#f4f1ea",
    backingDepth: 0.025,
    backingColor: "#e8e2d6"
  },
  /** Textile stretched over a fabric-wrapped board — typical for block-printed cloth. */
  "textile-panel": {
    frameWidth: 0,
    frameDepth: 0,
    matWidth: 0,
    recess: 0,
    material: "none",
    color: "#ffffff",
    roughness: 0.9,
    matColor: "#f4f1ea",
    backingDepth: 0.04,
    backingColor: "#ddd5c6"
  },
  "thin-black": {
    frameWidth: 0.02,
    frameDepth: 0.035,
    matWidth: 0.07,
    recess: 0.012,
    material: "paint",
    color: "#1d1c1a",
    roughness: 0.55,
    matColor: "#f6f3ec",
    backingDepth: 0.01,
    backingColor: "#e8e2d6"
  },
  white: {
    frameWidth: 0.03,
    frameDepth: 0.04,
    matWidth: 0.08,
    recess: 0.014,
    material: "paint",
    color: "#f2f0eb",
    roughness: 0.6,
    matColor: "#faf8f3",
    backingDepth: 0.01,
    backingColor: "#e8e2d6"
  },
  "natural-wood": {
    frameWidth: 0.042,
    frameDepth: 0.045,
    matWidth: 0.09,
    recess: 0.016,
    material: "oak",
    color: "#c9a67c",
    roughness: 0.6,
    matColor: "#f6f2e9",
    backingDepth: 0.01,
    backingColor: "#e8e2d6"
  },
  "dark-wood": {
    frameWidth: 0.045,
    frameDepth: 0.045,
    matWidth: 0.09,
    recess: 0.016,
    material: "walnut",
    color: "#4a3326",
    roughness: 0.5,
    matColor: "#f4efe5",
    backingDepth: 0.01,
    backingColor: "#e8e2d6"
  },
  /** Slim brushed-brass moulding with a wide warm mat — for small precious studies. */
  "brass-slim": {
    frameWidth: 0.018,
    frameDepth: 0.03,
    matWidth: 0.08,
    recess: 0.01,
    material: "brass",
    color: "#b08d57",
    roughness: 0.38,
    matColor: "#f5f1e8",
    backingDepth: 0.01,
    backingColor: "#e8e2d6"
  },
  /** Deep walnut shadow-box: the textile floats on a linen board well behind the frame face. */
  "float-walnut": {
    frameWidth: 0.028,
    frameDepth: 0.075,
    matWidth: 0.06,
    recess: 0.05,
    material: "walnut",
    color: "#4a3326",
    roughness: 0.5,
    matColor: "#e9e1d2",
    backingDepth: 0.01,
    backingColor: "#e8e2d6"
  }
};

// src/museum/config/museum.ts
var MUSEUM = {
  gallery: {
    /**
     * GA-101 specifies 30' × 60'. v3 (client request: "bigger and grander") scales the same
     * plan to 20 m × 33 m (~66' × 108'), keeping its organisation: central passage,
     * Galleries A/B/C either side, reveal wall and craft court at the far end.
     */
    width: 20,
    length: 33,
    /** Clear height to the underside of the timber ceiling. */
    ceilingHeight: 5.6
  },
  reception: {
    /** GA-101: 10' × 15'. v3: a proper reception hall, 10 m × 8 m. */
    width: 10,
    length: 8,
    /** Still lower than the gallery: compression before release. */
    ceilingHeight: 3.8
  },
  walls: {
    exteriorThickness: 0.3,
    /** Wall between reception and main gallery (contains the passage mouth). */
    dividerThickness: 0.2,
    partitionThickness: 0.3,
    /** Partitions stop short of the ceiling so skylight daylight spills over them. */
    partitionHeight: 4.4,
    /** Recessed shadow gap at wall base (museum detail). */
    shadowGapHeight: 0.022
  },
  /** Central tunnel passage — GA-101 shows it running ~45 ft up the axis from the entrance. */
  passage: {
    clearWidth: 3.2,
    length: 18
  },
  /** Short return walls on the perimeter that split each side into two display bays (GA-101). */
  bayDivider: {
    length: 1.8,
    thickness: 0.3
  },
  /** Free-standing double-sided display walls, one centred in each gallery bay (v3). */
  island: {
    length: 3.6,
    thickness: 0.3,
    height: 3.2
  },
  /**
   * REVEAL WALL — intentional modification to GA-101.
   * A free-standing screen wall at the passage exit that interrupts the axial sightline.
   */
  revealWall: {
    width: 7.6,
    height: 4.4,
    thickness: 0.5,
    /** Clear distance between the passage exit and the wall's south face. */
    gapFromPassage: 2.2,
    /** Horizontal offset of the wall centre from the gallery axis (0 = centred). */
    offsetX: 0
  },
  entrance: {
    doorWidth: 1.8,
    doorHeight: 2.5
  },
  /** Central longitudinal skylight lantern. */
  skylight: {
    /** Clear width of the ceiling opening (spans passage + partition tops). */
    width: 5.6,
    /** z-extent of the opening (south → north). */
    startZ: -0.6,
    endZ: -32.4,
    /** Height of the plaster light-well upstand above the ceiling plane. */
    wellHeight: 1.3,
    /** Rise of the shallow glazed gable above the well. */
    ridgeRise: 0.45,
    /** Spacing of transverse glazing bars. */
    mullionSpacing: 1.6,
    /** Spacing of the white steel beams spanning the opening. */
    beamSpacing: 3.2,
    glassTint: "#d9ecf0",
    glassOpacity: 0.16
  },
  display: {
    /** PDF: "clean eye-level mounting (1.6m center)". */
    artworkCenterHeight: 1.6,
    /** Distance an artwork stands off its wall (hanging cleats). */
    wallStandOff: 4e-3,
    /** Default horizontal gap between an artwork edge and its hand-block table. */
    tableGap: 0.45
  },
  visitor: {
    eyeHeight: 1.62,
    collisionRadius: 0.28,
    /** Unhurried museum pace (m/s). */
    walkSpeed: 1.35,
    briskSpeed: 2.3,
    /** Seconds-ish time constant for acceleration smoothing (higher = snappier). */
    acceleration: 7,
    /** Vertical field of view (deg). Kept moderate to avoid wide-angle distortion. */
    fov: 58,
    /** Minimum horizontal FOV on narrow (portrait) screens. */
    minHorizontalFov: 62,
    lookSensitivity: 32e-4,
    lookDamping: 14,
    pitchLimitDeg: 55,
    /** Visitors now arrive in the Grand Atrium, just inside the main entrance, facing north. */
    start: { x: 0, z: 18.6, yawDeg: 0, pitchDeg: 2 }
  },
  /**
   * v2 EXPANSION WINGS (not in GA-101). The GA-101 gallery + reception remain the
   * core; the new wings wrap around them. Coordinates are interior faces (metres).
   */
  wings: {
    /** The compound envelope: a perfect cuboid (interior faces of the perimeter walls). */
    shell: { minX: -31, maxX: 31, minZ: -33, maxZ: 20.2, height: 10 },
    atrium: { minX: -10, maxX: 10, minZ: 8.5, maxZ: 20.2, height: 9, entranceWidth: 3.2, entranceHeight: 3.6 },
    theatre: { minX: -31, maxX: -10.3, minZ: -2, maxZ: 20.2, height: 8 },
    galleryD: { minX: -31, maxX: -10.3, minZ: -33, maxZ: -2.3, height: 6 },
    workshop: { minX: 10.3, maxX: 31, minZ: -2, maxZ: 20.2, height: 7 },
    courtyard: { minX: 10.3, maxX: 31, minZ: -33, maxZ: -2.3, wallHeight: 10 },
    /** Doorways between spaces (clear width × height; x or z locates the opening centre). */
    doors: {
      receptionToAtrium: { width: 3.2, height: 3.2 },
      /** v3.1: side rooms either side of reception (formerly closed voids). */
      receptionToShop: { z: 4.4, width: 2, height: 3 },
      receptionToLibrary: { z: 4.4, width: 2, height: 3 },
      atriumToTheatre: { z: 17.4, width: 2.4, height: 3.2 },
      atriumToWorkshop: { z: 14.3, width: 3.4, height: 3.8 },
      workshopToCourtyard: { x: 20.6, width: 3.6, height: 3.6 },
      galleryToGalleryD: { z: -16.2, width: 2.8, height: 3.4 },
      galleryToCourtyard: { z: -16.2, width: 2.8, height: 3.4 },
      theatreToGalleryD: { x: -14.5, width: 2.4, height: 3.2 }
    }
  }
};
var g = MUSEUM.gallery;
var r = MUSEUM.reception;
var w = MUSEUM.walls;
var KEY = {
  gx: g.width / 2,
  // 10
  gzNorth: -g.length,
  // -33
  gzSouth: 0,
  rx: r.width / 2,
  // 5
  rzNorth: w.dividerThickness,
  // 0.2
  rzSouth: w.dividerThickness + r.length,
  // 8.2
  passageHalf: MUSEUM.passage.clearWidth / 2,
  // 1.6
  partitionOuter: MUSEUM.passage.clearWidth / 2 + w.partitionThickness,
  // 1.9
  passageNorthZ: -MUSEUM.passage.length,
  // -18
  bayDividerZ: -MUSEUM.passage.length / 2,
  // -9
  get bayCenterX() {
    return (this.partitionOuter + this.gx) / 2;
  },
  /** Track rails: one over each aisle either side of the bay island. */
  get aisleInnerX() {
    return this.partitionOuter + (this.bayCenterX - MUSEUM.island.thickness / 2 - this.partitionOuter) / 2;
  },
  get aisleOuterX() {
    return this.gx - (this.gx - this.bayCenterX - MUSEUM.island.thickness / 2) / 2;
  },
  get revealSouthZ() {
    return this.passageNorthZ - MUSEUM.revealWall.gapFromPassage;
  },
  get revealNorthZ() {
    return this.revealSouthZ - MUSEUM.revealWall.thickness;
  },
  get revealCenterZ() {
    return this.revealSouthZ - MUSEUM.revealWall.thickness / 2;
  }
};

// src/museum/config/layout.ts
var T = MUSEUM.walls.exteriorThickness;
var DIV = MUSEUM.walls.dividerThickness;
var H = MUSEUM.gallery.ceilingHeight;
var RH = MUSEUM.reception.ceilingHeight;
var PH = MUSEUM.walls.partitionHeight;
var PT = MUSEUM.walls.partitionThickness;
var { gx, gzNorth, rx, rzSouth, passageHalf, partitionOuter, passageNorthZ, bayDividerZ } = KEY;
var rw = MUSEUM.revealWall;
var IS = MUSEUM.island;
var W = MUSEUM.wings;
var D = W.doors;
function wallZWithDoor(id, kind, x0, x1, z0, z1, h, door) {
  if (!door) return [{ id, kind, min: [x0, 0, z0], max: [x1, h, z1] }];
  const a = door.z - door.width / 2;
  const b2 = door.z + door.width / 2;
  return [
    { id: `${id}-s`, kind, min: [x0, 0, b2], max: [x1, h, z1] },
    { id: `${id}-n`, kind, min: [x0, 0, z0], max: [x1, h, a] },
    { id: `${id}-lintel`, kind, min: [x0, door.height, a], max: [x1, h, b2], collide: false }
  ];
}
function wallXWithDoor(id, kind, x0, x1, z0, z1, h, door) {
  if (!door) return [{ id, kind, min: [x0, 0, z0], max: [x1, h, z1] }];
  const a = door.x - door.width / 2;
  const b2 = door.x + door.width / 2;
  return [
    { id: `${id}-w`, kind, min: [x0, 0, z0], max: [a, h, z1] },
    { id: `${id}-e`, kind, min: [b2, 0, z0], max: [x1, h, z1] },
    { id: `${id}-lintel`, kind, min: [a, door.height, z0], max: [b2, h, z1], collide: false }
  ];
}
var ISLANDS = {
  "a-south": { x: -KEY.bayCenterX, z: bayDividerZ / 2 },
  "a-north": { x: -KEY.bayCenterX, z: (bayDividerZ + passageNorthZ) / 2 },
  b: { x: KEY.bayCenterX, z: (bayDividerZ + passageNorthZ) / 2 },
  c: { x: KEY.bayCenterX, z: bayDividerZ / 2 }
};
var WALLS = [
  // ── Main gallery shell (doors to Gallery D and the Courtyard in the north bays) ──
  ...wallZWithDoor("gallery-west", "exterior", -gx - T, -gx, gzNorth - T, DIV, H, D.galleryToGalleryD),
  ...wallZWithDoor("gallery-east", "exterior", gx, gx + T, gzNorth - T, DIV, H, D.galleryToCourtyard),
  { id: "gallery-north", kind: "exterior", min: [-gx - T, 0, gzNorth - T], max: [gx + T, H, gzNorth] },
  // ── Divider between reception and gallery (passage mouth) ────────
  { id: "divider-west", kind: "divider", min: [-gx, 0, 0], max: [-passageHalf, H, DIV] },
  { id: "divider-east", kind: "divider", min: [passageHalf, 0, 0], max: [gx, H, DIV] },
  { id: "divider-lintel", kind: "divider", min: [-passageHalf, RH, 0], max: [passageHalf, H, DIV], collide: false },
  // ── Reception shell ───────────────────────────────────────────────
  ...wallZWithDoor("reception-west", "reception", -rx - T, -rx, DIV, rzSouth, RH, D.receptionToLibrary),
  ...wallZWithDoor("reception-east", "reception", rx, rx + T, DIV, rzSouth, RH, D.receptionToShop),
  // ── Central tunnel passage partitions (artwork display walls) ────
  { id: "passage-west", kind: "partition", min: [-partitionOuter, 0, passageNorthZ], max: [-passageHalf, PH, 0] },
  { id: "passage-east", kind: "partition", min: [passageHalf, 0, passageNorthZ], max: [partitionOuter, PH, 0] },
  // ── Perimeter returns dividing each side into two bays ───────────
  { id: "bay-divider-west", kind: "bay-divider", min: [-gx, 0, bayDividerZ - MUSEUM.bayDivider.thickness / 2], max: [-gx + MUSEUM.bayDivider.length, PH, bayDividerZ + MUSEUM.bayDivider.thickness / 2] },
  { id: "bay-divider-east", kind: "bay-divider", min: [gx - MUSEUM.bayDivider.length, 0, bayDividerZ - MUSEUM.bayDivider.thickness / 2], max: [gx, PH, bayDividerZ + MUSEUM.bayDivider.thickness / 2] },
  // ── Free-standing double-sided display islands (v3) ──────────────
  ...Object.entries(ISLANDS).map(([k, c2]) => ({
    id: `island-${k}`,
    kind: "island",
    min: [c2.x - IS.thickness / 2, 0, c2.z - IS.length / 2],
    max: [c2.x + IS.thickness / 2, IS.height, c2.z + IS.length / 2]
  })),
  // ── REVEAL WALL ───────────────────────────────────────────────────
  { id: "reveal-wall", kind: "reveal", min: [rw.offsetX - rw.width / 2, 0, KEY.revealNorthZ], max: [rw.offsetX + rw.width / 2, rw.height, KEY.revealSouthZ] },
  ...wingWalls()
];
function wingWalls() {
  const S4 = W.shell;
  const a = W.atrium;
  const th = W.theatre;
  const ws = W.workshop;
  const SH = S4.height;
  const rd = D.receptionToAtrium.width / 2;
  return [
    // ── Perimeter shell: one continuous cuboid envelope, 10 m high ──
    { id: "shell-west", kind: "shell", min: [S4.minX - T, 0, S4.minZ - T], max: [S4.minX, SH, S4.maxZ + T] },
    { id: "shell-east", kind: "shell", min: [S4.maxX, 0, S4.minZ - T], max: [S4.maxX + T, SH, S4.maxZ + T] },
    { id: "shell-north", kind: "shell", min: [S4.minX - T, 0, S4.minZ - T], max: [S4.maxX + T, SH, S4.minZ] },
    { id: "shell-south-w", kind: "shell", min: [S4.minX - T, 0, S4.maxZ], max: [a.minX - T, SH, S4.maxZ + T] },
    { id: "shell-south-e", kind: "shell", min: [a.maxX + T, 0, S4.maxZ], max: [S4.maxX + T, SH, S4.maxZ + T] },
    // glazed atrium facade (rendered by GlassFacade); collider + solid parapet above it
    { id: "atrium-facade", kind: "glazing", min: [a.minX - T, 0, a.maxZ], max: [a.maxX + T, a.height, a.maxZ + T], render: false },
    { id: "shell-south-parapet", kind: "shell", min: [a.minX - T, a.height, S4.maxZ], max: [a.maxX + T, SH, S4.maxZ + T], collide: false },
    // ── Grand Atrium ──
    { id: "atrium-north-w", kind: "wing", min: [a.minX - T, 0, rzSouth], max: [-rd, a.height, a.minZ] },
    { id: "atrium-north-e", kind: "wing", min: [rd, 0, rzSouth], max: [a.maxX + T, a.height, a.minZ] },
    { id: "atrium-north-lintel", kind: "wing", min: [-rd, D.receptionToAtrium.height, rzSouth], max: [rd, a.height, a.minZ], collide: false },
    ...wallZWithDoor("atrium-west", "wing", a.minX - T, a.minX, a.minZ, a.maxZ, a.height, D.atriumToTheatre),
    ...wallZWithDoor("atrium-east", "wing", a.maxX, a.maxX + T, a.minZ, a.maxZ, a.height, D.atriumToWorkshop),
    // ── Theatre (west, south row) ── west/south walls are the shell
    { id: "theatre-east", kind: "wing", min: [th.maxX, 0, th.minZ - T], max: [th.maxX + T, th.height, rzSouth] },
    ...wallXWithDoor("theatre-north", "wing", th.minX, th.maxX + T, th.minZ - T, th.minZ, th.height, D.theatreToGalleryD),
    // ── Gallery D (west, north row): west/north = shell, east = gallery west wall, south = theatre north wall
    // ── Courtyard enclosure: lift its west (gallery) and south (workshop) walls to the full
    //    10 m shell height so the open court is enclosed like the rest of the cuboid ──
    { id: "courtyard-west-upper", kind: "shell", min: [W.courtyard.minX - T, H, W.courtyard.minZ - T], max: [W.courtyard.minX, SH, W.courtyard.maxZ + T], collide: false },
    { id: "courtyard-south-upper", kind: "shell", min: [W.courtyard.minX - T, ws.height, W.courtyard.maxZ], max: [W.courtyard.maxX, SH, W.courtyard.maxZ + T], collide: false },
    // ── Craft Workshop (east, south row) ──
    { id: "workshop-west", kind: "wing", min: [ws.minX - T, 0, ws.minZ - T], max: [ws.minX, ws.height, rzSouth] },
    ...wallXWithDoor("workshop-north", "wing", ws.minX - T, ws.maxX, ws.minZ - T, ws.minZ, ws.height, D.workshopToCourtyard)
  ];
}
var PO = partitionOuter;
var S = (id, label, zone, runAxis, face, normal, range, height) => ({ id, label, zone, runAxis, face, normal, range, height });
function islandSurfaces() {
  const out = {};
  const zoneOf = { "a-south": "gallery-a", "a-north": "gallery-a", b: "gallery-b", c: "gallery-c" };
  for (const [k, c2] of Object.entries(ISLANDS)) {
    const sign = Math.sign(c2.x);
    const range = [c2.z - IS.length / 2, c2.z + IS.length / 2];
    const inner = `island-${k}-inner`;
    const outer = `island-${k}-outer`;
    out[inner] = S(inner, `Island ${k} — inner face`, zoneOf[k], "z", c2.x - sign * IS.thickness / 2, [-sign, 0], range, IS.height);
    out[outer] = S(outer, `Island ${k} — outer face`, zoneOf[k], "z", c2.x + sign * IS.thickness / 2, [sign, 0], range, IS.height);
  }
  return out;
}
function wingSurfaces() {
  const a = W.atrium;
  const th = W.theatre;
  const gd = W.galleryD;
  const ws = W.workshop;
  const cy = W.courtyard;
  const rd = D.receptionToAtrium.width / 2;
  return {
    "atrium-north-west": S("atrium-north-west", "Atrium — north wall (west)", "atrium", "x", a.minZ, [0, 1], [a.minX, -rd], a.height),
    "atrium-north-east": S("atrium-north-east", "Atrium — north wall (east)", "atrium", "x", a.minZ, [0, 1], [rd, a.maxX], a.height),
    "atrium-west": S("atrium-west", "Atrium — west wall", "atrium", "z", a.minX, [1, 0], [a.minZ, a.maxZ], a.height),
    "atrium-east": S("atrium-east", "Atrium — east wall", "atrium", "z", a.maxX, [-1, 0], [a.minZ, a.maxZ], a.height),
    "theatre-screen": S("theatre-screen", "Theatre — screen wall", "theatre", "z", th.minX, [1, 0], [th.minZ, th.maxZ], th.height),
    "theatre-north": S("theatre-north", "Theatre — north wall", "theatre", "x", th.minZ, [0, 1], [th.minX, th.maxX], th.height),
    "theatre-south": S("theatre-south", "Theatre — south wall", "theatre", "x", th.maxZ, [0, -1], [th.minX, th.maxX], th.height),
    "gallery-d-west": S("gallery-d-west", "Gallery D — west wall", "gallery-d", "z", gd.minX, [1, 0], [gd.minZ, gd.maxZ], gd.height),
    "gallery-d-north": S("gallery-d-north", "Gallery D — north wall", "gallery-d", "x", gd.minZ, [0, 1], [gd.minX, gd.maxX], gd.height),
    "gallery-d-east": S("gallery-d-east", "Gallery D — east wall", "gallery-d", "z", gd.maxX, [-1, 0], [gd.minZ, gd.maxZ], gd.height),
    "gallery-d-south": S("gallery-d-south", "Gallery D — south wall", "gallery-d", "x", gd.maxZ, [0, -1], [gd.minX, gd.maxX], gd.height),
    "workshop-west": S("workshop-west", "Workshop — west wall", "workshop", "z", ws.minX, [1, 0], [ws.minZ, rzSouth], ws.height),
    "workshop-east": S("workshop-east", "Workshop — east wall", "workshop", "z", ws.maxX, [-1, 0], [ws.minZ, ws.maxZ], ws.height),
    "workshop-south": S("workshop-south", "Workshop — south wall", "workshop", "x", ws.maxZ, [0, -1], [ws.minX, ws.maxX], ws.height),
    "workshop-north": S("workshop-north", "Workshop — north wall", "workshop", "x", ws.minZ, [0, 1], [ws.minX, ws.maxX], ws.height),
    "courtyard-east": S("courtyard-east", "Courtyard — east wall", "courtyard", "z", cy.maxX, [-1, 0], [cy.minZ, cy.maxZ], cy.wallHeight),
    "courtyard-north": S("courtyard-north", "Courtyard — north wall", "courtyard", "x", cy.minZ, [0, 1], [cy.minX, cy.maxX], cy.wallHeight),
    "courtyard-west": S("courtyard-west", "Courtyard — west wall", "courtyard", "z", cy.minX, [1, 0], [cy.minZ, cy.maxZ], cy.wallHeight)
  };
}
var SURFACES = {
  ...wingSurfaces(),
  ...islandSurfaces(),
  "gallery-a-outer": S("gallery-a-outer", "Gallery A — perimeter wall", "gallery-a", "z", -gx, [1, 0], [passageNorthZ, 0], H),
  "gallery-a-partition": S("gallery-a-partition", "Gallery A — partition", "gallery-a", "z", -PO, [-1, 0], [passageNorthZ, 0], PH),
  "gallery-b-outer": S("gallery-b-outer", "Gallery B — perimeter wall", "gallery-b", "z", gx, [-1, 0], [passageNorthZ, bayDividerZ], H),
  "gallery-b-partition": S("gallery-b-partition", "Gallery B — partition", "gallery-b", "z", PO, [1, 0], [passageNorthZ, bayDividerZ], PH),
  "gallery-c-outer": S("gallery-c-outer", "Gallery C — perimeter wall", "gallery-c", "z", gx, [-1, 0], [bayDividerZ, 0], H),
  "gallery-c-partition": S("gallery-c-partition", "Gallery C — partition", "gallery-c", "z", PO, [1, 0], [bayDividerZ, 0], PH),
  "passage-west": S("passage-west", "Passage — west face", "passage", "z", -passageHalf, [1, 0], [passageNorthZ, 0], PH),
  "passage-east": S("passage-east", "Passage — east face", "passage", "z", passageHalf, [-1, 0], [passageNorthZ, 0], PH),
  "reveal-south": S("reveal-south", "Reveal wall — arrival face", "reveal", "x", KEY.revealSouthZ, [0, 1], [rw.offsetX - rw.width / 2, rw.offsetX + rw.width / 2], rw.height),
  "reveal-north": S("reveal-north", "Reveal wall — north face", "reveal", "x", KEY.revealNorthZ, [0, -1], [rw.offsetX - rw.width / 2, rw.offsetX + rw.width / 2], rw.height),
  "product-wall": S("product-wall", "Product wall (north)", "reveal", "x", gzNorth, [0, 1], [-gx, gx], H),
  "court-west": S("court-west", "Craft court — west wall", "reveal", "z", -gx, [1, 0], [gzNorth, passageNorthZ], H),
  "court-east": S("court-east", "Craft court — east wall", "reveal", "z", gx, [-1, 0], [gzNorth, passageNorthZ], H),
  "reception-west": S("reception-west", "Reception — west wall", "reception", "z", -rx, [1, 0], [DIV, rzSouth], RH),
  "reception-east": S("reception-east", "Reception — east wall", "reception", "z", rx, [-1, 0], [DIV, rzSouth], RH),
  "shop-north": S("shop-north", "Shop — north wall", "shop", "x", DIV, [0, 1], [rx + T, gx], RH),
  "shop-south": S("shop-south", "Shop — south wall", "shop", "x", rzSouth, [0, -1], [rx + T, gx], RH),
  "shop-east": S("shop-east", "Shop — east wall", "shop", "z", gx, [-1, 0], [DIV, rzSouth], RH),
  "library-north": S("library-north", "Library — north wall", "library", "x", DIV, [0, 1], [-gx, -rx - T], RH),
  "library-south": S("library-south", "Library — south wall", "library", "x", rzSouth, [0, -1], [-gx, -rx - T], RH),
  "library-west": S("library-west", "Library — west wall", "library", "z", -gx, [1, 0], [DIV, rzSouth], RH)
};
var SIDE_ROOMS = {
  shop: { minX: rx + T, maxX: gx, minZ: DIV, maxZ: rzSouth },
  library: { minX: -gx, maxX: -rx - T, minZ: DIV, maxZ: rzSouth }
};
function wingRect(w2) {
  return { minX: w2.minX, maxX: w2.maxX, minZ: w2.minZ, maxZ: w2.maxZ };
}
var ZONES = [
  { id: "atrium", name: "Grand Atrium", short: "Atrium", rect: wingRect(W.atrium), spawn: { x: 0, z: MUSEUM.visitor.start.z, yawDeg: 0 }, height: W.atrium.height },
  { id: "shop", name: "Museum Shop", short: "Shop", rect: SIDE_ROOMS.shop, spawn: { x: rx + T + 1.2, z: D.receptionToShop.z, yawDeg: 90 }, height: RH },
  { id: "library", name: "Reading Room & Library", short: "Library", rect: SIDE_ROOMS.library, spawn: { x: -rx - T - 1.2, z: D.receptionToLibrary.z, yawDeg: 270 }, height: RH },
  { id: "reception", name: "Reception", short: "Reception", rect: { minX: -rx, maxX: rx, minZ: DIV, maxZ: rzSouth }, spawn: { x: 0, z: rzSouth - 1.4, yawDeg: 0 }, height: RH },
  { id: "theatre", name: "Immersive Theatre", short: "Theatre", rect: wingRect(W.theatre), spawn: { x: W.theatre.maxX - 1.2, z: D.atriumToTheatre.z, yawDeg: 270 }, height: W.theatre.height },
  { id: "gallery-d", name: "Gallery D — Regional Gallery", short: "Gallery D", rect: wingRect(W.galleryD), spawn: { x: W.galleryD.maxX - 1.4, z: D.galleryToGalleryD.z, yawDeg: 270 }, height: W.galleryD.height },
  { id: "workshop", name: "Craft Workshop Hall", short: "Workshop", rect: wingRect(W.workshop), spawn: { x: W.workshop.minX + 1.4, z: D.atriumToWorkshop.z, yawDeg: 30 }, height: W.workshop.height },
  { id: "courtyard", name: "Dye Garden Courtyard", short: "Courtyard", rect: wingRect(W.courtyard), spawn: { x: D.workshopToCourtyard.x, z: W.courtyard.maxZ - 1.2, yawDeg: 0 }, height: W.courtyard.wallHeight },
  { id: "passage", name: "Central Passage", short: "Passage", rect: { minX: -passageHalf, maxX: passageHalf, minZ: passageNorthZ, maxZ: 0 }, spawn: { x: 0, z: -1.4, yawDeg: 0 }, height: H },
  { id: "reveal", name: "Craft Court & Reveal Wall", short: "Craft Court", rect: { minX: -gx, maxX: gx, minZ: gzNorth, maxZ: passageNorthZ }, spawn: { x: -rw.width / 2 - 1.6, z: KEY.revealSouthZ + 0.6, yawDeg: 25 }, height: H },
  { id: "gallery-a", name: "Gallery Display A", short: "Gallery A", rect: { minX: -gx, maxX: -PO, minZ: passageNorthZ, maxZ: 0 }, spawn: { x: -KEY.aisleInnerX, z: passageNorthZ + 0.8, yawDeg: 180 }, height: H },
  { id: "gallery-b", name: "Gallery Display B", short: "Gallery B", rect: { minX: PO, maxX: gx, minZ: passageNorthZ, maxZ: bayDividerZ }, spawn: { x: KEY.aisleInnerX, z: passageNorthZ + 0.8, yawDeg: 180 }, height: H },
  { id: "gallery-c", name: "Gallery Display C", short: "Gallery C", rect: { minX: PO, maxX: gx, minZ: bayDividerZ, maxZ: 0 }, spawn: { x: KEY.aisleInnerX, z: bayDividerZ - 0.2, yawDeg: 180 }, height: H }
];
var courtZ = (KEY.revealNorthZ + gzNorth) / 2;
var BENCHES = [
  ...Object.entries(ISLANDS).flatMap(([k, c2]) => [
    { id: `bench-${k}-s`, x: c2.x, z: c2.z + IS.length / 2 + 1.5, along: "x" },
    { id: `bench-${k}-n`, x: c2.x, z: c2.z - IS.length / 2 - 1.5, along: "x" }
  ]),
  { id: "bench-court-w", x: -5.6, z: courtZ, along: "z" },
  { id: "bench-court-e", x: 5.6, z: courtZ, along: "z" }
];
var COURT_CENTER = { x: 0, z: courtZ };
var RECEPTION_DESK = {
  /** Desk sits against the east reception wall, south of the shop door (v3.1: z 4.4, 2 m wide). */
  x: rx - 0.5,
  z: DIV + MUSEUM.reception.length * 0.85,
  length: 2.2,
  depth: 0.75,
  height: 1.05
};
var BAY = {
  southZ: bayDividerZ / 2,
  northZ: (bayDividerZ + passageNorthZ) / 2,
  centerX: KEY.bayCenterX,
  trackX: KEY.bayCenterX,
  aisleInnerX: KEY.aisleInnerX,
  aisleOuterX: KEY.aisleOuterX,
  partitionHeight: PH,
  partitionThickness: PT
};

// src/museum/config/amenities.ts
var RH2 = MUSEUM.reception.ceilingHeight;
var DIV2 = MUSEUM.walls.dividerThickness;
var T2 = MUSEUM.walls.exteriorThickness;
var rx2 = MUSEUM.reception.width / 2;
var D2 = MUSEUM.wings.doors;
var cc0 = (id) => `/models/opt/cc0/${id}.glb`;
var PH2 = (author, id) => ({ author, source: `https://polyhaven.com/a/${id}`, license: "CC0" });
var MAKER = "artisan-placeholder-01";
var MAKER_2 = "artisan-placeholder-02";
var PRODUCT_TEXT = "Printed textiles on display in the museum shop.";
var PRODUCT_LINKS = [{ label: "Visit the maker" }, { label: "Buy" }];
var SHOP = { minX: rx2 + T2, maxX: MUSEUM.gallery.width / 2, minZ: DIV2, maxZ: DIV2 + MUSEUM.reception.length };
var LIB = { minX: -MUSEUM.gallery.width / 2, maxX: -rx2 - T2, minZ: DIV2, maxZ: DIV2 + MUSEUM.reception.length };
var product = (o) => ({
  interactive: true,
  placeholder: true,
  description: PRODUCT_TEXT,
  links: PRODUCT_LINKS,
  zone: "shop",
  ...o
});
var AMENITY_OBJECTS = [
  // ══ Museum Shop ══════════════════════════════════════════════════
  // east wall: two runs of timber shelving holding folded printed lengths and cushion stacks
  ...[2.8, 6].map(
    (z, i) => product({
      id: `shop-shelf-${i + 1}`,
      title: i === 0 ? "Folded printed lengths" : "Printed cushion covers & lengths",
      kind: "shop-shelf",
      position: [SHOP.maxX - 0.225, 0, z],
      rotationDeg: -90,
      footprint: [3, 0.45],
      height: 2.5,
      props: { seed: i + 1, cushions: i === 1 },
      artisanId: i === 0 ? MAKER : MAKER_2,
      alt: "A timber wall shelving unit with folded printed cloths stacked on its shelves."
    })
  ),
  // centre: two low display tables either side of the route from the door to the shelves
  ...[3.25, 5.75].map(
    (z, i) => product({
      id: `shop-table-${i + 1}`,
      title: i === 0 ? "Printed table linen" : "Printed stoles & cushions",
      kind: "shop-table",
      position: [7.4, 0, z],
      footprint: [1.6, 0.8],
      height: 0.78,
      props: { seed: 10 + i, cushions: i === 1 },
      artisanId: i === 0 ? MAKER_2 : MAKER,
      alt: "A low timber display table with neat stacks of folded printed textiles."
    })
  ),
  product({
    id: "shop-stole-rail",
    title: "Printed stoles",
    kind: "stole-rail",
    position: [7.6, 0, SHOP.maxZ - 0.3],
    rotationDeg: 180,
    footprint: [2.6, 0.45],
    height: 1.75,
    props: { count: 7, seed: 21 },
    artisanId: MAKER,
    alt: "A brass and timber rail with printed stoles draped over it."
  }),
  {
    id: "shop-counter",
    title: "Shop Counter",
    kind: "shop-counter",
    position: [6.9, 0, 1.25],
    footprint: [2.2, 0.6],
    height: 1,
    interactive: true,
    placeholder: true,
    description: "The museum shop counter.",
    links: [
      { label: "Online shop" },
      { label: "Meet the makers", href: "/makers/artisan-placeholder-01" }
    ],
    zone: "shop",
    alt: "A timber shop counter with a stone top, a folded cloth and a brass bell on it."
  },
  // plinths with CC0 vessels (the vessel is a separate object on the plinth top)
  ...[
    ["shop-plinth-1", SHOP.minX + 0.45, SHOP.maxZ - 0.55, 0.95, "ceramic_vase_01", 0.4, "James Ray Cock", "Ceramic vase"],
    ["shop-plinth-2", SHOP.maxX - 0.45, 0.7, 0.85, "brass_pot_01", 0.29, "Rico Cilliers", "Brass pot"]
  ].flatMap(([id, x, z, h, model, mh, author, title2]) => [
    { id, title: "Plinth", kind: "pedestal", position: [x, 0, z], footprint: [0.45, 0.45], height: h, zone: "shop" },
    { id: `${id}-object`, title: title2, kind: "vessel", model: cc0(model), modelScale: 1, position: [x, h, z], height: mh, zone: "shop", credit: PH2(author, model) }
  ]),
  { id: "shop-basket", title: "Wicker basket", kind: "vessel", model: cc0("wicker_basket_02"), modelScale: 1, position: [8, 0.78, 3.25], rotationDeg: 20, height: 0.22, zone: "shop", credit: PH2("Kuutti Siitonen", "wicker_basket_02") },
  // ══ Reading Room & Library ═══════════════════════════════════════
  ...[2.35, 5.95].map((z, i) => ({
    id: `library-bookcase-${i + 1}`,
    title: "Library bookcase",
    kind: "bookcase",
    position: [LIB.minX + 0.2, 0, z],
    rotationDeg: 90,
    footprint: [3.4, 0.4],
    height: 2.9,
    props: { seed: 31 + i },
    zone: "library",
    alt: "A tall timber bookcase filled with books of varied sizes and colours."
  })),
  {
    id: "library-reading-table",
    title: "Reading Table",
    kind: "reading-table",
    position: [-7.45, 0, 4.2],
    rotationDeg: 90,
    footprint: [2.6, 1.7],
    height: 0.76,
    props: { chairs: 3, lamps: 2 },
    zone: "library",
    alt: "A long timber reading table with six chairs and two brass reading lamps."
  },
  {
    id: "library-lounge",
    title: "Lounge chairs",
    kind: "lounge-set",
    position: [-8, 0, LIB.maxZ - 0.75],
    rotationDeg: 180,
    footprint: [2.6, 0.9],
    height: 0.85,
    zone: "library",
    alt: "Two upholstered lounge chairs either side of a small table with a lamp."
  },
  {
    id: "library-pattern-book",
    title: "The Pattern Book",
    kind: "pattern-lectern",
    position: [-5.95, 0, 1.35],
    footprint: [0.6, 0.5],
    height: 1.12,
    props: { seed: 41 },
    interactive: true,
    inspectable: true,
    placeholder: true,
    description: "An open sample book on a lectern: pages of printed swatches, the way printers keep a record of their designs. The swatches use the motifs made for this museum.",
    zone: "library",
    alt: "A timber lectern holding an open book whose pages carry small printed cloth swatches."
  },
  {
    id: "library-drawings",
    title: "Printing-Block Drawings",
    kind: "drawing-wall",
    position: [-7.85, 0, LIB.minZ + 0.03],
    footprint: [3, 0.06],
    height: 2.6,
    props: { cols: 3, rows: 2, bottom: 0.95 },
    interactive: true,
    placeholder: true,
    description: "A wall of framed design drawings for printing blocks, drawn from the motifs made for this museum.",
    zone: "library",
    alt: "Six framed ink drawings of block-print motifs on squared paper, hung in two rows."
  },
  {
    id: "library-resources",
    title: "Resources",
    kind: "resource-board",
    position: [LIB.maxX - 0.02, 0, 6.8],
    rotationDeg: -90,
    footprint: [0.97, 0.05],
    height: 2.2,
    props: { width: 0.9 },
    interactive: true,
    description: "Further reading and tools for visitors, teachers and researchers.",
    links: [
      { label: "Accessible text guide", href: "/guide", note: "Every room and item as plain text — printable, screen-reader friendly" },
      // shown (board and info panel) once they have an href
      { label: "Capture guide", note: "How the artisans and blocks are recorded in 3D" },
      { label: "Publications", note: "Catalogues and research papers from the workshop" }
    ],
    zone: "library",
    alt: "A framed wall board titled Resources, listing the accessible text guide."
  },
  // ══ Credits / partners wall — reception south wall, flanking the atrium portal (faces north) ══
  ...[
    ["credits-presented", 2.95, "Presented by", "/brand/dc-handicrafts.png"],
    ["credits-collaboration", -2.95, "In collaboration with", "/brand/iit-kharagpur.svg"]
  ].map(([id, x, kicker, logo]) => ({
    id,
    title: kicker,
    kind: "credits-panel",
    position: [x, 0, DIV2 + MUSEUM.reception.length - 0.021],
    rotationDeg: 180,
    footprint: [2.1, 0.05],
    height: 2.7,
    props: { kicker, logo, width: 2.1, panelHeight: 1.4, center: 1.75 },
    interactive: true,
    placeholder: true,
    description: "The partners who present this exhibition.",
    zone: "reception",
    alt: `A pale stone panel with brass fillets reading “${kicker}” above a partner logo.`
  }))
];
var PLQ = 1.52;
var doorZ = D2.receptionToShop.z;
var SIGNS = [
  // reception ↔ shop / library (plaques north of each side door, both faces)
  { id: "plq-rec-shop", kind: "plaque", position: [rx2 - 4e-3, PLQ, doorZ - 1.4], facing: "W", lines: [{ zone: "shop" }], zones: ["reception"] },
  { id: "plq-rec-library", kind: "plaque", position: [-rx2 + 4e-3, PLQ, doorZ - 1.4], facing: "E", lines: [{ zone: "library" }], zones: ["reception"] },
  { id: "plq-shop-rec", kind: "plaque", position: [rx2 + T2 + 4e-3, PLQ, doorZ - 1.4], facing: "E", lines: [{ zone: "reception" }], zones: ["shop"] },
  { id: "plq-lib-rec", kind: "plaque", position: [-rx2 - T2 - 4e-3, PLQ, doorZ + 1.4], facing: "W", lines: [{ zone: "reception" }], zones: ["library"] },
  // atrium ↔ theatre
  { id: "plq-atr-theatre", kind: "plaque", position: [-10 + 4e-3, PLQ, 19.4], facing: "E", lines: [{ zone: "theatre" }], zones: ["atrium"] },
  { id: "plq-theatre-atr", kind: "plaque", position: [-10.3 - 0.09, PLQ, 19.3], facing: "W", lines: [{ zone: "atrium" }], zones: ["theatre"] },
  // atrium ↔ workshop
  { id: "plq-atr-workshop", kind: "plaque", position: [10 - 4e-3, PLQ, 16.8], facing: "W", lines: [{ zone: "workshop" }], zones: ["atrium"] },
  { id: "plq-workshop-atr", kind: "plaque", position: [10.3 + 4e-3, PLQ, 16.65], facing: "E", lines: [{ zone: "atrium" }], zones: ["workshop"] },
  // Gallery A ↔ Gallery D
  { id: "plq-ga-gd", kind: "plaque", position: [-10 + 4e-3, PLQ, -14.3], facing: "E", lines: [{ zone: "gallery-d" }], zones: ["gallery-a"] },
  { id: "plq-gd-ga", kind: "plaque", position: [-10.3 - 4e-3, PLQ, -14.35], facing: "W", lines: [{ zone: "gallery-a" }], zones: ["gallery-d"] },
  // Gallery B ↔ courtyard
  { id: "plq-gb-court", kind: "plaque", position: [10 - 4e-3, PLQ, -14.3], facing: "W", lines: [{ zone: "courtyard" }], zones: ["gallery-b"] },
  { id: "plq-court-gb", kind: "plaque", position: [10.3 + 4e-3, PLQ, -14.1], facing: "E", lines: [{ zone: "gallery-b" }], zones: ["courtyard"] },
  // workshop ↔ courtyard
  { id: "plq-ws-court", kind: "plaque", position: [18.15, PLQ, -2 + 4e-3], facing: "S", lines: [{ zone: "courtyard" }], zones: ["workshop"] },
  { id: "plq-court-ws", kind: "plaque", position: [18.1, PLQ, -2.3 - 4e-3], facing: "N", lines: [{ zone: "workshop" }], zones: ["courtyard"] },
  // theatre ↔ Gallery D
  { id: "plq-th-gd", kind: "plaque", position: [-16.1, PLQ, -2 + 0.08], facing: "S", lines: [{ zone: "gallery-d" }], zones: ["theatre"] },
  { id: "plq-gd-th", kind: "plaque", position: [-16.2, PLQ, -2.3 - 4e-3], facing: "N", lines: [{ zone: "theatre" }], zones: ["gallery-d"] },
  // directional totems at the key junctions
  {
    id: "totem-atrium",
    kind: "totem",
    position: [-4.3, 0, 17.3],
    facing: "S",
    lines: [
      { zone: "reception", dir: "N" },
      { zone: "gallery-a", dir: "N" },
      { zone: "shop", dir: "N" },
      { zone: "library", dir: "N" },
      { zone: "theatre", dir: "W" },
      { zone: "workshop", dir: "E" }
    ],
    zones: ["atrium"]
  },
  {
    id: "totem-court",
    kind: "totem",
    position: [6.6, 0, -20.6],
    facing: "W",
    lines: [
      { zone: "reveal", dir: "N" },
      { zone: "gallery-b", dir: "SE" },
      { zone: "courtyard", dir: "SE" },
      { zone: "gallery-a", dir: "SW" },
      { zone: "gallery-d", dir: "SW" },
      { zone: "reception", dir: "S" }
    ],
    zones: ["reveal", "passage"]
  }
];
var TRAIL = [
  { id: "m1", motif: "rosette", ink: "#8a3b2b", position: [-2.6, 1.05, 12 + 0.18 + 6e-3], facing: "S", zone: "atrium" },
  { id: "m2", motif: "teardrop", ink: "#2c3f6b", position: [-4.8, 0.95, DIV2 + 0.03], facing: "S", zone: "reception" },
  { id: "m3", motif: "star-lattice", ink: "#b7862f", position: [9.35, 1.2, SHOP.maxZ - 6e-3], facing: "N", zone: "shop" },
  { id: "m4", motif: "leaf-trail", ink: "#3b5a3a", position: [-9.45, 1, LIB.minZ + 6e-3], facing: "S", zone: "library" },
  { id: "m5", motif: "diamond", ink: "#8a3b2b", position: [-MUSEUM.passage.clearWidth / 2 + 6e-3, 0.72, -9], facing: "E", zone: "passage" },
  { id: "m6", motif: "rosette", ink: "#c9a35a", position: [-12.6, 1, -2.3 - 6e-3], facing: "N", zone: "gallery-d" },
  { id: "m7", motif: "star-lattice", ink: "#2a2522", position: [MUSEUM.wings.workshop.maxX - 0.02, 1.2, 6.1], facing: "W", zone: "workshop" },
  { id: "m8", motif: "teardrop", ink: "#7c2419", position: [MUSEUM.wings.courtyard.maxX - 0.035, 1.3, -31.6], facing: "W", zone: "courtyard" }
];

// src/museum/config/panelTexts.ts
var PANEL_TEXTS = {
  "info-history": "Printing with carved wooden blocks is found in many parts of India, above all in Rajasthan and Gujarat. Patterned Indian cottons were once traded by sea to Egypt, most of them made in the north-west and shipped from the ports of Gujarat. Tests at Oxford date the oldest of those examined to the 11th century. The long red and blue cloth on the east wall of this court was made in India in the 14th or 15th century.",
  "info-dyes": "Blue comes from the leaves of indigo plants and holds on cotton without help. Red comes from madder and related plants and needs a mordant, a substance that binds the dye to the cloth. Alum as a mordant gives pinks and reds; iron together with tannin gives dark tones and black. Yellow comes from many plants, among them turmeric and pomegranate, but it fades in light or washes out.",
  "info-technique": "The pattern stands raised on the face of a carved wooden block. The block is dipped in colour and pressed onto the cloth by hand. A design in several colours takes a set of blocks, each carved to line up exactly with the block printed just before it. A block can also print a mordant, which fixes the dye later, or a paste that keeps the dye out.",
  "info-process": "First the block is carved in hard wood. The cotton is washed and, in Bagru near Jaipur, treated with myrobalan, whose tannin draws the mordant to the cloth. The colour is mixed as a paste, printed block by block and left to rest for three or four days. To finish, the cloth is washed, dyed and washed again.",
  "info-gallery-d": "Five of the framed textiles in this gallery are by Ramjan of Balotra, Rajasthan, printed with mud resist and natural dyes in the tradition of the Luni River. The other three were made in India between the 17th and the 19th century. They belong to Cooper Hewitt and the Art Institute of Chicago. The map on the wall shows India in relief.",
  "printing-table-1": "The table is covered with a thick pad made of several layers of heavy cloth, and the fabric to be printed is spread on top. In Bagru, some printers sit on the floor at a low bench. Others walk around a long, high table of about six metres, the length of this one.",
  "printing-table-2": "The tray at the end of the table holds the colour. In a printer’s tray, layers of jute and cotton make a pad that spreads the colour evenly. The block is pressed on this pad and then stamped on the cloth. Each colour has a tray of its own, and in Bagru the trays stand on a trolley that moves around the table.",
  "printing-table-3": "A pattern in several colours is printed in several rounds. In Bagru the outline usually comes first, in an iron paste that shows black at once. A second printer can then easily set the filling block in its place. Sometimes the background is printed before the outline.",
  "printing-table-4": "The tray on this table holds a dark colour. The black of Bagru prints is called syahi. It is made from rusted iron, such as old horseshoe nails, with jaggery and gum, left to ferment. On cloth treated with myrobalan it turns a deep black.",
  "dye-vat-indigo": "Indigo dye is made from the leaves of indigo plants. In Bagru the folded cloth is lowered into the vat until the dye covers it, and is then gently opened out. The blue forms when the cloth is lifted out and meets the air. One dip gives a pale sky blue, so for a dark blue the cloth is dipped and aired several times.",
  "dye-vat-madder": "The dye in madder gives red where the cloth was printed with alum and black where it was printed with iron. Both colours come out of the same bath. In Bagru the dyeing usually takes half a day, and the cloth is then spread on the ground to dry.",
  "block-shelf-1": "A printing block must be of very hard wood to last through years of use. Teak is the usual choice, and blocks are also carved from shisham, or Indian rosewood. The most highly valued blocks traditionally come from Pethapur in Gujarat. A wooden handle is fixed to the back.",
  "block-shelf-2": "One design can take several blocks: one for the outline, others for the filling and the background, and often separate ones for the border. In Bagru there are square, rectangular, round and oval blocks. One kind is a quarter of a circle.",
  "block-shelf-3": "The printers of Bagru report that some workshops there have kept their blocks for 300 years. Not every block is solid: one in the V&A in London, made in India in the 19th century, is pierced with air holes. Old cloths show how large blocks were. On Indian cottons found in Egypt, the rectangular ones typically measure about 14 centimetres.",
  "wash-tank": "After dyeing, printed cloth can still carry resist paste and loose dye. In Bagru it lies in a large tank for three to four hours, until the paste is soft. Then it is beaten on a flat stone slab, usually where water flows. This tank has a sloping wooden board for the beating.",
  "pigment-station": "Some pastes mixed for printing show their final colour only later. The alum paste for red, called begar in Bagru, turns red only in the dye bath. Dabu, the mud paste, brings no colour of its own: it is clay, lime, gum and wheat flour, and keeps the dye out. Every family has its own recipe for it and keeps it secret.",
  "workshop-drying-line": "Printed cloth is not dyed at once. In Bagru it first rests for at least three or four days, so that the printed paste can sink into the fibres. The longer it rests, the better the result. Then it is washed in running water and goes to the dye bath.",
  "fabric-rolls": "Bagru prints are mostly on cotton, and sometimes on a mix of cotton and silk. New cloth carries starch, oil and dust and has to be cleaned before the colour can sink in evenly. In the old way it lay overnight in cow dung and water. Then it was washed, wetted and dried on open ground for three to six days, until it was white.",
  "carving-bench": "A printing block begins as a plank of wood. Carving it is a skilled craft, shared by several people who each know one stage of the work. The pattern is cut with steel chisels of different widths. On this bench lie a block, a row of chisels and a mallet, with uncut pieces of wood on the shelf below.",
  "drying-line-1": "Three of these cloths have a cream ground. In Bagru that tint is given before any printing. The cloth is steeped in water with powdered myrobalan, called harda, then squeezed and dried flat on the ground. Once dry, it is folded and beaten with a wooden mallet to shake out the loose powder.",
  "drying-line-2": "On the red cloth the stars have stayed pale. A dyer can do this in two ways: by leaving the mordant off the pattern, so that the red does not hold there, or by covering the pattern with a paste that keeps the dye out. On the other cloths it is the pattern that has taken the colour, and the ground is pale.",
  "drying-line-3": "Two of these cloths have red patterns with black outlines. In Bagru printing the outline is stamped in iron paste and the filling in alum paste. One dye bath then brings out both colours: black from the iron, red from the alum.",
  "drying-line-4": "Two of these cloths have a pale pattern on blue. In Rajasthan such patterns are printed in dabu, a sticky paste made with clay. Sawdust is strewn over it, and the cloth dries in the sun before it goes into the indigo. The paste keeps the blue out and is washed off at the end.",
  "water-channel": "In Bagru, printed cloth is rinsed in running water before it is dyed, to carry away the mordant it has not taken up. Printers settled there some 300 years ago, probably drawn above all by the water. The Sanjaria river gave them a steady stream for washing and wide sandy banks for drying."
};

// src/museum/config/objects.ts
var KIND_SET = {
  "printing-table": true,
  "dye-vat": true,
  "drying-line": true,
  "block-shelf": true,
  "pigment-station": true,
  "wash-tank": true,
  "fabric-rolls": true,
  "carving-bench": true,
  "textile-banner": true,
  "plant-bed": true,
  tree: true,
  "water-channel": true,
  "grand-desk": true,
  planter: true,
  speaker: true,
  "theatre-seating": true,
  "garden-bench": true,
  column: true,
  vessel: true,
  stool: true,
  crate: true,
  centrepiece: true,
  "map-wall": true,
  vitrine: true,
  pedestal: true,
  "print-studio": true,
  "visitors-wall": true,
  splat: true,
  "shop-shelf": true,
  "shop-table": true,
  "shop-counter": true,
  "stole-rail": true,
  bookcase: true,
  "reading-table": true,
  "lounge-set": true,
  "pattern-lectern": true,
  "drawing-wall": true,
  "resource-board": true,
  "credits-panel": true
};
var PROCEDURAL_KINDS = Object.keys(KIND_SET);
var cc02 = (id) => `/models/opt/cc0/${id}.glb`;
var PH3 = (author, id) => ({ author, source: `https://polyhaven.com/a/${id}`, license: "CC0" });
var A = MUSEUM.wings.atrium;
var WS = MUSEUM.wings.workshop;
var CY = MUSEUM.wings.courtyard;
var TH = MUSEUM.wings.theatre;
var GD = MUSEUM.wings.galleryD;
var D3 = MUSEUM.wings.doors;
var COURT = COURT_CENTER;
var GDX = (GD.minX + GD.maxX) / 2;
var ART = (f) => `/artworks/${f}.jpg`;
var CENTREPIECE_TEXT = "A large carved printing block, turning slowly on its table so the relief can be seen from every side: the mirrored central motif, the ring of small motifs and the ruled border band, with a brass-bound face and a turned handle with brass ferrules. The block was modelled for this exhibition.";
var MAP_TEXT = "A relief map of India, in the official Government of India depiction.";
var VITRINE_TEXT = "A table vitrine of printing blocks, each beside a trial impression of its motif. The blocks were modelled for this exhibition.";
var THEATRE_ROWS = [0, 1, 2, 3, 4, 5].flatMap(
  (r2) => [-1, 1].map((side) => ({
    id: `theatre-row-${r2 + 1}${side < 0 ? "n" : "s"}`,
    title: "Theatre seating",
    kind: "theatre-seating",
    position: [TH.minX + 6.6 + r2 * 1.2, 0, (TH.minZ + TH.maxZ) / 2 + side * 3.5],
    rotationDeg: -90,
    footprint: [5.4, 0.62],
    props: { seats: 6 },
    zone: "theatre"
  }))
);
var TEAM_GRID = { centreX: GDX, axisZ: D3.galleryToGalleryD.z, columnGap: 3.4, rowPitch: 3.6, pedestalHeight: 1, facingDeg: 90 };
function teamGridCell(col, row) {
  const { centreX, axisZ, columnGap, rowPitch } = TEAM_GRID;
  return { x: Math.round((centreX + (col - 0.5) * columnGap) * 100) / 100, z: Math.round((axisZ + (row - 1.5) * rowPitch) * 100) / 100 };
}
var TEAM_SHARED = {
  en: "From the workshop’s team; the 3D model carries no colour of its own, so the finish shown here is a stand-in.",
  hi: "यह कार्यशाला की टीम से आया है; 3D मॉडल का अपना कोई रंग नहीं है, इसलिए यहाँ दिखाई गई सतह अस्थायी है।",
  bn: "এটি কর্মশালার দল থেকে এসেছে; 3D মডেলটির নিজস্ব কোনো রং নেই, তাই এখানে দেখানো রং অস্থায়ী।"
};
var TEAM_PIECES = [
  // grid order: row by row from the north, west then east — wood and bamboo, then the two figures by the aisle
  // slug, piece height, square, title, hi, bn, description, alt, description (hi), description (bn)
  // square: reads alike from all four sides and nearly fills its hood, so it stays square to the hood
  [
    "wooden-spoon",
    0.28,
    false,
    "Wooden Spoon",
    "लकड़ी का चम्मच",
    "কাঠের চামচ",
    "A wooden spoon, displayed upright: a deep oval bowl below a long handle carved through in openwork. Spoons like this are cut and carved by hand from a single piece of wood — the same patient work with gouge and chisel that shapes a printing block.",
    "A wooden spoon standing upright, its handle worked into an open pattern.",
    "लकड़ी का एक चम्मच, सीधा खड़ा करके प्रदर्शित: गहरा अंडाकार कटोरा, और ऊपर जालीदार नक्काशी वाला लंबा हत्था। ऐसे चम्मच हाथ से लकड़ी के एक ही टुकड़े से काटे और तराशे जाते हैं — वही धैर्य भरा छेनी-रुखानी का काम जो छपाई का ठप्पा गढ़ता है।",
    "একটি কাঠের চামচ, খাড়া করে প্রদর্শিত: গভীর ডিম্বাকার বাটি, আর তার ওপরে জালিকাটা খোদাইয়ের লম্বা হাতল। এমন চামচ হাতে একটিমাত্র কাঠের টুকরো থেকে কেটে খোদাই করা হয় — সেই একই ধৈর্যের বাটালির কাজ, যা ছাপার ব্লক গড়ে।"
  ],
  [
    "bamboo-frame-on-table",
    0.27,
    true,
    "Bamboo Frame on Table",
    "मेज़ पर बाँस का ढाँचा",
    "টেবিলের উপর বাঁশের কাঠামো",
    "An open, box-like frame of bamboo standing on four legs, each side braced with an octagonal ring of bamboo. Bamboo is strong for its weight and can be bent as it is worked, so a few slender lengths make a frame that is both light and rigid — here every face repeats the same eight-sided ring.",
    "An open bamboo frame on four legs, each side braced with an octagonal bamboo ring.",
    "बाँस का एक खुला, संदूक जैसा ढाँचा, चार पायों पर खड़ा; हर ओर बाँस के अष्टकोणीय छल्ले से कसा हुआ। बाँस अपने वज़न के हिसाब से मज़बूत होता है और गढ़ते समय मोड़ा जा सकता है, इसलिए कुछ पतली छड़ें ही हल्का पर दृढ़ ढाँचा बना देती हैं — यहाँ हर फलक वही आठ-कोना छल्ला दोहराता है।",
    "বাঁশের একটি খোলা, বাক্সের মতো কাঠামো, চার পায়ার ওপর দাঁড়িয়ে; প্রতিটি দিক বাঁশের একটি অষ্টভুজ আংটায় বাঁধা। ওজনের তুলনায় বাঁশ মজবুত, আর কাজের সময় বাঁকানো যায়, তাই কয়েকটি সরু কাঠি দিয়েই হালকা অথচ দৃঢ় কাঠামো তৈরি হয় — এখানে প্রতিটি দিকে সেই একই আটকোনা আংটা।"
  ],
  [
    "bamboo-sentinel",
    0.42,
    false,
    "Bamboo Sentinel",
    "बाँस का प्रहरी",
    "বাঁশের প্রহরী",
    "Two upright bamboo poles rise from a length of bamboo laid on split-bamboo feet, and from a short arm near the top hangs a pierced bamboo cylinder, like a lantern. The one piece shows bamboo three ways: whole in the poles, split for the feet and pierced in the hanging cylinder.",
    "A bamboo piece: two upright poles on a bamboo base, with a pierced bamboo cylinder hung near the top.",
    "बाँस के एक टुकड़े से, जो चिरे बाँस के पायों पर टिका है, दो सीधे बाँस उठते हैं; ऊपर एक छोटी भुजा से जालीदार बाँस का एक बेलन लालटेन की तरह लटका है। एक ही रचना में बाँस तीन रूपों में है: पूरा, खंभों में; चिरा हुआ, पायों में; और छेदा हुआ, लटकते बेलन में।",
    "চেরা বাঁশের পায়ার ওপর শোয়ানো একটি বাঁশ থেকে দুটি খাড়া বাঁশ উঠেছে; ওপরে একটি ছোট বাহু থেকে লণ্ঠনের মতো ঝুলছে ছিদ্রকাটা বাঁশের একটি চোঙ। একটি রচনাতেই বাঁশ তিন রূপে: আস্ত, খুঁটিতে; চেরা, পায়ায়; আর ছিদ্র করা, ঝুলন্ত চোঙে।"
  ],
  [
    "bamboo-stand",
    0.38,
    false,
    "Bamboo Stand",
    "बाँस का स्टैंड",
    "বাঁশের স্ট্যান্ড",
    "A length of bamboo with its surface worked in low relief, raised on a central post and slender curved legs. Relief on bamboo is cut into the cane’s hard outer skin; set up on its stand, the cylinder is shown off like a precious object.",
    "A bamboo cylinder raised on a central post and slender curved legs.",
    "बाँस का एक टुकड़ा, जिसकी सतह पर उभरी नक्काशी है, एक बीच के खंभे और पतले घुमावदार पायों पर उठा हुआ। बाँस पर उभरी नक्काशी उसकी कठोर बाहरी परत में काटी जाती है; स्टैंड पर रखा यह बेलन किसी कीमती वस्तु की तरह प्रदर्शित है।",
    "একটি বাঁশের চোঙ, যার গায়ে উঁচু খোদাই, মাঝের একটি খুঁটি আর সরু বাঁকা পায়ার ওপর তোলা। বাঁশে উঁচু খোদাই কাটা হয় তার শক্ত বাইরের ত্বকে; স্ট্যান্ডের ওপর চোঙটি দেখানো হয়েছে কোনো মূল্যবান বস্তুর মতো।"
  ],
  [
    "ganesha",
    0.32,
    false,
    "Ganesha",
    "गणेश",
    "গণেশ",
    "Ganesha, the elephant-headed deity, in relief on an upright panel above a stepped base. Revered as the remover of obstacles and the lord of beginnings, Ganesha is invoked before any new undertaking — which is why his image so often stands at the threshold of a home, a shop or a workshop.",
    "A relief panel showing Ganesha, the elephant-headed deity, above a stepped base.",
    "हाथी के मुख वाले देवता गणेश, एक सीधे फलक पर उभरी आकृति में, सीढ़ीदार आधार के ऊपर। विघ्नहर्ता और शुभारंभ के देवता के रूप में पूजे जाने वाले गणेश का स्मरण हर नए काम से पहले किया जाता है — इसीलिए उनकी छवि अक्सर घर, दुकान या कार्यशाला की दहलीज़ पर मिलती है।",
    "হাতির মুখের দেবতা গণেশ, একটি খাড়া ফলকে উঁচু খোদাইয়ে, ধাপকাটা ভিতের ওপর। বিঘ্নহর্তা ও শুভ সূচনার দেবতা হিসেবে পূজিত গণেশকে যেকোনো নতুন কাজের আগে স্মরণ করা হয় — তাই তাঁর ছবি প্রায়ই দেখা যায় ঘর, দোকান বা কর্মশালার চৌকাঠে।"
  ],
  [
    "ganesha-statue",
    0.36,
    false,
    "Ganesha Statue",
    "गणेश प्रतिमा",
    "গণেশ মূর্তি",
    "A seated, four-armed Ganesha on a lotus base, framed by a halo behind his head. Enthroned on the lotus, haloed and four-armed, he appears in the form in which he is worshipped as the lord of beginnings: the deity honoured first, before any new work is begun.",
    "A small statue of Ganesha, seated with four arms, on a lotus base with a halo behind.",
    "कमल के आधार पर बैठे चार भुजाओं वाले गणेश, सिर के पीछे प्रभामंडल। कमलासन पर, प्रभामंडल और चार भुजाओं के साथ, वे उस रूप में हैं जिसमें उन्हें शुभारंभ के देवता के रूप में पूजा जाता है — वह देवता जिनका पूजन किसी भी नए काम से पहले होता है।",
    "পদ্মের ভিতের ওপর বসা চার হাতের গণেশ, মাথার পেছনে জ্যোতির্বলয়। পদ্মাসনে, জ্যোতির্বলয় ও চার হাত নিয়ে, তিনি সেই রূপে, যে রূপে তাঁকে শুভ সূচনার দেবতা হিসেবে পূজা করা হয় — যেকোনো নতুন কাজের আগে প্রথম পূজা পান যিনি।"
  ]
].flatMap(([slug, ph, square, title2, hi, bn, text2, alt2, textHi, textBn], i) => {
  const { x, z } = teamGridCell(i % 2, Math.floor(i / 2));
  const h = TEAM_GRID.pedestalHeight;
  const id = `gd-team-${slug}`;
  return [
    { id, title: "Pedestal", kind: "pedestal", position: [x, 0, z], footprint: [0.4, 0.4], height: h, props: { cover: true }, zone: "gallery-d" },
    {
      id: `${id}-object`,
      title: title2,
      kind: "vessel",
      model: `/models/team/${slug}.glb`,
      position: [x, h, z],
      // the piece's front (+z of its model) faces east, toward the Gallery A door; a square piece stays square to its hood
      rotationDeg: square ? Math.round(TEAM_GRID.facingDeg / 90) * 90 : TEAM_GRID.facingDeg,
      // the glass hood's interior: the click target (inside the pedestal's collider)
      footprint: [0.34, 0.34],
      height: ph,
      interactive: true,
      inspectable: true,
      description: `${text2} ${TEAM_SHARED.en}`,
      alt: alt2,
      zone: "gallery-d",
      placeholder: true,
      i18n: { hi: { title: hi, description: `${textHi} ${TEAM_SHARED.hi}` }, bn: { title: bn, description: `${textBn} ${TEAM_SHARED.bn}` } }
    }
  ];
});
var SCENE_OBJECTS = [
  // ══ Grand Atrium ═════════════════════════════════════════════════
  // five printed lengths hung high over the centre of the hall (bottom edges ≈ 4.5 m)
  ...[
    [-6.4, 14.8],
    [-4.6, 14],
    [0, 14.4],
    [4.6, 14],
    [6.4, 14.8]
  ].map(([x, z], i) => ({
    id: `banner-${i + 1}`,
    title: "Suspended Textile Installation",
    kind: "textile-banner",
    position: [x, A.height - 0.3, z],
    height: 4.2,
    props: { width: 1.3, image: ["/artworks/hero-04.jpg", "/artworks/drape-02.jpg", "/artworks/drape-01.jpg", "/artworks/drape-03.jpg", "/artworks/hero-01.jpg"][i] },
    interactive: i === 2,
    description: "A suspended installation of printed lengths welcoming visitors.",
    zone: "atrium",
    placeholder: true
  })),
  // information desk below the exhibition title on the north-east wall; visitor side faces south
  { id: "grand-desk", title: "Information Desk", kind: "grand-desk", position: [5.8, 0, 11], footprint: [3.6, 1], height: 1.05, zone: "atrium" },
  { id: "desk-lantern", title: "Brass lantern", kind: "vessel", model: cc02("brass_diya_lantern"), modelScale: 1, position: [7.15, 1.05, 11.28], rotationDeg: -30, height: 0.38, zone: "atrium", credit: PH3("Bhargav Kubal", "brass_diya_lantern") },
  { id: "desk-vase-1", title: "Ceramic vase", kind: "vessel", model: cc02("ceramic_vase_03"), modelScale: 1, position: [6.8, 1.05, 11.3], height: 0.41, zone: "atrium", credit: PH3("James Ray Cock", "ceramic_vase_03") },
  { id: "desk-vase-2", title: "Ceramic vase", kind: "vessel", model: cc02("ceramic_vase_01"), modelScale: 1, position: [4.45, 1.05, 11.28], rotationDeg: 40, height: 0.4, zone: "atrium", credit: PH3("James Ray Cock", "ceramic_vase_01") },
  { id: "desk-succulent", title: "Succulent", kind: "vessel", model: cc02("potted_plant_04"), modelScale: 1, position: [4.82, 1.05, 11.3], height: 0.27, zone: "atrium", credit: PH3("James Ray Cock", "potted_plant_04") },
  ...[
    [-8.7, 9.4],
    [8.8, 9.4],
    [-7.4, 19.3],
    [7.4, 19.3]
  ].map(([x, z], i) => ({
    id: `atrium-planter-${i + 1}`,
    title: "Planter",
    kind: "planter",
    model: cc02("potted_plant_01"),
    position: [x, 0, z],
    rotationDeg: i * 97,
    footprint: [1, 1],
    height: 1.6,
    zone: "atrium",
    credit: PH3("Rico Cilliers", "potted_plant_01")
  })),
  // four full-height timber columns framing the axis from the entrance to the reception door
  ...[
    [-2.6, 12],
    [2.6, 12],
    [-2.6, 16.4],
    [2.6, 16.4]
  ].map(([x, z], i) => ({
    id: `atrium-column-${i + 1}`,
    title: "Timber column",
    kind: "column",
    position: [x, 0, z],
    footprint: [0.5, 0.5],
    height: A.height,
    zone: "atrium"
  })),
  { id: "atrium-bench-1", title: "Bench", kind: "garden-bench", position: [-5.6, 0, 12.4], rotationDeg: 180, footprint: [2.4, 0.5], zone: "atrium" },
  { id: "atrium-bench-2", title: "Bench", kind: "garden-bench", position: [5.6, 0, 16.8], rotationDeg: 180, footprint: [2.4, 0.5], zone: "atrium" },
  // ══ Immersive Theatre ════════════════════════════════════════════
  ...THEATRE_ROWS,
  // ══ Craft court — rotating centrepiece under the skylight ════════
  {
    id: "centrepiece-court",
    title: "The Master Block",
    kind: "centrepiece",
    position: [COURT.x, 0, COURT.z],
    footprint: [1.5, 1.5],
    height: 1.1,
    props: { motif: "rosette", ink: "#8a3b2b", wood: "teak", spin: 0.15 },
    interactive: true,
    inspectable: true,
    description: CENTREPIECE_TEXT,
    zone: "reveal",
    placeholder: true
  },
  ...[-1, 1].map((s2, i) => ({
    id: `court-vitrine-${i + 1}`,
    title: "Block Vitrine",
    kind: "vitrine",
    position: [s2 * 3.6, 0, COURT.z + 3.45],
    footprint: [1.6, 0.8],
    height: 0.92,
    props: { motifs: i === 0 ? "rosette,teardrop,diamond" : "star-lattice,leaf-trail,rosette" },
    interactive: true,
    description: VITRINE_TEXT,
    zone: "reveal",
    placeholder: true
  })),
  // ══ Gallery D — regional gallery ═════════════════════════════════
  {
    id: "india-map-wall",
    title: "A Map of Making — India",
    kind: "map-wall",
    position: [GD.minX + 0.075, 0, D3.galleryToGalleryD.z],
    rotationDeg: 90,
    footprint: [8.1, 0.14],
    height: 5.25,
    props: {
      width: 8,
      height: 4.6,
      bottom: 0.65,
      title: "A Map of Making",
      // stand-in pins: arbitrary layout positions (lon,lat), not drawn while the item is `placeholder`.
      pins: "73.6,25.2;78.2,22.6;81.4,19.2;86.4,23.6;76.8,13.4"
    },
    interactive: true,
    description: MAP_TEXT,
    zone: "gallery-d",
    placeholder: true
  },
  { id: "gd-bench-map", title: "Bench", kind: "garden-bench", position: [GD.minX + 5.8, 0, D3.galleryToGalleryD.z], rotationDeg: 90, footprint: [2.4, 0.5], zone: "gallery-d" },
  // an avenue of suspended printed drapes from the doorway to the map wall
  ...[-19.8, -12.6].flatMap(
    (z, row) => [-14.4, -17.8, -21.2].map((x, i) => ({
      id: `gd-drape-${row + 1}-${i + 1}`,
      title: "Suspended Drape",
      kind: "textile-banner",
      position: [x, GD.height - 0.4, z],
      height: 4.4,
      footprint: [1.3, 0.3],
      props: { width: 1.3, image: ART(["drape-01", "drape-02", "drape-03"][(i + row) % 3]) },
      interactive: row === 0 && i === 1,
      description: "An avenue of suspended printed lengths leading to the map wall.",
      zone: "gallery-d",
      placeholder: true
    }))
  ),
  {
    id: "centrepiece-gallery-d",
    title: "Block under Glass",
    kind: "centrepiece",
    position: [GDX, 0, -26.4],
    footprint: [1.5, 1.5],
    height: 1.05,
    props: { motif: "star-lattice", ink: "#2c3f6b", wood: "rosewood", dome: true, spin: 0.12, light: 0.9 },
    interactive: true,
    inspectable: true,
    description: CENTREPIECE_TEXT,
    zone: "gallery-d",
    placeholder: true
  },
  ...[GDX - 4.15, GDX + 2.05].map((x, i) => ({
    id: `gd-vitrine-${i + 1}`,
    title: "Block Vitrine",
    kind: "vitrine",
    position: [x, 0, -8.2],
    footprint: [1.8, 0.9],
    height: 0.92,
    props: { motifs: i === 0 ? "teardrop,star-lattice,diamond,rosette" : "leaf-trail,rosette,teardrop,diamond" },
    interactive: true,
    description: VITRINE_TEXT,
    zone: "gallery-d",
    placeholder: true
  })),
  // plaster pedestals with CC0 vessels (the vessel sits on the pedestal top)
  ...[
    ["gd-pedestal-1", -20.3, -4.6, 1, "antique_ceramic_vase_01", 0.44, "James Ray Cock", "Antique ceramic vase"],
    ["gd-pedestal-2", -17.9, -4.6, 0.9, "brass_pot_01", 0.29, "Rico Cilliers", "Brass pot"],
    ["gd-pedestal-3", GD.minX + 2.4, -10.2, 1.05, "ceramic_vase_03", 0.41, "James Ray Cock", "Ceramic vase"]
  ].flatMap(([id, x, z, h, model, mh, author, title2]) => [
    { id, title: "Pedestal", kind: "pedestal", position: [x, 0, z], footprint: [0.55, 0.55], height: h, props: { cover: true }, zone: "gallery-d" },
    { id: `${id}-object`, title: title2, kind: "vessel", model: cc02(model), modelScale: 1, position: [x, h, z], height: mh, zone: "gallery-d", credit: PH3(author, model) }
  ]),
  ...TEAM_PIECES,
  // ══ Craft Workshop Hall ══════════════════════════════════════════
  // four printing tables either side of the east–west aisle from the atrium door (z ≈ 14.3)
  ...[
    [16.4, 11, "rosette", "#2c3f6b"],
    [24.2, 11, "teardrop", "#9b3326"],
    [16.4, 17.6, "star-lattice", "#b7862f"],
    [24.2, 17.6, "diamond", "#2a2522"]
  ].map(([x, z, motif, ink], i) => ({
    id: `printing-table-${i + 1}`,
    title: `Printing Table ${["I", "II", "III", "IV"][i]}`,
    kind: "printing-table",
    position: [x, 0, z],
    footprint: [6, 1.3],
    height: 0.86,
    props: { motif, ink, printed: [0.62, 0.4, 0.8, 0.25][i] },
    interactive: true,
    description: [PANEL_TEXTS["printing-table-1"], PANEL_TEXTS["printing-table-2"], PANEL_TEXTS["printing-table-3"], PANEL_TEXTS["printing-table-4"]][i],
    zone: "workshop"
  })),
  ...[
    ["dye-vat-indigo", "Dye Vat — Indigo", 24.4, 1.3, 0.95, "#1f2d52"],
    ["dye-vat-madder", "Dye Vat — Madder", 26.3, 1.1, 0.85, "#7c2419"],
    ["dye-vat-ochre", "Dye Vat — Ochre", 28.1, 1.1, 0.85, "#a8741f"],
    ["dye-vat-iv", "Dye Vat IV", 29.8, 1, 0.8, "#3a3526"]
  ].map(([id, title2, x, d, h, liquid]) => ({
    id,
    title: title2,
    kind: "dye-vat",
    position: [x, 0, WS.minZ + 2.1],
    footprint: [d, d],
    height: h,
    props: { liquid },
    interactive: true,
    inspectable: true,
    ...id === "dye-vat-indigo" || id === "dye-vat-madder" ? { description: PANEL_TEXTS[id] } : { placeholder: true },
    zone: "workshop"
  })),
  ...[4.2, 8, 11.8].map((z, i) => ({
    id: `block-shelf-${i + 1}`,
    title: `Block Archive ${["I", "II", "III"][i]}`,
    kind: "block-shelf",
    position: [WS.maxX - 0.3, 0, z],
    rotationDeg: -90,
    footprint: [3.2, 0.5],
    height: 2.4,
    interactive: true,
    inspectable: true,
    description: [PANEL_TEXTS["block-shelf-1"], PANEL_TEXTS["block-shelf-2"], PANEL_TEXTS["block-shelf-3"]][i],
    zone: "workshop"
  })),
  { id: "wash-tank", title: "Wash Tank", kind: "wash-tank", position: [25.2, 0, 3.6], footprint: [2.6, 1.1], height: 0.8, interactive: true, description: PANEL_TEXTS["wash-tank"], zone: "workshop" },
  { id: "pigment-station", title: "Pigment Station", kind: "pigment-station", position: [14.8, 0, WS.minZ + 0.65], footprint: [2.2, 0.8], height: 0.9, interactive: true, description: PANEL_TEXTS["pigment-station"], inspectable: true, zone: "workshop" },
  { id: "workshop-drying-line", title: "Drying Line", kind: "drying-line", position: [16.4, 0, 7], footprint: [4.6, 0.4], height: 2.6, props: { cloths: 4, images: "/artworks/study-14.jpg,/artworks/drape-03.jpg,/artworks/study-11.jpg,/artworks/study-15.jpg" }, interactive: true, description: PANEL_TEXTS["workshop-drying-line"], zone: "workshop" },
  { id: "workshop-vitrine", title: "Block Vitrine", kind: "vitrine", position: [26, 0, 7.2], footprint: [1.8, 0.9], height: 0.92, props: { motifs: "diamond,teardrop,leaf-trail" }, interactive: true, description: VITRINE_TEXT, zone: "workshop", placeholder: true },
  { id: "workshop-film-bench", title: "Bench", kind: "garden-bench", position: [13.6, 0, 3], rotationDeg: 90, footprint: [2.4, 0.5], zone: "workshop" },
  { id: "fabric-rolls", title: "Cloth Rolls", kind: "fabric-rolls", position: [12.6, 0, 19.2], footprint: [2, 0.9], height: 1.4, interactive: true, description: PANEL_TEXTS["fabric-rolls"], zone: "workshop" },
  { id: "carving-bench", title: "Block Carving Bench", kind: "carving-bench", position: [29.2, 0, 16.8], rotationDeg: -90, footprint: [2, 0.9], height: 0.85, interactive: true, description: PANEL_TEXTS["carving-bench"], inspectable: true, zone: "workshop" },
  { id: "workshop-stool-1", title: "Stool", kind: "stool", model: cc02("wooden_stool_01"), modelScale: 1, position: [28.3, 0, 16.8], rotationDeg: 15, footprint: [0.45, 0.45], height: 0.44, zone: "workshop", credit: PH3("Kuutti Siitonen", "wooden_stool_01") },
  { id: "workshop-stool-2", title: "Stool", kind: "stool", model: cc02("wooden_stool_01"), modelScale: 1, position: [14.8, 0, -0.3], rotationDeg: -20, footprint: [0.45, 0.45], height: 0.44, zone: "workshop", credit: PH3("Kuutti Siitonen", "wooden_stool_01") },
  { id: "workshop-bucket", title: "Wooden bucket", kind: "vessel", model: cc02("wooden_bucket_01"), modelScale: 1, position: [27.1, 0, 3.4], rotationDeg: 60, footprint: [0.4, 0.4], height: 0.55, zone: "workshop", credit: PH3("James Ray Cock", "wooden_bucket_01") },
  { id: "workshop-crate", title: "Timber crate", kind: "crate", model: cc02("wooden_crate_01"), modelScale: 1, position: [14.4, 0, 19.6], rotationDeg: 180, footprint: [0.85, 0.44], height: 0.35, zone: "workshop", credit: PH3("James Ray Cock", "wooden_crate_01") },
  { id: "workshop-crate-basket", title: "Wicker basket", kind: "vessel", model: cc02("wicker_basket_01"), modelScale: 1, position: [14.25, 0.35, 19.6], rotationDeg: 8, height: 0.12, zone: "workshop", credit: PH3("Kuutti Siitonen", "wicker_basket_01") },
  { id: "workshop-brass-pot", title: "Brass pot", kind: "vessel", model: cc02("brass_pot_01"), modelScale: 1, position: [30.1, 0, 1.6], footprint: [0.34, 0.34], height: 0.29, zone: "workshop", credit: PH3("Rico Cilliers", "brass_pot_01") },
  // "Print it yourself": the studio table (opens the studio overlay) in front of the Visitors' Wall (west wall)
  {
    id: "print-studio",
    title: "Print It Yourself — Studio Table",
    kind: "print-studio",
    position: [13, 0, 8.5],
    rotationDeg: 90,
    footprint: [2.2, 1],
    height: 0.86,
    interactive: true,
    description: "A printing table for visitors. Choose a block and a dye, press it onto the cloth and hang your print on the Visitors’ Wall. The blocks are designs made for this museum.",
    zone: "workshop"
  },
  {
    id: "visitors-wall",
    title: "The Visitors’ Wall",
    kind: "visitors-wall",
    position: [WS.minX + 0.02, 0, 8.6],
    rotationDeg: 90,
    footprint: [6.4, 0.08],
    height: 3.6,
    props: { cols: 8, rows: 3, width: 6.2, bottom: 1 },
    interactive: true,
    description: "Prints made by visitors at the studio table, hung after review by the museum team. Make your own at the table in front of the wall.",
    zone: "workshop"
  },
  // volumetric artisan captures (Gaussian splats) — placeholders until the captures are made
  ...[
    ["artisan-capture-1", 17.2, 18.25 + 0.42, 180],
    ["artisan-capture-2", 23.4, 10.35 - 0.42, 0]
  ].map(([id, x, z, r2]) => ({
    id,
    title: "The Printer’s Place",
    kind: "splat",
    // model: '/models/splats/<capture>.splat',  ← set when a capture exists
    position: [x, 0, z],
    rotationDeg: r2,
    footprint: [1.5, 0.7],
    height: 1.45,
    props: { seat: 0.6, tableHeight: 0.86, reach: 0.42 },
    interactive: true,
    description: "A softly glowing figure, seated at the printing table where the work is done.",
    zone: "workshop",
    placeholder: true
  })),
  // ══ Dye Garden Courtyard ═════════════════════════════════════════
  // four drying lines in two pairs either side of the N–S axis from the workshop door (x ≈ 20.6),
  // clear of the E–W route from Gallery B's door (z ≈ −16.2)
  ...[
    [15.8, -10, "/artworks/study-02.jpg,/artworks/hero-03.jpg,/artworks/study-03.jpg,/artworks/hero-05.jpg"],
    [25.4, -10, "/artworks/hero-01.jpg,/artworks/study-04.jpg,/artworks/hero-02.jpg,/artworks/study-01.jpg"],
    [15.8, -22.4, "/artworks/study-12.jpg,/artworks/drape-01.jpg,/artworks/study-16.jpg,/artworks/study-06.jpg"],
    [25.4, -22.4, "/artworks/study-08.jpg,/artworks/study-13.jpg,/artworks/drape-02.jpg,/artworks/study-10.jpg"]
  ].map(([x, z, images], i) => ({
    id: `drying-line-${i + 1}`,
    title: "Drying Lines",
    kind: "drying-line",
    position: [x, 0, z],
    footprint: [4.6, 0.4],
    height: 2.6,
    props: { cloths: 4, images },
    interactive: true,
    description: [PANEL_TEXTS["drying-line-1"], PANEL_TEXTS["drying-line-2"], PANEL_TEXTS["drying-line-3"], PANEL_TEXTS["drying-line-4"]][i],
    zone: "courtyard"
  })),
  ...[
    ["plant-bed-west-s", CY.minX + 0.7, -8, 8],
    ["plant-bed-west-n", CY.minX + 0.7, -25.4, 9],
    ["plant-bed-east-s", CY.maxX - 0.7, -8, 8],
    ["plant-bed-east-n", CY.maxX - 0.7, -25.4, 9]
  ].map(([id, x, z, len]) => ({
    id,
    title: "Dye Plant Bed",
    kind: "plant-bed",
    position: [x, 0, z],
    rotationDeg: 90,
    footprint: [len, 1.2],
    height: 0.45,
    interactive: true,
    description: "A planting bed for dye plants.",
    zone: "courtyard",
    placeholder: true
  })),
  { id: "water-channel", title: "Rinsing Channel", kind: "water-channel", position: [D3.workshopToCourtyard.x, 0, CY.minZ + 0.8], footprint: [10, 0.9], height: 0.35, interactive: true, description: PANEL_TEXTS["water-channel"], zone: "courtyard" },
  ...[
    [14.2, -28.8, 6.5],
    [27, -28.8, 6],
    [14.4, -5.4, 5.5],
    [26.8, -5.4, 5.8]
  ].map(([x, z, h], i) => ({ id: `tree-${i + 1}`, title: "Tree", kind: "tree", position: [x, 0, z], footprint: [0.6, 0.6], height: h, zone: "courtyard" })),
  { id: "garden-bench-1", title: "Bench", kind: "garden-bench", position: [17.4, 0, -29.6], rotationDeg: 180, footprint: [2.4, 0.5], zone: "courtyard" },
  { id: "garden-bench-2", title: "Bench", kind: "garden-bench", position: [23.8, 0, -29.6], rotationDeg: 180, footprint: [2.4, 0.5], zone: "courtyard" },
  // long printed cloths hung high against the east wall, drying over the beds
  ...[-12.6, -16.2, -19.8].map((z, i) => ({
    id: `court-drape-${i + 1}`,
    title: "Hanging Cloths",
    kind: "textile-banner",
    position: [CY.maxX - 0.45, 7.4, z],
    rotationDeg: -90,
    height: 5,
    props: { width: 1.3, image: ART(["drape-03", "drape-01", "drape-02"][i]) },
    interactive: i === 1,
    description: "Printed lengths hung high against the courtyard wall.",
    zone: "courtyard",
    placeholder: true
  })),
  { id: "garden-planter-1", title: "Planter", kind: "planter", model: cc02("potted_plant_02"), position: [12.2, 0, -3.4], footprint: [0.8, 0.8], height: 1, zone: "courtyard", credit: PH3("Rico Cilliers", "potted_plant_02") },
  { id: "garden-planter-2", title: "Planter", kind: "planter", model: cc02("potted_plant_02"), position: [29, 0, -3.4], rotationDeg: 140, footprint: [0.8, 0.8], height: 1, zone: "courtyard", credit: PH3("Rico Cilliers", "potted_plant_02") },
  { id: "garden-basket", title: "Wicker basket", kind: "vessel", model: cc02("wicker_basket_02"), modelScale: 1, position: [16.4, 0, -9.2], rotationDeg: 25, footprint: [0.4, 0.32], height: 0.22, zone: "courtyard", credit: PH3("Kuutti Siitonen", "wicker_basket_02") },
  ...[
    [28.3, -30.5, 0],
    [28.62, -30.31, 70],
    [28.5, -30.79, 150]
  ].map(([x, z, r2], i) => ({
    id: `garden-clay-pot-${i + 1}`,
    title: "Clay pot",
    kind: "vessel",
    model: cc02("planter_pot_clay"),
    modelScale: 1,
    position: [x, 0, z],
    rotationDeg: r2,
    // one collider for the group
    footprint: i === 0 ? [0.8, 0.75] : void 0,
    height: 0.22,
    zone: "courtyard",
    credit: PH3("Amal Kumar", "planter_pot_clay")
  })),
  { id: "garden-vase", title: "Antique ceramic vase", kind: "vessel", model: cc02("antique_ceramic_vase_01"), modelScale: 1, position: [28.95, 0, -30.65], rotationDeg: 20, footprint: [0.28, 0.28], height: 0.44, zone: "courtyard", credit: PH3("James Ray Cock", "antique_ceramic_vase_01") },
  { id: "garden-bucket", title: "Wooden bucket", kind: "vessel", model: cc02("wooden_bucket_01"), modelScale: 1, position: [13.4, 0, -31.6], rotationDeg: -35, footprint: [0.4, 0.4], height: 0.55, zone: "courtyard", credit: PH3("James Ray Cock", "wooden_bucket_01") },
  // ══ Museum Shop, Reading Room & Library, credits wall (config/amenities.ts) ══
  ...AMENITY_OBJECTS
];

// src/museum/models/propSchemas.ts
var n = (key, label, def, extra = {}) => ({ key, type: "number", label, default: def, ...extra });
var b = (key, label, def) => ({ key, type: "bool", label, default: def });
var t = (key, label, def, help, multiline = false) => ({ key, type: "text", label, default: def, multiline, help });
var c = (key, label, def) => ({ key, type: "color", label, default: def });
var s = (key, label, options, def) => ({ key, type: "select", label, options, default: def });
var img = (key, label, def) => ({ key, type: "media", label, accept: "image", default: def });
var MOTIFS = ["rosette", "teardrop", "star-lattice", "leaf-trail", "diamond"];
var MOTIF_LIST_HELP = `Comma-separated, from: ${MOTIFS.join(", ")}`;
var seed = (def) => n("seed", "Arrangement (seed)", def, { step: 1 });
var LIST = [
  // ── Atrium, theatre ──────────────────────────────────────────────────────────────
  {
    kind: "textile-banner",
    label: "Suspended textile banner",
    owner: "existing",
    props: [n("width", "Cloth width (m)", 1.3, { min: 0.3, max: 4, step: 0.05 }), n("cable", "Cable drop (m)", 0.4, { min: 0, max: 3, step: 0.05 }), img("image", "Printed cloth image")]
  },
  { kind: "theatre-seating", label: "Theatre seating", owner: "existing", props: [n("seats", "Seats", 8, { min: 1, max: 40, step: 1 })] },
  // ── Craft court, Gallery D ───────────────────────────────────────────────────────
  {
    kind: "centrepiece",
    label: "Carved block centrepiece",
    owner: "existing",
    props: [
      s("motif", "Carved motif", MOTIFS, "rosette"),
      c("ink", "Ink colour", "#8a3b2b"),
      s("wood", "Block wood", ["teak", "rosewood"], "teak"),
      b("dome", "Glass dome", false),
      n("spin", "Turntable speed (rad/s)", 0.15, { min: 0, max: 1, step: 0.01 }),
      n("light", "Accent light strength", 1, { min: 0, max: 2, step: 0.05 })
    ]
  },
  { kind: "vitrine", label: "Table vitrine of hand blocks", owner: "existing", props: [t("motifs", "Blocks shown", "rosette,diamond,leaf-trail", MOTIF_LIST_HELP)] },
  { kind: "pedestal", label: "Plaster pedestal", owner: "existing", props: [b("cover", "Glass cover", false)] },
  {
    kind: "map-wall",
    label: "Map of India wall",
    owner: "existing",
    props: [
      n("width", "Panel width (m)", 8, { min: 1, max: 12, step: 0.05 }),
      n("height", "Panel height (m)", 4.6, { min: 1, max: 8, step: 0.05 }),
      n("bottom", "Bottom edge height (m)", 0.65, { min: 0, max: 3, step: 0.05 }),
      t("title", "Title", "A Map of Making"),
      t("pins", "Craft cluster pins", void 0, "longitude,latitude pairs separated by “;”, e.g. 73.6,25.2;78.2,22.6. Not drawn while the object needs content.", true)
    ]
  },
  // ── Workshop ─────────────────────────────────────────────────────────────────────
  {
    kind: "printing-table",
    label: "Printing table",
    owner: "existing",
    props: [s("motif", "Block motif", MOTIFS, "rosette"), c("ink", "Ink colour", "#2c3f6b"), n("printed", "Share of the cloth printed", 0.62, { min: 0, max: 1, step: 0.01 })]
  },
  { kind: "dye-vat", label: "Dye vat", owner: "existing", props: [c("liquid", "Dye colour", "#1f2d52")] },
  { kind: "carving-bench", label: "Carving bench", owner: "existing", props: [s("motif", "Block being carved", MOTIFS, "star-lattice")] },
  {
    kind: "visitors-wall",
    label: "Visitors’ Wall (approved prints)",
    owner: "existing",
    singleton: true,
    props: [
      n("cols", "Columns", 8, { min: 1, max: 20, step: 1 }),
      n("rows", "Rows", 3, { min: 1, max: 8, step: 1 }),
      n("width", "Wall width (m)", 6.2, { min: 1, max: 12, step: 0.05 }),
      n("bottom", "Bottom edge height (m)", 1, { min: 0, max: 3, step: 0.05 }),
      t("title", "Title", "The Visitors’ Wall")
    ]
  },
  {
    kind: "splat",
    label: "Artisan capture (figure in light)",
    owner: "existing",
    props: [
      n("seat", "Seat height (m)", 0.6, { min: 0.2, max: 1.2, step: 0.01 }),
      n("tableHeight", "Table height (m)", 0.86, { min: 0.4, max: 1.4, step: 0.01 }),
      n("reach", "Reach to the table (m)", 0.42, { min: 0, max: 1, step: 0.01 }),
      c("glow", "Glow colour", "#e6eef5"),
      t("cardTitle", "Card title", "The printer’s place"),
      t("cardText", "Card text", "A figure in light, seated where the printing is done.", void 0, true),
      n("cardSide", "Card side (1 right, −1 left)", 1, { min: -1, max: 1, step: 2 }),
      n("splatScale", "Capture scale", 1, { min: 0.05, max: 10, step: 0.05 }),
      n("splatY", "Capture height offset (m)", 0, { step: 0.01 }),
      n("splatRotDeg", "Capture rotation (°)", 0, { min: -180, max: 180, step: 1 })
    ]
  },
  // ── Dye garden courtyard ─────────────────────────────────────────────────────────
  {
    kind: "drying-line",
    label: "Drying line",
    owner: "existing",
    props: [n("cloths", "Cloths", 4, { min: 1, max: 12, step: 1 }), t("images", "Cloth images", void 0, "Comma-separated image addresses, one per cloth.", true)]
  },
  // ── Shop ─────────────────────────────────────────────────────────────────────────
  { kind: "shop-shelf", label: "Shop shelf", owner: "existing", props: [seed(1), b("cushions", "Cushions on the shelves", false)] },
  { kind: "shop-table", label: "Shop table", owner: "existing", props: [seed(3), b("cushions", "Cushions on the table", false)] },
  { kind: "stole-rail", label: "Stole rail", owner: "existing", props: [n("count", "Stoles", 7, { min: 1, max: 16, step: 1 }), seed(21)] },
  // ── Reading room and library ─────────────────────────────────────────────────────
  { kind: "bookcase", label: "Bookcase", owner: "existing", props: [seed(31)] },
  { kind: "reading-table", label: "Reading table", owner: "existing", props: [n("chairs", "Chairs", 3, { min: 0, max: 8, step: 1 }), n("lamps", "Lamps", 2, { min: 0, max: 4, step: 1 })] },
  { kind: "pattern-lectern", label: "Pattern book lectern", owner: "existing", props: [seed(41)] },
  {
    kind: "drawing-wall",
    label: "Drawing wall",
    owner: "existing",
    props: [n("cols", "Columns", 3, { min: 1, max: 8, step: 1 }), n("rows", "Rows", 2, { min: 1, max: 6, step: 1 }), n("bottom", "Bottom edge height (m)", 0.95, { min: 0, max: 3, step: 0.05 })]
  },
  { kind: "resource-board", label: "Resource board", owner: "existing", props: [n("width", "Board width (m)", 0.9, { min: 0.3, max: 3, step: 0.05 })] },
  // ── Credits ──────────────────────────────────────────────────────────────────────
  {
    kind: "credits-panel",
    label: "Credits / partners panel",
    owner: "existing",
    props: [
      n("width", "Panel width (m)", 2.3, { min: 0.5, max: 6, step: 0.05 }),
      n("panelHeight", "Panel height (m)", 1.5, { min: 0.3, max: 4, step: 0.05 }),
      n("center", "Centre height (m)", 1.75, { min: 0.5, max: 4, step: 0.05 }),
      t("kicker", "Kicker", "Presented by"),
      img("logo", "Logo", "/brand/dc-handicrafts.png")
    ]
  }
];
var KIND_SCHEMAS = Object.fromEntries(LIST.map((k) => [k.kind, k]));
var COMMON_PROPS = [];

// src/admin/fields.ts
var SURFACE_IDS = Object.keys(SURFACES);
var SURFACE_GROUPS = (() => {
  const zoneName = new Map(ZONES.map((z) => [z.id, z.name]));
  const groups = /* @__PURE__ */ new Map();
  for (const s2 of Object.values(SURFACES)) {
    const name = zoneName.get(s2.zone) ?? s2.zone;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push({ id: s2.id, label: s2.label });
  }
  return [...groups.entries()].map(([zone, surfaces]) => ({ zone, surfaces }));
})();
var AXIS_LABEL = { x: "world x", z: "world z", along: "metres along wall" };
function surfaceRange(id) {
  const s2 = typeof id === "string" && Object.prototype.hasOwnProperty.call(SURFACES, id) ? SURFACES[id] : void 0;
  if (!s2) return null;
  const raw = s2.runAxis;
  const axis = raw === "along" ? "along" : raw === "z" ? "z" : "x";
  const reserved = typeof s2.reserved === "string" && s2.reserved ? s2.reserved : void 0;
  return { min: Math.min(...s2.range), max: Math.max(...s2.range), axis, axisLabel: AXIS_LABEL[axis], label: s2.label, zone: s2.zone, ...reserved ? { reserved } : {} };
}
function surfaceWarning(id) {
  const r2 = surfaceRange(id);
  return r2?.reserved ? `Kept for ${r2.reserved}` : void 0;
}
var ZONE_NAMES = new Map(ZONES.map((z) => [z.id, z.name]));
var UPPER_ZONE_IDS = new Set(ZONES.filter((z) => (z.level ?? 1) >= 2).map((z) => z.id));
var ZONE_IDS = ZONES.map((z) => z.id).filter((id) => !UPPER_ZONE_IDS.has(id));
var KIND_IDS = PROCEDURAL_KINDS;
var KIND_LABELS = Object.fromEntries(KIND_IDS.filter((k) => KIND_SCHEMAS[k]).map((k) => [k, KIND_SCHEMAS[k].label]));
function propSchemasOf(kind) {
  const own = typeof kind === "string" && Object.prototype.hasOwnProperty.call(KIND_SCHEMAS, kind) ? KIND_SCHEMAS[kind].props : [];
  const keys = new Set(own.map((p) => p.key));
  return [...own, ...COMMON_PROPS.filter((p) => !keys.has(p.key))];
}
var FRAME_STYLE_IDS = Object.keys(FRAME_STYLES);
var surface = { path: "placement.surface", label: "Wall / surface", type: "surface", group: "Placement", options: SURFACE_IDS, required: true };
var at = { path: "placement.at", label: "Position on the wall (m)", type: "at", group: "Placement", step: 0.05, required: true };
var centerHeight = { path: "placement.centerHeight", label: "Centre height (m)", type: "number", group: "Placement", step: 0.05, hint: "Empty: 1.6 m." };
var placeholder = { path: "placeholder", label: "Needs content from the workshop", type: "checkbox", group: "Flags" };
var title = { path: "title", label: "Title", type: "text", group: "Details", required: true };
var description = { path: "description", label: "Description", type: "textarea", group: "Details" };
var text = (path, label, group = "Details") => ({ path, label, type: "text", group });
var num = (path, label, group = "Display", step = 0.05, hint) => ({ path, label, type: "number", group, step, hint });
var STAND_IN_HINT = "Only when there is no 3D model, where the stand-in uses it.";
var artisanId = { path: "artisanId", label: "Maker profile (Meet the maker)", type: "ref", ref: "artisan", group: "Details", hint: "Empty: no maker card." };
var FIELDS = {
  artworks: [
    title,
    text("tradition", "Tradition"),
    text("artisan", "Artisan"),
    artisanId,
    text("region", "Region"),
    text("material", "Material"),
    text("technique", "Technique"),
    text("year", "Year"),
    description,
    { path: "context", label: "Context", type: "textarea", group: "Details" },
    { path: "image", label: "Image", type: "media", accept: "image", group: "Media", required: true },
    { path: "deepZoom", label: "Deep zoom (Examine closely)", type: "text", group: "Media", hint: "Filled in by Capture tools → Deep zoom." },
    { path: "highRes", label: "High-resolution image", type: "media", accept: "image", group: "Media", hint: "Optional, up to 8,000 px. Used by Examine closely when there is no deep zoom." },
    surface,
    at,
    centerHeight,
    { path: "frame", label: "Frame style", type: "frame", group: "Display", options: FRAME_STYLE_IDS },
    num("maxWidth", "Max width (m)"),
    num("maxHeight", "Max height (m)"),
    num("physicalWidth", "Physical width (m)", "Display", 0.01, "Optional: hangs the work at true size."),
    { path: "exhibitId", label: "Related exhibit", type: "ref", ref: "exhibits", group: "Display" },
    { path: "hero", label: "Hero work", type: "checkbox", group: "Flags" },
    placeholder,
    { path: "metadata", label: "Metadata", type: "kv", group: "Metadata" }
  ],
  exhibits: [
    title,
    text("tradition", "Tradition"),
    { path: "artworkId", label: "Related artwork", type: "ref", ref: "artworks", group: "Details" },
    text("artisan", "Artisan"),
    artisanId,
    text("region", "Region"),
    text("material", "Material"),
    text("technique", "Technique"),
    description,
    { path: "model", label: "3D model (GLB/GLTF)", type: "media", accept: "model", group: "Media", hint: "Empty: the museum shows a stand-in piece." },
    num("modelScale", "Model scale", "Media", 0.01),
    surface,
    at,
    { path: "inkColor", label: "Stand-in colour", type: "color", group: "Display", hint: STAND_IN_HINT },
    { path: "placeholderMotif", label: "Stand-in motif", type: "select", group: "Display", options: ["rosette", "teardrop", "star-lattice", "leaf-trail", "diamond"], hint: STAND_IN_HINT },
    placeholder
  ],
  infographics: [
    text("kicker", "Kicker"),
    title,
    { path: "body", label: "Body", type: "textarea", group: "Details" },
    { path: "steps", label: "Process steps (one per line)", type: "lines", group: "Details" },
    { path: "icon", label: "Icon", type: "select", group: "Display", options: ["map", "dye", "block", "process"] },
    surface,
    at,
    centerHeight,
    num("width", "Panel width (m)"),
    num("height", "Panel height (m)"),
    placeholder
  ],
  videos: [
    title,
    description,
    { path: "src", label: "Video file", type: "media", accept: "video", group: "Media", required: true },
    { path: "poster", label: "Poster image", type: "media", accept: "image", group: "Media" },
    surface,
    at,
    { ...centerHeight, required: true, hint: void 0 },
    num("width", "Screen width (m)"),
    { path: "screen", label: "Screen type", type: "select", group: "Display", options: ["flat", "led-wall", "curved"] },
    { path: "playback", label: "Playback", type: "select", group: "Display", options: ["proximity", "always", "click"] },
    { path: "loop", label: "Loop", type: "checkbox", group: "Flags" },
    placeholder
  ],
  objects: [
    title,
    description,
    { path: "kind", label: "Built-in model (when there is no 3D model file)", type: "select", group: "Details", options: KIND_IDS, optionLabels: KIND_LABELS, required: true },
    { path: "model", label: "3D model (GLB/GLTF)", type: "media", accept: "model", group: "Media" },
    num("modelScale", "Model scale", "Media", 0.01),
    { path: "position", label: "Position [x, y, z] (m)", type: "vec3", group: "Placement" },
    num("rotationDeg", "Rotation (°)", "Placement", 1),
    { path: "zone", label: "Zone", type: "select", group: "Placement", options: ZONE_IDS, optionLabels: Object.fromEntries(ZONE_NAMES) },
    { path: "interactive", label: "Clickable (info panel)", type: "checkbox", group: "Flags", hint: "The panel opens only when there is a description or a link." },
    { path: "inspectable", label: "Inspectable in 3D viewer", type: "checkbox", group: "Flags" },
    { path: "props", label: "Model settings", type: "props", group: "Display", hint: "Settings of the built-in model. Empty fields use the model’s default." },
    placeholder
  ]
};
var LANGS = OTHERS.filter((l) => l.shown).map((l) => ({ id: l.id, name: `${l.name} · ${l.native}`, short: l.name }));
function translations(fields) {
  return LANGS.flatMap(
    ({ id: lang, name }) => fields.map(([path, label, type = "text"]) => ({ path: `i18n.${lang}.${path}`, label: `${label} — ${name}`, type, group: "Translations" }))
  );
}
var alt = (what) => ({
  path: "alt",
  label: "Alt text",
  type: "textarea",
  group: "Details",
  hint: `A short description of the ${what} for screen readers and the text-only guide.`
});
FIELDS.artworks.push(
  alt("image"),
  ...translations([
    ["title", "Title"],
    ["tradition", "Tradition"],
    ["artisan", "Artisan"],
    ["region", "Region"],
    ["material", "Material"],
    ["technique", "Technique"],
    ["description", "Description", "textarea"],
    ["context", "Context", "textarea"],
    ["alt", "Alt text", "textarea"]
  ])
);
FIELDS.exhibits.push(
  alt("piece"),
  ...translations([
    ["title", "Title"],
    ["tradition", "Tradition"],
    ["artisan", "Artisan"],
    ["region", "Region"],
    ["material", "Material"],
    ["technique", "Technique"],
    ["description", "Description", "textarea"],
    ["alt", "Alt text", "textarea"]
  ])
);
FIELDS.infographics.push(
  ...translations([
    ["kicker", "Kicker"],
    ["title", "Title"],
    ["body", "Body", "textarea"],
    ["steps", "Process steps (one per line)", "lines"]
  ])
);
FIELDS.videos.push(alt("film"), ...translations([["title", "Title"], ["description", "Description", "textarea"], ["alt", "Alt text", "textarea"]]));
FIELDS.objects.push(alt("object"), ...translations([["title", "Title"], ["description", "Description", "textarea"], ["alt", "Alt text", "textarea"]]));
function getPath(obj, path) {
  let cur = obj;
  for (const k of path.split(".")) {
    if (cur === null || typeof cur !== "object") return void 0;
    cur = cur[k];
  }
  return cur;
}

// src/admin/pages/content/model.ts
var ID_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
var isBlank = (v) => v === void 0 || v === null || typeof v === "string" && v.trim() === "" || Array.isArray(v) && v.length === 0;

// src/admin/pages/content/completeness.ts
var ISSUE_LABEL = {
  placeholder: "Needs content",
  media: "Missing media",
  alt: "Missing alt text",
  ...Object.fromEntries(OTHERS.map((l) => [l.id, `Missing ${l.name}`])),
  maker: "No maker profile",
  "maker-missing": "Maker not found",
  placement: "Placement out of range",
  related: "Related item not found"
};
var ISSUE_CODES = Object.keys(ISSUE_LABEL).filter((c2) => !isLanguage(c2) || LANGS.some((l) => l.id === c2));
var has = (fields, path) => fields.some((f) => f.path === path);
function missingTranslations(c2, item2, lang) {
  const prefix = `i18n.${lang}.`;
  const fields = FIELDS[c2].filter((f) => f.path.startsWith(prefix));
  const needed = fields.filter((f) => !isBlank(getPath(item2, f.path.slice(prefix.length))));
  return { missing: needed.filter((f) => isBlank(getPath(item2, f.path))), total: needed.length };
}
function itemIssues(c2, item2, refs) {
  const fields = FIELDS[c2];
  const out = [];
  if (item2.placeholder === true) out.push({ code: "placeholder", label: "Marked as needing content from the workshop", field: "placeholder", who: "workshop" });
  for (const f of fields) {
    if (f.type === "media" && f.required && isBlank(getPath(item2, f.path))) out.push({ code: "media", label: `No ${f.label.toLowerCase()}`, field: f.path, who: "workshop" });
  }
  if (has(fields, "alt") && isBlank(item2.alt)) out.push({ code: "alt", label: "No alt text", field: "alt", who: "curator" });
  for (const l of LANGS) {
    const t2 = missingTranslations(c2, item2, l.id);
    if (t2.missing.length) out.push({ code: l.id, label: `${l.short}: ${t2.missing.length} of ${t2.total} ${t2.total === 1 ? "text" : "texts"} missing`, field: t2.missing[0].path, who: "workshop" });
  }
  if (has(fields, "artisanId")) {
    const a = item2.artisanId;
    if (isBlank(a)) out.push({ code: "maker", label: "No maker profile", field: "artisanId", who: "workshop" });
    else if (refs?.artisans && !refs.artisans.has(String(a))) out.push({ code: "maker-missing", label: `Maker profile “${String(a)}” not found`, field: "artisanId", who: "curator" });
  }
  if (has(fields, "placement.surface")) {
    const surface2 = getPath(item2, "placement.surface");
    const at2 = getPath(item2, "placement.at");
    const r2 = surfaceRange(surface2);
    if (!r2) out.push({ code: "placement", label: isBlank(surface2) ? "No wall chosen" : `Unknown wall “${String(surface2)}”`, field: "placement.surface", who: "curator" });
    else if (typeof at2 !== "number" || !Number.isFinite(at2)) out.push({ code: "placement", label: "No position on the wall", field: "placement.at", who: "curator" });
    else if (at2 < r2.min - 1e-6 || at2 > r2.max + 1e-6) out.push({ code: "placement", label: `Outside its wall (${r2.min.toFixed(2)} to ${r2.max.toFixed(2)} m)`, field: "placement.at", who: "curator" });
  }
  for (const [path, set, word] of [
    ["exhibitId", refs?.exhibits ?? null, "exhibit"],
    ["artworkId", refs?.artworks ?? null, "artwork"]
  ]) {
    const v = item2[path];
    if (has(fields, path) && set && !isBlank(v) && !set.has(String(v))) out.push({ code: "related", label: `Related ${word} “${String(v)}” not found`, field: path, who: "curator" });
  }
  return out;
}

// src/admin/pages/content/ItemEditor.tsx
function validate(fields, draft) {
  const errs = {};
  for (const f of fields) {
    const v = getPath(draft, f.path);
    if (f.required && isBlank(v)) errs[f.path] = `${f.label.replace(/\s*\(.*\)$/, "")} is required.`;
    if ((f.type === "number" || f.type === "at") && typeof v === "number" && !Number.isFinite(v)) errs[f.path] = "Enter a number.";
    if (f.type === "at" && typeof v === "number" && Number.isFinite(v)) {
      const r2 = surfaceRange(getPath(draft, "placement.surface"));
      if (r2 && (v < r2.min - 1e-6 || v > r2.max + 1e-6)) errs[f.path] = `Outside this wall: ${r2.min.toFixed(2)} to ${r2.max.toFixed(2)} m.`;
    }
    if (f.type === "surface" && !isBlank(v) && !surfaceRange(v)) errs[f.path] = "This wall isn’t in the building. Choose another.";
    if (f.type === "color" && typeof v === "string" && v && !/^#[0-9a-f]{6}$/i.test(v)) errs[f.path] = "Use a colour like #2c3f6b.";
    if (f.type === "vec3" && Array.isArray(v) && v.some((n2) => typeof n2 !== "number" || !Number.isFinite(n2))) errs[f.path] = "Enter three numbers.";
  }
  return errs;
}
function refWarnings(fields, draft, refs) {
  const out = {};
  for (const f of fields) {
    if (f.type === "surface") {
      const w2 = surfaceWarning(getPath(draft, f.path));
      if (w2) out[f.path] = w2;
      continue;
    }
    if (f.type !== "ref" || !f.ref) continue;
    const v = getPath(draft, f.path);
    if (typeof v !== "string" || !v) continue;
    if (refs.exists(f.ref, v) === false)
      out[f.path] = f.ref === "artisan" ? `No maker profile “${v}” yet. Add it under Makers.` : `No ${f.ref === "artworks" ? "artwork" : "exhibit"} “${v}” in this exhibition.`;
  }
  return out;
}

// src/admin/pages/tour/validate.ts
var TOUR_MAX_STOPS = 80;
var ITEM_KINDS = ["artwork", "exhibit", "infographic", "object", "video"];
var num2 = (v) => typeof v === "number" && Number.isFinite(v);
var rec = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function validateStops(stops) {
  const errs = {};
  if (stops.length > TOUR_MAX_STOPS) errs.stops = `A tour has at most ${TOUR_MAX_STOPS} stops.`;
  const seen = /* @__PURE__ */ new Set();
  stops.forEach((s2, i) => {
    const at2 = `stops[${i}]`;
    if (typeof s2.id !== "string" || !ID_RE.test(s2.id)) errs[`${at2}.id`] = "Use letters, digits, “-”, “_” or “.”, starting with a letter or digit.";
    else if (seen.has(s2.id)) errs[`${at2}.id`] = `An earlier stop already uses “${s2.id}”.`;
    if (typeof s2.id === "string") seen.add(s2.id);
    for (const [k, max, word] of [
      ["place", 120, "A place"],
      ["title", 200, "A title"],
      ["text", 4e3, "A caption"]
    ]) {
      const v2 = s2[k];
      if (typeof v2 !== "string" || k !== "text" && !v2.trim()) errs[`${at2}.${k}`] = `${word} is required.`;
      else if (v2.length > max) errs[`${at2}.${k}`] = `At most ${max} characters (now ${v2.length}).`;
    }
    const v = rec(s2.view) ? s2.view : {};
    for (const k of ["x", "z", "yawDeg"]) if (!num2(v[k])) errs[`${at2}.view.${k}`] = "Enter a number.";
    if (num2(v.x) && Math.abs(v.x) > 200 || num2(v.z) && Math.abs(v.z) > 200) errs[`${at2}.view`] = "The standing point is outside the building.";
    if (v.pitchDeg !== void 0 && (!num2(v.pitchDeg) || Math.abs(v.pitchDeg) > 90)) errs[`${at2}.view.pitchDeg`] = "Between −90 and 90.";
    if (s2.dwellSec !== void 0 && (!num2(s2.dwellSec) || s2.dwellSec < 1 || s2.dwellSec > 600)) errs[`${at2}.dwellSec`] = "Between 1 and 600 seconds.";
    if (s2.item !== void 0 && s2.item !== null) {
      const it = rec(s2.item) ? s2.item : {};
      if (!ITEM_KINDS.includes(it.kind)) errs[`${at2}.item.kind`] = "Choose what kind of item.";
      if (typeof it.id !== "string" || !ID_RE.test(it.id)) errs[`${at2}.item.id`] = "Choose an item.";
    }
  });
  return errs;
}

// src/museum/config/workshopTextiles.ts
var KHATRI = "Khatri Ibrahim Isha";
var GIRIRAJ = "Giriraj Prasad Chhipa";
var RAMJAN = "Ramjan";
var KUTCH = "Kutch, Gujarat";
var JAIPUR = "Jaipur, Rajasthan";
var BALOTRA = "Balotra, Rajasthan";
var AJRAKH_T = "Hand block printing with resist and mordants; natural dyes";
var BAGRU_T = "Hand block printing with syahi and begar pastes; natural dyes";
var DABU_T = "Mud-resist (dabu) hand block printing; natural dyes";
var TRADITION_I18N = {
  Ajrakh: { hi: "अजरख", bn: "আজরখ" },
  Bagru: { hi: "बगरू", bn: "বাগরু" },
  Dabu: { hi: "दाबू", bn: "দাবু" }
};
var REGION_I18N = {
  [KUTCH]: { hi: "कच्छ, गुजरात", bn: "কচ্ছ, গুজরাট" },
  [JAIPUR]: { hi: "जयपुर, राजस्थान", bn: "জয়পুর, রাজস্থান" },
  [BALOTRA]: { hi: "बालोतरा, राजस्थान", bn: "বালোতরা, রাজস্থান" }
};
var ROWS = [
  // ── Khatri Ibrahim Isha, Kutch — Ajrakh: Gallery A and the reveal wall ──
  [
    1,
    "ajrakh-mihrab-arches",
    "hero-01",
    "Mihrab Arches",
    "मेहराबों की कतार",
    "মেহরাবের সারি",
    "Ajrakh",
    KHATRI,
    KUTCH,
    AJRAKH_T,
    "Cotton",
    "An indigo Ajrakh with a central column of turquoise-and-ochre arches, between bands of star lattice and sawtooth borders.",
    "Crafted by master artisan Khatri Ibrahim Isha of Kutch, Gujarat, this hand-block-printed Ajrakh textile transforms raw cotton into an indigo and earth masterpiece. Its central spine features turquoise-and-ochre mihrab arches with botanical motifs, framed by sawtooth borders and star-and-rosette latticework echoing western Indian sandstone screens. Rooted in a centuries-old ritual of oil-curing, teakwood block-printing with resist and mordants, and repeated indigo dyeing, this piece reflects the precise artistry of Kutch’s desert workshops."
  ],
  [
    2,
    "ajrakh-madder-pinstripes",
    "feature-03",
    "Madder-Red Pinstripes",
    "मजीठ-लाल महीन धारियाँ",
    "মঞ্জিষ্ঠা-লাল সরু ডোরা",
    "Ajrakh",
    KHATRI,
    KUTCH,
    AJRAKH_T,
    void 0,
    "A red Ajrakh: fine red pinstripes above a dense end panel of medallions and borders, on a black edge.",
    "Crafted by master artisan Khatri Ibrahim Isha of Kutch, Gujarat, this hand-block-printed Ajrakh textile celebrates natural red tones and geometric complexity. The fabric features fine horizontal madder-red pinstripes transitioning into a dense pallu filled with star-like medallions, floral lattices, and mihrab motifs in black, white, and red, framed by sharp kangura borders on charcoal-black edges. Created through the multi-stage Ajrakh resist-printing and natural-dyeing tradition using hand-carved woodblocks, madder, and iron, the piece embodies the ancestral mastery of Kutch’s craft."
  ],
  [
    3,
    "ajrakh-medallion-pallu",
    "hero-02",
    "Medallion Pallu",
    "पदकों वाला पल्लू",
    "পদক-নকশার আঁচল",
    "Ajrakh",
    KHATRI,
    KUTCH,
    AJRAKH_T,
    void 0,
    "An Ajrakh end panel: a trellis of medallions above rows of teardrop motifs and a fringe of pendants, on a black ground.",
    "Crafted by master artisan Khatri Ibrahim Isha of Kutch, Gujarat, this hand-block-printed Ajrakh textile features geometric medallions, undulating borders, and stylized floral motifs in deep indigo, madder red, and sky-blue against a charcoal-black ground. Its elaborate pallu transitions from a star-and-rosette trellis into rhythmic bands of circular medallions, teardrop foliage, and pendant fringes. Rooted in Kutch’s centuries-old natural-dyeing and resist-printing heritage—using hand-carved teakwood blocks, natural oils, mineral mordants, and fermented indigo and madder baths—this piece exemplifies the precision of traditional Ajrak craftsmanship."
  ],
  [
    4,
    "ajrakh-star-trellis",
    "feature-01",
    "Star-and-Rosette Trellis",
    "तारे और गुलाब-बूटे की जाली",
    "তারা ও গোলাপ-বুটির জাল",
    "Ajrakh",
    KHATRI,
    KUTCH,
    AJRAKH_T,
    void 0,
    "A close view of Ajrakh: blue-and-ochre rosettes in a star-shaped trellis on a black ground.",
    "Crafted by master artisan Khatri Ibrahim Isha of Kutch, Gujarat, this hand-block-printed Ajrakh textile features dense geometric medallions, undulating borders, and stylized floral butas in deep indigo, madder red, and soft sky-blue against a charcoal-black ground. Its elaborate pallu transitions from a star-and-rosette trellis into rhythmic bands of circular medallions, teardrop foliage, and pendant fringes. Rooted in Kutch's centuries-old resist-printing and natural-dyeing heritage—utilizing natural oils, hand-carved teakwood blocks with resist pastes and mineral mordants, and fermented indigo and madder baths—this piece exemplifies the precision and rich tonal layering of traditional Ajrak craftsmanship."
  ],
  [
    5,
    "ajrakh-indigo-abstraction",
    "feature-04",
    "Indigo Abstraction",
    "नील में अमूर्त रचना",
    "নীলে বিমূর্ত রচনা",
    "Ajrakh",
    KHATRI,
    KUTCH,
    AJRAKH_T,
    void 0,
    "A contemporary Ajrakh: white pinstripes on indigo, crossed by a diagonal band of black stripes and red circles.",
    "Crafted by master artisan Khatri Ibrahim Isha of Kutch, Gujarat, this contemporary Ajrakh piece reimagines traditional geometry through bold architectural abstraction. Set against a deep fermented-indigo ground, stepped columns of resist-printed vertical pinstripes with dark diamond accents frame a diagonal band of charcoal-black stripes and earth-red madder orbs. Rooted in centuries-old natural dyeing and resist-printing traditions—utilizing hand-carved teakwood blocks, mineral mordants, and successive indigo and madder baths—this work showcases the seamless translation of ancestral techniques into modern minimalism."
  ],
  // ── Giriraj Prasad Chhipa, Jaipur — Bagru: Gallery B and the craft court ──
  [
    6,
    "bagru-cobalt-vines",
    "feature-02",
    "Cobalt Vines",
    "नीली बेलें",
    "নীল লতা",
    "Bagru",
    GIRIRAJ,
    JAIPUR,
    BAGRU_T,
    void 0,
    "Blue vines with red and cream flowers and serrated leaves on a black ground.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, Rajasthan, this traditional Bagru hand-block-printed textile features sprawling cobalt-blue vines, madder-red and cream blossoms, and serrated leaves against a charcoal-black (syahi) ground. Rooted in Bagru’s mud-resist (dabu) and natural-dyeing heritage, the fabric is treated with myrobalan (harda) and hand-stamped using carved wooden blocks with iron-jaggery, alum-gum, and clay resist pastes. Through indigo vat immersion, madder root boiling, and sun-drying, the vibrant colors and organic warmth of traditional Bagru printing are brought to life."
  ],
  [
    7,
    "bagru-ochre-vines",
    "feature-07",
    "Ochre Vines and Pomegranates",
    "गेरुआ बेलें और अनार",
    "গেরুয়া লতা ও ডালিম",
    "Bagru",
    GIRIRAJ,
    JAIPUR,
    BAGRU_T,
    void 0,
    "Ochre-gold vines, white and blue flowers and pomegranates on a black ground.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, Rajasthan, this traditional Bagru hand-block-printed textile features a botanical narrative of warm ochre-gold vines, off-white and cobalt-blue blossoms, and pomegranate motifs against a deep charcoal-black (syahi) ground. Rooted in Bagru’s mud-resist (dabu) and natural-dyeing heritage, the fabric is treated with myrobalan (harda), hand-stamped with carved wooden blocks using fermented iron-and-jaggery paste, natural mordants, and clay resist, and sun-dried. Immersion in natural dye baths and washing under the Rajasthan sun reveal the luminous interplay of light and dark, showcasing the mastery of Bagru printing."
  ],
  [
    8,
    "bagru-peacocks-fish",
    "hero-03",
    "Peacocks and Fish",
    "मोर और मछलियाँ",
    "ময়ূর ও মাছ",
    "Bagru",
    GIRIRAJ,
    JAIPUR,
    BAGRU_T,
    void 0,
    "Off-white peacocks and fish among flourishes on a terracotta-red ground.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, this traditional Bagru hand-block-printed textile features stylized peacocks (mor) and schooling fish (machhli) amidst aquatic flourishes in off-white and black against an earthy terracotta-red ground. Rooted in Bagru mud-resist (dabu) and natural-dyeing heritage, the fabric is treated with myrobalan (harda), stamped using carved wooden blocks with fermented iron-and-jaggery paste, natural madder, alum, and clay resist, then sun-washed to reveal the organic warmth and rhythmic artistry of traditional printing."
  ],
  [
    9,
    "bagru-leaf-canopy",
    "hero-05",
    "Leaf Canopy",
    "पत्तियों का वितान",
    "পাতার চাঁদোয়া",
    "Bagru",
    GIRIRAJ,
    JAIPUR,
    BAGRU_T,
    "Cotton",
    "Overlapping leaves, striped in brick red and outlined in black, on a cream ground.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, this Bagru hand-block-printed textile features an organic canopy of overlapping veined leaves (patti) with brick-red stripes and charcoal-black outlines on a cream-beige ground. Rooted in Bagru’s heritage, the cotton is treated with myrobalan (harda), stamped using wooden blocks with iron-jaggery paste (syahi) and alum-gum paste (begar), and boiled in madder root to capture the timeless elegance of traditional hand-stamped printing.",
    // the stand-in was a wide panel (3.0 × 1.3 m): the hero box of Gallery A, so the portrait reads at hero size
    { maxWidth: 1.75, maxHeight: 2.3, centerHeight: 1.75 }
  ],
  [
    10,
    "bagru-sprigs",
    "study-13",
    "Sprigs on Crosshatch",
    "जालीदार ज़मीन पर बूटियाँ",
    "জালি জমিনে বুটি",
    "Bagru",
    GIRIRAJ,
    JAIPUR,
    BAGRU_T,
    "Cotton",
    "Rows of small black sprigs on a crosshatched brick-red and cream ground.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, this traditional Bagru hand-block-printed textile features charcoal-black botanical sprigs (buti) set against a crosshatched brick-red and cream-beige ground. Rooted in centuries-old heritage, the raw cotton is treated with myrobalan (harda), stamped using carved wooden blocks with alum-and-gum paste (begar) and fermented iron-and-jaggery paste (syahi), and finished through natural madder root boiling and sun-washing."
  ],
  // ── Giriraj Prasad Chhipa, Jaipur — Dabu: Gallery C ──
  [
    11,
    "dabu-indigo-lattice",
    "study-14",
    "Indigo Lattice",
    "नील जाली",
    "নীল জাফরি",
    "Dabu",
    GIRIRAJ,
    JAIPUR,
    DABU_T,
    void 0,
    "A white lattice enclosing indigo diamonds and pale blue rosettes.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, this traditional Dabu hand-block-printed textile features an undulating off-white lattice enclosing deep indigo diamonds and sky-blue floral rosettes. Rooted in Rajasthan’s mud-resist heritage, the process involves stamping a clay and natural gum paste using hand-carved blocks, dusting with sawdust, and multiple immersions in natural indigo vats. Sun-washing removes the resist to reveal crisp white outlines and layered tonal blues with organic veining, celebrating the tactile craft of earth, water, and indigo."
  ],
  [
    12,
    "dabu-crimson-jaal",
    "hero-04",
    "Crimson Floral Jaal",
    "लाल फूलों का जाल",
    "লাল ফুলের জাল",
    "Dabu",
    GIRIRAJ,
    JAIPUR,
    DABU_T,
    void 0,
    "A dense pattern of crimson and rose flowers with curling leaves.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, Rajasthan, this traditional Dabu hand-block-printed textile features a dense floral tapestry (jaal) of crimson and rose blossoms with curling foliage. Rooted in centuries-old mud-resist heritage, the artisan stamps a clay and gum paste (dabu) onto the cloth using hand-carved blocks, dusts it with sawdust, and dyes it in natural madder baths. Sun-washing removes the resist, revealing crisp off-white contours and organic crackle veining that celebrate traditional earth and botanical pigments.",
    // the stand-in was a tall narrow panel (1.2 × 2.7 m): the hero box of Gallery A
    { maxWidth: 1.75, maxHeight: 2.3 }
  ],
  [
    13,
    "dabu-lotus-rows",
    "feature-05",
    "Indigo Lotus Rows",
    "नील कमल की पंक्तियाँ",
    "নীল পদ্মের সারি",
    "Dabu",
    GIRIRAJ,
    JAIPUR,
    DABU_T,
    void 0,
    "Rows of indigo and blue lotus flowers, buds and stems on a crackled off-white ground.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, Rajasthan, this traditional Dabu hand-block-printed textile features rhythmic rows of deep indigo and cerulean-blue lotus blossoms, buds, and leafy stems against a crackled off-white ground. Using Rajasthan’s centuries-old mud-resist technique, the artisan stamps a local clay and chaff paste onto the cloth with hand-carved blocks, dusting it with sawdust to prevent smudging. Multiple natural indigo vat immersions and sun-washings remove the resist, revealing crisp off-white details and tonal blues with organic crackle veining."
  ],
  [
    14,
    "dabu-indigo-waves",
    "study-15",
    "Indigo Waves",
    "नील लहरें",
    "নীল ঢেউ",
    "Dabu",
    GIRIRAJ,
    JAIPUR,
    DABU_T,
    void 0,
    "Wavy white bands edged with dots, enclosing indigo and pale blue rosettes.",
    "Crafted by master artisan Giriraj Prasad Chhipa of Jaipur, this traditional Dabu hand-block-printed textile features undulating off-white wavy bands bordered by teardrop dots enclosing deep indigo and sky-blue floral rosettes. Rooted in Rajasthan’s mud-resist heritage, the process involves stamping a clay-and-gum paste (dabu) onto cloth using hand-carved blocks, dusting with sawdust, and immersing in natural indigo vats. Sun-washing removes the dried resist, revealing crisp white contours and layered tonal blues that celebrate traditional craftsmanship."
  ],
  [
    15,
    "dabu-olive-sunbursts",
    "study-09",
    "Olive Crosses and Sunbursts",
    "जैतूनी क्रॉस और सूर्य-फूल",
    "জলপাই-রঙা ক্রস ও সূর্যফুল",
    "Dabu",
    GIRIRAJ,
    JAIPUR,
    DABU_T,
    void 0,
    "Olive-green crosses and sunburst flowers in a grid on a crackled off-white ground.",
    "Handcrafted by master artisan Giriraj Prasad Chhipa of Jaipur using traditional Dabu mud-resist printing, this textile features a botanical grid of olive-green cross motifs and sunburst floral medallions against a crackled off-white ground. Created by stamping a clay-and-gum paste onto fabric with wooden blocks, dusting it with sawdust, and dyeing it in natural botanical baths like pomegranate or myrobalan and indigo, the process culminates in sun-washing to remove the resist, revealing crisp negative space and organic crackle veining."
  ],
  // ── Ramjan, Balotra — Dabu: Gallery D ──
  [
    16,
    "balotra-madder-medallion",
    "feature-08",
    "Madder Medallion",
    "मजीठ में मध्य-पदक",
    "মঞ্জিষ্ঠায় কেন্দ্রীয় পদক",
    "Dabu",
    RAMJAN,
    BALOTRA,
    DABU_T,
    void 0,
    "A square cloth in madder red, black and cream: a central square with four round medallions, a diamond trellis and layered borders.",
    "Crafted by master artisan Ramjan of Balotra, Rajasthan, this monumental Dabu hand-block-printed textile features a four-quadrant central medallion with concentric floral mandalas, a dense diagonal diamond trellis (jaal) of star-and-rosette motifs, and multi-tiered floral and sawtooth borders (kangura) in madder red, charcoal black, and warm blush-cream. Rooted in Balotra's Luni River mud-resist and natural-dyeing tradition, the fabric is hand-stamped using carved wooden blocks with a sun-dried dabu paste dusted with sawdust, syahi black outlines, and alum mordants for deep madder red. Subsequent dye baths and desert sun washings strip away the resist to reveal complex, balanced geometry that captures Balotra's enduring block-printing heritage."
  ],
  [
    17,
    "balotra-indigo-chaupar",
    "feature-10",
    "Indigo Chaupar",
    "नील में चौपड़",
    "নীলে চৌপড়",
    "Dabu",
    RAMJAN,
    BALOTRA,
    DABU_T,
    void 0,
    "A square indigo cloth: a red cross-shaped centre with four round medallions, a star trellis and layered borders.",
    "Crafted by master artisan Ramjan of Balotra, Rajasthan, this monumental Dabu hand-block-printed textile features a commanding architectural composition with a four-quadrant central square (chaupar) and four concentric circular floral mandalas against an indigo ground. A dense diagonal trellis (jaal) of star-and-rosette medallions is framed by multi-tiered floral, paisley, and white sawtooth borders (kangura) in indigo, madder red, sage green, and off-white. Rooted in Balotra's Luni River lineage, the fabric is hand-stamped using carved wooden blocks with a mud-resist paste (dabu), natural mordants, and repeated indigo and madder baths. Sun-washing reveals a rich interplay of color and geometry, showcasing the precision of Balotra’s block-printing heritage."
  ],
  [
    18,
    "balotra-vine-stripes",
    "tri-01",
    "Vine Stripes",
    "बेल की धारियाँ",
    "লতার ডোরা",
    "Dabu",
    RAMJAN,
    BALOTRA,
    DABU_T,
    void 0,
    "Vertical wavy ochre vine stripes with red buds between pinstripes, on an indigo-teal ground.",
    "Crafted by master artisan Ramjan of Balotra, Rajasthan, this Dabu hand-block-printed textile features rustic linear ornamentation on a deep indigo-teal ground. An ornamental multi-stripe border showcases four vertical, undulating ochre-yellow vine stripes (bail) with madder red buds and circular accents, framed by straight pinstripes of ochre, red, and navy-black. Created using historic mud-resist and natural-dyeing techniques along the Luni River, this piece reflects Ramjan's desert craftsmanship."
  ],
  [
    19,
    "balotra-arch-lotus",
    "tri-02",
    "Arch and Lotus",
    "मेहराब और कमल",
    "খিলান ও পদ্ম",
    "Dabu",
    RAMJAN,
    BALOTRA,
    DABU_T,
    void 0,
    "Twin ochre-and-black arch and lotus motifs with dotted rays, on a forest-teal ground.",
    "Crafted by master artisan Ramjan of Balotra, Rajasthan, this Dabu hand-block-printed textile features bold geometry on a deep forest-teal green ground. Printed with hand-carved wooden blocks in warm ochre-yellow and charcoal-black (syahi), the design centers on twin stylized triangular arch and lotus motifs framed by dotted diagonal rays and kangura borders. Rooted in Balotra's Luni River mud-resist lineage, the fabric uses a local clay and dabu resist paste, natural mineral mordants, and botanical dye baths, sun-dried to capture Ramjan's desert craftsmanship."
  ],
  [
    20,
    "balotra-buti",
    "tri-03",
    "Buti on Indigo-Teal",
    "नील-हरी ज़मीन पर बूटियाँ",
    "নীল-সবুজ জমিনে বুটি",
    "Dabu",
    RAMJAN,
    BALOTRA,
    DABU_T,
    "Cotton",
    "Rows of small reddish-ochre buti motifs on a textured indigo-teal ground.",
    "Crafted by master artisan Ramjan of Balotra, Rajasthan, this traditional Dabu hand-block-printed textile features minimalist repeat patterns on a textured, deep indigo-teal natural cotton ground. Adorned with horizontal rows of small, hand-stamped ovoid or leaf-like buti motifs in reddish-ochre with yellow-orange grid and dot patterns, the piece reflects Balotra's historic mud-resist and natural-dyeing lineage along the Luni River. Using a sun-dried local clay resist (dabu) and mineral mordants, the fabric is steeped in fermented indigo and botanical dye baths. Repeated sun-washing removes the dried mud, highlighting the tonal contrast between the red-speckled motifs and the uneven blue-green background."
  ]
];
var WORKSHOP_TEXTILES = ROWS.map(
  ([slide, slug, slot, title2, hi, bn, tradition, artisan, region, technique, material, alt2, description2, fit]) => ({
    slide,
    slug,
    slot,
    title: title2,
    tradition,
    artisan,
    region,
    technique,
    ...material ? { material } : {},
    description: description2,
    alt: alt2,
    i18n: {
      hi: { title: hi, tradition: TRADITION_I18N[tradition].hi, region: REGION_I18N[region].hi },
      bn: { title: bn, tradition: TRADITION_I18N[tradition].bn, region: REGION_I18N[region].bn }
    },
    ...fit ? { fit } : {}
  })
);

// src/museum/config/sourcedTextiles.ts
var MUSEUMS = {
  aic: { name: "Art Institute of Chicago", licence: "CC0 1.0 (public domain)" },
  cma: { name: "The Cleveland Museum of Art", licence: "CC0 1.0 (public domain)" },
  chsdm: { name: "Cooper Hewitt, Smithsonian Design Museum", licence: "CC0 1.0 (Smithsonian Open Access)" }
};
var T3 = {
  "Heirloom Textile": ["पुश्तैनी वस्त्र", "উত্তরাধিকারের বস্ত্র"],
  "Prayer Mat": ["नमाज़ की चटाई", "জায়নামাজ"],
  "Sacred Heirloom Textile (mawa or ma'a)": ["पवित्र पुश्तैनी वस्त्र (मावा या मा’आ)", "পবিত্র উত্তরাধিকারের বস্ত্র (মাওয়া বা মা’আ)"],
  "Chintz fragment": ["छींट का टुकड़ा", "ছিটের টুকরো"],
  Fragment: ["टुकड़ा", "টুকরো"],
  Hanging: ["टाँगने का वस्त्र", "দেয়ালে ঝোলানোর বস্ত্র"],
  Textile: ["वस्त्र", "বস্ত্র"],
  Panel: ["पैनल", "প্যানেল"],
  "Fragment of Mawa' or Ma'a (Sacred Heirloom Textile)": ["मावा या मा’आ (पवित्र पुश्तैनी वस्त्र) का टुकड़ा", "মাওয়া বা মা’আ (পবিত্র উত্তরাধিকারের বস্ত্র)-র টুকরো"]
};
var R = {
  India: ["भारत", "ভারত"],
  "Gujarat, India": ["गुजरात, भारत", "গুজরাট, ভারত"],
  "Jaipur, Rajasthan, India": ["जयपुर, राजस्थान, भारत", "জয়পুর, রাজস্থান, ভারত"],
  "Probably India": ["संभवतः भारत", "সম্ভবত ভারত"],
  "India; used in Fustat, Egypt": ["भारत; फ़ुस्तात, मिस्र में प्रयुक्त", "ভারত; ফুস্তাত, মিশরে ব্যবহৃত"]
};
var AIC_IIIF = (id, w2 = 3e3) => `https://www.artic.edu/iiif/2/${id}/full/${w2},/0/default.jpg`;
var CMA_PRINT = (acc) => `https://openaccess-cdn.clevelandart.org/${acc}/${acc}_print.jpg`;
var SI = (id) => `https://ids.si.edu/ids/download?id=${id}`;
var ROWS2 = [
  // ══ Grand Atrium ═══
  {
    slot: "feature-13",
    slug: "aic-2015-586",
    title: "Heirloom Textile",
    tradition: "Block-printed, resist-dyed",
    technique: "Cotton, plain woven, block printed and resist-dyed; two loom widths joined, all selvages present",
    material: "Cotton",
    date: "15th century",
    region: "India",
    size: "267.3 × 188 cm",
    description: "A 15th-century cotton cloth from India that the Art Institute of Chicago records as block printed and resist-dyed, made of two loom widths joined with all selvages present. A red field of stepped, cross-shaped medallions in a lattice is framed by patterned bands and plain red ends.",
    alt: "Large red cotton cloth with rows of stepped cream-outlined medallions, patterned side panels and plain red ends.",
    source: { museum: "aic", accession: "2015.586", record: "https://www.artic.edu/artworks/220750", image: AIC_IIIF("db4df7b4-20c6-472d-2830-af60731e672a"), credit: "Gift of Robert T. Coffland in memory of Mary Hunt Kahlenberg" },
    crop: { left: 107, top: 101, width: 2754, height: 1814 }
  },
  // ══ Craft court ═══
  {
    slot: "feature-06",
    slug: "cma-1937-581",
    title: "Prayer Mat",
    tradition: "Block-printed and painted",
    technique: "Block printed and painted quilted cotton",
    material: "Quilted cotton",
    date: "early 1800s",
    region: "India",
    size: "85.8 × 125.7 cm",
    description: "A quilted cotton prayer mat from India dated to the early 1800s, which the Cleveland Museum of Art records as block printed and painted. A pale central field with a floral medallion and scattered teardrop-shaped motifs is framed by several printed floral borders.",
    alt: "Rectangular quilted mat with a pale field, a central floral medallion, scattered teardrop motifs and layered floral borders.",
    source: { museum: "cma", accession: "1937.581", record: "https://clevelandart.org/art/1937.581", image: CMA_PRINT("1937.581"), credit: "Gift of Marion A. Parsons" },
    crop: { left: 37, top: 75, width: 3310, height: 2291 }
  },
  {
    slot: "runner-01",
    slug: "aic-2008-667",
    title: "Sacred Heirloom Textile (mawa or ma'a)",
    tradition: "Block-printed, resist and mordant dyed",
    technique: "Cotton, plain weave; block printed resist and mordant dyed",
    material: "Cotton",
    date: "14th/15th century",
    region: "India",
    size: "489 × 95.6 cm",
    description: "A long cotton cloth from India dated 14th/15th century, which the Art Institute of Chicago titles a sacred heirloom textile (mawa or ma'a) and records as block printed, resist and mordant dyed. Rows of blue and cream oval medallions on a deep red ground run its full 4.9-metre length between narrow patterned borders and end bands.",
    alt: "Very long cotton cloth patterned with rows of blue and cream oval medallions on a deep red ground.",
    source: { museum: "aic", accession: "2008.667", record: "https://www.artic.edu/artworks/194713", image: AIC_IIIF("1dc3d9c4-80fc-2823-dae3-f806d8343998"), credit: "Purchased with funds provided by the Alsdorf Foundation; James and Marilynn Alsdorf Acquisition Fund" },
    crop: { left: 51, top: 30, width: 2907, height: 582 }
  },
  {
    slot: "panel-02",
    slug: "chsdm-1962-175-14",
    title: "Fragment",
    tradition: "Block-printed",
    technique: "Block-printed on plain weave",
    material: "Cotton",
    date: "late 18th–early 19th century",
    region: "Jaipur, Rajasthan, India",
    size: "47 × 25.5 cm",
    description: "A cotton fragment made in Jaipur, Rajasthan, in the late 18th–early 19th century, block-printed in purple, brown, red and green on a cream ground. Cooper Hewitt describes the all-over pattern as a stylized floral form resembling pansies; it appears here as staggered rows of curling, teardrop-shaped sprays.",
    alt: "Cream cotton printed with staggered rows of purple teardrop-shaped floral sprays.",
    source: { museum: "chsdm", accession: "1962-175-14", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/132058", image: SI("CHSDM-8452BD8879F72-000001.jpg"), credit: "Gift of Nasli Heeramaneck" },
    crop: { left: 344, top: 64, width: 1786, height: 4154 }
  },
  {
    slot: "panel-03",
    slug: "chsdm-1962-175-9",
    title: "Fragment",
    tradition: "Block-printed",
    technique: "Block-printed on plain weave",
    material: "Cotton",
    date: "late 18th–early 19th century",
    region: "Jaipur, Rajasthan, India",
    size: "49.2 × 28 cm",
    description: "A cotton fragment made in Jaipur, Rajasthan, in the late 18th–early 19th century, block-printed in red, green, black and touches of brown on a rose ground. Cooper Hewitt describes an all-over pattern of a stylized floral form, with a small border stripe of black dots.",
    alt: "Rose-pink cotton printed with dense rows of small dark floral sprays above a dotted border stripe.",
    source: { museum: "chsdm", accession: "1962-175-9", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/132066", image: SI("CHSDM-BDF9B1CC4E362-000001.jpg"), credit: "Gift of Nasli Heeramaneck" },
    crop: { left: 429, top: 128, width: 1892, height: 4401 }
  },
  // ══ Gallery A ═══
  {
    slot: "panel-01",
    slug: "chsdm-1973-51-9",
    title: "Chintz fragment",
    tradition: "Chintz: block-printed and painted",
    technique: "Block-printed for outlines and imbricated background with mordant painted over resist for fillings (chintz) on plain weave",
    material: "Cotton",
    date: "1750–1800",
    region: "Probably India",
    size: "21 × 56.5 cm",
    description: "A chintz fragment probably made in India in 1750–1800; Cooper Hewitt records its outlines and imbricated background as block-printed, with mordant painted over resist for the fillings. Curving floral stems sit on white islands against a background of red ribbons and picotage.",
    alt: "Tall strip of white cotton with curving red and blue floral stems among wavy red ribbons.",
    source: { museum: "chsdm", accession: "1973-51-9", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/151808", image: SI("CHSDM-19D94367D0B92-000001.jpg"), credit: "Gift of Josephine Howell" },
    crop: { left: 61, top: 9, width: 2136, height: 5804 }
  },
  {
    slot: "study-04",
    slug: "cma-1925-491",
    title: "Fragment",
    tradition: "Resist-printed",
    technique: "Resist printed cotton",
    material: "Cotton",
    date: "1800s",
    region: "India",
    size: "48.3 × 69.9 cm",
    description: "A 19th-century cotton fragment from India, recorded by the Cleveland Museum of Art as resist printed. Small red motifs in a fine trellis cover a white ground above a deep red border band with a running floral pattern.",
    alt: "White cotton with a tiny red trellis pattern above a deep red floral border.",
    source: { museum: "cma", accession: "1925.491", record: "https://clevelandart.org/art/1925.491", image: CMA_PRINT("1925.491"), credit: "Purchase from the J. H. Wade Fund" },
    crop: { left: 103, top: 29, width: 3250, height: 2321 }
  },
  {
    slot: "study-03",
    slug: "aic-1957-518",
    title: "Panel",
    tradition: "Woodblock printed",
    technique: "Cotton; woodblock printed",
    material: "Cotton",
    date: "19th century",
    region: "India",
    size: "29.7 × 35.5 cm",
    description: "A small 19th-century cotton panel from India, recorded by the Art Institute of Chicago as woodblock printed. Pink and grey-green animals, a horse and rider, birds and flowering plants are scattered across a cream ground.",
    alt: "Cream cotton printed with pink and grey animals, a horse and rider, birds and flowering trees.",
    source: { museum: "aic", accession: "1957.518", record: "https://www.artic.edu/artworks/6693", image: AIC_IIIF("d98382ed-e302-92d9-6366-6ab44171a368"), credit: "Gift of Mrs. Murray M. Fuchsmann in memory of her mother, Bertha Stenge" },
    crop: { left: 170, top: 146, width: 2711, height: 2244 }
  },
  // salon hang (Gallery A, south partition)
  {
    slot: "salon-01",
    slug: "chsdm-1939-13-6",
    title: "Fragment",
    tradition: "Resist-printed",
    technique: "Resist-printed on plain weave",
    material: "Cotton",
    date: "14th–15th century",
    region: "India",
    size: "18.2 × 17.9 cm",
    description: "A small cotton fragment made in India in the 14th–15th century, recorded by Cooper Hewitt as resist-printed. Rosettes sit within squares formed by diagonally crossing lines and dots, reserved pale on a blue ground.",
    alt: "Ragged blue cotton fragment with a pale lattice of small rosettes.",
    source: { museum: "chsdm", accession: "1939-13-6", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/70079", image: SI("CHSDM-B29F4AFEF6D62-000001.jpg"), credit: "Purchased, The Au Panier Fleuri Fund" }
  },
  {
    slot: "salon-02",
    slug: "cma-1926-166",
    title: "Fragment",
    tradition: "Printed",
    technique: "Printed cotton",
    material: "Cotton",
    date: "early 1800s",
    region: "India",
    size: "72.4 × 50.2 cm",
    description: "An early 19th-century cotton fragment from India, recorded by the Cleveland Museum of Art as printed cotton. Small red flowering sprigs are set in staggered rows on a white ground above a plain lower edge.",
    alt: "White cotton with neat staggered rows of small red flowering sprigs.",
    source: { museum: "cma", accession: "1926.166", record: "https://clevelandart.org/art/1926.166", image: CMA_PRINT("1926.166"), credit: "Gift of Kenneth de B. Codrington" },
    crop: { left: 89, top: 80, width: 2244, height: 3196 }
  },
  {
    slot: "salon-03",
    slug: "aic-2011-271",
    title: "Fragment of Mawa' or Ma'a (Sacred Heirloom Textile)",
    tradition: "Block-printed, resist and mordant dyed",
    technique: "Cotton, plain weave; block printed resist and mordant dyed",
    material: "Cotton",
    date: "late 14th or 15th century",
    region: "Gujarat, India",
    size: "121.9 × 94.5 cm",
    description: "A fragment of a sacred heirloom textile (mawa' or ma'a) from India, late 14th or 15th century, recorded as block printed, resist and mordant dyed. The Art Institute of Chicago notes it was made in Gujarat for the Indonesian market and radiocarbon-dated to between 1382 and 1502; a block-printed group of a seated figure with three attendants repeats in rows across the red ground.",
    alt: "Red cotton fragment printed with rows of small repeated figure groups and a patterned side border.",
    source: { museum: "aic", accession: "2011.271", record: "https://www.artic.edu/artworks/212379", image: AIC_IIIF("baf55115-4298-0db5-2887-166bf28f9a05", 2890), credit: "Belle M. Borland Estate; Marie Walters Endowment Fund; The Christa C. Mayer Thurman Textile Endowment" },
    crop: { left: 61, top: 43, width: 2820, height: 2167 }
  },
  {
    slot: "salon-04",
    slug: "cma-1951-518",
    title: "Fragment",
    tradition: "Stamped resist, mordant dyed",
    technique: "Stamped resist, applied mordant, dyed; cotton",
    material: "Cotton",
    date: "1400s (?)",
    region: "India",
    size: "17.8 × 11.5 cm",
    description: 'A small cotton fragment from India dated "1400s (?)", recorded by the Cleveland Museum of Art as stamped resist with applied mordant, dyed. A bold grid of nested squares, crosses and quatrefoils is reserved pale on a rose-red ground.',
    alt: "Rose-red fragment with a pale pattern of nested squares and quatrefoils.",
    source: { museum: "cma", accession: "1951.518", record: "https://clevelandart.org/art/1951.518", image: CMA_PRINT("1951.518"), credit: "Purchase from the J. H. Wade Fund" }
  },
  {
    slot: "salon-05",
    slug: "cma-1925-685",
    title: "Fragment",
    tradition: "Block-printed gold leaf (varak)",
    technique: "Block printed with gold leaf (varak) on dark blue dyed plain weave cotton muslin",
    material: "Cotton muslin",
    date: "1800s",
    region: "India",
    size: "17.2 × 17.8 cm",
    description: "A 19th-century fragment of dark blue cotton muslin from India, block printed with gold leaf (varak) according to the Cleveland Museum of Art. Small gold flowering sprigs are spaced in rows across the deep blue ground.",
    alt: "Deep navy muslin with rows of small gold flowering sprigs.",
    source: { museum: "cma", accession: "1925.685", record: "https://clevelandart.org/art/1925.685", image: CMA_PRINT("1925.685"), credit: "Purchase from the J. H. Wade Fund" }
  },
  {
    slot: "salon-06",
    slug: "chsdm-1968-73-2",
    title: "Fragment",
    tradition: "Block-printed",
    technique: "Block printed on plain weave",
    material: "Cotton",
    date: "19th century",
    region: "India",
    size: "49 × 49 cm",
    description: "A round 19th-century cotton fragment made in India, block printed in reds, violet and green on a cream ground (Cooper Hewitt). Flower heads fill the circle around a central rosette medallion.",
    alt: "Circular cream cotton piece printed with red and violet flowers around a central rosette.",
    source: { museum: "chsdm", accession: "1968-73-2", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/143873", image: SI("CHSDM-76EEBCC599802-000001.jpg"), credit: "Gift of Alice B. Beer" }
  },
  {
    slot: "salon-07",
    slug: "chsdm-1902-1-975",
    title: "Fragment",
    tradition: "Block-printed, mordant and immersion dyed",
    technique: "Plain weave; block printed using mordants and immersion dyeing",
    material: "Cotton",
    date: "18th century",
    region: "India",
    size: "35.6 × 25.7 cm",
    description: "An 18th-century cotton fragment made in India, block printed using mordants and immersion dyeing (Cooper Hewitt). Poppy-like plants stand in staggered rows on a red ground with white dots.",
    alt: "Red cotton with white dots and staggered rows of tall poppy-like plants.",
    source: { museum: "chsdm", accession: "1902-1-975", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/12228", image: SI("CHSDM-1902-1-975MattFlynn.jpg"), credit: "Gift of John Pierpont Morgan" },
    crop: { left: 513, top: 126, width: 1890, height: 2772 }
  },
  // ══ Gallery D ═══
  {
    slot: "feature-09",
    slug: "chsdm-1968-135-92",
    title: "Hanging",
    tradition: "Block-printed mordants, madder dyed",
    technique: "Plain weave foundation; mordants for black, two reds, and lavender were block printed; madder dyed; yellow and blue applied by brush",
    material: "Cotton",
    date: "19th century",
    region: "India",
    size: "193 × 139.7 cm",
    description: "A 19th-century cotton hanging made in India; Cooper Hewitt records that its mordants for black, two reds and lavender were block printed and madder dyed, with yellow and blue applied by brush. A cypress tree rises from a mound inside a niche arch, a peacock on either side, in a field of flowers framed by deep flowering-vine borders.",
    alt: "Hanging with a niche arch containing a tall cypress tree and two peacocks, surrounded by wide floral borders.",
    source: { museum: "chsdm", accession: "1968-135-92", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/142760", image: SI("CHSDM-1968-135-92MattFlynn.jpg"), credit: "Gift of Harvey Smith" },
    crop: { left: 507, top: 198, width: 1917, height: 2607 }
  },
  {
    slot: "feature-11",
    slug: "chsdm-1953-90-21",
    title: "Textile",
    tradition: "Chintz: block-printed and painted",
    technique: "Block printed and painted (chintz)",
    material: "Cotton",
    date: "19th century",
    region: "India",
    size: "257 × 130 cm",
    description: "A 19th-century cotton panel made in India, recorded by Cooper Hewitt as block printed and painted (chintz). A flowered curtain drapes over a wine party of four large figures in flowered robes, with a small flowering tree beside a pool, framed by a wide scrolling floral border on a blue ground.",
    alt: "Printed panel showing four robed figures at a wine party beneath a draped curtain, framed by a blue floral border.",
    source: { museum: "chsdm", accession: "1953-90-21", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/109635", image: SI("CHSDM-F2F1E504590E2-000001.jpg"), credit: "Gift of Elizabeth Riefstahl" },
    crop: { left: 30, top: 30, width: 7348, height: 9898 }
  },
  {
    slot: "feature-12",
    slug: "aic-2015-590",
    title: "Heirloom Textile",
    tradition: "Block-printed, resist-dyed",
    technique: "Cotton, plain weave, block printed and resist-dyed",
    material: "Cotton",
    date: "17th/18th century",
    region: "India",
    size: "248.9 × 133.7 cm",
    description: "A cotton heirloom textile from India dated 17th/18th century, recorded by the Art Institute of Chicago as block printed and resist-dyed. A dark blue-green central field of red rosettes and stars is flanked by broad panels of patterned vertical stripes and red ends.",
    alt: "Cloth with a dark blue-green centre of red rosettes between broad panels of patterned vertical stripes.",
    source: { museum: "aic", accession: "2015.590", record: "https://www.artic.edu/artworks/220754", image: AIC_IIIF("cdac83f3-9180-f61c-66c7-e6b69df8c028"), credit: "Gift of Robert T. Coffland in memory of Mary Hunt Kahlenberg" },
    crop: { left: 98, top: 115, width: 2788, height: 1505 }
  },
  // ══ Reception ═══
  {
    slot: "study-11",
    slug: "chsdm-1939-13-16",
    title: "Fragment",
    tradition: "Resist-printed",
    technique: "Resist-printed on plain weave",
    material: "Cotton",
    date: "14th–15th century",
    region: "India; used in Fustat, Egypt",
    size: "17.7 × 22.5 cm",
    description: "A border fragment of fine cotton made in India in the 14th–15th century and used in Fustat, Egypt, recorded by Cooper Hewitt as resist-printed. White designs on a dark blue ground run in horizontal bands: a vine motif and geometric ornament of small white squares with blue centres.",
    alt: "Torn dark blue cotton border with white vine and dotted-diamond bands.",
    source: { museum: "chsdm", accession: "1939-13-16", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/70074", image: SI("CHSDM-ED81DEE77B1F2-000001.jpg"), credit: "Purchased, The Au Panier Fleuri Fund" }
  },
  {
    slot: "study-16",
    slug: "chsdm-1953-186-11",
    title: "Panel",
    tradition: "Block-printed and painted",
    technique: "Block printed and painted on plain weave",
    material: "Quilted cotton",
    date: "18th century",
    region: "India",
    size: "117 × 80 cm",
    description: "An 18th-century quilted cotton panel made in India, block printed and painted in red, dark purple, blue and gold on an undyed ground (Cooper Hewitt). Flowering sprays with small birds, corner spandrels and a central arabesque medallion fill the field, framed by wide floral borders.",
    alt: "Rectangular panel with a cream floral field, central medallion and wide red floral borders.",
    source: { museum: "chsdm", accession: "1953-186-11", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/108790", image: SI("CHSDM-1953-186-11MattFlynn.jpg"), credit: "Gift of Mary E. Dreier from the estate of Katherine S. Dreier" },
    crop: { left: 8, top: 35, width: 2017, height: 2904 }
  },
  {
    slot: "study-12",
    slug: "chsdm-1962-175-8",
    title: "Textile",
    tradition: "Block-printed",
    technique: "Block printed",
    material: "Cotton",
    date: "late 18th–early 19th century",
    region: "Jaipur, Rajasthan, India",
    size: "61.3 × 48.3 cm",
    description: "A cotton fragment made in Jaipur in the late 18th–early 19th century, block printed in red and green on a light green ground (Cooper Hewitt). A stylized poppy plant repeats in rows, with one border stripe of small flowers on white.",
    alt: "Light green cotton with rows of small red-flowered plants and a narrow floral border.",
    source: { museum: "chsdm", accession: "1962-175-8", record: "https://collection.cooperhewitt.org/view/objects/asitem/id/132065", image: SI("CHSDM-31D1B20953822-000001.jpg"), credit: "Gift of Nasli Heeramaneck" }
  }
];
var SOURCED_TEXTILES = ROWS2.map((r2) => ({
  ...r2,
  i18n: { hi: { title: T3[r2.title][0], region: R[r2.region][0] }, bn: { title: T3[r2.title][1], region: R[r2.region][1] } }
}));
function sourcedMetadata(t2) {
  return {
    Collection: MUSEUMS[t2.source.museum].name,
    "Object number": t2.source.accession,
    Size: t2.size,
    Credit: t2.source.credit,
    "Image licence": MUSEUMS[t2.source.museum].licence,
    Record: t2.source.record
  };
}

// src/museum/config/artworks.ts
var TRADITION = "Hand Block Printing";
var DESIGN_NOTE = "A design made for this exhibition, in the manner of a hand block print.";
function work(id, title2, image, placement, o) {
  return {
    id,
    title: title2,
    tradition: TRADITION,
    image: `/artworks/${image}.jpg`,
    placement,
    description: DESIGN_NOTE,
    placeholder: true,
    // hero placeholders ship with generated deep-zoom pyramids (scripts/generate-deepzoom.mjs)
    ...o.hero ? { deepZoom: `/deepzoom/${image}/image.dzi` } : {},
    ...o
  };
}
var S2 = BAY.southZ;
var N = BAY.northZ;
var CZ = COURT_CENTER.z;
var GD2 = MUSEUM.wings.galleryD;
var GDX2 = (GD2.minX + GD2.maxX) / 2;
var SALON_WASHED = { enabled: false };
var salon = (dz, cy) => ({ surface: "gallery-a-partition", at: S2 + dz, centerHeight: cy });
function hang(slot, t2) {
  const { placement, frame, spotlight, hero, exhibitId, label, maxWidth, maxHeight, physicalWidth } = slot;
  return {
    id: slot.id,
    title: t2.title,
    tradition: t2.tradition,
    artisan: t2.artisan,
    region: t2.region,
    technique: t2.technique,
    ...t2.material ? { material: t2.material } : {},
    description: t2.description,
    alt: t2.alt,
    image: `/artworks/${t2.slug}.jpg`,
    placement: t2.fit?.centerHeight !== void 0 ? { ...placement, centerHeight: t2.fit.centerHeight } : placement,
    maxWidth: t2.fit?.maxWidth ?? maxWidth,
    maxHeight: t2.fit?.maxHeight ?? maxHeight,
    ...physicalWidth !== void 0 ? { physicalWidth } : {},
    ...frame !== void 0 ? { frame } : {},
    ...spotlight !== void 0 ? { spotlight } : {},
    ...hero ? { hero } : {},
    ...exhibitId ? { exhibitId } : {},
    ...label !== void 0 ? { label } : {},
    placeholder: false,
    i18n: t2.i18n
  };
}
function hangSourced(slot, t2) {
  const { placement, frame, spotlight, hero, label, maxWidth, maxHeight } = slot;
  return {
    id: slot.id,
    title: t2.title,
    tradition: t2.tradition,
    region: t2.region,
    material: t2.material,
    technique: t2.technique,
    year: t2.date,
    description: t2.description,
    alt: t2.alt,
    image: `/artworks/${t2.slug}.jpg`,
    placement,
    maxWidth,
    maxHeight,
    ...frame !== void 0 ? { frame } : {},
    ...spotlight !== void 0 ? { spotlight } : {},
    ...hero ? { hero } : {},
    ...label !== void 0 ? { label } : {},
    placeholder: false,
    metadata: sourcedMetadata(t2),
    i18n: t2.i18n
  };
}
var STAND_INS = [
  // ══ Gallery A — south bay ═════════════════════════════════════════
  work("hero-01", "Hero Textile I", "hero-01", { surface: "gallery-a-outer", at: S2, centerHeight: 1.75 }, { hero: true, maxWidth: 1.75, maxHeight: 2.3, frame: "natural-wood", exhibitId: "block-01" }),
  work("feature-04", "Printed Length — Feature", "feature-04", { surface: "island-a-south-outer", at: S2, centerHeight: 1.65 }, { maxWidth: 2.6, maxHeight: 2.2, frame: "dark-wood" }),
  work("study-04", "Study IV", "study-04", { surface: "island-a-south-inner", at: S2 + 0.2 }, { maxWidth: 2.2, maxHeight: 1.4, frame: "textile-panel" }),
  // salon hang (labels gathered on the key panel 'info-salon')
  work("salon-01", "Salon Study I", "study-02", salon(0, 1.75), { maxWidth: 1, maxHeight: 1, frame: "natural-wood", label: false, spotlight: { spread: 2.3, intensity: 20 } }),
  work("salon-02", "Salon Study II", "study-07", salon(1.1, 2.05), { maxWidth: 0.62, maxHeight: 0.85, frame: "thin-black", label: false, spotlight: SALON_WASHED }),
  work("salon-03", "Salon Study III", "study-10", salon(1.1, 1.12), { maxWidth: 0.8, maxHeight: 0.62, frame: "white", label: false, spotlight: SALON_WASHED }),
  work("salon-04", "Salon Study IV", "study-05", salon(-1.1, 2.05), { maxWidth: 0.55, maxHeight: 0.8, frame: "brass-slim", label: false, spotlight: SALON_WASHED }),
  work("salon-05", "Salon Study V", "study-08", salon(-1.1, 1.12), { maxWidth: 0.7, maxHeight: 0.7, frame: "dark-wood", label: false, spotlight: SALON_WASHED }),
  work("salon-06", "Salon Study VI", "study-06", salon(-1.98, 1.6), { maxWidth: 0.6, maxHeight: 0.6, frame: "thin-black", label: false, spotlight: SALON_WASHED }),
  work("salon-07", "Salon Study VII", "study-01", salon(1.98, 1.6), { maxWidth: 0.5, maxHeight: 0.66, frame: "white", label: false, spotlight: SALON_WASHED }),
  // ══ Gallery A — north bay (door to Gallery D in the perimeter wall at z −16.2) ═══
  work("hero-02", "Hero Textile II", "hero-02", { surface: "gallery-a-outer", at: N + 2.5, centerHeight: 1.65 }, { hero: true, maxWidth: 2.4, maxHeight: 1.7, frame: "natural-wood", exhibitId: "block-02" }),
  work("feature-03", "Printed Panel — Feature", "feature-03", { surface: "island-a-north-outer", at: N, centerHeight: 1.72 }, { maxWidth: 1.9, maxHeight: 2.6, frame: "float-walnut" }),
  work("study-03", "Study III", "study-03", { surface: "island-a-north-inner", at: N + 0.2 }, { maxWidth: 1.3, maxHeight: 1.1, frame: "natural-wood" }),
  work("panel-01", "Tall Panel I", "panel-01", { surface: "gallery-a-partition", at: N, centerHeight: 1.8 }, { maxWidth: 1.05, maxHeight: 2.5, frame: "textile-panel" }),
  // ══ Gallery B — north-east bay (door to the courtyard at z −16.2) ═══
  work("hero-03", "Hero Textile III", "hero-03", { surface: "gallery-b-outer", at: N + 2.1, centerHeight: 1.65 }, { hero: true, maxWidth: 1.9, maxHeight: 1.9, frame: "dark-wood", exhibitId: "block-03" }),
  work("feature-02", "Resist-dyed Length — Feature", "feature-02", { surface: "island-b-outer", at: N + 0.2, centerHeight: 1.65 }, { maxWidth: 2.6, maxHeight: 2.1, frame: "thin-black" }),
  work("study-13", "Study XIII", "study-13", { surface: "island-b-inner", at: N - 0.1 }, { maxWidth: 1, maxHeight: 1.3, frame: "white" }),
  work("hero-05", "Hero Textile V", "hero-05", { surface: "gallery-b-partition", at: N, centerHeight: 1.6 }, { hero: true, maxWidth: 3, maxHeight: 1.3, frame: "thin-black", exhibitId: "block-05" }),
  // ══ Gallery C — south-east bay ═════════════════════════════════════
  work("hero-04", "Hero Textile IV", "hero-04", { surface: "gallery-c-outer", at: S2, centerHeight: 1.75 }, { hero: true, maxWidth: 1.2, maxHeight: 2.7, frame: "textile-panel", exhibitId: "block-04" }),
  work("feature-05", "Printed Panel — Feature", "feature-05", { surface: "island-c-outer", at: S2 + 0.2, centerHeight: 1.7 }, { maxWidth: 1.9, maxHeight: 2.3, frame: "brass-slim" }),
  work("study-09", "Study IX", "study-09", { surface: "island-c-inner", at: S2 }, { maxWidth: 1.1, maxHeight: 1.45, frame: "white" }),
  work("study-14", "Diptych — upper", "study-14", { surface: "gallery-c-partition", at: S2, centerHeight: 2.2 }, { maxWidth: 1.3, maxHeight: 0.95, frame: "dark-wood" }),
  work("study-15", "Diptych — lower", "study-15", { surface: "gallery-c-partition", at: S2, centerHeight: 1.1 }, { maxWidth: 1.3, maxHeight: 0.95, frame: "dark-wood" }),
  // ══ Craft court ════════════════════════════════════════════════════
  // reveal wall arrival face: title vinyl on the left third (WallGraphics), painting on the right
  work("feature-01", "The Reveal — Feature Painting", "feature-01", { surface: "reveal-south", at: 1.45, centerHeight: 1.95 }, { maxWidth: 3.7, maxHeight: 2.75, frame: "dark-wood" }),
  work("feature-06", "Court Feature", "feature-06", { surface: "reveal-north", at: 0, centerHeight: 1.95 }, { maxWidth: 4, maxHeight: 2.6, frame: "natural-wood" }),
  work("feature-07", "Standing Panel — Feature", "feature-07", { surface: "court-west", at: CZ, centerHeight: 2.1 }, { maxWidth: 2.3, maxHeight: 3.1, frame: "dark-wood", exhibitId: "block-06" }),
  work("runner-01", "Printed Runner", "runner-01", { surface: "court-east", at: CZ, centerHeight: 1.75 }, { maxWidth: 7.2, maxHeight: 1.4, frame: "textile-panel", exhibitId: "block-07", spotlight: { spread: 1.15 } }),
  work("panel-02", "Tall Panel II", "panel-02", { surface: "product-wall", at: -7.3, centerHeight: 1.95 }, { maxWidth: 1.2, maxHeight: 2.8, frame: "textile-panel" }),
  work("panel-03", "Tall Panel III", "panel-03", { surface: "product-wall", at: 7.3, centerHeight: 1.95 }, { maxWidth: 1.2, maxHeight: 2.8, frame: "textile-panel" }),
  // ══ Gallery D — regional gallery ═══════════════════════════════════
  work("tri-01", "Triptych — I", "tri-01", { surface: "gallery-d-north", at: GDX2 - 4.25, centerHeight: 2.35 }, { maxWidth: 1.5, maxHeight: 3.3, frame: "textile-panel" }),
  work("tri-02", "Triptych — II", "tri-02", { surface: "gallery-d-north", at: GDX2, centerHeight: 2.35 }, { maxWidth: 1.5, maxHeight: 3.3, frame: "textile-panel" }),
  work("tri-03", "Triptych — III", "tri-03", { surface: "gallery-d-north", at: GDX2 + 4.25, centerHeight: 2.35 }, { maxWidth: 1.5, maxHeight: 3.3, frame: "textile-panel" }),
  work("feature-08", "Regional Feature I", "feature-08", { surface: "gallery-d-west", at: -27.4, centerHeight: 2 }, { maxWidth: 3.2, maxHeight: 2.4, frame: "dark-wood", exhibitId: "block-08" }),
  work("feature-09", "Regional Feature II", "feature-09", { surface: "gallery-d-west", at: -6, centerHeight: 2 }, { maxWidth: 2.2, maxHeight: 2.8, frame: "float-walnut" }),
  work("feature-10", "Regional Feature III", "feature-10", { surface: "gallery-d-east", at: -27, centerHeight: 2 }, { maxWidth: 3.2, maxHeight: 2.4, frame: "natural-wood", exhibitId: "block-09" }),
  work("feature-11", "Regional Feature IV", "feature-11", { surface: "gallery-d-east", at: -7, centerHeight: 1.95 }, { maxWidth: 2, maxHeight: 2.7, frame: "textile-panel" }),
  work("feature-12", "Regional Feature V", "feature-12", { surface: "gallery-d-south", at: -24.5, centerHeight: 1.9 }, { maxWidth: 3.6, maxHeight: 2.2, frame: "dark-wood" }),
  // ══ Grand Atrium & reception ═══════════════════════════════════════
  work("feature-13", "Monumental Textile", "feature-13", { surface: "atrium-west", at: 12, centerHeight: 4.6 }, { maxWidth: 6, maxHeight: 3.8, frame: "textile-panel", label: false }),
  work("study-11", "Study XI", "study-11", { surface: "reception-west", at: 1.6, centerHeight: 1.55 }, { maxWidth: 0.8, maxHeight: 1, frame: "thin-black", spotlight: { intensity: 14 } }),
  work("study-16", "Study XVI", "study-16", { surface: "reception-west", at: 7.05, centerHeight: 1.55 }, { maxWidth: 0.72, maxHeight: 0.95, frame: "white", spotlight: { intensity: 14 } }),
  work("study-12", "Study XII", "study-12", { surface: "reception-east", at: 1.5, centerHeight: 1.55 }, { maxWidth: 1, maxHeight: 0.8, frame: "brass-slim", spotlight: { intensity: 14 } })
];
var TEXTILE_BY_SLOT = new Map(WORKSHOP_TEXTILES.map((t2) => [t2.slot, t2]));
var SOURCED_BY_SLOT = new Map(SOURCED_TEXTILES.map((t2) => [t2.slot, t2]));
var ARTWORKS = STAND_INS.map((a) => {
  const t2 = TEXTILE_BY_SLOT.get(a.id);
  if (t2) return hang(a, t2);
  const s2 = SOURCED_BY_SLOT.get(a.id);
  return s2 ? hangSourced(a, s2) : a;
});

// src/museum/config/exhibits.ts
var NOTE = "A carved printing block, modelled for this exhibition.";
var CZ2 = COURT_CENTER.z;
var S3 = BAY.southZ;
var N2 = BAY.northZ;
var SOURCED_SLOTS = new Set(SOURCED_TEXTILES.map((t2) => t2.slot));
var ex = (id, title2, artworkId, surface2, at2, placeholderMotif, inkColor) => ({
  id,
  title: title2,
  tradition: TRADITION,
  artworkId: SOURCED_SLOTS.has(artworkId) ? "" : artworkId,
  placement: { surface: surface2, at: at2 },
  placeholderMotif,
  inkColor,
  description: NOTE,
  placeholder: true
});
var EXHIBITS = [
  ex("block-01", "Printing Block I", "hero-01", "gallery-a-outer", S3 + 1.78, "rosette", "#2c3f6b"),
  ex("block-02", "Printing Block II", "hero-02", "gallery-a-outer", N2 + 0.4, "teardrop", "#9b3326"),
  ex("block-03", "Printing Block III", "hero-03", "gallery-b-outer", N2 + 0.25, "star-lattice", "#b7862f"),
  ex("block-04", "Printing Block IV", "hero-04", "gallery-c-outer", S3 - 1.46, "leaf-trail", "#2a2522"),
  ex("block-05", "Printing Block V", "hero-05", "gallery-b-partition", N2 + 2.39, "diamond", "#2c3f6b"),
  ex("block-06", "Printing Block VI", "feature-07", "court-west", CZ2 + 2.05, "teardrop", "#2c3f6b"),
  ex("block-07", "Printing Block VII", "runner-01", "court-east", CZ2 + 4.5, "rosette", "#9b3326"),
  ex("block-08", "Printing Block VIII", "feature-08", "gallery-d-west", -25, "star-lattice", "#1f2d4f"),
  ex("block-09", "Printing Block IX", "feature-10", "gallery-d-east", -29.5, "leaf-trail", "#7d2a20")
];

// src/museum/config/infographics.ts
var INFOGRAPHICS = [
  { id: "info-history", kicker: "01", title: "Regional History", body: PANEL_TEXTS["info-history"], icon: "map", placement: { surface: "product-wall", at: -3.6 }, width: 1.45, height: 1.95 },
  { id: "info-dyes", kicker: "02", title: "Natural Dyes", body: PANEL_TEXTS["info-dyes"], icon: "dye", placement: { surface: "product-wall", at: -1.2 }, width: 1.45, height: 1.95 },
  { id: "info-technique", kicker: "03", title: "Technique", body: PANEL_TEXTS["info-technique"], icon: "block", placement: { surface: "product-wall", at: 1.2 }, width: 1.45, height: 1.95 },
  {
    id: "info-process",
    kicker: "04",
    title: "Process",
    body: PANEL_TEXTS["info-process"],
    steps: ["Block", "Cloth", "Colour", "Print", "Finish"],
    icon: "process",
    placement: { surface: "product-wall", at: 3.6 },
    width: 1.45,
    height: 1.95
  },
  // Key panel for the salon hang in Gallery A-south (the seven fragments carry no individual labels; each opens its
  // own details). They are open-access museum pieces (sourcedTextiles.ts), so this text names only what they share.
  {
    id: "info-salon",
    kicker: "Salon",
    title: "Seven Fragments",
    body: "Seven pieces of cotton printed in India, 14th–19th century, from the open collections of Cooper Hewitt, the Cleveland Museum of Art and the Art Institute of Chicago. Select a piece for its details.",
    icon: "block",
    placement: { surface: "gallery-a-partition", at: -1.75, centerHeight: 1.45 },
    width: 0.56,
    height: 0.75,
    i18n: {
      hi: {
        title: "सात टुकड़े",
        body: "भारत में छपे सूती वस्त्र के सात टुकड़े, चौदहवीं–उन्नीसवीं शताब्दी, कूपर हेविट, क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट और शिकागो के आर्ट इंस्टीट्यूट के खुले संग्रहों से। विवरण के लिए कोई टुकड़ा चुनें।"
      },
      bn: {
        title: "সাতটি টুকরো",
        body: "ভারতে ছাপা সুতির কাপড়ের সাতটি টুকরো, চতুর্দশ–ঊনবিংশ শতক, কুপার হিউইট, ক্লিভল্যান্ড মিউজিয়াম অব আর্ট ও শিকাগোর আর্ট ইনস্টিটিউটের উন্মুক্ত সংগ্রহ থেকে। বিবরণের জন্য একটি টুকরো বেছে নিন।"
      }
    }
  },
  // Gallery D introduction, on the east wall just north of the doorway from Gallery A.
  { id: "info-gallery-d", kicker: "Gallery D", title: "Regional Gallery", body: PANEL_TEXTS["info-gallery-d"], icon: "map", placement: { surface: "gallery-d-east", at: -12.4 }, width: 1.2, height: 1.62 }
];
var EXHIBITION_TITLE = {
  kicker: "A Virtual Exhibition",
  title: "Hand Block Printing",
  subtitle: "Carved wood · pigment · cloth",
  intro: "Every pattern in these galleries begins as a block of carved wood pressed by hand onto cloth. Walk on to meet the textiles, the blocks that made them, and the craft between the two.",
  i18n: {
    hi: {
      kicker: "एक आभासी प्रदर्शनी",
      title: "हस्त ठप्पा छपाई",
      subtitle: "नक्काशीदार लकड़ी · रंग · कपड़ा",
      intro: "इन गैलरियों का हर नमूना नक्काशीदार लकड़ी के एक ठप्पे से शुरू होता है, जिसे हाथ से कपड़े पर दबाया जाता है। आगे बढ़िए और मिलिए वस्त्रों से, उन्हें बनाने वाले ठप्पों से, और दोनों के बीच के शिल्प से।"
    },
    bn: {
      kicker: "একটি ভার্চুয়াল প্রদর্শনী",
      title: "হাতের ব্লক ছাপা",
      subtitle: "খোদাই কাঠ · রং · কাপড়",
      intro: "এই গ্যালারিগুলির প্রতিটি নকশার শুরু খোদাই করা কাঠের একটি ব্লক থেকে, যা হাতে কাপড়ের উপর চেপে ধরা হয়। এগিয়ে চলুন — দেখুন বস্ত্রগুলি, সেগুলি তৈরির ব্লক, আর দুইয়ের মাঝের কারুশিল্প।"
    }
  }
};
var RECEPTION_WELCOME = {
  title: "Welcome",
  body: "Follow the central passage to the galleries. Galleries A, B and C open either side of it, the craft court lies beyond the reveal wall, and doorways lead on to Gallery D and the dye-garden courtyard.",
  i18n: {
    hi: {
      title: "स्वागत है",
      body: "गैलरियों तक जाने के लिए केंद्रीय गलियारे पर चलें। गैलरी A, B और C इसके दोनों ओर खुलती हैं, शिल्प प्रांगण अनावरण दीवार के पीछे है, और आगे के द्वार गैलरी D और रंग-उद्यान आँगन तक ले जाते हैं।"
    },
    bn: {
      title: "স্বাগতম",
      body: "গ্যালারিগুলিতে যেতে কেন্দ্রীয় পথ ধরে চলুন। গ্যালারি A, B ও C এর দুই পাশে খোলে, কারুশিল্প প্রাঙ্গণ উন্মোচন প্রাচীরের ওপারে, আর আরও এগিয়ে দরজাগুলি গ্যালারি D ও রং-বাগান উঠোনে নিয়ে যায়।"
    }
  }
};

// src/museum/config/videos.ts
var PORTRAIT_NOTE = "A short portrait film of the craft.";
var FILM_NOTE = "A short film made for this exhibition.";
var TH2 = MUSEUM.wings.theatre;
var thZ = (TH2.minZ + TH2.maxZ) / 2;
var thWidth = Math.min(13.5, (TH2.height - 0.45 - 0.4) * 16 / 9);
var thCentre = 0.45 + thWidth * 9 / 16 / 2;
var audX = TH2.minX + (TH2.maxX - TH2.minX) * 0.36;
var thPos = (lx, y, d) => [TH2.minX + d, y, thZ - lx];
var VIDEOS = [
  {
    id: "welcome-film",
    title: "Welcome Film",
    description: FILM_NOTE,
    src: "/videos/welcome-film.webm",
    poster: "/videos/welcome-film.jpg",
    placement: { surface: "atrium-north-west", at: -5.6, centerHeight: 3.1 },
    width: 6.4,
    screen: "led-wall",
    audio: { mode: "spatial", volume: 0.55, refDistance: 3, rolloff: 1.4, maxDistance: 30 },
    playback: "proximity",
    zone: "atrium",
    loop: true,
    placeholder: true
  },
  {
    id: "theatre-film",
    title: "Immersive Theatre — Feature Film",
    description: FILM_NOTE,
    src: "/videos/theatre-film.webm",
    poster: "/videos/theatre-film.jpg",
    placement: { surface: "theatre-screen", at: thZ, centerHeight: thCentre },
    width: thWidth,
    screen: "curved",
    curveDeg: 40,
    audio: {
      mode: "surround",
      volume: 0.8,
      refDistance: 5,
      rolloff: 1,
      maxDistance: 48,
      speakers: [
        // screen channels sit behind the acoustically transparent screen
        { channel: "FL", position: thPos(-thWidth * 0.32, thCentre, 0.55) },
        { channel: "FR", position: thPos(thWidth * 0.32, thCentre, 0.55) },
        { channel: "C", position: thPos(0, thCentre - 0.4, 0.45) },
        { channel: "LFE", position: thPos(-thWidth * 0.2, 0.45, 0.5) },
        // side surrounds on the long walls, level with the middle of the audience
        { channel: "SL", position: [audX, 3.4, TH2.maxZ - 0.35] },
        { channel: "SR", position: [audX, 3.4, TH2.minZ + 0.35] },
        // rear surrounds on the back (east) wall
        { channel: "BL", position: [TH2.maxX - 0.4, 3.4, thZ + 4.6] },
        { channel: "BR", position: [TH2.maxX - 0.4, 3.4, thZ - 4.6] }
      ]
    },
    playback: "proximity",
    zone: "theatre",
    loop: true,
    placeholder: true
  },
  {
    id: "process-film-1",
    title: "Process Film — Printing",
    description: FILM_NOTE,
    src: "/videos/process-film-1.webm",
    poster: "/videos/process-film-1.jpg",
    placement: { surface: "workshop-west", at: 3, centerHeight: 2.3 },
    width: 3.2,
    screen: "flat",
    audio: { mode: "spatial", volume: 0.45, refDistance: 2, rolloff: 1.8, maxDistance: 18 },
    playback: "proximity",
    activationDistance: 9,
    loop: true,
    placeholder: true
  },
  {
    id: "process-film-2",
    title: "Process Film — Dyeing",
    description: FILM_NOTE,
    src: "/videos/process-film-2.webm",
    poster: "/videos/process-film-2.jpg",
    placement: { surface: "workshop-south", at: 20.3, centerHeight: 2.4 },
    width: 3.2,
    screen: "flat",
    audio: { mode: "spatial", volume: 0.45, refDistance: 2, rolloff: 1.8, maxDistance: 18 },
    playback: "proximity",
    activationDistance: 9,
    loop: true,
    placeholder: true
  },
  // ── "Meet the maker" portrait screens at the east end of the workshop aisle, beside
  //    printing tables II and IV (placeholder: centre crops of the process films)
  {
    id: "maker-portrait-1",
    title: "Meet the Maker — Portrait I",
    description: PORTRAIT_NOTE,
    src: "/videos/process-film-1.webm",
    placement: { surface: "workshop-east", at: 12.15, centerHeight: 1.45 },
    kind: "portrait",
    stand: { x: 27.75, z: 12.15, rotationDeg: -70 },
    cropAspect: 9 / 16,
    width: 0.54,
    screen: "flat",
    audio: { mode: "spatial", volume: 0.38, refDistance: 1.2, rolloff: 2.2, maxDistance: 9 },
    lightSpill: false,
    playback: "proximity",
    activationDistance: 4.5,
    loop: true,
    placeholder: true
  },
  {
    id: "maker-portrait-2",
    title: "Meet the Maker — Portrait II",
    description: PORTRAIT_NOTE,
    src: "/videos/process-film-2.webm",
    placement: { surface: "workshop-east", at: 16.45, centerHeight: 1.45 },
    kind: "portrait",
    stand: { x: 27.75, z: 16.45, rotationDeg: -110 },
    cropAspect: 9 / 16,
    width: 0.54,
    screen: "flat",
    audio: { mode: "spatial", volume: 0.38, refDistance: 1.2, rolloff: 2.2, maxDistance: 9 },
    lightSpill: false,
    playback: "proximity",
    activationDistance: 4.5,
    loop: true,
    placeholder: true
  }
];

// src/museum/content/artisans.ts
var placeholder2 = (id, n2) => ({
  id,
  name: `Maker profile ${n2}`,
  cluster: "",
  craft: "Hand block printing",
  bio: "",
  portrait: "",
  contact: "",
  website: "",
  shopUrl: "",
  commissionUrl: "",
  verified: false,
  placeholder: true,
  sort: n2
});
var ARTISANS = [placeholder2("artisan-placeholder-01", 1), placeholder2("artisan-placeholder-02", 2)];
var SEED_ARTISAN_LINKS = {
  artworks: { "hero-01": "artisan-placeholder-01", "hero-02": "artisan-placeholder-01", "hero-03": "artisan-placeholder-02", "hero-04": "artisan-placeholder-02", "hero-05": "artisan-placeholder-02" },
  exhibits: { "block-01": "artisan-placeholder-01", "block-02": "artisan-placeholder-01", "block-03": "artisan-placeholder-02", "block-04": "artisan-placeholder-02", "block-05": "artisan-placeholder-02" }
};

// src/museum/content/content.ts
function bundledContent() {
  const link = (list, c2) => list.map((x) => x.artisanId || !SEED_ARTISAN_LINKS[c2]?.[x.id] ? x : { ...x, artisanId: SEED_ARTISAN_LINKS[c2][x.id] });
  return {
    version: 0,
    exhibition: { ...EXHIBITION_TITLE },
    welcome: { ...RECEPTION_WELCOME },
    artworks: link(structuredClone(ARTWORKS), "artworks"),
    exhibits: link(structuredClone(EXHIBITS), "exhibits"),
    infographics: structuredClone(INFOGRAPHICS),
    videos: structuredClone(VIDEOS),
    objects: structuredClone(SCENE_OBJECTS)
  };
}
function placeable(item2) {
  if (!item2 || typeof item2 !== "object") return false;
  const p = item2.placement;
  if (!p || typeof p !== "object" || !("surface" in p)) return true;
  return typeof p.surface === "string" && p.surface in SURFACES && (p.at === void 0 || typeof p.at === "number" && Number.isFinite(p.at));
}

// .sutradhar/server.mjs
// @__NO_SIDE_EFFECTS__
function route(handler) {
  return handler;
}
var API_VERSION = 0;
var DEFAULT_DELETED_KEY = "";
var nowIso = () => "";
var siteId = () => "hand-block";
var metaKey = (k) => k;
var currentSite = () => ({ defaultExhibitionId: "" });
var parseJson = (v) => typeof v === "string" ? JSON.parse(v) : v;
var hasRole = () => true;
var isCollection = () => true;
var findExhibition = (db) => db.row ?? { id: "exhibition", title: "" };
var toExhibition = () => ({});
var putItem = (db, _collection, item2) => {
  db.saved = item2;
  return { item: item2 };
};
var putMetaJson = (db, _key, value) => {
  db.saved = value;
};
var upsertArtisan = (db, id, row) => {
  db.saved = { id, ...row };
  return true;
};
var toArtisan = () => void 0;
var nothing = () => void 0;
var seenThrough = (_db, _url, doc) => doc;

// src/server/util.ts
var HttpError = class extends Error {
  status;
  body;
  constructor(status, message, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
};
var fail = (status, message) => {
  throw new HttpError(status, message);
};
function isRecord(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
var ITEM_KINDS2 = ["artwork", "exhibit", "infographic", "video", "object"];
var isItemKind = (v) => typeof v === "string" && ITEM_KINDS2.includes(v);
var ID_RE2 = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;

// src/server/handlers/artisans.ts
var TEXT_FIELDS = [
  ["name", "name", 120],
  ["cluster", "cluster", 200],
  ["craft", "craft", 120],
  ["bio", "bio", 5e3],
  ["portrait", "portrait", 1e3],
  ["contact", "contact", 300]
];
var URL_FIELDS = [
  ["website", "website"],
  ["shopUrl", "shop_url"],
  ["commissionUrl", "commission_url"]
];
var findArtisan = (db, id) => db.one("SELECT * FROM artisans WHERE id = $1 AND site = $2", [id, siteId()]);
var publicArtisans = route(({ db }) => nothing(db));
var publicArtisan = route((c2) => {
  const r2 = findArtisan(c2.db, decodeURIComponent(c2.params.id));
  return r2 ? toArtisan(r2) : fail(404, "Maker not found");
});
var adminListArtisans = route((c2) => {
  c2.requireCurator();
  return nothing(c2.db);
});
var adminPutArtisan = route((c2) => {
  const user = c2.requireCurator();
  const id = decodeURIComponent(c2.params.id);
  if (!ID_RE2.test(id)) return fail(400, 'Invalid id (letters, digits, "_", "-", "." — max 100)');
  const b2 = c2.json({ maxBytes: 64 * 1024 });
  if (!isRecord(b2)) return fail(400, "Body must be a JSON object");
  if (b2.id !== void 0 && b2.id !== id) return fail(400, "Body id does not match URL id");
  const v = {};
  for (const [key, col, max] of TEXT_FIELDS) {
    const x = b2[key] ?? "";
    if (typeof x !== "string") return fail(400, `"${key}" must be a string`);
    if (x.length > max) return fail(400, `"${key}" is too long (max ${max})`);
    v[col] = x.trim();
  }
  if (!v.name) return fail(400, '"name" is required');
  for (const [key, col] of URL_FIELDS) {
    const x = b2[key] ?? "";
    if (typeof x !== "string" || x.length > 1e3) return fail(400, `"${key}" must be a URL string`);
    const s2 = x.trim();
    if (s2 && !/^https?:\/\/[^\s]+$/i.test(s2)) return fail(400, `"${key}" must start with http:// or https://`);
    v[col] = s2;
  }
  const portrait = String(v.portrait);
  if (portrait && !/^(https?:\/\/|\/)[^\s]*$/i.test(portrait)) return fail(400, '"portrait" must be an http(s) URL or a /path');
  v.verified = b2.verified === true ? 1 : 0;
  v.placeholder = b2.placeholder === true ? 1 : 0;
  v.sort = typeof b2.sort === "number" && Number.isFinite(b2.sort) ? Math.round(b2.sort) : 0;
  const existed = !!findArtisan(c2.db, id);
  c2.db.tx((q) => {
    if (!upsertArtisan(q, id, v)) fail(409, "This id is already used by a maker of the other museum that shares this database. Choose another id.");
    nothing(q, user, {
      action: existed ? "artisan.update" : "artisan.create",
      targetKind: "artisan",
      targetId: id,
      summary: `${existed ? "Saved" : "Added"} maker profile “${String(v.name)}”`
    });
    nothing(q);
  });
  const r2 = findArtisan(c2.db, id);
  return toArtisan(r2);
});
var adminDeleteArtisan = route((c2) => {
  const user = c2.requireCurator();
  const id = decodeURIComponent(c2.params.id);
  const row = findArtisan(c2.db, id);
  if (!row) return fail(404, "Maker not found");
  c2.db.tx((q) => {
    const k = q.run("DELETE FROM artisans WHERE id = $1 AND site = $2", [id, siteId()]);
    if (!k) return;
    nothing(q, user, { action: "artisan.delete", targetKind: "artisan", targetId: id, summary: `Deleted maker profile “${row.name}”` });
    nothing(q);
  });
  return { ok: true };
});
function artisanUsage(db, id) {
  const rows = db.query(
    `SELECT ci.exhibition_id, ci.collection, ci.json FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id
     WHERE e.site = $1 ORDER BY e.is_default DESC, e.sort, ci.collection, ci.sort`,
    [siteId()]
  );
  return rows.flatMap((r2) => {
    const item2 = parseJson(r2.json);
    if (item2.artisanId !== id) return [];
    const itemId = String(item2.id ?? "");
    return [{ exhibitionId: r2.exhibition_id, collection: r2.collection, id: itemId, title: typeof item2.title === "string" && item2.title ? item2.title : itemId }];
  });
}
var adminArtisanUsage = route((c2) => {
  c2.requireCurator();
  const id = decodeURIComponent(c2.params.id);
  if (!findArtisan(c2.db, id)) return fail(404, "Maker not found");
  return { usage: artisanUsage(c2.db, id) };
});

// src/server/handlers/content.ts
var EXHIBITION_KEYS = ["kicker", "title", "subtitle", "intro"];
var SINGULAR = { artworks: "artwork", exhibits: "exhibit", infographics: "infographic", videos: "video", objects: "object" };
var titleOf = (item2, id) => typeof item2?.title === "string" && item2.title.trim() ? item2.title.trim() : id;
function cleanI18n(v, fields) {
  if (!isRecord(v)) return void 0;
  const out = {};
  for (const { id: lang } of OTHERS) {
    const l = v[lang];
    if (!isRecord(l)) continue;
    const o = {};
    for (const f of fields) if (typeof l[f] === "string" && l[f].trim()) o[f] = l[f].slice(0, 5e3);
    if (Object.keys(o).length) out[lang] = o;
  }
  return Object.keys(out).length ? out : void 0;
}
function adminExhibition(c2) {
  const ex2 = findExhibition(c2.db, c2.url.searchParams.get("exhibition"));
  return ex2 ?? fail(404, "Exhibition not found");
}
var health = route(({ db }) => ({ ok: true, version: API_VERSION, contentVersion: nothing(db), db: db.dialect }));
var publicContent = route((c2) => {
  const slug = c2.url.searchParams.get("exhibition");
  if (!slug) return seenThrough(c2.db, c2.url, nothing(c2.db));
  const ex2 = findExhibition(c2.db, slug);
  if (!ex2) return fail(404, "Exhibition not found");
  if (ex2.status !== "published") {
    const u = c2.user();
    if (!u || !hasRole(u.role, "curator")) return fail(404, "Exhibition not found");
  }
  return seenThrough(c2.db, c2.url, nothing(c2.db, ex2.id));
});
var textAudit = (actor, ex2, action, summary) => (q) => nothing(q, actor, { action, targetKind: "exhibition", targetId: ex2.id, exhibitionId: ex2.id, summary });
var putExhibition = route((c2) => {
  const user = c2.requireCurator();
  const ex2 = adminExhibition(c2);
  const b2 = c2.json();
  if (!isRecord(b2)) return fail(400, "Body must be an object");
  const text2 = {};
  for (const k of EXHIBITION_KEYS) {
    if (typeof b2[k] !== "string") return fail(400, `"${k}" must be a string`);
    text2[k] = b2[k];
  }
  const i18n = cleanI18n(b2.i18n, EXHIBITION_KEYS);
  if (i18n) text2.i18n = i18n;
  putMetaJson(c2.db, "exhibition", text2, ex2.id, textAudit(user, ex2, "content.exhibitionText", `Edited the gallery introduction of “${ex2.title}”`));
  return text2;
});
var putWelcome = route((c2) => {
  const user = c2.requireCurator();
  const ex2 = adminExhibition(c2);
  const b2 = c2.json();
  if (!isRecord(b2) || typeof b2.title !== "string" || typeof b2.body !== "string") return fail(400, "Body must be { title: string, body: string }");
  const i18n = cleanI18n(b2.i18n, ["title", "body"]);
  const welcome = { title: b2.title, body: b2.body, ...i18n ? { i18n } : {} };
  putMetaJson(c2.db, "welcome", welcome, ex2.id, textAudit(user, ex2, "content.welcome", `Edited the welcome text of “${ex2.title}”`));
  return welcome;
});
var num3 = (v) => typeof v === "number" && Number.isFinite(v);
var bad = (field, message) => {
  throw new HttpError(400, message, { field });
};
var TOUR_MAX_STOPS2 = 80;
function validateTour(input) {
  if (!Array.isArray(input)) return bad("stops", "A tour is a list of stops.");
  if (input.length > TOUR_MAX_STOPS2) return bad("stops", `A tour has at most ${TOUR_MAX_STOPS2} stops.`);
  const ids = /* @__PURE__ */ new Set();
  return input.map((s2, i) => {
    const at2 = `stops[${i}]`;
    const n2 = i + 1;
    if (!isRecord(s2)) return bad(at2, `Stop ${n2} couldn’t be read as a stop.`);
    if (typeof s2.id !== "string" || !ID_RE2.test(s2.id)) return bad(`${at2}.id`, `Stop ${n2} needs an “id” of letters, digits, “-” or “_”.`);
    if (ids.has(s2.id)) return bad(`${at2}.id`, `Stop ${n2} has the same id as an earlier stop (“${s2.id}”).`);
    ids.add(s2.id);
    const out = { id: s2.id };
    for (const [k, max] of [["place", 120], ["title", 200], ["text", 4e3]]) {
      if (typeof s2[k] !== "string") return bad(`${at2}.${k}`, `Stop ${n2} needs a “${k}”.`);
      if (s2[k].length > max) return bad(`${at2}.${k}`, `Stop ${n2}: “${k}” is too long (at most ${max} characters).`);
      out[k] = s2[k];
    }
    const v = s2.view;
    if (!isRecord(v)) return bad(`${at2}.view`, `Stop ${n2} needs a “view” with x, z and yawDeg.`);
    for (const k of ["x", "z", "yawDeg"]) {
      if (!num3(v[k])) return bad(`${at2}.view.${k}`, `Stop ${n2}: “view.${k}” must be a number.`);
    }
    if (Math.abs(v.x) > 200 || Math.abs(v.z) > 200) return bad(`${at2}.view`, `Stop ${n2}: the standing point is outside the building.`);
    if (v.pitchDeg !== void 0 && (!num3(v.pitchDeg) || Math.abs(v.pitchDeg) > 90)) return bad(`${at2}.view.pitchDeg`, `Stop ${n2}: “view.pitchDeg” must be a number between -90 and 90.`);
    out.view = { x: v.x, z: v.z, yawDeg: v.yawDeg, ...v.pitchDeg !== void 0 ? { pitchDeg: v.pitchDeg } : {} };
    if (s2.dwellSec !== void 0) {
      if (!num3(s2.dwellSec) || s2.dwellSec < 1 || s2.dwellSec > 600) return bad(`${at2}.dwellSec`, `Stop ${n2}: “dwellSec” must be between 1 and 600 seconds.`);
      out.dwellSec = s2.dwellSec;
    }
    if (s2.item !== void 0 && s2.item !== null) {
      if (!isRecord(s2.item)) return bad(`${at2}.item`, `Stop ${n2}: “item” needs a kind and an id.`);
      if (!isItemKind(s2.item.kind)) return bad(`${at2}.item.kind`, `Stop ${n2}: “item.kind” must be one of ${ITEM_KINDS2.join(", ")}.`);
      if (typeof s2.item.id !== "string" || !ID_RE2.test(s2.item.id)) return bad(`${at2}.item.id`, `Stop ${n2}: “item.id” must be an item id.`);
      out.item = { kind: s2.item.kind, id: s2.item.id };
    }
    if (s2.cue !== void 0) {
      if (!isRecord(s2.cue) || s2.cue.time !== void 0 && !["morning", "midday", "golden", "dusk", "night"].includes(s2.cue.time)) return bad(`${at2}.cue`, `Stop ${n2}: “cue.time” must be morning, midday, golden, dusk or night.`);
      if (s2.cue.time !== void 0) out.cue = { time: s2.cue.time };
    }
    const i18n = cleanI18n(s2.i18n, ["place", "title", "text"]);
    if (i18n) out.i18n = i18n;
    if (s2.narrationAudio !== void 0) {
      if (!isRecord(s2.narrationAudio)) return bad(`${at2}.narrationAudio`, `Stop ${n2}: “narrationAudio” maps a language to an audio address.`);
      const audio = {};
      for (const [lang, url] of Object.entries(s2.narrationAudio)) {
        if (!isLanguage(lang)) return bad(`${at2}.narrationAudio.${lang}`, `Stop ${n2}: “${lang}” is not one of the museum’s languages.`);
        if (typeof url !== "string" || url.length > 1e3 || !/^(https?:\/\/|\/)\S*$/i.test(url)) {
          return bad(`${at2}.narrationAudio.${lang}`, `Stop ${n2}: the ${lang} narration must be an http(s) address or a /path.`);
        }
        audio[lang] = url;
      }
      if (Object.keys(audio).length) out.narrationAudio = audio;
    }
    return out;
  });
}
var putTour = route((c2) => {
  const user = c2.requireCurator();
  const ex2 = adminExhibition(c2);
  const b2 = c2.json({ maxBytes: 256 * 1024 });
  if (!isRecord(b2) || !("stops" in b2)) return fail(400, "Body must be { stops: TourStop[] | null }");
  if (b2.stops === null || Array.isArray(b2.stops) && b2.stops.length === 0) {
    putMetaJson(c2.db, "tour", null, ex2.id, textAudit(user, ex2, "content.tour", `Went back to the bundled tour in “${ex2.title}”`));
    return { stops: null };
  }
  const stops = validateTour(b2.stops);
  putMetaJson(c2.db, "tour", stops, ex2.id, textAudit(user, ex2, "content.tour", `Saved the tour of “${ex2.title}” (${stops.length} stops)`));
  return { stops };
});
var resetContent = route((c2) => {
  const user = c2.requireAdmin();
  const ex2 = adminExhibition(c2);
  nothing(c2.db, nothing(), false, ex2.id, user);
  nothing(c2.db, user, {
    action: "content.reset",
    targetKind: "exhibition",
    targetId: ex2.id,
    exhibitionId: ex2.id,
    summary: `Reset “${ex2.title}” to the bundled content (replaced items are in the trash)`
  });
  return { ok: true };
});
var listCollection = route((c2) => {
  c2.requireCurator();
  const { collection } = c2.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const ex2 = adminExhibition(c2);
  return nothing(c2.db, collection, ex2.id);
});
var expectedOf = (c2) => c2.req.headers.get("x-expected-updated-at")?.trim() || void 0;
var STAMP_KEYS = ["updatedAt", "updatedBy"];
var putContentItem = route((c2) => {
  const user = c2.requireCurator();
  const { collection } = c2.params;
  const id = decodeURIComponent(c2.params.id);
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  if (!ID_RE2.test(id)) return fail(400, 'Invalid id (letters, digits, "_", "-", "." — max 100)');
  const ex2 = adminExhibition(c2);
  const b2 = c2.json({ maxBytes: 512 * 1024 });
  if (!isRecord(b2)) return fail(400, "Body must be a JSON object");
  if (b2.id !== void 0 && b2.id !== id) return fail(400, "Body id does not match URL id");
  if (typeof b2.title !== "string" || !b2.title.trim()) return fail(400, '"title" is required');
  const item2 = { ...b2, id };
  for (const k of STAMP_KEYS) delete item2[k];
  const r2 = putItem(c2.db, collection, item2, ex2.id, {
    actor: user,
    expectedUpdatedAt: expectedOf(c2),
    onWrite: (q, w2) => nothing(q, user, {
      action: w2.op === "create" ? "content.create" : "content.update",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex2.id,
      summary: `${w2.op === "create" ? "Added" : "Saved"} ${SINGULAR[collection]} “${titleOf(item2, id)}”`
    })
  });
  return { ...item2, updatedAt: r2.updatedAt, updatedBy: r2.updatedBy };
});
var deleteContentItem = route((c2) => {
  const user = c2.requireCurator();
  const { collection } = c2.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const id = decodeURIComponent(c2.params.id);
  const ex2 = adminExhibition(c2);
  const r2 = nothing(c2.db, collection, id, ex2.id, {
    actor: user,
    expectedUpdatedAt: expectedOf(c2),
    onWrite: (q, w2) => nothing(q, user, {
      action: "content.delete",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex2.id,
      summary: `Deleted ${SINGULAR[collection]} “${titleOf(w2.previous, id)}”`
    })
  });
  if (!r2) return fail(404, "Item not found");
  return { ok: true };
});
var contentStamps = route((c2) => {
  c2.requireCurator();
  const ex2 = adminExhibition(c2);
  return { stamps: nothing(c2.db, ex2.id) };
});
function itemParams(c2) {
  const { collection } = c2.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const id = decodeURIComponent(c2.params.id);
  if (!ID_RE2.test(id)) return fail(400, "Invalid id");
  return { collection, id };
}
var contentHistory = route((c2) => {
  c2.requireCurator();
  const { collection, id } = itemParams(c2);
  const ex2 = adminExhibition(c2);
  return { revisions: nothing(c2.db, ex2.id, collection, id) };
});
var contentRestore = route((c2) => {
  const user = c2.requireCurator();
  const { collection, id } = itemParams(c2);
  const ex2 = adminExhibition(c2);
  const b2 = c2.json();
  if (!isRecord(b2) || typeof b2.rev !== "number" || !Number.isInteger(b2.rev) || b2.rev < 1) return fail(400, "Body must be { rev: number }");
  const rev = b2.rev;
  const { item: item2, result } = nothing(c2.db, ex2.id, collection, id, rev, {
    actor: user,
    expectedUpdatedAt: expectedOf(c2),
    onWrite: (q, w2) => nothing(q, user, {
      action: "content.restore",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex2.id,
      summary: `${w2.previous ? "Restored an earlier version of" : "Brought back"} ${SINGULAR[collection]} “${titleOf(w2.item, id)}”`,
      detail: { rev }
    })
  });
  return { item: item2, updatedAt: result.updatedAt };
});
var contentTrash = route((c2) => {
  c2.requireCurator();
  const ex2 = adminExhibition(c2);
  return { items: nothing(c2.db, ex2.id) };
});
var apiNotFound = route((c2) => fail(404, `Not found: ${c2.req.method} ${c2.url.pathname}`), { crossOrigin: true });

// src/server/handlers/exhibitions.ts
var SLUG_RE = /^[a-z0-9][a-z0-9-]{1,59}$/;
var HEX_RE = /^#[0-9a-f]{6}$/i;
var withPath = (e) => ({ ...e, path: e.isDefault ? "/gallery" : `/gallery/${e.slug}` });
function counts(db) {
  const rows = db.query(
    `SELECT ci.exhibition_id, COUNT(*) AS n FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id
     WHERE e.site = $1 GROUP BY ci.exhibition_id`,
    [siteId()]
  );
  return new Map(rows.map((r2) => [r2.exhibition_id, Number(r2.n)]));
}
function mustFind(db, idOrSlug) {
  const row = findExhibition(db, decodeURIComponent(idOrSlug));
  return row ?? fail(404, "Exhibition not found");
}
function readTheme(v) {
  if (v === void 0 || v === null) return {};
  if (!isRecord(v)) return fail(400, '"theme" must be an object');
  const out = {};
  if (v.accent !== void 0 && v.accent !== "") {
    if (typeof v.accent !== "string" || !HEX_RE.test(v.accent)) return fail(400, '"theme.accent" must be a #rrggbb colour');
    out.accent = v.accent.toLowerCase();
  }
  return out;
}
var str = (v, name, max, required = false) => {
  if (v === void 0) return required ? fail(400, `"${name}" is required`) : void 0;
  if (typeof v !== "string") return fail(400, `"${name}" must be a string`);
  const s2 = v.trim();
  if (required && !s2) return fail(400, `"${name}" is required`);
  if (s2.length > max) return fail(400, `"${name}" is too long (max ${max})`);
  return s2;
};
function slugFree(db, slug, exceptId) {
  const hit = db.one("SELECT id, site FROM exhibitions WHERE (slug = $1 OR id = $1) AND id <> $2", [slug, exceptId ?? ""]);
  if (!hit) return;
  if (hit.site !== siteId()) fail(409, `The web address /gallery/${slug} is already used by the other museum that shares this database. Choose another.`);
  fail(409, `The web address /gallery/${slug} is already used`);
}
var exAudit = (q, actor, action, row, summary, detail) => nothing(q, actor, { action, targetKind: "exhibition", targetId: row.id, exhibitionId: row.id, summary, detail });
var publicExhibitions = route(({ db }) => {
  const rows = db.query("SELECT * FROM exhibitions WHERE site = $1 AND status = 'published' ORDER BY is_default DESC, sort, created_at", [siteId()]);
  return rows.map((r2) => {
    const e = withPath(toExhibition(r2));
    return { id: e.id, slug: e.slug, title: e.title, subtitle: e.subtitle, isDefault: e.isDefault, theme: e.theme, path: e.path };
  });
});
var adminListExhibitions = route((c2) => {
  c2.requireCurator();
  const [rows, n2] = Promise.all([c2.db.query("SELECT * FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, created_at", [siteId()]), counts(c2.db)]);
  return rows.map((r2) => ({ ...withPath(toExhibition(r2)), items: n2.get(r2.id) ?? 0, hasTour: r2.tour != null }));
});
function insertExhibition(c2, actor, b2, from) {
  const slug = str(b2.slug, "slug", 60, true).toLowerCase();
  if (!SLUG_RE.test(slug)) return fail(400, 'Web address: 2–60 lower-case letters, digits and "-"');
  const title2 = str(b2.title, "title", 120) || (from ? `${from.title} (copy)` : fail(400, '"title" is required'));
  const subtitle = str(b2.subtitle, "subtitle", 200) ?? from?.subtitle ?? "";
  const theme = b2.theme !== void 0 ? readTheme(b2.theme) : from ? typeof from.theme === "string" ? JSON.parse(from.theme) : from.theme : {};
  slugFree(c2.db, slug);
  const now = nowIso();
  const emptyText = { kicker: "", title: title2, subtitle, intro: "" };
  c2.db.tx((q) => {
    const max = q.one("SELECT MAX(sort) AS m FROM exhibitions WHERE site = $1", [siteId()]);
    const j = (v, fb) => v === void 0 || v === null ? JSON.stringify(fb) : typeof v === "string" ? v : JSON.stringify(v);
    q.run(
      `INSERT INTO exhibitions (id, slug, title, subtitle, status, is_default, theme, exhibition_text, welcome, tour, sort, created_at, updated_at, site)
       VALUES ($1, $2, $3, $4, 'draft', 0, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        slug,
        slug,
        title2,
        subtitle,
        JSON.stringify(theme ?? {}),
        from ? j(from.exhibition_text, {}) : JSON.stringify(emptyText),
        from ? j(from.welcome, { title: "", body: "" }) : JSON.stringify({ title: `Welcome to ${title2}`, body: "" }),
        from && from.tour != null ? j(from.tour, null) : null,
        (max?.m ?? 0) + 1,
        now,
        now,
        siteId()
      ]
    );
    if (from) {
      q.run(
        `INSERT INTO content_items (exhibition_id, collection, id, json, sort, updated_at, updated_by)
         SELECT $1, collection, id, json, sort, updated_at, updated_by FROM content_items WHERE exhibition_id = $2`,
        [slug, from.id]
      );
    }
    exAudit(
      q,
      actor,
      from ? "exhibition.duplicate" : "exhibition.create",
      { id: slug },
      from ? `Duplicated “${from.title}” as “${title2}” (draft)` : `Created exhibition “${title2}” (draft)`,
      from ? { from: from.id } : void 0
    );
    nothing(q);
  });
  c2.status = 201;
  return withPath(toExhibition(findExhibition(c2.db, slug)));
}
var adminCreateExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const b2 = c2.json();
  if (!isRecord(b2)) return fail(400, "Body must be an object");
  const from = typeof b2.duplicateFrom === "string" && b2.duplicateFrom ? mustFind(c2.db, b2.duplicateFrom) : void 0;
  return insertExhibition(c2, user, b2, from);
});
var adminDuplicateExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const from = mustFind(c2.db, c2.params.id);
  const b2 = c2.json();
  if (!isRecord(b2)) return fail(400, "Body must be { slug, title? }");
  return insertExhibition(c2, user, b2, from);
});
var adminPatchExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const row = mustFind(c2.db, c2.params.id);
  const b2 = c2.json();
  if (!isRecord(b2)) return fail(400, "Body must be an object");
  const sets = [];
  const params = [];
  const add = (col, v) => {
    params.push(v);
    sets.push(`${col} = $${params.length}`);
  };
  if (b2.title !== void 0) add("title", str(b2.title, "title", 120, true));
  if (b2.subtitle !== void 0) add("subtitle", str(b2.subtitle, "subtitle", 200) ?? "");
  if (b2.slug !== void 0) {
    const slug = str(b2.slug, "slug", 60, true).toLowerCase();
    if (!SLUG_RE.test(slug)) return fail(400, 'Web address: 2–60 lower-case letters, digits and "-"');
    if (slug !== row.slug) slugFree(c2.db, slug, row.id);
    add("slug", slug);
  }
  if (b2.theme !== void 0) add("theme", JSON.stringify(readTheme(b2.theme)));
  if (b2.status !== void 0) {
    if (b2.status !== "draft" && b2.status !== "published") return fail(400, '"status" must be "draft" or "published"');
    if (b2.status === "draft" && Number(row.is_default) === 1) return fail(409, "The default exhibition cannot be unpublished — make another exhibition the default first");
    add("status", b2.status);
  }
  if (b2.sort !== void 0) {
    if (typeof b2.sort !== "number" || !Number.isFinite(b2.sort)) return fail(400, '"sort" must be a number');
    add("sort", Math.round(b2.sort));
  }
  if (!sets.length) return withPath(toExhibition(row));
  add("updated_at", nowIso());
  params.push(row.id);
  const changed = Object.keys(b2).filter((k) => ["title", "subtitle", "slug", "theme", "status", "sort"].includes(k));
  const summary = b2.status !== void 0 && b2.status !== row.status ? `${b2.status === "published" ? "Published" : "Unpublished"} “${row.title}”` : `Edited “${row.title}” (${changed.join(", ")})`;
  c2.db.tx((q) => {
    q.run(`UPDATE exhibitions SET ${sets.join(", ")} WHERE id = $${params.length}`, params);
    exAudit(q, user, "exhibition.update", row, summary, { fields: changed });
    nothing(q);
  });
  return withPath(toExhibition(findExhibition(c2.db, row.id)));
});
var adminSetDefaultExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const row = mustFind(c2.db, c2.params.id);
  if (row.status !== "published") return fail(409, "Publish the exhibition before making it the default");
  c2.db.tx((q) => {
    q.run("UPDATE exhibitions SET is_default = 0 WHERE site = $1 AND is_default = 1 AND id <> $2", [siteId(), row.id]);
    q.run("UPDATE exhibitions SET is_default = 1, updated_at = $1 WHERE id = $2", [nowIso(), row.id]);
    exAudit(q, user, "exhibition.default", row, `Made “${row.title}” the exhibition at /gallery`);
    nothing(q);
  });
  return withPath(toExhibition(findExhibition(c2.db, row.id)));
});
var adminDeleteExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const row = mustFind(c2.db, c2.params.id);
  if (Number(row.is_default) === 1) return fail(409, "The default exhibition cannot be deleted");
  if (row.id === currentSite().defaultExhibitionId && !c2.url.searchParams.has("force")) return fail(409, "This exhibition holds the original content and can’t be deleted here.");
  const site = siteId();
  c2.db.tx((q) => {
    const n2 = q.one("SELECT COUNT(*) AS n FROM content_items WHERE exhibition_id = $1", [row.id]);
    q.run("DELETE FROM content_items WHERE exhibition_id = $1", [row.id]);
    const revisions = q.run("DELETE FROM content_revisions WHERE site = $1 AND exhibition_id = $2", [site, row.id]);
    const events = q.run("DELETE FROM analytics_events WHERE site = $1 AND exhibition_id = $2", [site, row.id]);
    const cells = q.run("DELETE FROM analytics_heat WHERE site = $1 AND exhibition_id = $2", [site, row.id]);
    q.run("DELETE FROM exhibitions WHERE id = $1 AND site = $2", [row.id, site]);
    if (row.id === currentSite().defaultExhibitionId) nothing(q, metaKey(DEFAULT_DELETED_KEY), nowIso());
    exAudit(q, user, "exhibition.delete", row, `Deleted exhibition “${row.title}” and its ${Number(n2?.n ?? 0)} items`, {
      items: Number(n2?.n ?? 0),
      revisions,
      analyticsEvents: events,
      heatCells: cells
    });
    nothing(q);
  });
  return { ok: true };
});

// .sutradhar/gate.mjs
var Refused = class extends Error {
  constructor(field, message, adminOnly) {
    super(message);
    this.refusal = { field, message, ...adminOnly ? { adminOnly: true } : {} };
  }
};
var refuse = (field, message, adminOnly) => {
  throw new Refused(field, message, adminOnly);
};
var isRecord2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var plain = (v) => JSON.parse(JSON.stringify(v));
function fieldOf(e, other) {
  if (typeof e.body?.field === "string") return e.body.field;
  const m = e.message;
  if (/^"([\w.]+)"/.test(m)) return /^"([\w.]+)"/.exec(m)[1];
  if (/^Web address/.test(m)) return "slug";
  if (/^(Invalid id|Body id|Invalid path)/.test(m)) return "id";
  if (/cannot be unpublished/.test(m)) return "status";
  return other;
}
function ask(run, field = "") {
  try {
    return run();
  } catch (e) {
    if (e instanceof Refused) throw e;
    if (typeof e?.field === "string") return refuse(e.field, e.message);
    if (typeof e?.status === "number" && e.status < 500) return refuse(fieldOf(e, field), e.message, e.status === 403);
    throw e;
  }
}
function put(handler, body, { params = {}, row, one } = {}) {
  const writes = [];
  const db = { row, writes, one: () => one, query: () => [], run: (sql, values) => {
    writes.push([sql, values]);
    return 1;
  } };
  db.tx = (fn) => fn(db);
  const who = () => ({ email: "", role: "admin" });
  ask(() => handler({ db, params, url: { searchParams: { get: () => null, has: () => false } }, req: { headers: { get: () => null } }, requireCurator: who, requireAdmin: who, json: () => body }));
  return db;
}
var idOf = (item2) => encodeURIComponent(typeof item2.id === "string" ? item2.id : "");
var COLUMNS = { name: "name", cluster: "cluster", craft: "craft", bio: "bio", portrait: "portrait", contact: "contact", website: "website", shopUrl: "shop_url", commissionUrl: "commission_url" };
var shared = {
  item: (collection) => (item2) => put(putContentItem, item2, { params: { collection, id: idOf(item2) } }).saved,
  introduction: (item2) => ({ id: "introduction", ...put(putExhibition, item2).saved }),
  welcome: (item2) => ({ id: "welcome", ...put(putWelcome, item2).saved }),
  /** No stops: the museum's own tour. */
  tour(item2) {
    if (item2.stops === null || Array.isArray(item2.stops) && !item2.stops.length) return { id: "tour", stops: [] };
    return { id: "tour", stops: ask(() => validateTour(item2.stops)) };
  },
  makers(item2) {
    const s2 = put(adminPutArtisan, item2, { params: { id: idOf(item2) } }).saved;
    return { id: s2.id, ...Object.fromEntries(Object.entries(COLUMNS).map(([k, c2]) => [k, s2[c2]])), verified: s2.verified === 1, placeholder: s2.placeholder === 1, sort: s2.sort };
  },
  /** The row of the exhibition itself. Which one is the default is changed by another button, not by saving. */
  exhibitions(item2, previous) {
    const row = previous ? { id: previous.id, slug: previous.slug, title: previous.title, subtitle: previous.subtitle, status: previous.status, is_default: previous.isDefault ? 1 : 0 } : { id: item2.slug, slug: item2.slug, status: "draft", is_default: 0 };
    if (previous && item2.id !== previous.id) refuse("id", "The id of an exhibition cannot be changed.");
    const out = previous ? plain(previous) : { id: "", slug: "", title: "", subtitle: "", theme: {}, status: "draft", sort: 0, isDefault: false };
    if (!previous) put(adminCreateExhibition, item2, { row });
    const { writes } = put(adminPatchExhibition, item2, { params: { id: row.id }, row });
    for (const [sql, values] of writes) for (const [, column, n2] of sql.matchAll(/(\w+) = \$(\d+)/g)) if (["slug", "title", "subtitle", "theme", "status", "sort"].includes(column)) out[column] = column === "theme" ? JSON.parse(values[n2 - 1]) : values[n2 - 1];
    if (!previous) out.id = out.slug;
    return out;
  }
};
function gate(types, check) {
  return Object.freeze({
    about: Object.freeze({ museum: "hand-block", commit: "e50d7405a27e1c9bbf75fa58a84ba1119eb2ef8c" }),
    types: Object.freeze(Object.keys(types)),
    normalise(type, item2, previous = null, writer = {}) {
      if (!Object.hasOwn(types, type)) throw new Error(`This museum has no “${type}”.`);
      if (!isRecord2(item2)) return refuse("", "A record must be an object.");
      return plain(types[type](plain(item2), previous ? plain(previous) : null, writer));
    },
    check: (content, options = {}) => plain(check(plain(content), options))
  });
}

// .sutradhar/gate-gallery.mjs
var COLLECTIONS = Object.keys(FIELDS);
var item = (c2) => (v, _previous, writer) => {
  const out = shared.item(c2)(v);
  if (!writer.restoring) for (const [field, message] of Object.entries(validate(FIELDS[c2], out))) refuse(field, message);
  return out;
};
var tour = (v, _previous, writer) => {
  const out = shared.tour(v);
  if (!writer.restoring) for (const [field, message] of Object.entries(validateStops(out.stops))) refuse(field, message);
  return out;
};
function galleryGate(more = () => []) {
  const types = { ...Object.fromEntries(COLLECTIONS.map((c2) => [c2, item(c2)])), introduction: shared.introduction, welcome: shared.welcome, tour, makers: shared.makers, exhibitions: shared.exhibitions };
  return gate(types, (content) => {
    const own = bundledContent(), of = (t2) => content[t2] ?? own[t2] ?? [], ids = (l) => new Set(l.map((x) => x.id));
    const refs = { artisans: ids(content.makers ?? ARTISANS), artworks: ids(of("artworks")), exhibits: ids(of("exhibits")) }, sets = { artisan: refs.artisans, artworks: refs.artworks, exhibits: refs.exhibits };
    const out = [], add = (level, type, on, field, message) => out.push({ level, on, type, ...field ? { field } : {}, message });
    for (const c2 of COLLECTIONS) for (const x of of(c2)) {
      if (!placeable(x)) add("block", c2, x.id, "placement.surface", "It hangs on a wall this building does not have, so the museum leaves it out.");
      const said = /* @__PURE__ */ new Set();
      for (const i of itemIssues(c2, x, refs)) {
        said.add(i.field);
        add("warn", c2, x.id, i.field, i.label);
      }
      for (const [field, message] of Object.entries(refWarnings(FIELDS[c2], x, { exists: (t2, id) => sets[t2]?.has(id) ?? null }))) if (!said.has(field)) add("warn", c2, x.id, field, message);
      if (c2 === "objects") for (const p of propSchemasOf(x.kind)) {
        const v = x.props?.[p.key];
        if (p.type === "number" && typeof v === "number" && (v < (p.min ?? -Infinity) || v > (p.max ?? Infinity))) add("warn", c2, x.id, `props.${p.key}`, `Outside ${p.min ?? "any"} to ${p.max ?? "any"}.`);
      }
    }
    const stops = content.tour?.[0]?.stops ?? [];
    for (const [field, message] of Object.entries(validateStops(stops))) add("block", "tour", "tour", field, message);
    stops.forEach((s2, i) => {
      if (s2.item && !ids(of(`${s2.item.kind}s`)).has(s2.item.id)) add("warn", "tour", "tour", `stops[${i}].item.id`, `There is no ${s2.item.kind} “${s2.item.id}”.`);
    });
    return [...out, ...more(content, own)];
  });
}

// .sutradhar/gate-hand-block.mjs
var gate_hand_block_default = galleryGate();
export {
  gate_hand_block_default as default
};
