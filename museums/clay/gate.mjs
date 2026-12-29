// Made by scripts/museums/make.mjs from clay's own code at 08caa26cafc055300e00740b9a1ce3ac48c94b2c. Do not edit: change the museum, then make it again.
const NO_ENV = {}

// src/museum/config/museum.ts
var FT = 0.3048;
var DEG = Math.PI / 180;
function polar(r, aDeg, cx = 0, cz = 0) {
  return [cx + r * Math.cos(aDeg * DEG), cz + r * Math.sin(aDeg * DEG)];
}
var RING_R = 52.5 * FT;
var DRUM_T = 0.6;
var RING_C = RING_R + DRUM_T / 2;
var MUSEUM = {
  pavilion: {
    /** Parapet top of the drum and annex (GRAND §0.3: 10 m; the dome rises above it). */
    height: 10,
    /** Clear height of the ambulatory and annex to the slab soffit; also the dome's springing. */
    ceilingHeight: 9,
    roofThickness: 0.6,
    /** Roof slab overhang beyond the drum and annex walls (elevation). */
    roofOverhang: 0.9,
    /** "Duplex": the balcony's walking level, exactly half the clear height (the PDF's band line). */
    mezzanineBand: 4.6
  },
  drum: {
    /** Interior face radius of the large lobe round the annex (the ring / 0.735, the drawing's ratio). */
    r: 21.75,
    /** Interior face radius of the gallery ring (A, B, C): Ø 32.0 m = 105 ft, 1.5 × the drawing's 70 ft. */
    ringR: RING_R,
    thickness: DRUM_T,
    /** Plan angles (deg) of the two radial notch walls joining ring and lobe. */
    neNotchDeg: 35,
    dNotchDeg: 224
  },
  /** The coffered dome over the gallery ring (GRAND §1.2): springs from the ring circle at springY. */
  dome: {
    springY: 9,
    rise: 12,
    shell: 0.7,
    coffers: { rings: 5, perRing: 28, depth: 0.28, steps: 3, stopR: 7.1 },
    ribs: 24,
    /** The stepped oculus (p07r): terraces r0 → r1 at y, outermost first. */
    terraces: [
      { r0: 7.1, r1: 6.4, y: 19.6 },
      { r0: 6.4, r1: 5.7, y: 20 },
      { r0: 5.7, r1: 5, y: 20.4 }
    ],
    /** The light-well above the open oculus (p07l's thick glowing reveal). */
    lightWell: { y0: 20.4, y1: 21.8 },
    /** Top of the collar round the oculus: the building's highest point. */
    collarTop: 22.2
  },
  /** The three great arches in the ring circle (on the ring centreline): E east, E west, D. */
  arches: {
    eEast: { fromDeg: 35, toDeg: 52, apex: 7 },
    eWest: { fromDeg: 128, toDeg: 146, apex: 7 },
    d: { fromDeg: 204, toDeg: 224, apex: 7 }
  },
  annex: {
    /** Clear width between the side walls (30 ft: the drawing's 15 ft at the drum's new scale). */
    width: 30 * FT,
    /** z of the end wall's interior face (the door wall). */
    endZ: 34.5,
    thickness: 0.6,
    door: { width: 3.6, height: 6 },
    /** Round roof light over the Earth Room's table (centred halfway down the hall). */
    skylight: { r: 2 }
  },
  /** H — gallery description wall: the ring circle between the E arches, full height, title outside. */
  descriptionWall: { r: RING_C, thickness: DRUM_T, fromDeg: 52, toDeg: 128, height: 9 },
  /** F — inner main wall: the oxblood arc hiding the court, with piers and a lit niche on its court face. */
  innerMainWall: { r: 12.1, thickness: 0.5, fromDeg: 30, toDeg: 150, height: 7, piers: 8, niche: { width: 2.2, height: 4.2, depth: 0.6 } },
  /** D — the hallway's inner wall: the ring circle between the D arch and the E-west arch. */
  hallwayWall: { r: RING_C, thickness: DRUM_T, fromDeg: 146, toDeg: 204, height: 9 },
  /** Formation gates between the podium runs (A|B, B|C): a radial collider box that P3 fills with eroded clay. */
  fins: { r0: 13.4, r1: 15.6, thickness: 1.6, height: 6.5, atDeg: [-20, -98.5] },
  oculus: {
    /** Radius of the open oculus at the top of the dome ("exposed skylight and environment"). */
    r: 5,
    /** Concentric rings of the court, outermost first: curb, pool edge, lotus island, lotus. */
    rings: [6.4, 5.6, 1.8, 1.2],
    /** The brass floor ring (p05 floor line). */
    floorRingR: 8.2,
    /** Height and thickness of the curb ring (the visitor walks round it): a low brass-edged lip, so
     *  the pool reads as a still mirror set into the floor (p07l), never a raised tub. */
    curbHeight: 0.12,
    /** The water's surface: just under the curb's brass edge. The lotus floats on it. */
    poolLevel: 0.085,
    curbThickness: 0.8
  },
  podium: {
    /** 12 in × 12 in, 4 ft tall. */
    size: 12 * 0.0254,
    height: 4 * FT,
    /** Circle the podium centres stand on: 0.9 m in front of the ring wall (p02 photo). */
    ringR: 15.1,
    /** Plan angles (deg) per tradition zone, in walking order A → B → C (14 podiums). */
    anglesDeg: {
      a: [26, 15, 4, -9],
      b: [-30, -41, -52, -63, -74, -85],
      c: [-104, -112, -120, -128]
    }
  },
  /** The duplex balcony round A/B/C (GRAND §1.2): ridden as a perch, never walked on. */
  balcony: { r0: 14.4, r1: RING_R, slab: 0.3, fascia: { y0: 4, y1: 4.6 }, balustrade: 1.05, fromDeg: 224, toDeg: 395 },
  /** The upper register on the ring wall over A/B/C: lit niches alternating with relief panels. */
  upperRegister: { y0: 5.2, y1: 8.6, niches: 24, niche: { width: 0.9, height: 1.2, depth: 0.35 } },
  landscape: {
    /** Radius of the landscape plinth disc round the drum (SAT_WALL.outerOuter + 0.4). */
    r: 33.8
  },
  forecourt: {
    /** Half width of the paved forecourt in front of the annex door. */
    halfWidth: 14,
    /** Far edge of the forecourt (z): deep enough to stand back and see the dome clear the annex. */
    endZ: 68
  },
  walls: {
    exteriorThickness: 0.6,
    /** Recessed shadow gap at wall base (museum detail). */
    shadowGapHeight: 0.022
  },
  display: {
    /** Eye-level mounting centre. */
    artworkCenterHeight: 1.6,
    /** Distance an artwork stands off its wall (hanging cleats). */
    wallStandOff: 4e-3,
    /** Default horizontal gap between an artwork edge and its table. */
    tableGap: 0.45
  },
  visitor: {
    eyeHeight: 1.62,
    collisionRadius: 0.28,
    /** Unhurried museum pace (m/s). */
    walkSpeed: 1.35,
    /** Raised for the longer walks of the grand plan. */
    briskSpeed: 2.6,
    /** Seconds-ish time constant for acceleration smoothing (higher = snappier). */
    acceleration: 7,
    /** Vertical field of view (deg). Kept moderate to avoid wide-angle distortion. */
    fov: 58,
    /** Minimum horizontal FOV on narrow (portrait) screens. */
    minHorizontalFov: 62,
    lookSensitivity: 32e-4,
    lookDamping: 14,
    pitchLimitDeg: 55,
    /**
     * FRONT ENTRANCE SPAWN POINT: on the forecourt, 29 m outside the annex door, facing in
     * (north, −z): far enough back that the dome rises clear of the annex's parapet, with the
     * drum and the annex in the same frame (p04).
     */
    start: { x: 0, z: 64, yawDeg: 0, pitchDeg: 10 }
  }
};
var GRAND_FLAGS = { clayStudio: false };
var d = MUSEUM.drum;
var an = MUSEUM.annex;
var KEY = {
  /** Lobe interior / outer face radii. */
  lobeR: d.r,
  lobeOuterR: d.r + d.thickness,
  /** Gallery ring interior / outer face radii. */
  ringR: d.ringR,
  ringOuterR: d.ringR + d.thickness,
  /** Half the annex clear width (x of the side walls' interior faces). */
  annexHalf: an.width / 2,
  /** x of the annex side walls' outer faces. */
  annexOuterHalf: an.width / 2 + an.thickness,
  /** z where the annex's interior faces meet the lobe's interior face (the mouth). */
  annexMouthZ: Math.sqrt(d.r * d.r - (an.width / 2) ** 2),
  annexEndZ: an.endZ,
  /** z of the end wall's outer face (the entrance front). */
  annexOuterZ: an.endZ + an.thickness,
  doorHalf: an.door.width / 2,
  /** Half-angle (deg) of the gap in the lobe where the annex joins it (at the wall centreline). */
  annexGapDeg: Math.asin((an.width / 2 + an.thickness / 2) / (d.r + d.thickness / 2)) / DEG,
  ceiling: MUSEUM.pavilion.ceilingHeight,
  /** Ring wall centreline (the dome's supports: H, D and the arches stand on it). */
  ringC: d.ringR + d.thickness / 2,
  /** Lobe wall centreline. */
  lobeC: d.r + d.thickness / 2,
  /** The ambulatory's middle (between the ring's outer face and the lobe). */
  ambMidR: (d.ringR + d.thickness + d.r) / 2,
  podiumR: MUSEUM.podium.ringR,
  curbR: MUSEUM.oculus.rings[0],
  poolR: MUSEUM.oculus.rings[1],
  balcony: MUSEUM.balcony,
  /** The dome's sphere (radius, centre height) through the springing circle and the crown. */
  domeSphereR: (d.ringR * d.ringR + MUSEUM.dome.rise * MUSEUM.dome.rise) / (2 * MUSEUM.dome.rise),
  domeCentreY: MUSEUM.dome.springY + MUSEUM.dome.rise - (d.ringR * d.ringR + MUSEUM.dome.rise * MUSEUM.dome.rise) / (2 * MUSEUM.dome.rise),
  domeTop: MUSEUM.dome.collarTop,
  /** Centre of the annex skylight (halfway down the hall). */
  annexSkylightZ: (Math.sqrt(d.r * d.r - (an.width / 2) ** 2) + an.endZ) / 2
};
function archOf(a) {
  const chord = 2 * KEY.ringC * Math.sin((a.toDeg - a.fromDeg) / 2 * DEG);
  return { ...a, chord, spring: a.apex - chord / 2, midDeg: (a.fromDeg + a.toDeg) / 2 };
}
var ARCH = { eEast: archOf(MUSEUM.arches.eEast), eWest: archOf(MUSEUM.arches.eWest), d: archOf(MUSEUM.arches.d) };

// src/museum/config/satellites.ts
var SAT_WALL = {
  innerC: 23.35,
  outerC: 33.25,
  t: 0.3,
  /** Room-side face of the inner wall / of the outer wall, and the outer wall's outside face. */
  innerFace: 23.5,
  outerFace: 33.1,
  outerOuter: 33.4,
  door: { width: 2.4, height: 3.6 }
};
var PARIKRAMA = {
  r0: KEY.ringOuterR,
  /** The satellites' inner wall, walk-side face. */
  r1: SAT_WALL.innerC - SAT_WALL.t / 2,
  fromDeg: -136,
  toDeg: 35,
  /** Kept for the old pergola's consumers: the walk is open to the sky (GRAND §2.6). */
  roofY0: MUSEUM.pavilion.mezzanineBand,
  roofY1: MUSEUM.pavilion.mezzanineBand + 0.2,
  /** West / east zone split (deg). */
  split: -60,
  /** The old horse plinth's line along the ring (no longer a wall: the horses stand in the gardens). */
  plinth: { r0: KEY.ringOuterR, r1: KEY.ringOuterR + 0.35, h: 0.3, fromDeg: -130, toDeg: 28 }
};
var SAT_DOOR_HALF_DEG = Math.asin(SAT_WALL.door.width / 2 / SAT_WALL.innerC) / DEG;
var SATELLITES = [
  { id: "atlas", fromDeg: -127, toDeg: -95, doorDeg: -111, height: 6 },
  { id: "theatre", fromDeg: -90, toDeg: -38, doorDeg: -44, height: 6.5, vaultApex: 8 },
  // widened: it holds the Red Room and its two wings
  { id: "library", fromDeg: -36, toDeg: 0, doorDeg: -18, height: 6 },
  { id: "shop", fromDeg: 2, toDeg: 27, doorDeg: 14.5, height: 6 }
];
var satellite = (id) => SATELLITES.find((s2) => s2.id === id);
var JALI_SLOTS = [
  [-95, -90],
  [-38, -36],
  [0, 2]
];
var JALI = { t: 0.12, height: 2.6 };
var NOTCH_DOOR = { rC: 19.5, r0: 18.3, r1: 20.7, height: 3.4 };
var THEATRE = {
  screenFrom: -74,
  screenTo: -58,
  axisDeg: -66,
  baffle: { aDeg: -51, r0: SAT_WALL.innerFace, r1: 27.5, t: 0.15, h: 3 },
  rows: [
    { r: 25, seats: 8 },
    { r: 26, seats: 9 },
    { r: 27, seats: 10 }
  ]
};
var SKY_RIM = {
  y: 21,
  /**
   * The walk leans out over the glass collar (r 5.04, its top at 22.2, below the eye): the eye is
   * over the opening, so the view down the light-well is all court and lotus, never the deck
   * under the visitor's feet.
   */
  r: 4.4,
  upstand: { r0: MUSEUM.oculus.r, r1: MUSEUM.oculus.r + 0.6, y1: MUSEUM.dome.collarTop },
  glassR: 5.9
};
var SERPENTINE = {
  walkW: 2.7,
  t: 0.25,
  wallH: 2.3,
  parapetH: 1.1,
  /** Centreline radius at both gates (in line with the notch doors). */
  gateR: 19.8,
  /** Extra half-angle (deg) either side of a door over which the outer wall lies on the room's inner wall. */
  doorFlatDeg: 1.5,
  /** Plan angles (deg) where the centreline swings in towards the ring (the drawing's courtyard rhythm). */
  touchDeg: [-123.5, -77.5, -27, -1.75, 24.75],
  /** Smallest turning radius of the centreline (m): the walls' faces never fold over. */
  minTurnR: 1.8
};
var SERP_OFFSET = SERPENTINE.walkW / 2 + SERPENTINE.t / 2;
var SERP_DOOR_R = SAT_WALL.innerC - SERP_OFFSET;
var SERP_TOUCH_R = KEY.ringOuterR + SERPENTINE.t + SERPENTINE.walkW / 2;
function serpentinePoints() {
  const S2 = SERPENTINE;
  const fixed = [
    { aDeg: PARIKRAMA.fromDeg, r: S2.gateR, holdDeg: 0, kind: "gate" },
    ...SATELLITES.map((s2) => ({ aDeg: s2.doorDeg, r: SERP_DOOR_R, holdDeg: SAT_DOOR_HALF_DEG + S2.doorFlatDeg, kind: "door" })),
    { aDeg: PARIKRAMA.toDeg, r: S2.gateR, holdDeg: 0, kind: "gate" }
  ];
  const out = [];
  const metresPerDeg = (PARIKRAMA.r0 + PARIKRAMA.r1) / 2 * DEG;
  const maxDrop = (L) => 2 * L * L / (Math.PI * Math.PI * S2.minTurnR);
  for (let i = 0; i < fixed.length; i++) {
    const A = fixed[i];
    out.push(A);
    const B = fixed[i + 1];
    if (!B) break;
    const lo = A.aDeg + A.holdDeg;
    const hi = B.aDeg - B.holdDeg;
    const want = S2.touchDeg.find((a2) => a2 > lo && a2 < hi);
    if (want === void 0) continue;
    const a = Math.min(Math.max(want, lo + 0.35 * (hi - lo)), hi - 0.35 * (hi - lo));
    const r = Math.max(SERP_TOUCH_R, A.r - maxDrop((a - lo) * metresPerDeg), B.r - maxDrop((hi - a) * metresPerDeg));
    if (r < Math.min(A.r, B.r) - 0.5) out.push({ aDeg: a, r, holdDeg: 0, kind: "touch" });
  }
  return out;
}
var SERPENTINE_POINTS = serpentinePoints();
function serpentineR(aDeg) {
  const P2 = SERPENTINE_POINTS;
  if (aDeg <= P2[0].aDeg) return P2[0].r;
  for (let i = 0; i < P2.length - 1; i++) {
    const A = P2[i];
    const B = P2[i + 1];
    if (aDeg <= A.aDeg + A.holdDeg) return A.r;
    const lo = A.aDeg + A.holdDeg;
    const hi = B.aDeg - B.holdDeg;
    if (aDeg < hi) {
      const u = (aDeg - lo) / (hi - lo);
      return A.r + (B.r - A.r) * (1 - Math.cos(Math.PI * u)) / 2;
    }
  }
  return P2[P2.length - 1].r;
}
function serpentineOffset(k, fromDeg = PARIKRAMA.fromDeg, toDeg = PARIKRAMA.toDeg, stepDeg = 1) {
  const n2 = Math.max(1, Math.ceil(Math.abs(toDeg - fromDeg) / stepDeg));
  const pt = (a) => polar(serpentineR(a), a);
  return Array.from({ length: n2 + 1 }, (_, i) => {
    const a = fromDeg + (toDeg - fromDeg) * i / n2;
    const [x, z] = pt(a);
    const [x0, z0] = pt(a - 0.05);
    const [x1, z1] = pt(a + 0.05);
    const len = Math.hypot(x1 - x0, z1 - z0) || 1;
    const nx = (z1 - z0) / len;
    const nz = -(x1 - x0) / len;
    return [x + nx * k, z + nz * k];
  });
}
function serpentineOuterRuns(stepDeg = 1) {
  const from = SATELLITES[0].fromDeg;
  const to = SATELLITES[SATELLITES.length - 1].toDeg;
  const runs = [];
  let start = null;
  const n2 = Math.ceil((to - from) / stepDeg);
  for (let i = 0; i <= n2; i++) {
    const a = from + (to - from) * i / n2;
    const open = serpentineR(a) < SERP_DOOR_R - 0.02;
    if (open && start === null) start = a;
    if ((!open || i === n2) && start !== null) {
      runs.push([Math.max(from, start - stepDeg), open ? a : Math.min(to, a)]);
      start = null;
    }
  }
  return runs;
}
var [rrX, rrZ] = polar(28.3, -18);
var RED_ROOM = {
  cx: rrX,
  cz: rrZ,
  /** Plan angle of the centre (deg) about the drum centre; the door faces back along it. */
  aDeg: -18,
  r: 4.2,
  t: 0.35,
  height: 7.5,
  oculusR: 1.5,
  doorWidth: SAT_WALL.door.width,
  sideWidth: 1.6
};
var [swX, swZ] = polar(28, 200);
var SPHERE_WELL = {
  cx: swX,
  cz: swZ,
  /** Opening at grade, and the radius of the rim balustrade (collider). */
  openingR: 3,
  rimR: 3.3,
  rimH: 1.05,
  /** The round room below. */
  roomR: 6.5,
  floorY: -8,
  /** Ceiling terraces: 5 steps from roomR at y −2.6 up to the opening at y 0. */
  terraces: 5,
  terraceTopY: -2.6,
  sphereR: 1.6,
  sphereY: -4
};
var EAST_STAIR = {
  r: 20.9,
  width: 1.4,
  lower: { fromDeg: 78, toDeg: 40, y0: 0, y1: MUSEUM.pavilion.mezzanineBand },
  bridge: { fromDeg: 36, toDeg: 40 },
  upper: { fromDeg: 40, toDeg: 78, y0: MUSEUM.pavilion.mezzanineBand, y1: MUSEUM.pavilion.height - 0.4 },
  /** Headroom below which the lower flight's footprint is closed to visitors. */
  headroom: 2.1
};
var EAST_STAIR_FOOT_DEG = Math.min(EAST_STAIR.lower.fromDeg, Math.acos(KEY.annexOuterHalf / (EAST_STAIR.r + EAST_STAIR.width / 2)) / DEG - 0.5);

// src/museum/config/layout.ts
var TAU = Math.PI * 2;
function angleIn(a, a0, a1, eps = 1e-9) {
  const t2 = ((a - a0) % TAU + TAU) % TAU;
  return t2 <= a1 - a0 + eps || a1 - a0 >= TAU - eps;
}
function sectorBox(cx, cz, r0, r1, a0, a1) {
  const xs = [];
  const zs = [];
  const add = (r, a) => {
    xs.push(cx + r * Math.cos(a));
    zs.push(cz + r * Math.sin(a));
  };
  for (const a of [a0, a1]) {
    add(r0, a);
    add(r1, a);
  }
  for (let k = Math.ceil(a0 / (Math.PI / 2)); k * (Math.PI / 2) <= a1; k++) add(r1, k * (Math.PI / 2));
  if (r0 === 0) {
    xs.push(cx);
    zs.push(cz);
  }
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
}
var P = MUSEUM.pavilion;
var H = P.ceilingHeight;
var T = MUSEUM.drum.thickness;
var ROOF_THICKNESS = P.roofThickness;
function arcWall(id, kind, r, thickness, fromDeg, toDeg, y0, y1, extra = {}) {
  const a0 = fromDeg * DEG;
  const a1 = toDeg * DEG;
  const b2 = sectorBox(0, 0, r - thickness / 2, r + thickness / 2, a0, a1);
  return { id, kind, min: [b2.minX, y0, b2.minZ], max: [b2.maxX, y1, b2.maxZ], shape: { kind: "arc", cx: 0, cz: 0, r, thickness, a0, a1 }, ...extra };
}
function segWall(id, kind, ax, az, bx, bz, thickness, y0, y1, extra = {}) {
  const len = Math.hypot(bx - ax, bz - az) || 1;
  const nx = -(bz - az) / len * (thickness / 2);
  const nz = (bx - ax) / len * (thickness / 2);
  const xs = [ax + nx, ax - nx, bx + nx, bx - nx];
  const zs = [az + nz, az - nz, bz + nz, bz - nz];
  return { id, kind, min: [Math.min(...xs), y0, Math.min(...zs)], max: [Math.max(...xs), y1, Math.max(...zs)], shape: { kind: "seg", ax, az, bx, bz, thickness }, ...extra };
}
function radialWall(id, kind, aDeg, r0, r1, thickness, y0, y1, extra = {}) {
  const [ax, az] = polar(r0, aDeg);
  const [bx, bz] = polar(r1, aDeg);
  return segWall(id, kind, ax, az, bx, bz, thickness, y0, y1, extra);
}
var DR = MUSEUM.drum;
var AN = MUSEUM.annex;
var HW = MUSEUM.descriptionWall;
var FW = MUSEUM.innerMainWall;
var DW = MUSEUM.hallwayWall;
var FIN = MUSEUM.fins;
var OC = MUSEUM.oculus;
var lobeC = DR.r + T / 2;
var ringC = DR.ringR + T / 2;
var at = AN.thickness;
var annexWallX = KEY.annexHalf + at / 2;
var annexJoinZ = Math.sqrt(lobeC * lobeC - annexWallX * annexWallX);
var endC = AN.endZ + at / 2;
var FC = MUSEUM.forecourt;
var LR = MUSEUM.landscape.r;
var fcJoinZ = Math.sqrt(LR * LR - FC.halfWidth * FC.halfWidth);
var fcGapDeg = Math.asin(FC.halfWidth / LR) / DEG;
function notchWalls(id, aDeg) {
  return [
    radialWall(`${id}-in`, "notch", aDeg, DR.ringR, NOTCH_DOOR.r0, T, 0, H),
    radialWall(`${id}-out`, "notch", aDeg, NOTCH_DOOR.r1, DR.r + T, T, 0, H),
    radialWall(`${id}-lintel`, "notch", aDeg, NOTCH_DOOR.r0, NOTCH_DOOR.r1, T, NOTCH_DOOR.height, H, { collide: false })
  ];
}
function archWall(id, a) {
  return arcWall(id, "lintel", ringC, T, a.fromDeg, a.toDeg, a.spring, H, { collide: false });
}
function arcAbout(id, kind, cx, cz, r, thickness, fromDeg, toDeg, y0, y1, extra = {}) {
  const a0 = fromDeg * DEG;
  const a1 = toDeg * DEG;
  const b2 = sectorBox(cx, cz, r - thickness / 2, r + thickness / 2, a0, a1);
  return { id, kind, min: [b2.minX, y0, b2.minZ], max: [b2.maxX, y1, b2.maxZ], shape: { kind: "arc", cx, cz, r, thickness, a0, a1 }, ...extra };
}
function polyWalls(id, kind, pts, thickness, y0, y1, extra = {}) {
  const out = [];
  for (let i = 1; i < pts.length; i++) out.push(segWall(`${id}-${i}`, kind, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], thickness, y0, y1, extra));
  return out;
}
function serpentineWalls() {
  const S2 = SERPENTINE;
  const out = polyWalls("serp-in", "serpentine", serpentineOffset(-SERP_OFFSET), S2.t, 0, S2.parapetH);
  serpentineOuterRuns().forEach(([a0, a1], i) => out.push(...polyWalls(`serp-out-${i + 1}`, "serpentine", serpentineOffset(SERP_OFFSET, a0, a1), S2.t, 0, S2.wallH)));
  const ends = [
    ["serp-close-w", SATELLITES[0].fromDeg],
    ["serp-close-e", SATELLITES[SATELLITES.length - 1].toDeg]
  ];
  for (const [id, aDeg] of ends) {
    const [from] = serpentineOffset(SERP_OFFSET, aDeg, aDeg + 0.01);
    const [tx, tz] = polar(SAT_WALL.innerC, aDeg);
    out.push(segWall(id, "serpentine", from[0], from[1], tx, tz, S2.t, 0, S2.wallH));
  }
  return out;
}
function redRoomWalls() {
  const RR3 = RED_ROOM;
  const rc = RR3.r + RR3.t / 2;
  const door2 = Math.atan2(-RR3.cz, -RR3.cx) / DEG;
  const east = door2 - 90;
  const west = door2 + 90;
  const dh = Math.asin(RR3.doorWidth / 2 / rc) / DEG;
  const sh = Math.asin(RR3.sideWidth / 2 / rc) / DEG;
  const lintelY = SAT_WALL.door.height;
  const out = [
    arcAbout("rr-wall-e", "red-room", RR3.cx, RR3.cz, rc, RR3.t, east + sh, door2 - dh, 0, RR3.height),
    arcAbout("rr-wall-w", "red-room", RR3.cx, RR3.cz, rc, RR3.t, door2 + dh, west - sh, 0, RR3.height),
    arcAbout("rr-wall-n", "red-room", RR3.cx, RR3.cz, rc, RR3.t, west + sh, east + 360 - sh, 0, RR3.height),
    arcAbout("rr-lintel-door", "red-room", RR3.cx, RR3.cz, rc, RR3.t, door2 - dh, door2 + dh, lintelY, RR3.height - 2e-3, { collide: false }),
    arcAbout("rr-lintel-e", "red-room", RR3.cx, RR3.cz, rc, RR3.t, east - sh, east + sh, lintelY, RR3.height - 2e-3, { collide: false }),
    arcAbout("rr-lintel-w", "red-room", RR3.cx, RR3.cz, rc, RR3.t, west - sh, west + sh, lintelY, RR3.height - 2e-3, { collide: false })
  ];
  const da = RR3.aDeg * DEG;
  const [ux, uz] = [Math.cos(da), Math.sin(da)];
  const [vx, vz] = [-Math.sin(da), Math.cos(da)];
  for (const side of [-1, 1]) {
    const off = side * (RR3.doorWidth / 2 + RR3.t / 2);
    const back = Math.sqrt(rc * rc - off * off);
    const jx = RR3.cx - ux * back + vx * off;
    const jz = RR3.cz - uz * back + vz * off;
    const along2 = Math.hypot(RR3.cx, RR3.cz) - back - (SAT_WALL.innerFace - 0.05);
    out.push(segWall(`rr-vestibule-${side < 0 ? "w" : "e"}`, "red-room", jx, jz, jx - ux * along2, jz - uz * along2, RR3.t, 0, lintelY));
  }
  return out;
}
function eastStairWalls() {
  const E2 = EAST_STAIR;
  const L = E2.lower;
  const climb = (L.fromDeg - L.toDeg) * (E2.headroom / (L.y1 - L.y0));
  return [arcWall("stair-e", "stair", E2.r, E2.width, L.fromDeg - climb, EAST_STAIR_FOOT_DEG, 0, E2.headroom, { render: false })];
}
function northWingWalls() {
  const S2 = SAT_WALL;
  const out = [];
  for (const s2 of SATELLITES) {
    const d0 = s2.doorDeg - SAT_DOOR_HALF_DEG;
    const d1 = s2.doorDeg + SAT_DOOR_HALF_DEG;
    out.push(
      arcWall(`sat-${s2.id}-inner-a`, "satellite", S2.innerC, S2.t, s2.fromDeg, d0, 0, s2.height),
      arcWall(`sat-${s2.id}-inner-b`, "satellite", S2.innerC, S2.t, d1, s2.toDeg, 0, s2.height),
      // 2 mm under the wall tops, so the lintel's top never sits in the piers' plane
      arcWall(`sat-${s2.id}-lintel`, "satellite", S2.innerC, S2.t, d0, d1, S2.door.height, s2.height - 2e-3, { collide: false }),
      arcWall(`sat-${s2.id}-outer`, "satellite", S2.outerC, S2.t, s2.fromDeg, s2.toDeg, 0, s2.height),
      radialWall(`sat-${s2.id}-end-w`, "satellite", s2.fromDeg, S2.innerC - S2.t / 2, S2.outerOuter, S2.t, 0, s2.height),
      radialWall(`sat-${s2.id}-end-e`, "satellite", s2.toDeg, S2.innerC - S2.t / 2, S2.outerOuter, S2.t, 0, s2.height),
      // the earth berm against the room's back closes the strip to the plinth's edge
      arcWall(`berm-${s2.id}`, "boundary", (S2.outerOuter + LR) / 2, LR - S2.outerOuter, s2.fromDeg - 1, s2.toDeg + 1, 0, 1.2, { render: false })
    );
  }
  JALI_SLOTS.forEach(([a0, a1], i) => out.push(arcWall(`jali-${i + 1}`, "jali", S2.innerC, JALI.t, a0, a1, 0, JALI.height, { render: false })));
  const b2 = THEATRE.baffle;
  out.push(radialWall("sat-theatre-baffle", "baffle", b2.aDeg, b2.r0, b2.r1, b2.t, 0, b2.h, { render: false }));
  out.push(...serpentineWalls(), ...redRoomWalls());
  return out;
}
var SW = SPHERE_WELL;
var WELL_RIM = {
  id: "well-rim",
  kind: "tower",
  min: [SW.cx - SW.rimR, 0, SW.cz - SW.rimR],
  max: [SW.cx + SW.rimR, SW.rimH, SW.cz + SW.rimR],
  shape: { kind: "arc", cx: SW.cx, cz: SW.cz, r: SW.rimR - 0.15, thickness: 0.3, a0: 0, a1: Math.PI * 2 }
};
var WALLS = [
  // ── Drum: lobe round the annex (gap for the annex mouth), gallery ring, notch walls ──
  arcWall("drum-lobe-east", "drum", lobeC, T, DR.neNotchDeg, 90 - KEY.annexGapDeg, 0, H),
  arcWall("drum-lobe-west", "drum", lobeC, T, 90 + KEY.annexGapDeg, DR.dNotchDeg, 0, H),
  arcWall("drum-ring", "drum", ringC, T, DR.dNotchDeg, DR.neNotchDeg + 360, 0, H),
  // the notch walls carry the doors to the Parikrama walk (ring side, door, lobe side, lintel)
  ...notchWalls("notch-ne", DR.neNotchDeg),
  ...notchWalls("notch-d", DR.dNotchDeg),
  // the three great arches in the ring circle (their owner draws the true intrados)
  archWall("arch-e-east", ARCH.eEast),
  archWall("arch-e-west", ARCH.eWest),
  archWall("arch-d", ARCH.d),
  // ── Annex G: side walls, end wall with the entrance portal ──
  segWall("annex-east", "annex", annexWallX, annexJoinZ, annexWallX, AN.endZ + at, at, 0, H),
  segWall("annex-west", "annex", -annexWallX, annexJoinZ, -annexWallX, AN.endZ + at, at, 0, H),
  segWall("annex-end-east", "annex", KEY.doorHalf, endC, KEY.annexOuterHalf, endC, at, 0, H),
  segWall("annex-end-west", "annex", -KEY.annexOuterHalf, endC, -KEY.doorHalf, endC, at, 0, H),
  segWall("annex-door-lintel", "lintel", -KEY.doorHalf, endC, KEY.doorHalf, endC, at, AN.door.height, H, { collide: false }),
  // ── On the ring circle: H (description) and D (hallway); inside it F (inner main) ──
  arcWall("wall-h", "description", HW.r, HW.thickness, HW.fromDeg, HW.toDeg, 0, HW.height),
  arcWall("wall-f", "inner-main", FW.r, FW.thickness, FW.fromDeg, FW.toDeg, 0, FW.height),
  arcWall("wall-d", "hallway", DW.r, DW.thickness, DW.fromDeg, DW.toDeg, 0, DW.height),
  // ── Formation gates between the podium runs (their owner draws the eroded clay) ──
  radialWall("gate-ab", "fin", FIN.atDeg[0], FIN.r0, FIN.r1, FIN.thickness, 0, FIN.height, { render: false }),
  radialWall("gate-bc", "fin", FIN.atDeg[1], FIN.r0, FIN.r1, FIN.thickness, 0, FIN.height, { render: false }),
  // ── The pool court's curb ring (the court's owner draws the curb, the pool and the lotus) ──
  arcWall("oculus-plinth", "plinth", OC.rings[0] - OC.curbThickness / 2, OC.curbThickness, 0, 360, 0, OC.curbHeight, { render: false }),
  // ── The east stair, against the lobe in the east ambulatory ──
  ...eastStairWalls(),
  // ── The portal's lacquered jambs, standing 0.6 m proud of the facade (Pavilion.tsx draws them) ──
  ...[1, -1].map((s2) => segWall(`portal-jamb-${s2 > 0 ? "east" : "west"}`, "boundary", s2 * (KEY.doorHalf + 0.25), KEY.annexOuterZ, s2 * (KEY.doorHalf + 0.25), KEY.annexOuterZ + 0.6, 0.5, 0, MUSEUM.annex.door.height, { render: false })),
  // ── Site edge: landscape disc + forecourt (invisible) ──
  arcWall("boundary-landscape", "boundary", LR + 0.1, 0.2, 90 + fcGapDeg, 450 - fcGapDeg, 0, 1.2, { render: false }),
  segWall("boundary-forecourt-east", "boundary", FC.halfWidth + 0.1, fcJoinZ - 0.2, FC.halfWidth + 0.1, FC.endZ + 0.2, 0.2, 0, 1.2, { render: false }),
  segWall("boundary-forecourt-west", "boundary", -FC.halfWidth - 0.1, fcJoinZ - 0.2, -FC.halfWidth - 0.1, FC.endZ + 0.2, 0.2, 0, 1.2, { render: false }),
  segWall("boundary-forecourt-south", "boundary", -FC.halfWidth - 0.2, FC.endZ + 0.1, FC.halfWidth + 0.2, FC.endZ + 0.1, 0.2, 0, 1.2, { render: false }),
  // ── The Sphere Well's rim, sunk in the plinth south-west of the drum ──
  WELL_RIM,
  // ── North wing (satellites.ts): the crescent rooms, jali slots, berm, serpentine, Red Room ──
  ...northWingWalls()
];
var END_MARGIN = 0.05;
function facet(s2) {
  const a0 = s2.fromDeg * DEG;
  const a1 = s2.toDeg * DEG;
  const m = (a0 + a1) / 2;
  const half = (a1 - a0) / 2;
  const out = [Math.cos(m), Math.sin(m)];
  const normal = s2.concave ? [-out[0], -out[1]] : out;
  const dir = [normal[1], -normal[0]];
  let mid;
  let halfLen;
  if (s2.concave) {
    mid = [s2.r * Math.cos(half) * out[0], s2.r * Math.cos(half) * out[1]];
    halfLen = s2.r * Math.sin(half);
  } else {
    mid = [s2.r * out[0], s2.r * out[1]];
    halfLen = s2.r * Math.tan(half);
  }
  halfLen -= s2.margin ?? END_MARGIN;
  const a = [mid[0] - dir[0] * halfLen, mid[1] - dir[1] * halfLen];
  return {
    id: s2.id,
    label: s2.label,
    runAxis: "along",
    face: a[0] * normal[0] + a[1] * normal[1],
    normal,
    range: [0, 2 * halfLen],
    height: s2.height,
    a,
    dir,
    wall: s2.wall
  };
}
function facets(ids, label, r, fromDeg, toDeg, concave, height, wall, reversed = false) {
  const n2 = ids.length;
  const step = (toDeg - fromDeg) / n2;
  return ids.map((id, i) => {
    const k = reversed ? n2 - 1 - i : i;
    return facet({ id, label: label(i + 1), r, fromDeg: fromDeg + k * step, toDeg: fromDeg + (k + 1) * step, concave, height, wall });
  });
}
function run(id, label, a, b2, normal, height, wall) {
  const len = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
  const dir = [(b2[0] - a[0]) / len, (b2[1] - a[1]) / len];
  return { id, label, runAxis: "along", face: a[0] * normal[0] + a[1] * normal[1], normal, range: [0, len], height, a, dir, wall };
}
function buildSurfaces() {
  const ringR = DR.ringR;
  const lobeR = DR.r;
  const ne = DR.neNotchDeg;
  const dn = DR.dNotchDeg;
  const [finAB2, finBC2] = FIN.atDeg;
  const gap = KEY.annexGapDeg;
  const ringH = H;
  const list = [
    // Gallery ring (concave), walking order = decreasing angle
    ...facets(["a-outer-1", "a-outer-2", "a-outer-3"], (i) => `Gallery A — ring wall ${i}`, ringR, finAB2, ne, true, ringH, "drum-ring", true),
    ...facets(["b-outer-1", "b-outer-2", "b-outer-3", "b-outer-4"], (i) => `Gallery B — ring wall ${i}`, ringR, finBC2, finAB2, true, ringH, "drum-ring", true),
    ...facets(["c-outer-1", "c-outer-2"], (i) => `Gallery C — ring wall ${i}`, ringR, dn - 360, finBC2, true, ringH, "drum-ring", true),
    // Hallway wall (the ring circle from the E-west arch to the D arch): inside face (C's south flank) and outside face (hallway)
    ...facets(["c-south-1", "c-south-2", "c-south-3"], (i) => `Gallery C — curved wall ${i}`, DW.r - DW.thickness / 2, DW.fromDeg, DW.toDeg, true, DW.height, "wall-d", true),
    ...facets(["d-hallway-1", "d-hallway-2", "d-hallway-3", "d-hallway-4", "d-hallway-5", "d-hallway-6"], (i) => `Hallway D — outer wall ${i}`, lobeR, DW.fromDeg, dn, true, ringH, "drum-lobe-west", true),
    ...facets(["d-inner-1", "d-inner-2", "d-inner-3"], (i) => `Hallway D — inner wall ${i}`, DW.r + DW.thickness / 2, DW.fromDeg, DW.toDeg, false, DW.height, "wall-d", true),
    // Entry ways (the ambulatory): the lobe either side of the annex mouth
    ...facets(["e-north-1", "e-north-2", "e-north-3"], (i) => `Entry way (east) — drum wall ${i}`, lobeR, ne, 90 - gap, true, ringH, "drum-lobe-east", true),
    ...facets(["e-south-1", "e-south-2", "e-south-3"], (i) => `Entry way (west) — drum wall ${i}`, lobeR, 90 + gap, DW.fromDeg, true, ringH, "drum-lobe-west"),
    // H: annex face (convex, the title in the middle), corridor face (concave, the strata wall)
    facet({ id: "h-east", label: "Description wall — east wing", r: HW.r + HW.thickness / 2, fromDeg: HW.fromDeg, toDeg: 90 - H_TITLE_HALF_DEG, concave: false, height: HW.height, wall: "wall-h" }),
    facet({ id: "h-description", label: "Description wall — title and introduction", r: HW.r + HW.thickness / 2, fromDeg: 90 - H_TITLE_HALF_DEG, toDeg: 90 + H_TITLE_HALF_DEG, concave: false, height: HW.height, wall: "wall-h" }),
    facet({ id: "h-west", label: "Description wall — west wing", r: HW.r + HW.thickness / 2, fromDeg: 90 + H_TITLE_HALF_DEG, toDeg: HW.toDeg, concave: false, height: HW.height, wall: "wall-h" }),
    ...facets(["h-inner-1", "h-inner-2", "h-inner-3", "h-inner-4"], (i) => `Description wall — back ${i}`, HW.r - HW.thickness / 2, HW.fromDeg, HW.toDeg, true, HW.height, "wall-h"),
    // F: face towards H (convex), oculus-court face (concave)
    ...facets(["f-outer-1", "f-outer-2", "f-outer-3", "f-outer-4", "f-outer-5"], (i) => `Inner main wall — entry side ${i}`, FW.r + FW.thickness / 2, FW.fromDeg, FW.toDeg, false, FW.height, "wall-f"),
    ...facets(["f-inner-1", "f-inner-2", "f-inner-main", "f-inner-3", "f-inner-4"], (i) => i === 3 ? "Inner main wall — oculus court, centre" : `Inner main wall — oculus court ${i < 3 ? i : i - 1}`, FW.r - FW.thickness / 2, FW.fromDeg, FW.toDeg, true, FW.height, "wall-f"),
    // Annex G side walls (inside) and the entrance front either side of the door (outside)
    run("g-east", "Earth Room — east wall", [KEY.annexHalf, KEY.annexMouthZ + 0.3], [KEY.annexHalf, AN.endZ - 0.15], [-1, 0], H, "annex-east"),
    run("g-west", "Earth Room — west wall", [-KEY.annexHalf, AN.endZ - 0.15], [-KEY.annexHalf, KEY.annexMouthZ + 0.3], [1, 0], H, "annex-west"),
    run("g-facade-east", "Entrance front — east of the portal", [KEY.doorHalf + 0.12, KEY.annexOuterZ], [KEY.annexOuterHalf - 0.05, KEY.annexOuterZ], [0, 1], H, "annex-end-east"),
    run("g-facade-west", "Entrance front — west of the portal", [-KEY.annexOuterHalf + 0.05, KEY.annexOuterZ], [-KEY.doorHalf - 0.12, KEY.annexOuterZ], [0, 1], H, "annex-end-west"),
    // The Agni Theatre's screen: the whole chord of the outer wall's face from screenFrom to screenTo
    facet({ id: "th-screen", label: "Agni Theatre — screen", r: SAT_WALL.outerFace, fromDeg: THEATRE.screenFrom, toDeg: THEATRE.screenTo, concave: true, height: satellite("theatre").height, wall: "sat-theatre-outer", margin: 0 })
  ];
  const out = {};
  for (const s2 of list) {
    const mid = (s2.range[0] + s2.range[1]) / 2;
    const x = s2.a[0] + s2.dir[0] * mid + s2.normal[0] * 0.5;
    const z = s2.a[1] + s2.dir[1] * mid + s2.normal[1] * 0.5;
    const reserved = RESERVED[s2.id];
    out[s2.id] = { ...s2, zone: zoneAt(x, z)?.id ?? "entrance-court", ...reserved ? { reserved } : {} };
  }
  return out;
}
var H_TITLE_HALF_DEG = 13;
var RESERVED = {
  "h-inner-1": "Earth section (strata wall)",
  "h-inner-2": "Earth section (strata wall)",
  "h-inner-3": "Earth section (strata wall)",
  "h-inner-4": "Earth section (strata wall)",
  "f-inner-1": "Mandala of clay tools",
  "f-inner-main": "Niche: form rising from matter",
  "f-inner-4": "Terracotta medallion",
  "b-outer-1": "White niche wall (Molela)",
  "b-outer-2": "White niche wall (Molela)",
  "b-outer-3": "White niche wall (Molela)",
  "b-outer-4": "White niche wall (Molela)",
  "f-outer-1": "Lippan relief",
  "f-outer-2": "Lippan relief",
  "f-outer-3": "Lippan relief",
  "f-outer-4": "Lippan relief",
  "f-outer-5": "Lippan relief",
  "g-east": "Earth Room formations and shelves",
  "g-west": "Earth Room formations and shelves",
  "d-hallway-1": "Wine Hall plinth wall",
  "d-hallway-2": "Wine Hall plinth wall",
  "d-hallway-3": "Wine Hall plinth wall",
  "d-hallway-4": "Wine Hall plinth wall",
  "d-hallway-5": "Wine Hall plinth wall",
  "d-hallway-6": "Wine Hall plinth wall",
  "th-screen": "Agni Theatre screen"
};
function surfacePoint(surfaceId, at5, y, standOff = 0) {
  const s2 = SURFACES[surfaceId];
  const [nx, nz] = s2.normal;
  let x;
  let z;
  if (s2.runAxis === "along") {
    x = s2.a[0] + s2.dir[0] * at5 + nx * standOff;
    z = s2.a[1] + s2.dir[1] * at5 + nz * standOff;
  } else {
    x = s2.runAxis === "z" ? s2.face + nx * standOff : at5;
    z = s2.runAxis === "z" ? at5 : s2.face + nz * standOff;
  }
  const rotationY = Math.atan2(nx, nz);
  return { position: [x, y, z], rotationY, normal: [nx, 0, nz] };
}
var sector = (r0, r1, fromDeg, toDeg, cx = 0, cz = 0) => ({ kind: "sector", cx, cz, r0, r1, a0: fromDeg * DEG, a1: toDeg * DEG });
function arcPoints(r, fromDeg, toDeg, stepDeg = 4) {
  const n2 = Math.max(1, Math.ceil(Math.abs(toDeg - fromDeg) / stepDeg));
  return Array.from({ length: n2 + 1 }, (_, i) => polar(r, fromDeg + (toDeg - fromDeg) * i / n2));
}
function shapeBox(s2) {
  if (s2.kind === "sector") return sectorBox(s2.cx, s2.cz, s2.r0, s2.r1, s2.a0, s2.a1);
  if (s2.kind === "poly") {
    const xs = s2.points.map((p) => p[0]);
    const zs = s2.points.map((p) => p[1]);
    return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
  }
  const boxes = s2.parts.map(shapeBox);
  return {
    minX: Math.min(...boxes.map((b2) => b2.minX)),
    maxX: Math.max(...boxes.map((b2) => b2.maxX)),
    minZ: Math.min(...boxes.map((b2) => b2.minZ)),
    maxZ: Math.max(...boxes.map((b2) => b2.maxZ))
  };
}
function inPoly(pts, x, z) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i];
    const [xj, zj] = pts[j];
    if (zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
function shapeContains(s2, x, z) {
  if (s2.kind === "sector") {
    const dx = x - s2.cx;
    const dz = z - s2.cz;
    const r = Math.hypot(dx, dz);
    if (r < s2.r0 || r > s2.r1) return false;
    return r === 0 || angleIn(Math.atan2(dz, dx), s2.a0, s2.a1);
  }
  if (s2.kind === "poly") return inPoly(s2.points, x, z) && !(s2.holes ?? []).some((h) => inPoly(h, x, z));
  return s2.parts.some((p) => shapeContains(p, x, z));
}
var yawOf = (fx, fz) => (Math.atan2(fx, -fz) / DEG % 360 + 360) % 360;
function spawnAt(r, aDeg, facing) {
  const [x, z] = polar(r, aDeg);
  const c2 = Math.cos(aDeg * DEG);
  const s2 = Math.sin(aDeg * DEG);
  const f = { out: [c2, s2], in: [-c2, -s2], cw: [s2, -c2], ccw: [-s2, c2] };
  const [fx, fz] = f[facing];
  return { x, z, yawDeg: yawOf(fx, fz) };
}
var R = DR.r;
var RING = DR.ringR;
var [finAB, finBC] = FIN.atDeg;
var RING_OUT = KEY.ringOuterR;
var F_IN = FW.r - FW.thickness / 2;
var F_OUT = FW.r + FW.thickness / 2;
var CURB = OC.rings[0];
var COURT = (CURB + OC.floorRingR) / 2;
var GAP = KEY.annexGapDeg;
var CORRIDOR_MID = (F_OUT + RING) / 2;
var GALLERY_SPAWN_R = (CURB + KEY.podiumR) / 2;
var annexShape = {
  kind: "union",
  parts: [
    {
      kind: "poly",
      points: [
        [-KEY.annexHalf, AN.endZ],
        [KEY.annexHalf, AN.endZ],
        [KEY.annexHalf, KEY.annexMouthZ],
        ...arcPoints(R, Math.atan2(KEY.annexMouthZ, KEY.annexHalf) / DEG, Math.atan2(KEY.annexMouthZ, -KEY.annexHalf) / DEG),
        [-KEY.annexHalf, KEY.annexMouthZ]
      ]
    },
    sector(RING_OUT, R, 90 - GAP, 90 + GAP)
  ]
};
var BUILDING_OUTLINE = [
  ...arcPoints(KEY.lobeOuterR, DR.neNotchDeg, Math.acos(KEY.annexOuterHalf / KEY.lobeOuterR) / DEG),
  [KEY.annexOuterHalf, KEY.annexOuterZ],
  [-KEY.annexOuterHalf, KEY.annexOuterZ],
  ...arcPoints(KEY.lobeOuterR, 180 - Math.acos(KEY.annexOuterHalf / KEY.lobeOuterR) / DEG, DR.dNotchDeg),
  ...arcPoints(KEY.ringOuterR, DR.dNotchDeg, DR.neNotchDeg + 360)
];
var NORTH_WING_OUTLINE = [
  ...arcPoints(PARIKRAMA.r0, PARIKRAMA.fromDeg, PARIKRAMA.toDeg),
  ...arcPoints(PARIKRAMA.r1, PARIKRAMA.toDeg, SATELLITES[SATELLITES.length - 1].toDeg),
  ...arcPoints(SAT_WALL.outerOuter, SATELLITES[SATELLITES.length - 1].toDeg, SATELLITES[0].fromDeg),
  ...arcPoints(PARIKRAMA.r1, SATELLITES[0].fromDeg, PARIKRAMA.fromDeg)
];
var WELL_OUTLINE = arcPoints(SW.rimR, 0, 356, 4).map(([x, z]) => [x + SW.cx, z + SW.cz]);
var FLOOR_OUTLINE = [
  ...arcPoints(R, DR.neNotchDeg, Math.atan2(KEY.annexMouthZ, KEY.annexHalf) / DEG),
  [KEY.annexHalf, AN.endZ],
  [-KEY.annexHalf, AN.endZ],
  ...arcPoints(R, Math.atan2(KEY.annexMouthZ, -KEY.annexHalf) / DEG, DR.dNotchDeg),
  ...arcPoints(RING, DR.dNotchDeg, DR.neNotchDeg + 360)
];
var outdoorShape = {
  kind: "poly",
  points: [
    ...arcPoints(LR, 90 - fcGapDeg, -270 + fcGapDeg),
    [-FC.halfWidth, FC.endZ],
    [FC.halfWidth, FC.endZ]
  ],
  holes: [BUILDING_OUTLINE, NORTH_WING_OUTLINE, WELL_OUTLINE]
};
var SAT_MID = (SAT_WALL.innerFace + SAT_WALL.outerFace) / 2;
var SAT_SPAWN = SAT_WALL.innerFace + 0.6;
var ZH = H;
var SKY_RIM_R = KEY.curbR;
var ZONES = [
  {
    id: "entrance-court",
    name: "Entrance Forecourt",
    short: "Forecourt",
    shape: outdoorShape,
    anchor: [0, (KEY.annexOuterZ + FC.endZ) / 2],
    spawn: { x: MUSEUM.visitor.start.x, z: MUSEUM.visitor.start.z, yawDeg: MUSEUM.visitor.start.yawDeg },
    height: P.height,
    outdoor: true
  },
  {
    id: "annex",
    name: "The Earth Room",
    short: "Earth Room",
    shape: annexShape,
    anchor: [0, KEY.annexSkylightZ],
    spawn: { x: 0, z: AN.endZ - 1.6, yawDeg: 0 },
    height: ZH
  },
  {
    id: "entry-e",
    name: "Entry Ways",
    short: "Entry",
    // the ambulatory either side of the annex mouth, the E arches' thresholds and the corridor between F and H
    shape: {
      kind: "union",
      parts: [
        sector(RING_OUT, R, DR.neNotchDeg, 90 - GAP),
        sector(RING_OUT, R, 90 + GAP, DW.fromDeg),
        sector(RING, RING_OUT, ARCH.eEast.fromDeg, ARCH.eEast.toDeg),
        sector(RING, RING_OUT, ARCH.eWest.fromDeg, ARCH.eWest.toDeg),
        sector(F_OUT, RING, FW.fromDeg, FW.toDeg)
      ]
    },
    anchor: polar(CORRIDOR_MID, 90),
    spawn: spawnAt(CORRIDOR_MID, 66, "in"),
    height: ZH
  },
  {
    id: "ring-a",
    name: "Gallery A",
    short: "Gallery A",
    shape: sector(COURT, RING, finAB, FW.fromDeg),
    anchor: polar(GALLERY_SPAWN_R, (finAB + FW.fromDeg) / 2),
    // between A1 and A2: the gallery's middle (5°) is the Herd's island (GRAND §4.2)
    spawn: spawnAt(GALLERY_SPAWN_R, (MUSEUM.podium.anglesDeg.a[0] + MUSEUM.podium.anglesDeg.a[1]) / 2, "out"),
    height: ZH
  },
  {
    id: "ring-b",
    name: "Gallery B",
    short: "Gallery B",
    shape: sector(COURT, RING, finBC, finAB),
    anchor: polar(GALLERY_SPAWN_R, (finAB + finBC) / 2),
    spawn: spawnAt(GALLERY_SPAWN_R, (finAB + finBC) / 2, "out"),
    height: ZH
  },
  {
    id: "ring-c",
    name: "Gallery C",
    short: "Gallery C",
    shape: sector(COURT, RING, FW.toDeg, finBC + 360),
    anchor: polar(GALLERY_SPAWN_R, (FW.toDeg + finBC + 360) / 2),
    spawn: spawnAt(GALLERY_SPAWN_R, (DR.dNotchDeg + finBC + 360) / 2, "out"),
    height: ZH
  },
  {
    id: "hallway-d",
    name: "Wine Hall",
    short: "Wine Hall",
    // the ambulatory from the E-west arch to the D notch, and the D arch's threshold
    shape: { kind: "union", parts: [sector(RING_OUT, R, DW.fromDeg, DR.dNotchDeg), sector(RING, RING_OUT, ARCH.d.fromDeg, ARCH.d.toDeg)] },
    anchor: polar(KEY.ambMidR, (DW.fromDeg + DR.dNotchDeg) / 2),
    spawn: spawnAt(KEY.ambMidR, ARCH.d.midDeg, "cw"),
    height: ZH
  },
  {
    id: "inner",
    name: "Oculus Court",
    short: "Oculus",
    // the pool and the walk round it, and the court between that and F
    shape: { kind: "union", parts: [sector(0, COURT, 0, 360), sector(COURT, F_IN, FW.fromDeg, FW.toDeg)] },
    anchor: [0, 0],
    spawn: spawnAt((CURB + F_IN) / 2, 60, "in"),
    height: ZH
  },
  // ── North wing: the Parikrama walk (west, then east) and the four rooms off it ──
  {
    id: "parikrama-west",
    name: "Parikrama Walk, west",
    short: "Parikrama",
    shape: sector(PARIKRAMA.r0, PARIKRAMA.r1, PARIKRAMA.fromDeg, PARIKRAMA.split),
    anchor: polar(serpentineR(-98), -98),
    spawn: spawnAt(serpentineR(-128), -128, "ccw"),
    height: SERPENTINE.wallH,
    outdoor: true
  },
  satelliteZone("atlas", "Clay Atlas", "Atlas"),
  satelliteZone("theatre", "Agni Theatre", "Theatre", THEATRE.axisDeg + 2),
  satelliteZone("library", "Kothi — the Red Room", "Red Room"),
  satelliteZone("shop", "The Haat", "Haat"),
  {
    id: "parikrama-east",
    name: "Parikrama Walk, east",
    short: "Parikrama",
    shape: sector(PARIKRAMA.r0, PARIKRAMA.r1, PARIKRAMA.split, PARIKRAMA.toDeg),
    anchor: polar(serpentineR(-12), -12),
    spawn: spawnAt(serpentineR(-52), -52, "ccw"),
    height: SERPENTINE.wallH,
    outdoor: true
  },
  {
    id: "sky-rim",
    name: "Sky Rim",
    short: "Roof",
    shape: sector(0, SKY_RIM_R, 0, 360),
    anchor: [0, 0],
    // reached by the perch only; "go to" is never offered for it
    spawn: { x: 0, z: SKY_RIM_R, yawDeg: 0 },
    height: 0,
    outdoor: true,
    level: 2
  },
  {
    id: "duplex",
    name: "The Balcony",
    short: "Balcony",
    shape: sector(MUSEUM.balcony.r0, MUSEUM.balcony.r1, MUSEUM.balcony.fromDeg, MUSEUM.balcony.toDeg),
    anchor: polar((MUSEUM.balcony.r0 + MUSEUM.balcony.r1) / 2, -45),
    spawn: { ...spawnAt((MUSEUM.balcony.r0 + MUSEUM.balcony.r1) / 2, -45, "in") },
    height: H - MUSEUM.pavilion.mezzanineBand,
    level: 2
  },
  {
    id: "sphere-well",
    name: "The Sphere Well",
    short: "Sphere Well",
    shape: sector(0, SW.roomR, 0, 360, SW.cx, SW.cz),
    anchor: [SW.cx, SW.cz],
    spawn: { x: SW.cx, z: SW.cz + SW.rimR + 0.6, yawDeg: 0 },
    height: -SW.terraceTopY,
    level: 2
  }
].map((z) => ({ ...z, rect: shapeBox(z.shape) }));
function satelliteZone(id, name, short, anchorDeg) {
  const s2 = satellite(id);
  return {
    id,
    name,
    short,
    // from the walk's edge (the doorway belongs to the room) to the outer wall's face
    shape: sector(PARIKRAMA.r1, SAT_WALL.outerFace, s2.fromDeg, s2.toDeg),
    anchor: polar(SAT_MID, anchorDeg ?? s2.doorDeg),
    spawn: spawnAt(SAT_SPAWN, s2.doorDeg, "out"),
    height: s2.height
  };
}
var MATCH_ORDER = ["annex", "inner", "entry-e", "hallway-d", "ring-a", "ring-b", "ring-c", "atlas", "theatre", "library", "shop", "parikrama-west", "parikrama-east", "entrance-court"];
var MATCH = MATCH_ORDER.map((id) => ZONES.find((z) => z.id === id));
function inZone(zn, x, z) {
  const r = zn.rect;
  if (x < r.minX || x > r.maxX || z < r.minZ || z > r.maxZ) return false;
  return zn.shape ? shapeContains(zn.shape, x, z) : true;
}
function zoneAt(x, z) {
  return MATCH.find((zn) => inZone(zn, x, z));
}
var SURFACES = buildSurfaces();
var PODIUM = { size: MUSEUM.podium.size, height: MUSEUM.podium.height };
var PODIUM_HOODS = { ids: ["pod-a-2", "pod-b-3", "pod-b-5", "pod-c-2"], height: 0.62, margin: 0.012, base: 0.025 };
var podiumStandY = (slotId) => PODIUM.height + (PODIUM_HOODS.ids.includes(slotId) ? PODIUM_HOODS.base : 0);
var PODIUM_SLOTS = ["a", "b", "c"].flatMap(
  (k) => MUSEUM.podium.anglesDeg[k].map((aDeg, i) => {
    const [x, z] = polar(MUSEUM.podium.ringR, aDeg);
    const rotationY = Math.atan2(-Math.cos(aDeg * DEG), -Math.sin(aDeg * DEG));
    return { id: `pod-${k}-${i + 1}`, x, z, rotationY, zone: `ring-${k}`, angleDeg: aDeg };
  })
);
var BENCHES = [{ id: "bench-oculus", x: 0, z: (OC.rings[0] + FW.r - FW.thickness / 2) / 2, along: "x" }];
var COURT_CENTER = { x: 0, z: 0 };

// src/museum/config/artworks.ts
var TRADITIONS = {
  a: {
    name: "Bankura terracotta",
    region: "Bankura, West Bengal",
    i18n: { hi: { tradition: "बाँकुड़ा टेराकोटा", region: "बाँकुड़ा, पश्चिम बंगाल" }, bn: { tradition: "বাঁকুড়ার টেরাকোটা", region: "বাঁকুড়া, পশ্চিমবঙ্গ" } }
  },
  b: {
    name: "Molela votive plaques",
    region: "Molela, Rajasthan",
    i18n: { hi: { tradition: "मोलेला की मन्नत पट्टिकाएँ", region: "मोलेला, राजस्थान" }, bn: { tradition: "মোলেলার মানতের ফলক", region: "মোলেলা, রাজস্থান" } }
  },
  c: {
    name: "Longpi black pottery",
    region: "Longpi, Manipur",
    i18n: { hi: { tradition: "लोंगपी के काले मृद्भांड", region: "लोंगपी, मणिपुर" }, bn: { tradition: "লংপির কালো মৃৎপাত্র", region: "লংপি, মণিপুর" } }
  }
};
function atAngle(surface2, aDeg) {
  const s2 = SURFACES[surface2];
  const [px, pz] = polar(1, aDeg);
  const denom = px * s2.normal[0] + pz * s2.normal[1];
  const t2 = Math.abs(denom) > 1e-6 ? s2.face / denom : 0;
  const at5 = (t2 * px - s2.a[0]) * s2.dir[0] + (t2 * pz - s2.a[1]) * s2.dir[1];
  return Math.min(s2.range[1], Math.max(s2.range[0], at5));
}
var midAt = (surface2) => (SURFACES[surface2].range[0] + SURFACES[surface2].range[1]) / 2;
var STUDY_NOTE = {
  a: {
    en: "A study made for this exhibition, in the manner of Bankura terracotta.",
    hi: "इस प्रदर्शनी के लिए बनाया गया एक अध्ययन, बाँकुड़ा टेराकोटा की शैली में।",
    bn: "এই প্রদর্শনীর জন্য তৈরি একটি চর্চা, বাঁকুড়ার টেরাকোটার ধরনে।"
  },
  b: {
    en: "A study made for this exhibition, in the manner of the votive plaques of Molela.",
    hi: "इस प्रदर्शनी के लिए बनाया गया एक अध्ययन, मोलेला की मन्नत पट्टिकाओं की शैली में।",
    bn: "এই প্রদর্শনীর জন্য তৈরি একটি চর্চা, মোলেলার মানতের ফলকের ধরনে।"
  },
  c: {
    en: "A study made for this exhibition, in the manner of Longpi black pottery.",
    hi: "इस प्रदर्शनी के लिए बनाया गया एक अध्ययन, लोंगपी के काले मृद्भांडों की शैली में।",
    bn: "এই প্রদর্শনীর জন্য তৈরি একটি চর্চা, লংপির কালো মৃৎপাত্রের ধরনে।"
  }
};
var DARK = { style: "dark-wood", matColor: "#e4dccf" };
var LONGPI_KETTLE = {
  id: "clay-c-01",
  title: "Longpi Kettle",
  tradition: TRADITIONS.c.name,
  region: TRADITIONS.c.region,
  material: "Serpentine rock and clay; cane",
  technique: "Shaped by hand without a wheel, open-fired, polished with leaves",
  image: "/artworks/clay-c-01-longpi-kettle.jpg",
  placement: { surface: "c-south-2", at: midAt("c-south-2"), centerHeight: 1.75 },
  hero: true,
  maxWidth: 1.7,
  maxHeight: 2.1,
  frame: DARK,
  placeholder: false,
  description: "A kettle of Longpi pottery, the black ware of Longpi village in Ukhrul, Manipur, made by Tangkhul Naga potters. Ground black serpentine rock and weathered clay are worked into a stiff paste and shaped by hand, without a wheel; the pieces are fired in an open fire and rubbed with leaves while still hot, which gives them their dark sheen. The handle is wrapped cane.",
  alt: "A black clay kettle with a round lid and a cane-wrapped handle, photographed on a polished wooden table.",
  metadata: {
    Photograph: "Atcelsius, via Wikimedia Commons",
    "Image licence": "CC BY-SA 4.0 (cropped from the original)",
    Record: "https://commons.wikimedia.org/wiki/File:Longpi_pottery_9.jpg"
  },
  i18n: {
    hi: {
      title: "लोंगपी की केतली",
      ...TRADITIONS.c.i18n.hi,
      material: "सर्पेन्टाइन चट्टान और मिट्टी; बेंत",
      technique: "बिना चाक के हाथ से गढ़ी, खुली आग में पकी, पत्तियों से चमकाई",
      description: "लोंगपी के मृद्भांडों की एक केतली: मणिपुर के उखरुल ज़िले के लोंगपी गाँव के काले बर्तन, जिन्हें तांगखुल नागा कुम्हार बनाते हैं। पिसी हुई काली सर्पेन्टाइन चट्टान और भुरभुरी मिट्टी को गूँधकर गाढ़ा लेप बनाया जाता है और बिना चाक के, हाथ से आकार दिया जाता है; बर्तन खुली आग में पकाए जाते हैं और गरम रहते ही पत्तियों से रगड़े जाते हैं, जिससे उनमें गहरी चमक आती है। हत्था बेंत से लिपटा है।",
      alt: "गोल ढक्कन और बेंत से लिपटे हत्थे वाली काली मिट्टी की केतली, चमकदार लकड़ी की मेज़ पर।"
    },
    bn: {
      title: "লংপির কেটলি",
      ...TRADITIONS.c.i18n.bn,
      material: "সার্পেন্টাইন পাথর ও মাটি; বেত",
      technique: "চাক ছাড়া হাতে গড়া, খোলা আগুনে পোড়া, পাতা দিয়ে ঘষে চকচকে",
      description: "লংপি মৃৎপাত্রের একটি কেটলি: মণিপুরের উখরুল জেলার লংপি গ্রামের কালো পাত্র, যা গড়েন তাংখুল নাগা কুমোরেরা। গুঁড়ো কালো সার্পেন্টাইন পাথর আর ঝুরো মাটি মেখে ঘন মণ্ড তৈরি হয়, চাক ছাড়াই হাতে গড়া হয়; পাত্রগুলি খোলা আগুনে পোড়ানো হয় আর গরম থাকতেই পাতা দিয়ে ঘষা হয়, তাতেই আসে গাঢ় চকচকে ভাব। হাতলটি বেত জড়ানো।",
      alt: "গোল ঢাকনা আর বেত জড়ানো হাতলওয়ালা কালো মাটির কেটলি, চকচকে কাঠের টেবিলের ওপর।"
    }
  }
};
var ARTWORKS = [
  // ══ A — Bankura terracotta: the red wall carries its sconced podiums and the Herd alone (p02) ══
  // ══ B — Molela votive plaques: the niche wall (grandObjects/crafts.ts), nothing hung ══
  // ══ C — Longpi black pottery: one large photograph on the charcoal wall, nothing small ═
  // a real Longpi kettle (Wikimedia Commons, CC BY-SA 4.0, cropped), no longer a study: its maker is not recorded
  LONGPI_KETTLE
];

// src/museum/config/exhibits.ts
var EXHIBITS = [];

// src/museum/config/infographics.ts
var PANEL = { width: 1.2, height: 1.8 };
var onDrum = (surface2, aDeg, centerHeight2 = 1.55) => ({ surface: surface2, at: atAngle(surface2, aDeg), centerHeight: centerHeight2 });
var D_FROM = MUSEUM.arches.d.fromDeg;
var D_PANEL = [D_FROM - 5, D_FROM - 14.5, D_FROM - 24.5, D_FROM - 34, D_FROM - 43.5];
var INFOGRAPHICS = [
  // ── Annex G: the three traditions, read on the way in (east wall, the visitor's right) ──
  {
    id: "traditions",
    kicker: "G",
    title: "Three traditions of clay",
    body: "Gallery A — Bankura terracotta, West Bengal. Gallery B — the votive plaques of Molela, Rajasthan. Gallery C — the black pottery of Longpi, Manipur. The galleries run round the court to the right of the inner wall, under the dome, and the hallway brings you back here. Beyond it, the Parikrama leads to the rooms of the north wing, where the Red Room gathers clay from many more regions of India.",
    icon: "map",
    placement: { surface: "h-east", at: midAt("h-east"), centerHeight: 1.75 },
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "मिट्टी की तीन परंपराएँ",
        body: "गैलरी A — बाँकुड़ा टेराकोटा, पश्चिम बंगाल। गैलरी B — मोलेला की मन्नत पट्टिकाएँ, राजस्थान। गैलरी C — लोंगपी के काले मृद्भांड, मणिपुर। गैलरियाँ भीतरी दीवार के दाईं ओर से, गुंबद के नीचे, आँगन के चारों ओर घूमती हैं, और गलियारा आपको वापस यहीं ले आता है। उसके आगे परिक्रमा उत्तर के कक्षों तक ले जाती है, जहाँ लाल कक्ष में भारत के और भी कई क्षेत्रों की मिट्टी है।"
      },
      bn: {
        title: "মাটির তিন ধারা",
        body: "গ্যালারি A — বাঁকুড়ার টেরাকোটা, পশ্চিমবঙ্গ। গ্যালারি B — মোলেলার মানতের ফলক, রাজস্থান। গ্যালারি C — লংপির কালো মৃৎপাত্র, মণিপুর। গ্যালারিগুলি ভেতরের দেয়ালের ডান দিক দিয়ে, গম্বুজের নিচে, উঠোন ঘিরে এগিয়েছে, আর করিডর আপনাকে আবার এখানেই ফিরিয়ে আনে। তার পরে পরিক্রমা নিয়ে যায় উত্তরের ঘরগুলিতে, যেখানে লাল ঘরে আছে ভারতের আরও বহু অঞ্চলের মাটি।"
      }
    }
  },
  // ── One panel at the start of each tradition ─────────────────────────────────────
  {
    id: "tradition-a",
    kicker: "A",
    title: "Bankura terracotta",
    body: "Potters in the Bankura district of West Bengal make terracotta horses with long, upright necks and alert ears, thrown on the wheel in parts and then joined. The district is also known for its brick temples faced with panels of terracotta relief.",
    icon: "map",
    placement: { surface: "e-north-3", at: midAt("e-north-3"), centerHeight: 1.75 },
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "बाँकुड़ा टेराकोटा",
        body: "पश्चिम बंगाल के बाँकुड़ा ज़िले के कुम्हार लंबी, सीधी गर्दन और खड़े कानों वाले टेराकोटा घोड़े बनाते हैं, जिनके हिस्से चाक पर अलग-अलग गढ़कर जोड़े जाते हैं। यह ज़िला ईंटों के उन मंदिरों के लिए भी जाना जाता है जिनकी दीवारें टेराकोटा की उभरी पट्टिकाओं से ढकी हैं।"
      },
      bn: {
        title: "বাঁকুড়ার টেরাকোটা",
        body: "পশ্চিমবঙ্গের বাঁকুড়া জেলার কুমোররা লম্বা, খাড়া গলা আর সজাগ কানওয়ালা টেরাকোটার ঘোড়া গড়েন; ঘোড়ার অংশগুলি চাকে আলাদা করে গড়ে পরে জোড়া হয়। এই জেলা টেরাকোটার রিলিফ ফলকে মোড়া ইটের মন্দিরের জন্যও পরিচিত।"
      }
    }
  },
  {
    id: "tradition-b",
    kicker: "B",
    title: "The votive plaques of Molela",
    body: "In the village of Molela, near Nathdwara in Rajasthan, potters model flat relief plaques of local deities in clay, then fire and often paint them. Families come from across the region to take plaques home for their shrines.",
    icon: "map",
    // between the formation gate and the first podium
    placement: onDrum("b-outer-1", (MUSEUM.fins.atDeg[0] + MUSEUM.podium.anglesDeg.b[0]) / 2, 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "मोलेला की मन्नत पट्टिकाएँ",
        body: "राजस्थान में नाथद्वारा के पास मोलेला गाँव के कुम्हार स्थानीय देवताओं की चपटी उभरी पट्टिकाएँ मिट्टी से गढ़ते हैं, फिर उन्हें पकाते हैं और अक्सर रँगते हैं। आसपास के पूरे क्षेत्र से परिवार अपने देवस्थानों के लिए ये पट्टिकाएँ ले जाने आते हैं।"
      },
      bn: {
        title: "মোলেলার মানতের ফলক",
        body: "রাজস্থানে নাথদ্বারার কাছে মোলেলা গ্রামের কুমোররা স্থানীয় দেবদেবীর চ্যাপ্টা রিলিফ ফলক মাটি দিয়ে গড়েন, তারপর পুড়িয়ে প্রায়ই রং করেন। আশপাশের গোটা অঞ্চল থেকে পরিবারেরা নিজেদের থানের জন্য এই ফলক নিয়ে যেতে আসেন।"
      }
    }
  },
  {
    id: "tradition-c",
    kicker: "C",
    title: "Longpi black pottery",
    body: "Longpi pottery comes from the Tangkhul Naga villages of Longpi in the Ukhrul district of Manipur. It is made without a wheel, from ground black stone mixed with clay, shaped by hand and with moulds, fired, and polished with leaves to a dark sheen.",
    icon: "map",
    // between the first two podiums (the formation gate stands before the first)
    placement: onDrum("c-outer-1", (MUSEUM.podium.anglesDeg.c[0] + MUSEUM.podium.anglesDeg.c[1]) / 2, 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "लोंगपी के काले मृद्भांड",
        body: "लोंगपी के बर्तन मणिपुर के उखरुल ज़िले में लोंगपी के तांगखुल नागा गाँवों से आते हैं। ये चाक के बिना बनते हैं — पिसे हुए काले पत्थर को मिट्टी में मिलाकर, हाथ से और साँचों में आकार दिया जाता है, फिर पकाकर पत्तों से गहरी चमक तक घिसा जाता है।"
      },
      bn: {
        title: "লংপির কালো মৃৎপাত্র",
        body: "লংপির মৃৎপাত্র আসে মণিপুরের উখরুল জেলার লংপির তাংখুল নাগা গ্রামগুলি থেকে। চাক ছাড়াই তৈরি হয় — গুঁড়ো কালো পাথর মাটির সঙ্গে মিশিয়ে, হাতে আর ছাঁচে আকার দিয়ে, পুড়িয়ে, তারপর পাতা দিয়ে ঘষে গাঢ় আভা আনা হয়।"
      }
    }
  },
  // ── Hallway D: the making of a clay object, in order along the drum wall ──────────
  {
    id: "process-prepare",
    kicker: "1",
    title: "Preparing the clay",
    body: "Clay is dug, dried and broken up, then soaked and sieved to take out stones and roots. Sand, ash or crushed stone may be worked in so the clay holds its shape and survives the fire. It is kneaded, often underfoot, until it is even and free of air.",
    steps: ["Dig", "Soak", "Sieve", "Temper", "Knead"],
    icon: "process",
    placement: onDrum("d-inner-1", D_PANEL[0], 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "मिट्टी तैयार करना",
        body: "मिट्टी खोदी जाती है, सुखाकर तोड़ी जाती है, फिर भिगोकर छानी जाती है ताकि कंकड़ और जड़ें निकल जाएँ। उसमें रेत, राख या पिसा पत्थर मिलाया जा सकता है ताकि मिट्टी आकार थामे रहे और आग में टिक सके। फिर उसे — अक्सर पैरों से — तब तक गूँधा जाता है जब तक वह एकसार और हवा-रहित न हो जाए।",
        steps: ["खोदना", "भिगोना", "छानना", "मिलाना", "गूँधना"]
      },
      bn: {
        title: "মাটি তৈরি",
        body: "মাটি খুঁড়ে, শুকিয়ে ভেঙে নেওয়া হয়, তারপর ভিজিয়ে ছেঁকে নুড়ি আর শিকড় বাদ দেওয়া হয়। মাটি যাতে আকার ধরে রাখে আর আগুনে টেকে, সেজন্য তাতে বালি, ছাই বা গুঁড়ো পাথর মেশানো হতে পারে। তারপর — প্রায়ই পা দিয়ে — মাটি ঠেসে নেওয়া হয়, যতক্ষণ না তা সমান ও বাতাসহীন হয়।",
        steps: ["খোঁড়া", "ভেজানো", "ছাঁকা", "মেশানো", "ঠাসা"]
      }
    }
  },
  {
    id: "process-form",
    kicker: "2",
    title: "Forming",
    body: "A pot can be thrown on a turning wheel, built up from coils or slabs, beaten into shape with a paddle against a stone held inside, or pressed into a mould. Many pieces combine methods: a body thrown on the wheel, with handles, spouts or figures added by hand.",
    steps: ["Wheel", "Coil", "Slab", "Paddle", "Mould"],
    icon: "process",
    placement: onDrum("d-inner-1", D_PANEL[1], 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "आकार देना",
        body: "बर्तन घूमते चाक पर गढ़ा जा सकता है, मिट्टी की लड़ियों या पट्टियों से बनाया जा सकता है, भीतर पत्थर टिकाकर बाहर से थापी से पीटकर आकार दिया जा सकता है, या साँचे में दबाया जा सकता है। कई कृतियों में कई तरीके मिलते हैं: चाक पर बना ढाँचा, और हाथ से जोड़े गए हत्थे, टोंटियाँ या आकृतियाँ।",
        steps: ["चाक", "लड़ी", "पट्टी", "थापी", "साँचा"]
      },
      bn: {
        title: "আকার দেওয়া",
        body: "পাত্র ঘূর্ণমান চাকে গড়া যায়, মাটির দড়ি বা পাত জুড়ে তৈরি করা যায়, ভেতরে পাথর ধরে বাইরে থেকে পিটনি দিয়ে পিটিয়ে আকার দেওয়া যায়, কিংবা ছাঁচে চেপে বানানো যায়। অনেক কাজে একাধিক পদ্ধতি মেলে: চাকে গড়া দেহ, আর হাতে জোড়া হাতল, নল বা মূর্তি।",
        steps: ["চাক", "দড়ি", "পাত", "পিটনি", "ছাঁচ"]
      }
    }
  },
  {
    id: "process-dry",
    kicker: "3",
    title: "Drying",
    body: "Shaped clay is left to dry slowly in the shade. If it dries too fast or unevenly, it cracks. As the water leaves, the clay shrinks and turns pale and hard enough to handle — but until it is fired, it would still return to mud in water.",
    steps: ["Shade", "Turn", "Leather-hard", "Bone-dry"],
    icon: "process",
    placement: onDrum("d-inner-2", D_PANEL[2], 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "सुखाना",
        body: "आकार दी गई मिट्टी को छाया में धीरे-धीरे सूखने दिया जाता है। बहुत जल्दी या असमान सूखने पर उसमें दरारें पड़ जाती हैं। पानी निकलने के साथ मिट्टी सिकुड़ती है, हल्के रंग की और पकड़ने लायक सख़्त हो जाती है — पर पकाए जाने तक पानी में वह फिर कीचड़ बन जाएगी।",
        steps: ["छाया", "पलटना", "अधसूखा", "पूरा सूखा"]
      },
      bn: {
        title: "শুকানো",
        body: "আকার দেওয়া মাটি ছায়ায় ধীরে ধীরে শুকোতে দেওয়া হয়। খুব তাড়াতাড়ি বা অসমান শুকোলে তাতে ফাটল ধরে। জল বেরিয়ে যেতে যেতে মাটি সংকুচিত হয়, ফ্যাকাশে আর হাতে ধরার মতো শক্ত হয় — কিন্তু পোড়ানোর আগে জলে পড়লে তা আবার কাদা হয়ে যাবে।",
        steps: ["ছায়া", "ওলটানো", "আধশুকনো", "খটখটে"]
      }
    }
  },
  {
    id: "process-fire",
    kicker: "4",
    title: "Firing",
    body: "Heat changes clay for good. Pots may be fired in the open, stacked with wood, straw or dung, or in a kiln that holds the heat. Air moving freely through the fire turns iron-rich clay red; a fire starved of air, or smoked at the end, turns it grey or black.",
    steps: ["Stack", "Heat", "Hold", "Cool"],
    icon: "process",
    placement: onDrum("d-inner-2", D_PANEL[3], 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "पकाना",
        body: "आँच मिट्टी को हमेशा के लिए बदल देती है। बर्तन खुले में लकड़ी, पुआल या उपलों के साथ जमाकर पकाए जा सकते हैं, या ऐसे भट्ठे में जो गर्मी को थामे रखे। आग में खुलकर बहती हवा लोहे से भरपूर मिट्टी को लाल कर देती है; हवा से वंचित आग, या अंत में दिया गया धुआँ, उसे धूसर या काला कर देता है।",
        steps: ["जमाना", "तपाना", "थामना", "ठंडा करना"]
      },
      bn: {
        title: "পোড়ানো",
        body: "আগুন মাটিকে চিরকালের মতো বদলে দেয়। পাত্র খোলা জায়গায় কাঠ, খড় বা ঘুঁটের সঙ্গে সাজিয়ে পোড়ানো যায়, কিংবা এমন ভাটিতে যা তাপ ধরে রাখে। আগুনের মধ্যে অবাধে বাতাস চললে লোহাসমৃদ্ধ মাটি লাল হয়; বাতাস না-পাওয়া আগুন, বা শেষে ধোঁয়া দিলে, তা ধূসর বা কালো হয়।",
        steps: ["সাজানো", "তাপ", "ধরে রাখা", "ঠান্ডা"]
      }
    }
  },
  {
    id: "process-finish",
    kicker: "5",
    title: "Finishing",
    body: "A surface can be coated with slip — fine clay in water — or polished with a smooth stone before firing to give a soft shine. After firing it may be painted, or rubbed with leaves or wax while still warm. Each tradition in this pavilion finishes its work in its own way.",
    steps: ["Slip", "Burnish", "Paint", "Polish"],
    icon: "process",
    placement: onDrum("d-inner-3", D_PANEL[4], 1.75),
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "अंतिम रूप",
        body: "सतह पर स्लिप — पानी में घुली महीन मिट्टी — चढ़ाई जा सकती है, या पकाने से पहले चिकने पत्थर से घिसकर हल्की चमक लाई जा सकती है। पकाने के बाद उसे रँगा जा सकता है, या गर्म रहते ही पत्तों या मोम से रगड़ा जा सकता है। इस मंडप की हर परंपरा अपने काम को अपने ढंग से अंतिम रूप देती है।",
        steps: ["स्लिप", "घिसाई", "रँगाई", "चमक"]
      },
      bn: {
        title: "শেষ কাজ",
        body: "তলের ওপর স্লিপ — জলে গোলা মিহি মাটি — লাগানো যায়, বা পোড়ানোর আগে মসৃণ পাথরে ঘষে নরম আভা আনা যায়। পোড়ানোর পরে তা রং করা যায়, বা গরম থাকতেই পাতা বা মোম দিয়ে ঘষা যায়। এই প্যাভিলিয়নের প্রতিটি ধারা নিজের মতো করে কাজ শেষ করে।",
        steps: ["স্লিপ", "ঘষা", "রং", "পালিশ"]
      }
    }
  },
  // ── the pavilion's statement, in the west ambulatory (F's court face keeps its niche alone) ──
  {
    id: "statement",
    kicker: "F",
    title: "Earth, water, hand and fire",
    body: "Every piece in this pavilion began as earth. Water makes it soft enough to shape, hands give it form, and fire makes the form last. Round this court, and in the rooms beyond it, are traditions from many parts of India, each working the same material in its own way.",
    steps: ["Earth", "Water", "Hand", "Fire"],
    icon: "process",
    placement: { surface: "e-south-2", at: midAt("e-south-2"), centerHeight: 1.75 },
    ...PANEL,
    placeholder: true,
    i18n: {
      hi: {
        title: "मिट्टी, पानी, हाथ और आग",
        body: "इस मंडप की हर कृति की शुरुआत मिट्टी से हुई। पानी उसे गढ़ने लायक नरम बनाता है, हाथ उसे रूप देते हैं, और आग उस रूप को टिकाऊ बनाती है। इस प्रांगण के चारों ओर, और उसके आगे के कक्षों में, भारत के अनेक हिस्सों की परंपराएँ हैं — हर एक इसी सामग्री के साथ अपने ढंग से काम करती है।",
        steps: ["मिट्टी", "पानी", "हाथ", "आग"]
      },
      bn: {
        title: "মাটি, জল, হাত আর আগুন",
        body: "এই প্যাভিলিয়নের প্রতিটি কাজের শুরু মাটি থেকে। জল তাকে গড়ার মতো নরম করে, হাত তাকে রূপ দেয়, আর আগুন সেই রূপকে টেকসই করে। এই চত্বর ঘিরে, আর তার ওপারের ঘরগুলিতে, আছে ভারতের নানা প্রান্তের ধারা — প্রত্যেকে একই উপাদান নিয়ে নিজের মতো করে কাজ করে।",
        steps: ["মাটি", "জল", "হাত", "আগুন"]
      }
    }
  }
];
var EXHIBITION_TITLE = {
  kicker: "A Virtual Pavilion",
  title: "Clay Traditions",
  subtitle: "Earth, water, hand and fire",
  intro: "Clay traditions of India, in a round pavilion under a dome open to the sky. Pass the inner wall to the right to begin with the terracotta of Bankura, continue to the votive plaques of Molela and the black pottery of Longpi, and return by the hallway. From there the Parikrama leads round the north wing: the Clay Atlas, the Agni Theatre, the Red Room and the Haat.",
  i18n: {
    hi: {
      kicker: "एक आभासी मंडप",
      title: "मिट्टी की परंपराएँ",
      subtitle: "मिट्टी, पानी, हाथ और आग",
      intro: "भारत की मिट्टी की परंपराएँ, आकाश की ओर खुले गुंबद के नीचे एक गोल मंडप में। भीतरी दीवार के दाईं ओर से आगे बढ़कर बाँकुड़ा के टेराकोटा से शुरुआत करें, फिर मोलेला की मन्नत पट्टिकाओं और लोंगपी के काले मृद्भांडों तक जाएँ, और गलियारे से लौटें। वहाँ से परिक्रमा उत्तर के कक्षों तक ले जाती है: मिट्टी का एटलस, अग्नि रंगमंच, लाल कक्ष और हाट।"
    },
    bn: {
      kicker: "একটি ভার্চুয়াল প্যাভিলিয়ন",
      title: "মাটির ধারা",
      subtitle: "মাটি, জল, হাত আর আগুন",
      intro: "ভারতের মাটির ঐতিহ্য, আকাশে খোলা গম্বুজের নিচে এক গোল প্যাভিলিয়নে। ভেতরের দেয়ালের ডান দিক দিয়ে এগিয়ে বাঁকুড়ার টেরাকোটা দিয়ে শুরু করুন, তারপর মোলেলার মানতের ফলক আর লংপির কালো মৃৎপাত্র দেখে করিডর দিয়ে ফিরে আসুন। সেখান থেকে পরিক্রমা নিয়ে যায় উত্তরের ঘরগুলিতে: মাটির অ্যাটলাস, অগ্নি প্রেক্ষাগৃহ, লাল ঘর আর হাট।"
    }
  }
};
var RECEPTION_WELCOME = {
  title: "Welcome",
  body: "The pavilion is a round drum of earth under a coffered dome thirty-two metres across, open to the sky at its centre. From the Earth Room at the entrance, the description wall introduces the exhibition; the galleries of the three traditions follow the drum wall round a pool under the oculus, with a balcony above them, and a curved hallway leads back towards the entrance. Outside, the Parikrama winds between red walls to the four rooms of the north wing, and the Sphere Well opens in the ground to the west.",
  i18n: {
    hi: {
      title: "स्वागत",
      body: "यह मंडप मिट्टी की एक गोल दीवार है, जिसके ऊपर बत्तीस मीटर चौड़ा ख़ानेदार गुंबद है, बीच में आकाश की ओर खुला। प्रवेश पर मिट्टी के कक्ष से आगे विवरण-दीवार प्रदर्शनी का परिचय देती है; तीनों परंपराओं की गैलरियाँ गोल दीवार के साथ-साथ ओकुलस (गुंबद के गोल झरोखे) के नीचे के कुंड को घेरे हुए हैं, उनके ऊपर एक छज्जा है, और एक घुमावदार गलियारा प्रवेश की ओर लौटता है। बाहर, परिक्रमा लाल दीवारों के बीच उत्तर के चार कक्षों तक जाती है, और पश्चिम में ज़मीन में गोले का कुआँ खुलता है।"
    },
    bn: {
      title: "স্বাগতম",
      body: "প্যাভিলিয়নটি মাটির একটি গোল দেয়াল, তার ওপরে বত্রিশ মিটার চওড়া খোপকাটা গম্বুজ, মাঝখানে আকাশে খোলা। প্রবেশের মাটির ঘর পেরিয়ে বিবরণ-দেয়াল প্রদর্শনীর পরিচয় দেয়; তিনটি ধারার গ্যালারি গোল দেয়াল ধরে অকুলাসের (গম্বুজের গোল ফোকর) নিচের কুণ্ড ঘিরে আছে, তাদের ওপরে একটি বারান্দা, আর একটি বাঁকা করিডর প্রবেশপথের দিকে ফিরিয়ে আনে। বাইরে, পরিক্রমা লাল দেয়ালের মাঝ দিয়ে উত্তরের চারটি ঘরে যায়, আর পশ্চিমে মাটিতে খুলে আছে গোলকের কূপ।"
    }
  }
};

// src/museum/config/amenities.ts
var RH = MUSEUM.pavilion.ceilingHeight;
var AMENITY_OBJECTS = [
  // ══ Partners by the entrance (CONTRACT §8): the same band as the Clay Atlas's, both logos as they
  // stand on their neutral ground, on the entrance hall's east wall just inside the door — on the
  // right coming in, and facing the visitor on the way out ══
  {
    id: "entrance-partners",
    title: "Partners",
    kind: "credits-panel",
    position: [KEY.annexHalf - 0.16, 0, MUSEUM.annex.endZ - 1.6],
    rotationDeg: -90,
    footprint: [1.8, 0.3],
    height: 3,
    props: { layout: "partners" },
    zone: "annex",
    alt: "A pale panel by the entrance with the two partner logos: DC Handicrafts, presenting the exhibition, and IIT Kharagpur, in collaboration.",
    i18n: {
      hi: { title: "सहयोगी", alt: "प्रवेश द्वार के पास एक हल्के रंग का पटल, जिस पर दोनों सहयोगियों के लोगो हैं: प्रदर्शनी प्रस्तुत करने वाला डीसी हस्तशिल्प, और सहयोग में आईआईटी खड़गपुर।" },
      bn: { title: "সহযোগী", alt: "প্রবেশপথের পাশে একটি হালকা প্যানেল, তাতে দুই সহযোগীর লোগো: প্রদর্শনীর উপস্থাপক ডিসি হস্তশিল্প, আর সহযোগিতায় আইআইটি খড়্গপুর।" }
    }
  }
];
var COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
function compassTo(x, z, tx, tz) {
  const deg = Math.atan2(tx - x, -(tz - z)) * 180 / Math.PI;
  return COMPASS[(Math.round(deg / 45) + 8) % 8];
}
var anchor = (id) => ZONES.find((z) => z.id === id)?.anchor ?? [0, 0];
function totem(id, x, z, faceTo, dests, zones) {
  return {
    id,
    kind: "totem",
    position: [x, 0, z],
    facing: compassTo(x, z, faceTo[0], faceTo[1]),
    lines: dests.map((d2) => {
      const [tx, tz] = d2.via ?? anchor(d2.zone);
      return { zone: d2.zone, dir: compassTo(x, z, tx, tz) };
    }),
    zones
  };
}
var HALL = [KEY.annexHalf - 0.45, KEY.annexMouthZ + 1.6];
var C_TOTEM = polar(MUSEUM.drum.ringR - 1, ARCH.d.fromDeg - 2);
var E_ARCH = polar(KEY.ringC, ARCH.eEast.midDeg);
var D_ARCH = polar(KEY.ringC, ARCH.d.midDeg);
var D_DOOR = polar(NOTCH_DOOR.rC, MUSEUM.drum.dNotchDeg - 360 + 5);
var NE_DOOR = polar(NOTCH_DOOR.rC, MUSEUM.drum.neNotchDeg - 4);
var D_TOTEM = polar(MUSEUM.drum.r - 0.45, MUSEUM.drum.dNotchDeg - 8);
var NE_TOTEM = polar(MUSEUM.drum.r - 0.45, MUSEUM.drum.neNotchDeg + 3);
var NORTH_WING = ["parikrama-west", "atlas", "theatre", "library", "shop"];
var SIGNS = [
  totem(
    "sign-hall",
    HALL[0],
    HALL[1],
    [HALL[0], HALL[1] + 5],
    [
      // the galleries begin round the east end of the inner wall
      { zone: "ring-a", via: E_ARCH },
      { zone: "ring-b", via: E_ARCH },
      { zone: "ring-c", via: E_ARCH },
      { zone: "inner", via: E_ARCH }
    ],
    ["annex", "entry-e"]
  ),
  totem(
    "sign-c",
    C_TOTEM[0],
    C_TOTEM[1],
    polar(MUSEUM.podium.ringR - 3, ARCH.d.fromDeg + 30),
    [{ zone: "hallway-d", via: D_ARCH }, { zone: "inner" }, { zone: "annex", via: D_ARCH }],
    ["ring-c", "ring-b", "hallway-d", "inner"]
  ),
  // the head of the hallway, by the D notch door: Parikrama · Atlas · Theatre · Library · Haat
  totem(
    "sign-parikrama",
    D_TOTEM[0],
    D_TOTEM[1],
    D_ARCH,
    NORTH_WING.map((zone) => ({ zone, via: D_DOOR })),
    ["hallway-d", "ring-c", "parikrama-west"]
  ),
  // the entry ways, by the NE notch door: the walk, then the same rooms nearest first from this side
  totem(
    "sign-entry",
    NE_TOTEM[0],
    NE_TOTEM[1],
    polar(KEY.ambMidR, 70),
    ["parikrama-east", ...NORTH_WING.slice(1).reverse()].map((zone) => ({ zone, via: NE_DOOR })),
    ["entry-e", "annex", "parikrama-east"]
  )
];
var INK = { oxblood: "#7a2e24", terracotta: "#b4553f", ochre: "#b97a3c", black: "#2b2622" };
function medallion(id, surface2, at5, y, motif, ink, zone) {
  const p = surfacePoint(surface2, at5, y, 6e-3);
  const [nx, , nz] = p.normal;
  return { id, motif, ink, position: p.position, facing: compassTo(0, 0, nx, nz), zone };
}
var TRAIL = [
  medallion("m1", "g-west", 1.2, 0.9, "rosette", INK.terracotta, "annex"),
  medallion("m2", "f-outer-3", 0.35, 1.25, "teardrop", INK.oxblood, "entry-e"),
  medallion("m3", "a-outer-2", 0.3, 0.75, "diamond", INK.ochre, "ring-a"),
  medallion("m4", "b-outer-4", 2.2, 0.75, "leaf-trail", INK.terracotta, "ring-b"),
  medallion("m5", "c-south-2", 2.25, 0.65, "star-lattice", INK.black, "ring-c"),
  medallion("m6", "d-hallway-4", 0.25, 0.7, "rosette", INK.oxblood, "hallway-d"),
  medallion("m7", "h-inner-3", 1.25, 1, "diamond", INK.black, "entry-e"),
  medallion("m8", "f-inner-main", 0.25, 0.8, "teardrop", INK.ochre, "inner")
];

// src/museum/config/spectacleObjects/place.ts
var facingOut = (aDeg) => Math.atan2(Math.cos(aDeg * DEG), Math.sin(aDeg * DEG)) / DEG;
var facingIn = (aDeg) => facingOut(aDeg) + 180;
var facingAlong = (aDeg, sense) => facingOut(aDeg) - 90 * sense;
var at2 = (r, aDeg, y = 0) => {
  const [x, z] = polar(r, aDeg);
  return [x, y, z];
};

// src/museum/config/spectacleObjects/rooms.ts
var facingIncreasing = (aDeg) => facingAlong(aDeg, 1);
var facingDecreasing = (aDeg) => facingAlong(aDeg, -1);
var facingPoint = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]) / DEG;
var OUTER_STAND = SAT_WALL.outerFace - 0.22;
function row(arcR, width, depth) {
  const sag = width * width / (8 * arcR);
  return { r: arcR - sag / 2, footprint: [width, depth + sag] };
}
var ATLAS = satellite("atlas");
var LIB = satellite("library");
var SHOP = satellite("shop");
var AX = THEATRE.axisDeg;
var MID = (SAT_WALL.innerFace + SAT_WALL.outerFace) / 2;
var SEAT_W = 0.6;
var ROWS = THEATRE.rows.map((r) => ({ ...row(r.r, r.seats * SEAT_W, 0.62), arcR: r.r, seats: r.seats }));
var PROGRAMME = polar(SAT_WALL.innerFace + 2, satellite("theatre").doorDeg + 4);
var MAP = { width: 7, height: 4.45, bottom: 0.75 };
var PARTNERS = { width: 1.8, height: 3 };
var MAP_DEG = ATLAS.doorDeg - 0.4;
var PARTNERS_DEG = MAP_DEG + (MAP.width / 2 + 0.6 + PARTNERS.width / 2) / OUTER_STAND / DEG;
var CONSTELLATION = { arcR: SAT_WALL.outerFace - 1.5 };
var RR_HALF_DEG = Math.asin((RED_ROOM.r + RED_ROOM.t) / Math.hypot(RED_ROOM.cx, RED_ROOM.cz)) / DEG;
var WING_W = (LIB.fromDeg + RED_ROOM.aDeg - RR_HALF_DEG) / 2;
var WING_E = (LIB.toDeg + RED_ROOM.aDeg + RR_HALF_DEG) / 2;
var ROOM_OBJECTS = [
  // ══ The Clay Atlas (F23) ══════════════════════════════════════════════════════════
  {
    id: "atlas-map",
    title: "A Map of Making — India",
    kind: "map-wall",
    // HB's panel at 7.0 m wide (its own aspect: the outline, projection and face are unchanged); a
    // hair west of the door's axis so the partners band fits beside it, clear of the end wall
    position: at2(OUTER_STAND, MAP_DEG),
    rotationDeg: facingIn(MAP_DEG),
    footprint: [MAP.width + 0.3, 0.3],
    height: MAP.bottom + MAP.height + 0.2,
    props: { width: MAP.width, height: MAP.height, bottom: MAP.bottom, title: "A Map of Making", finish: "clay", kicker: "CLAY ATLAS  ·  MAP WALL", pins: "" },
    interactive: true,
    // the places are pinned (props.pins "lon,lat;…") once the workshop confirms them
    placeholder: true,
    description: "The map of India, with the places where the traditions in this pavilion are made. The places are marked once the workshop confirms them.",
    zone: "atlas",
    alt: "A large relief map of India in a terracotta surround, lit evenly from above.",
    i18n: {
      hi: { title: "निर्माण का मानचित्र — भारत", description: "भारत का मानचित्र, उन जगहों के साथ जहाँ इस मंडप की परंपराएँ बनती हैं। कार्यशाला की पुष्टि के बाद जगहें चिह्नित की जाएँगी।", alt: "टेराकोटा चौखटे में भारत का एक बड़ा उभरा मानचित्र, ऊपर से समान रोशनी में।" },
      bn: { title: "নির্মাণের মানচিত্র — ভারত", description: "ভারতের মানচিত্র, যেখানে এই প্যাভিলিয়নের ঐতিহ্যগুলি তৈরি হয় সেই জায়গাগুলি সহ। কর্মশালা নিশ্চিত করলে জায়গাগুলি চিহ্নিত হবে।", alt: "পোড়ামাটির কাঠামোয় ভারতের একটি বড় উঁচু মানচিত্র, ওপর থেকে সমান আলোয়।" }
    }
  },
  {
    id: "atlas-partners",
    title: "Partners",
    kind: "credits-panel",
    position: at2(OUTER_STAND, PARTNERS_DEG),
    rotationDeg: facingIn(PARTNERS_DEG),
    footprint: [PARTNERS.width, 0.3],
    height: PARTNERS.height,
    props: { layout: "partners" },
    zone: "atlas",
    alt: "A pale panel beside the map with the two partner logos: DC Handicrafts, presenting the exhibition, and IIT Kharagpur, in collaboration.",
    i18n: {
      hi: { title: "सहयोगी", alt: "मानचित्र के पास एक हल्के रंग का पटल, जिस पर दोनों सहयोगियों के लोगो हैं: प्रदर्शनी प्रस्तुत करने वाला डीसी हस्तशिल्प, और सहयोग में आईआईटी खड़गपुर।" },
      bn: { title: "সহযোগী", alt: "মানচিত্রের পাশে একটি হালকা প্যানেল, তাতে দুই সহযোগীর লোগো: প্রদর্শনীর উপস্থাপক ডিসি হস্তশিল্প, আর সহযোগিতায় আইআইটি খড়্গপুর।" }
    }
  },
  {
    id: "atlas-compass",
    title: "Compass of the Eight Directions",
    kind: "compass-mandala",
    position: at2(SAT_WALL.innerFace + 3.5, ATLAS.doorDeg),
    rotationDeg: 0,
    props: { r: 2, ink: "#7a2a22" },
    zone: "atlas",
    alt: "A round compass inlaid in the floor, with eight pointed rays and a brass needle turned to the north."
  },
  {
    // the Atlas's signature: 21 vessels in a rising arc over the map and the partners, an ember
    // running along them; overhead only (no footprint, no click), clear of both panels
    id: "atlas-constellation",
    title: "Twenty-One Vessels",
    kind: "vessel-constellation",
    position: at2(CONSTELLATION.arcR, ATLAS.doorDeg),
    rotationDeg: facingIn(ATLAS.doorDeg),
    height: ATLAS.height,
    props: { arcR: CONSTELLATION.arcR, fromDeg: ATLAS.fromDeg + 2.5, toDeg: ATLAS.toDeg - 2.5, ceiling: ATLAS.height, period: 28, ember: "#ff7a32" },
    zone: "atlas",
    alt: "Twenty-one clay vessels of different forms and clays hung on fine cords in a long arc over the map, a warm glow passing slowly from one to the next.",
    i18n: {
      hi: { title: "इक्कीस पात्र", alt: "अलग-अलग आकार और मिट्टी के इक्कीस पात्र, महीन डोरियों पर मानचित्र के ऊपर एक लंबे चाप में टँगे, एक गर्म चमक धीरे-धीरे एक से दूसरे तक जाती हुई।" },
      bn: { title: "একুশটি পাত্র", alt: "নানা গড়ন আর মাটির একুশটি পাত্র, সরু দড়িতে মানচিত্রের ওপর একটি লম্বা বাঁকে ঝোলানো, একটি উষ্ণ আভা ধীরে ধীরে একটি থেকে পরেরটিতে যায়।" }
    }
  },
  // ══ The Agni Theatre (F24) ════════════════════════════════════════════════════════
  {
    id: "theatre-house",
    title: "The Agni Theatre",
    kind: "theatre-house",
    position: at2(SAT_WALL.outerFace - 0.12, AX),
    rotationDeg: facingIn(AX),
    footprint: [2 * SAT_WALL.outerFace * Math.sin((THEATRE.screenTo - THEATRE.screenFrom) / 2 * DEG) + 0.2, 0.16],
    height: 4.6,
    props: { dimTo: 0.38, fadeSec: 2, firingSec: 20, kilnFilm: true, chapterSec: 24 },
    interactive: true,
    description: "A long room under a brick vault, with a screen that follows the curve of the wall. Between films the joints of the vault glow as a kiln does when it is fired. Until the pavilion’s films are ready, the screen shows a short abstract piece in five parts: earth, water, hand, fire and ash.",
    zone: "theatre",
    alt: "A red hall under a brick barrel vault, three curved rows of seats lit by amber aisle lights, facing a wide curved screen whose light washes the vault.",
    i18n: {
      hi: { title: "अग्नि रंगमंच", description: "ईंटों की मेहराबदार छत के नीचे एक लंबा कक्ष, जिसका परदा दीवार के घुमाव के साथ मुड़ता है। फ़िल्मों के बीच छत के जोड़ वैसे ही दहकते हैं जैसे आँवा पकाते समय। मंडप की फ़िल्में तैयार होने तक परदे पर पाँच भागों की एक छोटी अमूर्त रचना चलती है: मिट्टी, पानी, हाथ, आग और राख।", alt: "ईंटों की मेहराबदार छत के नीचे एक लाल कक्ष, जिसमें सीटों की तीन घुमावदार पंक्तियाँ एम्बर रंग की गलियारा-बत्तियों से रोशन हैं और एक चौड़े घुमावदार परदे की ओर हैं, जिसकी रोशनी छत पर फैलती है।" },
      bn: { title: "অগ্নি প্রেক্ষাগৃহ", description: "ইটের খিলান-ছাদের নিচে একটি লম্বা ঘর, যার পর্দা দেয়ালের বাঁক ধরে বেঁকে আছে। ছবির ফাঁকে ছাদের জোড়গুলি ভাটি পোড়ানোর মতো জ্বলে ওঠে। প্যাভিলিয়নের ছবি তৈরি না হওয়া পর্যন্ত পর্দায় পাঁচ পর্বের একটি ছোট বিমূর্ত রচনা চলে: মাটি, জল, হাত, আগুন আর ছাই।", alt: "ইটের খিলান-ছাদের নিচে একটি লাল ঘর, যেখানে তিনটি বাঁকা সারির আসন অ্যাম্বার রঙের পথবাতিতে আলোকিত, একটি চওড়া বাঁকা পর্দার দিকে মুখ করে, যার আলো খিলানে ছড়িয়ে পড়ে।" }
    }
  },
  ...ROWS.map((r, i) => ({
    id: ["theatre-row-back", "theatre-row-mid", "theatre-row-front"][i] ?? `theatre-row-${i + 1}`,
    title: "Theatre seats",
    kind: "theatre-seating",
    position: at2(r.r, AX),
    rotationDeg: facingOut(AX),
    footprint: r.footprint,
    height: 1,
    props: { seats: r.seats, arcR: r.arcR },
    zone: "theatre",
    alt: `A curved row of ${r.seats} low seats in clay-red cloth on a rammed-earth step.`
  })),
  {
    id: "theatre-programme",
    title: "Programme",
    kind: "programme-board",
    position: [PROGRAMME[0], 0, PROGRAMME[1]],
    rotationDeg: facingPoint(PROGRAMME, polar(MID, satellite("theatre").doorDeg)),
    footprint: [0.62, 0.42],
    height: 1.75,
    props: { title: "Agni Theatre", films: "" },
    zone: "theatre",
    alt: "A slate board on a timber easel listing what is showing in the theatre."
  },
  // ══ The Kothi Library (F25) ═══════════════════════════════════════════════════════
  ...[WING_W, WING_E].map((a, i) => ({
    // a clay-tablet archive, never the hand block museum's walnut bookcase: thin floating blades of
    // clay along the outer wall, holding fired test discs, lidded jars and a few bound ledgers
    id: `library-shelves-${i + 1}`,
    title: "Clay archive",
    kind: "curved-shelf",
    position: at2(SAT_WALL.outerFace - 0.2, a),
    rotationDeg: facingIn(a),
    footprint: [2.1, 0.36],
    height: 0.14 + 5 * 0.44,
    props: {
      curveR: SAT_WALL.outerFace - 0.2,
      spanDeg: +(2.1 / (SAT_WALL.outerFace - 0.2) / DEG).toFixed(2),
      tiers: 5,
      tierGap: 0.44,
      depth: 0.34,
      finish: "clay",
      items: i ? "tawa|14|mixed\nph-book-encyclopedia-set-01|3\nlidded|5|buff\nkulhad|8|grey" : "tawa|12|buff\nlidded|6|mixed\nph-book-encyclopedia-set-01|3\nbowl|6|grey",
      lit: true
    },
    zone: "library",
    alt: "Thin curved blades of clay along the outer wall, lit from beneath, holding fired clay test discs, lidded jars and a few bound ledgers."
  })),
  {
    id: "library-soils",
    title: "Soil archive",
    kind: "soil-archive",
    // against the east wing's end wall, facing back along the wing
    position: at2(MID, LIB.toDeg - (0.17 + SAT_WALL.t / 2 + 0.03) / MID / DEG),
    rotationDeg: facingDecreasing(LIB.toDeg),
    footprint: [1.86, 0.34],
    height: 2.35,
    props: { cols: 12, rows: 5 },
    interactive: true,
    placeholder: true,
    description: "Glass jars for soil and clay samples, lit from behind. The samples and their places are added as the workshop collects them.",
    zone: "library",
    alt: "A wall of small glass jars in a timber rack, glowing from behind in a gradient of earth colours."
  },
  {
    id: "library-table",
    title: "Reading table",
    kind: "reading-table",
    // in the east wing, between its inner wall and the shelves
    position: at2(SAT_WALL.innerFace + 2.3, WING_E),
    rotationDeg: facingIn(WING_E),
    footprint: [1.8, 1.8],
    height: 0.76,
    props: { round: true, r: 0.7, chairs: 4 },
    zone: "library",
    alt: "A round timber reading table with four chairs under a small round roof light."
  },
  {
    id: "library-archive",
    title: "Archive cabinet",
    kind: "archive-cabinet",
    // against the west wing's end wall, facing along the wing
    position: at2(MID, LIB.fromDeg + (0.19 + SAT_WALL.t / 2 + 0.03) / MID / DEG),
    rotationDeg: facingIncreasing(LIB.fromDeg),
    footprint: [1.6, 0.38],
    height: 1.32,
    props: { cols: 4, rows: 3, drawers: "" },
    interactive: true,
    placeholder: true,
    description: "A cabinet of shallow drawers for sherds and samples. Each drawer is lit from inside when it is opened. Its contents are added as the workshop catalogues them.",
    zone: "library",
    alt: "A low clay-plastered cabinet of twelve shallow drawers with brass pulls; one drawer stands open, lit from inside.",
    i18n: {
      hi: { title: "संग्रह की अलमारी", description: "ठीकरों और नमूनों के लिए उथली दराज़ों की अलमारी। खोलने पर हर दराज़ भीतर से रोशन होती है। इसकी सामग्री कार्यशाला की सूची बनने के साथ जोड़ी जाएगी।" },
      bn: { title: "সংগ্রহের আলমারি", description: "খোলামকুচি আর নমুনার জন্য অগভীর দেরাজের আলমারি। খুললে প্রতিটি দেরাজ ভেতর থেকে আলোকিত হয়। কর্মশালা তালিকা করলে ভেতরের জিনিস যোগ হবে।" }
    }
  },
  ...[MID - 1.2, MID + 1.2].map((r, i) => ({
    id: `library-listen-${i + 1}`,
    title: "Listening seat",
    kind: "listening-post",
    position: at2(r, WING_W + 1),
    rotationDeg: facingDecreasing(WING_W + 1),
    footprint: [0.66, 0.66],
    height: 1.45,
    props: { clip: "", speaker: "", durationSec: 0 },
    interactive: true,
    placeholder: true,
    description: "A seat with a clay horn for listening. Recordings are added when they have been made.",
    zone: "library",
    alt: "A low clay seat with a cushion and a flared terracotta horn on a stem beside it."
  })),
  {
    id: "library-resources",
    title: "Resources",
    kind: "resource-board",
    position: at2(SAT_WALL.innerFace + 0.03, WING_W + 2.5),
    rotationDeg: facingOut(WING_W + 2.5),
    footprint: [0.97, 0.05],
    height: 2.2,
    props: { width: 0.9 },
    interactive: true,
    description: "Further reading and tools for visitors, teachers and researchers.",
    links: [{ label: "Accessible text guide", href: "/guide", note: "Every room and item as plain text — printable, screen-reader friendly" }],
    zone: "library",
    alt: "A framed wall board titled Resources, listing the accessible text guide."
  },
  // ══ The Haat (F26) ════════════════════════════════════════════════════════════════
  // the Haat's shelves are curved runs along its outer wall (config/grandObjects/installations.ts)
  {
    id: "haat-table",
    title: "The kiln-load table",
    kind: "shop-table",
    // in the middle of the room, ahead of the door
    position: at2(MID, SHOP.doorDeg),
    rotationDeg: facingIn(SHOP.doorDeg),
    footprint: [1.8, 1.8],
    height: 1.05,
    props: { seed: 11, dressing: "clay", tiers: 3 },
    interactive: true,
    placeholder: true,
    description: "A round stepped table, stacked like a kiln before firing, with pieces made by potters of these traditions.",
    zone: "shop",
    alt: "A round three-tiered table in rammed earth, stacked with pots and cups like a kiln before firing."
  },
  {
    id: "haat-counter",
    title: "Counter",
    kind: "shop-counter",
    position: at2(SAT_WALL.innerFace + 1.2, SHOP.fromDeg + 2.6),
    rotationDeg: facingIncreasing(SHOP.fromDeg + 2.6),
    footprint: [1.5, 0.55],
    height: 1,
    props: { dressing: "clay" },
    zone: "shop",
    alt: "A clay-plastered counter on a brick base, with a brass bell and a stack of paper wrappings."
  },
  {
    id: "haat-lanterns",
    title: "Lanterns",
    kind: "lantern-canopy",
    position: at2(MID, SHOP.doorDeg),
    rotationDeg: 0,
    props: { count: 30, rows: 3, y: 4.6, color: "#ffb066" },
    zone: "shop",
    alt: "Pierced terracotta lanterns hanging at different heights under the lattice roof."
  },
  // ══ The Parikrama walk (F21): settings of the walk's alpana and chimes ════════════
  {
    id: "parikrama-alpana",
    title: "Living alpana",
    kind: "living-alpana",
    position: at2(serpentineR(-100), -100),
    rotationDeg: 0,
    props: { pattern: "kolam-a", color: "#efe6d6", width: 1.4 },
    zone: "parikrama-west"
  },
  {
    id: "parikrama-chimes",
    title: "Clay chimes",
    kind: "clay-chimes",
    position: at2(serpentineR(-133), -133),
    rotationDeg: 0,
    props: { count: 5 },
    zone: "parikrama-west"
  }
];

// src/museum/config/diyas.ts
var WAVE = {
  pool: [0, 0.05],
  curb: [0.04, 0.16],
  podiums: [0.16, 0.28],
  hallway: [0.28, 0.38],
  parikrama: [0.38, 0.54],
  well: [0.54, 0.6],
  annex: [0.6, 0.68],
  path: [0.68, 0.76],
  forecourt: [0.76, 0.84],
  edge: [0.84, 1]
};
var OC2 = MUSEUM.oculus;
var WATER_RING = { r0: 0, r1: OC2.rings[1] - 0.05, y: OC2.poolLevel };
var PATH = { z0: KEY.annexOuterZ + 0.45, z1: MUSEUM.forecourt.endZ - 1 };
function along(r, fromDeg, toDeg, pitch) {
  const len = Math.abs(toDeg - fromDeg) * Math.PI * r / 180;
  const n2 = Math.max(1, Math.floor(len / pitch));
  return Array.from({ length: n2 }, (_, i) => fromDeg + (toDeg - fromDeg) * (i + 0.5) / n2);
}
var arcAngles = along;
function push(out, set, pts) {
  const [s0, s1] = WAVE[set];
  pts.forEach((p, i) => out.push({ x: p.x, y: p.y, z: p.z, set, seq: s0 + (s1 - s0) * i / Math.max(1, pts.length - 1), scale: p.scale ?? 1 }));
}
var ring = (r, fromDeg, toDeg, pitch, y = 0) => along(r, fromDeg, toDeg, pitch).map((a) => {
  const [x, z] = polar(r, a);
  return { x, y, z, a };
});
function walkGaps() {
  const gaps = SATELLITES.map((s2) => [s2.doorDeg - SAT_DOOR_HALF_DEG - 1.5, s2.doorDeg + SAT_DOOR_HALF_DEG + 1.5]);
  for (const [a, b2] of JALI_SLOTS) gaps.push([a - 0.5, b2 + 0.5]);
  return gaps;
}
function buildDiyas() {
  const out = [];
  const pool0 = OC2.rings[2] + 0.4;
  const poolSpan = WATER_RING.r1 - pool0;
  push(
    out,
    "pool",
    [...ring(pool0 + poolSpan * 0.3, -90, 270, 0.9, WATER_RING.y), ...ring(pool0 + poolSpan * 0.75, -90, 270, 0.9, WATER_RING.y)].sort((a, b2) => a.a - b2.a).map((p) => ({ ...p, scale: 0.85 }))
  );
  const curbR = OC2.rings[0] - OC2.curbThickness / 2;
  push(out, "curb", ring(curbR, -90, 270, 0.6, OC2.curbHeight));
  const podR = MUSEUM.podium.size / 2 + 0.2;
  push(
    out,
    "podiums",
    PODIUM_SLOTS.flatMap((p) => Array.from({ length: 8 }, (_, k) => ({ x: p.x + podR * Math.cos(k * Math.PI / 4 + p.rotationY), y: 0, z: p.z + podR * Math.sin(k * Math.PI / 4 + p.rotationY) })))
  );
  const hw = MUSEUM.hallwayWall;
  const hallOuter = ring(MUSEUM.drum.r - 0.22, hw.fromDeg + 2, MUSEUM.drum.dNotchDeg - 3, 0.6);
  const hallInner = ring(hw.r + hw.thickness / 2 + 0.2, hw.fromDeg + 2, hw.toDeg - 1, 0.6);
  push(out, "hallway", [...hallOuter, ...hallInner].sort((a, b2) => a.a - b2.a));
  const gaps = walkGaps();
  const clear = (a) => !gaps.some(([g0, g1]) => a >= g0 && a <= g1);
  const edge = SERPENTINE.walkW / 2 - 0.2;
  const step = 0.8 / ((PARIKRAMA.r0 + PARIKRAMA.r1) / 2 * (Math.PI / 180));
  const along2 = (k) => serpentineOffset(k, PARIKRAMA.fromDeg + 3, PARIKRAMA.toDeg - 3, step).map(([x, z]) => ({ x, y: 0, z, a: Math.atan2(z, x) * 180 / Math.PI }));
  const pIn = along2(-edge);
  const pOut = along2(edge).filter((p) => clear(p.a));
  push(out, "parikrama", [...pIn, ...pOut].sort((a, b2) => a.a - b2.a));
  const wellR = SPHERE_WELL.rimR + 0.45;
  push(
    out,
    "well",
    arcAngles(wellR, 20, 380, 0.45).map((a) => {
      const [x, z] = polar(wellR, a, SPHERE_WELL.cx, SPHERE_WELL.cz);
      return { x, y: 0, z };
    })
  );
  const az0 = KEY.annexMouthZ + 0.6;
  const az1 = MUSEUM.annex.endZ - 0.5;
  const an2 = Math.floor((az1 - az0) / 0.5);
  const annex = [];
  for (let i = 0; i <= an2; i++) {
    const z = az0 + (az1 - az0) * i / an2;
    for (const s2 of [-1, 1]) annex.push({ x: s2 * (KEY.annexHalf - 0.25), y: 0, z });
  }
  push(out, "annex", annex);
  const path = [];
  for (let z = PATH.z0; z <= PATH.z1 + 1e-6; z += 0.9) for (const s2 of [-1, 1]) path.push({ x: s2 * 1.1, y: 0, z });
  push(out, "path", path);
  const fcX = MUSEUM.forecourt.halfWidth - 0.5;
  const forecourt = [];
  for (let z = KEY.annexOuterZ + 1.2; z <= MUSEUM.forecourt.endZ - 0.6 + 1e-6; z += 0.9) for (const s2 of [-1, 1]) forecourt.push({ x: s2 * fcX, y: 0, z });
  push(out, "forecourt", forecourt);
  const R2 = MUSEUM.landscape.r;
  const fc = MUSEUM.forecourt.halfWidth;
  const rim = [...ring(R2 - 0.25, MUSEUM.drum.neNotchDeg, MUSEUM.drum.dNotchDeg, 0.7), ...ring(R2 - 0.6, MUSEUM.drum.neNotchDeg, MUSEUM.drum.dNotchDeg, 0.7)].filter((p) => Math.abs(p.x) > fc + 0.3).sort((a, b2) => Math.abs(a.a - 90) - Math.abs(b2.a - 90));
  push(out, "edge", rim);
  return out;
}
var DIYAS = buildDiyas();

// src/museum/config/spectacleObjects/court.ts
var RILL = { z0: MUSEUM.forecourt.endZ - 1, z1: KEY.annexOuterZ + 0.1 };
var COURT_OBJECTS = [
  {
    id: "court-mandala",
    title: "The Sun Mandala",
    kind: "court-mandala",
    position: [0, 0, 0],
    // GRAND §0.4: the dome replaces the crown and the coloured floor; the sundial's brass hour lines stay
    props: { pattern: "chakra", petals: 16, gold: true, spinSec: 600, floor: false, sundial: true },
    zone: "inner",
    alt: "The court floor round the pool. Wherever the sun through the oculus can reach it, thin brass lines mark the hours."
  },
  {
    id: "court-lotus",
    title: "The Lotus",
    kind: "lotus",
    // floating on the still water at the pool's centre (p07l: no island shows)
    position: [0, MUSEUM.oculus.poolLevel, 0],
    // no footprint: the curb's collider keeps visitors out of the pool
    height: 1.4,
    props: { r: 1.6, petals: 8, layers: 2, color: "#b3261e", bloom: "sun" },
    zone: "inner",
    interactive: true,
    description: "A lotus of glazed red clay, three metres across, floating on the still pool under the open oculus. Its petals open with the morning sun and close again at dusk.",
    alt: "A great red clay lotus with glossy petals floats on a dark, still pool that holds the circle of sky in the dome.",
    i18n: {
      hi: {
        title: "कमल",
        description: "चमकदार लाल मिट्टी का तीन मीटर चौड़ा कमल, खुले गवाक्ष के नीचे ठहरे ताल पर तैरता हुआ। सुबह की धूप के साथ इसकी पंखुड़ियाँ खुलती हैं और साँझ को फिर बंद हो जाती हैं।",
        alt: "गुंबद के आकाश-घेरे को थामे अँधेरे, ठहरे ताल पर तैरता चमकदार पंखुड़ियों वाला लाल मिट्टी का बड़ा कमल।"
      },
      bn: {
        title: "পদ্ম",
        description: "চকচকে লাল মাটির তিন মিটার চওড়া একটি পদ্ম, খোলা গবাক্ষের নিচে স্থির জলে ভাসছে। সকালের রোদে এর পাপড়ি খোলে, সন্ধ্যায় আবার বন্ধ হয়।",
        alt: "গম্বুজের আকাশ-বৃত্ত ধরে রাখা অন্ধকার স্থির জলে ভাসমান চকচকে পাপড়ির বিশাল লাল মাটির পদ্ম।"
      }
    }
  },
  {
    id: "water-ring",
    title: "The Still Water",
    kind: "water-ring",
    position: [0, 0, 0],
    props: { r0: WATER_RING.r0, r1: WATER_RING.r1, level: WATER_RING.y, tapRipples: true, tint: "#0e0b0c" },
    zone: "inner",
    alt: "A ring of dark, still water inside the plinth reflects the sky through the opening in the roof."
  },
  // the Great Wheel (F13) and the Kulhad Helix (F14) are retired (GRAND §0.4): their kinds stay, unplaced
  // the Mandala of Clay Tools is unplaced (art round 3): the court holds pool, lotus, dome and
  // light only (GRAND §3 #29); its kind stays
  {
    id: "strata-wall",
    title: "Earth Section",
    kind: "strata-wall",
    position: [0, 0, 0],
    props: { surfaces: "h-inner-1,h-inner-2,h-inner-3,h-inner-4", layers: "", sweepSec: 40 },
    zone: SURFACES["h-inner-2"].zone,
    placeholder: true,
    alt: "The back of the curved description wall shows layers of earth in section: dark topsoil with roots, grey silt, lenses of clay, red laterite and white kaolin."
  },
  {
    id: "water-rill",
    title: "Threshold of Earth",
    kind: "water-rill",
    position: [0, 0, (RILL.z0 + RILL.z1) / 2],
    props: { length: RILL.z0 - RILL.z1, width: 1.2 },
    zone: "entrance-court",
    alt: "A long channel of still water lined with terracotta tiles runs on the path towards the entrance door and reflects the door, the drum and the dome."
  },
  {
    id: "duplex-frieze",
    title: "Procession Frieze",
    kind: "duplex-frieze",
    position: [0, 0, 0],
    props: { scenes: "", seed: 1, cove: true },
    zone: "inner",
    alt: "A band of terracotta relief runs round the inside of the drum at the height of the duplex line, showing people digging, carrying, kneading, throwing, beating, drying and firing clay and carrying pots to market."
  }
];
var RILL_DOOR_GAP = RILL.z1 - KEY.annexOuterZ;
var POTTER_LOOP = {
  centre: [0 / 45, 6 / 45],
  open: [6 / 45, 11 / 45],
  pulls: [11 / 45, 23 / 45],
  belly: [23 / 45, 29 / 45],
  collar: [29 / 45, 34 / 45],
  wire: [34 / 45, 36 / 45],
  rise: [36 / 45, 41.5 / 45],
  rest: [41.5 / 45, 1]
};
var APERTURE_Y = (MUSEUM.dome.lightWell.y0 + MUSEUM.dome.collarTop) / 2;

// src/museum/config/spectacleObjects/atmosphere.ts
var COURT_R = (MUSEUM.oculus.rings[0] + MUSEUM.innerMainWall.r) / 2;
var ATMOS_OBJECTS = [
  {
    id: "atmosphere",
    title: "Atmosphere: time, weather and the festival of lamps",
    kind: "atmosphere",
    position: at2(COURT_R, 75),
    zone: "inner",
    props: {
      defaultTime: "live",
      allowScrub: true,
      weather: "menu",
      monsoonSec: 90,
      monsoonChance: 0.15,
      petrichorCaption: false,
      gradeStrength: 1,
      reveal: true,
      festival: "auto",
      festivalFrom: "11-01",
      festivalTo: "11-15"
    }
  },
  {
    id: "oculus-light",
    title: "Oculus light: sun shaft and motes",
    kind: "oculus-light",
    position: at2(COURT_R, 105),
    zone: "inner",
    // the jali gobo is retired with the soffit crown (GRAND §0.4): a clean disc of sun
    props: { shaft: true, shaftStrength: 1, motes: true, gobo: "none" }
  },
  {
    id: "diya-field",
    title: "Diya Night: the festival of lamps",
    kind: "diya-field",
    position: at2(COURT_R, 135),
    zone: "inner",
    props: { sets: "pool,curb,podiums,hallway,parikrama,well,annex,path,forecourt,edge", colorK: 1900, flicker: 0.6, ignite: "spiral", beacon: true, akashDeep: true }
  }
];

// src/museum/config/spectacleObjects/craft.ts
var PIT_R = KEY.lobeOuterR + 5.15;
var PIT_SIZE = 3.2;
var AISLE_R = MUSEUM.fins.r0 + 0.2;
var CRAFT_OBJECTS = [
  // ── F3: pots firing in an open pit on the plinth, the first wow from the spawn ──────
  {
    id: "pit-firing",
    title: "Pit Firing",
    kind: "pit-firing",
    position: at2(PIT_R, 62),
    footprint: [PIT_SIZE, PIT_SIZE],
    height: 0.4,
    props: { pots: 7, smoke: true, sparks: true },
    zone: "entrance-court",
    alt: "A ring of stones round a low mound of ash and straw, with clay pots half buried in it, smouldering.",
    i18n: {
      hi: { title: "खुले गड्ढे में पकाई", alt: "पत्थरों के घेरे में राख और पुआल का एक नीचा ढेर, जिसमें मिट्टी के बर्तन आधे दबे हैं और धीमे-धीमे सुलग रहे हैं।" },
      bn: { title: "খোলা গর্তে পোড়ানো", alt: "পাথরের বেড়ের মাঝে ছাই আর খড়ের একটি নিচু স্তূপ, তাতে মাটির পাত্র আধখানা পোঁতা, ধিকিধিকি জ্বলছে।" }
    }
  },
  // F17, the clay bed, is unplaced (art round 3): Gallery A's floor belongs to the Herd; its kind stays
  // ── F18: Gallery C, one pot's life seen through a kiln's window ────────────────────
  {
    id: "kiln-window",
    title: "The Kiln Window",
    kind: "kiln-window",
    position: at2(AISLE_R, -115),
    // its arched mouth turned to the court, the ember glow behind its grille the first thing seen
    rotationDeg: facingIn(-115),
    footprint: [0.96, 0.66],
    height: 1.15,
    props: { form: "matka", branch: "smoked", autoSec: 30 },
    zone: "ring-c",
    alt: "A small brick kiln with an arched glass window. Inside, a pot changes from wet grey clay to glowing in the fire to fired terracotta; a brass lever moves it through its stages.",
    i18n: {
      hi: { title: "भट्टी की खिड़की", alt: "मेहराबदार काँच की खिड़की वाली ईंटों की एक छोटी भट्टी। भीतर एक बर्तन गीली स्लेटी मिट्टी से आग में दहकने तक और फिर पकी टेराकोटा तक बदलता है; पीतल का हत्था उसे इन चरणों से गुज़ारता है।" },
      bn: { title: "ভাটির জানালা", alt: "খিলান-আকারের কাচের জানালাসহ ইটের একটি ছোট ভাটি। ভেতরে একটি পাত্র ভেজা ধূসর মাটি থেকে আগুনে জ্বলে উঠে পোড়ামাটিতে বদলায়; পিতলের হাতল তাকে এই ধাপগুলি পেরিয়ে নিয়ে যায়।" }
    }
  },
  // ── F19: Gallery C, five clay pot drums to play ────────────────────────────────────
  {
    id: "ghatam-set",
    title: "Play the Ghatam",
    kind: "ghatam-set",
    position: at2(AISLE_R, 205),
    rotationDeg: facingOut(205),
    footprint: [1.6, 0.7],
    height: 0.85,
    props: { count: 5, pitches: "1,1.12,1.26,1.5,1.68", keys: true },
    zone: "ring-c",
    alt: "Five round clay pot drums on cloth rings on a low wooden table. Tapping one plays a deep or a bright note; keys 1 to 5 play them when standing close.",
    i18n: {
      hi: { title: "घटम बजाइए", alt: "नीची लकड़ी की मेज़ पर कपड़े के छल्लों पर रखे मिट्टी के पाँच गोल घड़े-वाद्य। थपकी देने पर गहरा या खनकता स्वर निकलता है; पास खड़े होकर 1 से 5 तक की कुंजियाँ भी उन्हें बजाती हैं।" },
      bn: { title: "ঘটম বাজান", alt: "নিচু কাঠের টেবিলে কাপড়ের বিড়ের ওপর মাটির পাঁচটি গোল ঘট-বাদ্য। টোকা দিলে গভীর বা ঝংকৃত সুর ওঠে; কাছে দাঁড়িয়ে ১ থেকে ৫ কী-ও সেগুলি বাজায়।" }
    }
  },
  // ── F22: the votive horses along the Parikrama (drawn by the craft mount) ─────────
  {
    id: "horse-procession",
    title: "Procession of Clay Horses",
    kind: "horse-procession",
    position: [0, 0, 0],
    props: { fromDeg: -128, toDeg: 26, count: 21, scaleFrom: 0.45, scaleTo: 1.2, glowRadius: 2.2, bells: true },
    zone: "parikrama-east",
    placeholder: true,
    alt: "Terracotta horses on a low plinth along the walk, growing from palm-sized to taller than a child. Each glows warmly as a visitor passes.",
    i18n: {
      hi: { title: "मिट्टी के घोड़ों की शोभायात्रा", alt: "पथ के साथ एक नीचे चबूतरे पर टेराकोटा के घोड़े, हथेली भर से बढ़ते-बढ़ते बच्चे से ऊँचे तक। आगंतुक के गुज़रते ही हर घोड़ा गरमाहट से दमक उठता है।" },
      bn: { title: "মাটির ঘোড়ার শোভাযাত্রা", alt: "পথ বরাবর নিচু বেদিতে পোড়ামাটির ঘোড়া, হাতের তালুর মাপ থেকে বাড়তে বাড়তে শিশুর চেয়েও উঁচু। দর্শক পেরোলেই প্রতিটি ঘোড়া উষ্ণ আলোয় জ্বলে ওঠে।" }
    }
  }
];

// src/museum/config/spectacleObjects/experience.ts
var POST = [0.32, 0.32];
var POST_H = 1.08;
function post(stamp, motif, title2, zone, position, rotationDeg, requires = "") {
  return {
    id: `stamp-${stamp}`,
    title: title2[0],
    i18n: { hi: { title: title2[1] }, bn: { title: title2[2] } },
    kind: "stamp-post",
    position,
    rotationDeg,
    footprint: POST,
    height: POST_H,
    zone,
    props: { stamp, motif, requires },
    alt: "A terracotta post with a clay stamp on its top, for the Clay Passport."
  };
}
var podiumRowR = MUSEUM.podium.ringR;
var POD = MUSEUM.podium.anglesDeg;
var [GATE_AB, GATE_BC] = MUSEUM.fins.atDeg;
var INSIDE = SAT_WALL.innerFace + 0.35;
var F_IN2 = MUSEUM.innerMainWall.r - MUSEUM.innerMainWall.thickness / 2;
var COURT_R2 = (MUSEUM.oculus.rings[0] + F_IN2) / 2;
var LIB2 = satellite("library");
var WING_W2 = (LIB2.fromDeg + RED_ROOM.aDeg - Math.asin((RED_ROOM.r + RED_ROOM.t) / Math.hypot(RED_ROOM.cx, RED_ROOM.cz)) / DEG) / 2;
var STAMP_POSTS = [
  post("arrival", "door", ["Passport stamp: Arrival", "पासपोर्ट मुहर: आगमन", "পাসপোর্টের ছাপ: আগমন"], "entrance-court", [KEY.doorHalf + 0.6, 0, KEY.annexOuterZ + 0.45], 0),
  post("a", "horse", ["Passport stamp: Gallery A", "पासपोर्ट मुहर: दीर्घा A", "পাসপোর্টের ছাপ: গ্যালারি A"], "ring-a", at2(KEY.ringR - 0.6, (POD.a[POD.a.length - 1] + GATE_AB) / 2), facingIn((POD.a[POD.a.length - 1] + GATE_AB) / 2)),
  post("b", "plaque", ["Passport stamp: Gallery B", "पासपोर्ट मुहर: दीर्घा B", "পাসপোর্টের ছাপ: গ্যালারি B"], "ring-b", at2(podiumRowR, (POD.b[POD.b.length - 1] + GATE_BC) / 2), facingIn((POD.b[POD.b.length - 1] + GATE_BC) / 2)),
  post("c", "kettle", ["Passport stamp: Gallery C", "पासपोर्ट मुहर: दीर्घा C", "পাসপোর্টের ছাপ: গ্যালারি C"], "ring-c", at2(podiumRowR, POD.c[POD.c.length - 1] - 16), facingIn(POD.c[POD.c.length - 1] - 16)),
  post("oculus", "rings", ["Passport stamp: Oculus court", "पासपोर्ट मुहर: आँगन", "পাসপোর্টের ছাপ: উঠোন"], "inner", at2(F_IN2 - 0.35, 148), facingIn(148)),
  post("hallway", "arches", ["Passport stamp: Wine Hall", "पासपोर्ट मुहर: वाइन हॉल", "পাসপোর্টের ছাপ: ওয়াইন হল"], "hallway-d", at2(MUSEUM.drum.r - 0.35, 190), facingIn(190)),
  // in the walk, against the courtyard wall where the walk swings in towards the ring
  post("parikrama", "kolam", ["Passport stamp: Parikrama", "पासपोर्ट मुहर: परिक्रमा", "পাসপোর্টের ছাপ: পরিক্রমা"], "parikrama-west", at2(serpentineR(-92.5) + SERP_OFFSET - 0.45, -92.5), facingIn(-92.5)),
  post("atlas", "compass", ["Passport stamp: Clay Atlas", "पासपोर्ट मुहर: मिट्टी का एटलस", "পাসপোর্টের ছাপ: মাটির অ্যাটলাস"], "atlas", at2(INSIDE, -120), facingOut(-120)),
  post("theatre", "flame", ["Passport stamp: Agni Theatre", "पासपोर्ट मुहर: अग्नि रंगमंच", "পাসপোর্টের ছাপ: অগ্নি প্রেক্ষাগৃহ"], "theatre", at2(INSIDE, THEATRE.baffle.aDeg + 2.5), facingOut(THEATRE.baffle.aDeg + 2.5), "dwell:theatre:60"),
  // the Red Room's west wing: against the library's inner wall, facing into the wing
  post("library", "kothi", ["Passport stamp: Kothi Library", "पासपोर्ट मुहर: कोठी पुस्तकालय", "পাসপোর্টের ছাপ: কুঠি গ্রন্থাগার"], "library", at2(INSIDE, WING_W2 - 2.5), facingOut(WING_W2 - 2.5)),
  post("haat", "lantern", ["Passport stamp: The Haat", "पासपोर्ट मुहर: हाट", "পাসপোর্টের ছাপ: হাট"], "shop", at2(INSIDE, satellite("shop").toDeg - 3), facingOut(satellite("shop").toDeg - 3))
];
function stand(r, aDeg, target, c2 = [0, 0]) {
  const [x, z] = polar(r, aDeg, c2[0], c2[1]);
  return { x, z, yawDeg: (Math.atan2(target[0] - x, -(target[1] - z)) / DEG % 360 + 360) % 360 };
}
var ATLAS_DOOR = satellite("atlas").doorDeg;
var PIT = polar(KEY.lobeOuterR + 5.15, 62);
var MAP_MID = polar(SAT_WALL.outerFace, ATLAS_DOOR + 4);
var HERD = polar(KEY.podiumR - 4.6, 5);
var HERD_STAND_R = Math.max(KEY.curbR + 0.9, (KEY.curbR + MUSEUM.oculus.floorRingR) / 2 + 0.3);
var WINE_A = MUSEUM.drum.dNotchDeg - 3;
var RR_STAND_R = Math.hypot(RED_ROOM.cx, RED_ROOM.cz) - RED_ROOM.r + 0.7;
var WELL_GATE = Math.atan2(-SPHERE_WELL.cz, -SPHERE_WELL.cx) / DEG;
var FRAMES = [
  { id: "dome-eye", title: ["Dome Eye", "गुंबद की आँख", "গম্বুজের চোখ"], zone: "inner", ...stand(COURT_R2, 108, [0, 0]), pitchDeg: 54, fov: 70, time: "noon" },
  { id: "lotus-noon", title: ["Lotus at Noon", "दोपहर का कमल", "দুপুরের পদ্ম"], zone: "inner", ...stand(KEY.curbR + 1, 76, [0, 0]), pitchDeg: -14, fov: 52, time: "noon" },
  { id: "herd", title: ["The Herd", "घोड़ों का झुंड", "ঘোড়ার পাল"], zone: "ring-a", ...stand(HERD_STAND_R, -4, HERD), pitchDeg: 3, fov: 50, time: "", dof: true },
  { id: "wine-hall", title: ["Wine Hall", "मदिरा-रंग कक्ष", "ওয়াইন হল"], zone: "hallway-d", ...stand(KEY.ambMidR, WINE_A, polar(KEY.ambMidR, WINE_A - 34)), pitchDeg: 1, fov: 56, time: "" },
  { id: "serpentine", title: ["Serpentine", "सर्पिल दीवारें", "সর্পিল দেয়াল"], zone: "parikrama-west", ...stand(serpentineR(PARIKRAMA.fromDeg + 6), PARIKRAMA.fromDeg + 6, polar(serpentineR(PARIKRAMA.fromDeg + 20), PARIKRAMA.fromDeg + 20)), pitchDeg: 4, fov: 60, time: "golden" },
  { id: "red-room", title: ["Red Room", "लाल कक्ष", "লাল ঘর"], zone: "library", ...stand(RR_STAND_R, RED_ROOM.aDeg, [RED_ROOM.cx, RED_ROOM.cz]), pitchDeg: 12, fov: 66, time: "noon" },
  {
    id: "sphere-well",
    title: ["Sphere Well", "गोले का कुआँ", "গোলকের কূপ"],
    zone: "entrance-court",
    ...stand(SPHERE_WELL.rimR + 1.3, WELL_GATE, [SPHERE_WELL.cx, SPHERE_WELL.cz], [SPHERE_WELL.cx, SPHERE_WELL.cz]),
    pitchDeg: 38,
    fov: 72,
    time: "noon",
    perch: { id: "sphere-well", t: 1 }
  },
  { id: "atlas", title: ["The Atlas", "एटलस", "অ্যাটলাস"], zone: "atlas", ...stand(SAT_WALL.innerFace + 1, ATLAS_DOOR + 4, MAP_MID), pitchDeg: 4, fov: 76, time: "" },
  { id: "diya", title: ["Diya Night", "दीयों की रात", "প্রদীপের রাত"], zone: "inner", ...stand(COURT_R2, 54, [0, 0]), pitchDeg: -4, fov: 62, time: "night", cue: "night:diyas" },
  { id: "pit", title: ["Firelight", "आग की रोशनी", "আগুনের আলো"], zone: "entrance-court", ...stand(KEY.lobeOuterR + 5.15 + 4, 78, PIT), pitchDeg: 2, fov: 55, time: "dusk", dof: true },
  { id: "vault", title: ["Agni Vault", "अग्नि मेहराब", "অগ্নি খিলান"], zone: "theatre", ...stand(SAT_WALL.outerFace - 1.6, THEATRE.screenTo - 2, polar(SAT_WALL.innerFace, THEATRE.screenFrom)), pitchDeg: 16, fov: 68, time: "", cue: "theatre:firing" }
];
var PHOTO_SPOTS = FRAMES.map((f) => ({
  id: `frame-${f.id}`,
  title: f.title[0],
  i18n: { hi: { title: f.title[1] }, bn: { title: f.title[2] } },
  kind: "photo-spot",
  position: [f.x, 0, f.z],
  rotationDeg: 0,
  zone: f.zone,
  props: { yawDeg: f.yawDeg, pitchDeg: f.pitchDeg, fov: f.fov, time: f.time, weather: f.weather ?? "", caption: f.title[0], dof: !!f.dof, ...f.cue ? { cue: f.cue } : {}, ...f.perch ? { perch: f.perch.id, perchT: f.perch.t } : {} },
  alt: "A small brass disc set in the floor, marking a place to take a photograph."
}));
var EXPERIENCE_OBJECTS = [
  {
    id: "spectacle",
    title: "Spectacle settings",
    kind: "spectacle",
    position: [0, 0, 0],
    zone: "entrance-court",
    props: { arrival: "full", turnReveal: true, music: 0.6, ambience: 0.8, layoutEpoch: 2 }
  },
  // The Kiln Stair's door is retired with its tower (GRAND §0.4): the perch doors of the east stair
  // (the roof, the balcony) and of the Sphere Well are the experience package's (grandObjects/experience.ts).
  ...STAMP_POSTS,
  ...PHOTO_SPOTS
];

// src/museum/content/crafts.ts
var REGIONS = {
  north: { en: "North", hi: "उत्तर", bn: "উত্তর" },
  west: { en: "West", hi: "पश्चिम", bn: "পশ্চিম" },
  east: { en: "East", hi: "पूर्व", bn: "পূর্ব" },
  ne: { en: "North-East", hi: "पूर्वोत्तर", bn: "উত্তর-পূর্ব" },
  south: { en: "South", hi: "दक्षिण", bn: "দক্ষিণ" }
};
var rec = (r) => ({ ...r, id: `craft-${r.slug}`, kind: "tradition", placeholder: true, pin: { lat: r.pin[0], lon: r.pin[1], placeholder: true } });
var CRAFTS = [
  rec({
    slug: "bankura",
    ring: "a",
    region: "east",
    state: "West Bengal",
    pin: [22.97, 87.15],
    gi: "registered",
    name: "Bankura terracotta",
    place: "Panchmura, Bankura, West Bengal",
    caption: "In Panchmura, potters throw the legs, neck and body of a horse as separate cylinders on the wheel, then join them while the clay is still leather-hard. The long neck and upright ears are a local signature. Families offer such horses at village shrines; the same form has become a familiar emblem of Indian craft.",
    i18n: {
      hi: {
        name: "बांकुड़ा टेराकोटा",
        place: "पाँचमुड़ा, बांकुड़ा, पश्चिम बंगाल",
        caption: "पाँचमुड़ा में कुम्हार घोड़े की टाँगें, गर्दन और धड़ चाक पर अलग-अलग बेलनों की तरह गढ़ते हैं, और मिट्टी के अधसूखे रहते ही उन्हें जोड़ देते हैं। लंबी गर्दन और खड़े कान यहाँ की पहचान हैं। परिवार ऐसे घोड़े गाँव के थानों पर चढ़ाते हैं; यही रूप आज भारतीय शिल्प का एक जाना-पहचाना प्रतीक भी है।"
      },
      bn: {
        name: "বাঁকুড়ার টেরাকোটা",
        place: "পাঁচমুড়া, বাঁকুড়া, পশ্চিমবঙ্গ",
        caption: "পাঁচমুড়ায় কুমোররা ঘোড়ার পা, গলা আর দেহ চাকে আলাদা আলাদা নল হিসেবে গড়েন, তারপর মাটি আধশুকনো থাকতেই সেগুলি জোড়েন। লম্বা গলা আর খাড়া কান এখানকার নিজস্ব চিহ্ন। পরিবারগুলি এমন ঘোড়া গ্রামের থানে মানত করে দেয়; একই রূপ আজ ভারতীয় কারুশিল্পের এক পরিচিত প্রতীকও।"
      }
    }
  }),
  rec({
    slug: "molela",
    ring: "b",
    region: "west",
    state: "Rajasthan",
    pin: [24.95, 73.83],
    gi: "registered",
    name: "Molela clay plaques",
    place: "Molela, Rajsamand, Rajasthan",
    caption: "Molela potters model gods in relief on a flat slab of river clay, building limbs, horses and canopies by hand. The plaques are fired, then painted. Devotees from Rajasthan and neighbouring states buy them and install them in small village shrines, where a priest’s rite turns a fired panel into an object of worship.",
    i18n: {
      hi: {
        name: "मोलेला की मृण्मूर्ति पट्टिकाएँ",
        place: "मोलेला, राजसमंद, राजस्थान",
        caption: "मोलेला के कुम्हार नदी की मिट्टी की चपटी पटिया पर देवताओं को उभार में गढ़ते हैं — अंग, घोड़े और छत्र, सब हाथ से। पट्टिकाएँ पकाई जाती हैं, फिर रँगी जाती हैं। राजस्थान और पड़ोसी राज्यों के श्रद्धालु इन्हें ख़रीदकर गाँव के छोटे देवरों में स्थापित करते हैं, जहाँ पुजारी का अनुष्ठान पकी पट्टिका को पूजा की वस्तु बना देता है।"
      },
      bn: {
        name: "মোলেলার মাটির ফলক",
        place: "মোলেলা, রাজসমন্দ, রাজস্থান",
        caption: "মোলেলার কুমোররা নদীর মাটির চ্যাপ্টা পাটার ওপর দেবতাদের রিলিফে গড়েন — হাত-পা, ঘোড়া আর চাঁদোয়া, সবই হাতে। ফলকগুলি পোড়ানো হয়, তারপর রং করা হয়। রাজস্থান ও পাশের রাজ্যের ভক্তরা সেগুলি কিনে গ্রামের ছোট থানে বসান, যেখানে পুরোহিতের আচার পোড়া ফলককে পুজোর বস্তু করে তোলে।"
      }
    }
  }),
  rec({
    slug: "longpi",
    ring: "c",
    region: "ne",
    state: "Manipur",
    pin: [24.97, 94.25],
    gi: "unverified",
    name: "Longpi pottery",
    place: "Longpi, Ukhrul, Manipur",
    caption: "Longpi pots are not thrown on a wheel. Tangkhul Naga makers grind a black serpentine rock, knead it with a local clay, and shape the paste by hand on a board. After firing in an open fire, each pot is rubbed with leaves while still hot, which seals the surface and gives the grey-black sheen.",
    i18n: {
      hi: {
        name: "लोंगपी काली मृद्भांड",
        place: "लोंगपी, उखरुल, मणिपुर",
        caption: "लोंगपी के बर्तन चाक पर नहीं बनते। तांगखुल नागा कारीगर एक काला सर्पेन्टाइन पत्थर पीसते हैं, उसे स्थानीय मिट्टी के साथ गूँधते हैं, और उस लेप को एक पटरे पर हाथ से आकार देते हैं। खुली आग में पकाने के बाद हर बर्तन को गरम रहते ही पत्तियों से रगड़ा जाता है, जिससे सतह बंद हो जाती है और उसमें धूसर-काली चमक आती है।"
      },
      bn: {
        name: "লংপি কালো মৃৎপাত্র",
        place: "লংপি, উখরুল, মণিপুর",
        caption: "লংপির পাত্র চাকে গড়া হয় না। তাংখুল নাগা কারিগররা একটি কালো সার্পেন্টাইন পাথর গুঁড়ো করেন, স্থানীয় মাটির সঙ্গে মেখে নেন, আর সেই মণ্ড একটি তক্তার ওপর হাতে আকার দেন। খোলা আগুনে পোড়ানোর পরে গরম থাকতেই প্রতিটি পাত্র পাতা দিয়ে ঘষা হয়, তাতে তল বন্ধ হয় আর ধূসর-কালো আভা আসে।"
      }
    }
  }),
  rec({
    slug: "khurja",
    region: "north",
    state: "Uttar Pradesh",
    pin: [28.25, 77.85],
    gi: "registered",
    name: "Khurja pottery",
    place: "Khurja, Bulandshahr, Uttar Pradesh",
    caption: "Khurja is a town of kilns. Its workshops make glazed pots, plates and planters in quantity, fired twice: once to harden the body and again to melt the glaze. The older Khurja style raised white flowers in slip on a coloured ground, so the pattern stands slightly off the surface.",
    i18n: {
      hi: {
        name: "खुर्जा पॉटरी",
        place: "खुर्जा, बुलंदशहर, उत्तर प्रदेश",
        caption: "खुर्जा भट्ठियों का शहर है। यहाँ की कार्यशालाएँ चमकीले शीशे वाले बर्तन, प्लेटें और गमले बड़ी संख्या में बनाती हैं, जिन्हें दो बार पकाया जाता है: एक बार देह को सख़्त करने के लिए, और फिर शीशे को पिघलाने के लिए। पुरानी खुर्जा शैली में रंगीन ज़मीन पर गाढ़ी मिट्टी से सफ़ेद फूल उभारे जाते थे, जिससे नक़्श सतह से हल्का ऊपर उठा रहता है।"
      },
      bn: {
        name: "খুরজার মৃৎশিল্প",
        place: "খুরজা, বুলন্দশহর, উত্তরপ্রদেশ",
        caption: "খুরজা ভাটির শহর। এখানকার কারখানায় চকচকে প্রলেপের পাত্র, থালা আর টব প্রচুর পরিমাণে তৈরি হয়, দু-বার পোড়ানো হয়: একবার দেহ শক্ত করতে, আরেকবার প্রলেপ গলাতে। পুরোনো খুরজা ধরনে রঙিন জমির ওপর ঘন মাটির গোলা দিয়ে সাদা ফুল তোলা হত, তাই নকশা তল থেকে সামান্য উঁচু হয়ে থাকে।"
      }
    }
  }),
  rec({
    slug: "chinhat",
    region: "north",
    state: "Uttar Pradesh",
    pin: [26.88, 81.05],
    gi: "none",
    name: "Chinhat pottery",
    place: "Chinhat, Lucknow, Uttar Pradesh",
    caption: "On the road out of Lucknow, the potters’ quarter at Chinhat makes glazed cups, plates and vases alongside plain terracotta. Painted blue-and-white and geometric patterns sit under a clear glaze, and a second firing gives a hard, glossy finish.",
    i18n: {
      hi: {
        name: "चिनहट पॉटरी",
        place: "चिनहट, लखनऊ, उत्तर प्रदेश",
        caption: "लखनऊ से बाहर जाती सड़क पर चिनहट का कुम्हार-मोहल्ला सादे टेराकोटा के साथ-साथ शीशे वाले प्याले, प्लेटें और फूलदान बनाता है। नीले-सफ़ेद और ज्यामितीय नक़्श एक पारदर्शी शीशे के नीचे रहते हैं, और दूसरी बार पकाने से सख़्त, चमकदार सतह मिलती है।"
      },
      bn: {
        name: "চিনহাটের মৃৎশিল্প",
        place: "চিনহাট, লখনউ, উত্তরপ্রদেশ",
        caption: "লখনউ থেকে বেরোনোর রাস্তায় চিনহাটের কুমোরপাড়া সাধারণ টেরাকোটার পাশাপাশি চকচকে প্রলেপের কাপ, থালা আর ফুলদানি তৈরি করে। নীল-সাদা আর জ্যামিতিক নকশা স্বচ্ছ প্রলেপের নিচে থাকে, আর দ্বিতীয়বার পোড়ানোয় তল শক্ত ও চকচকে হয়।"
      }
    }
  }),
  rec({
    slug: "nizamabad",
    region: "north",
    state: "Uttar Pradesh",
    pin: [26.05, 83],
    gi: "registered",
    name: "Nizamabad black pottery",
    place: "Nizamabad, Azamgarh, Uttar Pradesh",
    caption: "Nizamabad pots are thrown from a fine local clay, coated with a slip called kabiz and rubbed with mustard oil. The potter scratches flowers and lattices into the surface with a twig. Firing in a closed kiln packed with husk drives smoke into the clay and turns it black, and the cut lines are filled to shine silver.",
    i18n: {
      hi: {
        name: "निज़ामाबाद की काली मिट्टी के बर्तन",
        place: "निज़ामाबाद, आज़मगढ़, उत्तर प्रदेश",
        caption: "निज़ामाबाद के बर्तन स्थानीय महीन मिट्टी से चाक पर बनते हैं, उन पर काबिज़ नाम का घोल चढ़ाया जाता है और सरसों के तेल से रगड़ा जाता है। कुम्हार एक टहनी से सतह पर फूल और जालियाँ खुरचता है। भूसे से भरी बंद भट्ठी में पकाने से धुआँ मिट्टी में समा जाता है और उसे काला कर देता है, और खुरची रेखाएँ भरकर चाँदी-सी चमकाई जाती हैं।"
      },
      bn: {
        name: "নিজামাবাদের কালো মৃৎপাত্র",
        place: "নিজামাবাদ, আজমগড়, উত্তরপ্রদেশ",
        caption: "নিজামাবাদের পাত্র স্থানীয় মিহি মাটি থেকে চাকে গড়া হয়, তার ওপর কাবিজ নামের গোলা মাখানো হয় আর সরষের তেল দিয়ে ঘষা হয়। কুমোর একটি ডাল দিয়ে তলে ফুল আর জালি আঁচড়ান। তুষে ঠাসা বন্ধ ভাটিতে পোড়ানোয় ধোঁয়া মাটিতে ঢুকে তাকে কালো করে, আর আঁচড়ের রেখা ভরে রুপোলি চকচকে করা হয়।"
      }
    }
  }),
  rec({
    slug: "gorakhpur",
    region: "north",
    state: "Uttar Pradesh",
    pin: [26.87, 83.28],
    gi: "registered",
    name: "Gorakhpur terracotta",
    place: "Aurangabad, Gorakhpur, Uttar Pradesh",
    caption: "Potters in the villages around Bhathat build horses and elephants from wheel-thrown parts, then dress them in pressed and applied clay ornament like a festival costume. A local clay, dug in the hot months, fires to a bright, lasting red. Lamps, bells and hanging lights come from the same yards.",
    i18n: {
      hi: {
        name: "गोरखपुर टेराकोटा",
        place: "औरंगाबाद, गोरखपुर, उत्तर प्रदेश",
        caption: "भटहट के आसपास के गाँवों के कुम्हार चाक पर बने हिस्सों से घोड़े और हाथी बनाते हैं, फिर उन्हें दबाकर और चिपकाकर लगाए मिट्टी के गहनों से त्योहार की पोशाक की तरह सजाते हैं। गर्मियों में खोदी गई स्थानीय मिट्टी पकने पर चटक, टिकाऊ लाल रंग देती है। दीये, घंटियाँ और लटकने वाले दीपदान भी इन्हीं आँगनों से आते हैं।"
      },
      bn: {
        name: "গোরখপুরের টেরাকোটা",
        place: "আওরঙ্গাবাদ, গোরখপুর, উত্তরপ্রদেশ",
        caption: "ভটহটের আশপাশের গ্রামের কুমোররা চাকে গড়া অংশ দিয়ে ঘোড়া আর হাতি বানান, তারপর চেপে ও জুড়ে লাগানো মাটির গয়নায় উৎসবের পোশাকের মতো সাজান। গরমের মাসে খোঁড়া স্থানীয় মাটি পুড়ে উজ্জ্বল, টেকসই লাল হয়। প্রদীপ, ঘণ্টা আর ঝোলানো বাতিও একই উঠোন থেকে আসে।"
      }
    }
  }),
  rec({
    slug: "kumartuli",
    region: "east",
    state: "West Bengal",
    pin: [22.6, 88.36],
    gi: "none",
    name: "Kumartuli clay images",
    place: "Kumartuli, Kolkata, West Bengal",
    caption: "In the lanes of Kumartuli, images begin as bamboo frames bound with straw. Workers press on a coarse clay mixed with husk, then a fine river clay, and smooth the seams with wet cloth. The images are dried in the sun, not fired. After the festival most return to the river, and the clay comes back as silt.",
    i18n: {
      hi: {
        name: "कुमारटुली की मिट्टी की प्रतिमाएँ",
        place: "कुमारटुली, कोलकाता, पश्चिम बंगाल",
        caption: "कुमारटुली की गलियों में प्रतिमाएँ पुआल से बँधे बाँस के ढाँचों के रूप में शुरू होती हैं। कारीगर पहले भूसा मिली मोटी मिट्टी चढ़ाते हैं, फिर नदी की महीन मिट्टी, और जोड़ों को गीले कपड़े से चिकना करते हैं। प्रतिमाएँ धूप में सुखाई जाती हैं, पकाई नहीं जातीं। त्योहार के बाद अधिकतर नदी में लौट जाती हैं, और मिट्टी गाद बनकर फिर लौट आती है।"
      },
      bn: {
        name: "কুমোরটুলির মাটির প্রতিমা",
        place: "কুমোরটুলি, কলকাতা, পশ্চিমবঙ্গ",
        caption: "কুমোরটুলির গলিতে প্রতিমা শুরু হয় খড়ে বাঁধা বাঁশের কাঠামো হিসেবে। কারিগররা প্রথমে তুষ মেশানো মোটা মাটি চাপান, তারপর নদীর মিহি মাটি, আর ভেজা কাপড়ে জোড় মসৃণ করেন। প্রতিমা রোদে শুকোনো হয়, পোড়ানো হয় না। উৎসবের পরে বেশিরভাগই নদীতে ফিরে যায়, আর মাটি পলি হয়ে আবার ফিরে আসে।"
      }
    }
  }),
  rec({
    slug: "bishnupur",
    region: "east",
    state: "West Bengal",
    pin: [23.07, 87.32],
    gi: "none",
    name: "Bishnupur temple terracotta",
    place: "Bishnupur, Bankura, West Bengal",
    caption: "Not every clay object is a pot. In seventeenth-century Bishnupur, the Malla kings built temples of brick and covered them in fired clay panels. Scenes from the epics, Krishna’s life, processions and boats run in bands across the walls. The same clay country produces the Bankura horse today.",
    i18n: {
      hi: {
        name: "बिष्णुपुर के टेराकोटा मंदिर",
        place: "बिष्णुपुर, बांकुड़ा, पश्चिम बंगाल",
        caption: "मिट्टी की हर वस्तु बर्तन नहीं होती। सत्रहवीं सदी के बिष्णुपुर में मल्ल राजाओं ने ईंटों के मंदिर बनवाए और उन्हें पकी मिट्टी के फलकों से ढक दिया। महाकाव्यों के दृश्य, कृष्ण का जीवन, शोभायात्राएँ और नावें दीवारों पर पट्टियों में चलती हैं। यही मिट्टी का इलाक़ा आज बांकुड़ा का घोड़ा बनाता है।"
      },
      bn: {
        name: "বিষ্ণুপুরের টেরাকোটা মন্দির",
        place: "বিষ্ণুপুর, বাঁকুড়া, পশ্চিমবঙ্গ",
        caption: "মাটির সব জিনিসই পাত্র নয়। সপ্তদশ শতকের বিষ্ণুপুরে মল্ল রাজারা ইটের মন্দির গড়ে পোড়ামাটির ফলকে মুড়ে দিয়েছিলেন। মহাকাব্যের দৃশ্য, কৃষ্ণের জীবন, শোভাযাত্রা আর নৌকো দেয়াল জুড়ে সারি সারি চলে। একই মাটির দেশ আজ বাঁকুড়ার ঘোড়া গড়ে।"
      }
    }
  }),
  rec({
    slug: "asharikandi",
    region: "ne",
    state: "Assam",
    pin: [26.08, 89.97],
    gi: "registered",
    name: "Asharikandi terracotta",
    place: "Asharikandi, Dhubri, Assam",
    caption: "Asharikandi, in western Assam, works with hiramati, a fine clay from nearby riverbanks. Its best-known figure is the Hatima putul, a mother elephant carrying her young, modelled by hand. Potter families here have passed the work down for more than a century.",
    i18n: {
      hi: {
        name: "आशारीकांदी टेराकोटा",
        place: "आशारीकांदी, धुबरी, असम",
        caption: "पश्चिमी असम का आशारीकांदी पास के नदी-किनारों की महीन मिट्टी, हीरामाटी, से काम करता है। इसकी सबसे जानी-मानी आकृति हतिमा पुतुल है — अपने बच्चे को लिए हथिनी, हाथ से गढ़ी हुई। यहाँ के कुम्हार परिवार यह काम सौ से अधिक बरसों से पीढ़ी-दर-पीढ़ी करते आए हैं।"
      },
      bn: {
        name: "আশারিকান্দির টেরাকোটা",
        place: "আশারিকান্দি, ধুবড়ি, অসম",
        caption: "পশ্চিম অসমের আশারিকান্দি কাছের নদীর পাড়ের মিহি মাটি, হিরামাটি, দিয়ে কাজ করে। এর সবচেয়ে পরিচিত মূর্তি হাতিমা পুতুল — বাচ্চাকে নিয়ে মা-হাতি, হাতে গড়া। এখানকার কুমোর পরিবারগুলি এক শতাব্দীরও বেশি ধরে এই কাজ বংশপরম্পরায় করে আসছে।"
      }
    }
  }),
  rec({
    slug: "andro",
    region: "ne",
    state: "Manipur",
    pin: [24.75, 94.05],
    gi: "none",
    name: "Andro pottery",
    place: "Andro, Imphal East, Manipur",
    caption: "At Andro, near Imphal, pots are built from rings of clay laid one above another, then pressed and shaped with a wooden bat. There is no wheel. The work is done by married women, who learn it in their husband’s family. The finished pots are red, coated a dark maroon.",
    i18n: {
      hi: {
        name: "आंद्रो की कुंडल मृद्भांड",
        place: "आंद्रो, इंफाल पूर्व, मणिपुर",
        caption: "इंफाल के पास आंद्रो में बर्तन एक के ऊपर एक रखे मिट्टी के छल्लों से बनते हैं, फिर लकड़ी की थापी से दबाकर आकार दिए जाते हैं। चाक नहीं होता। यह काम विवाहित स्त्रियाँ करती हैं, जो इसे अपने पति के परिवार में सीखती हैं। तैयार बर्तन लाल होते हैं, उन पर गहरे कत्थई रंग की परत चढ़ी होती है।"
      },
      bn: {
        name: "আন্দ্রোর কুণ্ডলী মৃৎপাত্র",
        place: "আন্দ্রো, ইম্ফল পূর্ব, মণিপুর",
        caption: "ইম্ফলের কাছে আন্দ্রোয় পাত্র তৈরি হয় একটির ওপর আরেকটি রাখা মাটির বেড় দিয়ে, তারপর কাঠের পিটুনি দিয়ে চেপে আকার দেওয়া হয়। চাক নেই। কাজটি করেন বিবাহিত মেয়েরা, যাঁরা স্বামীর পরিবারে এটি শেখেন। তৈরি পাত্র লাল, ওপরে গাঢ় খয়েরি প্রলেপ।"
      }
    }
  }),
  rec({
    slug: "majuli",
    region: "ne",
    state: "Assam",
    pin: [26.95, 94.17],
    gi: "registered",
    name: "Majuli masks",
    place: "Samaguri Satra, Majuli, Assam",
    caption: "In Majuli’s monasteries, masks for sacred theatre start as a woven bamboo frame. Cloth soaked in potter’s clay is pressed over it, then smoothed with a mix of clay and cow dung and painted. Clay here is a skin, not a body: light enough for an actor to wear through a long night’s performance.",
    i18n: {
      hi: {
        name: "माजुली मुखौटे",
        place: "सामागुड़ी सत्र, माजुली, असम",
        caption: "माजुली के सत्रों में धार्मिक नाटक के मुखौटे बाँस के बुने ढाँचे से शुरू होते हैं। कुम्हार की मिट्टी में भिगोया कपड़ा उस पर दबाया जाता है, फिर मिट्टी और गोबर के मिश्रण से चिकना करके रँगा जाता है। यहाँ मिट्टी देह नहीं, त्वचा है: इतनी हल्की कि अभिनेता इसे रात भर के लंबे प्रदर्शन में पहन सके।"
      },
      bn: {
        name: "মাজুলির মুখোশ",
        place: "সামাগুড়ি সত্র, মাজুলি, অসম",
        caption: "মাজুলির সত্রে ধর্মীয় নাটকের মুখোশ শুরু হয় বাঁশের বোনা কাঠামো হিসেবে। কুমোরের মাটিতে ভেজানো কাপড় তার ওপর চাপানো হয়, তারপর মাটি আর গোবরের মিশ্রণে মসৃণ করে রং করা হয়। এখানে মাটি দেহ নয়, চামড়া: এত হালকা যে অভিনেতা সারা রাতের দীর্ঘ অভিনয়ে পরে থাকতে পারেন।"
      }
    }
  }),
  rec({
    slug: "khavda",
    region: "west",
    state: "Gujarat",
    pin: [23.85, 69.72],
    gi: "none",
    name: "Khavda pottery",
    place: "Khavda, Kutch, Gujarat",
    caption: "At Khavda, on the edge of the Rann of Kutch, men throw the pots and women paint them. Each piece is dipped in red ochre, then patterned with dots and lines of white, black and red clay paint applied with a bamboo twig, and fired with wood and dung.",
    i18n: {
      hi: {
        name: "खावड़ा पॉटरी",
        place: "खावड़ा, कच्छ, गुजरात",
        caption: "कच्छ के रण के किनारे खावड़ा में पुरुष चाक पर बर्तन बनाते हैं और स्त्रियाँ उन्हें रँगती हैं। हर बर्तन गेरू में डुबोया जाता है, फिर बाँस की तीली से सफ़ेद, काले और लाल मिट्टी के रंग से बिंदुओं और रेखाओं के नक़्श बनाए जाते हैं, और लकड़ी और गोबर की आग में पकाया जाता है।"
      },
      bn: {
        name: "খাভড়ার মৃৎশিল্প",
        place: "খাভড়া, কচ্ছ, গুজরাট",
        caption: "কচ্ছের রণের ধারে খাভড়ায় পুরুষরা চাকে পাত্র গড়েন আর মেয়েরা রং করেন। প্রতিটি পাত্র গেরিমাটিতে ডোবানো হয়, তারপর বাঁশের কাঠি দিয়ে সাদা, কালো আর লাল মাটির রঙে বিন্দু আর রেখার নকশা আঁকা হয়, আর কাঠ ও ঘুঁটের আগুনে পোড়ানো হয়।"
      }
    }
  }),
  rec({
    slug: "lippan",
    region: "west",
    state: "Gujarat",
    pin: [23.5, 69.75],
    gi: "unverified",
    name: "Lippan (mud-mirror) work",
    place: "Banni and Bhuj, Kutch, Gujarat",
    caption: "In Kutch, women press thin coils of clay and dung onto the walls of round houses, drawing lattices, peacocks and flowers in low relief. Small mirrors set into the pattern catch lamplight in dim rooms. The layer also protects the mud wall underneath, so decoration and repair are the same task.",
    i18n: {
      hi: {
        name: "लिप्पन काम",
        place: "बन्नी और भुज, कच्छ, गुजरात",
        caption: "कच्छ में स्त्रियाँ मिट्टी और गोबर की पतली डोरियाँ गोल घरों की दीवारों पर दबाकर जालियाँ, मोर और फूल हल्के उभार में बनाती हैं। नक़्श में जड़े छोटे शीशे धुँधले कमरों में दीये की रोशनी पकड़ते हैं। यह परत नीचे की कच्ची दीवार की रक्षा भी करती है, इसलिए सजावट और मरम्मत एक ही काम है।"
      },
      bn: {
        name: "কচ্ছের লিপ্পন কাজ",
        place: "বান্নি ও ভুজ, কচ্ছ, গুজরাট",
        caption: "কচ্ছে মেয়েরা মাটি আর গোবরের সরু দড়ি গোল বাড়ির দেয়ালে চেপে চেপে জালি, ময়ূর আর ফুল অল্প-উঁচু রিলিফে আঁকেন। নকশায় বসানো ছোট আয়না আবছা ঘরে প্রদীপের আলো ধরে। এই প্রলেপ নিচের মাটির দেয়ালকেও রক্ষা করে, তাই সাজানো আর মেরামত একই কাজ।"
      }
    }
  }),
  rec({
    slug: "pokaran",
    region: "west",
    state: "Rajasthan",
    pin: [26.92, 71.92],
    gi: "registered",
    name: "Pokaran pottery",
    place: "Pokaran, Jaisalmer, Rajasthan",
    caption: "In the desert town of Pokaran, the local clay fires to a pale pink, almost white, unlike the deep red of most Indian terracotta. Potters beat and sieve the hard clay before working it, and paint fine geometric patterns in red and white.",
    i18n: {
      hi: {
        name: "पोकरण पॉटरी",
        place: "पोकरण, जैसलमेर, राजस्थान",
        caption: "रेगिस्तानी कस्बे पोकरण की स्थानीय मिट्टी पककर हल्की गुलाबी, लगभग सफ़ेद हो जाती है — अधिकांश भारतीय टेराकोटा के गहरे लाल से अलग। कुम्हार इस सख़्त मिट्टी को काम से पहले कूटते और छानते हैं, और लाल और सफ़ेद में महीन ज्यामितीय नक़्श रँगते हैं।"
      },
      bn: {
        name: "পোখরানের মৃৎশিল্প",
        place: "পোখরান, জয়সলমের, রাজস্থান",
        caption: "মরুশহর পোখরানের স্থানীয় মাটি পুড়ে ফিকে গোলাপি, প্রায় সাদা হয় — বেশিরভাগ ভারতীয় টেরাকোটার গাঢ় লালের থেকে আলাদা। কুমোররা এই শক্ত মাটি কাজের আগে পিটিয়ে ছেঁকে নেন, আর লাল ও সাদায় সূক্ষ্ম জ্যামিতিক নকশা আঁকেন।"
      }
    }
  }),
  rec({
    slug: "blue-pottery",
    region: "west",
    state: "Rajasthan",
    pin: [26.91, 75.79],
    gi: "registered",
    name: "Jaipur blue pottery",
    place: "Jaipur, Rajasthan",
    caption: "Jaipur’s blue pottery is the exception on this shelf: it contains almost no clay. Makers press a dough of ground quartz, glass, fuller’s earth and gum into moulds, paint it in cobalt and turquoise, and glaze it. We include it to show where clay stops and a ceramic made from stone begins.",
    i18n: {
      hi: {
        name: "जयपुर ब्लू पॉटरी",
        place: "जयपुर, राजस्थान",
        caption: "जयपुर की ब्लू पॉटरी इस टाँड़ पर अपवाद है: इसमें मिट्टी लगभग नहीं होती। कारीगर पिसे क्वार्ट्ज़, काँच, मुल्तानी मिट्टी और गोंद का आटा साँचों में दबाते हैं, उसे कोबाल्ट और फ़िरोज़ी रंग में रँगते हैं, और शीशा चढ़ाते हैं। हमने इसे यह दिखाने के लिए रखा है कि मिट्टी कहाँ रुकती है और पत्थर से बना सिरेमिक कहाँ शुरू होता है।"
      },
      bn: {
        name: "জয়পুরের নীল মৃৎশিল্প",
        place: "জয়পুর, রাজস্থান",
        caption: "জয়পুরের নীল মৃৎশিল্প এই তাকে ব্যতিক্রম: এতে মাটি প্রায় নেই। কারিগররা গুঁড়ো কোয়ার্টজ, কাচ, মুলতানি মাটি আর আঠার মণ্ড ছাঁচে চাপেন, কোবাল্ট আর ফিরোজা রঙে আঁকেন, আর প্রলেপ দেন। মাটি কোথায় শেষ হয় আর পাথরের তৈরি সেরামিক কোথায় শুরু, তা দেখাতেই এটি রাখা।"
      }
    }
  }),
  rec({
    slug: "manamadurai",
    region: "south",
    state: "Tamil Nadu",
    pin: [9.7, 78.45],
    gi: "registered",
    name: "Manamadurai pottery",
    place: "Manamadurai, Sivaganga, Tamil Nadu",
    caption: "Manamadurai potters blend clays from the Vaigai river and nearby tanks into a dense body that fires hard. Water and cooking pots come from the same wheels as the ghatam, the clay pot played as a drum in Carnatic concerts. A good ghatam is judged by ear, tapped at every stage.",
    i18n: {
      hi: {
        name: "मानामदुरै पॉटरी",
        place: "मानामदुरै, शिवगंगा, तमिलनाडु",
        caption: "मानामदुरै के कुम्हार वैगई नदी और पास के तालाबों की मिट्टियाँ मिलाकर एक घनी देह बनाते हैं जो पककर सख़्त हो जाती है। पानी और खाना पकाने के बर्तन उन्हीं चाकों से निकलते हैं जिनसे घटम — कर्नाटक संगीत में ढोल की तरह बजाया जाने वाला मिट्टी का घड़ा। अच्छा घटम कान से परखा जाता है, हर चरण पर ठोककर।"
      },
      bn: {
        name: "মানামাদুরাইয়ের মৃৎশিল্প",
        place: "মানামাদুরাই, শিবগঙ্গা, তামিলনাড়ু",
        caption: "মানামাদুরাইয়ের কুমোররা ভাইগাই নদী আর কাছের পুকুরের মাটি মিশিয়ে একটি ঘন দেহ তৈরি করেন যা পুড়ে শক্ত হয়। জল আর রান্নার পাত্র সেই একই চাক থেকে আসে যেখানে গড়া হয় ঘটম — কর্ণাটকী সংগীতে ঢাকের মতো বাজানো মাটির কলসি। ভালো ঘটম কানে বিচার হয়, প্রতিটি ধাপে টোকা দিয়ে।"
      }
    }
  }),
  rec({
    slug: "ayyanar",
    region: "south",
    state: "Tamil Nadu",
    pin: [10.38, 78.82],
    gi: "none",
    name: "Ayyanar horses",
    place: "Pudukkottai region, Tamil Nadu",
    caption: "At the edges of many Tamil villages, huge clay horses stand before the shrine of Ayyanar, a guardian deity who rides out at night. Families vow a horse when a prayer is answered and commission the village potter, who builds it in sections and fires it. Old horses are left to weather where they stand.",
    i18n: {
      hi: {
        name: "अय्यनार के घोड़े",
        place: "पुदुक्कोट्टई क्षेत्र, तमिलनाडु",
        caption: "तमिलनाडु के कई गाँवों की सीमा पर अय्यनार के थान के आगे मिट्टी के विशाल घोड़े खड़े रहते हैं — अय्यनार एक रक्षक देवता हैं जो रात में सवारी पर निकलते हैं। मन्नत पूरी होने पर परिवार घोड़े का वचन देते हैं और गाँव के कुम्हार से बनवाते हैं, जो उसे हिस्सों में गढ़कर पकाता है। पुराने घोड़े जहाँ खड़े हैं, वहीं मौसम के साथ घिसने को छोड़ दिए जाते हैं।"
      },
      bn: {
        name: "আইয়ানারের ঘোড়া",
        place: "পুদুক্কোট্টাই অঞ্চল, তামিলনাড়ু",
        caption: "তামিলনাড়ুর বহু গ্রামের সীমানায় আইয়ানারের থানের সামনে মাটির বিশাল ঘোড়া দাঁড়িয়ে থাকে — আইয়ানার এক রক্ষাকর্তা দেবতা, যিনি রাতে ঘোড়ায় চড়ে বেরোন। মানত পূর্ণ হলে পরিবারগুলি ঘোড়ার প্রতিশ্রুতি দেয় আর গ্রামের কুমোরকে দিয়ে গড়ায়, যিনি সেটি খণ্ডে খণ্ডে গড়ে পোড়ান। পুরোনো ঘোড়া যেখানে দাঁড়িয়ে, সেখানেই রোদ-জলে ক্ষয়ে যেতে রাখা হয়।"
      }
    }
  }),
  rec({
    slug: "villianur",
    region: "south",
    state: "Puducherry",
    pin: [11.92, 79.76],
    gi: "registered",
    name: "Villianur terracotta",
    place: "Villianur, Puducherry",
    caption: "Potters of the Kulalar community in Villianur, near Puducherry, model figures from a green clay tempered with fine sand. They work at every scale, from small lamps to temple-sized horses and deities built in sections. Pieces are left plain or glazed.",
    i18n: {
      hi: {
        name: "विल्लियनूर टेराकोटा",
        place: "विल्लियनूर, पुदुच्चेरी",
        caption: "पुदुच्चेरी के पास विल्लियनूर में कुलालर समुदाय के कुम्हार महीन रेत मिली हरी मिट्टी से आकृतियाँ गढ़ते हैं। वे हर पैमाने पर काम करते हैं — छोटे दीयों से लेकर हिस्सों में बने, मंदिर जितने बड़े घोड़ों और देवताओं तक। कुछ टुकड़े सादे छोड़े जाते हैं, कुछ पर शीशा चढ़ता है।"
      },
      bn: {
        name: "ভিল্লিয়ানুরের টেরাকোটা",
        place: "ভিল্লিয়ানুর, পুদুচেরি",
        caption: "পুদুচেরির কাছে ভিল্লিয়ানুরে কুলালার সম্প্রদায়ের কুমোররা মিহি বালি মেশানো সবুজ মাটি দিয়ে মূর্তি গড়েন। তাঁরা সব মাপে কাজ করেন — ছোট প্রদীপ থেকে খণ্ডে খণ্ডে গড়া মন্দির-সমান ঘোড়া আর দেবতা পর্যন্ত। কিছু জিনিস সাদামাটা রাখা হয়, কিছুতে প্রলেপ পড়ে।"
      }
    }
  }),
  rec({
    slug: "odisha",
    region: "east",
    state: "Odisha",
    pin: [20.83, 83.92],
    gi: "none",
    name: "Odisha terracotta",
    place: "Sonepur and Barpali, western Odisha",
    caption: "In western Odisha, clay goes on the roof as well as on the shrine. Barpali potters make half-round roof tiles, some crowned with small animals and birds. Nearby in Sonepur, horses and elephants are fired in pits of smouldering chaff and come out red with dark smoke marks.",
    i18n: {
      hi: {
        name: "ओडिशा टेराकोटा",
        place: "सोनपुर और बरपाली, पश्चिमी ओडिशा",
        caption: "पश्चिमी ओडिशा में मिट्टी थान पर ही नहीं, छत पर भी जाती है। बरपाली के कुम्हार अर्धगोल खपरैल बनाते हैं, जिनमें से कुछ पर छोटे पशु और पक्षी बैठे होते हैं। पास ही सोनपुर में घोड़े और हाथी सुलगते भूसे के गड्ढों में पकाए जाते हैं और गहरे धुएँ के निशानों के साथ लाल निकलते हैं।"
      },
      bn: {
        name: "ওড়িশার টেরাকোটা",
        place: "সোনপুর ও বরপালি, পশ্চিম ওড়িশা",
        caption: "পশ্চিম ওড়িশায় মাটি থানে যেমন যায়, ছাদেও যায়। বরপালির কুমোররা আধখানা গোল খোলা টালি বানান, কিছুর মাথায় ছোট পশু-পাখি বসানো। কাছেই সোনপুরে ঘোড়া আর হাতি ধিকিধিকি তুষের গর্তে পোড়ানো হয়, বেরোয় লাল, গায়ে গাঢ় ধোঁয়ার দাগ।"
      }
    }
  }),
  rec({
    slug: "studio",
    region: "north",
    state: "Himachal Pradesh and Puducherry",
    pin: [32.07, 76.58],
    gi: "none",
    name: "Studio pottery",
    place: "Andretta, Kangra; Golden Bridge Pottery, Puducherry",
    caption: "Alongside hereditary potters, studio potters have shaped a modern Indian clay. In 1983 Mansimran and Mary Singh set up a pottery in the Kangra village of Andretta, making slipware. In Pondicherry, Golden Bridge Pottery, founded in 1971 by Deborah Smith and Ray Meeker, wood-fires stoneware. Both have taught generations of students.",
    i18n: {
      hi: {
        name: "स्टूडियो पॉटरी",
        place: "अंद्रेटा, कांगड़ा; गोल्डन ब्रिज पॉटरी, पुदुच्चेरी",
        caption: "पुश्तैनी कुम्हारों के साथ-साथ स्टूडियो कुम्हारों ने भी आधुनिक भारतीय मिट्टी-कला को आकार दिया है। 1983 में मनसिमरन और मैरी सिंह ने कांगड़ा के गाँव अंद्रेटा में स्लिपवेयर बनाने वाली एक पॉटरी शुरू की। पुदुच्चेरी में 1971 में डेबोरा स्मिथ और रे मीकर की स्थापित गोल्डन ब्रिज पॉटरी लकड़ी की आग में स्टोनवेयर पकाती है। दोनों ने विद्यार्थियों की कई पीढ़ियों को सिखाया है।"
      },
      bn: {
        name: "স্টুডিও মৃৎশিল্প",
        place: "আন্দ্রেত্তা, কাংড়া; গোল্ডেন ব্রিজ পটারি, পুদুচেরি",
        caption: "বংশানুক্রমিক কুমোরদের পাশাপাশি স্টুডিও কুমোররাও আধুনিক ভারতীয় মাটির কাজকে গড়েছেন। ১৯৮৩ সালে মনসিমরন ও মেরি সিং কাংড়ার গ্রাম আন্দ্রেত্তায় স্লিপওয়্যারের একটি কারখানা গড়েন। পুদুচেরিতে ১৯৭১ সালে ডেবোরা স্মিথ ও রে মীকরের প্রতিষ্ঠিত গোল্ডেন ব্রিজ পটারি কাঠের আগুনে স্টোনওয়্যার পোড়ায়। দুটিই বহু প্রজন্মের ছাত্রছাত্রীকে শিখিয়েছে।"
      }
    }
  })
];

// src/site.ts
var SITE = {
  /** Database discriminator. Rows written before sites existed belong to 'hand-block'. */
  id: "clay",
  /** The exhibition this site creates and opens at /gallery when nothing else is default. Ids are global. */
  defaultExhibitionId: "clay-traditions",
  defaultExhibitionTitle: "Clay Traditions",
  defaultExhibitionSubtitle: "Earth, water, hand and fire",
  /** Supabase Realtime presence room; must match ^[a-z0-9][a-z0-9-]{0,63}$ and differ between the two sites. */
  liveRoom: "clay-pavilion",
  /** Prefix for meta keys this site owns ('' keeps the keys written before sites existed). */
  metaPrefix: "clay:",
  name: "Clay Traditions — Virtual Pavilion",
  shortName: "Clay Pavilion",
  /** File-name stem for downloads (photos, exports). */
  fileStem: "clay-traditions"
};

// src/museum/content/review.ts
var CRAFTS_CONFIRMED = false;
function reviewMode() {
  if (SITE.id !== "clay" || true) return false;
  try {
    return new URLSearchParams((void 0).location.search).has("review");
  } catch {
    return false;
  }
}
function traditionsVisible() {
  return CRAFTS_CONFIRMED || reviewMode();
}

// src/museum/config/sourcedRegistry.generated.ts
var SOURCED_REGISTRY = {
  "wc-kaen-doki-jomon-flame-pot": {
    "url": "/models/sourced/wc-kaen-doki-jomon-flame-pot/wc-kaen-doki-jomon-flame-pot.glb",
    "lod1": "/models/sourced/wc-kaen-doki-jomon-flame-pot/wc-kaen-doki-jomon-flame-pot.lod1.glb",
    "bbox": [
      -0.2056,
      0,
      -0.2022,
      0.2056,
      0.4599,
      0.2022
    ],
    "tris": 6e4,
    "finish": "buff",
    "role": "hero",
    "credit": {
      "title": "Kaen doki — Jomon flame-rimmed earthenware pot (Umataka, Nagaoka)",
      "author": "九州国立博物館、大塚オーミ陶業株式会社、長岡市",
      "source": "https://commons.wikimedia.org/wiki/File:Kaen_doki.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Kaen doki — Jomon flame-rimmed earthenware pot (Umataka, Nagaoka) — 九州国立博物館、大塚オーミ陶業株式会社、長岡市, via Wikimedia Commons (CC0)"
    }
  },
  "wc-dogu-clay-figurine": {
    "url": "/models/sourced/wc-dogu-clay-figurine/wc-dogu-clay-figurine.glb",
    "lod1": "/models/sourced/wc-dogu-clay-figurine/wc-dogu-clay-figurine.lod1.glb",
    "bbox": [
      -0.0901,
      1e-4,
      -0.0442,
      0.0901,
      0.2,
      0.0442
    ],
    "tris": 25e3,
    "finish": "buff",
    "role": "display",
    "credit": {
      "title": "Dogu clay figurine (Umataka, Nagaoka)",
      "author": "大塚木型製作所、長岡市",
      "source": "https://commons.wikimedia.org/wiki/File:DoguMissUmataka.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Dogu clay figurine (Umataka, Nagaoka) — 大塚木型製作所、長岡市, via Wikimedia Commons (CC0)"
    }
  },
  "si-colonoware-pot": {
    "url": "/models/sourced/si-colonoware-pot/si-colonoware-pot.glb",
    "lod1": "/models/sourced/si-colonoware-pot/si-colonoware-pot.lod1.glb",
    "bbox": [
      -0.131,
      1e-4,
      -0.1298,
      0.1311,
      0.24,
      0.1299
    ],
    "tris": 24982,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Colonoware pot from Cooper River, Charleston County, SC",
      "author": "Smithsonian Institution — National Museum of African American History and Culture, 2017.108.1.1",
      "source": "https://3d.si.edu/object/3d/79da3e3f-3ad7-41de-8956-e891d88a3c5f",
      "license": "CC0",
      "licenseUrl": "https://www.si.edu/openaccess",
      "attribution": "Colonoware pot from Cooper River, Charleston County, SC, National Museum of African American History and Culture, 2017.108.1.1. Smithsonian Open Access (CC0)."
    }
  },
  "si-stoneware-jug-commeraw": {
    "url": "/models/sourced/si-stoneware-jug-commeraw/si-stoneware-jug-commeraw.glb",
    "lod1": "/models/sourced/si-stoneware-jug-commeraw/si-stoneware-jug-commeraw.lod1.glb",
    "bbox": [
      -0.1288,
      0,
      -0.1284,
      0.1288,
      0.39,
      0.1283
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Stoneware jug created by Thomas Commeraw",
      "author": "Smithsonian Institution — National Museum of African American History and Culture, 2011.61",
      "source": "https://3d.si.edu/object/3d/82adf5d6-5ec4-46cc-9e68-6a4d7c5ea824",
      "license": "CC0",
      "licenseUrl": "https://www.si.edu/openaccess",
      "attribution": "Stoneware jug created by Thomas Commeraw, National Museum of African American History and Culture, 2011.61. Smithsonian Open Access (CC0)."
    }
  },
  "si-delft-ewer": {
    "url": "/models/sourced/si-delft-ewer/si-delft-ewer.glb",
    "lod1": "/models/sourced/si-delft-ewer/si-delft-ewer.lod1.glb",
    "bbox": [
      -0.0877,
      0,
      -0.0953,
      0.0876,
      0.23,
      0.0953
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Ewer (Delft tin-glazed earthenware)",
      "author": "Smithsonian Institution — Cooper Hewitt, Smithsonian Design Museum, 1986-61-53",
      "source": "https://3d.si.edu/object/3d/349e8fa2-9461-4e33-bae9-5e9cdd3e72bb",
      "license": "CC0",
      "licenseUrl": "https://www.si.edu/openaccess",
      "attribution": "Ewer (Delft tin-glazed earthenware), Cooper Hewitt, Smithsonian Design Museum, 1986-61-53. Smithsonian Open Access (CC0)."
    }
  },
  "si-kylix": {
    "url": "/models/sourced/si-kylix/si-kylix.glb",
    "lod1": "/models/sourced/si-kylix/si-kylix.lod1.glb",
    "bbox": [
      -0.1109,
      0,
      -0.0891,
      0.1109,
      0.075,
      0.0892
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Kylix (Greek drinking cup)",
      "author": "Smithsonian Institution — Cooper Hewitt, Smithsonian Design Museum",
      "source": "https://3d.si.edu/object/3d/547c78d1-620b-40c4-982e-01928870fef4",
      "license": "CC0",
      "licenseUrl": "https://www.si.edu/openaccess",
      "attribution": "Kylix (Greek drinking cup), Cooper Hewitt, Smithsonian Design Museum. Smithsonian Open Access (CC0)."
    }
  },
  "wc-msr-vase-aryballisque": {
    "url": "/models/sourced/wc-msr-vase-aryballisque/wc-msr-vase-aryballisque.glb",
    "lod1": "/models/sourced/wc-msr-vase-aryballisque/wc-msr-vase-aryballisque.lod1.glb",
    "bbox": [
      -0.0509,
      0,
      -0.0511,
      0.0509,
      0.17,
      0.0512
    ],
    "tris": 25e3,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Aryballos-shaped vase (Musee Saint-Raymond, Toulouse)",
      "author": "Musée Saint-Raymond/IMA Solutions",
      "source": "https://commons.wikimedia.org/wiki/File:MSR-Vase_aryballisque-26332.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Aryballos-shaped vase (Musee Saint-Raymond, Toulouse) — Musée Saint-Raymond/IMA Solutions, via Wikimedia Commons (CC0)"
    }
  },
  "wc-roman-pottery-r3950": {
    "url": "/models/sourced/wc-roman-pottery-r3950/wc-roman-pottery-r3950.glb",
    "lod1": "/models/sourced/wc-roman-pottery-r3950/wc-roman-pottery-r3950.lod1.glb",
    "bbox": [
      -0.1185,
      0,
      -0.1056,
      0.1185,
      0.22,
      0.1056
    ],
    "tris": 24998,
    "finish": "red-slip",
    "role": "display",
    "credit": {
      "title": "Roman pottery R3950, Apulum (Muzeul National al Unirii Alba Iulia)",
      "author": "Muzeul Național al Unirii Alba Iulia",
      "source": "https://commons.wikimedia.org/wiki/File:Roman_pottery_R3950,_Apulum_-_633b0b2dd6bd43679b4bcd1da26a87ef.stl",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "attribution": "Roman pottery R3950, Apulum (Muzeul National al Unirii Alba Iulia) — Muzeul Național al Unirii Alba Iulia, via Wikimedia Commons (CC BY 4.0)"
    }
  },
  "wc-roman-pottery-r3997": {
    "url": "/models/sourced/wc-roman-pottery-r3997/wc-roman-pottery-r3997.glb",
    "lod1": "/models/sourced/wc-roman-pottery-r3997/wc-roman-pottery-r3997.lod1.glb",
    "bbox": [
      -0.0914,
      0,
      -0.0915,
      0.0914,
      0.25,
      0.0915
    ],
    "tris": 24999,
    "finish": "red-slip",
    "role": "display",
    "credit": {
      "title": "Roman pottery R3997, Apulum (Muzeul National al Unirii Alba Iulia)",
      "author": "Muzeul Național al Unirii Alba Iulia",
      "source": "https://commons.wikimedia.org/wiki/File:Roman_pottery_R3997,_Apulum_-_f525c51b3d9e4a268954d57bfd310b89.stl",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "attribution": "Roman pottery R3997, Apulum (Muzeul National al Unirii Alba Iulia) — Muzeul Național al Unirii Alba Iulia, via Wikimedia Commons (CC BY 4.0)"
    }
  },
  "wc-iron-age-cup-lamp": {
    "url": "/models/sourced/wc-iron-age-cup-lamp/wc-iron-age-cup-lamp.glb",
    "lod1": "/models/sourced/wc-iron-age-cup-lamp/wc-iron-age-cup-lamp.lod1.glb",
    "bbox": [
      -0.0561,
      0,
      -0.0586,
      0.0561,
      0.06,
      0.0586
    ],
    "tris": 25e3,
    "finish": "stone",
    "role": "display",
    "credit": {
      "title": "Iron Age stone cup or lamp (Hunt Museum, Limerick)",
      "author": "Unknown authorUnknown author",
      "source": "https://commons.wikimedia.org/wiki/File:Iron_Age_stone_cup_or_lamp_3d_model.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Iron Age stone cup or lamp (Hunt Museum, Limerick) — Unknown authorUnknown author, via Wikimedia Commons (CC0)"
    }
  },
  "wc-geto-dacian-biconical-vessel": {
    "url": "/models/sourced/wc-geto-dacian-biconical-vessel/wc-geto-dacian-biconical-vessel.glb",
    "lod1": "/models/sourced/wc-geto-dacian-biconical-vessel/wc-geto-dacian-biconical-vessel.lod1.glb",
    "bbox": [
      -0.0961,
      0,
      -0.0964,
      0.0961,
      0.3,
      0.0964
    ],
    "tris": 25e3,
    "finish": "buff",
    "role": "display",
    "credit": {
      "title": "Geto-Dacian biconical vessel, Chirnogi (Institutul National al Patrimoniului)",
      "author": "Institutul Național al Patrimoniului",
      "source": "https://commons.wikimedia.org/wiki/File:Ulcior_krater_get-dacic_-_7ec7b567aa824d1da331bf466c3f1783.stl",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "attribution": "Geto-Dacian biconical vessel, Chirnogi (Institutul National al Patrimoniului) — Institutul Național al Patrimoniului, via Wikimedia Commons (CC BY 4.0)"
    }
  },
  "wc-neolithic-pottery": {
    "url": "/models/sourced/wc-neolithic-pottery/wc-neolithic-pottery.glb",
    "lod1": "/models/sourced/wc-neolithic-pottery/wc-neolithic-pottery.lod1.glb",
    "bbox": [
      -0.0538,
      0,
      -0.0535,
      0.0538,
      0.2,
      0.0535
    ],
    "tris": 25e3,
    "finish": "buff",
    "role": "display",
    "credit": {
      "title": "Neolithic pottery vessel (scan by Calin Suteu)",
      "author": "Calin Suteu",
      "source": "https://commons.wikimedia.org/wiki/File:Neolithic_pottery_test_AR_-_9da85158685146f18850569c7a6cd433.stl",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "attribution": "Neolithic pottery vessel (scan by Calin Suteu) — Calin Suteu, via Wikimedia Commons (CC BY 4.0)"
    }
  },
  "wc-neolithic-clay-idol": {
    "url": "/models/sourced/wc-neolithic-clay-idol/wc-neolithic-clay-idol.glb",
    "lod1": "/models/sourced/wc-neolithic-clay-idol/wc-neolithic-clay-idol.lod1.glb",
    "bbox": [
      -0.0497,
      0,
      -0.0507,
      0.0497,
      0.15,
      0.0506
    ],
    "tris": 24992,
    "finish": "buff",
    "role": "display",
    "credit": {
      "title": "Neolithic clay idol (scan by Calin Suteu)",
      "author": "Calin Suteu",
      "source": "https://commons.wikimedia.org/wiki/File:Neolithic_clay_idol_-_28eb511681854c45b6f83aefad40d1a1.stl",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "attribution": "Neolithic clay idol (scan by Calin Suteu) — Calin Suteu, via Wikimedia Commons (CC BY 4.0)"
    }
  },
  "wc-mahg-terracotta-man-holding-child": {
    "url": "/models/sourced/wc-mahg-terracotta-man-holding-child/wc-mahg-terracotta-man-holding-child.glb",
    "lod1": "/models/sourced/wc-mahg-terracotta-man-holding-child/wc-mahg-terracotta-man-holding-child.lod1.glb",
    "bbox": [
      -0.0439,
      0,
      -0.0587,
      0.0439,
      0.22,
      0.0586
    ],
    "tris": 24999,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Man holding a child, terracotta figurine (MAHG P 0296, Geneva)",
      "author": "Rama",
      "source": "https://commons.wikimedia.org/wiki/File:Man_holding_a_child-MAHG_P_0296-High_poly-001.stl",
      "license": "PD",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Commons:Licensing",
      "attribution": "Man holding a child, terracotta figurine (MAHG P 0296, Geneva) — Rama, via Wikimedia Commons (Public domain)"
    }
  },
  "wc-mahg-terracotta-tambourine-player": {
    "url": "/models/sourced/wc-mahg-terracotta-tambourine-player/wc-mahg-terracotta-tambourine-player.glb",
    "lod1": "/models/sourced/wc-mahg-terracotta-tambourine-player/wc-mahg-terracotta-tambourine-player.lod1.glb",
    "bbox": [
      -0.0449,
      0,
      -0.0608,
      0.0449,
      0.2,
      0.0607
    ],
    "tris": 24999,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Tambourine player, terracotta figurine (MAHG P 0407, Geneva)",
      "author": "Rama",
      "source": "https://commons.wikimedia.org/wiki/File:Tambourine_player-MAHG_P_0407-High_poly-001.stl",
      "license": "PD",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Commons:Licensing",
      "attribution": "Tambourine player, terracotta figurine (MAHG P 0407, Geneva) — Rama, via Wikimedia Commons (Public domain)"
    }
  },
  "wc-mahg-standing-man-figurine": {
    "url": "/models/sourced/wc-mahg-standing-man-figurine/wc-mahg-standing-man-figurine.glb",
    "lod1": "/models/sourced/wc-mahg-standing-man-figurine/wc-mahg-standing-man-figurine.lod1.glb",
    "bbox": [
      -0.0308,
      0,
      -0.064,
      0.0308,
      0.2,
      0.064
    ],
    "tris": 25e3,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Standing man figurine (MAHG 23458, Geneva)",
      "author": "Rama",
      "source": "https://commons.wikimedia.org/wiki/File:Standing_man_figurine-MAHG_23458-High_poly-001.stl",
      "license": "PD",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Commons:Licensing",
      "attribution": "Standing man figurine (MAHG 23458, Geneva) — Rama, via Wikimedia Commons (Public domain)"
    }
  },
  "wc-bust-singing-woman": {
    "url": "/models/sourced/wc-bust-singing-woman/wc-bust-singing-woman.glb",
    "lod1": "/models/sourced/wc-bust-singing-woman/wc-bust-singing-woman.lod1.glb",
    "bbox": [
      -0.0447,
      1e-4,
      -0.0495,
      0.0447,
      0.15,
      0.0495
    ],
    "tris": 25e3,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Bust of a Singing Woman (Hunt Museum, Limerick)",
      "author": "Limerick3D",
      "source": "https://commons.wikimedia.org/wiki/File:Bust_Of_A_Singing_Woman_-_3D_model_by_Limerick3D_-_Sketchfab.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Bust of a Singing Woman (Hunt Museum, Limerick) — Limerick3D, via Wikimedia Commons (CC0)"
    }
  },
  "ph-marble-bust-01": {
    "url": "/models/sourced/ph-marble-bust-01/ph-marble-bust-01.glb",
    "lod1": "/models/sourced/ph-marble-bust-01/ph-marble-bust-01.lod1.glb",
    "bbox": [
      -0.1108,
      0,
      -0.1222,
      0.1108,
      0.42,
      0.1222
    ],
    "tris": 1e4,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Marble Bust 01",
      "author": "Rico Cilliers",
      "source": "https://polyhaven.com/a/marble_bust_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Marble Bust 01 by Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-horse-head": {
    "url": "/models/sourced/ph-horse-head/ph-horse-head.glb",
    "lod1": "/models/sourced/ph-horse-head/ph-horse-head.lod1.glb",
    "bbox": [
      -0.0924,
      0,
      -0.1437,
      0.0924,
      0.36,
      0.1437
    ],
    "tris": 1e4,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Horse Head",
      "author": "Tina",
      "source": "https://polyhaven.com/a/horse_head",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Horse Head by Tina — Poly Haven (CC0)"
    }
  },
  "ph-lion-head": {
    "url": "/models/sourced/ph-lion-head/ph-lion-head.glb",
    "lod1": "/models/sourced/ph-lion-head/ph-lion-head.lod1.glb",
    "bbox": [
      -0.125,
      4e-4,
      -0.0805,
      0.125,
      0.3399,
      0.0805
    ],
    "tris": 1e4,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Lion Head",
      "author": "Tina",
      "source": "https://polyhaven.com/a/lion_head",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Lion Head by Tina — Poly Haven (CC0)"
    }
  },
  "ph-bull-head": {
    "url": "/models/sourced/ph-bull-head/ph-bull-head.glb",
    "lod1": "/models/sourced/ph-bull-head/ph-bull-head.lod1.glb",
    "bbox": [
      -0.1203,
      0,
      -0.1102,
      0.1203,
      0.34,
      0.1102
    ],
    "tris": 1e4,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Bull Head",
      "author": "Tina",
      "source": "https://polyhaven.com/a/bull_head",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Bull Head by Tina — Poly Haven (CC0)"
    }
  },
  "si-fugitives-story-figurine": {
    "url": "/models/sourced/si-fugitives-story-figurine/si-fugitives-story-figurine.glb",
    "lod1": "/models/sourced/si-fugitives-story-figurine/si-fugitives-story-figurine.lod1.glb",
    "bbox": [
      -0.2085,
      3e-4,
      -0.1782,
      0.2087,
      0.5498,
      0.1785
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "The Fugitive's Story (John Rogers group figurine)",
      "author": "Smithsonian Institution — National Museum of African American History and Culture",
      "source": "https://3d.si.edu/object/3d/28663e98-595d-4994-bede-bd623252c82f",
      "license": "CC0",
      "licenseUrl": "https://www.si.edu/openaccess",
      "attribution": "The Fugitive's Story (John Rogers group figurine), National Museum of African American History and Culture. Smithsonian Open Access (CC0)."
    }
  },
  "wc-sevres-pedestal-bowl": {
    "url": "/models/sourced/wc-sevres-pedestal-bowl/wc-sevres-pedestal-bowl.glb",
    "lod1": "/models/sourced/wc-sevres-pedestal-bowl/wc-sevres-pedestal-bowl.lod1.glb",
    "bbox": [
      -0.1333,
      0,
      -0.1346,
      0.1333,
      0.18,
      0.1346
    ],
    "tris": 25e3,
    "finish": "plaster",
    "role": "display",
    "credit": {
      "title": "Pedestal fruit bowl, Sevres porcelain 1844 (Institutul National al Patrimoniului)",
      "author": "Institutul Național al Patrimoniului",
      "source": "https://commons.wikimedia.org/wiki/File:Porcelain_Fruit_Bowl_-_d4e87b065d4242cc822f13f1cbdcc1b6.stl",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "attribution": "Pedestal fruit bowl, Sevres porcelain 1844 (Institutul National al Patrimoniului) — Institutul Național al Patrimoniului, via Wikimedia Commons (CC BY 4.0)"
    }
  },
  "wc-mia-ganesha": {
    "url": "/models/sourced/wc-mia-ganesha/wc-mia-ganesha.glb",
    "lod1": "/models/sourced/wc-mia-ganesha/wc-mia-ganesha.lod1.glb",
    "bbox": [
      -0.1843,
      0,
      -0.1564,
      0.1843,
      0.6,
      0.1565
    ],
    "tris": 24982,
    "finish": "stone",
    "role": "display",
    "credit": {
      "title": "Ganesha, 10th-11th c. CE (Minneapolis Institute of Art)",
      "author": "Minneapolis Institute of Art",
      "source": "https://commons.wikimedia.org/wiki/File:Ganesha,_10th_-_11th_C_CE_-_3D_model_by_Minneapolis_Institute_of_Art_-_Sketchfab.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Ganesha, 10th-11th c. CE (Minneapolis Institute of Art) — Minneapolis Institute of Art, via Wikimedia Commons (CC0)"
    }
  },
  "wc-mia-uma-maheshvara": {
    "url": "/models/sourced/wc-mia-uma-maheshvara/wc-mia-uma-maheshvara.glb",
    "lod1": "/models/sourced/wc-mia-uma-maheshvara/wc-mia-uma-maheshvara.lod1.glb",
    "bbox": [
      -0.1657,
      0,
      -0.0745,
      0.1657,
      0.6,
      0.0745
    ],
    "tris": 24892,
    "finish": "stone",
    "role": "display",
    "credit": {
      "title": "Uma-Maheshvara, 10th-11th c. CE (Minneapolis Institute of Art)",
      "author": "Minneapolis Institute of Art",
      "source": "https://commons.wikimedia.org/wiki/File:Uma-Maheshvara,_10th_-_11th_C_CE_-_3D_model_by_Minneapolis_Institute_of_Art_-_Sketchfab.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Uma-Maheshvara, 10th-11th c. CE (Minneapolis Institute of Art) — Minneapolis Institute of Art, via Wikimedia Commons (CC0)"
    }
  },
  "si-gathering-of-buddhas": {
    "url": "/models/sourced/si-gathering-of-buddhas/si-gathering-of-buddhas.glb",
    "lod1": "/models/sourced/si-gathering-of-buddhas/si-gathering-of-buddhas.lod1.glb",
    "bbox": [
      -0.6,
      0,
      -0.019,
      0.6,
      0.4475,
      0.0189
    ],
    "tris": 24997,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Gathering of Buddhas and Bodhisattvas (relief)",
      "author": "Smithsonian Institution — National Museum of Asian Art (Freer), F1921.1",
      "source": "https://3d.si.edu/object/3d/476ad7f6-6add-448d-af7f-9f2ca9ba9cb6",
      "license": "CC0",
      "licenseUrl": "https://www.si.edu/openaccess",
      "attribution": "Gathering of Buddhas and Bodhisattvas (relief), National Museum of Asian Art (Freer), F1921.1. Smithsonian Open Access (CC0)."
    }
  },
  "wc-forme-sortant-de-la-matiere": {
    "url": "/models/sourced/wc-forme-sortant-de-la-matiere/wc-forme-sortant-de-la-matiere.glb",
    "lod1": "/models/sourced/wc-forme-sortant-de-la-matiere/wc-forme-sortant-de-la-matiere.lod1.glb",
    "bbox": [
      -0.1934,
      0,
      -0.1727,
      0.1934,
      0.5,
      0.1727
    ],
    "tris": 5e4,
    "finish": "grey-clay",
    "role": "hero",
    "credit": {
      "title": "La forme sortant de la matiere (Paul Le Goff)",
      "author": "Paul Le Goff",
      "source": "https://commons.wikimedia.org/wiki/File:489_-_La_forme_sortant_de_la_mati%C3%A8re.stl",
      "license": "PD",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Commons:Licensing",
      "attribution": "La forme sortant de la matiere (Paul Le Goff) — Paul Le Goff, via Wikimedia Commons (Public domain)"
    }
  },
  "wc-revolved-vase-001": {
    "url": "/models/sourced/wc-revolved-vase-001/wc-revolved-vase-001.glb",
    "lod1": "/models/sourced/wc-revolved-vase-001/wc-revolved-vase-001.lod1.glb",
    "bbox": [
      -0.1354,
      0,
      -0.1354,
      0.1354,
      0.35,
      0.1354
    ],
    "tris": 25e3,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Revolved vase 001 (PantheraLeo1359531)",
      "author": "PantheraLeo1359531",
      "source": "https://commons.wikimedia.org/wiki/File:3D-Modell_Vase_20220520_001.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Revolved vase 001 (PantheraLeo1359531) — PantheraLeo1359531, via Wikimedia Commons (CC0)"
    }
  },
  "ph-planter-pot-clay": {
    "url": "/models/sourced/ph-planter-pot-clay/ph-planter-pot-clay.glb",
    "lod1": "/models/sourced/ph-planter-pot-clay/ph-planter-pot-clay.lod1.glb",
    "bbox": [
      -0.1319,
      0,
      -0.1306,
      0.1319,
      0.22,
      0.1306
    ],
    "tris": 3080,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Planter Pot Clay",
      "author": "Amal Kumar",
      "source": "https://polyhaven.com/a/planter_pot_clay",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Planter Pot Clay by Amal Kumar — Poly Haven (CC0)"
    }
  },
  "ph-ceramic-pot": {
    "url": "/models/sourced/ph-ceramic-pot/ph-ceramic-pot.glb",
    "lod1": "/models/sourced/ph-ceramic-pot/ph-ceramic-pot.lod1.glb",
    "bbox": [
      -0.3267,
      0,
      -0.2498,
      0.3267,
      0.37,
      0.2498
    ],
    "tris": 3592,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Ceramic Pot",
      "author": "Aron Łyczek",
      "source": "https://polyhaven.com/a/ceramic_pot",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Ceramic Pot by Aron Łyczek — Poly Haven (CC0)"
    }
  },
  "ph-namaqualand-cliff-01": {
    "url": "/models/sourced/ph-namaqualand-cliff-01/ph-namaqualand-cliff-01.glb",
    "lod1": "/models/sourced/ph-namaqualand-cliff-01/ph-namaqualand-cliff-01.lod1.glb",
    "bbox": [
      -5.4236,
      -2e-4,
      -2.8758,
      5.4236,
      6.4981,
      2.8731
    ],
    "tris": 19991,
    "finish": "asis",
    "role": "rock",
    "credit": {
      "title": "Namaqualand Cliff 01",
      "author": "Jenelle van Heerden, Rico Cilliers",
      "source": "https://polyhaven.com/a/namaqualand_cliff_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Namaqualand Cliff 01 by Jenelle van Heerden, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-rock-face-01": {
    "url": "/models/sourced/ph-rock-face-01/ph-rock-face-01.glb",
    "lod1": "/models/sourced/ph-rock-face-01/ph-rock-face-01.lod1.glb",
    "bbox": [
      -4.517,
      3e-4,
      -3.4903,
      4.517,
      6.4997,
      3.4903
    ],
    "tris": 2e4,
    "finish": "asis",
    "role": "rock",
    "credit": {
      "title": "Rock Face 01",
      "author": "Dario Barresi",
      "source": "https://polyhaven.com/a/rock_face_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Rock Face 01 by Dario Barresi — Poly Haven (CC0)"
    }
  },
  "ph-namaqualand-boulder-03": {
    "url": "/models/sourced/ph-namaqualand-boulder-03/ph-namaqualand-boulder-03.glb",
    "lod1": "/models/sourced/ph-namaqualand-boulder-03/ph-namaqualand-boulder-03.lod1.glb",
    "bbox": [
      -1.2035,
      0,
      -1.5327,
      1.2035,
      1.4732,
      1.5326
    ],
    "tris": 19994,
    "finish": "asis",
    "role": "rock",
    "credit": {
      "title": "Namaqualand Boulder 03",
      "author": "Jenelle van Heerden, Dario Barresi",
      "source": "https://polyhaven.com/a/namaqualand_boulder_03",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Namaqualand Boulder 03 by Jenelle van Heerden, Dario Barresi — Poly Haven (CC0)"
    }
  },
  "ph-namaqualand-boulder-04": {
    "url": "/models/sourced/ph-namaqualand-boulder-04/ph-namaqualand-boulder-04.glb",
    "lod1": "/models/sourced/ph-namaqualand-boulder-04/ph-namaqualand-boulder-04.lod1.glb",
    "bbox": [
      -1.2571,
      0,
      -1.2482,
      1.2611,
      1.8978,
      1.2482
    ],
    "tris": 2e4,
    "finish": "asis",
    "role": "rock",
    "credit": {
      "title": "Namaqualand Boulder 04",
      "author": "Jenelle van Heerden",
      "source": "https://polyhaven.com/a/namaqualand_boulder_04",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Namaqualand Boulder 04 by Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-namaqualand-boulder-05": {
    "url": "/models/sourced/ph-namaqualand-boulder-05/ph-namaqualand-boulder-05.glb",
    "lod1": "/models/sourced/ph-namaqualand-boulder-05/ph-namaqualand-boulder-05.lod1.glb",
    "bbox": [
      -0.682,
      0,
      -0.374,
      0.682,
      0.5383,
      0.374
    ],
    "tris": 19992,
    "finish": "asis",
    "role": "rock",
    "credit": {
      "title": "Namaqualand Boulder 05",
      "author": "Jenelle van Heerden, Dario Barresi",
      "source": "https://polyhaven.com/a/namaqualand_boulder_05",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Namaqualand Boulder 05 by Jenelle van Heerden, Dario Barresi — Poly Haven (CC0)"
    }
  },
  "ph-namaqualand-rocks-01": {
    "url": "/models/sourced/ph-namaqualand-rocks-01/ph-namaqualand-rocks-01.glb",
    "lod1": "/models/sourced/ph-namaqualand-rocks-01/ph-namaqualand-rocks-01.lod1.glb",
    "bbox": [
      -0.1134,
      0,
      -0.1085,
      0.1134,
      0.1525,
      0.1085
    ],
    "tris": 8e3,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Namaqualand Rocks 01",
      "author": "Greg Zaal, Jenelle van Heerden",
      "source": "https://polyhaven.com/a/namaqualand_rocks_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Namaqualand Rocks 01 by Greg Zaal, Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-rock-07": {
    "url": "/models/sourced/ph-rock-07/ph-rock-07.glb",
    "lod1": "/models/sourced/ph-rock-07/ph-rock-07.lod1.glb",
    "bbox": [
      -0.0844,
      0,
      -0.1601,
      0.0844,
      0.1437,
      0.1601
    ],
    "tris": 8e3,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Rock 07",
      "author": "Jenelle van Heerden",
      "source": "https://polyhaven.com/a/rock_07",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Rock 07 by Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-rock-09": {
    "url": "/models/sourced/ph-rock-09/ph-rock-09.glb",
    "lod1": "/models/sourced/ph-rock-09/ph-rock-09.lod1.glb",
    "bbox": [
      -0.037,
      1e-4,
      -0.0723,
      0.037,
      0.0329,
      0.0723
    ],
    "tris": 8e3,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Rock 09",
      "author": "Jenelle van Heerden",
      "source": "https://polyhaven.com/a/rock_09",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Rock 09 by Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-searsia-lucida": {
    "url": "/models/sourced/ph-searsia-lucida/ph-searsia-lucida.glb",
    "lod1": "/models/sourced/ph-searsia-lucida/ph-searsia-lucida.lod1.glb",
    "bbox": [
      -0.903,
      0,
      -0.9828,
      0.903,
      2.3315,
      0.9687
    ],
    "tris": 29826,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Searsia Lucida",
      "author": "James Ray Cock, Jenelle van Heerden",
      "source": "https://polyhaven.com/a/searsia_lucida",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Searsia Lucida by James Ray Cock, Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-searsia-lucida-b": {
    "url": "/models/sourced/ph-searsia-lucida-b/ph-searsia-lucida-b.glb",
    "lod1": "/models/sourced/ph-searsia-lucida-b/ph-searsia-lucida-b.lod1.glb",
    "bbox": [
      -0.7189,
      0,
      -0.7524,
      0.7306,
      1.9941,
      0.7619
    ],
    "tris": 29085,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Searsia Lucida",
      "author": "James Ray Cock, Jenelle van Heerden",
      "source": "https://polyhaven.com/a/searsia_lucida",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Searsia Lucida by James Ray Cock, Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-searsia-lucida-c": {
    "url": "/models/sourced/ph-searsia-lucida-c/ph-searsia-lucida-c.glb",
    "lod1": "/models/sourced/ph-searsia-lucida-c/ph-searsia-lucida-c.lod1.glb",
    "bbox": [
      -0.7545,
      0,
      -0.6024,
      0.7545,
      1.6782,
      0.6247
    ],
    "tris": 29460,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Searsia Lucida",
      "author": "James Ray Cock, Jenelle van Heerden",
      "source": "https://polyhaven.com/a/searsia_lucida",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Searsia Lucida by James Ray Cock, Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-quiver-tree-01": {
    "url": "/models/sourced/ph-quiver-tree-01/ph-quiver-tree-01.glb",
    "lod1": "/models/sourced/ph-quiver-tree-01/ph-quiver-tree-01.lod1.glb",
    "bbox": [
      -0.5907,
      0,
      -0.4836,
      0.5905,
      2.7154,
      0.4841
    ],
    "tris": 29995,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Quiver Tree 01",
      "author": "James Ray Cock, Dario Barresi, Rico Cilliers",
      "source": "https://polyhaven.com/a/quiver_tree_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Quiver Tree 01 by James Ray Cock, Dario Barresi, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-shrub-02": {
    "url": "/models/sourced/ph-shrub-02/ph-shrub-02.glb",
    "lod1": "/models/sourced/ph-shrub-02/ph-shrub-02.lod1.glb",
    "bbox": [
      -0.656,
      0,
      -0.8205,
      0.656,
      1.689,
      0.8205
    ],
    "tris": 7590,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Shrub 02",
      "author": "Rico Cilliers",
      "source": "https://polyhaven.com/a/shrub_02",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Shrub 02 by Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-shrub-03": {
    "url": "/models/sourced/ph-shrub-03/ph-shrub-03.glb",
    "lod1": "/models/sourced/ph-shrub-03/ph-shrub-03.lod1.glb",
    "bbox": [
      -0.1003,
      0,
      -0.0756,
      0.1003,
      0.4028,
      0.0756
    ],
    "tris": 2385,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Shrub 03",
      "author": "Rico Cilliers",
      "source": "https://polyhaven.com/a/shrub_03",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Shrub 03 by Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-shrub-04": {
    "url": "/models/sourced/ph-shrub-04/ph-shrub-04.glb",
    "lod1": "/models/sourced/ph-shrub-04/ph-shrub-04.lod1.glb",
    "bbox": [
      -0.2918,
      0,
      -0.073,
      0.2918,
      0.2192,
      0.073
    ],
    "tris": 7899,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Shrub 04",
      "author": "Rico Cilliers",
      "source": "https://polyhaven.com/a/shrub_04",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Shrub 04 by Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-wild-rooibos-bush": {
    "url": "/models/sourced/ph-wild-rooibos-bush/ph-wild-rooibos-bush.glb",
    "lod1": "/models/sourced/ph-wild-rooibos-bush/ph-wild-rooibos-bush.lod1.glb",
    "bbox": [
      -0.3483,
      0,
      -0.4215,
      0.3483,
      0.5393,
      0.4217
    ],
    "tris": 7975,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wild Rooibos Bush",
      "author": "James Ray Cock, Jenelle van Heerden",
      "source": "https://polyhaven.com/a/wild_rooibos_bush",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wild Rooibos Bush by James Ray Cock, Jenelle van Heerden — Poly Haven (CC0)"
    }
  },
  "ph-periwinkle-plant": {
    "url": "/models/sourced/ph-periwinkle-plant/ph-periwinkle-plant.glb",
    "lod1": "/models/sourced/ph-periwinkle-plant/ph-periwinkle-plant.lod1.glb",
    "bbox": [
      -0.1156,
      0,
      -0.1124,
      0.1156,
      0.4107,
      0.1124
    ],
    "tris": 7999,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Periwinkle Plant",
      "author": "Amal Kumar",
      "source": "https://polyhaven.com/a/periwinkle_plant",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Periwinkle Plant by Amal Kumar — Poly Haven (CC0)"
    }
  },
  "ph-fern-02": {
    "url": "/models/sourced/ph-fern-02/ph-fern-02.glb",
    "lod1": "/models/sourced/ph-fern-02/ph-fern-02.lod1.glb",
    "bbox": [
      -0.4949,
      0,
      -0.4468,
      0.4949,
      0.4277,
      0.4468
    ],
    "tris": 2384,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Fern 02",
      "author": "Rob Tuytel, Rico Cilliers",
      "source": "https://polyhaven.com/a/fern_02",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Fern 02 by Rob Tuytel, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-calathea-orbifolia-01": {
    "url": "/models/sourced/ph-calathea-orbifolia-01/ph-calathea-orbifolia-01.glb",
    "lod1": "/models/sourced/ph-calathea-orbifolia-01/ph-calathea-orbifolia-01.lod1.glb",
    "bbox": [
      -0.3003,
      0,
      -0.2628,
      0.3003,
      0.4243,
      0.2628
    ],
    "tris": 5904,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Calathea Orbifolia 01",
      "author": "Rob Tuytel, Rico Cilliers",
      "source": "https://polyhaven.com/a/calathea_orbifolia_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Calathea Orbifolia 01 by Rob Tuytel, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-anthurium-botany-01": {
    "url": "/models/sourced/ph-anthurium-botany-01/ph-anthurium-botany-01.glb",
    "lod1": "/models/sourced/ph-anthurium-botany-01/ph-anthurium-botany-01.lod1.glb",
    "bbox": [
      -0.378,
      11e-4,
      -0.2858,
      0.3783,
      0.4717,
      0.2858
    ],
    "tris": 8e3,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Anthurium Botany 01",
      "author": "Rob Tuytel, Rico Cilliers",
      "source": "https://polyhaven.com/a/anthurium_botany_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Anthurium Botany 01 by Rob Tuytel, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "wc-hotei-water-basin": {
    "url": "/models/sourced/wc-hotei-water-basin/wc-hotei-water-basin.glb",
    "lod1": "/models/sourced/wc-hotei-water-basin/wc-hotei-water-basin.lod1.glb",
    "bbox": [
      -0.5592,
      0,
      -0.5072,
      0.5592,
      1,
      0.5072
    ],
    "tris": 24999,
    "finish": "stone",
    "role": "display",
    "credit": {
      "title": "Water basin of Hotei, Ana-Hachimangu (Tokyo)",
      "author": "Asanagi",
      "source": "https://commons.wikimedia.org/wiki/File:Ana-Hachimangu_water_basin_of_Hotei_2024-04-25.stl",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "attribution": "Water basin of Hotei, Ana-Hachimangu (Tokyo) — Asanagi, via Wikimedia Commons (CC0)"
    }
  },
  "ph-stone-fire-pit": {
    "url": "/models/sourced/ph-stone-fire-pit/ph-stone-fire-pit.glb",
    "lod1": "/models/sourced/ph-stone-fire-pit/ph-stone-fire-pit.lod1.glb",
    "bbox": [
      -0.7242,
      0,
      -0.7166,
      0.7242,
      0.3883,
      0.7166
    ],
    "tris": 3887,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Stone Fire Pit",
      "author": "Sebastian Platen",
      "source": "https://polyhaven.com/a/stone_fire_pit",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Stone Fire Pit by Sebastian Platen — Poly Haven (CC0)"
    }
  },
  "ph-wooden-bucket-01": {
    "url": "/models/sourced/ph-wooden-bucket-01/ph-wooden-bucket-01.glb",
    "lod1": "/models/sourced/ph-wooden-bucket-01/ph-wooden-bucket-01.lod1.glb",
    "bbox": [
      -0.1835,
      0,
      -0.1711,
      0.1835,
      0.5499,
      0.1711
    ],
    "tris": 5116,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wooden Bucket 01",
      "author": "James Ray Cock",
      "source": "https://polyhaven.com/a/wooden_bucket_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wooden Bucket 01 by James Ray Cock — Poly Haven (CC0)"
    }
  },
  "ph-wicker-basket-01": {
    "url": "/models/sourced/ph-wicker-basket-01/ph-wicker-basket-01.glb",
    "lod1": "/models/sourced/ph-wicker-basket-01/ph-wicker-basket-01.lod1.glb",
    "bbox": [
      -0.1914,
      0,
      -0.1464,
      0.1916,
      0.1174,
      0.1475
    ],
    "tris": 8e3,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wicker Basket 01",
      "author": "Kuutti Siitonen",
      "source": "https://polyhaven.com/a/wicker_basket_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wicker Basket 01 by Kuutti Siitonen — Poly Haven (CC0)"
    }
  },
  "ph-trowel-01": {
    "url": "/models/sourced/ph-trowel-01/ph-trowel-01.glb",
    "lod1": "/models/sourced/ph-trowel-01/ph-trowel-01.lod1.glb",
    "bbox": [
      -0.0496,
      0,
      -0.1734,
      0.0496,
      0.1026,
      0.1734
    ],
    "tris": 5242,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Trowel 01",
      "author": "Satyaki Mandal",
      "source": "https://polyhaven.com/a/trowel_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Trowel 01 by Satyaki Mandal — Poly Haven (CC0)"
    }
  },
  "ph-wooden-spoon": {
    "url": "/models/sourced/ph-wooden-spoon/ph-wooden-spoon.glb",
    "lod1": "/models/sourced/ph-wooden-spoon/ph-wooden-spoon.lod1.glb",
    "bbox": [
      -0.0433,
      0,
      -0.1388,
      0.0433,
      0.0251,
      0.1388
    ],
    "tris": 6576,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wooden Spoon",
      "author": "Ronnie Barter",
      "source": "https://polyhaven.com/a/wooden_spoon",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wooden Spoon by Ronnie Barter — Poly Haven (CC0)"
    }
  },
  "ph-folding-wooden-stool": {
    "url": "/models/sourced/ph-folding-wooden-stool/ph-folding-wooden-stool.glb",
    "lod1": "/models/sourced/ph-folding-wooden-stool/ph-folding-wooden-stool.lod1.glb",
    "bbox": [
      -0.2639,
      0,
      -0.2735,
      0.2639,
      0.442,
      0.2735
    ],
    "tris": 6324,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Folding Wooden Stool",
      "author": "Ulan Cabanilla",
      "source": "https://polyhaven.com/a/folding_wooden_stool",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Folding Wooden Stool by Ulan Cabanilla — Poly Haven (CC0)"
    }
  },
  "ph-wooden-stool-01": {
    "url": "/models/sourced/ph-wooden-stool-01/ph-wooden-stool-01.glb",
    "lod1": "/models/sourced/ph-wooden-stool-01/ph-wooden-stool-01.lod1.glb",
    "bbox": [
      -0.2127,
      0,
      -0.2212,
      0.2127,
      0.4373,
      0.2212
    ],
    "tris": 8e3,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wooden Stool 01",
      "author": "Kuutti Siitonen",
      "source": "https://polyhaven.com/a/wooden_stool_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wooden Stool 01 by Kuutti Siitonen — Poly Haven (CC0)"
    }
  },
  "ph-round-wooden-table-01": {
    "url": "/models/sourced/ph-round-wooden-table-01/ph-round-wooden-table-01.glb",
    "lod1": "/models/sourced/ph-round-wooden-table-01/ph-round-wooden-table-01.lod1.glb",
    "bbox": [
      -0.6997,
      0,
      -0.6997,
      0.6997,
      1.005,
      0.6997
    ],
    "tris": 7998,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Round Wooden Table 01",
      "author": "Ulan Cabanilla",
      "source": "https://polyhaven.com/a/round_wooden_table_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Round Wooden Table 01 by Ulan Cabanilla — Poly Haven (CC0)"
    }
  },
  "ph-wooden-bookshelf-worn": {
    "url": "/models/sourced/ph-wooden-bookshelf-worn/ph-wooden-bookshelf-worn.glb",
    "lod1": "/models/sourced/ph-wooden-bookshelf-worn/ph-wooden-bookshelf-worn.lod1.glb",
    "bbox": [
      -0.687,
      0,
      -0.2907,
      0.687,
      2.0634,
      0.2907
    ],
    "tris": 7999,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wooden Bookshelf Worn",
      "author": "Ulan Cabanilla",
      "source": "https://polyhaven.com/a/wooden_bookshelf_worn",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wooden Bookshelf Worn by Ulan Cabanilla — Poly Haven (CC0)"
    }
  },
  "ph-book-encyclopedia-set-01": {
    "url": "/models/sourced/ph-book-encyclopedia-set-01/ph-book-encyclopedia-set-01.glb",
    "lod1": "/models/sourced/ph-book-encyclopedia-set-01/ph-book-encyclopedia-set-01.lod1.glb",
    "bbox": [
      -0.104,
      0,
      -0.0815,
      0.104,
      0.2374,
      0.0815
    ],
    "tris": 24997,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Book Encyclopedia Set 01",
      "author": "John Malcolm",
      "source": "https://polyhaven.com/a/book_encyclopedia_set_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Book Encyclopedia Set 01 by John Malcolm — Poly Haven (CC0)"
    }
  },
  "ph-wooden-display-shelves-01": {
    "url": "/models/sourced/ph-wooden-display-shelves-01/ph-wooden-display-shelves-01.glb",
    "lod1": "/models/sourced/ph-wooden-display-shelves-01/ph-wooden-display-shelves-01.lod1.glb",
    "bbox": [
      -0.1857,
      0,
      -0.5389,
      0.1857,
      1.5562,
      0.5389
    ],
    "tris": 3174,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Wooden Display Shelves 01",
      "author": "James Ray Cock",
      "source": "https://polyhaven.com/a/wooden_display_shelves_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Wooden Display Shelves 01 by James Ray Cock — Poly Haven (CC0)"
    }
  },
  "ph-brass-diya-lantern": {
    "url": "/models/sourced/ph-brass-diya-lantern/ph-brass-diya-lantern.glb",
    "lod1": "/models/sourced/ph-brass-diya-lantern/ph-brass-diya-lantern.lod1.glb",
    "bbox": [
      -0.0615,
      0,
      -0.0615,
      0.0615,
      0.3807,
      0.0615
    ],
    "tris": 8022,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Brass Diya Lantern",
      "author": "Bhargav Kubal",
      "source": "https://polyhaven.com/a/brass_diya_lantern",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Brass Diya Lantern by Bhargav Kubal — Poly Haven (CC0)"
    }
  },
  "ph-lantern-01": {
    "url": "/models/sourced/ph-lantern-01/ph-lantern-01.glb",
    "lod1": "/models/sourced/ph-lantern-01/ph-lantern-01.lod1.glb",
    "bbox": [
      -0.0609,
      2e-4,
      -0.0485,
      0.061,
      0.294,
      0.0485
    ],
    "tris": 7999,
    "finish": "asis",
    "role": "dressing",
    "credit": {
      "title": "Lantern 01",
      "author": "Rajil Jose Macatangay",
      "source": "https://polyhaven.com/a/Lantern_01",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Lantern 01 by Rajil Jose Macatangay — Poly Haven (CC0)"
    }
  },
  "ph-jacaranda-tree": {
    "url": "/models/sourced/ph-jacaranda-tree/ph-jacaranda-tree.glb",
    "lod1": "/models/sourced/ph-jacaranda-tree/ph-jacaranda-tree.lod1.glb",
    "bbox": [
      -6.993,
      2e-4,
      -5.3172,
      7.3465,
      11.4636,
      5.6316
    ],
    "tris": 74492,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Jacaranda Tree",
      "author": "Rob Tuytel, Rico Cilliers",
      "source": "https://polyhaven.com/a/jacaranda_tree",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Jacaranda Tree by Rob Tuytel, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-island-tree-02": {
    "url": "/models/sourced/ph-island-tree-02/ph-island-tree-02.glb",
    "lod1": "/models/sourced/ph-island-tree-02/ph-island-tree-02.lod1.glb",
    "bbox": [
      -2.1039,
      58e-4,
      -1.9882,
      2.0097,
      3.4334,
      2.0364
    ],
    "tris": 50076,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Island Tree 02",
      "author": "Rob Tuytel, Rico Cilliers",
      "source": "https://polyhaven.com/a/island_tree_02",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Island Tree 02 by Rob Tuytel, Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "ph-tree-small-02": {
    "url": "/models/sourced/ph-tree-small-02/ph-tree-small-02.glb",
    "lod1": "/models/sourced/ph-tree-small-02/ph-tree-small-02.lod1.glb",
    "bbox": [
      -1.5024,
      1e-4,
      -2.1316,
      1.4608,
      4.5563,
      2.121
    ],
    "tris": 53481,
    "finish": "asis",
    "role": "tree",
    "credit": {
      "title": "Tree Small 02",
      "author": "Rico Cilliers",
      "source": "https://polyhaven.com/a/tree_small_02",
      "license": "CC0",
      "licenseUrl": "https://polyhaven.com/license",
      "attribution": "Tree Small 02 by Rico Cilliers — Poly Haven (CC0)"
    }
  },
  "hm-medieval-storage-jar": {
    "url": "/models/sourced/hm-medieval-storage-jar/hm-medieval-storage-jar.glb",
    "lod1": "/models/sourced/hm-medieval-storage-jar/hm-medieval-storage-jar.lod1.glb",
    "bbox": [
      -0.236,
      0,
      -0.2348,
      0.236,
      0.636,
      0.2348
    ],
    "tris": 194592,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Medieval Pottery Storage Jar (HCM 271)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18947384",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Medieval Pottery Storage Jar (HCM 271) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-si-satchanalai-lidded-jar": {
    "url": "/models/sourced/hm-si-satchanalai-lidded-jar/hm-si-satchanalai-lidded-jar.glb",
    "lod1": "/models/sourced/hm-si-satchanalai-lidded-jar/hm-si-satchanalai-lidded-jar.lod1.glb",
    "bbox": [
      -0.055,
      0,
      -0.0554,
      0.055,
      0.175,
      0.0554
    ],
    "tris": 24988,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Si Satchanalai ware jar with lid (DG 058)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18946802",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Si Satchanalai ware jar with lid (DG 058) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-crackleware-jar": {
    "url": "/models/sourced/hm-crackleware-jar/hm-crackleware-jar.glb",
    "lod1": "/models/sourced/hm-crackleware-jar/hm-crackleware-jar.lod1.glb",
    "bbox": [
      -0.0582,
      0,
      -0.0579,
      0.0582,
      0.1059,
      0.058
    ],
    "tris": 14956,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Crackleware Jar (DG 062)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18948612",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Crackleware Jar (DG 062) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-green-glazed-pot": {
    "url": "/models/sourced/hm-green-glazed-pot/hm-green-glazed-pot.glb",
    "lod1": "/models/sourced/hm-green-glazed-pot/hm-green-glazed-pot.lod1.glb",
    "bbox": [
      -0.0604,
      0,
      -0.0616,
      0.0604,
      0.13,
      0.0616
    ],
    "tris": 19999,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Green glazed pot (CG 027)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18947948",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Green glazed pot (CG 027) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-green-glaze-lugged-jar": {
    "url": "/models/sourced/hm-green-glaze-lugged-jar/hm-green-glaze-lugged-jar.glb",
    "lod1": "/models/sourced/hm-green-glaze-lugged-jar/hm-green-glaze-lugged-jar.lod1.glb",
    "bbox": [
      -0.1027,
      0,
      -0.1027,
      0.1027,
      0.2,
      0.1027
    ],
    "tris": 24993,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Pottery Jar (HCM 264)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18947037",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Pottery Jar (HCM 264) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-earthenware-pot-blue-speckle": {
    "url": "/models/sourced/hm-earthenware-pot-blue-speckle/hm-earthenware-pot-blue-speckle.glb",
    "lod1": "/models/sourced/hm-earthenware-pot-blue-speckle/hm-earthenware-pot-blue-speckle.lod1.glb",
    "bbox": [
      -0.0826,
      0,
      -0.0838,
      0.0826,
      0.172,
      0.0838
    ],
    "tris": 24986,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Earthenware Pot (MG 136)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18948379",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Earthenware Pot (MG 136) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-ceramic-kundika": {
    "url": "/models/sourced/hm-ceramic-kundika/hm-ceramic-kundika.glb",
    "lod1": "/models/sourced/hm-ceramic-kundika/hm-ceramic-kundika.lod1.glb",
    "bbox": [
      -0.0677,
      0,
      -0.0701,
      0.0677,
      0.262,
      0.0701
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Ceramic Kundika (or ritual ewer) (MG 138)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18948907",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Ceramic Kundika (or ritual ewer) (MG 138) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-pottery-mug": {
    "url": "/models/sourced/hm-pottery-mug/hm-pottery-mug.glb",
    "lod1": "/models/sourced/hm-pottery-mug/hm-pottery-mug.lod1.glb",
    "bbox": [
      -0.0481,
      0,
      -0.0454,
      0.0481,
      0.19,
      0.0453
    ],
    "tris": 24986,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Pottery Vessel or Mug (HCM 254)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18947009",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Pottery Vessel or Mug (HCM 254) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-raqqa-ware-bowl": {
    "url": "/models/sourced/hm-raqqa-ware-bowl/hm-raqqa-ware-bowl.glb",
    "lod1": "/models/sourced/hm-raqqa-ware-bowl/hm-raqqa-ware-bowl.lod1.glb",
    "bbox": [
      -0.0873,
      1e-4,
      -0.0881,
      0.0874,
      0.089,
      0.0882
    ],
    "tris": 14916,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Raqqa-ware Style Bowl (MG 130)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18946970",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Raqqa-ware Style Bowl (MG 130) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-replica-beaker-pit-fired": {
    "url": "/models/sourced/hm-replica-beaker-pit-fired/hm-replica-beaker-pit-fired.glb",
    "lod1": "/models/sourced/hm-replica-beaker-pit-fired/hm-replica-beaker-pit-fired.lod1.glb",
    "bbox": [
      -0.064,
      0,
      -0.065,
      0.064,
      0.1798,
      0.065
    ],
    "tris": 20253,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Replica Beaker Pot-Fired",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18946920",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Replica Beaker Pot-Fired — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-japanese-coiled-tea-bowl": {
    "url": "/models/sourced/hm-japanese-coiled-tea-bowl/hm-japanese-coiled-tea-bowl.glb",
    "lod1": "/models/sourced/hm-japanese-coiled-tea-bowl/hm-japanese-coiled-tea-bowl.lod1.glb",
    "bbox": [
      -0.0404,
      0,
      -0.0396,
      0.0404,
      0.0709,
      0.0394
    ],
    "tris": 14980,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Japanese Ceramic Coiled Tea Bowl (DG 059)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18947632",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Japanese Ceramic Coiled Tea Bowl (DG 059) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-tripartite-bowl-food-vessel": {
    "url": "/models/sourced/hm-tripartite-bowl-food-vessel/hm-tripartite-bowl-food-vessel.glb",
    "lod1": "/models/sourced/hm-tripartite-bowl-food-vessel/hm-tripartite-bowl-food-vessel.lod1.glb",
    "bbox": [
      -0.0781,
      0,
      -0.0778,
      0.078,
      0.1537,
      0.078
    ],
    "tris": 20832,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Tripartite Bowl Food Vessel (HCA 608)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18946587",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Tripartite Bowl Food Vessel (HCA 608) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-incised-groove-food-vessel": {
    "url": "/models/sourced/hm-incised-groove-food-vessel/hm-incised-groove-food-vessel.glb",
    "lod1": "/models/sourced/hm-incised-groove-food-vessel/hm-incised-groove-food-vessel.lod1.glb",
    "bbox": [
      -0.0764,
      1e-4,
      -0.0765,
      0.0766,
      0.1297,
      0.0763
    ],
    "tris": 19991,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Incised-groove Vase 'Food Vessel' (HCA 609)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18947815",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Incised-groove Vase 'Food Vessel' (HCA 609) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "hm-bronze-age-cinerary-urn": {
    "url": "/models/sourced/hm-bronze-age-cinerary-urn/hm-bronze-age-cinerary-urn.glb",
    "lod1": "/models/sourced/hm-bronze-age-cinerary-urn/hm-bronze-age-cinerary-urn.lod1.glb",
    "bbox": [
      -0.1755,
      2e-4,
      -0.1753,
      0.1755,
      0.3229,
      0.1754
    ],
    "tris": 24794,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Cinerary Urn (HCA 610)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18948784",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Cinerary Urn (HCA 610) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "si-jar-made-by-dave": {
    "url": "/models/sourced/si-jar-made-by-dave/si-jar-made-by-dave.glb",
    "lod1": "/models/sourced/si-jar-made-by-dave/si-jar-made-by-dave.lod1.glb",
    "bbox": [
      -0.2302,
      0,
      -0.2294,
      0.2301,
      0.5248,
      0.2294
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": 'Jar Made by "Dave" (NMAH 1996.0344.01)',
      "author": "Smithsonian Institution (NMAH)",
      "source": "https://3d-api.si.edu/voyager/3d_package:fc2bca6b-1f44-4d2c-a1b9-713a33ee0596",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": 'Jar Made by "Dave" (NMAH 1996.0344.01) — National Museum of American History, Smithsonian, via Smithsonian 3D (CC0)'
    }
  },
  "cma-nupe-water-transport-jar": {
    "url": "/models/sourced/cma-nupe-water-transport-jar/cma-nupe-water-transport-jar.glb",
    "lod1": "/models/sourced/cma-nupe-water-transport-jar/cma-nupe-water-transport-jar.lod1.glb",
    "bbox": [
      -0.1777,
      0,
      -0.1789,
      0.1777,
      0.369,
      0.1789
    ],
    "tris": 24998,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Water Transport Jar (1995.210)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1995.210",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Water Transport Jar (1995.210) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-jomon-deep-vessel": {
    "url": "/models/sourced/cma-jomon-deep-vessel/cma-jomon-deep-vessel.glb",
    "lod1": "/models/sourced/cma-jomon-deep-vessel/cma-jomon-deep-vessel.lod1.glb",
    "bbox": [
      -0.1709,
      1e-4,
      -0.174,
      0.1709,
      0.4469,
      0.1742
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Deep Vessel (1998.32)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1998.32",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Deep Vessel (1998.32) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-shigaraki-ash-glazed-storage-jar": {
    "url": "/models/sourced/cma-shigaraki-ash-glazed-storage-jar/cma-shigaraki-ash-glazed-storage-jar.glb",
    "lod1": "/models/sourced/cma-shigaraki-ash-glazed-storage-jar/cma-shigaraki-ash-glazed-storage-jar.lod1.glb",
    "bbox": [
      -0.2064,
      0,
      -0.2018,
      0.2064,
      0.457,
      0.2018
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Storage Jar (Shigaraki ware) (1973.18)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1973.18",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Storage Jar (Shigaraki ware) (1973.18) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-tamba-storage-jar": {
    "url": "/models/sourced/cma-tamba-storage-jar/cma-tamba-storage-jar.glb",
    "lod1": "/models/sourced/cma-tamba-storage-jar/cma-tamba-storage-jar.lod1.glb",
    "bbox": [
      -0.1938,
      0,
      -0.1957,
      0.1938,
      0.45,
      0.1957
    ],
    "tris": 24999,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Storage Jar: Tamba Ware (2002.66)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/2002.66",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Storage Jar: Tamba Ware (2002.66) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-echizen-storage-jar": {
    "url": "/models/sourced/cma-echizen-storage-jar/cma-echizen-storage-jar.glb",
    "lod1": "/models/sourced/cma-echizen-storage-jar/cma-echizen-storage-jar.lod1.glb",
    "bbox": [
      -0.2329,
      0,
      -0.2378,
      0.2329,
      0.4979,
      0.2377
    ],
    "tris": 24996,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Storage Jar, Echizen Ware (1989.70)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1989.70",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Storage Jar, Echizen Ware (1989.70) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-vietnamese-covered-jar": {
    "url": "/models/sourced/cma-vietnamese-covered-jar/cma-vietnamese-covered-jar.glb",
    "lod1": "/models/sourced/cma-vietnamese-covered-jar/cma-vietnamese-covered-jar.lod1.glb",
    "bbox": [
      -0.1111,
      0,
      -0.1102,
      0.1111,
      0.23,
      0.1102
    ],
    "tris": 25002,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Covered Jar (1998.285)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1998.285",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Covered Jar (1998.285) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-nasca-painted-vase": {
    "url": "/models/sourced/cma-nasca-painted-vase/cma-nasca-painted-vase.glb",
    "lod1": "/models/sourced/cma-nasca-painted-vase/cma-nasca-painted-vase.lod1.glb",
    "bbox": [
      -0.0708,
      0,
      -0.0703,
      0.0708,
      0.194,
      0.0703
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Vase with Trophy-heads and Warriors (1930.728)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1930.728",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Vase with Trophy-heads and Warriors (1930.728) — Cleveland Museum of Art (CC0)"
    }
  },
  "hm-syro-hittite-horse-rider": {
    "url": "/models/sourced/hm-syro-hittite-horse-rider/hm-syro-hittite-horse-rider.glb",
    "lod1": "/models/sourced/hm-syro-hittite-horse-rider/hm-syro-hittite-horse-rider.lod1.glb",
    "bbox": [
      -0.028,
      0,
      -0.0176,
      0.028,
      0.077,
      0.0176
    ],
    "tris": 14985,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Syro Hittite Figurine of a Horse and Rider (MG 139/001)",
      "author": "The Hunt Museum",
      "source": "https://zenodo.org/records/18946635",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Syro Hittite Figurine of a Horse and Rider (MG 139/001) — The Hunt Museum, Limerick, Ireland, via Zenodo (CC BY 4.0)"
    }
  },
  "cma-gandhara-procession-relief": {
    "url": "/models/sourced/cma-gandhara-procession-relief/cma-gandhara-procession-relief.glb",
    "lod1": "/models/sourced/cma-gandhara-procession-relief/cma-gandhara-procession-relief.lod1.glb",
    "bbox": [
      -0.265,
      1e-4,
      -0.0308,
      0.265,
      0.1795,
      0.0307
    ],
    "tris": 59995,
    "finish": "asis",
    "role": "hero",
    "credit": {
      "title": "Procession of Non-Buddhists (1930.328.3)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1930.328.3",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Procession of Non-Buddhists (1930.328.3) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-gandhara-dancers-musicians-relief": {
    "url": "/models/sourced/cma-gandhara-dancers-musicians-relief/cma-gandhara-dancers-musicians-relief.glb",
    "lod1": "/models/sourced/cma-gandhara-dancers-musicians-relief/cma-gandhara-dancers-musicians-relief.lod1.glb",
    "bbox": [
      -0.2225,
      1e-4,
      -0.0327,
      0.2224,
      0.1791,
      0.0327
    ],
    "tris": 6e4,
    "finish": "asis",
    "role": "hero",
    "credit": {
      "title": "Dancers and Musicians from Phrygia (1930.328.1)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1930.328.1",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Dancers and Musicians from Phrygia (1930.328.1) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-ravana-shaking-kailasa-relief": {
    "url": "/models/sourced/cma-ravana-shaking-kailasa-relief/cma-ravana-shaking-kailasa-relief.glb",
    "lod1": "/models/sourced/cma-ravana-shaking-kailasa-relief/cma-ravana-shaking-kailasa-relief.lod1.glb",
    "bbox": [
      -0.3714,
      0,
      -0.2016,
      0.3714,
      1.39,
      0.2016
    ],
    "tris": 18015,
    "finish": "asis",
    "role": "hero",
    "credit": {
      "title": "Ravana Shaking Mount Kailasa (1971.173)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1971.173",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Ravana Shaking Mount Kailasa (1971.173) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-tang-terracotta-dancer-brick": {
    "url": "/models/sourced/cma-tang-terracotta-dancer-brick/cma-tang-terracotta-dancer-brick.glb",
    "lod1": "/models/sourced/cma-tang-terracotta-dancer-brick/cma-tang-terracotta-dancer-brick.lod1.glb",
    "bbox": [
      -0.2349,
      0,
      -0.0539,
      0.235,
      0.5799,
      0.0538
    ],
    "tris": 6e4,
    "finish": "asis",
    "role": "hero",
    "credit": {
      "title": "Architectural Brick with Dancer in Relief (1921.263)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1921.263",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Architectural Brick with Dancer in Relief (1921.263) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-pala-kaolin-khasarpana": {
    "url": "/models/sourced/cma-pala-kaolin-khasarpana/cma-pala-kaolin-khasarpana.glb",
    "lod1": "/models/sourced/cma-pala-kaolin-khasarpana/cma-pala-kaolin-khasarpana.lod1.glb",
    "bbox": [
      -0.0282,
      0,
      -0.0178,
      0.0282,
      0.077,
      0.0182
    ],
    "tris": 14998,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Bodhisattva of Compassion as Lokeshvara the Sky Flyer (Khasarpana) (1991.155)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1991.155",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Bodhisattva of Compassion as Lokeshvara the Sky Flyer (Khasarpana) (1991.155) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-pala-kaolin-portable-temple": {
    "url": "/models/sourced/cma-pala-kaolin-portable-temple/cma-pala-kaolin-portable-temple.glb",
    "lod1": "/models/sourced/cma-pala-kaolin-portable-temple/cma-pala-kaolin-portable-temple.lod1.glb",
    "bbox": [
      -0.0466,
      0,
      -0.0473,
      0.0466,
      0.28,
      0.0472
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Portable Buddhist Temple (1971.167)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1971.167",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Portable Buddhist Temple (1971.167) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-etruscan-maiden-antefix": {
    "url": "/models/sourced/cma-etruscan-maiden-antefix/cma-etruscan-maiden-antefix.glb",
    "lod1": "/models/sourced/cma-etruscan-maiden-antefix/cma-etruscan-maiden-antefix.lod1.glb",
    "bbox": [
      -0.0981,
      0,
      -0.0831,
      0.0981,
      0.219,
      0.0831
    ],
    "tris": 24998,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Antefix in the Form of a Maiden (2024.56)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/2024.56",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Antefix in the Form of a Maiden (2024.56) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-gigaku-mask-persian-boy": {
    "url": "/models/sourced/cma-gigaku-mask-persian-boy/cma-gigaku-mask-persian-boy.glb",
    "lod1": "/models/sourced/cma-gigaku-mask-persian-boy/cma-gigaku-mask-persian-boy.lod1.glb",
    "bbox": [
      -0.1127,
      0,
      -0.128,
      0.1127,
      0.28,
      0.128
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Gigaku Mask of Young Persian Boy (Taikōji) (1949.158)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1949.158",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Gigaku Mask of Young Persian Boy (Taikōji) (1949.158) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-bobo-ram-mask": {
    "url": "/models/sourced/cma-bobo-ram-mask/cma-bobo-ram-mask.glb",
    "lod1": "/models/sourced/cma-bobo-ram-mask/cma-bobo-ram-mask.lod1.glb",
    "bbox": [
      -0.1871,
      0,
      -0.2366,
      0.1871,
      0.36,
      0.2366
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Ram Mask (Bolo) (2016.56)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/2016.56",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Ram Mask (Bolo) (2016.56) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-selinus-terracotta-mask": {
    "url": "/models/sourced/cma-selinus-terracotta-mask/cma-selinus-terracotta-mask.glb",
    "lod1": "/models/sourced/cma-selinus-terracotta-mask/cma-selinus-terracotta-mask.lod1.glb",
    "bbox": [
      -0.0435,
      0,
      -0.0358,
      0.0434,
      0.108,
      0.0358
    ],
    "tris": 15e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Mask (1943.451)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1943.451",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Mask (1943.451) — Cleveland Museum of Art (CC0)"
    }
  },
  "cma-puget-terracotta-bozzetto-sauli": {
    "url": "/models/sourced/cma-puget-terracotta-bozzetto-sauli/cma-puget-terracotta-bozzetto-sauli.glb",
    "lod1": "/models/sourced/cma-puget-terracotta-bozzetto-sauli/cma-puget-terracotta-bozzetto-sauli.lod1.glb",
    "bbox": [
      -0.1734,
      0,
      -0.1522,
      0.1734,
      0.6967,
      0.1518
    ],
    "tris": 25e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Study for The Blessed Alessandro Sauli (1964.36)",
      "author": "Cleveland Museum of Art",
      "source": "https://clevelandart.org/art/1964.36",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "attribution": "Study for The Blessed Alessandro Sauli (1964.36) — Cleveland Museum of Art (CC0)"
    }
  },
  "sf-longpi-teapot": {
    "url": "/models/sourced/sf-longpi-teapot/sf-longpi-teapot.glb",
    "lod1": "/models/sourced/sf-longpi-teapot/sf-longpi-teapot.lod1.glb",
    "bbox": [
      -0.0884,
      0,
      -0.1043,
      0.0884,
      0.2599,
      0.1043
    ],
    "tris": 24993,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Longpi Traditional Teapot",
      "author": "Sparsh Batra",
      "source": "https://sketchfab.com/3d-models/longpi-traditional-teapot-c27fef06a5b54c928d3e9f53a9977edd",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Longpi Traditional Teapot — Sparsh Batra, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-gupta-relief-fragment": {
    "url": "/models/sourced/sf-gupta-relief-fragment/sf-gupta-relief-fragment.glb",
    "lod1": "/models/sourced/sf-gupta-relief-fragment/sf-gupta-relief-fragment.lod1.glb",
    "bbox": [
      -0.1459,
      0,
      -0.0512,
      0.1459,
      0.2499,
      0.0512
    ],
    "tris": 206144,
    "finish": "asis",
    "role": "hero",
    "credit": {
      "title": "Relief Fragment, Gupta period (Indiana University Art Museum)",
      "author": "cachgill",
      "source": "https://sketchfab.com/3d-models/relief-fragment-fbb04573c0c246af921402a5642bf5b2",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Relief Fragment, Gupta period (Indiana University Art Museum) — cachgill, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-haniwa-horse": {
    "url": "/models/sourced/sf-haniwa-horse/sf-haniwa-horse.glb",
    "lod1": "/models/sourced/sf-haniwa-horse/sf-haniwa-horse.lod1.glb",
    "bbox": [
      -0.3783,
      2e-4,
      -0.1327,
      0.3795,
      0.7294,
      0.1325
    ],
    "tris": 24989,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "形象埴輪（馬）Horse-shaped haniwa, Narizuka-Ishibashi site, Ōta (2024009)",
      "author": "Gunma Archaeological Research Center (群馬県埋蔵文化財調査センター)",
      "source": "https://sketchfab.com/3d-models/2024009-7c1664c2503f44f4b150577eef5c8699",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "形象埴輪（馬）Horse-shaped haniwa, Narizuka-Ishibashi site, Ōta (2024009) — Gunma Archaeological Research Center (群馬県埋蔵文化財調査センター), via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-fitzwilliam-horse-rider": {
    "url": "/models/sourced/sf-fitzwilliam-horse-rider/sf-fitzwilliam-horse-rider.glb",
    "lod1": "/models/sourced/sf-fitzwilliam-horse-rider/sf-fitzwilliam-horse-rider.lod1.glb",
    "bbox": [
      -0.0562,
      0,
      -0.0274,
      0.0562,
      0.13,
      0.0274
    ],
    "tris": 15e3,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Syrian Horse with Rider Figurine",
      "author": "Fitzwilliam Museum",
      "source": "https://sketchfab.com/3d-models/syrian-horse-with-rider-figurine-b1d12332c7324bbc91c6ec3d1e2adb21",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Syrian Horse with Rider Figurine — Fitzwilliam Museum, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-cypriot-horse": {
    "url": "/models/sourced/sf-cypriot-horse/sf-cypriot-horse.glb",
    "lod1": "/models/sourced/sf-cypriot-horse/sf-cypriot-horse.lod1.glb",
    "bbox": [
      -0.0563,
      0,
      -0.0243,
      0.0566,
      0.1389,
      0.0242
    ],
    "tris": 15321,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Cypriot horse (W229a)",
      "author": "The Egypt Centre",
      "source": "https://sketchfab.com/3d-models/cypriot-horse-w229a-b432b65dd0824c9e9e53b8f2ec942751",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Cypriot horse (W229a) — The Egypt Centre, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-msu-terracotta-horse": {
    "url": "/models/sourced/sf-msu-terracotta-horse/sf-msu-terracotta-horse.glb",
    "lod1": "/models/sourced/sf-msu-terracotta-horse/sf-msu-terracotta-horse.lod1.glb",
    "bbox": [
      -0.0665,
      1e-4,
      -0.0267,
      0.0667,
      0.103,
      0.0265
    ],
    "tris": 14988,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Terracotta Horse (70.49)",
      "author": "MSU Broad Art Museum",
      "source": "https://sketchfab.com/3d-models/terracotta-horse-d9707618a2af40aa8ff7cd408b93d6b6",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Terracotta Horse (70.49) — MSU Broad Art Museum, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-ypm-apkallu-plaque": {
    "url": "/models/sourced/sf-ypm-apkallu-plaque/sf-ypm-apkallu-plaque.glb",
    "lod1": "/models/sourced/sf-ypm-apkallu-plaque/sf-ypm-apkallu-plaque.lod1.glb",
    "bbox": [
      -0.0358,
      1e-4,
      -0.0168,
      0.0357,
      0.16,
      0.0168
    ],
    "tris": 14978,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Plaque figurine with a fish-apkallu (YPM BC.038026, YBC 10168)",
      "author": "Yale Peabody Museum",
      "source": "https://sketchfab.com/3d-models/ypm-bc038026-ybc-10168-6a13311f91954c0bbe7c17636c8f0b32",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Plaque figurine with a fish-apkallu (YPM BC.038026, YBC 10168) — Yale Peabody Museum, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-cosa-scroll-plaque": {
    "url": "/models/sourced/sf-cosa-scroll-plaque/sf-cosa-scroll-plaque.glb",
    "lod1": "/models/sourced/sf-cosa-scroll-plaque/sf-cosa-scroll-plaque.lod1.glb",
    "bbox": [
      -0.0785,
      0,
      -0.0222,
      0.0784,
      0.109,
      0.0221
    ],
    "tris": 14981,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Terracotta Plaque - Cosa Excavations C19.125",
      "author": "Matthew Hunter",
      "source": "https://sketchfab.com/3d-models/terracotta-plaque-cosa-excavations-c19125-a01333a5a87f4e95aa698fb2450d3694",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Terracotta Plaque - Cosa Excavations C19.125 — Matthew Hunter, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-cosa-campana-plaque": {
    "url": "/models/sourced/sf-cosa-campana-plaque/sf-cosa-campana-plaque.glb",
    "lod1": "/models/sourced/sf-cosa-campana-plaque/sf-cosa-campana-plaque.lod1.glb",
    "bbox": [
      -0.0609,
      1e-4,
      -0.0188,
      0.0608,
      0.0989,
      0.0191
    ],
    "tris": 14993,
    "finish": "terracotta",
    "role": "display",
    "credit": {
      "title": "Campana plaque - Cosa Excavations C17.126",
      "author": "Matthew Hunter",
      "source": "https://sketchfab.com/3d-models/campana-plaque-cosa-excavations-c17126-45310474030c4d45a86a6c618cc876d1",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Campana plaque - Cosa Excavations C17.126 — Matthew Hunter, via Sketchfab (CC BY 4.0)"
    }
  },
  "sf-sanni-mask": {
    "url": "/models/sourced/sf-sanni-mask/sf-sanni-mask.glb",
    "lod1": "/models/sourced/sf-sanni-mask/sf-sanni-mask.lod1.glb",
    "bbox": [
      -0.1016,
      2e-4,
      -0.0519,
      0.1018,
      0.28,
      0.0522
    ],
    "tris": 24867,
    "finish": "asis",
    "role": "display",
    "credit": {
      "title": "Sri Lankan Mask",
      "author": "Redpath Museum",
      "source": "https://sketchfab.com/3d-models/sri-lankan-mask-57ab6eeacc604ef6a4f2412f1bf3c00e",
      "license": "CC-BY-4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "attribution": "Sri Lankan Mask — Redpath Museum, via Sketchfab (CC BY 4.0)"
    }
  }
};

// src/museum/config/grandObjects/installations.ts
var about = (cx, cz, r, aDeg, y = 0) => {
  const [x, z] = polar(r, aDeg, cx, cz);
  return [x, y, z];
};
var runBox = (r, spanDeg, depth) => {
  const half = spanDeg / 2 * DEG;
  return [2 * r * Math.sin(half), depth + r * (1 - Math.cos(half))];
};
var parikramaZone = (aDeg) => aDeg < PARIKRAMA.split ? "parikrama-west" : "parikrama-east";
var AN2 = MUSEUM.annex;
var TABLE = { x: 0, z: KEY.annexSkylightZ, r: AN2.skylight.r * 0.6, h: 0.9 };
var EARTH_SHELF = { r: KEY.annexHalf - 0.77, spanDeg: 60, depth: 0.3, tiers: 3, gap: 0.55 };
var SIDE = KEY.annexHalf;
var offWall = (d2) => SIDE - 0.32 - d2 / 2;
var MOUTH = KEY.annexMouthZ;
var END = AN2.endZ;
var CANYON_H = MUSEUM.pavilion.ceilingHeight - 0.25;
var EARTH_FORMATIONS = [
  // by the portal: the broad pair of wind-cut masses that frames the way in (p05's canyon), floor to soffit
  { x: offWall(2.2), z: END - 1.65, w: 3, d: 2.2, h: CANYON_H, seed: 3, palette: "rose" },
  { x: -offWall(2.2), z: END - 1.65, w: 3, d: 2.2, h: CANYON_H - 0.4, seed: 8, palette: "terracotta" },
  // a low ledge stack at each one's foot, towards the table
  { x: offWall(1.3), z: END - 3.85, w: 1.1, d: 1.3, h: 2.3, seed: 13, palette: "rose" },
  { x: -offWall(1.3), z: END - 3.85, w: 1.1, d: 1.3, h: 2, seed: 21, palette: "rose" },
  // by the mouth: a tall mass each side, opening the view to H between them, and a low stack
  { x: -offWall(2), z: MOUTH + 1.6, w: 2.8, d: 2, h: CANYON_H - 0.2, seed: 55, palette: "rose" },
  { x: offWall(2), z: MOUTH + 1.6, w: 2.8, d: 2, h: CANYON_H, seed: 89, palette: "terracotta" },
  { x: -offWall(1.2), z: MOUTH + 3.55, w: 1, d: 1.2, h: 1.6, seed: 144, palette: "terracotta" },
  // a wide, shallow canyon face hugging each side wall behind its shelf run, floor to soffit (p05)
  { x: -(SIDE - 0.32 - 0.15), z: KEY.annexSkylightZ, w: 4.6, d: 0.3, h: CANYON_H, seed: 233, palette: "terracotta" },
  { x: SIDE - 0.32 - 0.15, z: KEY.annexSkylightZ, w: 4.6, d: 0.3, h: CANYON_H, seed: 377, palette: "rose" }
];
var EVERYDAY = ["kulhad|6", "matka|3", "diya|5", "surahi|2", "handi|2", "lamp-stack|2", "wc-revolved-vase-001|2|terracotta", "ph-planter-pot-clay|2"].join("\n");
var earthRoom = [
  {
    id: "earth-table",
    title: "Round table",
    kind: "round-table",
    position: [TABLE.x, 0, TABLE.z],
    // no footprint: the annex's axis stays an open line of sight from the portal to the mouth
    // (tests/unit/pavilion-geometry); the tour walks round the table (config/tour.ts waypoints)
    height: TABLE.h,
    // p05: a pale fluted table under the skylight
    props: { r: TABLE.r, height: TABLE.h, flutes: 48, finish: "pale" },
    zone: "annex",
    alt: "A round table of pale clay on a fluted drum stands in a pool of daylight under a round skylight."
  },
  ...[1, -1].map((side, i) => {
    const aDeg = side > 0 ? 0 : 180;
    return {
      id: `earth-shelf-${i + 1}`,
      title: "Everyday clay",
      kind: "curved-shelf",
      position: about(TABLE.x, TABLE.z, EARTH_SHELF.r, aDeg),
      rotationDeg: facingIn(aDeg),
      footprint: runBox(EARTH_SHELF.r, EARTH_SHELF.spanDeg, EARTH_SHELF.depth),
      height: 0.14 + EARTH_SHELF.tiers * EARTH_SHELF.gap,
      props: { curveR: EARTH_SHELF.r, spanDeg: EARTH_SHELF.spanDeg, tiers: EARTH_SHELF.tiers, tierGap: EARTH_SHELF.gap, depth: EARTH_SHELF.depth, finish: "clay", items: EVERYDAY, lit: true },
      interactive: true,
      placeholder: true,
      description: "Cups, water pots, lamps, cooking pots and griddles: the clay a household uses every day, on shelves that curve round the table.",
      zone: "annex",
      alt: "Three thin curved blades of pale clay float one above another, lit from beneath, with a few small red and buff clay cups, water pots, lamps and a lamp tower on each."
    };
  }),
  ...EARTH_FORMATIONS.map((f, i) => ({
    id: `earth-formation-${i + 1}`,
    title: "Clay formation",
    kind: "eroded-formation",
    position: [f.x, 0, f.z],
    // the formations turn their broad side to the hall
    rotationDeg: f.x > 0 ? -90 : 90,
    footprint: [f.w, f.d],
    height: f.h,
    props: { height: f.h, width: f.w, depth: f.d, seed: f.seed, strata: Math.round(f.h * 1.3), source: f.source ?? "", palette: f.palette },
    zone: "annex",
    alt: "A tall pillar of layered clay, worn by wind and water into ledges and hollows, banded in terracotta, rose and ochre."
  })),
  // boulders at the feet of the portal's masses, on the hall's side
  ...[1, -1].map((side, i) => ({
    id: `earth-boulder-${i + 1}`,
    title: "Boulder",
    kind: "sourced-model",
    position: [side * (SIDE - 2.55), 0, END - 3.3],
    rotationDeg: side * 35,
    footprint: [0.9, 0.6],
    height: 0.45,
    props: { slug: "ph-namaqualand-boulder-05", finish: "asis", lod: true },
    zone: "annex",
    alt: "A low weathered boulder."
  }))
];
var FIN2 = MUSEUM.fins;
var GATE = { mid: (FIN2.r0 + FIN2.r1) / 2, halfR: (FIN2.r1 - FIN2.r0) / 2, halfT: FIN2.thickness / 2 };
var gates = FIN2.atDeg.flatMap((aDeg, g) => {
  const zone = g === 0 ? "ring-b" : "ring-c";
  const main = { r: GATE.mid + GATE.halfR * 0.18, w: FIN2.thickness * 0.98, d: GATE.halfR * 1.6, h: FIN2.height * 0.88 };
  const low = { r: GATE.mid - GATE.halfR * 0.72, w: FIN2.thickness * 0.8, d: GATE.halfR * 0.5, h: FIN2.height * 0.4 };
  return [main, low].map((p, k) => ({
    id: `gate-formation-${g + 1}-${k + 1}`,
    title: "Clay formation",
    kind: "eroded-formation",
    position: at2(p.r, aDeg),
    rotationDeg: facingIn(aDeg),
    // the gate's wall collider holds the visitor off; the pillar keeps within it
    // both procedural, as the Earth Room's canyon (p05): wind-cut beds, ledges and a tapered,
    // wind-planed crown (the stretched rock scan read as a smooth log with a sawn top). Terracotta
    // and rose: the ochre read as tan pancakes
    props: { height: p.h, width: p.w, depth: p.d, seed: 203 + g * 10 + k, strata: Math.round(p.h * 1.5), palette: g === 0 ? "rose" : "terracotta", source: "" },
    zone,
    alt: "A pillar of eroded, banded clay standing between two galleries like a gate."
  }));
});
var FLANK = { r: KEY.ringR - 0.3 - 0.03, w: 1.5, d: 0.6, gapDeg: 1.2 };
var flanks = [ARCH.eEast, ARCH.eWest].flatMap(
  (a, i) => [a.fromDeg - FLANK.gapDeg - FLANK.w / 2 / FLANK.r / DEG, a.toDeg + FLANK.gapDeg + FLANK.w / 2 / FLANK.r / DEG].map((aDeg, k) => ({
    id: `arch-formation-${i + 1}-${k + 1}`,
    title: "Clay formation",
    kind: "eroded-formation",
    position: at2(FLANK.r, aDeg),
    rotationDeg: facingIn(aDeg),
    footprint: [FLANK.w, FLANK.d],
    height: ARCH.eEast.apex - 1.6 - k * 1,
    props: { height: ARCH.eEast.apex - 1.6 - k * 1, width: FLANK.w, depth: FLANK.d, seed: 300 + i * 10 + k, strata: 7, palette: i === 0 ? "terracotta" : "rose" },
    zone: "entry-e",
    alt: "A pillar of eroded, banded clay beside the great arch."
  }))
);
var SW2 = SPHERE_WELL;
var WELL_STAIR = { r0: SW2.roomR - 1.9, r1: SW2.roomR - 0.4, rise: SW2.terraceTopY - SW2.floorY };
var sphereWell = [
  {
    id: "well-stair",
    title: "Spiral stair",
    kind: "spiral-stair",
    position: [SW2.cx, SW2.floorY, SW2.cz],
    rotationDeg: 0,
    props: { r0: WELL_STAIR.r0, r1: WELL_STAIR.r1, turns: 1.25, rise: WELL_STAIR.rise, finish: "rose" },
    zone: "entrance-court",
    alt: "A red clay stair winds round the walls of a deep round room, up towards a stepped opening of sky."
  },
  {
    id: "well-sphere",
    title: "Clay sphere",
    kind: "clay-sphere",
    // hung a metre above the room's middle (GRAND's −4.0): its crown rises into the throat, so from
    // the rim at grade the rose sphere fills the opening over the depth (the well's wow from the
    // forecourt), and from the floor it still hangs clear of the lowest terrace
    position: [SW2.cx, SW2.sphereY + 1, SW2.cz],
    props: { r: SW2.sphereR, spinSec: 240, finish: "rose" },
    zone: "entrance-court",
    alt: "A great burnished sphere of red clay hangs from a slender rod at the centre of the round room, turning slowly."
  }
];
var DW2 = MUSEUM.hallwayWall;
var WINE = { depth: 0.9, width: 2.4, height: 1.3, steps: 2, railDepth: 0.1, plate: 0.18, railTop: 0.91, railOffset: 0.2 };
var WINE_LAMPS = KEY.lobeR - 0.22;
var WINE_R = WINE_LAMPS - 0.06 - (WINE.depth + WINE.railDepth * 2) / 2;
var HALL_END = MUSEUM.drum.dNotchDeg;
var WINE_DEGS = [DW2.fromDeg + 8, DW2.fromDeg + 17.5, DW2.fromDeg + 27, HALL_END - 22, HALL_END - 13, HALL_END - 5, DW2.fromDeg + 36.5];
var BUST_DEGS = [DW2.fromDeg + 12, DW2.fromDeg + 34];
var BUST = { w: 0.46, d: 0.46, h: 1.36 };
var BUST_R = DW2.r + DW2.thickness / 2 + 1.15;
var WINE_VITRINES = /* @__PURE__ */ new Set([0, 1, 2, 3, 5, 6]);
var RELIEF_DEG = DW2.fromDeg + 3.5;
var JARS = { width: 1.8, depth: 0.9, height: 0.42, steps: 2, aDeg: HALL_END - 29.4 };
var JARS_R = WINE_LAMPS - 0.06 - (JARS.depth + WINE.railDepth * 2) / 2;
var STELE = { width: 0.9, depth: 0.45, height: 0.3, aDeg: DW2.fromDeg + 6 };
var STELE_R = DW2.r + DW2.thickness / 2 + 0.2 + 0.06 + (STELE.depth + WINE.railDepth * 2) / 2;
var wineHall = [
  ...WINE_DEGS.map((aDeg, i) => ({
    id: `wine-plinth-${i + 1}`,
    title: `Plinth W${i + 1}`,
    kind: "wine-plinth",
    position: at2(WINE_R, aDeg),
    rotationDeg: facingIn(aDeg),
    // the plinth and its label rail in front
    footprint: [WINE.width, WINE.depth + WINE.railDepth * 2],
    height: WINE.height,
    props: { steps: WINE.steps, width: WINE.width, depth: WINE.depth, height: WINE.height, plate: WINE.plate, railTop: WINE.railTop, railOffset: WINE.railOffset, vitrine: WINE_VITRINES.has(i) },
    zone: "hallway-d",
    alt: WINE_VITRINES.has(i) ? "A stepped plinth in deep wine-red lacquer under a glass hood, with a brass label rail in front." : "An open stepped plinth in deep wine-red lacquer, with a brass label rail in front."
  })),
  ...BUST_DEGS.map((aDeg, i) => ({
    id: `wine-pedestal-${i + 1}`,
    title: "Pedestal",
    kind: "wine-plinth",
    position: at2(BUST_R, aDeg),
    rotationDeg: facingOut(aDeg),
    footprint: [BUST.w, BUST.d + WINE.railDepth * 2],
    height: BUST.h,
    props: { steps: 1, width: BUST.w, depth: BUST.d, height: BUST.h, vitrine: false },
    zone: "hallway-d",
    alt: "A tall, slender wine-red pedestal, open, with a carved stone figure standing on it."
  })),
  {
    id: "wine-relief-ledge",
    title: "Relief ledge",
    kind: "wine-plinth",
    position: at2(WINE_LAMPS - 0.06 - (0.36 + WINE.railDepth * 2) / 2, RELIEF_DEG),
    rotationDeg: facingIn(RELIEF_DEG),
    footprint: [1.6, 0.36 + WINE.railDepth * 2],
    height: 0.9,
    props: { steps: 1, width: 1.6, depth: 0.36, height: 0.9, vitrine: false },
    zone: "hallway-d",
    alt: "A low wine-red ledge against the end of the hall, made to carry a carved relief."
  },
  {
    id: "wine-jar-plinth",
    title: "Jar plinth",
    kind: "wine-plinth",
    position: at2(JARS_R, JARS.aDeg),
    rotationDeg: facingIn(JARS.aDeg),
    footprint: [JARS.width, JARS.depth + WINE.railDepth * 2],
    height: JARS.height,
    props: { steps: JARS.steps, width: JARS.width, depth: JARS.depth, height: JARS.height, vitrine: false },
    zone: "hallway-d",
    alt: "A low, open wine-red plinth of two treads before the wall, carrying five large storage jars, with a brass label rail in front."
  },
  {
    id: "wine-stele-plinth",
    title: "Stele plinth",
    kind: "wine-plinth",
    position: at2(STELE_R, STELE.aDeg),
    rotationDeg: facingOut(STELE.aDeg),
    footprint: [STELE.width, STELE.depth + WINE.railDepth * 2],
    height: STELE.height,
    props: { steps: 1, width: STELE.width, depth: STELE.depth, height: STELE.height, vitrine: false },
    zone: "hallway-d",
    alt: "A low wine-red plinth against the hall’s inner wall, carrying a tall carved stone relief."
  }
];
var RR = RED_ROOM;
var RR_SHELF = { depth: 0.34, tiers: 6, gap: 0.47, margin: 2.5 };
var RR_SHELF_R = RR.r - 0.03 - RR_SHELF.depth / 2;
var RR_DOOR = Math.atan2(-RR.cz, -RR.cx) / DEG;
var RR_DOOR_HALF = Math.asin(RR.doorWidth / 2 / (RR.r + RR.t / 2)) / DEG + RR_SHELF.margin;
var RR_SIDE_HALF = Math.asin(RR.sideWidth / 2 / (RR.r + RR.t / 2)) / DEG + RR_SHELF.margin;
var RR_RUNS = [
  [RR_DOOR + 90 + RR_SIDE_HALF, RR_DOOR + 270 - RR_SIDE_HALF],
  [RR_DOOR - 90 + RR_SIDE_HALF, RR_DOOR - RR_DOOR_HALF],
  [RR_DOOR + RR_DOOR_HALF, RR_DOOR + 90 - RR_SIDE_HALF]
];
var RR_SEGMENTS = RR_RUNS.flatMap(([a0, a1]) => {
  const n2 = Math.max(1, Math.round((a1 - a0) / 30));
  const span = (a1 - a0) / n2;
  return Array.from({ length: n2 }, (_, i) => ({ mid: a0 + span * (i + 0.5), span: span - 0.6 }));
});
var RR_STOCK = [
  "vase|5|blue\njar|4|white\nlidded|4|black\nbowl|6|buff\nsurahi|3|red",
  "matka|4|red\nvase|5|blush\nbowl|6|ochre\nkulhad|10|terracotta",
  "ghatam|3|black\njar|4|grey\nvase|4|buff\nbowl|8|terracotta",
  "lidded|5|black\nsurahi|4|red\nkulhad|12|terracotta\ndiya|10|ochre",
  "handi|3|red\nmatka|4|terracotta\nvase|5|white\nbowl|6|blush"
];
var RR_PLINTH = { tiers: 2, r: 1.4, h: 0.6 };
var redRoom = [
  ...RR_SEGMENTS.map((s2, i) => ({
    id: `red-shelf-${i + 1}`,
    title: "Red shelves",
    kind: "curved-shelf",
    position: about(RR.cx, RR.cz, RR_SHELF_R, s2.mid),
    rotationDeg: facingIn(s2.mid),
    footprint: runBox(RR_SHELF_R, s2.span, RR_SHELF.depth),
    height: 0.14 + RR_SHELF.tiers * RR_SHELF.gap,
    props: { curveR: RR_SHELF_R, spanDeg: s2.span, tiers: RR_SHELF.tiers, tierGap: RR_SHELF.gap, depth: RR_SHELF.depth, finish: "lacquer-red", items: RR_STOCK[i % RR_STOCK.length], lit: true },
    interactive: true,
    placeholder: true,
    description: "Red shelves round the room hold clay from many traditions: water pots, lamps, glazed and burnished vessels, toys and figures.",
    zone: "library",
    alt: "Floor-to-ceiling curved red shelves following the round wall, each board lit from below and crowded with vessels in red, black, buff, white and blue clay."
  })),
  {
    id: "red-plinth",
    title: "Round plinth",
    kind: "round-plinth",
    position: [RR.cx, 0, RR.cz],
    footprint: [RR_PLINTH.r * 2, RR_PLINTH.r * 2],
    height: RR_PLINTH.tiers * RR_PLINTH.h,
    props: { tiers: RR_PLINTH.tiers, r: RR_PLINTH.r, h: RR_PLINTH.h, color: "#7d1a17" },
    zone: "library",
    alt: "A two-tier round plinth in red lacquer under the room’s round skylight, its lower tier planted."
  },
  // the planting round the plinth's lower tier (p09r's flowers)
  ...[45, 135, 225, 315].map((b2, i) => ({
    id: `red-plant-${i + 1}`,
    title: "Plant",
    kind: "sourced-model",
    position: about(RR.cx, RR.cz, (RR_PLINTH.r + RR_PLINTH.r * 0.66) / 2, RR_DOOR + b2, RR_PLINTH.h),
    rotationDeg: RR_DOOR + b2,
    props: { slug: i % 2 ? "ph-anthurium-botany-01" : "ph-calathea-orbifolia-01", finish: "asis", lod: true },
    zone: "library",
    alt: "Broad green leaves and red flowers planted in the plinth’s lower tier."
  }))
];
var S = SERPENTINE;
var gardenMid = (aDeg) => (PARIKRAMA.r0 + serpentineR(aDeg) - SERP_OFFSET - S.t / 2) / 2;
var courtMid = (aDeg) => (serpentineR(aDeg) + SERP_OFFSET + S.t / 2 + SAT_WALL.innerC - SAT_WALL.t / 2) / 2;
var parapetIn = (aDeg) => serpentineR(aDeg) - SERP_OFFSET - S.t / 2;
var doorDeg = (id) => satellite(id).doorDeg;
var COURTS = [
  { aDeg: doorDeg("atlas") + 23, trees: "ph-island-tree-02|5.4\nph-tree-small-02|4.0", shrubs: 9, basin: false },
  { aDeg: (doorDeg("atlas") + doorDeg("theatre")) / 2, trees: "ph-island-tree-02|5.8", shrubs: 7, basin: true },
  { aDeg: doorDeg("theatre") - 23, trees: "ph-tree-small-02|4.6\nph-island-tree-02|5.0", shrubs: 9, basin: false },
  { aDeg: (doorDeg("library") + doorDeg("shop")) / 2, trees: "ph-island-tree-02|5.2", shrubs: 5, basin: false }
];
var GARDENS = [
  { aDeg: doorDeg("atlas") - 1, trees: "ph-island-tree-02|5.4\nph-tree-small-02|3.8", shrubs: 12 },
  { aDeg: doorDeg("theatre") - 6, trees: "ph-island-tree-02|5.6", shrubs: 10 },
  { aDeg: doorDeg("library") + 4, trees: "ph-tree-small-02|4.4", shrubs: 10 },
  { aDeg: doorDeg("shop") + 1.5, trees: "ph-island-tree-02|5.2\nph-tree-small-02|3.6", shrubs: 12 }
];
var HORSE = { r: 0.34, h: 0.28, pitch: 0.82, inset: 1.05 };
var HORSE_SPREAD = [-2.3, -1.05, 0.05, 0.95, 2.2];
var HORSE_VARY = [
  { tiers: 1, girth: 1, back: 0, color: "#8a3324" },
  { tiers: 2, girth: 1.15, back: 0.5, color: "#9a4a32" },
  { tiers: 1, girth: 0.9, back: 0.25, color: "#7a2e22" },
  { tiers: 3, girth: 1.2, back: 0.65, color: "#a85a3e" },
  { tiers: 2, girth: 1, back: 0.1, color: "#8a3324" },
  { tiers: 1, girth: 1.1, back: 0.45, color: "#6e3a2c" },
  { tiers: 2, girth: 0.95, back: 0.2, color: "#9a4a32" }
];
var gardens = [
  ...COURTS.map((c2, i) => ({
    id: `courtyard-${i + 1}`,
    title: "Courtyard garden",
    kind: "courtyard-garden",
    position: at2(courtMid(c2.aDeg), c2.aDeg),
    rotationDeg: facingIn(c2.aDeg),
    props: { trees: c2.trees, shrubs: c2.shrubs, gravel: true, basin: c2.basin, seed: 10 + i },
    zone: parikramaZone(c2.aDeg),
    alt: "A small walled courtyard of trees, low shrubs, boulders and gravel behind a red wall."
  })),
  ...GARDENS.map((g, i) => ({
    id: `garden-${i + 1}`,
    title: "Sunken garden",
    kind: "courtyard-garden",
    position: at2(gardenMid(g.aDeg), g.aDeg),
    rotationDeg: facingOut(g.aDeg),
    props: { trees: g.trees, shrubs: g.shrubs, gravel: true, basin: false, seed: 20 + i },
    zone: parikramaZone(g.aDeg),
    alt: "A sunken garden behind a low red parapet: trees, shrubs and gravel at the foot of the drum."
  })),
  ...GARDENS.flatMap(
    (g, i) => Array.from({ length: 5 }, (_, k) => {
      const v = HORSE_VARY[(k + i * 2) % HORSE_VARY.length];
      const r = parapetIn(g.aDeg) - HORSE.inset - v.back;
      const aDeg = g.aDeg + HORSE_SPREAD[k] * HORSE.pitch / r / DEG;
      return {
        id: `garden-${i + 1}-plinth-${k + 1}`,
        title: "Horse plinth",
        kind: "round-plinth",
        position: at2(r, aDeg),
        rotationDeg: facingOut(aDeg),
        props: { tiers: v.tiers, r: HORSE.r * v.girth, h: HORSE.h, color: v.color },
        zone: parikramaZone(g.aDeg),
        alt: "A low round plinth of red clay in the garden."
      };
    })
  )
];
var SHOP2 = satellite("shop");
var LIB3 = satellite("library");
var HAAT_SHELF = { depth: 0.38, tiers: 5, gap: 0.42, spanDeg: 7.4 };
var HAAT_SHELF_R = SAT_WALL.outerFace - 0.04 - HAAT_SHELF.depth / 2;
var HAAT_SIDE = { inset: 5.2, spanDeg: 6.6 };
var HAAT_PLAQUES = { n: 7, from: 6.2, step: 2.4, y: 1.55, size: 0.62, motifs: ["rider", "deity", "canopy", "serpent", "procession"] };
var fromEnd = (r, endDeg, d2, sense) => endDeg + sense * d2 / r / DEG;
var DISPLAY_STAND = { d: 0.37, w: 1.08, h: 1.556 };
var HAAT_MID = (SAT_WALL.innerFace + SAT_WALL.outerFace) / 2;
var HAAT_STANDS = [
  { end: SHOP2.fromDeg, sense: 1, r: HAAT_MID + 0.8 },
  { end: SHOP2.fromDeg, sense: 1, r: SAT_WALL.outerFace - 2.4 },
  { end: SHOP2.toDeg, sense: -1, r: SAT_WALL.innerFace + 2.4 },
  { end: SHOP2.toDeg, sense: -1, r: HAAT_MID + 0.4 },
  { end: SHOP2.toDeg, sense: -1, r: SAT_WALL.outerFace - 2.4 }
];
var HAAT_TABLE_DEG = 6.2;
var ARCHIVE = { w: 1.3, depth: 0.32, tiers: 4, gap: 0.44, curveR: 9 };
var KUMARTULI = { r: SAT_WALL.outerFace - 3.4, aDeg: satellite("theatre").toDeg - 2.2 };
var rooms = [
  {
    id: "haat-curved-shelf",
    title: "Pots on the shelves",
    kind: "curved-shelf",
    position: at2(HAAT_SHELF_R, SHOP2.doorDeg),
    rotationDeg: facingIn(SHOP2.doorDeg),
    footprint: runBox(HAAT_SHELF_R, HAAT_SHELF.spanDeg, HAAT_SHELF.depth),
    height: 0.14 + HAAT_SHELF.tiers * HAAT_SHELF.gap,
    props: {
      curveR: HAAT_SHELF_R,
      spanDeg: HAAT_SHELF.spanDeg,
      tiers: HAAT_SHELF.tiers,
      tierGap: HAAT_SHELF.gap,
      depth: HAAT_SHELF.depth,
      finish: "timber",
      items: "matka|9\nsurahi|7\nkulhad|30\ndiya|20\nhandi|5\nlamp-stack|4\nvase|8\nbowl|10",
      lit: true
    },
    interactive: true,
    placeholder: true,
    description: "Water pots, cups, lamps and bowls made by potters of these traditions. Each piece’s maker, village and price are given once the workshop confirms them.",
    zone: "shop",
    alt: "A long curved timber shelf on the back wall, lit under every board, crowded with clay pots, cups and lamps."
  },
  ...[-1.6, -0.55, 0.55, 1.6].map((k, i) => ({
    id: `haat-basket-${i + 1}`,
    title: "Basket",
    kind: "sourced-model",
    position: at2(HAAT_SHELF_R - 0.75, SHOP2.doorDeg + k * 1.3),
    rotationDeg: facingIn(SHOP2.doorDeg) + i * 23,
    props: { slug: "ph-wicker-basket-01", finish: "asis", lod: true },
    zone: "shop",
    alt: "A shallow wicker basket on the floor."
  })),
  // curved runs either side of the back wall's (PDF p05, p09r "curved shelving"): the outer wall
  // is one long sweep of lit shelves, never straight bookcases
  ...[SHOP2.fromDeg + HAAT_SIDE.inset, SHOP2.toDeg - HAAT_SIDE.inset].map((aDeg, i) => ({
    id: `haat-side-shelf-${i + 1}`,
    title: "Pots on the shelves",
    kind: "curved-shelf",
    position: at2(HAAT_SHELF_R, aDeg),
    rotationDeg: facingIn(aDeg),
    footprint: runBox(HAAT_SHELF_R, HAAT_SIDE.spanDeg, HAAT_SHELF.depth),
    height: 0.14 + HAAT_SHELF.tiers * HAAT_SHELF.gap,
    props: {
      curveR: HAAT_SHELF_R,
      spanDeg: HAAT_SIDE.spanDeg,
      tiers: HAAT_SHELF.tiers,
      tierGap: HAAT_SHELF.gap,
      depth: HAAT_SHELF.depth,
      finish: "timber",
      items: i === 0 ? "kulhad|24\nmatka|6\ndiya|14\nbowl|8\nlamp-stack|3" : "surahi|8\nvase|8\nhandi|5\nkulhad|18\ndiya|10",
      lit: true
    },
    interactive: true,
    placeholder: true,
    description: "Water pots, cups, lamps and bowls made by potters of these traditions. Each piece’s maker, village and price are given once the workshop confirms them.",
    zone: "shop",
    alt: "A curved timber shelf along the wall, lit under every board, crowded with clay pots, cups and lamps."
  })),
  // the inner wall: a frieze of hanging plaques over the counter side, as a stall hangs its wares
  ...Array.from({ length: HAAT_PLAQUES.n }, (_, k) => SHOP2.fromDeg + HAAT_PLAQUES.from + k * HAAT_PLAQUES.step).filter((aDeg) => Math.abs(aDeg - SHOP2.doorDeg) > SAT_DOOR_HALF_DEG + 1.6).map((aDeg, k) => {
    return {
      id: `haat-plaque-${k + 1}`,
      title: "Votive plaque",
      kind: "votive-plaque",
      position: at2(SAT_WALL.innerFace + 0.05, aDeg, HAAT_PLAQUES.y),
      rotationDeg: facingOut(aDeg),
      height: HAAT_PLAQUES.size,
      props: { motif: HAAT_PLAQUES.motifs[k % HAAT_PLAQUES.motifs.length], size: HAAT_PLAQUES.size },
      interactive: true,
      placeholder: true,
      description: "Painted clay plaques made by potters of these traditions. Each piece’s maker, village and price are given once the workshop confirms them.",
      zone: "shop",
      alt: "A painted clay plaque hung on the wall."
    };
  }),
  // the end walls: open timber display stands (Poly Haven) back to the wall, a big glazed pot on
  // each and more on the floor before them, so the Haat reads as a full market hall
  ...HAAT_STANDS.flatMap(({ end, sense, r }, i) => {
    const aDeg = fromEnd(r, end, SAT_WALL.t / 2 + 0.04 + DISPLAY_STAND.d / 2, sense);
    const potDeg = fromEnd(r, end, SAT_WALL.t / 2 + DISPLAY_STAND.d + 0.55, sense);
    return [
      {
        id: `haat-stand-${i + 1}`,
        title: "Display stand",
        kind: "sourced-model",
        position: at2(r, aDeg),
        rotationDeg: facingIn(aDeg),
        footprint: [DISPLAY_STAND.d, DISPLAY_STAND.w],
        height: DISPLAY_STAND.h,
        props: { slug: "ph-wooden-display-shelves-01", finish: "asis", lod: true },
        zone: "shop",
        alt: "An open timber display stand against the end wall."
      },
      {
        id: `haat-stand-pot-${i + 1}`,
        title: "Glazed pot",
        kind: "sourced-model",
        position: at2(r, aDeg, DISPLAY_STAND.h),
        rotationDeg: facingIn(aDeg) + i * 41,
        height: 0.37,
        props: { slug: "ph-ceramic-pot", finish: "asis", lod: true },
        zone: "shop",
        alt: "A round glazed pot on top of the stand."
      },
      ...[-0.42, 0.38].map((dr, k) => ({
        id: `haat-floor-pot-${i * 2 + k + 1}`,
        title: "Glazed pot",
        kind: "sourced-model",
        position: at2(r + dr, potDeg),
        rotationDeg: i * 57 + k * 90,
        footprint: [0.62, 0.5],
        height: 0.37 * (k ? 1.25 : 1),
        props: { slug: "ph-ceramic-pot", finish: "asis", lod: true },
        zone: "shop",
        alt: "A round glazed pot on the floor."
      }))
    ];
  }),
  // two round timber tables either side of the kiln-load table, each with a few pots
  ...[-1, 1].flatMap((side, i) => {
    const aDeg = SHOP2.doorDeg + side * HAAT_TABLE_DEG;
    const [x, z] = polar(HAAT_MID, aDeg);
    const top = 1.005;
    return [
      {
        id: `haat-round-table-${i + 1}`,
        title: "Round table",
        kind: "sourced-model",
        position: [x, 0, z],
        rotationDeg: i * 30,
        footprint: [1.4, 1.4],
        height: top,
        props: { slug: "ph-round-wooden-table-01", finish: "asis", lod: true },
        zone: "shop",
        alt: "A round timber table with a few clay pots on it."
      },
      ...["matka", "surahi", "handi"].map((form, k) => {
        const a = k / 3 * Math.PI * 2 + i;
        return {
          id: `haat-table-pot-${i * 3 + k + 1}`,
          title: "Clay pot",
          kind: "clay-vessel",
          position: [x + Math.cos(a) * 0.38, top, z + Math.sin(a) * 0.38],
          rotationDeg: k * 50,
          height: form === "surahi" ? 0.36 : 0.26,
          props: { form, clay: k === 1 ? "red" : k === 2 ? "black" : "terracotta", burnish: 0.4 },
          interactive: true,
          placeholder: true,
          description: "Water pots, cups, lamps and bowls made by potters of these traditions. Each piece’s maker, village and price are given once the workshop confirms them.",
          zone: "shop",
          alt: "A clay pot on the table."
        };
      })
    ];
  }),
  // more baskets on the floor round the tables
  ...[-1, 1].map((side, i) => ({
    id: `haat-basket-${5 + i}`,
    title: "Basket",
    kind: "sourced-model",
    position: at2(HAAT_MID - 1.3, SHOP2.doorDeg + side * (HAAT_TABLE_DEG + 1.6)),
    rotationDeg: i * 70,
    props: { slug: "ph-wicker-basket-01", finish: "asis", lod: true },
    zone: "shop",
    alt: "A shallow wicker basket on the floor."
  })),
  {
    id: "haat-stool",
    title: "Stool",
    kind: "sourced-model",
    position: at2(SAT_WALL.innerFace + 0.5, SHOP2.fromDeg + 5.6),
    rotationDeg: facingIn(SHOP2.fromDeg + 5.6),
    footprint: [0.45, 0.45],
    height: 0.44,
    props: { slug: "ph-wooden-stool-01", finish: "asis", lod: true },
    zone: "shop",
    alt: "A small timber stool."
  },
  // clay archive runs on the library wings' end walls, beside the cabinet and the soil archive
  // (the west wing's pair both stand beyond its cabinet: its stamp post is by the inner wall)
  ...[
    { end: LIB3.fromDeg, sense: 1, radii: [SAT_WALL.outerFace - 3.1, SAT_WALL.outerFace - 1.62] },
    { end: LIB3.toDeg, sense: -1, radii: [SAT_WALL.innerFace + 1.7, SAT_WALL.outerFace - 1.7] }
  ].flatMap(
    ({ end, sense, radii }, w) => radii.map((r, k) => {
      const aDeg = fromEnd(r, end, SAT_WALL.t / 2 + 0.03 + ARCHIVE.depth / 2, sense);
      return {
        id: `library-archive-${w * 2 + k + 1}`,
        title: "Archive shelf",
        kind: "curved-shelf",
        position: at2(r, aDeg),
        rotationDeg: facingAlong(aDeg, sense),
        footprint: [ARCHIVE.w, ARCHIVE.depth],
        height: 0.14 + ARCHIVE.tiers * ARCHIVE.gap,
        props: {
          curveR: ARCHIVE.curveR,
          spanDeg: +(ARCHIVE.w / ARCHIVE.curveR / DEG).toFixed(2),
          tiers: ARCHIVE.tiers,
          tierGap: ARCHIVE.gap,
          depth: ARCHIVE.depth,
          finish: "clay",
          items: (w + k) % 2 ? "ph-book-encyclopedia-set-01|3\ntawa|6|buff\nbowl|3|grey" : "tawa|7|mixed\nph-book-encyclopedia-set-01|2\nlidded|3|buff",
          lit: true
        },
        zone: "library",
        alt: "Thin blades of clay against the end wall, holding bound ledgers and fired clay test discs."
      };
    })
  ),
  // the Kumartuli bench's tools and seats (the figure itself is the crafts list's)
  ...[
    { slug: "ph-folding-wooden-stool", dr: 0, da: 0, fp: [0.53, 0.55], h: 0.44 },
    { slug: "ph-wooden-bucket-01", dr: -0.7, da: 0.9, fp: [0.37, 0.34], h: 0.55 },
    { slug: "ph-wicker-basket-01", dr: 0.75, da: 1.1, fp: void 0, h: 0.12 },
    { slug: "ph-trowel-01", dr: 0.75, da: 1.6, fp: void 0, h: 0.1 },
    { slug: "ph-wooden-spoon", dr: 0.62, da: 1.85, fp: void 0, h: 0.03 },
    { slug: "ph-wooden-stool-01", dr: -0.55, da: -1.3, fp: [0.43, 0.44], h: 0.44 }
  ].map((d2, i) => ({
    id: `kumartuli-bench-${i + 1}`,
    title: d2.slug.includes("stool") ? "Stool" : d2.slug.includes("bucket") ? "Bucket" : d2.slug.includes("basket") ? "Basket of straw" : d2.slug.includes("spoon") ? "Wooden spoon" : "Trowel",
    kind: "sourced-model",
    position: at2(KUMARTULI.r + d2.dr, KUMARTULI.aDeg + d2.da),
    rotationDeg: facingIn(KUMARTULI.aDeg) + i * 37,
    ...d2.fp ? { footprint: d2.fp, height: d2.h } : {},
    props: { slug: d2.slug, finish: "asis", lod: true },
    zone: "theatre",
    alt: "A sculptor’s things beside the work: a stool, a bucket of slip, straw in a basket and a trowel."
  }))
];
var LANTERN_DEGS = [PARIKRAMA.fromDeg + 4, PARIKRAMA.fromDeg + 8, ...COURTS.map((c2) => c2.aDeg - 4), PARIKRAMA.toDeg - 8, PARIKRAMA.toDeg - 4];
var lanterns = [
  ...LANTERN_DEGS.map((aDeg, i) => ({
    id: `parikrama-lantern-${i + 1}`,
    title: "Lantern",
    kind: "sourced-model",
    position: at2(parapetIn(aDeg) + S.t / 2, aDeg, S.parapetH),
    rotationDeg: facingOut(aDeg),
    props: { slug: "ph-lantern-01", finish: "asis", lod: true },
    zone: parikramaZone(aDeg),
    alt: "A small lantern standing on the red parapet."
  })),
  ...[1, -1].map((side, i) => ({
    id: `portal-lantern-${i + 1}`,
    title: "Lantern",
    kind: "sourced-model",
    position: [side * (KEY.doorHalf + 0.55), 0, KEY.annexOuterZ + 0.35],
    rotationDeg: 0,
    footprint: [0.3, 0.3],
    height: 0.4,
    props: { slug: "ph-brass-diya-lantern", finish: "asis", lod: true },
    zone: "entrance-court",
    alt: "A brass lamp lantern beside the entrance portal."
  }))
];
var GRAND_INSTALLATIONS_OBJECTS = [...earthRoom, ...gates, ...flanks, ...sphereWell, ...wineHall, ...redRoom, ...gardens, ...rooms, ...lanterns];
var WINE_PLINTHS = WINE_DEGS.map((aDeg, i) => ({
  id: `wine-plinth-${i + 1}`,
  name: `W${i + 1}`,
  position: at2(WINE_R, aDeg),
  rotationDeg: facingIn(aDeg),
  width: WINE.width,
  treads: Array.from({ length: WINE.steps }, (_, k) => ({ y: WINE.height * (k + 1) / WINE.steps, z: WINE.depth / 2 - WINE.depth / WINE.steps * (k + 0.5) }))
}));
var WINE_PEDESTALS = BUST_DEGS.map((aDeg) => ({ position: at2(BUST_R, aDeg, BUST.h), rotationDeg: facingOut(aDeg) }));
var WINE_RELIEF = { position: at2(WINE_LAMPS - 0.06 - (0.36 + WINE.railDepth * 2) / 2, RELIEF_DEG, 0.9), rotationDeg: facingIn(RELIEF_DEG) };
var RED_ROOM_SHELVES = RR_SEGMENTS.map((s2, i) => ({ id: `red-shelf-${i + 1}`, bearingDeg: s2.mid, spanDeg: s2.span, tiers: RR_SHELF.tiers, tierGap: RR_SHELF.gap, kick: 0.14 }));
var RED_ROOM_PLINTH_TOP = [RR.cx, RR_PLINTH.tiers * RR_PLINTH.h, RR.cz];
var GARDEN_PLINTHS = gardens.filter((o) => o.kind === "round-plinth").map((o) => ({ id: o.id, top: [o.position[0], Number(o.props?.tiers ?? 1) * HORSE.h, o.position[2]], rotationDeg: o.rotationDeg ?? 0 }));
var EARTH_ROOM = { tableTop: [TABLE.x, TABLE.h, TABLE.z], tableR: TABLE.r };
var KUMARTULI_BENCH = at2(KUMARTULI.r, KUMARTULI.aDeg);

// src/museum/config/grandObjects/crafts.ts
var STUDY = [" — Study", " — अध्ययन", " — চর্চা"];
var study = (t2) => [t2[0] + STUDY[0], t2[1] + STUDY[1], t2[2] + STUDY[2]];
var W = {
  waterPot: ["Water Pot", "पानी का घड़ा", "জলের কলসি"],
  surahi: ["Water Flask", "सुराही", "সুরাই"],
  cup: ["Cup", "कुल्हड़", "ভাঁড়"],
  lamp: ["Oil Lamp", "दीया", "প্রদীপ"],
  kettle: ["Kettle", "केतली", "কেটলি"],
  bowl: ["Bowl", "कटोरा", "বাটি"],
  cookingPot: ["Cooking Pot", "हाँडी", "হাঁড়ি"],
  griddle: ["Griddle", "तवा", "তাওয়া"],
  tray: ["Tray", "थाली", "থালা"],
  lidded: ["Lidded Jar", "ढक्कनदार मर्तबान", "ঢাকনাওয়ালা বয়াম"],
  jar: ["Storage Jar", "मर्तबान", "বয়াম"],
  vase: ["Vase", "फूलदान", "ফুলদানি"],
  ghatam: ["Pot Drum", "घटम", "ঘটম"],
  horse: ["Horse", "घोड़ा", "ঘোড়া"],
  smallHorse: ["Small Horse", "छोटा घोड़ा", "ছোট ঘোড়া"],
  ornateHorse: ["Ornamented Horse", "सजा हुआ घोड़ा", "সাজানো ঘোড়া"],
  smokedHorse: ["Smoke-fired Horse", "धुएँ में पका घोड़ा", "ধোঁয়ায় পোড়া ঘোড়া"],
  guardian: ["Guardian Horse", "रक्षक घोड़ा", "রক্ষক ঘোড়া"],
  plaque: ["Plaque", "पट्टिका", "ফলক"],
  relief: ["Relief Panel", "उभरा फलक", "রিলিফ ফলক"],
  fragment: ["Relief Fragment", "उभरे फलक का अंश", "রিলিফের টুকরো"],
  coilPot: ["Coil-built Pot, Cut Open", "कुंडलियों से बना घड़ा, खुला कटा", "কুণ্ডলী দিয়ে গড়া পাত্র, কাটা"],
  coiled: ["Coil-built Pot", "कुंडलियों से बना घड़ा", "কুণ্ডলী দিয়ে গড়া পাত্র"],
  figure: ["Figure in Progress", "बनती हुई प्रतिमा", "তৈরি হতে থাকা প্রতিমা"],
  armature: ["Armature, Straw and Clay", "ढाँचा, पुआल और मिट्टी", "কাঠামো, খড় আর মাটি"],
  mask: ["Mask", "मुखौटा", "মুখোশ"],
  birdMask: ["Mask: Bird", "मुखौटा: पक्षी", "মুখোশ: পাখি"],
  lionMask: ["Mask: Lion", "मुखौटा: सिंह", "মুখোশ: সিংহ"],
  roofTile: ["Roof Tile with a Bird", "पक्षी वाला खपरैल", "পাখি-বসানো খোলা টালি"],
  figurine: ["Figurine", "मूर्तिका", "ছোট মূর্তি"],
  doll: ["Mother-and-Child Doll", "माँ-बच्चे की गुड़िया", "মা-ও-শিশু পুতুল"],
  lippan: ["Mud-and-Mirror Relief", "मिट्टी और शीशे का उभरा काम", "মাটি আর আয়নার রিলিফ"],
  lippanPanel: ["Mud-and-Mirror Panel", "मिट्टी और शीशे की पट्टी", "মাটি আর আয়নার প্যানেল"],
  glazedVase: ["Glazed Vase", "चमकदार फूलदान", "চকচকে ফুলদানি"],
  glazedJar: ["Glazed Jar", "चमकदार मर्तबान", "চকচকে বয়াম"],
  blackVase: ["Black Vase with Silver Lines", "चाँदी-सी रेखाओं वाला काला फूलदान", "রুপোলি রেখার কালো ফুলদানি"],
  blackBowl: ["Black Lidded Bowl", "ढक्कनदार काला कटोरा", "ঢাকনাওয়ালা কালো বাটি"],
  paintedPot: ["Painted Pot", "रँगा हुआ घड़ा", "রং করা পাত্র"],
  blueJar: ["Blue Floral Jar", "नीले फूलों वाला मर्तबान", "নীল ফুলের বয়াম"],
  slipBowl: ["Slip-trailed Bowl", "स्लिप से सजा कटोरा", "স্লিপে আঁকা বাটি"],
  ashJar: ["Ash-glazed Jar", "राख-ग्लेज़ वाला मर्तबान", "ছাই-গ্লেজের বয়াম"],
  pinkJar: ["Thin-walled Jar", "पतली दीवार का मर्तबान", "পাতলা দেওয়ালের বয়াম"]
};
var SILENT = ["A study made for this exhibition.", "इस प्रदर्शनी के लिए बनाया गया एक अध्ययन।", "এই প্রদর্শনীর জন্য তৈরি একটি চর্চা।"];
var CRAFT = new Map(CRAFTS.map((c2) => [c2.slug, c2]));
function craftText(slug, ring2) {
  const c2 = CRAFT.get(slug);
  if (traditionsVisible()) {
    const [en, hi, bn] = CRAFTS_CONFIRMED ? ["", "", ""] : ["Unconfirmed: ", "अपुष्ट: ", "অনিশ্চিত: "];
    return {
      description: `${en}${c2.name} · ${c2.place}. ${c2.caption}`,
      hi: `${hi}${c2.i18n.hi?.name ?? c2.name} · ${c2.i18n.hi?.place ?? c2.place}। ${c2.i18n.hi?.caption ?? c2.caption}`,
      bn: `${bn}${c2.i18n.bn?.name ?? c2.name} · ${c2.i18n.bn?.place ?? c2.place}। ${c2.i18n.bn?.caption ?? c2.caption}`
    };
  }
  if (ring2) return { description: STUDY_NOTE[ring2].en, hi: STUDY_NOTE[ring2].hi, bn: STUDY_NOTE[ring2].bn };
  const r = REGIONS[c2.region];
  return { description: `${r.en}. ${SILENT[0]}`, hi: `${r.hi}। ${SILENT[1]}`, bn: `${r.bn}। ${SILENT[2]}` };
}
var RING2 = { bankura: "a", molela: "b", longpi: "c" };
function piece(p) {
  const t2 = study(p.title);
  const d2 = craftText(p.craft, RING2[p.craft]);
  return {
    id: p.id,
    title: t2[0],
    kind: p.kind,
    position: p.position,
    rotationDeg: p.rotationDeg,
    footprint: p.footprint,
    height: p.height,
    props: p.props,
    interactive: true,
    inspectable: p.inspectable ?? p.height < 1.2,
    description: d2.description,
    zone: p.zone,
    placeholder: true,
    ...p.alt ? { alt: p.alt[0] } : {},
    i18n: { hi: { title: t2[1], description: d2.hi, ...p.alt ? { alt: p.alt[1] } : {} }, bn: { title: t2[2], description: d2.bn, ...p.alt ? { alt: p.alt[2] } : {} } }
  };
}
var vessel = (form, clay, burnish = 0.3, decor = "none") => ({ form, clay, burnish, decor });
function stand2(id, position, rotationDeg, footprint, height, zone, top = "plain", finish = "", extra = {}) {
  return { id, title: "Display stand", kind: "podium", position, rotationDeg, footprint, height, props: { ...finish ? { height, top, finish } : { height, top }, ...extra }, zone, i18n: { hi: { title: "प्रदर्शन चौकी" }, bn: { title: "প্রদর্শনী বেদি" } } };
}
function bracket(id, position, rotationDeg, w, d2, zone) {
  const h = 0.06;
  return { id, title: "Wall bracket", kind: "podium", position: [position[0], position[1] - h, position[2]], rotationDeg, height: h, props: { height: h, w, d: d2 }, zone, i18n: { hi: { title: "दीवार की ब्रैकेट" }, bn: { title: "দেওয়ালের তাক" } } };
}
function sourced(id, slug, position, rotationDeg, zone, o = {}) {
  const e = SOURCED_REGISTRY[slug];
  const h = o.h ?? (e ? e.bbox[4] - e.bbox[1] : 0.3);
  const credit = e ? { author: e.credit.author, source: e.credit.source, license: e.credit.license, title: e.credit.title, licenseUrl: e.credit.licenseUrl } : void 0;
  const title2 = o.title ?? [e?.credit.title ?? slug, e?.credit.title ?? slug, e?.credit.title ?? slug];
  return {
    id,
    title: title2[0],
    kind: "sourced-model",
    position,
    rotationDeg,
    height: h,
    footprint: o.footprint,
    props: { slug, finish: o.finish ?? e?.finish ?? "asis", lod: true, ...o.of ? { of: o.of } : {} },
    interactive: o.interactive ?? !!o.text,
    inspectable: !!o.text && h < 1.5,
    description: o.text?.[0],
    zone,
    credit,
    ...o.alt ? { alt: o.alt[0] } : {},
    i18n: { hi: { title: title2[1], ...o.text ? { description: o.text[1] } : {}, ...o.alt ? { alt: o.alt[1] } : {} }, bn: { title: title2[2], ...o.text ? { description: o.text[2] } : {}, ...o.alt ? { alt: o.alt[2] } : {} } }
  };
}
var num = (o, k, d2) => {
  const v = o.props?.[k];
  return typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" && !isNaN(Number(v)) ? Number(v) : d2;
};
var textOf = (o, k) => typeof o.props?.[k] === "string" ? o.props[k] : "";
function toWorld(o, x, y, z) {
  const r = (o.rotationDeg ?? 0) * DEG;
  return [o.position[0] + x * Math.cos(r) + z * Math.sin(r), o.position[1] + y, o.position[2] - x * Math.sin(r) + z * Math.cos(r)];
}
var installations = (kind, zone) => GRAND_INSTALLATIONS_OBJECTS.filter((o) => o.kind === kind && o.zone === zone);
function winePlinthTread(o, k) {
  const n2 = Math.max(1, Math.round(num(o, "steps", 3)));
  const D = num(o, "depth", 0.9);
  const H2 = num(o, "height", 1.1);
  const kk = Math.min(n2 - 1, k);
  return { y: H2 * (kk + 1) / n2, z: D / 2 - D / n2 * (kk + 0.5), width: num(o, "width", 2.4) };
}
var roundPlinthTop = (o) => Math.round(num(o, "tiers", 2)) * num(o, "h", 0.6);
function shelfSpot(o, tier, a) {
  const R2 = num(o, "curveR", 4.2);
  const depth = num(o, "depth", 0.32);
  const gap = num(o, "tierGap", 0.42);
  const rr = R2 - depth / 2 + depth * 0.45;
  const y = 0.14 + tier * gap + (tier === 0 ? 0.035 : 0);
  return toWorld(o, rr * Math.sin(a), y, R2 - rr * Math.cos(a));
}
var shelfSpan = (o) => num(o, "spanDeg", 40) * DEG;
var shelfRow = (o) => num(o, "curveR", 4.2) - num(o, "depth", 0.32) / 2 + num(o, "depth", 0.32) * 0.45;
function shelfFacing(o, a) {
  return (o.rotationDeg ?? 0) - a / DEG;
}
var GUARD_X = KEY.doorHalf + 1.4;
var GUARD_Z = KEY.annexOuterZ + 5.4;
var GUARDIANS = [-1, 1].map(
  (side, i) => piece({
    id: `craft-ayyanar-guardian-${i + 1}`,
    title: W.guardian,
    craft: "ayyanar",
    kind: "ayyanar-horse",
    position: [side * GUARD_X, 0, GUARD_Z],
    rotationDeg: side * -6,
    height: 4.2,
    footprint: [1.75, 3.3],
    props: { height: 4.2, paint: "weathered", seed: i + 1 },
    zone: "entrance-court",
    inspectable: false,
    alt: [
      "A horse taller than two people, built of clay over a plastered plinth, limewashed white over red and weathered by rain, wearing clay garlands, bells and a saddle cloth.",
      "दो आदमियों से ऊँचा मिट्टी का घोड़ा, पलस्तर किए चबूतरे पर; लाल पर सफ़ेद चूने की पुताई, बारिश से घिसी हुई; मिट्टी की मालाएँ, घंटियाँ और काठी का कपड़ा पहने।",
      "দুজন মানুষের চেয়েও উঁচু মাটির ঘোড়া, পলেস্তারা করা বেদির ওপর; লালের ওপর চুনকাম, বৃষ্টিতে ক্ষয়ে যাওয়া; গায়ে মাটির মালা, ঘণ্টা আর জিনের কাপড়।"
    ]
  })
);
var HERD_A = 5;
var HERD_R = KEY.podiumR - 4.6;
var HERD_STEPS = [
  { w: 3, len: 2.7, h: 0.4 },
  { w: 2.7, len: 1.85, h: 1.1 },
  { w: 2.4, len: 1, h: 1.8 }
];
function herdAt(x, out, y) {
  const [cx, cz] = polar(HERD_R + out, HERD_A);
  const tx = -Math.sin(HERD_A * DEG);
  const tz = Math.cos(HERD_A * DEG);
  return [cx + tx * x, y, cz + tz * x];
}
var stepOut = (i) => (HERD_STEPS[0].len - HERD_STEPS[i].len) / 2;
var HERD_HORSES = [
  { x: -0.85, out: -1.12, step: 0, h: 0.4, flip: false, vacant: true },
  { x: 0.5, out: -1.12, step: 0, h: 0.5, flip: true, team: "horse-figurine" },
  { x: -0.1, out: -0.8, step: 0, h: 0.56, flip: false },
  { x: 0.95, out: -0.7, step: 0, h: 0.64, flip: true },
  { x: -0.75, out: -0.3, step: 1, h: 0.82, flip: false },
  { x: 0.7, out: -0.18, step: 1, h: 0.96, flip: true },
  { x: -0.02, out: 0.1, step: 1, h: 1.1, flip: false },
  { x: -0.55, out: 0.6, step: 2, h: 1.2, flip: true },
  { x: 0.45, out: stepOut(2), step: 2, h: 1.6, flip: false, team: "bankura-horse" }
];
var HERD_FLOOR = { r: HERD_R - 1.7, aDeg: HERD_A + 20, w: 0.8, len: 1.45, h: 0.12 };
function herdFloorAt(y) {
  const [x, z] = polar(HERD_FLOOR.r, HERD_FLOOR.aDeg);
  return [x, y, z];
}
var HERD2 = [
  // footprint [across, along]: the podium's local x is tangential, its z radial
  // rose-lime steps (not the oxblood lacquer): under the red light they stay a warm red, never black
  // lacquered red (a low roughness, so the steps carry a sheen) with a brass lip on every edge
  ...HERD_STEPS.map((st, i) => stand2(`herd-plinth-${i + 1}`, herdAt(0, stepOut(i), 0), facingIn(HERD_A), [st.w, st.len], st.h, "ring-a", "plain", "#a8382a", { roughness: 0.3, edge: true })),
  // the life-size horse's floor plinth, in the Herd's lacquer
  stand2("herd-floor-plinth", herdFloorAt(0), facingIn(HERD_FLOOR.aDeg), [HERD_FLOOR.w, HERD_FLOOR.len], HERD_FLOOR.h, "ring-a", "plain", "#a8382a", { roughness: 0.3, edge: true }),
  ...HERD_HORSES.flatMap(
    (hh, i) => hh.team || hh.vacant ? [] : piece({
      id: `craft-bankura-herd-${i + 1}`,
      title: hh.h > 1 ? W.horse : W.smallHorse,
      craft: "bankura",
      kind: "terracotta-horse",
      position: herdAt(hh.x, hh.out, HERD_STEPS[hh.step].h),
      // side-on to the walk: the body (the model's x) runs along the plinth
      rotationDeg: facingIn(HERD_A) + 90 + (hh.flip ? 180 : 0),
      height: hh.h,
      props: { scale: hh.h / 0.5, style: "bankura" },
      zone: "ring-a",
      inspectable: hh.h < 1
    })
  )
];
function herdPlace(slug) {
  const hh = HERD_HORSES.find((h) => h.team === slug);
  if (!hh) throw new Error(`crafts.ts: no Herd place for ${slug}`);
  return { position: herdAt(hh.x, hh.out, HERD_STEPS[hh.step].h), aDeg: HERD_A, step: `herd-plinth-${hh.step + 1}`, zone: "ring-a" };
}
function herdFloorPlace() {
  return { position: herdFloorAt(HERD_FLOOR.h), aDeg: HERD_FLOOR.aDeg, plinth: "herd-floor-plinth", size: [HERD_FLOOR.w, HERD_FLOOR.len], zone: "ring-a" };
}
var B_ANGLES = MUSEUM.podium.anglesDeg.b;
var NICHE_SILL = 0.9;
var NICHE_R = KEY.ringR + 0.35 / 2;
var B_PLAQUES = [
  { motif: "rider", size: 1.1, title: [`${W.plaque[0]}: Rider`, `${W.plaque[1]}: अश्वारोही`, `${W.plaque[2]}: অশ্বারোহী`] },
  { motif: "deity", size: 1.1, title: [`${W.plaque[0]}: Seated Figure`, `${W.plaque[1]}: आसीन आकृति`, `${W.plaque[2]}: উপবিষ্ট মূর্তি`] },
  { motif: "canopy", size: 1.1, title: [`${W.plaque[0]}: Figure under a Canopy`, `${W.plaque[1]}: छत्र के नीचे आकृति`, `${W.plaque[2]}: চাঁদোয়ার নিচে মূর্তি`] },
  { motif: "serpent", size: 1.1, title: [`${W.plaque[0]}: Serpent`, `${W.plaque[1]}: नाग`, `${W.plaque[2]}: নাগ`] },
  { motif: "procession", size: 1.1, title: [`${W.plaque[0]}: Procession`, `${W.plaque[1]}: शोभायात्रा`, `${W.plaque[2]}: শোভাযাত্রা`] }
];
var NICHE_PLAQUES = B_PLAQUES.map((p, i) => {
  const a = (B_ANGLES[i] + B_ANGLES[i + 1]) / 2;
  return piece({
    id: `craft-molela-niche-${i + 1}`,
    title: p.title,
    craft: "molela",
    kind: "votive-plaque",
    position: at2(NICHE_R, a, NICHE_SILL + 0.05),
    rotationDeg: facingIn(a),
    height: p.size,
    props: { motif: p.motif, size: p.size },
    zone: "ring-b"
  });
});
var TABLE_A = (B_ANGLES[3] + B_ANGLES[4]) / 2 + 2.5;
var TABLE_R = KEY.podiumR - 1.9;
var TABLE_H = 0.4;
var tableAt = (dx, dz, y) => {
  const [x, z] = polar(TABLE_R, TABLE_A);
  return [x + dx, y, z + dz];
};
var MAKERS_TABLE = [
  {
    id: "makers-chowki",
    title: "Chowki",
    kind: "round-plinth",
    position: tableAt(0, 0, 0),
    rotationDeg: 0,
    footprint: [1.2, 1.2],
    height: TABLE_H,
    props: { tiers: 1, r: 0.6, h: TABLE_H, color: "#9a5a40" },
    zone: "ring-b",
    alt: "A low round slab of fired clay, the height a maker sits at on the floor.",
    i18n: { hi: { title: "चौकी" }, bn: { title: "চৌকি" } }
  },
  piece({
    id: "craft-molela-in-progress",
    title: [`${W.plaque[0]} in Progress`, `बनती हुई ${W.plaque[1]}`, `তৈরি হতে থাকা ${W.plaque[2]}`],
    craft: "molela",
    kind: "votive-plaque",
    position: tableAt(0, 0.05, TABLE_H),
    rotationDeg: facingIn(TABLE_A),
    height: 0.5,
    props: { motif: "rider", size: 0.5 },
    zone: "ring-b"
  }),
  sourced("makers-trowel", "ph-trowel-01", tableAt(0.32, -0.18, TABLE_H), 30, "ring-b"),
  sourced("makers-spoon", "ph-wooden-spoon", tableAt(-0.3, -0.22, TABLE_H), 110, "ring-b"),
  piece({ id: "craft-molela-water-cup", title: W.cup, craft: "molela", kind: "clay-vessel", position: tableAt(-0.34, 0.18, TABLE_H), rotationDeg: 0, height: 0.1, props: vessel("kulhad", "red", 0), zone: "ring-b" })
];
var ISLAND_A = MUSEUM.podium.anglesDeg.c[3] - 10;
var ISLAND_R = KEY.podiumR - 1.5;
var ISLAND = { r: 1.2, h: 0.42 };
var islandAt = (r, a) => {
  const [cx, cz] = polar(ISLAND_R, ISLAND_A);
  return [cx + r * Math.cos(a * DEG), ISLAND.h, cz + r * Math.sin(a * DEG)];
};
var BLACK_WARE = [
  { word: "kettle", form: "kettle", h: 0.28, r: 0.32, a: 20 },
  { word: "cookingPot", form: "handi", h: 0.3, r: 0.3, a: 140 },
  { word: "jar", form: "matka", h: 0.36, r: 0.28, a: 260 },
  { word: "kettle", form: "kettle", h: 0.22, r: 0.86, a: 0 },
  { word: "blackBowl", form: "lidded", h: 0.18, r: 0.86, a: 45 },
  { word: "tray", form: "tawa", h: 0.05, r: 0.86, a: 90 },
  { word: "blackBowl", form: "lidded", h: 0.2, r: 0.86, a: 135 },
  { word: "kettle", form: "kettle", h: 0.25, r: 0.86, a: 180 },
  { word: "bowl", form: "bowl", h: 0.1, r: 0.86, a: 225 },
  { word: "tray", form: "tawa", h: 0.05, r: 0.86, a: 270 },
  { word: "blackBowl", form: "lidded", h: 0.16, r: 0.86, a: 315 },
  { word: "cookingPot", form: "handi", h: 0.22, r: 0.58, a: 200 }
];
var LONGPI_TEAPOT = {
  replaces: 0,
  id: "longpi-teapot-scan",
  slug: "sf-longpi-teapot",
  title: ["Teapot, Longpi", "चायदानी, लोंगपी", "চায়ের কেটলি, লংপি"],
  text: [
    "Longpi pottery from Ukhrul, Manipur: a teapot of black serpentine rock and clay, shaped by hand without a wheel, polished with leaves after firing, with a cane-wrapped handle. Shown from a 3D scan by Sparsh Batra.",
    "मणिपुर के उखरुल के लोंगपी मृद्भांड: काली सर्पेन्टाइन चट्टान और मिट्टी की चायदानी, बिना चाक के हाथ से गढ़ी, पकाने के बाद पत्तियों से चमकाई, बेंत से लिपटे हत्थे वाली। स्पर्श बत्रा के 3D स्कैन से।",
    "মণিপুরের উখরুলের লংপি মৃৎপাত্র: কালো সার্পেন্টাইন পাথর আর মাটির চায়ের কেটলি, চাক ছাড়াই হাতে গড়া, পোড়ানোর পরে পাতা দিয়ে ঘষে চকচকে, বেত জড়ানো হাতল। স্পর্শ বাত্রার 3D স্ক্যান থেকে।"
  ],
  alt: [
    "A round black clay teapot with a lid and a short spout, a tall cane handle arching over it.",
    "ढक्कन और छोटी टोंटी वाली गोल काली मिट्टी की चायदानी, ऊपर बेंत का ऊँचा मेहराबदार हत्था।",
    "ঢাকনা আর ছোট নলওয়ালা গোল কালো মাটির চায়ের কেটলি, ওপরে বেতের উঁচু বাঁকা হাতল।"
  ]
};
var BLACK_ISLAND = [
  {
    id: "black-ware-island",
    title: "Black ware table",
    kind: "round-plinth",
    position: at2(ISLAND_R, ISLAND_A),
    rotationDeg: 0,
    footprint: [ISLAND.r * 2, ISLAND.r * 2],
    height: ISLAND.h,
    // a dark slate top (p04: black ware on slate under one cool beam)
    props: { tiers: 1, r: ISLAND.r, h: ISLAND.h, color: "#141719", roughness: 0.5 },
    zone: "ring-c",
    i18n: { hi: { title: "काले मृद्भांडों की मेज़" }, bn: { title: "কালো মৃৎপাত্রের টেবিল" } }
  },
  ...BLACK_WARE.map(
    (w, i) => (
      // the inner ring's first kettle is a real one: a Longpi teapot, from a 3D scan (the rest stay studies)
      i === LONGPI_TEAPOT.replaces ? sourced(LONGPI_TEAPOT.id, LONGPI_TEAPOT.slug, islandAt(w.r, w.a + ISLAND_A), w.a * 1.7, "ring-c", { title: LONGPI_TEAPOT.title, text: LONGPI_TEAPOT.text, alt: LONGPI_TEAPOT.alt, of: "longpi" }) : piece({
        id: `craft-longpi-island-${i + 1}`,
        title: W[w.word],
        craft: "longpi",
        kind: "clay-vessel",
        position: islandAt(w.r, w.a + ISLAND_A),
        rotationDeg: w.a * 1.7,
        height: w.h,
        footprint: void 0,
        props: { ...vessel(w.form, "black", 0.85) },
        zone: "ring-c"
      })
    )
  )
];
var BAL = MUSEUM.balcony;
var REG = MUSEUM.upperRegister;
var REG_FROM = BAL.fromDeg - 360;
var REG_TO = BAL.toDeg - 360;
var REG_PITCH = (REG_TO - REG_FROM) / REG.niches;
var regionZone = (a) => a >= MUSEUM.fins.atDeg[0] ? "ring-a" : a >= MUSEUM.fins.atDeg[1] ? "ring-b" : "ring-c";
var NICHE_SILL_Y = (REG.y0 + REG.y1) / 2 - REG.niche.height / 2;
var NICHE_FILL = 0.6;
var NICHE_STAND = 0.06;
var REG_R = KEY.ringR + REG.niche.depth * 0.45;
var nicheDeg = (i) => REG_FROM + (i + 0.75) * REG_PITCH;
var panelDeg = (i) => REG_FROM + (i + 1.25) * REG_PITCH;
var nicheH = (p) => {
  const H2 = REG.niche.height * NICHE_FILL;
  const form = typeof p.props.form === "string" ? p.props.form : "";
  if (form === "bowl" || form === "tawa") return 0.3;
  if (form === "kulhad") return 0.46;
  return H2;
};
var REGISTER_PIECES = [
  { craft: "longpi", word: "kettle", kind: "clay-vessel", h: 0.34, props: vessel("kettle", "black", 0.85) },
  { craft: "manamadurai", word: "ghatam", kind: "clay-vessel", h: 0.42, props: vessel("ghatam", "red", 0.3) },
  { craft: "villianur", word: "horse", kind: "terracotta-horse", h: 0.6, props: { scale: 1.2, style: "bankura" } },
  { craft: "ayyanar", word: "guardian", kind: "ayyanar-horse", h: 0.8, props: { height: 0.8, paint: "white", seed: 3 } },
  { craft: "studio", word: "ashJar", kind: "clay-vessel", h: 0.44, props: vessel("jar", "grey", 0.4, "ash-glaze") },
  { craft: "odisha", word: "smokedHorse", kind: "terracotta-horse", h: 0.56, props: { scale: 1.1, style: "sonepur" } },
  { craft: "kumartuli", word: "armature", kind: "kumartuli-figure", h: 0.9, props: { stage: "straw", height: 0.9 } },
  { craft: "asharikandi", word: "waterPot", kind: "clay-vessel", h: 0.42, props: vessel("matka", "terracotta", 0.2) },
  { craft: "andro", word: "coiled", kind: "coil-pot", h: 0.46, props: { coils: 16, cutaway: false } },
  { craft: "majuli", word: "mask", kind: "majuli-mask", h: 0.95, props: { form: "face", paint: true } },
  { craft: "molela", word: "plaque", kind: "votive-plaque", h: 0.7, props: { motif: "deity", size: 0.7 } },
  { craft: "bishnupur", word: "fragment", kind: "relief-register", h: 0.55, props: { panels: 1, scene: "procession", weather: 0.7 } },
  { craft: "khurja", word: "glazedVase", kind: "clay-vessel", h: 0.46, props: vessel("vase", "buff", 0.5, "slip-flowers") },
  { craft: "chinhat", word: "vase", kind: "clay-vessel", h: 0.42, props: vessel("vase", "buff", 0.5, "blue-floral") },
  { craft: "nizamabad", word: "blackVase", kind: "clay-vessel", h: 0.46, props: vessel("surahi", "black", 0.9, "silver-incision") },
  { craft: "gorakhpur", word: "ornateHorse", kind: "terracotta-horse", h: 0.62, props: { scale: 1.24, style: "gorakhpur" } },
  { craft: "bankura", word: "horse", kind: "terracotta-horse", h: 0.64, props: { scale: 1.28, style: "bankura" } },
  { craft: "khavda", word: "paintedPot", kind: "clay-vessel", h: 0.4, props: vessel("matka", "buff", 0.2, "geru-dots") },
  { craft: "pokaran", word: "pinkJar", kind: "clay-vessel", h: 0.44, props: vessel("jar", "pink", 0.2) },
  { craft: "blue-pottery", word: "blueJar", kind: "clay-vessel", h: 0.42, props: vessel("jar", "quartz", 0.6, "blue-floral") },
  { craft: "studio", word: "slipBowl", kind: "clay-vessel", h: 0.2, props: vessel("bowl", "terracotta", 0.4, "trailed-slip") },
  { craft: "chinhat", word: "cup", kind: "clay-vessel", h: 0.18, props: vessel("kulhad", "buff", 0.5, "blue-floral") },
  { craft: "molela", word: "plaque", kind: "votive-plaque", h: 0.7, props: { motif: "canopy", size: 0.7 } },
  { craft: "bankura", word: "waterPot", kind: "clay-vessel", h: 0.4, props: vessel("matka", "terracotta", 0.35) }
];
var UPPER_REGISTER = REGISTER_PIECES.flatMap((p, i) => {
  const a = nicheDeg(i);
  const zone = regionZone(a);
  const rot = facingIn(a);
  const flat = p.kind === "relief-register" || p.kind === "votive-plaque";
  const h = nicheH(p);
  const k = h / p.h;
  const props = { ...p.props };
  if (typeof props.scale === "number") props.scale = props.scale * k;
  if (typeof props.size === "number") props.size = h;
  if (typeof props.height === "number") props.height = h;
  const y = NICHE_SILL_Y + NICHE_STAND;
  return [
    bracket(`register-bracket-${i + 1}`, at2(REG_R, a, y), rot, 0.6, 0.28, zone),
    piece({
      id: `craft-${p.craft}-register-${i + 1}`,
      title: W[p.word],
      craft: p.craft,
      kind: p.kind,
      // flat pieces stand against the niche's back
      position: at2(REG_R + (flat ? REG.niche.depth * 0.3 : 0), a, y),
      // the guardian maquette turns side-on to the room, like the horses
      rotationDeg: p.kind === "ayyanar-horse" ? rot + 90 : rot,
      height: h,
      props,
      zone,
      inspectable: true
    })
  ];
});
var RELIEF_SCENES = ["epic", "procession", "boats", "daily"];
var REGISTER_RELIEFS = Array.from({ length: 12 }, (_, j) => {
  const i = REG.niches - 2 - j;
  const a = panelDeg(i);
  const size = 0.95;
  return piece({
    id: `craft-bishnupur-relief-${j + 1}`,
    title: W.relief,
    craft: "bishnupur",
    kind: "relief-register",
    position: at2(KEY.ringR - 0.01, a, (REG.y0 + REG.y1) / 2 - size / 2),
    rotationDeg: facingIn(a),
    height: size,
    props: { panels: 1, scene: RELIEF_SCENES[j % 4], weather: 0.35 + j % 3 * 0.2 },
    zone: regionZone(a),
    inspectable: false
  });
});
var F = MUSEUM.innerMainWall;
var F_NICHE_A = (F.fromDeg + F.toDeg) / 2;
var F_PLINTH_R = F.r - F.thickness / 2 - Math.min(F.niche.depth, 0.6) / 2;
var F_PLINTH_H = 1.4;
var F_COURT = [
  stand2("f-niche-plinth", at2(F_PLINTH_R, F_NICHE_A), facingIn(F_NICHE_A), [0.56, 0.56], F_PLINTH_H, "inner"),
  // shown large (≈ 60 % of the niche's height above the plinth), like p07l's lit niche figure
  sourced("elsewhere-forme-sortant", "wc-forme-sortant-de-la-matiere", at2(F_PLINTH_R, F_NICHE_A, F_PLINTH_H), facingIn(F_NICHE_A), "inner", {
    h: F.niche.height * 0.38,
    // a pale buff clay finish: against the niche's glowing red the grey read as a dark lump
    finish: "buff",
    title: ["Form Rising from Matter", "पदार्थ से उठता रूप", "পদার্থ থেকে উঠে আসা রূপ"],
    text: [
      "A sculpture by Paul Le Goff, “La forme sortant de la matière”: a figure emerging from an uncut block. Shown from a 3D scan, in a pale clay finish, as the court’s one figure.",
      "पॉल ल गॉफ़ की मूर्ति, “ला फ़ॉर्म सॉर्तां द ला मातियेर”: बिना तराशे ढोके से उभरती एक आकृति। 3D स्कैन से, हल्की मिट्टी जैसी सतह में, आँगन की अकेली आकृति के रूप में।",
      "পল ল গফের ভাস্কর্য, “লা ফর্ম সর্তাঁ দ্য লা মাতিয়ের”: না-কাটা পাথরের খণ্ড থেকে বেরিয়ে আসা এক মূর্তি। 3D স্ক্যান থেকে, হালকা মাটির রঙে, উঠোনের একমাত্র মূর্তি হিসেবে।"
    ]
  })
];
var LIPPAN = {
  id: "craft-lippan-wall",
  title: "Mud-and-Mirror Relief — Study",
  kind: "lippan-wall",
  position: [0, 0, 0],
  props: { pattern: "lattice", mirrors: 0.55, surfaces: "f-outer-1,f-outer-2,f-outer-3,f-outer-4,f-outer-5" },
  zone: "entry-e",
  placeholder: true,
  description: craftText("lippan").description,
  alt: "A long band of raised clay coils, washed white on a mud plaster ground, with small round mirrors set into the knots of a diamond lattice.",
  i18n: {
    hi: { title: "मिट्टी और शीशे का उभरा काम — अध्ययन", description: craftText("lippan").hi, alt: "मिट्टी के पलस्तर पर सफ़ेद पुती उभरी कुंडलियों की लंबी पट्टी; हीरे जैसी जाली की गाँठों में छोटे गोल शीशे जड़े।" },
    bn: { title: "মাটি আর আয়নার রিলিফ — চর্চা", description: craftText("lippan").bn, alt: "মাটির পলেস্তারার ওপর সাদা করা উঁচু কুণ্ডলীর লম্বা পাড়; হিরের মতো জালির গিঁটে ছোট গোল আয়না বসানো।" }
  }
};
var E = (slug, title2, text2) => ({ slug, title: title2, text: text2 });
var SCAN = [" Shown from a 3D scan.", " 3D स्कैन से।", " 3D স্ক্যান থেকে।"];
var scan = (t2) => [t2[0] + SCAN[0], t2[1] + SCAN[1], t2[2] + SCAN[2]];
var FIRST_SETS = [
  [
    E("wc-kaen-doki-jomon-flame-pot", ["Flame-rimmed Pot, Jōmon Japan", "ज्वाला-किनारी घड़ा, जोमोन जापान", "শিখা-কানার পাত্র, জোমোন জাপান"], scan([
      "Clay elsewhere. A pot of the middle Jōmon period, about 5,000 years old, from Umataka, Nagaoka, Japan: built up in coils, its rim rising in thick loops of clay like flames. In a plain clay finish.",
      "मिट्टी, कहीं और। जापान के नागाओका के उमाताका से मध्य जोमोन काल का, लगभग 5,000 वर्ष पुराना घड़ा: कुंडलियों से गढ़ा गया, किनारा मिट्टी के मोटे घुमावों में लपटों-सा उठता है। सादी मिट्टी की सतह में।",
      "মাটি, অন্যত্র। জাপানের নাগাওকার উমাতাকা থেকে মধ্য জোমোন যুগের, প্রায় ৫,০০০ বছরের পুরনো পাত্র: কুণ্ডলী জুড়ে গড়া, কানা উঠেছে মাটির মোটা পাকে শিখার মতো। সাদামাটা মাটির রঙে।"
    ])),
    E("wc-dogu-clay-figurine", ["Clay Figurine (Dogū), Japan", "मिट्टी की मूर्तिका (दोगू), जापान", "মাটির মূর্তি (দোগু), জাপান"], scan([
      "Clay elsewhere. A clay figurine of the Jōmon period, found at Umataka, Nagaoka, Japan.",
      "मिट्टी, कहीं और। जापान के नागाओका के उमाताका में मिली जोमोन काल की मिट्टी की मूर्तिका।",
      "মাটি, অন্যত্র। জাপানের নাগাওকার উমাতাকায় পাওয়া জোমোন যুগের মাটির মূর্তি।"
    ]))
  ],
  [
    E("si-colonoware-pot", ["Colonoware Pot, South Carolina", "कोलोनोवेयर घड़ा, दक्षिण कैरोलिना", "কলোনোওয়্যার পাত্র, দক্ষিণ ক্যারোলিনা"], scan([
      "Clay elsewhere. A hand-built, low-fired pot of the kind called colonoware, from the Cooper River, Charleston County, South Carolina, USA (National Museum of African American History and Culture).",
      "मिट्टी, कहीं और। हाथ से गढ़ा, कम आँच पर पका, कोलोनोवेयर कहलाने वाली क़िस्म का घड़ा; कूपर नदी, चार्ल्सटन काउंटी, दक्षिण कैरोलिना, अमेरिका से।",
      "মাটি, অন্যত্র। হাতে গড়া, কম আঁচে পোড়া, কলোনোওয়্যার নামের ধরনের পাত্র; কুপার নদী, চার্লসটন কাউন্টি, দক্ষিণ ক্যারোলিনা, আমেরিকা থেকে।"
    ])),
    E("si-stoneware-jug-commeraw", ["Stoneware Jug, New York", "स्टोनवेयर सुराही, न्यूयॉर्क", "স্টোনওয়্যার জগ, নিউ ইয়র্ক"], scan([
      "Clay elsewhere. A salt-glazed stoneware jug by Thomas Commeraw, a potter working in New York around 1800 (National Museum of African American History and Culture).",
      "मिट्टी, कहीं और। लगभग 1800 के आसपास न्यूयॉर्क में काम करने वाले कुम्हार थॉमस कॉमेरॉ की नमक-ग्लेज़ वाली स्टोनवेयर सुराही।",
      "মাটি, অন্যত্র। ১৮০০ নাগাদ নিউ ইয়র্কে কাজ করা কুমোর টমাস কমেরর নুন-গ্লেজের স্টোনওয়্যার জগ।"
    ])),
    E("si-delft-ewer", ["Tin-glazed Ewer, Delft", "टिन-ग्लेज़ वाली झारी, डेल्फ़्ट", "টিন-গ্লেজের ঝারি, ডেলফট"], scan([
      "Clay elsewhere. An ewer of tin-glazed earthenware, the white-and-blue ware of Delft in the Netherlands (Cooper Hewitt, Smithsonian Design Museum).",
      "मिट्टी, कहीं और। टिन-ग्लेज़ वाले मिट्टी के बर्तन की झारी, नीदरलैंड के डेल्फ़्ट का सफ़ेद-नीला माल।",
      "মাটি, অন্যত্র। টিন-গ্লেজের মাটির ঝারি, নেদারল্যান্ডসের ডেলফটের সাদা-নীল পাত্র।"
    ]))
  ],
  [
    E("si-kylix", ["Kylix, Ancient Greece", "काइलिक्स, प्राचीन यूनान", "কাইলিক্স, প্রাচীন গ্রিস"], scan([
      "Clay elsewhere. A kylix, the shallow two-handled drinking cup of ancient Greece (Cooper Hewitt, Smithsonian Design Museum).",
      "मिट्टी, कहीं और। काइलिक्स, प्राचीन यूनान का दो हत्थों वाला उथला पीने का प्याला।",
      "মাটি, অন্যত্র। কাইলিক্স, প্রাচীন গ্রিসের দুই হাতলওয়ালা অগভীর পানপাত্র।"
    ])),
    E("wc-msr-vase-aryballisque", ["Aryballos-shaped Vase, Toulouse", "अरिबालोस-आकार का पात्र, तूलूज़", "অ্যারিবালোস-আকারের পাত্র, তুলুজ"], scan([
      "Clay elsewhere. A small round-bodied flask of the ancient Mediterranean (Musée Saint-Raymond, Toulouse). In a terracotta finish.",
      "मिट्टी, कहीं और। प्राचीन भूमध्यसागरीय क्षेत्र की गोल पेट वाली छोटी कुप्पी (म्यूज़े सें-रेमों, तूलूज़)। टेराकोटा सतह में।",
      "মাটি, অন্যত্র। প্রাচীন ভূমধ্যসাগরীয় অঞ্চলের গোল পেটের ছোট কুপি (মিউজে স্যাঁ-রেমোঁ, তুলুজ)। টেরাকোটা রঙে।"
    ])),
    E("wc-roman-pottery-r3950", ["Roman Pottery, Apulum", "रोमन मृद्भांड, अपुलम", "রোমান মৃৎপাত্র, অ্যাপুলাম"], scan([
      "Clay elsewhere. Roman pottery from the governor’s palace at Apulum, Roman Dacia, now Alba Iulia, Romania (Muzeul Național al Unirii Alba Iulia). In a red-slip finish.",
      "मिट्टी, कहीं और। रोमन डेशिया के अपुलम (आज का आल्बा यूलिया, रोमानिया) के राज्यपाल-महल से रोमन मृद्भांड। लाल स्लिप सतह में।",
      "মাটি, অন্যত্র। রোমান ডেসিয়ার অ্যাপুলাম (আজকের আলবা ইউলিয়া, রোমানিয়া) গভর্নরের প্রাসাদ থেকে রোমান মৃৎপাত্র। লাল স্লিপ রঙে।"
    ])),
    E("wc-roman-pottery-r3997", ["Roman Jug, Apulum", "रोमन सुराही, अपुलम", "রোমান জগ, অ্যাপুলাম"], scan([
      "Clay elsewhere. A Roman vessel from the same palace at Apulum (Muzeul Național al Unirii Alba Iulia). In a red-slip finish.",
      "मिट्टी, कहीं और। अपुलम के उसी महल से एक रोमन पात्र। लाल स्लिप सतह में।",
      "মাটি, অন্যত্র। অ্যাপুলামের সেই প্রাসাদ থেকেই একটি রোমান পাত্র। লাল স্লিপ রঙে।"
    ]))
  ],
  [
    E("wc-geto-dacian-biconical-vessel", ["Biconical Vessel, Chirnogi", "द्विशंकु पात्र, किर्नोगी", "দ্বিশঙ্কু পাত্র, কির্নোগি"], scan([
      "Clay elsewhere. A Geto-Dacian vessel with a sharply turned shoulder, found at Chirnogi, Romania (Institutul Național al Patrimoniului).",
      "मिट्टी, कहीं और। तीखे मुड़े कंधे वाला गेटो-डेशियन पात्र, किर्नोगी, रोमानिया में मिला।",
      "মাটি, অন্যত্র। তীক্ষ্ণ বাঁকা কাঁধের গেটো-ডেসিয়ান পাত্র, রোমানিয়ার কির্নোগিতে পাওয়া।"
    ])),
    E("wc-neolithic-pottery", ["Neolithic Vessel", "नवपाषाण काल का पात्र", "নবপ্রস্তর যুগের পাত্র"], scan([
      "Clay elsewhere. A pottery vessel of the Neolithic, scanned by Călin Șuteu.",
      "मिट्टी, कहीं और। नवपाषाण काल का मिट्टी का पात्र; स्कैन: कालिन शुतेउ।",
      "মাটি, অন্যত্র। নবপ্রস্তর যুগের মাটির পাত্র; স্ক্যান: কালিন শুতেউ।"
    ])),
    E("wc-neolithic-clay-idol", ["Neolithic Clay Idol", "नवपाषाण काल की मिट्टी की मूर्ति", "নবপ্রস্তর যুগের মাটির মূর্তি"], scan([
      "Clay elsewhere. A small clay figure of the Neolithic, scanned by Călin Șuteu.",
      "मिट्टी, कहीं और। नवपाषाण काल की छोटी मिट्टी की आकृति; स्कैन: कालिन शुतेउ।",
      "মাটি, অন্যত্র। নবপ্রস্তর যুগের ছোট মাটির মূর্তি; স্ক্যান: কালিন শুতেউ।"
    ]))
  ],
  [
    E("wc-mahg-terracotta-man-holding-child", ["Man Holding a Child, Terracotta", "बच्चे को थामे आदमी, टेराकोटा", "শিশু কোলে পুরুষ, টেরাকোটা"], scan([
      "Clay elsewhere. A terracotta figurine of a man holding a child (Musée d’art et d’histoire, Geneva).",
      "मिट्टी, कहीं और। बच्चे को थामे आदमी की टेराकोटा मूर्तिका (म्यूज़े द’आर ए द’इस्तुआर, जिनेवा)।",
      "মাটি, অন্যত্র। শিশু কোলে এক পুরুষের টেরাকোটা মূর্তি (মিউজে দার এ দিস্তোয়ার, জেনেভা)।"
    ])),
    E("wc-mahg-terracotta-tambourine-player", ["Tambourine Player, Terracotta", "डफ़ बजाने वाली, टेराकोटा", "খঞ্জনি বাদক, টেরাকোটা"], scan([
      "Clay elsewhere. A terracotta figurine of a tambourine player (Musée d’art et d’histoire, Geneva).",
      "मिट्टी, कहीं और। डफ़ बजाती आकृति की टेराकोटा मूर्तिका (म्यूज़े द’आर ए द’इस्तुआर, जिनेवा)।",
      "মাটি, অন্যত্র। খঞ্জনি বাজানো এক মূর্তির টেরাকোটা প্রতিমা (মিউজে দার এ দিস্তোয়ার, জেনেভা)।"
    ])),
    E("wc-mahg-standing-man-figurine", ["Standing Man, Figurine", "खड़ा आदमी, मूर्तिका", "দাঁড়ানো পুরুষ, মূর্তি"], scan([
      "Clay elsewhere. A small figure of a standing man (Musée d’art et d’histoire, Geneva). In a terracotta finish.",
      "मिट्टी, कहीं और। खड़े आदमी की छोटी आकृति (म्यूज़े द’आर ए द’इस्तुआर, जिनेवा)। टेराकोटा सतह में।",
      "মাটি, অন্যত্র। দাঁড়ানো এক পুরুষের ছোট মূর্তি (মিউজে দার এ দিস্তোয়ার, জেনেভা)। টেরাকোটা রঙে।"
    ])),
    E("wc-bust-singing-woman", ["Bust of a Singing Woman", "गाती स्त्री का आवक्ष", "গায়িকা নারীর আবক্ষ মূর্তি"], scan([
      "Carved in ivory, not modelled in clay: a bust of a singing woman, 18th century (Hunt Museum, Limerick). The scan is shown in a plain finish, beside the clay heads.",
      "मिट्टी में गढ़ा नहीं, हाथीदाँत में तराशा: गाती स्त्री का आवक्ष, 18वीं सदी (हंट म्यूज़ियम, लिमरिक)। स्कैन सादी सतह में, मिट्टी के सिरों के पास।",
      "মাটিতে গড়া নয়, হাতির দাঁতে খোদাই: গায়িকা নারীর আবক্ষ মূর্তি, অষ্টাদশ শতক (হান্ট মিউজিয়াম, লিমেরিক)। স্ক্যান সাদামাটা রঙে, মাটির মাথাগুলির পাশে।"
    ])),
    E("si-fugitives-story-figurine", ["The Fugitive’s Story, Plaster Group", "द फ़्यूजिटिव्स स्टोरी, प्लास्टर समूह", "দ্য ফিউজিটিভস স্টোরি, প্লাস্টার দল"], scan([
      "Cast in plaster: “The Fugitive’s Story”, a sculpture group by John Rogers, United States, 1869 (National Museum of African American History and Culture).",
      "प्लास्टर में ढला: “द फ़्यूजिटिव्स स्टोरी”, जॉन रॉजर्स का मूर्ति-समूह, अमेरिका, 1869।",
      "প্লাস্টারে ঢালা: “দ্য ফিউজিটিভস স্টোরি”, জন রজার্সের ভাস্কর্য-দল, আমেরিকা, ১৮৬৯।"
    ]))
  ],
  [
    E("wc-sevres-pedestal-bowl", ["Porcelain Fruit Bowl, Sèvres", "चीनी मिट्टी का फलदान, सेव्र", "চিনামাটির ফলদানি, সেভ্র"], scan([
      "Where clay becomes porcelain: a pedestal fruit bowl made at Sèvres, France, in 1844, from a refined white body fired hard (Institutul Național al Patrimoniului).",
      "जहाँ मिट्टी चीनी मिट्टी बनती है: 1844 में फ़्रांस के सेव्र में बना पायेदार फलदान, शुद्ध सफ़ेद मिट्टी से, तेज़ आँच पर पका।",
      "যেখানে মাটি চিনামাটি হয়: ১৮৪৪ সালে ফ্রান্সের সেভ্রে তৈরি পায়াওয়ালা ফলদানি, পরিশোধিত সাদা মাটি থেকে, কড়া আঁচে পোড়া।"
    ])),
    E("wc-mia-ganesha", ["Ganesha, in Stone", "गणेश, पत्थर में", "গণেশ, পাথরে"], scan([
      "From clay to stone: Ganesha, carved in volcanic stone, India, 10th–11th century (Minneapolis Institute of Art), shown beside modelled clay to compare the two ways of making a form.",
      "मिट्टी से पत्थर तक: गणेश, ज्वालामुखीय पत्थर में तराशे, भारत, 10वीं–11वीं सदी (मिनियापोलिस इंस्टीट्यूट ऑफ़ आर्ट); गढ़ी हुई मिट्टी के पास, रूप बनाने के दो तरीक़ों की तुलना के लिए।",
      "মাটি থেকে পাথরে: গণেশ, আগ্নেয় পাথরে খোদাই, ভারত, দশম–একাদশ শতক (মিনিয়াপোলিস ইনস্টিটিউট অফ আর্ট); গড়া মাটির পাশে, রূপ তৈরির দুই পথের তুলনায়।"
    ])),
    E("wc-mia-uma-maheshvara", ["Uma-Maheshvara, in Stone", "उमा-महेश्वर, पत्थर में", "উমা-মহেশ্বর, পাথরে"], scan([
      "From clay to stone: Uma-Maheshvara, carved in sandstone, India, 10th–11th century (Minneapolis Institute of Art).",
      "मिट्टी से पत्थर तक: उमा-महेश्वर, बलुआ पत्थर में तराशे, भारत, 10वीं–11वीं सदी (मिनियापोलिस इंस्टीट्यूट ऑफ़ आर्ट)।",
      "মাটি থেকে পাথরে: উমা-মহেশ্বর, বেলেপাথরে খোদাই, ভারত, দশম–একাদশ শতক (মিনিয়াপোলিস ইনস্টিটিউট অফ আর্ট)।"
    ])),
    E("wc-iron-age-cup-lamp", ["Cup or Lamp, Iron Age Ireland", "प्याला या दीया, लौह युग आयरलैंड", "পেয়ালা বা প্রদীপ, লৌহযুগের আয়ারল্যান্ড"], scan([
      "In stone, not clay: an Iron Age cup or lamp (Hunt Museum, Limerick), set beside the clay vessels for comparison.",
      "मिट्टी नहीं, पत्थर में: लौह युग का एक प्याला या दीया (हंट म्यूज़ियम, लिमरिक), तुलना के लिए मिट्टी के पात्रों के पास रखा।",
      "মাটি নয়, পাথরে: লৌহযুগের একটি পেয়ালা বা প্রদীপ (হান্ট মিউজিয়াম, লিমেরিক), তুলনার জন্য মাটির পাত্রের পাশে রাখা।"
    ]))
  ]
];
var RELIEF_END = E("si-gathering-of-buddhas", ["Gathering of Buddhas, Relief", "बुद्धों की सभा, उभरा फलक", "বুদ্ধদের সমাবেশ, রিলিফ"], scan([
  "In stone: a carved relief of a gathering of Buddhas and Bodhisattvas (National Museum of Asian Art, Smithsonian, F1921.1), at the end of the hall.",
  "पत्थर में: बुद्धों और बोधिसत्वों की सभा का तराशा हुआ उभरा फलक (नेशनल म्यूज़ियम ऑफ़ एशियन आर्ट, स्मिथसोनियन), कक्ष के छोर पर।",
  "পাথরে: বুদ্ধ ও বোধিসত্ত্বদের সমাবেশের খোদাই করা রিলিফ (ন্যাশনাল মিউজিয়াম অফ এশিয়ান আর্ট, স্মিথসোনিয়ান), কক্ষের শেষ প্রান্তে।"
]));
var SECOND_SET = [
  // East Asia
  E("cma-jomon-deep-vessel", ["Deep Vessel, Jōmon Japan", "गहरा पात्र, जोमोन जापान", "গভীর পাত্র, জোমোন জাপান"], scan([
    "Clay elsewhere. A deep vessel built up in coils, with impressed and carved decoration; Jōmon period Japan, about 2500 BCE (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। कुंडलियों से गढ़ा गहरा पात्र, दबाकर और खुरचकर बनी सजावट के साथ; जोमोन काल, जापान, लगभग 2500 ईसा पूर्व (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। কুণ্ডলী জুড়ে গড়া গভীর পাত্র, চাপ দিয়ে আর খোদাই করে নকশা; জোমোন যুগ, জাপান, আনুমানিক খ্রিস্টপূর্ব ২৫০০ (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-vietnamese-covered-jar", ["Covered Jar, Vietnam", "ढक्कनदार मर्तबान, वियतनाम", "ঢাকনাওয়ালা বয়াম, ভিয়েতনাম"], scan([
    "Clay elsewhere. A covered stoneware jar painted in blue under the glaze; Vietnam, 16th–17th century (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। ग्लेज़ के नीचे नीले रंग से चित्रित स्टोनवेयर का ढक्कनदार मर्तबान; वियतनाम, 16वीं–17वीं सदी (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। গ্লেজের নিচে নীল রঙে আঁকা স্টোনওয়্যারের ঢাকনাওয়ালা বয়াম; ভিয়েতনাম, ষোড়শ–সপ্তদশ শতক (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("hm-crackleware-jar", ["Crackle-glazed Jar, China or Korea", "दरारदार ग्लेज़ का मर्तबान, चीन या कोरिया", "ফাটল-গ্লেজের বয়াম, চীন বা কোরিয়া"], scan([
    "Clay elsewhere. A small jar under a green glaze crazed all over with fine cracks, made in China or Korea in the 19th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। बारीक दरारों से भरे हरे ग्लेज़ वाला छोटा मर्तबान, 19वीं सदी में चीन या कोरिया में बना (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। সূক্ষ্ম ফাটলে ভরা সবুজ গ্লেজের ছোট বয়াম, উনিশ শতকে চীন বা কোরিয়ায় তৈরি (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-japanese-coiled-tea-bowl", ["Coil-built Tea Bowl, Japan", "कुंडलियों से बना चाय का कटोरा, जापान", "কুণ্ডলীতে গড়া চায়ের বাটি, জাপান"], scan([
    "Clay elsewhere. A Japanese tea-ceremony bowl, its coils of clay left showing, once broken and repaired; probably 17th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। जापानी चाय-समारोह का कटोरा, मिट्टी की कुंडलियाँ दिखती छोड़ी गईं, कभी टूटा और जोड़ा गया; संभवतः 17वीं सदी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। জাপানি চা-অনুষ্ঠানের বাটি, মাটির কুণ্ডলীগুলি দেখা যায়, একবার ভেঙে জোড়া লাগানো; সম্ভবত সপ্তদশ শতক (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-ceramic-kundika", ["Kundika, Tang China", "कुंडिका, तांग चीन", "কুণ্ডিকা, তাং চীন"], scan([
    "Clay elsewhere. A white-glazed kundika, the Buddhist ritual water ewer, a form that began in India; made in China under the Tang dynasty, 618–907 (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। सफ़ेद ग्लेज़ वाली कुंडिका, बौद्ध अनुष्ठान की जल-झारी, जिसका रूप भारत में जन्मा; चीन में तांग राजवंश के समय बनी, 618–907 (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। সাদা গ্লেজের কুণ্ডিকা, বৌদ্ধ আচারের জলের ঝারি, যার গড়ন ভারতে জন্মেছিল; চীনে তাং রাজবংশের আমলে তৈরি, ৬১৮–৯০৭ (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-si-satchanalai-lidded-jar", ["Lidded Jar, Si Satchanalai, Thailand", "ढक्कनदार मर्तबान, सी सत्चनालाई, थाईलैंड", "ঢাকনাওয়ালা বয়াম, সি সাচানালাই, থাইল্যান্ড"], scan([
    "Clay elsewhere. A pear-shaped stoneware jar with a stepped lid, painted under the glaze, from the kilns of Si Satchanalai in Thailand; possibly 14th–16th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। सीढ़ीदार ढक्कन वाला नाशपाती-आकार का स्टोनवेयर मर्तबान, ग्लेज़ के नीचे चित्रित, थाईलैंड के सी सत्चनालाई के भट्ठों से; संभवतः 14वीं–16वीं सदी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। ধাপকাটা ঢাকনার নাশপাতি-গড়ন স্টোনওয়্যার বয়াম, গ্লেজের নিচে আঁকা, থাইল্যান্ডের সি সাচানালাইয়ের ভাটি থেকে; সম্ভবত চতুর্দশ–ষোড়শ শতক (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  // glazes of America and Europe
  E("si-jar-made-by-dave", ["Storage Jar by Dave, South Carolina", "डेव का बनाया मर्तबान, दक्षिण कैरोलिना", "ডেভের তৈরি বয়াম, দক্ষিণ ক্যারোলিনা"], scan([
    "Clay elsewhere. A great stoneware storage jar in an alkaline glaze, signed and dated 3 May 1862 by David Drake, “Dave”, an enslaved potter at Edgefield, South Carolina, who wrote a two-line poem on it (National Museum of American History).",
    "मिट्टी, कहीं और। क्षारीय ग्लेज़ वाला बड़ा स्टोनवेयर भंडारण मर्तबान, जिस पर 3 मई 1862 को डेविड ड्रेक, “डेव”, ने हस्ताक्षर और तारीख़ डाली; वे दक्षिण कैरोलिना के एजफ़ील्ड में ग़ुलाम बनाए गए कुम्हार थे, जिन्होंने इस पर दो पंक्तियों की कविता लिखी।",
    "মাটি, অন্যত্র। ক্ষারীয় গ্লেজের বড় স্টোনওয়্যার সংরক্ষণের বয়াম, যাতে ৩ মে ১৮৬২ তারিখে সই আর তারিখ দিয়েছিলেন ডেভিড ড্রেক, “ডেভ”, দক্ষিণ ক্যারোলিনার এজফিল্ডের এক দাসত্বে বাঁধা কুমোর, যিনি এর গায়ে দু-লাইনের কবিতা লিখেছিলেন।"
  ])),
  E("hm-green-glaze-lugged-jar", ["Green-glazed Jar with Lugs", "कुंडों वाला हरे ग्लेज़ का मर्तबान", "কান-লাগানো সবুজ গ্লেজের বয়াম"], scan([
    "Clay elsewhere. A pot-bellied jar under a green glaze, with two pierced lugs on the shoulder for a cord; 15th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। हरे ग्लेज़ वाला तुंदिल मर्तबान, कंधे पर डोरी के लिए दो छेददार कुंडे; 15वीं सदी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। সবুজ গ্লেজের ভুঁড়িওয়ালা বয়াম, কাঁধে দড়ির জন্য দুটি ফুটো কান; পঞ্চদশ শতক (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-earthenware-pot-blue-speckle", ["Jar with Blue Speckles", "नीली चित्तियों वाला मर्तबान", "নীল ছিটের বয়াম"], scan([
    "Clay elsewhere. An earthenware jar under an off-white glaze speckled with blue; 17th or 18th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। नीली चित्तियों वाले हल्के सफ़ेद ग्लेज़ का मिट्टी का मर्तबान; 17वीं या 18वीं सदी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। নীল ছিটে ভরা হালকা সাদা গ্লেজের মাটির বয়াম; সপ্তদশ বা অষ্টাদশ শতক (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("cma-nasca-painted-vase", ["Painted Vase, Nasca, Peru", "चित्रित पात्र, नास्का, पेरू", "রং করা পাত্র, নাসকা, পেরু"], scan([
    "Clay elsewhere. A vase painted in coloured slips with warriors and trophy heads, from the Nasca culture of Peru’s south coast, about 450–600 (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। रंगीन स्लिप से योद्धाओं और ट्रॉफ़ी-सिरों के चित्रों वाला पात्र, पेरू के दक्षिणी तट की नास्का संस्कृति से, लगभग 450–600 (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। রঙিন স্লিপে যোদ্ধা আর ট্রফি-মুণ্ড আঁকা পাত্র, পেরুর দক্ষিণ উপকূলের নাসকা সংস্কৃতি থেকে, আনুমানিক ৪৫০–৬০০ (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("hm-green-glazed-pot", ["Small Green-glazed Pot", "हरे ग्लेज़ की छोटी हाँडी", "সবুজ গ্লেজের ছোট পাত্র"], scan([
    "Clay elsewhere. A small earthenware pot, its upper half in a mottled green glaze so dark it reads almost black; 15th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। मिट्टी की छोटी हाँडी, ऊपरी आधा हिस्सा इतने गहरे चितकबरे हरे ग्लेज़ में कि लगभग काला दिखता है; 15वीं सदी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। মাটির ছোট পাত্র, ওপরের অর্ধেক এমন গাঢ় ছোপ-ছোপ সবুজ গ্লেজে যে প্রায় কালো দেখায়; পঞ্চদশ শতক (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-pottery-mug", ["Tall Mug", "ऊँचा मग", "লম্বা মগ"], scan([
    "Clay elsewhere. A tall, waisted brown pottery mug with one handle, 17th century or earlier; the record does not say where it was made (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। एक हत्थे वाला ऊँचा, बीच से पतला भूरा मिट्टी का मग, 17वीं सदी या उससे पहले का; अभिलेख में नहीं लिखा कि यह कहाँ बना (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। এক হাতলের লম্বা, মাঝখানে সরু বাদামি মাটির মগ, সপ্তদশ শতক বা তারও আগের; নথিতে লেখা নেই কোথায় তৈরি (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  // the ancient Mediterranean
  E("cma-etruscan-maiden-antefix", ["Antefix: a Young Woman’s Head, Etruscan", "एंटेफ़िक्स: युवती का सिर, एट्रस्कन", "অ্যান্টিফিক্স: তরুণীর মুখ, এট্রুস্কান"], scan([
    "Clay elsewhere. An antefix, the painted terracotta tile that closed the end of a row of roof tiles, in the form of a young woman’s head; Etruscan, late 500s–early 400s BCE (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। एंटेफ़िक्स, छत के खपरैलों की कतार का सिरा ढकने वाली रंगी हुई टेराकोटा टाइल, युवती के सिर के रूप में; एट्रस्कन, ईसा पूर्व छठी सदी का अंत–पाँचवीं का आरंभ (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। অ্যান্টিফিক্স, ছাদের টালির সারির মুখ ঢাকার রং করা টেরাকোটা টালি, তরুণীর মুখের আকারে; এট্রুস্কান, খ্রিস্টপূর্ব ষষ্ঠ শতকের শেষ–পঞ্চম শতকের শুরু (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-selinus-terracotta-mask", ["Small Terracotta Mask, Selinus", "छोटा टेराकोटा मुखौटा, सेलिनुस", "ছোট টেরাকোটা মুখোশ, সেলিনুস"], scan([
    "Clay elsewhere. A small terracotta mask from Selinus, a Greek city in Sicily, about 550 BCE (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। सिसिली के यूनानी नगर सेलिनुस से छोटा टेराकोटा मुखौटा, लगभग 550 ईसा पूर्व (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। সিসিলির গ্রিক নগর সেলিনুস থেকে ছোট টেরাকোটা মুখোশ, আনুমানিক খ্রিস্টপূর্ব ৫৫০ (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("sf-cosa-scroll-plaque", ["Terracotta Plaque with Scrolls, Cosa", "बेलों वाली टेराकोटा पट्टिका, कोसा", "লতানো নকশার টেরাকোটা ফলক, কোসা"], scan([
    "Clay elsewhere. A fragment of a Roman terracotta plaque with scrolls in relief, excavated at Cosa in Italy (Cosa Excavations, C19.125). In a terracotta finish.",
    "मिट्टी, कहीं और। उभरी बेलों वाली रोमन टेराकोटा पट्टिका का टुकड़ा, इटली के कोसा में खुदाई से मिला। टेराकोटा सतह में।",
    "মাটি, অন্যত্র। উঁচু লতানো নকশার রোমান টেরাকোটা ফলকের টুকরো, ইতালির কোসায় খননে পাওয়া। টেরাকোটা রঙে।"
  ])),
  E("sf-cosa-campana-plaque", ["Campana Plaque, Cosa", "कैंपाना पट्टिका, कोसा", "ক্যাম্পানা ফলক, কোসা"], scan([
    "Clay elsewhere. A fragment of a Roman “Campana” plaque, a moulded terracotta wall panel: a striding leg and a lion’s skin survive, perhaps of Hercules (Cosa Excavations, C17.126). In a terracotta finish.",
    "मिट्टी, कहीं और। रोमन “कैंपाना” पट्टिका, साँचे में ढली टेराकोटा दीवार-पट्टी, का टुकड़ा: डग भरता एक पैर और सिंह की खाल बची है, शायद हरक्यूलिस की। टेराकोटा सतह में।",
    "মাটি, অন্যত্র। রোমান “ক্যাম্পানা” ফলক, ছাঁচে ঢালা টেরাকোটার দেওয়াল-ফলক, তার টুকরো: পা ফেলে চলা একটি পা আর সিংহের চামড়া টিকে আছে, হয়তো হারকিউলিসের। টেরাকোটা রঙে।"
  ])),
  // great jars
  E("cma-shigaraki-ash-glazed-storage-jar", ["Storage Jar, Shigaraki", "भंडारण मर्तबान, शिगाराकी", "সংরক্ষণের বয়াম, শিগারাকি"], scan([
    "Clay elsewhere. A stoneware storage jar from the kilns of Shigaraki, Japan, late 1300s–1400s; its glaze is wood ash that fell on it in the kiln and melted (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। जापान के शिगाराकी के भट्ठों से स्टोनवेयर भंडारण मर्तबान, 14वीं सदी का अंत–15वीं सदी; इसका ग्लेज़ भट्ठे में इस पर गिरकर पिघली लकड़ी की राख है (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। জাপানের শিগারাকির ভাটি থেকে স্টোনওয়্যার সংরক্ষণের বয়াম, চতুর্দশ শতকের শেষ–পঞ্চদশ শতক; এর গ্লেজ হল ভাটিতে এর গায়ে পড়ে গলে যাওয়া কাঠের ছাই (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-tamba-storage-jar", ["Storage Jar, Tamba", "भंडारण मर्तबान, तांबा", "সংরক্ষণের বয়াম, তাম্বা"], scan([
    "Clay elsewhere. A stoneware storage jar from Tamba, Japan, 15th century, under a natural glaze of kiln ash (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। जापान के तांबा से स्टोनवेयर भंडारण मर्तबान, 15वीं सदी, भट्ठे की राख के प्राकृतिक ग्लेज़ के साथ (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। জাপানের তাম্বা থেকে স্টোনওয়্যার সংরক্ষণের বয়াম, পঞ্চদশ শতক, ভাটির ছাইয়ের প্রাকৃতিক গ্লেজে (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-echizen-storage-jar", ["Storage Jar, Echizen", "भंडारण मर्तबान, एचिज़ेन", "সংরক্ষণের বয়াম, এচিজেন"], scan([
    "Clay elsewhere. A stoneware storage jar from Echizen, Japan, 15th century, under a natural glaze of kiln ash (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। जापान के एचिज़ेन से स्टोनवेयर भंडारण मर्तबान, 15वीं सदी, भट्ठे की राख के प्राकृतिक ग्लेज़ के साथ (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। জাপানের এচিজেন থেকে স্টোনওয়্যার সংরক্ষণের বয়াম, পঞ্চদশ শতক, ভাটির ছাইয়ের প্রাকৃতিক গ্লেজে (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("hm-medieval-storage-jar", ["Medieval Storage Jar", "मध्यकालीन भंडारण मर्तबान", "মধ্যযুগের সংরক্ষণের বয়াম"], scan([
    "Clay elsewhere. A grey pottery storage jar of medieval Europe, 15th century, with a row of stamped discs below the rim (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। मध्यकालीन यूरोप का धूसर मिट्टी का भंडारण मर्तबान, 15वीं सदी, किनारे के नीचे ठप्पे से बनी चकतियों की कतार के साथ (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। মধ্যযুগের ইউরোপের ধূসর মাটির সংরক্ষণের বয়াম, পঞ্চদশ শতক, কানার নিচে ছাপ-দেওয়া চাকতির সারি (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("cma-nupe-water-transport-jar", ["Water Jar, Nupe, Nigeria", "पानी का घड़ा, नूपे, नाइजीरिया", "জলের কলসি, নুপে, নাইজেরিয়া"], scan([
    "Clay elsewhere. A burnished terracotta jar for carrying water, pressed with shells, made in the 1900s by a woman potter of the Nupe tradition in Nigeria whose name was not recorded (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। पानी ढोने का घिसकर चमकाया टेराकोटा घड़ा, सीपियों से दबाकर सजाया, 20वीं सदी में नाइजीरिया की नूपे परंपरा की एक कुम्हारिन ने बनाया, जिनका नाम दर्ज नहीं हुआ (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। জল বওয়ার ঘষে-মাজা টেরাকোটা কলসি, ঝিনুক চেপে নকশা, বিশ শতকে নাইজেরিয়ার নুপে ধারার এক মহিলা কুমোরের গড়া, যাঁর নাম লেখা হয়নি (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  // horses and riders, and the Near East
  E("sf-haniwa-horse", ["Haniwa Horse, Japan", "हानिवा घोड़ा, जापान", "হানিওয়া ঘোড়া, জাপান"], scan([
    "Clay elsewhere. A haniwa, a clay figure set on a burial mound, in the form of a horse in its harness, with bells on its rump; Kofun period Japan, from the Narizuka-Ishibashi site, Ōta, Gunma, 73 cm tall (Gunma Archaeological Research Center).",
    "मिट्टी, कहीं और। हानिवा, समाधि-टीले पर रखी जाने वाली मिट्टी की आकृति, साज़ से सजे घोड़े के रूप में, पुट्ठे पर घंटियाँ; जापान का कोफ़ुन काल, गुनमा के ओता के नारिज़ुका-इशिबाशी स्थल से, 73 सेमी ऊँचा।",
    "মাটি, অন্যত্র। হানিওয়া, সমাধি-ঢিবির ওপর বসানো মাটির মূর্তি, সাজ-পরা ঘোড়ার আকারে, পাছায় ঘণ্টা; জাপানের কোফুন যুগ, গুনমার ওতার নারিজুকা-ইশিবাশি স্থল থেকে, ৭৩ সেমি উঁচু।"
  ])),
  E("sf-ypm-apkallu-plaque", ["Plaque of a Fish-sage, Assyria", "मछली-ऋषि की पट्टिका, असीरिया", "মাছ-ঋষির ফলক, অ্যাসিরিয়া"], scan([
    "Clay elsewhere. A Neo-Assyrian terracotta plaque of a fish-apkallu, a protective sage, holding a bucket, with traces of black paint (Yale Peabody Museum, Babylonian Collection).",
    "मिट्टी, कहीं और। नव-असीरियाई टेराकोटा पट्टिका, जिसमें बाल्टी थामे मछली-अपकल्लु, एक रक्षक ऋषि, है; काले रंग के निशान बाक़ी (येल पीबॉडी म्यूज़ियम)।",
    "মাটি, অন্যত্র। নব-অ্যাসিরীয় টেরাকোটা ফলক, বালতি হাতে মাছ-আপকাল্লু, এক রক্ষক ঋষি; কালো রঙের দাগ রয়ে গেছে (ইয়েল পিবডি মিউজিয়াম)।"
  ])),
  E("hm-raqqa-ware-bowl", ["Turquoise Bowl, Raqqa Style", "फ़िरोज़ी कटोरा, रक़्क़ा शैली", "ফিরোজা বাটি, রাক্কার ধাঁচ"], scan([
    "Clay elsewhere. A conical bowl of fritware under a turquoise glaze, in the style of Raqqa in northern Syria, 13th century (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। फ़िरोज़ी ग्लेज़ वाला फ़्रिटवेयर का शंक्वाकार कटोरा, उत्तरी सीरिया के रक़्क़ा की शैली में, 13वीं सदी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। ফিরোজা গ্লেজের ফ্রিটওয়্যারের শঙ্কু-আকার বাটি, উত্তর সিরিয়ার রাক্কার ধাঁচে, ত্রয়োদশ শতক (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-syro-hittite-horse-rider", ["Horse and Rider, Syro-Hittite", "घोड़ा और सवार, सीरो-हित्ती", "ঘোড়া ও সওয়ার, সিরো-হিট্টাইট"], scan([
    "Clay elsewhere. A clay horse and rider, the rider’s arms round the horse’s neck, from the Middle East, possibly 2nd millennium BCE (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। मिट्टी का घोड़ा और सवार, सवार की बाँहें घोड़े की गर्दन के गिर्द; मध्य-पूर्व से, संभवतः ईसा पूर्व दूसरी सहस्राब्दी (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। মাটির ঘোড়া ও সওয়ার, সওয়ারের দুই হাত ঘোড়ার গলা জড়িয়ে; মধ্যপ্রাচ্য থেকে, সম্ভবত খ্রিস্টপূর্ব দ্বিতীয় সহস্রাব্দ (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("sf-fitzwilliam-horse-rider", ["Horse and Rider, Deve Hüyük", "घोड़ा और सवार, देवे ह्युयुक", "ঘোড়া ও সওয়ার, দেভে হুয়ুক"], scan([
    "Clay elsewhere. A clay horse and rider decorated in black, found at Deve Hüyük in Syria, of a Cypriot kind, Iron Age or Archaic (Fitzwilliam Museum, Cambridge, ANE.75.1913).",
    "मिट्टी, कहीं और। काले रंग से सजा मिट्टी का घोड़ा और सवार, सीरिया के देवे ह्युयुक में मिला, साइप्रस की शैली का, लौह युग या आर्कैक काल (फ़िट्ज़विलियम म्यूज़ियम, कैम्ब्रिज)।",
    "মাটি, অন্যত্র। কালো রঙে সাজানো মাটির ঘোড়া ও সওয়ার, সিরিয়ার দেভে হুয়ুকে পাওয়া, সাইপ্রাসের ধাঁচের, লৌহযুগ বা আর্কেইক কাল (ফিটজউইলিয়াম মিউজিয়াম, কেমব্রিজ)।"
  ])),
  E("sf-cypriot-horse", ["Horse from a Chariot Group, Cyprus", "रथ-समूह का घोड़ा, साइप्रस", "রথের দলের ঘোড়া, সাইপ্রাস"], scan([
    "Clay elsewhere. A painted pottery horse, probably from a chariot group, Cyprus, about 600–500 BCE: such horses were left as offerings in sanctuaries (Egypt Centre, Swansea, W229a).",
    "मिट्टी, कहीं और। रंगा हुआ मिट्टी का घोड़ा, शायद किसी रथ-समूह का, साइप्रस, लगभग 600–500 ईसा पूर्व: ऐसे घोड़े देवस्थानों में भेंट चढ़ाए जाते थे (इजिप्ट सेंटर, स्वॉनज़ी)।",
    "মাটি, অন্যত্র। রং করা মাটির ঘোড়া, সম্ভবত কোনও রথের দলের, সাইপ্রাস, আনুমানিক খ্রিস্টপূর্ব ৬০০–৫০০: এমন ঘোড়া দেবস্থানে মানত হিসেবে রাখা হত (ইজিপ্ট সেন্টার, সোয়ানসি)।"
  ])),
  E("sf-msu-terracotta-horse", ["Terracotta Horse, Archaic Greece", "टेराकोटा घोड़ा, आर्कैक यूनान", "টেরাকোটা ঘোড়া, আর্কেইক গ্রিস"], scan([
    "Clay elsewhere. A small terracotta horse of the Archaic period in Greece (MSU Broad Art Museum, 70.49).",
    "मिट्टी, कहीं और। यूनान के आर्कैक काल का छोटा टेराकोटा घोड़ा (एमएसयू ब्रॉड आर्ट म्यूज़ियम)।",
    "মাটি, অন্যত্র। গ্রিসের আর্কেইক যুগের ছোট টেরাকোটা ঘোড়া (এমএসইউ ব্রড আর্ট মিউজিয়াম)।"
  ])),
  // prehistoric Europe
  E("hm-bronze-age-cinerary-urn", ["Cinerary Urn, Bronze Age Ireland", "अस्थि-कलश, कांस्य युग का आयरलैंड", "চিতাভস্মের কলস, ব্রোঞ্জ যুগের আয়ারল্যান্ড"], scan([
    "Clay elsewhere. A hand-built pottery urn that held the ashes of the dead, Early Bronze Age Ireland; the white areas are the restorer’s plaster (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। हाथ से गढ़ा मिट्टी का कलश, जिसमें मृतकों की राख रखी जाती थी, आरंभिक कांस्य युग का आयरलैंड; सफ़ेद हिस्से मरम्मत का प्लास्टर हैं (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। হাতে গড়া মাটির কলস, যাতে মৃতের ছাই রাখা হত, আদি ব্রোঞ্জ যুগের আয়ারল্যান্ড; সাদা অংশগুলি মেরামতের প্লাস্টার (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-replica-beaker-pit-fired", ["Beaker, a Modern Replica", "बीकर, आज की प्रतिकृति", "বীকার, আধুনিক প্রতিরূপ"], scan([
    "Clay elsewhere. A modern replica of a Bell Beaker pot of Copper and Bronze Age Europe, its zigzags pressed in and filled with white, fired in an open pit (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। ताम्र और कांस्य युग के यूरोप के “बेल बीकर” पात्र की आज की प्रतिकृति, दबाकर बनाए और सफ़ेद से भरे ज़िगज़ैग के साथ, खुले गड्ढे में पकाई गई (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। তাম্র ও ব্রোঞ্জ যুগের ইউরোপের “বেল বীকার” পাত্রের আধুনিক প্রতিরূপ, চেপে করা আর সাদায় ভরা আঁকাবাঁকা নকশা, খোলা গর্তে পোড়ানো (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-tripartite-bowl-food-vessel", ["Food Vessel, Bronze Age Ireland", "खाद्य पात्र, कांस्य युग का आयरलैंड", "খাদ্যপাত্র, ব্রোঞ্জ যুগের আয়ারল্যান্ড"], scan([
    "Clay elsewhere. A hand-built “food vessel” of Early Bronze Age Ireland, its body in three zones pressed with a comb (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। आरंभिक कांस्य युग के आयरलैंड का हाथ से गढ़ा “खाद्य पात्र”, जिसका तन कंघी से दबाकर सजे तीन पट्टों में बँटा है (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। আদি ব্রোঞ্জ যুগের আয়ারল্যান্ডের হাতে গড়া “খাদ্যপাত্র”, চিরুনি চেপে সাজানো তিনটি পাড়ে ভাগ করা গা (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  E("hm-incised-groove-food-vessel", ["Grooved Food Vessel, Bronze Age Ireland", "खाँचेदार खाद्य पात्र, कांस्य युग का आयरलैंड", "খাঁজকাটা খাদ্যপাত্র, ব্রোঞ্জ যুগের আয়ারল্যান্ড"], scan([
    "Clay elsewhere. A hand-built “food vessel” of Early Bronze Age Ireland, angular in profile, with bands of incised grooves (Hunt Museum, Limerick).",
    "मिट्टी, कहीं और। आरंभिक कांस्य युग के आयरलैंड का हाथ से गढ़ा “खाद्य पात्र”, कोणदार बनावट, खुरचे खाँचों के पट्टों के साथ (हंट म्यूज़ियम, लिमरिक)।",
    "মাটি, অন্যত্র। আদি ব্রোঞ্জ যুগের আয়ারল্যান্ডের হাতে গড়া “খাদ্যপাত্র”, কৌণিক গড়ন, খোদাই করা খাঁজের পাড় (হান্ট মিউজিয়াম, লিমেরিক)।"
  ])),
  // figures and faces
  E("cma-puget-terracotta-bozzetto-sauli", ["Clay Model for a Marble Saint, Genoa", "संगमरमर की संत-प्रतिमा का मिट्टी का नमूना, जेनोआ", "মার্বেলের সন্ত-মূর্তির মাটির খসড়া, জেনোয়া"], scan([
    "Clay elsewhere. A terracotta model by the sculptor Pierre Puget, made in Genoa in 1663–68 to work out his marble statue of the Blessed Alessandro Sauli (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। मूर्तिकार पियेर प्युजे का टेराकोटा नमूना, 1663–68 में जेनोआ में अपनी संगमरमर की प्रतिमा, धन्य अलेस्सांद्रो साउली, की रूपरेखा तय करने के लिए बनाया (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। ভাস্কর পিয়ের পুজের টেরাকোটা খসড়া, ১৬৬৩–৬৮ সালে জেনোয়ায় তাঁর মার্বেলের মূর্তি, ধন্য আলেসান্দ্রো সাউলি, গড়ার আগে রূপ ঠিক করতে বানানো (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-bobo-ram-mask", ["Ram Mask, Burkina Faso", "मेढ़े का मुखौटा, बुर्किना फ़ासो", "ভেড়ার মুখোশ, বুরকিনা ফাসো"], scan([
    "Carved in wood, not modelled in clay: a ram mask (bolo) by a Bobo blacksmith-carver of Burkina Faso, possibly early 1900s (Cleveland Museum of Art).",
    "मिट्टी में गढ़ा नहीं, लकड़ी में तराशा: बुर्किना फ़ासो के एक बोबो लोहार-शिल्पी का बनाया मेढ़े का मुखौटा (बोलो), संभवतः 20वीं सदी का आरंभ (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটিতে গড়া নয়, কাঠে খোদাই: বুরকিনা ফাসোর এক বোবো কামার-শিল্পীর তৈরি ভেড়ার মুখোশ (বোলো), সম্ভবত বিশ শতকের গোড়া (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-gigaku-mask-persian-boy", ["Gigaku Mask, Nara Japan", "गिगाकु मुखौटा, नारा जापान", "গিগাকু মুখোশ, নারা জাপান"], scan([
    "Carved in wood, not modelled in clay: the mask of a young Persian boy for gigaku, a masked dance-drama of Nara-period Japan, 710–94, in lacquered and painted paulownia wood (Cleveland Museum of Art).",
    "मिट्टी में गढ़ा नहीं, लकड़ी में तराशा: गिगाकु, नारा-काल जापान (710–94) के मुखौटा-नृत्यनाट्य, के लिए एक युवा फ़ारसी लड़के का मुखौटा, लाख चढ़ी और रँगी पॉलोनिया लकड़ी में (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটিতে গড়া নয়, কাঠে খোদাই: গিগাকু, নারা-যুগের জাপানের (৭১০–৯৪) মুখোশ-নৃত্যনাট্য, তার জন্য এক তরুণ পারসিক বালকের মুখোশ, গালা-লাগানো ও রং করা পাউলোনিয়া কাঠে (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("sf-sanni-mask", ["Sanni Mask, Sri Lanka", "सन्नि मुखौटा, श्रीलंका", "সান্নি মুখোশ, শ্রীলঙ্কা"], scan([
    "Carved in wood, not modelled in clay: a mask of Kana Sanni Yakka, the demon held in southern Sri Lanka to cause blindness, worn in healing rites; 19th–20th century (Redpath Museum, Montreal).",
    "मिट्टी में गढ़ा नहीं, लकड़ी में तराशा: काना सन्नि यक्का का मुखौटा, वह दानव जिसे दक्षिणी श्रीलंका में अंधेपन का कारण माना जाता है, चिकित्सा-अनुष्ठानों में पहना जाता है; 19वीं–20वीं सदी (रेडपाथ म्यूज़ियम, मॉन्ट्रियल)।",
    "মাটিতে গড়া নয়, কাঠে খোদাই: কানা সান্নি যক্কার মুখোশ, দক্ষিণ শ্রীলঙ্কায় যে দানবকে অন্ধত্বের কারণ মনে করা হয়, আরোগ্যের আচারে পরা হয়; উনিশ–বিশ শতক (রেডপাথ মিউজিয়াম, মন্ট্রিয়ল)।"
  ])),
  // reliefs and shrines
  E("cma-tang-terracotta-dancer-brick", ["Brick with a Dancer, Tang China", "नर्तकी वाली ईंट, तांग चीन", "নর্তকীর ইট, তাং চীন"], scan([
    "Clay elsewhere. A moulded terracotta brick with a dancer in relief, from the Xiudingsi pagoda at Anyang, Henan, China; Tang dynasty, before 870 (Cleveland Museum of Art).",
    "मिट्टी, कहीं और। उभरी नर्तकी वाली साँचे में ढली टेराकोटा ईंट, चीन के हनान प्रांत में आन्यांग के शियूदिंग्सी पगोडा से; तांग राजवंश, 870 से पहले (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্যত্র। উঁচু নর্তকী-মূর্তির ছাঁচে ঢালা টেরাকোটা ইট, চীনের হেনানের আনইয়াংয়ের শিউদিংসি প্যাগোডা থেকে; তাং রাজবংশ, ৮৭০-এর আগে (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-gandhara-procession-relief", ["Procession, Gandhara", "शोभायात्रा, गांधार", "শোভাযাত্রা, গান্ধার"], scan([
    "In stone, not clay: a procession carved in schist in Gandhara, in the Buner area of present-day Pakistan, 1st century CE (Cleveland Museum of Art).",
    "मिट्टी नहीं, पत्थर में: गांधार में, आज के पाकिस्तान के बुनेर क्षेत्र में, शिस्ट पत्थर में तराशी शोभायात्रा, पहली सदी ईस्वी (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি নয়, পাথরে: গান্ধারে, আজকের পাকিস্তানের বুনের অঞ্চলে, শিস্ট পাথরে খোদাই শোভাযাত্রা, খ্রিস্টীয় প্রথম শতক (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-gandhara-dancers-musicians-relief", ["Dancers and Musicians, Gandhara", "नर्तक और वादक, गांधार", "নর্তক ও বাদক, গান্ধার"], scan([
    "In stone, not clay: dancers and musicians in Phrygian dress, carved in schist in Gandhara, in the Buner area of present-day Pakistan, 1st century CE (Cleveland Museum of Art).",
    "मिट्टी नहीं, पत्थर में: फ़्रिजियाई पोशाक में नर्तक और वादक, गांधार में, आज के पाकिस्तान के बुनेर क्षेत्र में, शिस्ट पत्थर में तराशे, पहली सदी ईस्वी (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি নয়, পাথরে: ফ্রিজীয় পোশাকে নর্তক ও বাদক, গান্ধারে, আজকের পাকিস্তানের বুনের অঞ্চলে, শিস্ট পাথরে খোদাই, খ্রিস্টীয় প্রথম শতক (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("sf-gupta-relief-fragment", ["Terracotta Relief, Gupta India", "टेराकोटा फलक, गुप्त काल का भारत", "টেরাকোটা রিলিফ, গুপ্ত যুগের ভারত"], scan([
    "Clay elsewhere in time: a fragment of a terracotta relief from Uttar Pradesh, made in the 5th century under the Guptas, with a gana, a semi-divine attendant, and a lion’s head (Indiana University Art Museum; scan by cachgill).",
    "मिट्टी, दूसरे समय में: उत्तर प्रदेश से टेराकोटा फलक का टुकड़ा, 5वीं सदी में गुप्तों के समय बना, जिसमें एक गण, अर्ध-दिव्य अनुचर, और सिंह का सिर है (इंडियाना यूनिवर्सिटी आर्ट म्यूज़ियम)।",
    "মাটি, অন্য কালে: উত্তরপ্রদেশ থেকে টেরাকোটা রিলিফের টুকরো, পঞ্চম শতকে গুপ্তদের আমলে তৈরি, তাতে এক গণ, অর্ধ-দৈব অনুচর, আর সিংহের মাথা (ইন্ডিয়ানা ইউনিভার্সিটি আর্ট মিউজিয়াম)।"
  ])),
  E("cma-pala-kaolin-khasarpana", ["Lokeshvara in White Clay, Bihar", "लोकेश्वर, सफ़ेद मिट्टी में, बिहार", "লোকেশ্বর, সাদা মাটিতে, বিহার"], scan([
    "Clay elsewhere in time: Lokeshvara the Sky Flyer (Khasarpana), the Bodhisattva of Compassion, a small image in fired kaolin, white clay, with traces of paint; Bihar, Pala dynasty, late 11th century (Cleveland Museum of Art).",
    "मिट्टी, दूसरे समय में: आकाशगामी लोकेश्वर (खसर्पण), करुणा के बोधिसत्व, पकी हुई केओलिन, सफ़ेद मिट्टी, की छोटी मूर्ति, रंग के निशानों के साथ; बिहार, पाल राजवंश, 11वीं सदी का अंत (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্য কালে: আকাশচারী লোকেশ্বর (খসর্পণ), করুণার বোধিসত্ত্ব, পোড়া কেওলিন, সাদা মাটির, ছোট মূর্তি, রঙের দাগসহ; বিহার, পাল রাজবংশ, একাদশ শতকের শেষ (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  E("cma-pala-kaolin-portable-temple", ["Portable Shrine in White Clay, Bihar", "सफ़ेद मिट्टी का सुवाह्य मंदिर, बिहार", "সাদা মাটির বহনযোগ্য মন্দির, বিহার"], scan([
    "Clay elsewhere in time: a portable Buddhist shrine modelled in kaolin, white clay, with traces of paint; Bihar, 10th century (Cleveland Museum of Art).",
    "मिट्टी, दूसरे समय में: केओलिन, सफ़ेद मिट्टी, में गढ़ा बौद्ध सुवाह्य मंदिर, रंग के निशानों के साथ; बिहार, 10वीं सदी (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি, অন্য কালে: কেওলিন, সাদা মাটিতে, গড়া বৌদ্ধ বহনযোগ্য মন্দির, রঙের দাগসহ; বিহার, দশম শতক (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ])),
  // on its own plinth by the E-west arch
  E("cma-ravana-shaking-kailasa-relief", ["Ravana Shaking Mount Kailasa, in Stone", "कैलास हिलाता रावण, पत्थर में", "কৈলাস নাড়ানো রাবণ, পাথরে"], scan([
    "From clay to stone: Ravana shaking Mount Kailasa, where Shiva and Parvati sit, carved in sandstone in Madhya Pradesh, central India, 8th century (Cleveland Museum of Art).",
    "मिट्टी से पत्थर तक: कैलास पर्वत को हिलाता रावण, जिस पर शिव और पार्वती विराजमान हैं, मध्य प्रदेश, मध्य भारत में बलुआ पत्थर में तराशा, 8वीं सदी (क्लीवलैंड म्यूज़ियम ऑफ़ आर्ट)।",
    "মাটি থেকে পাথরে: কৈলাস পর্বত নাড়াচ্ছেন রাবণ, যার ওপর শিব ও পার্বতী বসে, মধ্যপ্রদেশ, মধ্য ভারতে বেলেপাথরে খোদাই, অষ্টম শতক (ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট)।"
  ]))
];
var SCANS = new Map([...FIRST_SETS.flat(), ...SECOND_SET].map((e) => [e.slug, e]));
var HALL2 = [
  // East Asia: Jōmon pots and the dogū, Chinese, Korean, Thai and Vietnamese stoneware, a coiled tea bowl
  { plinth: "wine-plinth-6", front: ["wc-kaen-doki-jomon-flame-pot", "cma-jomon-deep-vessel", "cma-vietnamese-covered-jar", "hm-crackleware-jar"], top: ["wc-dogu-clay-figurine", "hm-japanese-coiled-tea-bowl", "hm-ceramic-kundika", "hm-si-satchanalai-lidded-jar"] },
  // glazes of America and Europe, and a painted Nasca vase
  { plinth: "wine-plinth-5", front: ["si-stoneware-jug-commeraw", "si-jar-made-by-dave", "hm-green-glaze-lugged-jar", "hm-earthenware-pot-blue-speckle"], top: ["si-colonoware-pot", "si-delft-ewer", "cma-nasca-painted-vase", "hm-green-glazed-pot", "hm-pottery-mug"] },
  // the ancient Mediterranean
  { plinth: "wine-plinth-4", front: ["sf-cosa-scroll-plaque", "cma-selinus-terracotta-mask", "sf-cosa-campana-plaque"], top: ["si-kylix", "wc-msr-vase-aryballisque", "wc-roman-pottery-r3950", "wc-roman-pottery-r3997", "cma-etruscan-maiden-antefix"] },
  // great jars: three old kilns of Japan in front, a medieval European jar and a Nupe water jar behind
  { plinth: "wine-jar-plinth", front: ["cma-shigaraki-ash-glazed-storage-jar", "cma-tamba-storage-jar", "cma-echizen-storage-jar"], top: ["hm-medieval-storage-jar", "cma-nupe-water-transport-jar"] },
  // horses and riders, and the Near East
  { plinth: "wine-plinth-7", front: ["sf-haniwa-horse", "sf-ypm-apkallu-plaque", "hm-raqqa-ware-bowl"], top: ["hm-syro-hittite-horse-rider", "sf-fitzwilliam-horse-rider", "sf-cypriot-horse", "sf-msu-terracotta-horse"] },
  // prehistoric Europe
  { plinth: "wine-plinth-3", front: ["hm-bronze-age-cinerary-urn", "wc-geto-dacian-biconical-vessel", "hm-replica-beaker-pit-fired"], top: ["wc-neolithic-pottery", "wc-neolithic-clay-idol", "hm-tripartite-bowl-food-vessel", "hm-incised-groove-food-vessel"] },
  // figures and faces
  { plinth: "wine-plinth-2", front: ["cma-bobo-ram-mask", "si-fugitives-story-figurine", "cma-puget-terracotta-bozzetto-sauli"], top: ["wc-mahg-terracotta-man-holding-child", "wc-mahg-terracotta-tambourine-player", "cma-gigaku-mask-persian-boy", "sf-sanni-mask", "wc-mahg-standing-man-figurine", "wc-bust-singing-woman"] },
  // reliefs and shrines: Gandhara in stone, Tang and Gupta in terracotta, Pala in white clay, Sèvres porcelain
  { plinth: "wine-plinth-1", front: ["cma-gandhara-procession-relief", "cma-tang-terracotta-dancer-brick", "cma-gandhara-dancers-musicians-relief"], top: ["wc-sevres-pedestal-bowl", "sf-gupta-relief-fragment", "cma-pala-kaolin-khasarpana", "cma-pala-kaolin-portable-temple", "wc-iron-age-cup-lamp"] }
];
var PEDESTALS = { "wine-pedestal-2": "wc-mia-ganesha", "wine-pedestal-1": "wc-mia-uma-maheshvara", "wine-stele-plinth": "cma-ravana-shaking-kailasa-relief" };
var HEADS = [
  { slug: "ph-marble-bust-01", plinth: "wine-plinth-6", side: 1 },
  { slug: "ph-horse-head", plinth: "wine-plinth-5", side: -1 },
  { slug: "ph-lion-head", plinth: "wine-plinth-3", side: 1 },
  { slug: "ph-bull-head", plinth: "wine-plinth-1", side: -1 }
];
var HEAD_AT = 0.24;
var HEAD_ROOM = 0.46;
var HALL_SURFACES = ["d-hallway-1", "d-hallway-2", "d-hallway-3", "d-hallway-4", "d-hallway-5", "d-hallway-6"];
var scanSize = (slug) => {
  const e = SOURCED_REGISTRY[slug];
  return e ? [e.bbox[3] - e.bbox[0], e.bbox[5] - e.bbox[2]] : [0.3, 0.3];
};
function spreadRow(slugs, a, b2) {
  const w = slugs.map((s2) => Math.max(...scanSize(s2)));
  const gap = (b2 - a - w.reduce((n2, x2) => n2 + x2, 0)) / (slugs.length + 1);
  let x = a + gap;
  return w.map((wi) => {
    const c2 = x + wi / 2;
    x += wi + gap;
    return c2;
  });
}
function wineHall2() {
  const out = [];
  const all = installations("wine-plinth", "hallway-d");
  const byId = (id) => all.find((o) => o.id === id);
  const ledge = byId("wine-relief-ledge");
  const label = (slug) => {
    const e = SCANS.get(slug);
    return { title: e.title, text: e.text };
  };
  for (const [pid, slug] of Object.entries(PEDESTALS)) {
    const ped = byId(pid);
    if (ped) out.push(sourced(`elsewhere-${slug}`, slug, toWorld(ped, 0, num(ped, "height", 1.36), 0), ped.rotationDeg ?? 0, "hallway-d", label(slug)));
  }
  HALL2.forEach((row2, wi) => {
    const p = byId(row2.plinth);
    const slugs = [...row2.front, ...row2.top ?? []];
    if (!p) {
      const sid = HALL_SURFACES[wi % HALL_SURFACES.length];
      const s2 = SURFACES[sid];
      const mid = (s2.range[0] + s2.range[1]) / 2;
      slugs.forEach((slug, k) => {
        const sp = surfacePoint(sid, mid + (k - (slugs.length - 1) / 2) * 0.8, 0, 0.55);
        const h = 1.1;
        out.push(stand2(`elsewhere-stand-${wi + 1}-${k + 1}`, sp.position, sp.rotationY / DEG, [0.42, 0.42], h, "hallway-d", k === 0 && wi === 0 ? "vitrine" : "plain"));
        out.push(sourced(`elsewhere-${slug}`, slug, [sp.position[0], h, sp.position[2]], sp.rotationY / DEG, "hallway-d", label(slug)));
      });
      return;
    }
    const steps = Math.max(1, Math.round(num(p, "steps", 3)));
    const W2 = num(p, "width", 2.4);
    const head = HEADS.find((h) => h.plinth === row2.plinth && SOURCED_REGISTRY[h.slug]);
    const rows = [
      [row2.front, 0],
      [row2.top ?? [], steps - 1]
    ];
    const tall = [];
    for (const [list, k] of rows) {
      if (!list.length) continue;
      const t2 = winePlinthTread(p, k);
      const keep = !!head && k === steps - 1 && steps > 1;
      let a = keep && head.side < 0 ? -W2 / 2 + HEAD_ROOM : -W2 / 2 + 0.1;
      let b2 = keep && head.side > 0 ? W2 / 2 - HEAD_ROOM : W2 / 2 - 0.1;
      if (k > 0 && tall.length) {
        const cuts = [[a, a], ...tall.sort((m, n2) => m[0] - n2[0]), [b2, b2]];
        let best = [a, b2];
        let len = -1;
        for (let i = 1; i < cuts.length; i++) {
          const from = Math.max(a, cuts[i - 1][1]);
          const to = Math.min(b2, cuts[i][0]);
          if (to - from > len) [best, len] = [[from, to], to - from];
        }
        ;
        [a, b2] = best;
      }
      spreadRow(list, a, b2).forEach((x, i) => {
        if (k === 0 && steps > 1 && num(p, "height", 1.1) >= 1) {
          const e = SOURCED_REGISTRY[list[i]];
          const [w2] = scanSize(list[i]);
          if (e && t2.y + (e.bbox[4] - e.bbox[1]) > winePlinthTread(p, steps - 1).y - 0.05) tall.push([x - w2 / 2 - 0.06, x + w2 / 2 + 0.06]);
        }
        const slug = list[i];
        const [w, d2] = scanSize(slug);
        const turn = d2 < 0.6 * w ? 0 : i % 2 ? -12 : 12;
        out.push(sourced(`elsewhere-${slug}`, slug, toWorld(p, x, t2.y, t2.z), (p.rotationDeg ?? 0) + turn, "hallway-d", label(slug)));
      });
    }
  });
  HEADS.forEach((h, k) => {
    const p = byId(h.plinth);
    if (!p || !SOURCED_REGISTRY[h.slug]) return;
    const t2 = winePlinthTread(p, 1);
    out.push(sourced(`wine-head-${k + 1}`, h.slug, toWorld(p, h.side * (t2.width / 2 - HEAD_AT), t2.y, t2.z), (p.rotationDeg ?? 0) - h.side * 18, "hallway-d", { finish: "terracotta" }));
  });
  if (ledge) {
    const t2 = winePlinthTread(ledge, 0);
    out.push(sourced(`elsewhere-${RELIEF_END.slug}`, RELIEF_END.slug, toWorld(ledge, 0, t2.y, t2.z - 0.06), ledge.rotationDeg ?? 0, "hallway-d", { title: RELIEF_END.title, text: RELIEF_END.text }));
  } else {
    const endA = MUSEUM.hallwayWall.fromDeg + 4;
    const relief = SOURCED_REGISTRY[RELIEF_END.slug];
    const rh = relief ? relief.bbox[4] - relief.bbox[1] : 0.45;
    out.push(sourced(`elsewhere-${RELIEF_END.slug}`, RELIEF_END.slug, at2(KEY.lobeR - 0.03, endA, MUSEUM.display.artworkCenterHeight - rh / 2), facingIn(endA), "hallway-d", { title: RELIEF_END.title, text: RELIEF_END.text }));
  }
  return out;
}
var PARIKRAMA_PIECES = [
  { craft: "gorakhpur", word: "ornateHorse", kind: "terracotta-horse", h: 0.46, props: { scale: 0.92, style: "gorakhpur" } },
  { craft: "asharikandi", word: "lidded", kind: "clay-vessel", h: 0.4, props: vessel("lidded", "terracotta", 0.25) },
  { craft: "nizamabad", word: "surahi", kind: "clay-vessel", h: 0.44, props: vessel("surahi", "black", 0.9, "silver-incision") },
  { craft: "pokaran", word: "pinkJar", kind: "clay-vessel", h: 0.42, props: vessel("jar", "pink", 0.2) },
  { craft: "khavda", word: "paintedPot", kind: "clay-vessel", h: 0.38, props: vessel("matka", "buff", 0.2, "geru-dots") },
  { craft: "khurja", word: "glazedVase", kind: "clay-vessel", h: 0.44, props: vessel("vase", "buff", 0.5, "slip-flowers") },
  { craft: "andro", word: "coiled", kind: "coil-pot", h: 0.4, props: { coils: 14, cutaway: false } },
  { craft: "manamadurai", word: "ghatam", kind: "clay-vessel", h: 0.4, props: vessel("ghatam", "red", 0.3) },
  { craft: "villianur", word: "horse", kind: "terracotta-horse", h: 0.46, props: { scale: 0.92, style: "bankura" } },
  { craft: "odisha", word: "smokedHorse", kind: "terracotta-horse", h: 0.44, props: { scale: 0.88, style: "sonepur" } },
  { craft: "longpi", word: "kettle", kind: "clay-vessel", h: 0.32, props: vessel("kettle", "black", 0.85) },
  { craft: "molela", word: "plaque", kind: "votive-plaque", h: 0.5, props: { motif: "rider", size: 0.5 } },
  { craft: "bankura", word: "horse", kind: "terracotta-horse", h: 0.5, props: { scale: 1, style: "bankura" } }
];
var NICHE_Y = 1.1;
function parikrama() {
  const runs = serpentineOuterRuns().map(([a0, a1]) => [a0 + 2.5, a1 - 2.5]).filter(([a0, a1]) => a1 - a0 > 3);
  const total = runs.reduce((s2, [a0, a1]) => s2 + (a1 - a0), 0);
  const n2 = PARIKRAMA_PIECES.length;
  const out = [];
  PARIKRAMA_PIECES.forEach((p, i) => {
    let d2 = (i + 0.5) / n2 * total;
    let a = runs[0][0];
    for (const [a0, a1] of runs) {
      if (d2 <= a1 - a0) {
        a = a0 + d2;
        break;
      }
      d2 -= a1 - a0;
    }
    const [fx, fz] = serpentineOffset(SERPENTINE.walkW / 2, a, a, 1)[0];
    const [cx, cz] = serpentineOffset(0, a, a, 1)[0];
    const len = Math.hypot(cx - fx, cz - fz) || 1;
    const ux = (cx - fx) / len;
    const uz = (cz - fz) / len;
    const rot = Math.atan2(ux, uz) / DEG;
    const zone = a < -60 ? "parikrama-west" : "parikrama-east";
    const off = 0.16;
    out.push(bracket(`parikrama-bracket-${i + 1}`, [fx + ux * off, NICHE_Y, fz + uz * off], rot, 0.6, 0.3, zone));
    out.push(
      piece({
        id: `craft-${p.craft}-parikrama`,
        title: W[p.word],
        craft: p.craft,
        kind: p.kind,
        position: [fx + ux * (p.kind === "votive-plaque" ? off - 0.06 : off), NICHE_Y, fz + uz * (p.kind === "votive-plaque" ? off - 0.06 : off)],
        rotationDeg: rot,
        height: p.h,
        props: p.props,
        zone
      })
    );
  });
  return out;
}
var THEATRE_END = SATELLITES.find((s2) => s2.id === "theatre").toDeg;
var LOBBY_A = (THEATRE.baffle.aDeg + THEATRE_END) / 2;
function theatreLobby() {
  const out = [
    piece({
      id: "craft-kumartuli-figure",
      title: W.figure,
      craft: "kumartuli",
      kind: "kumartuli-figure",
      // beside the line in from the door, turned towards it
      position: at2(SAT_WALL.innerFace + 5.4, LOBBY_A - 3),
      rotationDeg: facingIn(LOBBY_A - 3) + 25,
      height: 2.6,
      footprint: [1.2, 0.86],
      props: { stage: "first-coat", height: 2.6 },
      zone: "theatre",
      inspectable: false,
      alt: [
        "A life-size figure on a plank, half made: a bamboo frame bound with golden straw and twine, its head, shoulders and arms pressed over with grey clay; no face is modelled yet.",
        "तख़्ते पर आदमक़द, आधी बनी आकृति: सुनहरे पुआल और सुतली से बँधा बाँस का ढाँचा, सिर, कंधे और बाँहें धूसर मिट्टी से लिपी; चेहरा अभी गढ़ा नहीं गया।",
        "তক্তার ওপর মানুষ-সমান, আধা-গড়া মূর্তি: সোনালি খড় আর সুতলিতে বাঁধা বাঁশের কাঠামো, মাথা, কাঁধ আর হাতে ধূসর মাটি চাপানো; মুখ এখনও গড়া হয়নি।"
      ]
    })
  ];
  const forms = [
    ["face", "mask"],
    ["bird", "birdMask"],
    ["lion", "lionMask"],
    ["face", "mask"],
    ["bird", "birdMask"]
  ];
  forms.forEach(([form, word], i) => {
    const r = SAT_WALL.innerFace + 3.3 + i * 1.2;
    const a = THEATRE_END - 0.2 / r / DEG;
    out.push(
      piece({
        id: `craft-majuli-mask-${i + 1}`,
        title: W[word],
        craft: "majuli",
        kind: "majuli-mask",
        position: at2(r, a),
        rotationDeg: 180 - THEATRE_END,
        height: 1.9,
        footprint: [0.9, 0.3],
        // every face painted (a bare one read as a blank disc)
        props: { form, paint: true },
        zone: "theatre",
        inspectable: false
      })
    );
  });
  return out;
}
var V = (craft, word, form, clay, h, burnish = 0.3, decor = "none") => ({ craft, word, kind: "clay-vessel", h, props: vessel(form, clay, burnish, decor) });
var RR_DOOR2 = RED_ROOM.aDeg + 180;
var BAYS = [
  {
    region: "north",
    aDeg: RED_ROOM.aDeg,
    pieces: [
      V("khurja", "glazedVase", "vase", "buff", 0.3, 0.5, "slip-flowers"),
      V("khurja", "glazedJar", "jar", "buff", 0.26, 0.5, "slip-flowers"),
      V("khurja", "bowl", "bowl", "buff", 0.12, 0.5, "slip-flowers"),
      V("khurja", "surahi", "surahi", "buff", 0.3, 0.5, "slip-flowers"),
      V("khurja", "lidded", "lidded", "buff", 0.24, 0.5, "slip-flowers"),
      V("chinhat", "vase", "vase", "buff", 0.28, 0.5, "blue-floral"),
      V("chinhat", "bowl", "bowl", "buff", 0.12, 0.5, "blue-floral"),
      V("chinhat", "cup", "kulhad", "buff", 0.1, 0.5, "blue-floral"),
      V("nizamabad", "blackVase", "vase", "black", 0.3, 0.9, "silver-incision"),
      V("nizamabad", "surahi", "surahi", "black", 0.32, 0.9, "silver-incision"),
      V("nizamabad", "blackBowl", "lidded", "black", 0.2, 0.9, "silver-incision"),
      V("nizamabad", "bowl", "bowl", "black", 0.1, 0.9, "silver-incision"),
      V("nizamabad", "lamp", "diya", "black", 0.06, 0.9),
      { craft: "gorakhpur", word: "ornateHorse", kind: "terracotta-horse", h: 0.32, props: { scale: 0.64, style: "gorakhpur" } },
      { craft: "gorakhpur", word: "ornateHorse", kind: "terracotta-horse", h: 0.26, props: { scale: 0.52, style: "gorakhpur" } },
      V("gorakhpur", "lamp", "diya", "red", 0.07, 0.3),
      V("studio", "slipBowl", "bowl", "terracotta", 0.12, 0.4, "trailed-slip"),
      V("studio", "jar", "jar", "terracotta", 0.26, 0.4, "trailed-slip"),
      V("studio", "cup", "kulhad", "terracotta", 0.1, 0.4, "trailed-slip")
    ]
  },
  {
    region: "west",
    aDeg: RED_ROOM.aDeg - 52,
    pieces: [
      V("pokaran", "pinkJar", "jar", "pink", 0.28, 0.2),
      V("pokaran", "vase", "vase", "pink", 0.3, 0.2),
      V("pokaran", "surahi", "surahi", "pink", 0.3, 0.2),
      V("pokaran", "bowl", "bowl", "pink", 0.1, 0.2),
      V("khavda", "paintedPot", "matka", "buff", 0.26, 0.2, "geru-dots"),
      V("khavda", "cookingPot", "handi", "buff", 0.2, 0.2, "geru-dots"),
      V("khavda", "jar", "jar", "buff", 0.28, 0.2, "geru-dots"),
      V("khavda", "bowl", "bowl", "buff", 0.1, 0.2, "geru-dots"),
      V("khavda", "lidded", "lidded", "buff", 0.2, 0.2, "geru-dots")
    ],
    apart: [V("blue-pottery", "blueJar", "jar", "quartz", 0.3, 0.6, "blue-floral"), V("blue-pottery", "vase", "vase", "quartz", 0.34, 0.6, "blue-floral"), V("blue-pottery", "bowl", "bowl", "quartz", 0.12, 0.6, "blue-floral")]
  },
  {
    region: "east",
    aDeg: RED_ROOM.aDeg + 52,
    pieces: [
      { craft: "kumartuli", word: "armature", kind: "kumartuli-figure", h: 0.34, props: { stage: "straw", height: 0.34 } },
      { craft: "odisha", word: "smokedHorse", kind: "terracotta-horse", h: 0.3, props: { scale: 0.6, style: "sonepur" } },
      { craft: "odisha", word: "smokedHorse", kind: "terracotta-horse", h: 0.24, props: { scale: 0.48, style: "sonepur" } },
      V("odisha", "cookingPot", "handi", "red", 0.2, 0.2),
      { craft: "bishnupur", word: "fragment", kind: "relief-register", h: 0.3, props: { panels: 1, scene: "epic", weather: 0.8 } },
      { craft: "bishnupur", word: "fragment", kind: "relief-register", h: 0.26, props: { panels: 1, scene: "boats", weather: 0.6 } }
    ]
  },
  {
    region: "ne",
    aDeg: RR_DOOR2 - 50,
    pieces: [
      V("asharikandi", "waterPot", "matka", "terracotta", 0.26, 0.25),
      V("asharikandi", "lidded", "lidded", "terracotta", 0.22, 0.25),
      V("asharikandi", "lamp", "diya", "terracotta", 0.07, 0.2),
      V("asharikandi", "bowl", "bowl", "terracotta", 0.1, 0.2),
      { craft: "andro", word: "coiled", kind: "coil-pot", h: 0.3, props: { coils: 12, cutaway: false } },
      { craft: "andro", word: "coiled", kind: "coil-pot", h: 0.24, props: { coils: 10, cutaway: false } },
      V("andro", "cookingPot", "handi", "red", 0.2, 0.5),
      V("andro", "jar", "jar", "black", 0.26, 0.6)
    ]
  },
  {
    region: "south",
    aDeg: RR_DOOR2 + 50,
    pieces: [
      V("manamadurai", "ghatam", "ghatam", "red", 0.3, 0.3),
      V("manamadurai", "ghatam", "ghatam", "red", 0.26, 0.3),
      V("manamadurai", "waterPot", "matka", "red", 0.26, 0.3),
      V("manamadurai", "surahi", "surahi", "red", 0.3, 0.3),
      { craft: "villianur", word: "horse", kind: "terracotta-horse", h: 0.32, props: { scale: 0.64, style: "bankura" } },
      V("villianur", "lamp", "diya", "terracotta", 0.07, 0.2),
      V("villianur", "vase", "vase", "terracotta", 0.28, 0.2),
      V("studio", "ashJar", "jar", "grey", 0.28, 0.4, "ash-glaze"),
      V("studio", "bowl", "bowl", "grey", 0.12, 0.4, "ash-glaze"),
      V("studio", "vase", "vase", "grey", 0.3, 0.4, "ash-glaze"),
      { craft: "ayyanar", word: "guardian", kind: "ayyanar-horse", h: 0.34, props: { height: 0.34, paint: "white", seed: 5 } }
    ]
  }
];
var RR2 = { cx: RED_ROOM.cx, cz: RED_ROOM.cz };
var rrAt = (r, a, y = 0) => {
  const [x, z] = polar(r, a, RR2.cx, RR2.cz);
  return [x, y, z];
};
var ITEM_W = { kulhad: 0.084, matka: 0.31, surahi: 0.24, handi: 0.22, tawa: 0.3, diya: 0.1, "lamp-stack": 0.21, vase: 0.2, jar: 0.22, lidded: 0.19, bowl: 0.14, ghatam: 0.3 };
function firstFreeTier(o) {
  const items = textOf(o, "items").split("\n").map((l) => l.split("|")).filter((p) => p[0]?.trim());
  if (!items.length) return 0;
  const used = items.reduce((sum, [form, count]) => sum + (Number(count) || 1) * ((ITEM_W[form.trim()] ?? 0.24) + 0.04), 0);
  const usable = num(o, "curveR", 4.2) * shelfSpan(o) - 0.12;
  return Math.ceil(used * 1.15 / Math.max(0.5, usable));
}
function redRoomShelves() {
  return installations("curved-shelf", "library").filter((o) => Math.hypot(o.position[0] - RR2.cx, o.position[2] - RR2.cz) < RED_ROOM.r + 0.5).map((o) => ({ o, free: firstFreeTier(o), tiers: Math.max(1, Math.round(num(o, "tiers", 4))), around: ((planAngle(o.position[0] - RR2.cx, o.position[2] - RR2.cz) - RR_DOOR2) % 360 + 360) % 360 })).filter((s2) => s2.free < s2.tiers).sort((p, q) => p.around - q.around);
}
var planAngle = (x, z) => Math.atan2(z, x) / DEG;
function redRoom2() {
  const out = [];
  const shelves = redRoomShelves();
  const need = BAYS.map((b2) => Math.max(1, Math.round(b2.pieces.length / 12)));
  const total = need.reduce((a, b2) => a + b2, 0);
  let next = 0;
  BAYS.forEach((bay, bi) => {
    const id = (p, k) => `craft-${p.craft}-redroom-${bay.region}-${k + 1}`;
    const own = shelves.length >= total ? shelves.slice(next, next + need[bi]) : [];
    next += need[bi];
    if (own.length) {
      const slots = [];
      for (const { o, free, tiers } of own) {
        const row2 = shelfRow(o);
        const span = shelfSpan(o);
        const per = Math.max(1, Math.floor((row2 * span - 0.2) / 0.4));
        for (let t2 = free; t2 < tiers; t2++) for (let j = 0; j < per; j++) slots.push({ shelf: o, tier: t2, a: (j - (per - 1) / 2) * (0.4 / row2) });
      }
      const step = Math.max(1, Math.floor(slots.length / bay.pieces.length));
      bay.pieces.forEach((p, k) => {
        const sl = slots[Math.min(slots.length - 1, k * step)];
        out.push(piece({ id: id(p, k), title: W[p.word], craft: p.craft, kind: p.kind, position: shelfSpot(sl.shelf, sl.tier, sl.a), rotationDeg: shelfFacing(sl.shelf, sl.a), height: p.h, props: p.props, zone: "library" }));
      });
    } else {
      const steps = [
        { back: 0.62, d: 0.42, h: 0.8 },
        { back: 0.24, d: 0.32, h: 1.22 }
      ];
      steps.forEach((st, si) => out.push(stand2(`redroom-bay-${bi + 1}-${si + 1}`, rrAt(RED_ROOM.r - st.back, bay.aDeg), facingIn(bay.aDeg), [2.4, st.d], st.h, "library")));
      bay.pieces.forEach((p, k) => {
        const st = steps[k % 2];
        const n2 = Math.ceil(bay.pieces.length / 2);
        const j = Math.floor(k / 2);
        const along2 = (j - (n2 - 1) / 2) * Math.min(0.42, 2.2 / Math.max(1, n2));
        const r = RED_ROOM.r - st.back;
        const a = bay.aDeg + along2 / r / DEG;
        out.push(piece({ id: id(p, k), title: W[p.word], craft: p.craft, kind: p.kind, position: rrAt(r, a, st.h), rotationDeg: facingIn(a), height: p.h, props: p.props, zone: "library" }));
      });
    }
    if (bay.apart) {
      const r = RED_ROOM.r - 1.35;
      out.push({ id: "redroom-white-plinth", title: "White plinth", kind: "round-plinth", position: rrAt(r, bay.aDeg), rotationDeg: 0, footprint: [0.76, 0.76], height: 0.7, props: { tiers: 1, r: 0.38, h: 0.7, color: "#ebe6dd" }, zone: "library", i18n: { hi: { title: "सफ़ेद चबूतरा" }, bn: { title: "সাদা বেদি" } } });
      bay.apart.forEach((p, k) => {
        const a = k / bay.apart.length * 360 + 30;
        const [x, , z] = rrAt(r, bay.aDeg);
        out.push(piece({ id: `craft-${p.craft}-redroom-apart-${k + 1}`, title: W[p.word], craft: p.craft, kind: p.kind, position: [x + Math.cos(a * DEG) * 0.19, 0.7, z + Math.sin(a * DEG) * 0.19], rotationDeg: a, height: p.h, props: p.props, zone: "library" }));
      });
    }
  });
  const plinth = installations("round-plinth", "library").find((o) => Math.hypot(o.position[0] - RR2.cx, o.position[2] - RR2.cz) < 1);
  const top = plinth ? roundPlinthTop(plinth) : 0.9;
  if (!plinth)
    out.push({ id: "redroom-centre-plinth", title: "Round plinth", kind: "round-plinth", position: [RR2.cx, 0, RR2.cz], rotationDeg: 0, footprint: [2.2, 2.2], height: top, props: { tiers: 2, r: 1.1, h: top / 2, color: "#7d1a17" }, zone: "library", i18n: { hi: { title: "गोल चबूतरा" }, bn: { title: "গোল বেদি" } } });
  out.push(
    piece({
      id: "craft-andro-coil-pot-hero",
      title: W.coilPot,
      craft: "andro",
      kind: "coil-pot",
      position: [plinth ? plinth.position[0] : RR2.cx, top, plinth ? plinth.position[2] : RR2.cz],
      // the open quarter turned to the door (a few degrees off, so the burnished skin shows beside
      // the cut): from the doorway the coils show in section and as ridges inside
      rotationDeg: facingIn(RED_ROOM.aDeg) + 12,
      height: 0.82,
      footprint: void 0,
      props: { coils: 22, cutaway: true },
      zone: "library",
      alt: [
        "A dark burnished pot as tall as a child’s arm, a quarter of its wall cut away so the coils of clay it was built from show in section and as ridges inside.",
        "बच्चे की बाँह जितना ऊँचा, घिसकर चमकाया गहरा घड़ा; उसकी दीवार का चौथाई हिस्सा काटकर हटाया गया है, ताकि जिन मिट्टी की कुंडलियों से वह बना, वे कटान में और भीतर उभारों की तरह दिखें।",
        "শিশুর হাতের মতো উঁচু, ঘষে-মাজা গাঢ় পাত্র; দেওয়ালের এক-চতুর্থাংশ কেটে সরানো, যাতে যে মাটির কুণ্ডলী দিয়ে এটি গড়া, তা কাটা অংশে আর ভেতরে খাঁজ হয়ে দেখা যায়।"
      ]
    })
  );
  return out;
}
function earthRoom2() {
  const table = installations("round-table", "annex")[0];
  if (!table) return [];
  const r = num(table, "r", 1.2);
  const y = num(table, "height", 0.9);
  const ware = [
    { word: "waterPot", form: "matka", clay: "terracotta", h: 0.3 },
    { word: "surahi", form: "surahi", clay: "red", h: 0.34 },
    { word: "cookingPot", form: "handi", clay: "terracotta", h: 0.22 },
    { word: "griddle", form: "tawa", clay: "red", h: 0.05 },
    { word: "cup", form: "kulhad", clay: "terracotta", h: 0.1 },
    { word: "lamp", form: "diya", clay: "buff", h: 0.06 }
  ];
  return ware.map((w, i) => {
    const a = i / ware.length * 360 + 15;
    const t2 = SILENT;
    const title2 = study(W[w.word]);
    return {
      id: `earth-room-ware-${i + 1}`,
      title: title2[0],
      kind: "clay-vessel",
      position: [table.position[0] + Math.cos(a * DEG) * r * 0.62, y, table.position[2] + Math.sin(a * DEG) * r * 0.62],
      rotationDeg: a,
      height: w.h,
      props: vessel(w.form, w.clay, 0.2),
      interactive: true,
      inspectable: true,
      description: t2[0],
      zone: "annex",
      placeholder: true,
      i18n: { hi: { title: title2[1], description: t2[1] }, bn: { title: title2[2], description: t2[2] } }
    };
  });
}
var C_WALL_PIECES = [
  { craft: "longpi", word: "kettle", h: 0.28, props: vessel("kettle", "black", 0.85) },
  { craft: "nizamabad", word: "surahi", h: 0.36, props: vessel("surahi", "black", 0.9, "silver-incision") },
  { craft: "longpi", word: "blackBowl", h: 0.24, props: vessel("lidded", "black", 0.85) },
  { craft: "nizamabad", word: "jar", h: 0.32, props: vessel("jar", "black", 0.9, "silver-incision") }
];
var C_WALL_Y = 2.1;
var C_WALL = C_WALL_PIECES.flatMap((p, i) => {
  const angs = MUSEUM.podium.anglesDeg.c;
  const a = i < angs.length - 1 ? (angs[i] + angs[i + 1]) / 2 : angs[angs.length - 1] - (angs[angs.length - 2] - angs[angs.length - 1]) / 2;
  const r = KEY.ringR - 0.17;
  const rot = facingIn(a);
  return [
    bracket(`c-wall-bracket-${i + 1}`, at2(r, a, C_WALL_Y), rot, 0.5, 0.3, "ring-c"),
    piece({ id: `craft-${p.craft}-c-wall-${i + 1}`, title: W[p.word], craft: p.craft, kind: "clay-vessel", position: at2(r, a, C_WALL_Y), rotationDeg: rot, height: p.h, props: p.props, zone: "ring-c", inspectable: true })
  ];
});
var GRAND_CRAFTS_OBJECTS = [
  ...GUARDIANS,
  ...HERD2,
  ...NICHE_PLAQUES,
  ...MAKERS_TABLE,
  ...BLACK_ISLAND,
  ...C_WALL,
  ...UPPER_REGISTER,
  ...REGISTER_RELIEFS,
  ...F_COURT,
  LIPPAN,
  ...wineHall2(),
  ...parikrama(),
  ...theatreLobby(),
  ...redRoom2(),
  ...earthRoom2()
];

// .sutradhar/zustand.mjs
var create = (make) => {
  let s2;
  const set = (v) => {
    s2 = { ...s2, ...typeof v === "function" ? v(s2) : v };
  };
  const use = (pick) => pick ? pick(s2) : s2;
  s2 = (make ?? ((f) => create(f)))(set, () => s2, use);
  return Object.assign(use, { getState: () => s2, setState: set, subscribe: () => () => {
  } });
};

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

// src/museum/navigation/perch.ts
var usePerch = create(() => ({ perch: null, t: 0, ride: null }));
var eye = () => MUSEUM.visitor.eyeHeight;
function door(id, cx, cz, aDeg, faceR, perches) {
  const at5 = (r) => [cx + r * Math.cos(aDeg * DEG), cz + r * Math.sin(aDeg * DEG)];
  return {
    id,
    cx,
    cz,
    aDeg,
    face: at5(faceR),
    stand: at5(faceR + 0.62),
    reach: 1.9,
    rotationDeg: Math.atan2(Math.cos(aDeg * DEG), Math.sin(aDeg * DEG)) / DEG,
    perches
  };
}
var [TCX, TCZ] = polar(EAST_STAIR.r, EAST_STAIR_FOOT_DEG);
var STAIR_DOOR = door("east-stair", TCX, TCZ, EAST_STAIR_FOOT_DEG + 180, EAST_STAIR.width / 2, ["duplex", "sky-rim"]);
var SW3 = SPHERE_WELL;
var WELL_GATE_DEG = Math.atan2(-SW3.cz, -SW3.cx) / DEG;
var WELL_DOOR = door("sphere-well", SW3.cx, SW3.cz, WELL_GATE_DEG, SW3.rimR, ["sphere-well"]);
var PERCH_DOORS = { "east-stair": STAIR_DOOR, "sphere-well": WELL_DOOR };
var BAL2 = MUSEUM.balcony;
var DUPLEX_PATH = {
  id: "duplex",
  kind: "arc",
  zone: "duplex",
  y: MUSEUM.pavilion.mezzanineBand,
  cx: 0,
  cz: 0,
  r: (BAL2.r0 + BAL2.r1) / 2,
  fromDeg: BAL2.toDeg - 360,
  toDeg: BAL2.fromDeg - 360
};
var SKY_RIM_PATH = { id: "sky-rim", kind: "arc", zone: "sky-rim", y: SKY_RIM.y, cx: 0, cz: 0, r: SKY_RIM.r, fromDeg: -180, toDeg: 180 };
var SPIRAL = { r0: 4.6, r1: 6.1, turns: 1.25, rise: SW3.terraceTopY - SW3.floorY };
var SPIRAL_TOP_Y = SW3.terraceTopY - eye() - 0.3;
var SPIRAL_SWEEP = SPIRAL.turns * 360 * ((SPIRAL_TOP_Y - SW3.floorY) / SPIRAL.rise);
var SPIRAL_TOP_DEG = WELL_GATE_DEG - 60;
var SPHERE_WELL_SPIRAL = { ...SPIRAL, r: (SPIRAL.r0 + SPIRAL.r1) / 2, floorDeg: SPIRAL_TOP_DEG - SPIRAL_SWEEP };
var SPHERE_WELL_PATH = {
  id: "sphere-well",
  kind: "helix",
  zone: "sphere-well",
  y: SPIRAL_TOP_Y,
  y1: SW3.floorY,
  cx: SW3.cx,
  cz: SW3.cz,
  r: SPHERE_WELL_SPIRAL.r,
  fromDeg: SPIRAL_TOP_DEG,
  toDeg: SPIRAL_TOP_DEG - SPIRAL_SWEEP
};
var wrap01 = (t2) => (t2 % 1 + 1) % 1;
var isLoop = (p) => p.kind === "arc" && Math.abs((p.toDeg ?? 0) - (p.fromDeg ?? 0)) >= 360 - 1e-6;
var curved = (p) => p.kind === "arc" || p.kind === "helix";
function pathLength(p) {
  if (curved(p)) {
    const L2 = Math.abs((p.toDeg ?? 0) - (p.fromDeg ?? 0)) * DEG * (p.r ?? 0);
    return p.kind === "helix" ? Math.hypot(L2, (p.y1 ?? p.y) - p.y) : L2;
  }
  const pts = p.points ?? [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
function normT(p, t2) {
  return isLoop(p) ? wrap01(t2) : Math.max(0, Math.min(1, t2));
}
function pathPoint(p, t2) {
  t2 = normT(p, t2);
  if (curved(p)) {
    const a = ((p.fromDeg ?? 0) + t2 * ((p.toDeg ?? 0) - (p.fromDeg ?? 0))) * DEG;
    const s2 = Math.sign((p.toDeg ?? 0) - (p.fromDeg ?? 0)) || 1;
    const r = p.r ?? 0;
    return { x: (p.cx ?? 0) + r * Math.cos(a), z: (p.cz ?? 0) + r * Math.sin(a), tx: -Math.sin(a) * s2, tz: Math.cos(a) * s2 };
  }
  const pts = p.points ?? [[0, 0]];
  const L = pathLength(p) || 1;
  let d2 = t2 * L;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    const seg = Math.hypot(bx - ax, bz - az);
    if (d2 <= seg || i === pts.length - 1) {
      const u = seg > 0 ? Math.min(1, d2 / seg) : 0;
      return { x: ax + (bx - ax) * u, z: az + (bz - az) * u, tx: seg > 0 ? (bx - ax) / seg : 1, tz: seg > 0 ? (bz - az) / seg : 0 };
    }
    d2 -= seg;
  }
  return { x: pts[0][0], z: pts[0][1], tx: 1, tz: 0 };
}
function unwrapInto(a, from, to) {
  const s2 = Math.sign(to - from) || 1;
  let d2 = (a - from) * s2;
  d2 = (d2 % 360 + 360) % 360;
  return from + d2 * s2;
}
function projectOnPath(p, x, z) {
  if (curved(p)) {
    const from = p.fromDeg ?? 0;
    const to = p.toDeg ?? 0;
    const span = to - from;
    const a = Math.atan2(z - (p.cz ?? 0), x - (p.cx ?? 0)) / DEG;
    let rel;
    if (isLoop(p)) rel = wrap01((a - from) / span);
    else {
      const raw = (unwrapInto(a, from, to) - from) / span;
      rel = raw <= 1 ? raw : (raw - 1) * Math.abs(span) < 360 - Math.abs(span) * raw + Math.abs(span) - (raw - 1) * Math.abs(span) ? 1 : 0;
      if (raw > 1) {
        const pastEnd = (raw - 1) * Math.abs(span);
        const beforeStart = 360 - raw * Math.abs(span);
        rel = pastEnd < beforeStart ? 1 : 0;
      }
    }
    const q = pathPoint(p, rel);
    return { t: rel, dist: Math.hypot(q.x - x, q.z - z) };
  }
  let best = { t: 0, dist: Infinity };
  const N = 200;
  for (let i = 0; i <= N; i++) {
    const q = pathPoint(p, i / N);
    const d2 = Math.hypot(q.x - x, q.z - z);
    if (d2 < best.dist) best = { t: i / N, dist: d2 };
  }
  return best;
}
var RIB_DEG = Math.round(EAST_STAIR.upper.toDeg / (360 / MUSEUM.dome.ribs)) * (360 / MUSEUM.dome.ribs);
var ARRIVAL_T = {
  duplex: 0,
  "sky-rim": projectOnPath(SKY_RIM_PATH, ...polar(SKY_RIM.r, RIB_DEG)).t,
  "sphere-well": 1
};
var RIM_ARRIVAL_T = ARRIVAL_T["sky-rim"];

// src/museum/config/grandObjects/experience.ts
var STAIR = PERCH_DOORS["east-stair"];
var WELL = PERCH_DOORS["sphere-well"];
var PERCH_DOOR_OBJECTS = [
  {
    id: "perch-east-stair",
    title: "The east stair",
    i18n: { hi: { title: "पूर्वी सीढ़ी" }, bn: { title: "পূর্বের সিঁড়ি" } },
    kind: "perch-door",
    position: [STAIR.face[0], 0, STAIR.face[1]],
    rotationDeg: STAIR.rotationDeg,
    zone: "entry-e",
    props: { perch: "duplex", label: "" },
    alt: "A slender brass portal at the foot of a stair that climbs the curved wall, with a small plaque on its lintel and a lantern beside it."
  },
  {
    id: "perch-sphere-well",
    title: "The Sphere Well",
    i18n: { hi: { title: "गोले का कुआँ" }, bn: { title: "গোলকের কূপ" } },
    kind: "perch-door",
    position: [WELL.face[0], 0, WELL.face[1]],
    rotationDeg: WELL.rotationDeg,
    zone: "entrance-court",
    props: { perch: "sphere-well", label: "" },
    alt: "A gate between two brass posts in the balustrade round a round opening in the ground, with a small plaque."
  }
];
var GRAND_EXPERIENCE_OBJECTS = [...PERCH_DOOR_OBJECTS];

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
  "credits-panel": true,
  podium: true,
  "clay-vessel": true,
  "terracotta-horse": true,
  "votive-plaque": true,
  "oculus-plinth": true,
  "clay-shelf": true,
  "potters-wheel": true,
  "archive-cabinet": true,
  "listening-post": true,
  "soil-archive": true,
  "lantern-canopy": true,
  "programme-board": true,
  "compass-mandala": true,
  "theatre-house": true,
  "living-alpana": true,
  "clay-chimes": true,
  "vessel-constellation": true,
  "water-ring": true,
  "ghost-potter": true,
  "kulhad-helix": true,
  "tool-mandala": true,
  "strata-wall": true,
  "water-rill": true,
  "court-mandala": true,
  "duplex-frieze": true,
  "clay-bed": true,
  "kiln-window": true,
  "ghatam-set": true,
  "horse-procession": true,
  "pit-firing": true,
  "stamp-post": true,
  "photo-spot": true,
  "perch-door": true,
  spectacle: true,
  atmosphere: true,
  "oculus-light": true,
  "cove-light": true,
  "diya-field": true,
  "sourced-model": true,
  "ayyanar-horse": true,
  "relief-register": true,
  "lippan-wall": true,
  "coil-pot": true,
  "kumartuli-figure": true,
  "majuli-mask": true,
  "eroded-formation": true,
  "round-table": true,
  "lotus": true,
  "spiral-stair": true,
  "clay-sphere": true,
  "wine-plinth": true,
  "curved-shelf": true,
  "round-plinth": true,
  "courtyard-garden": true,
  "team-piece": true
};
var PROCEDURAL_KINDS = Object.keys(KIND_SET);
var cc0 = (id) => `/models/opt/cc0/${id}.glb`;
var PH = (author, id) => ({ author, source: `https://polyhaven.com/a/${id}`, license: "CC0" });
var PLANTER_X = KEY.annexOuterHalf + 0.8;
var PLANTER_Z = KEY.annexOuterZ + 0.75;
var PLINTH_BENCH_R = KEY.lobeOuterR + 3.2;
var AISLE_R2 = (MUSEUM.oculus.rings[0] + MUSEUM.fins.r0) / 2;
var facingOut2 = (aDeg) => Math.atan2(Math.cos(aDeg * DEG), Math.sin(aDeg * DEG)) / DEG;
var facingIn2 = (aDeg) => facingOut2(aDeg) + 180;
var at3 = (r, aDeg, y = 0) => {
  const [x, z] = polar(r, aDeg);
  return [x, y, z];
};
var TEAM_MODEL_DIR = "/models/team/";
var HORSE_SIZES_NOTE = "Bankura’s horses are made in many sizes, from small toys to votive horses taller than a person: this one is shown twice here, life-size on the floor beside the Herd and slightly smaller high on the Herd’s top step.";
var TEAM_PIECES_SPEC = [
  // ── A ──
  {
    slug: "silent-sentinel",
    place: { podium: "pod-a-1" },
    title: ["Silent Sentinel", "मौन प्रहरी", "নীরব প্রহরী"],
    height: 0.45,
    size: [0.22, 0.16],
    caption: "Handcrafted in the pottery of Krishnanagar, West Bengal, this terracotta sculpture depicts a stylized standing bearded sentinel with a dark-burnished umber patina. Shaped from fine Jalangi riverbed alluvial clay using traditional tools and local kiln-firing, the figure features an elongated conical torso, expressive circular eyes, a rounded turban, a pleated collar, a handbell, and a hip pouch, celebrating the sculptural heritage of Krishnanagar master potters.",
    slide: 9,
    alt: "A tall brown figure of a bearded man in a round cap, one hand raised to his face, a small pot at his side."
  },
  {
    slug: "harvest-guardian",
    place: { podium: "pod-a-2" },
    title: ["Harvest Guardian", "फ़सल की रखवाली", "ফসলের পাহারা"],
    height: 0.25,
    size: [0.27, 0.23],
    caption: "Modelled in the lifelike manner of the Ghurni clay dolls (Krishnanagar matir putul) of Nadia district, West Bengal, this hand-painted miniature shows a village woman seated cross-legged at work after the harvest. Wrapped in a crimson sari, with a red bindi and dark hair, she holds a shallow winnowing tray heaped with grain, while four small bowls of grain stand around her and a few loose stalks lie at her feet on a low earthen board. Like the realist figures of Krishnanagar, it turns an everyday task of rural life into a quiet, closely observed portrait.",
    alt: "A seated woman in a red sari with a tray of grain in her hands and bowls of grain around her."
  },
  {
    slug: "the-basket-weaver",
    place: { podium: "pod-a-3" },
    title: ["The Basket Weaver", "टोकरी बुनने वाली", "ঝুড়ি বোনার কারিগর"],
    height: 0.22,
    size: [0.22, 0.27],
    caption: "Originating from Ghurni, Krishnanagar, in West Bengal Nadia district, this handcrafted Ghurni Clay Doll (Krishnanagar matir putul) depicts a seated female basket weaver immersed in her craft with lifelike realism. Draped in a purple-and-white patterned sari with a red bindi and dark hair, she bends forward to weave split bamboo into a rounded basket, accompanied by a small ceramic water bowl. Crafted for over two centuries by master kumbhakar (potter) artisans, these miniature sculptures are hand-modeled over wire and bamboo armatures using fine alluvial riverbed clay (etail mati) from the Jalangi River. Sun-dried or lightly baked, and finished with delicate hand-painted brushwork and mixed-media bamboo detailing, they celebrate the intimate storytelling of Bengal’s miniature clay-modeling heritage.",
    slide: 10,
    alt: "A seated woman in a purple sari weaving a round basket on a mat."
  },
  {
    slug: "festival-dancers",
    place: { podium: "pod-a-4" },
    title: ["Festival Dancers", "उत्सव के नर्तक", "উৎসবের নর্তক"],
    height: 0.355,
    size: [0.27, 0.13],
    caption: "Originating from the famed artisan quarter of Ghurni in Krishnanagar, Nadia district, West Bengal, this handcrafted Ghurni Clay Doll (Krishnanagar matir putul) depicts a lively pair of traditional tribal festival performers—a male drummer (madal player) and a female dancer—captured mid-celebration with lifelike anatomical realism and expressive grace. Dressed in vibrant yellow and crimson-red festive attire, the male figure wears a red headband crowned with colorful plumage as he plays a cylindrical madal drum slung across his shoulder, while his companion balances a painted ceremonial vessel topped with golden-orange plumes on her head, holding white dance clothes in each hand.",
    slide: 4,
    alt: "Two dancing figures: a drummer in a feathered turban and a woman in a yellow sari balancing pots on her head."
  },
  // the Bankura horse twice, as such horses are made in many sizes: slightly smaller than life high on the
  // Herd's top step, and life-size on the floor beside it (one GLB; its footprint scales with the height)
  {
    slug: "bankura-horse",
    place: { herd: true },
    title: ["Bankura Horse", "बाँकुड़ा घोड़ा", "বাঁকুড়ার ঘোড়া"],
    height: 1.6,
    size: [0.39, 0.89],
    // head-on to the court, no three-quarter turn: its 0.89 m body then spans the top step's 1.0 m with room
    caption: "Handcrafted in West Bengal's Krishnanagar, this terracotta ceremonial horse features the classic Bankura votive silhouette with a dark-burnished umber finish. Characterized by a towering neck, alert ears, curved reins, and a relief-molded saddle, the figure is sculpted from fine Jalangi riverbed alluvial clay (etail mati). Shaped by hand and wheel using traditional tools and kiln-fired with natural slips, this sculpture showcases the enduring heritage of Bengal's master potters.",
    slide: 13,
    note: HORSE_SIZES_NOTE,
    alt: "A brown horse figure with a very long upright neck, pricked ears and a decorated saddle cloth."
  },
  {
    slug: "bankura-horse",
    id: "team-bankura-horse-life-size",
    place: { floor: true },
    title: ["Bankura Horse (life-size)", "बाँकुड़ा घोड़ा (पूरे आकार का)", "বাঁকুড়ার ঘোড়া (পূর্ণ আকারের)"],
    height: 2.2,
    size: [0.54, 1.22],
    // head-on to the court, so its floor plinth stays narrow (crafts.ts HERD_FLOOR)
    caption: "Handcrafted in West Bengal's Krishnanagar, this terracotta ceremonial horse features the classic Bankura votive silhouette with a dark-burnished umber finish. Characterized by a towering neck, alert ears, curved reins, and a relief-molded saddle, the figure is sculpted from fine Jalangi riverbed alluvial clay (etail mati). Shaped by hand and wheel using traditional tools and kiln-fired with natural slips, this sculpture showcases the enduring heritage of Bengal's master potters.",
    slide: 13,
    note: HORSE_SIZES_NOTE,
    alt: "A brown horse figure with a very long upright neck, pricked ears and a decorated saddle cloth."
  },
  {
    slug: "horse-figurine",
    place: { herd: true },
    title: ["Horse Figurine", "घोड़े की मूर्तिका", "ঘোড়ার ছোট মূর্তি"],
    height: 0.38,
    size: [0.1, 0.25],
    turn: 35,
    caption: "Originating from the famed pottery workshops of Krishnanagar in Nadia district, West Bengal, this handcrafted Krishnanagar Terracotta sculpture presents a stately, stylized ceremonial horse standing in proud, upright poise with a rich, dark-burnished finish. Sculpted with an elongated, arched neck, finely incised flowing mane, pointed ears, and an upturned tail, the figure is adorned with delicate relief-molded harnesses, saddle trappings, and banded leg ornaments that echo West Bengal’s age-old votive horse traditions.",
    slide: 5,
    alt: "A brown horse figure with a carved mane, a curled tail and a saddle cloth."
  },
  // ── B ──
  {
    slug: "peacock-shubh-labh",
    place: { podium: "pod-b-1" },
    title: ["Peacock Shubh Labh", "मोर शुभ लाभ", "ময়ূর শুভ লাভ"],
    height: 0.24,
    size: [0.26, 0.07],
    stand: true,
    caption: `Handcrafted in Kutch, Gujarat, this pair of Mud & Mirror Work (Lippan Kaam) wall hangings features mirrored peacock silhouettes symbolizing auspiciousness. Set on a midnight-navy base, each paisley-curved body showcases turquoise plumage, inlaid mirrors (abhla), pearl-white beads, and raised gold Gujarati script for "Shubh" (Auspiciousness) and "Labh" (Prosperity), topped by arched necks and golden crests. Rooted in Kutch's pastoral mural traditions, artisans sculpt local clay and mud relief coils by hand, embedding gleaming mirrors to celebrate the shimmering elegance of Lippan heritage.`,
    slide: 11,
    alt: "Two blue peacock-shaped plaques side by side, lettered Shubh and Labh in gold."
  },
  {
    slug: "sunset-shores",
    place: { podium: "pod-b-2" },
    title: ["Sunset Shores", "सूर्यास्त का तट", "সূর্যাস্তের তীর"],
    height: 0.25,
    size: [0.25, 0.07],
    stand: true,
    caption: "Originating from the arid desert villages of Kutch, Gujarat, this handcrafted Mud & Mirror Work (Lippan Kaam) circular wall plaque reimagines traditional relief artistry through a serene coastal sunset landscape. Framed by a terracotta-red border inlaid with triangular mirrors (abhla), the relief depicts a glowing orange sun descending behind emerald-green mountains against a golden sky with soaring birds. Below, layered cobalt and turquoise waves lap onto a warm sandy shore accented by dark pebbles. Rooted in Kutch's vernacular mural tradition, artisans sculpt raised contours from local clay and natural binders, embedding cut mirrors to catch the light and celebrate the tactile warmth and contemporary storytelling of Lippan heritage.",
    slide: 8,
    alt: "A round plaque of a beach at sunset: sun, green hills, blue waves and sand, in a border of triangles."
  },
  {
    slug: "hand-of-blue-blossoms",
    place: { podium: "pod-b-3" },
    title: ["Hand of Blue Blossoms", "नीले फूलों वाला हाथ", "নীল ফুলের হাত"],
    height: 0.28,
    size: [0.16, 0.07],
    stand: true,
    caption: "Handcrafted in Jaipur, Rajasthan, this Blue Pottery Hamsa—a protective stylized palm—unites auspicious symbolism with vibrant botanical artistry. Framed by a yellow rim, the pale sky-blue fingers feature dark-lined articulation above a deep cobalt palm showcasing a turquoise blossom with a terracotta center and white foliage. Unlike traditional clay ceramics, Jaipur's Turko-Persian-inspired art uses a unique quartz-stone dough molded without clay. Freehand-painted with mineral oxides, glazed in transparent alkaline, and low-fire glazed, it achieves a signature glass-like sheen and translucent depth.",
    slide: 1,
    alt: "A hand-shaped plaque with light blue fingers and a dark blue palm painted with a flower."
  },
  {
    slug: "blue-floral-tile",
    place: { podium: "pod-b-4" },
    title: ["Blue Floral Tile", "नीली फूलदार टाइल", "নীল ফুলেল টালি"],
    height: 0.2,
    size: [0.2, 0.07],
    stand: true,
    caption: "Handcrafted in Jaipur, Rajasthan, this Blue Pottery architectural tile features a symmetrical, diagonal botanical design with sage-green foliage, budding blossoms, and white-and-turquoise flowers with terracotta-coral and yellow centers against a cobalt-blue ground, framed in white, black, and cobalt. Rooted in Mughal and Turko-Persian traditions, Jaipur Blue Pottery is uniquely made without clay from a dough of crushed quartz, powdered glass, Fuller's earth, borax, gum, and water. Hand-molded and freehand-painted with natural mineral oxides—cobalt, copper, chrome, and iron—the tile is finished with a transparent alkaline glaze and low-fired for a glass-like sheen and jewel-toned clarity.",
    slide: 3,
    alt: "A square deep blue tile painted with white flowers and green leaves."
  },
  {
    slug: "blossom-bowl",
    place: { podium: "pod-b-5" },
    title: ["Blossom Bowl", "फूलों वाला कटोरा", "ফুলের বাটি"],
    height: 0.3,
    size: [0.21, 0.07],
    stand: true,
    caption: "Painted in the colours and manner of Jaipur Blue Pottery from Rajasthan, this shallow oval bowl is shown upright on its rim so that its painted inside can be seen. Dark cobalt-blue blossoms with brown buds and curling white leaves spread across a turquoise ground, framed by a fine white line. Jaipur’s blue pottery is known for this cool palette of cobalt, turquoise and white: rather than ordinary clay, it is shaped from a dough of crushed quartz and glass, painted freehand with mineral oxides and sealed under a clear, low-fired glaze.",
    alt: "An oval bowl painted with blue flowers and white leaves on turquoise, standing upright."
  },
  {
    slug: "miniature-pottery",
    place: { podium: "pod-b-6" },
    title: ["Miniature Pottery", "लघु मृद्भांड", "ক্ষুদ্র মৃৎপাত্র"],
    height: 0.26,
    size: [0.27, 0.07],
    stand: true,
    caption: "Hailing from Nizamabad, Uttar Pradesh, this curated shadow-box features twenty-five wheel-thrown micro-vessels in a natural wooden grid. Spanning classic silhouettes like surahi flasks, matka pots, urns, and tumblers, the collection pairs signature lustrous black pottery with terracotta-red and olive-brown variations, etched with silvery-white floral and geometric patterns. Crafted from local clay, each vessel is treated with a kabiz bark and mustard oil slip, burnished, and smoke-fired in a rice-husk reduction kiln before its incised details are highlighted with a zinc-mercury amalgam (ranga), celebrating the precision of Nizamabad miniature ceramic artistry.",
    slide: 7,
    alt: "A square frame of twenty-five cubbies, each with a tiny pot, most of them black."
  },
  // ── C ──
  {
    slug: "black-elephant",
    place: { podium: "pod-c-1" },
    title: ["Black Elephant", "काला हाथी", "কালো হাতি"],
    height: 0.19,
    size: [0.12, 0.26],
    turn: -40,
    caption: "Handcrafted in Nizamabad, Uttar Pradesh, this ceremonial elephant sculpture showcases the region's renowned black pottery with a rich metallic-black luster and obsidian sheen. The stoutly modeled figure features an upturned trunk, ridged ears, and intricate relief-molded royal trappings, including a braided browband, crown medallion, patterned saddle cloth, and leg bands. Crafted from local clay, the piece is treated with an herbal kabiz bark and mustard oil slip, burnished to a satin smoothness, and smoke-fired in a reduction kiln fueled by rice husk and dried leaves to infuse carbon deeply into the clay without artificial glazes.",
    slide: 12,
    alt: "A small black elephant figure with its trunk curled and a patterned cloth on its back."
  },
  {
    slug: "black-ganesha-statue",
    place: { podium: "pod-c-2" },
    title: ["Black Ganesha Statue", "काली गणेश प्रतिमा", "কালো গণেশ মূর্তি"],
    height: 0.38,
    size: [0.24, 0.22],
    caption: "Hailing from the historic ceramic workshops of Nizamabad in Azamgarh, Uttar Pradesh, this handcrafted Nizamabad Black Pottery sculpture depicts a minimalist, rounded idol of Lord Ganesha with a lustrous, metallic-black sheen. Smoothly contoured with large, ridged ears, delicate etched facial markings, and a gently curving trunk resting over a globular torso, the form balances sacred iconography with tactile, sculptural simplicity.",
    slide: 2,
    alt: "A smooth, rounded black Ganesha with broad ears and a curving trunk."
  },
  {
    slug: "mud-ganesha",
    place: { podium: "pod-c-3" },
    title: ["Mud Ganesha", "मिट्टी के गणेश", "মাটির গণেশ"],
    height: 0.36,
    size: [0.22, 0.2],
    caption: "Handcrafted in West Bengal's Krishnanagar workshops, this stylized Lord Ganesha terracotta sculpture features an umber-and-ochre patina, ornate leaf-crested headgear, and a bead garland. Modeled from fine Jalangi riverbed alluvial clay using traditional tools, the piece is kiln-baked and finished with natural earthy slips to highlight its organic textures and devotional artistry.",
    slide: 6,
    alt: "A red-brown Ganesha with a tall crown and a garland of beads, on a round pedestal."
  },
  {
    slug: "twin-clay-ganeshas",
    place: { podium: "pod-c-4" },
    title: ["Twin Clay Ganeshas", "मिट्टी के जुड़वाँ गणेश", "মাটির যমজ গণেশ"],
    height: 0.17,
    size: [0.27, 0.12],
    caption: "Handcrafted in Krishnanagar, West Bengal, this pair of miniature terracotta Lord Ganesha idols features twin seated figures shaped from fine Jalangi riverbed alluvial clay (etail mati). Hand-pinched with organic fluidity, each figure wears a tiered conical headdress and displays ridged ears, applied eyes, and inward-curling trunks. Baked in local kilns without artificial glazes, the raw burnt-sienna sculptures showcase the traditional sculptural heritage of Krishnanagar's master potters.",
    slide: 14,
    alt: "Two small orange clay Ganeshas seated side by side."
  }
];
function teamObject(p) {
  let where;
  if ("podium" in p.place) {
    const id = p.place.podium;
    const slot = PODIUM_SLOTS.find((s2) => s2.id === id);
    if (!slot) throw new Error(`objects.ts: unknown podium slot ${id}`);
    where = { position: [slot.x, podiumStandY(slot.id), slot.z], rotationDeg: slot.rotationY / DEG + (p.turn ?? 0), zone: slot.zone };
  } else if ("floor" in p.place) {
    const f = herdFloorPlace();
    where = { position: f.position, rotationDeg: facingIn2(f.aDeg) + (p.turn ?? 0), zone: f.zone };
  } else {
    const h = herdPlace(p.slug);
    where = { position: h.position, rotationDeg: facingIn2(h.aDeg) + (p.turn ?? 0), zone: h.zone };
  }
  return {
    id: p.id ?? `team-${p.slug}`,
    title: p.title[0],
    kind: "team-piece",
    model: `${TEAM_MODEL_DIR}${p.slug}.glb`,
    ...where,
    footprint: p.size,
    height: p.height,
    ...p.stand ? { props: { stand: "slot" } } : {},
    interactive: true,
    inspectable: true,
    description: p.note ? `${p.caption} ${p.note}` : p.caption,
    placeholder: false,
    alt: p.alt,
    i18n: { hi: { title: p.title[1] }, bn: { title: p.title[2] } }
  };
}
var TEAM_PIECES = TEAM_PIECES_SPEC.map(teamObject);
var CLAY_STUDIO = [
  {
    id: "potters-wheel",
    title: "Shape It Yourself — Potter’s Wheel",
    kind: "potters-wheel",
    position: at3(AISLE_R2, -72.5),
    rotationDeg: facingIn2(-72.5),
    footprint: [1.2, 1],
    height: 0.56,
    interactive: true,
    description: "A potter’s wheel for visitors. Raise a pot from the clay, finish its surface, and set it on the Visitors’ Shelf in the entrance hall.",
    zone: "ring-b",
    alt: "A low potter’s wheel with a pot on its head, turning slowly.",
    i18n: {
      hi: {
        title: "ख़ुद गढ़कर देखें — कुम्हार का चाक",
        description: "आगंतुकों के लिए एक कुम्हार का चाक। मिट्टी से एक बर्तन उठाइए, उसकी सतह को अंतिम रूप दीजिए, और उसे प्रवेश कक्ष में आगंतुकों की टाँड़ पर रख दीजिए।",
        alt: "एक नीचा कुम्हार का चाक, जिसके ऊपर एक बर्तन धीरे-धीरे घूम रहा है।"
      },
      bn: {
        title: "নিজে গড়ে দেখুন — কুমোরের চাক",
        description: "দর্শকদের জন্য একটি কুমোরের চাক। মাটি থেকে একটি পাত্র গড়ে তুলুন, তার তল শেষ করুন, আর প্রবেশকক্ষে দর্শকদের তাকে রেখে দিন।",
        alt: "একটি নিচু কুমোরের চাক, তার মাথায় একটি পাত্র ধীরে ধীরে ঘুরছে।"
      }
    }
  },
  // the Visitors' Shelf on the entrance hall's west wall (pots made at the wheel, after review)
  {
    id: "visitors-wall",
    title: "The Visitors’ Shelf",
    kind: "visitors-wall",
    position: [-KEY.annexHalf + 0.17, 0, (KEY.annexMouthZ + MUSEUM.annex.endZ) / 2 + 0.2],
    rotationDeg: 90,
    footprint: [3.8, 0.32],
    height: 2.6,
    props: { cols: 6, rows: 3, width: 3.6, bottom: 0.6, depth: 0.3 },
    interactive: true,
    description: "Pots shaped by visitors at the potter’s wheel in Gallery B, set out here after review by the pavilion team.",
    zone: "annex",
    i18n: {
      hi: {
        title: "आगंतुकों की टाँड़",
        description: "गैलरी B में कुम्हार के चाक पर आगंतुकों के गढ़े बर्तन, मंडप की टीम की समीक्षा के बाद यहाँ रखे जाते हैं।"
      },
      bn: {
        title: "দর্শকদের তাক",
        description: "গ্যালারি B-তে কুমোরের চাকে দর্শকদের গড়া পাত্র, প্যাভিলিয়ন দলের পর্যালোচনার পরে এখানে রাখা হয়।"
      }
    }
  }
];
var SHELF_R = MUSEUM.hallwayWall.r + MUSEUM.hallwayWall.thickness / 2 + 0.2;
var SCENE_OBJECTS = [
  // ── Forecourt ───────────────────────────────────────────────────────────────────
  ...[-1, 1].map((side, i) => ({
    id: `forecourt-planter-${i + 1}`,
    title: "Planter",
    kind: "planter",
    model: cc0("potted_plant_02"),
    position: [side * PLANTER_X, 0, PLANTER_Z],
    rotationDeg: i * 140,
    footprint: [0.8, 0.8],
    height: 1,
    zone: "entrance-court",
    credit: PH("Rico Cilliers", "potted_plant_02")
  })),
  // benches on the landscape plinth, looking out over it
  ...[38, 142].map((aDeg, i) => ({
    id: `plinth-bench-${i + 1}`,
    title: "Bench",
    kind: "garden-bench",
    position: at3(PLINTH_BENCH_R, aDeg),
    rotationDeg: facingOut2(aDeg),
    footprint: [1.8, 0.5],
    zone: "entrance-court",
    i18n: { hi: { title: "बेंच" }, bn: { title: "বেঞ্চ" } }
  })),
  // ── The podium row, A → B → C, and the Herd's front step: the workshop team's pieces ──
  ...TEAM_PIECES,
  // ── Oculus court: the plinth under the open sky ─────────────────────────────────
  {
    id: "oculus-plinth",
    title: "The Oculus",
    kind: "oculus-plinth",
    position: [COURT_CENTER.x, 0, COURT_CENTER.z],
    // its curb is a wall collider (layout.ts 'oculus-plinth'); no second footprint here
    height: MUSEUM.oculus.curbHeight,
    interactive: true,
    description: "The roof opens to the sky above a round plinth of concentric rings. Daylight falls through the opening onto the rings and moves across them through the day.",
    zone: "inner",
    alt: "A round, low plinth of concentric clay-coloured rings under a circular opening in the roof.",
    i18n: {
      hi: {
        title: "ओकुलस",
        description: "छत यहाँ आकाश की ओर खुलती है, और नीचे संकेंद्रित वलयों का एक गोल चबूतरा है। दिन की रोशनी इस झरोखे से वलयों पर पड़ती है और दिन भर उन पर सरकती रहती है।",
        alt: "छत के गोल झरोखे के नीचे मिट्टी के रंग के संकेंद्रित वलयों का एक नीचा, गोल चबूतरा।"
      },
      bn: {
        title: "অকুলাস",
        description: "এখানে ছাদ আকাশের দিকে খোলা, নিচে সমকেন্দ্রিক বলয়ের একটি গোল বেদি। দিনের আলো এই ফোকর দিয়ে বলয়গুলির ওপর পড়ে আর সারা দিন ধরে তাদের ওপর সরে সরে যায়।",
        alt: "ছাদের গোল ফোকরের নিচে মাটি-রঙা সমকেন্দ্রিক বলয়ের একটি নিচু, গোল বেদি।"
      }
    }
  },
  // ── The clay studio (GRAND §0.2: taken down for the time being; GRAND_FLAGS.clayStudio restores it) ──
  ...GRAND_FLAGS.clayStudio ? CLAY_STUDIO : [],
  // ── Gallery C: a bench facing the works on the curved wall ──────────────────────
  {
    id: "bench-c",
    title: "Bench",
    kind: "garden-bench",
    position: at3(MUSEUM.podium.ringR - 3, 185),
    rotationDeg: facingOut2(185),
    footprint: [1.8, 0.45],
    zone: "ring-c",
    i18n: { hi: { title: "बेंच" }, bn: { title: "বেঞ্চ" } }
  },
  // ── Hallway D: drying shelves against the hallway wall, opposite the making panels ──
  ...[
    { aDeg: 194, rows: 3, title: ["Drying Shelf — Unfired", "सुखाने की टाँड़ — कच्चे बर्तन", "শুকোনোর তাক — কাঁচা পাত্র"] },
    { aDeg: 168, rows: 3, title: ["Drying Shelf — Fired", "सुखाने की टाँड़ — पके बर्तन", "শুকোনোর তাক — পোড়া পাত্র"] }
  ].map((s2, i) => ({
    id: `hallway-shelf-${i + 1}`,
    title: s2.title[0],
    kind: "clay-shelf",
    position: at3(SHELF_R, s2.aDeg),
    rotationDeg: facingOut2(s2.aDeg),
    footprint: [1.6, 0.34],
    height: 1.9,
    props: { width: 1.6, rows: s2.rows, fired: i === 1 },
    interactive: true,
    description: i === 0 ? "Shaped pieces are set out to dry in the shade before they are fired, turned now and then so they dry evenly." : "After firing the same pieces are harder, have changed colour, and ring when tapped.",
    zone: "hallway-d",
    placeholder: true,
    i18n: {
      hi: {
        title: s2.title[1],
        description: i === 0 ? "आकार दिए गए बर्तन पकाने से पहले छाया में सूखने के लिए रखे जाते हैं, और बीच-बीच में पलटे जाते हैं ताकि वे एकसार सूखें।" : "पकने के बाद वही बर्तन ज़्यादा सख़्त हो जाते हैं, उनका रंग बदल जाता है, और ठोकने पर वे खनकते हैं।"
      },
      bn: {
        title: s2.title[2],
        description: i === 0 ? "আকার দেওয়া পাত্র পোড়ানোর আগে ছায়ায় শুকোতে রাখা হয়, মাঝে মাঝে ওলটানো হয় যাতে সমানভাবে শুকোয়।" : "পোড়ানোর পরে সেই একই পাত্র আরও শক্ত হয়, রং বদলায়, আর টোকা দিলে টুংটাং বাজে।"
      }
    }
  })),
  ...AMENITY_OBJECTS,
  // ── Spectacle: each package's own list (config/spectacleObjects/*) ──────────────
  ...ROOM_OBJECTS,
  ...COURT_OBJECTS,
  ...ATMOS_OBJECTS,
  ...CRAFT_OBJECTS,
  ...EXPERIENCE_OBJECTS,
  // ── The grand plan: each package's own list (config/grandObjects/*) ─────────────
  ...GRAND_CRAFTS_OBJECTS,
  ...GRAND_INSTALLATIONS_OBJECTS,
  ...GRAND_EXPERIENCE_OBJECTS
];

// src/museum/config/videos.ts
var VIDEOS = [];

// src/museum/content/artisans.ts
var placeholder = (id, n2) => ({
  id,
  name: `Maker profile ${n2}`,
  cluster: "",
  craft: "Clay",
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
var ARTISANS = [placeholder("clay-maker-placeholder-a", 1), placeholder("clay-maker-placeholder-b", 2), placeholder("clay-maker-placeholder-c", 3)];
var SEED_ARTISAN_LINKS = {
  artworks: {
    "clay-a-01": "clay-maker-placeholder-a",
    "clay-a-02": "clay-maker-placeholder-a",
    "clay-b-01": "clay-maker-placeholder-b",
    "clay-b-02": "clay-maker-placeholder-b"
  }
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
var LAYOUT_EPOCH = 2;
var BUNDLED_WINS = /* @__PURE__ */ new Set(["library-shelves-1", "library-shelves-2", "well-stair", "well-sphere", "water-rill", "theatre-house"]);
var BUNDLED_WINS_PREFIX = ["courtyard-", "garden-", "gate-formation-", "herd-plinth-", "black-ware-island", "earth-table"];
var bundledWins = (id) => BUNDLED_WINS.has(id) || BUNDLED_WINS_PREFIX.some((p) => id.startsWith(p));
var RETIRED_IDS = /* @__PURE__ */ new Set(["library-bookcase-1", "library-bookcase-2", "library-bookcase-3", "library-bookcase-4"]);
function hasLayoutEpoch(objects) {
  if (!Array.isArray(objects)) return false;
  const s2 = objects.find((o) => o && typeof o === "object" && o.kind === "spectacle");
  const e = s2?.props?.layoutEpoch;
  return typeof e === "number" ? e >= LAYOUT_EPOCH : typeof e === "string" && Number(e) >= LAYOUT_EPOCH;
}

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

// src/museum/models/propSchemas.ts
var n = (key, def, extra = {}) => ({ key, type: "number", default: def, ...extra });
var b = (key, def) => ({ key, type: "bool", default: def });
var t = (key, def, multiline = false) => ({ key, type: "text", default: def, multiline });
var c = (key, def) => ({ key, type: "color", default: def });
var s = (key, options, def) => ({ key, type: "select", options, default: def });
var VESSEL_FORMS = ["matka", "surahi", "kulhad", "diya", "kettle", "bowl", "handi", "tawa", "lidded", "jar", "vase", "ghatam"];
var SOURCED_FINISHES = ["asis", "terracotta", "red-slip", "black-burnished", "buff", "grey-clay", "stone", "plaster"];
var LIST = [
  // ── Experience (WP5) ─────────────────────────────────────────────────────────────
  {
    kind: "spectacle",
    label: "Spectacle settings",
    owner: "WP5",
    singleton: true,
    invisible: true,
    // layoutEpoch: the plan the bundled coordinates belong to (2 = GRAND); older server content is set aside
    props: [s("arrival", ["full", "short", "off"], "full"), b("turnReveal", true), n("music", 0.6, { min: 0, max: 1, step: 0.05 }), n("ambience", 0.8, { min: 0, max: 1, step: 0.05 }), n("layoutEpoch", 2)]
  },
  { kind: "perch-door", label: "Perch door (climb to a perch)", owner: "WP5", props: [s("perch", ["sky-rim", "duplex", "sphere-well"], "sky-rim"), t("label")] },
  { kind: "stamp-post", label: "Clay Passport stamp post", owner: "WP5", props: [t("stamp"), t("motif"), t("requires")] },
  {
    kind: "photo-spot",
    label: "Photo spot",
    owner: "WP5",
    props: [n("yawDeg"), n("pitchDeg"), n("fov"), t("time"), t("weather"), t("caption"), b("dof"), s("perch", ["", "duplex", "sky-rim", "sphere-well"], ""), n("perchT", 1, { min: 0, max: 1, step: 0.01 })]
  },
  // ── Light, sky and atmosphere (WP2) ──────────────────────────────────────────────
  {
    kind: "atmosphere",
    label: "Atmosphere (time, weather, festival)",
    owner: "WP2",
    singleton: true,
    invisible: true,
    props: [
      s("defaultTime", ["live", "morning", "noon", "golden", "night"], "live"),
      b("allowScrub", true),
      s("weather", ["clear", "menu", "auto"], "menu"),
      n("monsoonSec", 90),
      n("monsoonChance", 0.15, { min: 0, max: 1, step: 0.01 }),
      b("petrichorCaption", false),
      n("gradeStrength", 1, { min: 0, max: 1, step: 0.05 }),
      b("reveal", true),
      s("festival", ["auto", "on", "off"], "auto"),
      t("festivalFrom", "11-01"),
      t("festivalTo", "11-15")
    ]
  },
  {
    kind: "oculus-light",
    label: "Oculus light (sun shaft, motes)",
    owner: "WP2",
    singleton: true,
    invisible: true,
    props: [b("shaft", true), n("shaftStrength", 1, { min: 0, max: 2, step: 0.05 }), b("motes", true), s("gobo", ["mandala-16", "none"], "mandala-16")]
  },
  { kind: "cove-light", label: "Cove light", owner: "WP2", invisible: true, props: [t("walls"), n("colorK", 3e3), n("intensity", 1, { min: 0, max: 3, step: 0.05 })] },
  {
    kind: "diya-field",
    label: "Diya Night (festival of lamps)",
    owner: "WP2",
    singleton: true,
    props: [t("sets", "curb,pool,podiums,hallway,parikrama,annex,path,edge"), n("colorK", 1900), n("flicker", 0.6, { min: 0, max: 1, step: 0.05 }), s("ignite", ["spiral", "instant"], "spiral"), b("beacon", true), b("akashDeep", true)]
  },
  // ── Oculus court, mandalas, duplex band (WP3) ────────────────────────────────────
  { kind: "water-rill", label: "Water rill", owner: "WP3", props: [n("length", 8.4), n("width", 0.4)] },
  {
    kind: "strata-wall",
    label: "Earth section (strata wall)",
    owner: "WP3",
    props: [t("surfaces", "h-inner-1,h-inner-2,h-inner-3,h-inner-4"), t("layers", void 0, true), n("sweepSec", 40)]
  },
  {
    kind: "court-mandala",
    label: "Court mandala (crown, floor, sundial)",
    owner: "WP3",
    singleton: true,
    props: [s("pattern", ["chakra", "lotus", "alpana"], "chakra"), n("petals", 16), b("gold", true), n("spinSec", 600), b("floor", false), b("sundial", true)]
  },
  // r0 0 = a full pool (GRAND §7)
  { kind: "water-ring", label: "Water ring / pool", owner: "WP3", singleton: true, props: [n("r0", 1.8, { min: 0 }), n("r1", 5.55, { min: 0 }), n("level", 0.38), b("tapRipples", true), c("tint", "#1a1210")] },
  {
    kind: "ghost-potter",
    label: "Ghost potter on the great wheel",
    owner: "WP3",
    props: [s("form", ["matka", "kulhad", "surahi", "diya"], "matka"), n("loopSec", 45), b("rise", true), b("linkHelix", true), t("model", "")]
  },
  {
    kind: "kulhad-helix",
    label: "Kulhad helix",
    owner: "WP3",
    singleton: true,
    props: [n("count", 0), n("turns", 2.25), n("strands", 2), n("spin", 0.03), s("clay", ["terracotta", "red", "black"], "terracotta"), n("diyaEvery", 4), b("chime", true)]
  },
  { kind: "tool-mandala", label: "Mandala of clay tools", owner: "WP3", props: [n("size", 1.9), n("rings", 3), t("folds", "8,12,16"), n("spinSec", 600), t("tools", void 0, true)] },
  { kind: "duplex-frieze", label: "Procession frieze (duplex band)", owner: "WP3", singleton: true, invisible: true, props: [t("scenes", void 0, true), n("seed", 1), b("cove", true)] },
  // ── Hands-on craft and sound (WP4) ───────────────────────────────────────────────
  { kind: "pit-firing", label: "Pit firing", owner: "WP4", props: [n("pots", 7), b("smoke", true), b("sparks", true)] },
  { kind: "clay-bed", label: "Clay bed (press your hand)", owner: "WP4", props: [n("width", 1.1), n("depth", 0.7), n("height", 0.86), n("healSec", 120), s("clay", ["grey", "red", "black"], "grey")] },
  { kind: "kiln-window", label: "Kiln window (firing timeline)", owner: "WP4", props: [s("form", ["matka", "kulhad", "bowl"], "matka"), s("branch", ["none", "smoked"], "smoked"), n("autoSec", 30)] },
  { kind: "ghatam-set", label: "Ghatam ensemble", owner: "WP4", props: [n("count", 5), t("pitches", "1,1.12,1.26,1.5,1.68"), b("keys", true)] },
  {
    kind: "horse-procession",
    label: "Horse procession",
    owner: "WP4",
    singleton: true,
    props: [n("fromDeg", -128), n("toDeg", 26), n("count", 21), n("scaleFrom", 0.45), n("scaleTo", 1.2), n("glowRadius", 2.2), b("bells", true)]
  },
  // ── Satellite rooms and the Parikrama (WP1) ──────────────────────────────────────
  { kind: "living-alpana", label: "Living alpana (Parikrama floor)", owner: "WP1", singleton: true, props: [s("pattern", ["kolam-a", "kolam-b"], "kolam-a"), c("color", "#efe6d6"), n("width", 1.4)] },
  { kind: "clay-chimes", label: "Clay chimes", owner: "WP1", props: [n("count", 5)] },
  { kind: "compass-mandala", label: "Compass mandala (dik-mandala)", owner: "WP1", props: [n("r", 1.3), c("ink", "#7a2a22")] },
  { kind: "vessel-constellation", label: "Vessel constellation (Atlas)", owner: "WP1", singleton: true, props: [n("arcR", 31.6), n("fromDeg", -124.5), n("toDeg", -97.5), n("ceiling", 6), n("period", 28), c("ember", "#ff7a32")] },
  { kind: "programme-board", label: "Programme board", owner: "WP1", props: [t("films", void 0, true), t("title")] },
  {
    kind: "theatre-house",
    label: "Theatre house (lights, firing, Kiln Film)",
    owner: "WP1",
    singleton: true,
    props: [n("dimTo", 0.38, { min: 0, max: 1, step: 0.01 }), n("fadeSec", 2), n("firingSec", 20), b("kilnFilm", true), n("chapterSec", 24)]
  },
  { kind: "soil-archive", label: "Soil archive", owner: "WP1", props: [n("cols", 12), n("rows", 5), t("palette", void 0, true)] },
  { kind: "archive-cabinet", label: "Archive cabinet", owner: "WP1", props: [n("cols", 4), n("rows", 3), { key: "drawers", type: "text", multiline: true, help: "One drawer per line: id|title|objectId" }] },
  { kind: "listening-post", label: "Listening post", owner: "WP1", props: [{ key: "clip", type: "media", accept: "audio" }, t("speaker"), n("durationSec")] },
  { kind: "lantern-canopy", label: "Lantern canopy", owner: "WP1", props: [n("count", 30), n("rows", 3), n("y", 3.4), c("color")] },
  // ── Existing kinds that gain props in this phase ─────────────────────────────────
  { kind: "map-wall", label: "Map of India wall", owner: "existing", props: [n("width"), n("height"), n("bottom"), t("title"), t("kicker"), t("pins", void 0, true), s("finish", ["linen", "clay"], "clay")] },
  { kind: "credits-panel", label: "Credits / partners panel", owner: "existing", props: [s("layout", ["credits", "partners"], "partners")] },
  { kind: "theatre-seating", label: "Theatre seating", owner: "existing", props: [n("seats"), n("arcR")] },
  { kind: "bookcase", label: "Bookcase", owner: "existing", props: [n("width"), n("shelves"), n("curveR")] },
  { kind: "reading-table", label: "Reading table", owner: "existing", props: [b("round", false), n("r", 0.7)] },
  { kind: "shop-shelf", label: "Shop shelf", owner: "existing", props: [s("dressing", ["cloth", "clay"], "clay"), n("curveR"), n("tiers")] },
  { kind: "shop-table", label: "Shop table", owner: "existing", props: [s("dressing", ["cloth", "clay"], "clay"), n("curveR"), n("tiers")] },
  // ── The clay pieces, with the grand plan's additive props (GRAND §4.3, §7; P2) ───
  {
    kind: "clay-vessel",
    label: "Clay vessel",
    owner: "P2",
    props: [
      s("form", VESSEL_FORMS, "matka"),
      s("clay", ["terracotta", "red", "black", "buff", "pink", "geru", "quartz", "grey"], "terracotta"),
      n("burnish", 0.3, { min: 0, max: 1, step: 0.05 }),
      s("decor", ["none", "slip-flowers", "silver-incision", "geru-dots", "blue-floral", "trailed-slip", "ash-glaze"], "none")
    ]
  },
  { kind: "terracotta-horse", label: "Terracotta horse", owner: "P2", props: [n("scale", 1, { min: 0.2, max: 3, step: 0.05 }), s("style", ["bankura", "gorakhpur", "sonepur"], "bankura")] },
  { kind: "votive-plaque", label: "Votive plaque", owner: "P2", props: [s("motif", ["rider", "deity", "serpent", "procession", "canopy"], "rider"), n("size", 0.4, { min: 0.2, max: 1.1, step: 0.05 })] },
  // ── The grand plan's new kinds (GRAND §7) ─────────────────────────────────────────
  { kind: "sourced-model", label: "Sourced 3D model", owner: "P2", props: [t("slug", ""), s("finish", SOURCED_FINISHES, "asis"), b("lod", true)] },
  { kind: "ayyanar-horse", label: "Ayyanar guardian horse", owner: "P2", props: [n("height", 4.2, { min: 1, max: 6, step: 0.1 }), s("paint", ["weathered", "white", "red"], "weathered"), n("seed", 1)] },
  { kind: "relief-register", label: "Relief register (Bishnupur)", owner: "P2", props: [n("panels", 6, { min: 1, max: 24 }), s("scene", ["epic", "procession", "boats", "daily"], "epic"), n("weather", 0.5, { min: 0, max: 1, step: 0.05 })] },
  { kind: "lippan-wall", label: "Lippan relief (mud and mirror)", owner: "P2", props: [s("pattern", ["lattice", "peacock", "flower"], "lattice"), n("mirrors", 0.5, { min: 0, max: 1, step: 0.05 }), t("surfaces", "f-outer-1,f-outer-2,f-outer-3,f-outer-4,f-outer-5")] },
  { kind: "coil-pot", label: "Coil pot (cut-away)", owner: "P2", props: [n("coils", 18, { min: 4, max: 60 }), b("cutaway", true)] },
  { kind: "kumartuli-figure", label: "Kumartuli figure in progress", owner: "P2", props: [s("stage", ["frame", "straw", "first-coat", "fine-coat"], "first-coat"), n("height", 2.6, { min: 0.5, max: 4, step: 0.1 })] },
  { kind: "majuli-mask", label: "Majuli mask", owner: "P2", props: [s("form", ["face", "bird", "lion"], "face"), b("paint", true)] },
  {
    kind: "eroded-formation",
    label: "Eroded clay formation",
    owner: "P3",
    props: [n("height", 6, { min: 0.5, max: 9 }), n("width", 2.4, { min: 0.3 }), n("depth", 1.4, { min: 0.3 }), n("seed", 1), n("strata", 7, { min: 1, max: 20 }), t("source", ""), s("palette", ["mixed", "terracotta", "rose", "ochre"], "mixed"), b("uniform", false), n("keepFront", 0, { min: 0 })]
  },
  { kind: "round-table", label: "Fluted round table", owner: "P3", props: [n("r", 1.2, { min: 0.3 }), n("height", 0.9, { min: 0.3 }), n("flutes", 48, { min: 0, max: 128 }), s("finish", ["timber", "clay", "pale"], "timber")] },
  { kind: "lotus", label: "Clay lotus", owner: "P3", singleton: true, props: [n("r", 1.6, { min: 0.3 }), n("petals", 16, { min: 5, max: 40 }), n("layers", 2, { min: 1, max: 4 }), c("color", "#b3261e"), s("bloom", ["sun", "open", "closed"], "sun")] },
  { kind: "spiral-stair", label: "Spiral stair", owner: "P3", props: [n("r0", 4.6, { min: 0.5 }), n("r1", 6.1, { min: 1 }), n("turns", 1.25, { min: 0.25, max: 4, step: 0.05 }), n("rise", 5.4, { min: 0.5 }), s("finish", ["red", "rose", "terracotta"], "red")] },
  { kind: "clay-sphere", label: "Clay sphere", owner: "P3", props: [n("r", 1.6, { min: 0.2 }), n("spinSec", 240, { min: 0 }), s("finish", ["red", "rose", "terracotta", "grey"], "red")] },
  { kind: "wine-plinth", label: "Wine plinth (stepped)", owner: "P3", props: [n("steps", 3, { min: 1, max: 6 }), n("width", 2.4, { min: 0.3 }), n("depth", 0.9, { min: 0.3 }), n("height", 1.1, { min: 0.2 }), b("vitrine", false)] },
  {
    kind: "curved-shelf",
    label: "Curved shelf",
    owner: "P3",
    props: [
      n("curveR", 4.2, { min: 0.5 }),
      n("spanDeg", 40, { min: 5, max: 360 }),
      n("tiers", 4, { min: 1, max: 8 }),
      n("tierGap", 0.42, { min: 0.15, step: 0.01 }),
      n("depth", 0.32, { min: 0.1, step: 0.01 }),
      s("finish", ["lacquer-red", "timber", "clay"], "lacquer-red"),
      { key: "items", type: "text", multiline: true, help: "One per line: slug-or-form|count" },
      b("lit", true)
    ]
  },
  { kind: "round-plinth", label: "Round plinth (tiered)", owner: "P3", props: [n("tiers", 2, { min: 1, max: 5 }), n("r", 1.4, { min: 0.2 }), n("h", 0.6, { min: 0.05 }), c("color", "#7d1a17")] },
  { kind: "courtyard-garden", label: "Courtyard garden", owner: "P3", props: [t("trees", ""), n("shrubs", 8, { min: 0, max: 60 }), b("gravel", true), b("basin", false), n("seed", 1)] },
  // ── The workshop team's pieces (config/objects.ts TEAM_PIECES) ─────────────────────
  // the model is the piece's own GLB (its `model`); 'slot' stands a flat piece upright in a low brass base
  { kind: "team-piece", label: "Workshop piece (its 3D model)", owner: "existing", props: [s("stand", ["none", "slot"], "none")] }
];
var KIND_SCHEMAS = Object.fromEntries(LIST.map((k) => [k.kind, k]));
var COMMON_PROPS = [
  { key: "tags", type: "text", multiline: true, help: "One per line: form|village|technique|price|makerShare|link" },
  s("section", ["coil", "slab", "thrown", "moulded", "none"], "none")
];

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
  const r = surfaceRange(id);
  return r?.reserved ? `Kept for ${r.reserved}` : void 0;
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
var at4 = { path: "placement.at", label: "Position on the wall (m)", type: "at", group: "Placement", step: 0.05, required: true };
var centerHeight = { path: "placement.centerHeight", label: "Centre height (m)", type: "number", group: "Placement", step: 0.05, hint: "Empty: 1.6 m." };
var placeholder2 = { path: "placeholder", label: "Needs content from the workshop", type: "checkbox", group: "Flags" };
var title = { path: "title", label: "Title", type: "text", group: "Details", required: true };
var description = { path: "description", label: "Description", type: "textarea", group: "Details" };
var text = (path, label, group = "Details") => ({ path, label, type: "text", group });
var num2 = (path, label, group = "Display", step = 0.05, hint) => ({ path, label, type: "number", group, step, hint });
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
    at4,
    centerHeight,
    { path: "frame", label: "Frame style", type: "frame", group: "Display", options: FRAME_STYLE_IDS },
    num2("maxWidth", "Max width (m)"),
    num2("maxHeight", "Max height (m)"),
    num2("physicalWidth", "Physical width (m)", "Display", 0.01, "Optional: hangs the work at true size."),
    { path: "exhibitId", label: "Related exhibit", type: "ref", ref: "exhibits", group: "Display" },
    { path: "hero", label: "Hero work", type: "checkbox", group: "Flags" },
    placeholder2,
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
    num2("modelScale", "Model scale", "Media", 0.01),
    surface,
    at4,
    { path: "inkColor", label: "Stand-in colour", type: "color", group: "Display", hint: STAND_IN_HINT },
    { path: "placeholderMotif", label: "Stand-in motif", type: "select", group: "Display", options: ["rosette", "teardrop", "star-lattice", "leaf-trail", "diamond"], hint: STAND_IN_HINT },
    placeholder2
  ],
  infographics: [
    text("kicker", "Kicker"),
    title,
    { path: "body", label: "Body", type: "textarea", group: "Details" },
    { path: "steps", label: "Process steps (one per line)", type: "lines", group: "Details" },
    { path: "icon", label: "Icon", type: "select", group: "Display", options: ["map", "dye", "block", "process"] },
    surface,
    at4,
    centerHeight,
    num2("width", "Panel width (m)"),
    num2("height", "Panel height (m)"),
    placeholder2
  ],
  videos: [
    title,
    description,
    { path: "src", label: "Video file", type: "media", accept: "video", group: "Media", required: true },
    { path: "poster", label: "Poster image", type: "media", accept: "image", group: "Media" },
    surface,
    at4,
    { ...centerHeight, required: true, hint: void 0 },
    num2("width", "Screen width (m)"),
    { path: "screen", label: "Screen type", type: "select", group: "Display", options: ["flat", "led-wall", "curved"] },
    { path: "playback", label: "Playback", type: "select", group: "Display", options: ["proximity", "always", "click"] },
    { path: "loop", label: "Loop", type: "checkbox", group: "Flags" },
    placeholder2
  ],
  objects: [
    title,
    description,
    { path: "kind", label: "Built-in model (when there is no 3D model file)", type: "select", group: "Details", options: KIND_IDS, optionLabels: KIND_LABELS, required: true },
    { path: "model", label: "3D model (GLB/GLTF)", type: "media", accept: "model", group: "Media" },
    num2("modelScale", "Model scale", "Media", 0.01),
    { path: "position", label: "Position [x, y, z] (m)", type: "vec3", group: "Placement" },
    num2("rotationDeg", "Rotation (°)", "Placement", 1),
    { path: "zone", label: "Zone", type: "select", group: "Placement", options: ZONE_IDS, optionLabels: Object.fromEntries(ZONE_NAMES) },
    { path: "interactive", label: "Clickable (info panel)", type: "checkbox", group: "Flags" },
    { path: "inspectable", label: "Inspectable in 3D viewer", type: "checkbox", group: "Flags" },
    { path: "props", label: "Model settings", type: "props", group: "Display", hint: "Settings of the built-in model. Empty fields use the model’s default." },
    placeholder2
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
    const at5 = getPath(item2, "placement.at");
    const r = surfaceRange(surface2);
    if (!r) out.push({ code: "placement", label: isBlank(surface2) ? "No wall chosen" : `Unknown wall “${String(surface2)}”`, field: "placement.surface", who: "curator" });
    else if (typeof at5 !== "number" || !Number.isFinite(at5)) out.push({ code: "placement", label: "No position on the wall", field: "placement.at", who: "curator" });
    else if (at5 < r.min - 1e-6 || at5 > r.max + 1e-6) out.push({ code: "placement", label: `Outside its wall (${r.min.toFixed(2)} to ${r.max.toFixed(2)} m)`, field: "placement.at", who: "curator" });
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
      const r = surfaceRange(getPath(draft, "placement.surface"));
      if (r && (v < r.min - 1e-6 || v > r.max + 1e-6)) errs[f.path] = `Outside this wall: ${r.min.toFixed(2)} to ${r.max.toFixed(2)} m.`;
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
      const w = surfaceWarning(getPath(draft, f.path));
      if (w) out[f.path] = w;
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
var num3 = (v) => typeof v === "number" && Number.isFinite(v);
var rec2 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function validateStops(stops) {
  const errs = {};
  if (stops.length > TOUR_MAX_STOPS) errs.stops = `A tour has at most ${TOUR_MAX_STOPS} stops.`;
  const seen = /* @__PURE__ */ new Set();
  stops.forEach((s2, i) => {
    const at5 = `stops[${i}]`;
    if (typeof s2.id !== "string" || !ID_RE.test(s2.id)) errs[`${at5}.id`] = "Use letters, digits, “-”, “_” or “.”, starting with a letter or digit.";
    else if (seen.has(s2.id)) errs[`${at5}.id`] = `An earlier stop already uses “${s2.id}”.`;
    if (typeof s2.id === "string") seen.add(s2.id);
    for (const [k, max, word] of [
      ["place", 120, "A place"],
      ["title", 200, "A title"],
      ["text", 4e3, "A caption"]
    ]) {
      const v2 = s2[k];
      if (typeof v2 !== "string" || k !== "text" && !v2.trim()) errs[`${at5}.${k}`] = `${word} is required.`;
      else if (v2.length > max) errs[`${at5}.${k}`] = `At most ${max} characters (now ${v2.length}).`;
    }
    const v = rec2(s2.view) ? s2.view : {};
    for (const k of ["x", "z", "yawDeg"]) if (!num3(v[k])) errs[`${at5}.view.${k}`] = "Enter a number.";
    if (num3(v.x) && Math.abs(v.x) > 200 || num3(v.z) && Math.abs(v.z) > 200) errs[`${at5}.view`] = "The standing point is outside the building.";
    if (v.pitchDeg !== void 0 && (!num3(v.pitchDeg) || Math.abs(v.pitchDeg) > 90)) errs[`${at5}.view.pitchDeg`] = "Between −90 and 90.";
    if (s2.dwellSec !== void 0 && (!num3(s2.dwellSec) || s2.dwellSec < 1 || s2.dwellSec > 600)) errs[`${at5}.dwellSec`] = "Between 1 and 600 seconds.";
    if (s2.item !== void 0 && s2.item !== null) {
      const it = rec2(s2.item) ? s2.item : {};
      if (!ITEM_KINDS.includes(it.kind)) errs[`${at5}.item.kind`] = "Choose what kind of item.";
      if (typeof it.id !== "string" || !ID_RE.test(it.id)) errs[`${at5}.item.id`] = "Choose an item.";
    }
  });
  return errs;
}

// .sutradhar/server.mjs
// @__NO_SIDE_EFFECTS__
function route(handler) {
  return handler;
}
var API_VERSION = 0;
var DEFAULT_DELETED_KEY = "";
var nowIso = () => "";
var siteId = () => "clay";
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
var upsertArtisan = (db, id, row2) => {
  db.saved = { id, ...row2 };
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
function decodeParam(v) {
  try {
    return decodeURIComponent(v);
  } catch {
    return fail(400, "Invalid path");
  }
}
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
  const r = findArtisan(c2.db, decodeParam(c2.params.id));
  return r ? toArtisan(r) : fail(404, "Maker not found");
});
var adminListArtisans = route((c2) => {
  c2.requireCurator();
  return nothing(c2.db);
});
var adminPutArtisan = route((c2) => {
  const user = c2.requireCurator();
  const id = decodeParam(c2.params.id);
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
  const r = findArtisan(c2.db, id);
  return toArtisan(r);
});
var adminDeleteArtisan = route((c2) => {
  const user = c2.requireCurator();
  const id = decodeParam(c2.params.id);
  const row2 = findArtisan(c2.db, id);
  if (!row2) return fail(404, "Maker not found");
  c2.db.tx((q) => {
    const k = q.run("DELETE FROM artisans WHERE id = $1 AND site = $2", [id, siteId()]);
    if (!k) return;
    nothing(q, user, { action: "artisan.delete", targetKind: "artisan", targetId: id, summary: `Deleted maker profile “${row2.name}”` });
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
  return rows.flatMap((r) => {
    const item2 = parseJson(r.json);
    if (item2.artisanId !== id) return [];
    const itemId = String(item2.id ?? "");
    return [{ exhibitionId: r.exhibition_id, collection: r.collection, id: itemId, title: typeof item2.title === "string" && item2.title ? item2.title : itemId }];
  });
}
var adminArtisanUsage = route((c2) => {
  c2.requireCurator();
  const id = decodeParam(c2.params.id);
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
  const ex = findExhibition(c2.db, c2.url.searchParams.get("exhibition"));
  return ex ?? fail(404, "Exhibition not found");
}
var health = route(({ db }) => ({ ok: true, version: API_VERSION, contentVersion: nothing(db), db: db.dialect }));
var publicContent = route((c2) => {
  const slug = c2.url.searchParams.get("exhibition");
  if (!slug) return seenThrough(c2.db, c2.url, nothing(c2.db));
  const ex = findExhibition(c2.db, slug);
  if (!ex) return fail(404, "Exhibition not found");
  if (ex.status !== "published") {
    const u = c2.user();
    if (!u || !hasRole(u.role, "curator")) return fail(404, "Exhibition not found");
  }
  return seenThrough(c2.db, c2.url, nothing(c2.db, ex.id));
});
var textAudit = (actor, ex, action, summary) => (q) => nothing(q, actor, { action, targetKind: "exhibition", targetId: ex.id, exhibitionId: ex.id, summary });
var putExhibition = route((c2) => {
  const user = c2.requireCurator();
  const ex = adminExhibition(c2);
  const b2 = c2.json();
  if (!isRecord(b2)) return fail(400, "Body must be an object");
  const text2 = {};
  for (const k of EXHIBITION_KEYS) {
    if (typeof b2[k] !== "string") return fail(400, `"${k}" must be a string`);
    text2[k] = b2[k];
  }
  const i18n = cleanI18n(b2.i18n, EXHIBITION_KEYS);
  if (i18n) text2.i18n = i18n;
  putMetaJson(c2.db, "exhibition", text2, ex.id, textAudit(user, ex, "content.exhibitionText", `Edited the gallery introduction of “${ex.title}”`));
  return text2;
});
var putWelcome = route((c2) => {
  const user = c2.requireCurator();
  const ex = adminExhibition(c2);
  const b2 = c2.json();
  if (!isRecord(b2) || typeof b2.title !== "string" || typeof b2.body !== "string") return fail(400, "Body must be { title: string, body: string }");
  const i18n = cleanI18n(b2.i18n, ["title", "body"]);
  const welcome = { title: b2.title, body: b2.body, ...i18n ? { i18n } : {} };
  putMetaJson(c2.db, "welcome", welcome, ex.id, textAudit(user, ex, "content.welcome", `Edited the welcome text of “${ex.title}”`));
  return welcome;
});
var num4 = (v) => typeof v === "number" && Number.isFinite(v);
var bad = (field, message) => {
  throw new HttpError(400, message, { field });
};
var TOUR_MAX_STOPS2 = 80;
var TOUR_CHAPTERS = ["earth", "water", "hand", "air", "fire", "return"];
var TOUR_PERCHES = ["duplex", "sky-rim", "sphere-well"];
var isWord = (v) => typeof v === "string" && v.length > 0 && v.length <= 60;
function cleanCue(v) {
  if (!isRecord(v)) return null;
  const out = {};
  for (const k of ["music", "light", "time", "until"]) if (v[k] !== void 0) {
    if (!isWord(v[k])) return null;
    out[k] = v[k];
  }
  if (v.fx !== void 0) {
    if (!Array.isArray(v.fx) || v.fx.length > 20 || !v.fx.every(isWord)) return null;
    out.fx = v.fx;
  }
  return out;
}
function validateTour(input) {
  if (!Array.isArray(input)) return bad("stops", "A tour is a list of stops.");
  if (input.length > TOUR_MAX_STOPS2) return bad("stops", `A tour has at most ${TOUR_MAX_STOPS2} stops.`);
  const ids = /* @__PURE__ */ new Set();
  return input.map((s2, i) => {
    const at5 = `stops[${i}]`;
    const n2 = i + 1;
    if (!isRecord(s2)) return bad(at5, `Stop ${n2} couldn’t be read as a stop.`);
    if (typeof s2.id !== "string" || !ID_RE2.test(s2.id)) return bad(`${at5}.id`, `Stop ${n2} needs an “id” of letters, digits, “-” or “_”.`);
    if (ids.has(s2.id)) return bad(`${at5}.id`, `Stop ${n2} has the same id as an earlier stop (“${s2.id}”).`);
    ids.add(s2.id);
    const out = { id: s2.id };
    for (const [k, max] of [["place", 120], ["title", 200], ["text", 4e3]]) {
      if (typeof s2[k] !== "string") return bad(`${at5}.${k}`, `Stop ${n2} needs a “${k}”.`);
      if (s2[k].length > max) return bad(`${at5}.${k}`, `Stop ${n2}: “${k}” is too long (at most ${max} characters).`);
      out[k] = s2[k];
    }
    const v = s2.view;
    if (!isRecord(v)) return bad(`${at5}.view`, `Stop ${n2} needs a “view” with x, z and yawDeg.`);
    for (const k of ["x", "z", "yawDeg"]) {
      if (!num4(v[k])) return bad(`${at5}.view.${k}`, `Stop ${n2}: “view.${k}” must be a number.`);
    }
    if (Math.abs(v.x) > 200 || Math.abs(v.z) > 200) return bad(`${at5}.view`, `Stop ${n2}: the standing point is outside the building.`);
    if (v.pitchDeg !== void 0 && (!num4(v.pitchDeg) || Math.abs(v.pitchDeg) > 90)) return bad(`${at5}.view.pitchDeg`, `Stop ${n2}: “view.pitchDeg” must be a number between -90 and 90.`);
    out.view = { x: v.x, z: v.z, yawDeg: v.yawDeg, ...v.pitchDeg !== void 0 ? { pitchDeg: v.pitchDeg } : {} };
    if (s2.dwellSec !== void 0) {
      if (!num4(s2.dwellSec) || s2.dwellSec < 1 || s2.dwellSec > 600) return bad(`${at5}.dwellSec`, `Stop ${n2}: “dwellSec” must be between 1 and 600 seconds.`);
      out.dwellSec = s2.dwellSec;
    }
    if (s2.item !== void 0 && s2.item !== null) {
      if (!isRecord(s2.item)) return bad(`${at5}.item`, `Stop ${n2}: “item” needs a kind and an id.`);
      if (!isItemKind(s2.item.kind)) return bad(`${at5}.item.kind`, `Stop ${n2}: “item.kind” must be one of ${ITEM_KINDS2.join(", ")}.`);
      if (typeof s2.item.id !== "string" || !ID_RE2.test(s2.item.id)) return bad(`${at5}.item.id`, `Stop ${n2}: “item.id” must be an item id.`);
      out.item = { kind: s2.item.kind, id: s2.item.id };
    }
    const i18n = cleanI18n(s2.i18n, ["place", "title", "text"]);
    if (i18n) out.i18n = i18n;
    if (s2.narrationAudio !== void 0) {
      if (!isRecord(s2.narrationAudio)) return bad(`${at5}.narrationAudio`, `Stop ${n2}: “narrationAudio” maps a language to an audio address.`);
      const audio = {};
      for (const [lang, url] of Object.entries(s2.narrationAudio)) {
        if (!isLanguage(lang)) return bad(`${at5}.narrationAudio.${lang}`, `Stop ${n2}: “${lang}” is not one of the museum’s languages.`);
        if (typeof url !== "string" || url.length > 1e3 || !/^(https?:\/\/|\/)\S*$/i.test(url)) {
          return bad(`${at5}.narrationAudio.${lang}`, `Stop ${n2}: the ${lang} narration must be an http(s) address or a /path.`);
        }
        audio[lang] = url;
      }
      if (Object.keys(audio).length) out.narrationAudio = audio;
    }
    if (s2.chapter !== void 0) out.chapter = TOUR_CHAPTERS.includes(s2.chapter) ? s2.chapter : bad(`${at5}.chapter`, `Stop ${n2}: “chapter” must be one of ${TOUR_CHAPTERS.join(", ")}.`);
    if (s2.cue !== void 0) out.cue = cleanCue(s2.cue) ?? bad(`${at5}.cue`, `Stop ${n2}: “cue” holds short words for music, light, time and until, and a list of them for fx.`);
    if (s2.perch !== void 0) {
      const p = s2.perch;
      if (!isRecord(p) || !TOUR_PERCHES.includes(p.id) || !num4(p.t) || p.t < 0 || p.t > 1) return bad(`${at5}.perch`, `Stop ${n2}: “perch” needs an id (${TOUR_PERCHES.join(", ")}) and a place on it from 0 to 1.`);
      out.perch = { id: p.id, t: p.t };
    }
    return out;
  });
}
var putTour = route((c2) => {
  const user = c2.requireCurator();
  const ex = adminExhibition(c2);
  const b2 = c2.json({ maxBytes: 256 * 1024 });
  if (!isRecord(b2) || !("stops" in b2)) return fail(400, "Body must be { stops: TourStop[] | null }");
  if (b2.stops === null || Array.isArray(b2.stops) && b2.stops.length === 0) {
    putMetaJson(c2.db, "tour", null, ex.id, textAudit(user, ex, "content.tour", `Went back to the bundled tour in “${ex.title}”`));
    return { stops: null };
  }
  const stops = validateTour(b2.stops);
  putMetaJson(c2.db, "tour", stops, ex.id, textAudit(user, ex, "content.tour", `Saved the tour of “${ex.title}” (${stops.length} stops)`));
  return { stops };
});
var resetContent = route((c2) => {
  const user = c2.requireAdmin();
  const ex = adminExhibition(c2);
  nothing(c2.db, nothing(), false, ex.id, user);
  nothing(c2.db, user, {
    action: "content.reset",
    targetKind: "exhibition",
    targetId: ex.id,
    exhibitionId: ex.id,
    summary: `Reset “${ex.title}” to the bundled content (replaced items are in the trash)`
  });
  return { ok: true };
});
var listCollection = route((c2) => {
  c2.requireCurator();
  const { collection } = c2.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const ex = adminExhibition(c2);
  return nothing(c2.db, collection, ex.id);
});
var expectedOf = (c2) => c2.req.headers.get("x-expected-updated-at")?.trim() || void 0;
var STAMP_KEYS = ["updatedAt", "updatedBy"];
var putContentItem = route((c2) => {
  const user = c2.requireCurator();
  const { collection } = c2.params;
  const id = decodeURIComponent(c2.params.id);
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  if (!ID_RE2.test(id)) return fail(400, 'Invalid id (letters, digits, "_", "-", "." — max 100)');
  const ex = adminExhibition(c2);
  const b2 = c2.json({ maxBytes: 512 * 1024 });
  if (!isRecord(b2)) return fail(400, "Body must be a JSON object");
  if (b2.id !== void 0 && b2.id !== id) return fail(400, "Body id does not match URL id");
  if (typeof b2.title !== "string" || !b2.title.trim()) return fail(400, '"title" is required');
  const item2 = { ...b2, id };
  for (const k of STAMP_KEYS) delete item2[k];
  const r = putItem(c2.db, collection, item2, ex.id, {
    actor: user,
    expectedUpdatedAt: expectedOf(c2),
    onWrite: (q, w) => nothing(q, user, {
      action: w.op === "create" ? "content.create" : "content.update",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex.id,
      summary: `${w.op === "create" ? "Added" : "Saved"} ${SINGULAR[collection]} “${titleOf(item2, id)}”`
    })
  });
  return { ...item2, updatedAt: r.updatedAt, updatedBy: r.updatedBy };
});
var deleteContentItem = route((c2) => {
  const user = c2.requireCurator();
  const { collection } = c2.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const id = decodeURIComponent(c2.params.id);
  const ex = adminExhibition(c2);
  const r = nothing(c2.db, collection, id, ex.id, {
    actor: user,
    expectedUpdatedAt: expectedOf(c2),
    onWrite: (q, w) => nothing(q, user, {
      action: "content.delete",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex.id,
      summary: `Deleted ${SINGULAR[collection]} “${titleOf(w.previous, id)}”`
    })
  });
  if (!r) return fail(404, "Item not found");
  return { ok: true };
});
var contentStamps = route((c2) => {
  c2.requireCurator();
  const ex = adminExhibition(c2);
  return { stamps: nothing(c2.db, ex.id) };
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
  const ex = adminExhibition(c2);
  return { revisions: nothing(c2.db, ex.id, collection, id) };
});
var contentRestore = route((c2) => {
  const user = c2.requireCurator();
  const { collection, id } = itemParams(c2);
  const ex = adminExhibition(c2);
  const b2 = c2.json();
  if (!isRecord(b2) || typeof b2.rev !== "number" || !Number.isInteger(b2.rev) || b2.rev < 1) return fail(400, "Body must be { rev: number }");
  const rev = b2.rev;
  const { item: item2, result } = nothing(c2.db, ex.id, collection, id, rev, {
    actor: user,
    expectedUpdatedAt: expectedOf(c2),
    onWrite: (q, w) => nothing(q, user, {
      action: "content.restore",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex.id,
      summary: `${w.previous ? "Restored an earlier version of" : "Brought back"} ${SINGULAR[collection]} “${titleOf(w.item, id)}”`,
      detail: { rev }
    })
  });
  return { item: item2, updatedAt: result.updatedAt };
});
var contentTrash = route((c2) => {
  c2.requireCurator();
  const ex = adminExhibition(c2);
  return { items: nothing(c2.db, ex.id) };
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
  return new Map(rows.map((r) => [r.exhibition_id, Number(r.n)]));
}
function mustFind(db, idOrSlug) {
  const row2 = findExhibition(db, decodeURIComponent(idOrSlug));
  return row2 ?? fail(404, "Exhibition not found");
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
var exAudit = (q, actor, action, row2, summary, detail) => nothing(q, actor, { action, targetKind: "exhibition", targetId: row2.id, exhibitionId: row2.id, summary, detail });
var publicExhibitions = route(({ db }) => {
  const rows = db.query("SELECT * FROM exhibitions WHERE site = $1 AND status = 'published' ORDER BY is_default DESC, sort, created_at", [siteId()]);
  return rows.map((r) => {
    const e = withPath(toExhibition(r));
    return { id: e.id, slug: e.slug, title: e.title, subtitle: e.subtitle, isDefault: e.isDefault, theme: e.theme, path: e.path };
  });
});
var adminListExhibitions = route((c2) => {
  c2.requireCurator();
  const [rows, n2] = Promise.all([c2.db.query("SELECT * FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, created_at", [siteId()]), counts(c2.db)]);
  return rows.map((r) => ({ ...withPath(toExhibition(r)), items: n2.get(r.id) ?? 0, hasTour: r.tour != null }));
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
  const row2 = mustFind(c2.db, c2.params.id);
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
    if (slug !== row2.slug) slugFree(c2.db, slug, row2.id);
    add("slug", slug);
  }
  if (b2.theme !== void 0) add("theme", JSON.stringify(readTheme(b2.theme)));
  if (b2.status !== void 0) {
    if (b2.status !== "draft" && b2.status !== "published") return fail(400, '"status" must be "draft" or "published"');
    if (b2.status === "draft" && Number(row2.is_default) === 1) return fail(409, "The default exhibition cannot be unpublished — make another exhibition the default first");
    add("status", b2.status);
  }
  if (b2.sort !== void 0) {
    if (typeof b2.sort !== "number" || !Number.isFinite(b2.sort)) return fail(400, '"sort" must be a number');
    add("sort", Math.round(b2.sort));
  }
  if (!sets.length) return withPath(toExhibition(row2));
  add("updated_at", nowIso());
  params.push(row2.id);
  const changed = Object.keys(b2).filter((k) => ["title", "subtitle", "slug", "theme", "status", "sort"].includes(k));
  const summary = b2.status !== void 0 && b2.status !== row2.status ? `${b2.status === "published" ? "Published" : "Unpublished"} “${row2.title}”` : `Edited “${row2.title}” (${changed.join(", ")})`;
  c2.db.tx((q) => {
    q.run(`UPDATE exhibitions SET ${sets.join(", ")} WHERE id = $${params.length}`, params);
    exAudit(q, user, "exhibition.update", row2, summary, { fields: changed });
    nothing(q);
  });
  return withPath(toExhibition(findExhibition(c2.db, row2.id)));
});
var adminSetDefaultExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const row2 = mustFind(c2.db, c2.params.id);
  if (row2.status !== "published") return fail(409, "Publish the exhibition before making it the default");
  c2.db.tx((q) => {
    q.run("UPDATE exhibitions SET is_default = 0 WHERE site = $1 AND is_default = 1 AND id <> $2", [siteId(), row2.id]);
    q.run("UPDATE exhibitions SET is_default = 1, updated_at = $1 WHERE id = $2", [nowIso(), row2.id]);
    exAudit(q, user, "exhibition.default", row2, `Made “${row2.title}” the exhibition at /gallery`);
    nothing(q);
  });
  return withPath(toExhibition(findExhibition(c2.db, row2.id)));
});
var adminDeleteExhibition = route((c2) => {
  const user = c2.requireAdmin();
  const row2 = mustFind(c2.db, c2.params.id);
  if (Number(row2.is_default) === 1) return fail(409, "The default exhibition cannot be deleted");
  if (row2.id === currentSite().defaultExhibitionId && !c2.url.searchParams.has("force")) return fail(409, "This exhibition holds the original content and can’t be deleted here.");
  const site = siteId();
  c2.db.tx((q) => {
    const n2 = q.one("SELECT COUNT(*) AS n FROM content_items WHERE exhibition_id = $1", [row2.id]);
    q.run("DELETE FROM content_items WHERE exhibition_id = $1", [row2.id]);
    const revisions = q.run("DELETE FROM content_revisions WHERE site = $1 AND exhibition_id = $2", [site, row2.id]);
    const events = q.run("DELETE FROM analytics_events WHERE site = $1 AND exhibition_id = $2", [site, row2.id]);
    const cells = q.run("DELETE FROM analytics_heat WHERE site = $1 AND exhibition_id = $2", [site, row2.id]);
    q.run("DELETE FROM exhibitions WHERE id = $1 AND site = $2", [row2.id, site]);
    if (row2.id === currentSite().defaultExhibitionId) nothing(q, metaKey(DEFAULT_DELETED_KEY), nowIso());
    exAudit(q, user, "exhibition.delete", row2, `Deleted exhibition “${row2.title}” and its ${Number(n2?.n ?? 0)} items`, {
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
function ask(run2, field = "") {
  try {
    return run2();
  } catch (e) {
    if (e instanceof Refused) throw e;
    if (typeof e?.field === "string") return refuse(e.field, e.message);
    if (typeof e?.status === "number" && e.status < 500) return refuse(fieldOf(e, field), e.message, e.status === 403);
    throw e;
  }
}
function put(handler, body, { params = {}, row: row2, one } = {}) {
  const writes = [];
  const db = { row: row2, writes, one: () => one, query: () => [], run: (sql, values) => {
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
    const row2 = previous ? { id: previous.id, slug: previous.slug, title: previous.title, subtitle: previous.subtitle, status: previous.status, is_default: previous.isDefault ? 1 : 0 } : { id: item2.slug, slug: item2.slug, status: "draft", is_default: 0 };
    if (previous && item2.id !== previous.id) refuse("id", "The id of an exhibition cannot be changed.");
    const out = previous ? plain(previous) : { id: "", slug: "", title: "", subtitle: "", theme: {}, status: "draft", sort: 0, isDefault: false };
    if (!previous) put(adminCreateExhibition, item2, { row: row2 });
    const { writes } = put(adminPatchExhibition, item2, { params: { id: row2.id }, row: row2 });
    for (const [sql, values] of writes) for (const [, column, n2] of sql.matchAll(/(\w+) = \$(\d+)/g)) if (["slug", "title", "subtitle", "theme", "status", "sort"].includes(column)) out[column] = column === "theme" ? JSON.parse(values[n2 - 1]) : values[n2 - 1];
    if (!previous) out.id = out.slug;
    return out;
  }
};
function gate(types, check) {
  return Object.freeze({
    about: Object.freeze({ museum: "clay", commit: "08caa26cafc055300e00740b9a1ce3ac48c94b2c" }),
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

// .sutradhar/gate-clay.mjs
var gate_clay_default = galleryGate((content, own) => {
  if (!content.objects) return [];
  const out = [], as = new Map(own.objects.map((o) => [o.id, JSON.stringify(sorted(o))]));
  if (!hasLayoutEpoch(content.objects)) out.push({ level: "block", on: "spectacle", type: "objects", field: "props.layoutEpoch", message: `The object of kind “spectacle” must say layout ${LAYOUT_EPOCH}. Without it the museum takes the objects and the tour for ones of an older building and shows its own instead.` });
  for (const o of content.objects) {
    if (RETIRED_IDS.has(o.id)) out.push({ level: "warn", on: o.id, type: "objects", field: "id", message: "The museum no longer shows this object." });
    else if (bundledWins(o.id) && as.has(o.id) && as.get(o.id) !== JSON.stringify(sorted(o))) out.push({ level: "warn", on: o.id, type: "objects", message: "The museum always shows its own version of this fitting, so these changes are not seen." });
  }
  return out;
});
var sorted = (v) => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v;
export {
  gate_clay_default as default
};
