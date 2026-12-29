/**
 * The artwork for the storefront scene, as SVG strings.
 *
 * Painted, not outlined: shapes are separated by light and shadow. Colors are
 * CSS variables so the same drawing can be used in evening light and lit up
 * (see the .dusk and .lit palettes in Storefront.astro).
 * Proportions are measured from straight-on photos of the building.
 */
type Point = [number, number];

const n = (v: number) => Math.round(v * 10) / 10;
const box = (x: number, y: number, w: number, h: number, fill: string, extra = "") =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const poly = (points: Point[], fill: string, extra = "") =>
  `<path d="M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}z" fill="${fill}" ${extra}/>`;
const line = (d: string, stroke: string, width: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const times = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");

const DARK = "var(--trim-dark)";
const TRIM = "var(--trim)";
const PANEL = "var(--panel)";
const LIGHT = "var(--trim-light)";
const SHADE = "var(--shade)";
const RED = "var(--red)";
const RED_LIGHT = "var(--red-light)";
const GLASS = "var(--pane)";
const STONE = "var(--stone)";

/** A panel set into the woodwork: shadow along the top and left, light along the bottom */
const inset = (x: number, y: number, w: number, h: number, fill = PANEL) =>
  box(x, y, w, h, fill) + box(x, y, w, 4, SHADE) + box(x, y, 3, h, SHADE) + box(x, y + h, w, 2.5, LIGHT);
/** A strip of moulding: lit on top, shadow below */
const strip = (x: number, y: number, w: number, h: number, fill = TRIM) =>
  box(x, y + h, w, 6, SHADE) + box(x, y, w, h, fill) + box(x, y, w, 3, LIGHT);
const beads = (x1: number, x2: number, y: number, gap = 9, r = 2.4) =>
  line(`M${x1} ${y}H${x2}`, RED_LIGHT, r * 2, `stroke-linecap="round" stroke-dasharray="0 ${gap}"`);

/** A sash window with blinds and a slice of reflected sky */
const sash = (x: number, y: number, w: number, h: number, blinds = 0.5) => {
  const mid = y + h * 0.48;
  return (
    box(x, y, w, h, DARK) +
    box(x + 4, y + 4, w - 8, h - 7, PANEL) + box(x + 6, y + 7, w - 12, h - 12, DARK) +
    box(x + 8, y + 9, w - 16, h - 16, GLASS) +
    times(Math.floor((h * blinds) / 8), (i) => box(x + 8, y + 12 + i * 8, w - 16, 4.6, "var(--blind)")) +
    poly([[x + w - 8, mid + 8], [x + w - 8, y + h - 34], [x + 8 + w * 0.3, y + h - 7], [x + 8, y + h - 7], [x + 8, y + h - 40]], "var(--sky-in-glass)") +
    box(x + 8, mid, w - 16, y + h - 7 - mid, SHADE, 'opacity=".55"') +
    box(x + 5, mid, w - 10, 7, PANEL) +
    box(x + 5, mid + 7, w - 10, 4, SHADE) +
    box(x + 8, y + 9, w - 16, 6, SHADE)
  );
};

// ---------------------------------------------------------------- the bay

const BAY = { mid: 1312, front: 144, side: 224, drop: 30 };
const course = (y: number, h: number, out: number, fill: string) => {
  const { mid, front, side, drop } = BAY;
  const f = front + out / 2;
  const s = side + out;
  const left: Point[] = [[mid - s, y + drop], [mid - f, y], [mid - f, y + h], [mid - s, y + drop + h]];
  const right: Point[] = [[mid + f, y], [mid + s, y + drop], [mid + s, y + drop + h], [mid + f, y + h]];
  return (
    box(mid - f, y, f * 2, h, fill) +
    poly(left, fill) +
    poly(right, fill) +
    poly(right, SHADE) +
    line(`M${mid - s} ${y + drop + 1}L${mid - f} ${y + 1}H${mid + f}L${mid + s} ${y + drop + 1}`, LIGHT, 2)
  );
};
/** One face of a moulding that wraps the bay, running from one edge to the next */
const wrap = (y1: number, out1: number, y2: number, out2: number, fill: string) => {
  const { mid, front, side, drop } = BAY;
  const edge = (y: number, out: number): Point[] => [
    [mid - side - out, y + drop + out * 0.45], [mid - front - out / 2, y], [mid + front + out / 2, y], [mid + side + out, y + drop + out * 0.45],
  ];
  const [a, b] = [edge(y1, out1), edge(y2, out2)];
  return poly([...a, ...b.reverse()], fill) + poly([a[2], a[3], b[0], b[1]], SHADE);
};
const wrapLight = (y: number, out: number) => {
  const { mid, front, side, drop } = BAY;
  const end = y + drop + out * 0.45;
  return line(`M${mid - side - out} ${n(end)}L${mid - front - out / 2} ${y}H${mid + front + out / 2}L${mid + side + out} ${n(end)}`, LIGHT, 2.4);
};
/** A shape on an angled side, from a to b where 0 is the front corner and 1 is the wall */
const onSide = (dir: 1 | -1, a: number, b: number, y1: number, y2: number, fill: string) => {
  const { mid, front, side, drop } = BAY;
  const x = (t: number) => mid + dir * (front + t * (side - front));
  return poly([[x(a), y1 + a * drop], [x(b), y1 + b * drop], [x(b), y2 + b * drop], [x(a), y2 + a * drop]], fill);
};
const diamond = (x: number, y: number, w: number, h: number, fill: string) =>
  poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], fill);

const bayFloor = (top: number, sill: number, panelTop: number, panelBottom: number, blinds: number, gem: number) => {
  const { mid } = BAY;
  const midPanel = (panelTop + panelBottom) / 2;
  const half = (panelBottom - panelTop) / 2;
  const middle = top + (sill - top) * 0.48;
  const side = (dir: 1 | -1) =>
    // flat posts either side of the window, each with a sunken panel
    onSide(dir, 0.05, 0.19, top + 14, sill - 10, PANEL) + onSide(dir, 0.05, 0.19, top + 14, top + 18, SHADE) +
    onSide(dir, 0.83, 0.96, top + 14, sill - 10, PANEL) + onSide(dir, 0.83, 0.96, top + 14, top + 18, SHADE) +
    onSide(dir, 0.02, 0.22, top - 4, top + 4, PANEL) + onSide(dir, 0.8, 0.99, top - 4, top + 4, PANEL) +
    onSide(dir, 0.25, 0.78, top + 2, sill, DARK) + onSide(dir, 0.28, 0.75, top + 6, sill - 3, PANEL) +
    onSide(dir, 0.31, 0.72, top + 10, sill - 7, GLASS) +
    times(Math.floor(((sill - top) * blinds) / 8), (i) => onSide(dir, 0.31, 0.72, top + 14 + i * 8, top + 18.6 + i * 8, "var(--blind)")) +
    onSide(dir, 0.31, 0.72, middle, sill - 7, SHADE) + onSide(dir, 0.28, 0.75, middle, middle + 7, PANEL) +
    onSide(dir, 0.16, 0.86, panelTop, panelBottom, PANEL) + onSide(dir, 0.16, 0.86, panelTop, panelTop + 4, SHADE) +
    onSide(dir, 0.16, 0.86, panelBottom, panelBottom + 2.5, LIGHT);
  return (
    course(top - 30, panelBottom + 14 - top + 30, 0, TRIM) +
    side(-1) +
    side(1) +
    onSide(1, 0, 1, top - 30, panelBottom + 14, SHADE) +
    sash(mid - 110, top, 98, sill - top, blinds) +
    sash(mid + 12, top, 98, sill - top, blinds) +
    inset(mid - 6, top + 14, 12, sill - top - 24) +
    [mid - 142, mid + 114].map((x) => inset(x + 4, top + 14, 20, sill - top - 24) + strip(x, top - 4, 28, 8, PANEL)).join("") +
    line(`M${mid - 144} ${top - 24}V${panelBottom + 10}`, LIGHT, 1.6, 'opacity=".6"') +
    wrap(sill, 3, sill + 5, 9, PANEL) + wrap(sill + 5, 9, sill + 11, 9, TRIM) + wrap(sill + 11, 9, sill + 18, 2, DARK) + wrapLight(sill, 3) +
    inset(mid - 118, panelTop, 236, half * 2) +
    diamond(mid, midPanel + 4, gem + 3, half + 4, SHADE) +
    diamond(mid, midPanel, gem, half + 3, TRIM) +
    line(`M${mid - gem} ${midPanel}L${mid} ${midPanel - half - 3}L${mid + gem} ${midPanel}`, LIGHT, 2) +
    diamond(mid, midPanel, gem * 0.5, half * 0.52, DARK) +
    diamond(mid, midPanel + 1.5, gem * 0.44, half * 0.45, RED)
  );
};

const bay =
  // its shadow on the bricks
  poly([[1536, -806], [1580, -776], [1580, 6], [1536, 30]], "#000", 'opacity=".28"') +
  bayFloor(-742, -522, -486, -424, 0.95, 46) +
  // the belt between the floors
  wrap(-414, 2, -406, 10, PANEL) + wrap(-406, 10, -398, 10, TRIM) + wrap(-398, 10, -390, 5, DARK) + wrap(-390, 5, -376, 5, TRIM) +
  wrapLight(-414, 2) + wrapLight(-390, 5) +
  bayFloor(-346, -122, -88, -10, 0.55, 64) +
  poly([[1166, 20], [1458, 20], [1548, 50], [1548, 60], [1076, 60], [1076, 50]], DARK) +
  wrap(-1, 2, 5, 11, PANEL) + wrap(5, 11, 13, 11, TRIM) + wrap(13, 11, 22, 2, DARK) + wrapLight(-1, 2) +
  // the bay's own little roof, stepping out over it
  wrap(-846, 46, -838, 46, PANEL) + wrap(-838, 46, -826, 38, TRIM) + wrap(-826, 38, -820, 38, PANEL) + wrap(-820, 38, -806, 20, DARK) +
  wrap(-806, 20, -800, 20, PANEL) + wrap(-800, 20, -788, 4, DARK) + wrap(-788, 4, -766, 1, TRIM) +
  wrapLight(-846, 46) + wrapLight(-826, 38) + wrapLight(-806, 20) +
  beads(1174, 1452, -781) +
  line("M1462-778L1532-754M1162-778L1092-754", RED_LIGHT, 4.8, 'stroke-linecap="round" stroke-dasharray="0 9"');

// ---------------------------------------------------------------- the roofline

const star = (x: number, y: number, r: number) =>
  poly(
    Array.from({ length: 10 }, (_, i): Point => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const d = i % 2 ? r * 0.42 : r;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    }),
    RED_LIGHT,
  );
const medallion = (x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y + 3}" rx="44" ry="10" fill="${SHADE}"/>` +
  `<ellipse cx="${x - 28}" cy="${y}" rx="17" ry="9" fill="${LIGHT}"/><ellipse cx="${x + 28}" cy="${y}" rx="17" ry="9" fill="${LIGHT}"/>` +
  `<circle cx="${x}" cy="${y}" r="23" fill="${LIGHT}"/><circle cx="${x}" cy="${y}" r="18" fill="${TRIM}"/><circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${SHADE}" stroke-width="3"/>` +
  star(x, y, 15);
const bracket = (x: number) =>
  box(x - 6, -972, 34, 104, SHADE) +
  `<path d="M${x - 14}-976h28v34q-1 18-6 24v42q-8 12-16 0v-42q-5-6-6-24z" fill="${TRIM}"/>` +
  times(4, (i) => box(x - 7, -912 + i * 9, 14, 3, SHADE)) +
  `<path d="M${x - 14}-976h7v34q0 16 2 24v44l-3-2v-42q-5-6-6-24z" fill="${LIGHT}"/>` +
  `<circle cx="${x}" cy="-946" r="6" fill="${DARK}"/>` +
  box(x - 16, -976, 32, 6, DARK) + box(x - 20, -984, 40, 9, PANEL) + box(x - 20, -984, 40, 2, LIGHT) +
  box(x - 9, -872, 18, 7, PANEL);
const roofline =
  box(940, -982, 970, 118, TRIM) +
  box(940, -982, 970, 40, SHADE) +
  line("M984-938H1900", DARK, 9, 'stroke-dasharray="10 9"') +
  [1094, 1322, 1550, 1764].map((x, i) => inset(x - (i === 3 ? 78 : 88), -924, i === 3 ? 156 : 176, 48, TRIM) + medallion(x, -900)).join("") +
  strip(940, -872, 972, 14, PANEL) +
  [980, 1208, 1436, 1664, 1862, 1894].map(bracket).join("") +
  box(940, -996, 988, 16, DARK) +
  poly([[940, -1024], [1946, -1024], [1930, -994], [940, -994]], TRIM) +
  box(940, -1010, 1000, 3, SHADE) + box(940, -1002, 995, 2, PANEL) +
  box(940, -1024, 1006, 8, LIGHT);

// ---------------------------------------------------------------- street level

/** The frame around the glass; drawn again, lit up, over the Studio's window */
export const windowFrame =
  // posts and bars
  box(1218, 54, 12, 374, PANEL) + box(1227, 54, 3, 374, SHADE) +
  box(1386, 56, 10, 370, PANEL) + box(1394, 56, 2, 370, SHADE) +
  box(1556, 54, 10, 374, PANEL) +
  poly([[1166, 192], [1222, 184], [1222, 197], [1166, 204]], TRIM) +
  box(1222, 184, 340, 13, TRIM) + box(1222, 184, 340, 3, LIGHT) +
  line("M1230 191H1556", RED, 4) + beads(1234, 1554, 191, 9, 1.7) +
  // below the glass
  poly([[1160, 402], [1222, 424], [1222, 502], [1160, 496]], TRIM) +
  poly([[1170, 420], [1212, 434], [1212, 484], [1170, 479]], PANEL) +
  poly([[1170, 420], [1212, 434], [1212, 438], [1170, 424]], SHADE) +
  box(1222, 426, 344, 78, TRIM) +
  inset(1238, 446, 140, 40) + inset(1404, 446, 146, 40) +
  poly([[1158, 398], [1222, 419], [1222, 431], [1158, 410]], RED) +
  box(1222, 419, 346, 12, RED) + box(1222, 431, 346, 5, SHADE) +
  beads(1228, 1564, 425, 9, 1.8);

const doubleDoors =
  box(1604, 50, 252, 454, TRIM) +
  inset(1616, 62, 228, 132) +
  `<circle cx="1731" cy="131" r="64" fill="${SHADE}"/><circle cx="1730" cy="128" r="64" fill="${TRIM}"/><circle cx="1730" cy="128" r="62.5" fill="none" stroke="${LIGHT}" stroke-width="2"/><circle cx="1730" cy="128" r="53" fill="${SHADE}"/><circle cx="1730" cy="129.5" r="52" fill="${PANEL}"/>` +
  strip(1610, 198, 240, 9, TRIM) + beads(1616, 1846, 203, 7, 2) +
  box(1626, 214, 208, 284, DARK) +
  [1632, 1732].map((x) =>
    box(x, 220, 96, 278, TRIM) + box(x + 17, 244, 62, 186, DARK) + box(x + 21, 248, 54, 178, GLASS) +
    poly([[x + 75, 270], [x + 75, 330], [x + 21, 400], [x + 21, 350]], "var(--sky-in-glass)") +
    strip(x + 12, 236, 72, 8, PANEL) + strip(x + 12, 430, 72, 6, PANEL) + box(x + 8, 462, 80, 30, "var(--kick)")
  ).join("") +
  box(1729, 214, 3, 284, SHADE) +
  line("M1722 372v26M1739 372v26", LIGHT, 4, 'stroke-linecap="round"');

const pilaster = (x: number, w: number, triangle = false) =>
  box(x + w, 40, 7, 464, SHADE) + box(x, 32, w, 472, TRIM) + box(x, 32, 3, 472, LIGHT) +
  inset(x + 9, 62, w - 18, 82) + inset(x + 9, 190, w - 18, 188) +
  strip(x - 5, 28, w + 10, 14, PANEL) + strip(x - 4, 150, w + 8, 7, PANEL) +
  beads(x + 9, x + w - 6, 169, 8, 3) + strip(x - 4, 178, w + 8, 6, PANEL) +
  strip(x - 6, 390, w + 12, 13, PANEL) + strip(x - 6, 482, w + 12, 22, DARK) +
  (triangle ? poly([[x + w / 2 - 9, 430], [x + w / 2 + 9, 430], [x + w / 2, 446]], RED_LIGHT) : "");
export const sharedPost = pilaster(958, 44) + bracket(980);

const slimPost =
  box(1566, 50, 38, 454, TRIM) + box(1578, 56, 14, 440, PANEL) + box(1588, 56, 4, 440, SHADE) +
  strip(1570, 50, 30, 10, PANEL) + strip(1572, 180, 26, 8, PANEL) + strip(1572, 414, 26, 8, PANEL) + strip(1570, 484, 30, 20, DARK);

/** Everything 705 and 707 have in common. 707 is this, flipped. */
export const half =
  box(940, -866, 962, 860, "url(#brick)") +
  box(940, -858, 962, 16, "#000", 'opacity=".3"') +
  // ghosts of light on the bricks, toward the corner
  poly([[1700, -842], [1902, -842], [1902, -46], [1820, -46]], "#ffb98a", 'opacity=".07"') +
  [[-716, 0.35], [-342, 0.95]].map(([y, b]) =>
    box(1650, y + 14, 126, 220, "#000", 'opacity=".22"') + sash(1656, y, 110, 218, b) +
    strip(1630, y - 34, 162, 32, STONE) + strip(1636, y + 218, 150, 17, STONE)
  ).join("") +
  roofline +
  box(940, -32, 962, 540, DARK) +
  strip(940, -50, 972, 11, PANEL) + strip(940, -38, 966, 11, TRIM) +
  box(940, -21, 962, 60, TRIM) + box(940, -21, 962, 9, SHADE) +
  box(1160, 50, 406, 380, DARK) + box(1160, 50, 406, 40, SHADE) +
  slimPost + doubleDoors + pilaster(1858, 44, true) +
  bay;

/** 707's dark glass and closed front door */
export const neighborDoor =
  poly([[1168, 64], [1218, 56], [1218, 184], [1168, 191]], GLASS) + poly([[1168, 205], [1218, 198], [1218, 420], [1168, 401]], GLASS) +
  box(1230, 56, 156, 128, GLASS) + box(1396, 56, 160, 128, GLASS) + box(1230, 197, 156, 222, GLASS) + box(1396, 197, 160, 222, GLASS) +
  poly([[1330, 197], [1386, 197], [1386, 260], [1270, 419], [1230, 419], [1230, 340]], "var(--sky-in-glass)") +
  poly([[1520, 197], [1556, 197], [1556, 250], [1440, 419], [1400, 419]], "var(--sky-in-glass)") +
  windowFrame +
  box(1006, 50, 154, 456, DARK) + box(1024, 66, 122, 118, GLASS) + box(1024, 200, 122, 290, RED) +
  box(1042, 222, 86, 170, GLASS) + inset(1042, 414, 86, 56, RED) + box(1006, 498, 154, 18, "#59615f");

// ---------------------------------------------------------------- inside the Studio

// A room in one-point perspective. x runs -1 to 1 across, y runs 0 (floor) to 1
// (ceiling), and z is depth, with 1 at the glass.
const at = (x: number, y: number, z: number): Point => [1385 + (x * 222) / z, 222 + (206 - y * 372) / z];
const BACK = 2.9;
const onLeft = (z1: number, z2: number, y1: number, y2: number, fill: string, x = -1) =>
  poly([at(x, y1, z1), at(x, y1, z2), at(x, y2, z2), at(x, y2, z1)], fill);
const flat = (x1: number, x2: number, y: number, z1: number, z2: number, fill: string) =>
  poly([at(x1, y, z1), at(x2, y, z1), at(x2, y, z2), at(x1, y, z2)], fill);
const upright = (x1: number, x2: number, y1: number, y2: number, z: number, fill: string) =>
  poly([at(x1, y1, z), at(x2, y1, z), at(x2, y2, z), at(x1, y2, z)], fill);

const tinCeiling = () => {
  const cross = [1, 1.13, 1.28, 1.46, 1.68, 1.95, 2.3, BACK];
  const xs = [-1, -0.67, -0.33, 0, 0.33, 0.67, 1];
  let art = flat(-1.3, 1.3, 1, 0.8, BACK, "#a9a79c");
  for (let i = 0; i < cross.length - 1; i++)
    for (let j = 0; j < xs.length - 1; j++) {
      const [z1, z2] = [cross[i], cross[i + 1]];
      const g = (z2 - z1) * 0.14;
      art += flat(xs[j] + 0.035, xs[j + 1] - 0.035, 1, z1 + g, z2 - g, "#7f8079");
      art += flat(xs[j] + 0.09, xs[j + 1] - 0.09, 1, z1 + g * 2.2, z2 - g * 2.2, (i + j) % 3 ? "#c3c0b2" : "#d6d1bf");
    }
  return art;
};
const boards = () =>
  flat(-1.3, 1.3, 0, 0.8, BACK, "#b9743d") +
  times(17, (i) => {
    const x = -1 + i / 8.5;
    return flat(x, x + 0.06, 0, 1, BACK, i % 3 ? "#c98a4d" : "#a4632f");
  }) +
  flat(0.32, 0.7, 0, 1.1, BACK, "rgba(255,226,170,.35)");
const chair = (x: number, z: number, facing: 1 | -1 | 0) => {
  const [cx, seat] = at(x, 0.135, z);
  const [, floor] = at(x, 0, z);
  const s = 52 / z;
  const back = facing === 0
    ? `<path d="M${n(cx - s * 0.42)} ${n(seat)}q${n(-s * 0.1)} ${n(-s * 0.86)} ${n(s * 0.42)} ${n(-s * 0.9)}q${n(s * 0.52)} ${n(s * 0.04)} ${n(s * 0.42)} ${n(s * 0.9)}z" fill="#23282a"/><path d="M${n(cx - s * 0.3)} ${n(seat - s * 0.5)}q${n(s * 0.3)} ${n(-s * 0.42)} ${n(s * 0.6)} 0" fill="none" stroke="#4b5558" stroke-width="2"/>`
    : `<path d="M${n(cx - facing * s * 0.42)} ${n(seat + 2)}q${n(-facing * s * 0.28)} ${n(-s * 0.5)} ${n(-facing * s * 0.14)} ${n(-s * 0.88)}q${n(facing * s * 0.22)} 0 ${n(facing * s * 0.24)} ${n(s * 0.8)}z" fill="#23282a"/>`;
  return (
    line(`M${n(cx - s * 0.2)} ${n(seat)}L${n(cx - s * 0.42)} ${n(floor)}M${n(cx + s * 0.2)} ${n(seat)}L${n(cx + s * 0.42)} ${n(floor)}`, "#d9ab6c", 3.4 / z + 1) +
    back + `<ellipse cx="${n(cx)}" cy="${n(seat)}" rx="${n(s * 0.46)}" ry="${n(s * 0.13)}" fill="#33393b"/>`
  );
};
const fan = (x: number, z: number) => {
  const [cx, top] = at(x, 1, z);
  const y = at(x, 0.84, z)[1];
  const s = 74 / z;
  return (
    line(`M${n(cx)} ${n(top)}V${n(y)}`, "#1d2224", 4 / z + 1) +
    [[-1, 0.02], [-0.56, 0.24], [0.42, 0.26], [1, 0.06], [0.2, -0.17]].map(([dx, dy]) =>
      line(`M${n(cx)} ${n(y)}l${n(dx * s)} ${n(dy * s)}`, "#1d2224", 11 / z, 'stroke-linecap="round"')).join("") +
    `<ellipse cx="${n(cx)}" cy="${n(y)}" rx="${n(16 / z)}" ry="${n(10 / z)}" fill="#1d2224"/><ellipse cx="${n(cx)}" cy="${n(y - 3 / z)}" rx="${n(11 / z)}" ry="${n(4 / z)}" fill="#4d5557"/>`
  );
};

export const room =
  box(1150, 40, 430, 400, "#f3e6c9") +
  tinCeiling() +
  boards() +
  // walls: light falls down them from the track
  onLeft(0.8, BACK, 0, 0.965, "#f7ecd3") +
  onLeft(0.8, BACK, 0, 0.965, "#ecdcba", 1) +
  onLeft(0.8, BACK, 0.94, 1, "#8f8f86") + onLeft(0.8, BACK, 0.94, 1, "#85857c", 1) +
  onLeft(0.8, BACK, 0, 0.05, "#fffaf0") + onLeft(0.8, BACK, 0, 0.05, "#f3e8d0", 1) +
  // the back: two bright windows, a door, and the white chimney with the TV
  upright(-1, 1, 0, 1, BACK, "#ead9b6") +
  upright(-0.98, -0.62, 0.36, 0.72, BACK, "#7f9aa6") + upright(0.52, 0.86, 0, 0.62, BACK, "#fbf3e0") +
  upright(0.57, 0.81, 0.3, 0.58, BACK, "#6f8d9b") + upright(-0.42, -0.1, 0.4, 0.74, BACK, "#7f9aa6") +
  upright(-0.26, 0.42, 0, 0.66, 2.5, "#fffaf0") + upright(-0.3, 0.46, 0.64, 0.68, 2.5, "#dccba7") +
  upright(-0.17, 0.33, 0.36, 0.59, 2.48, "#22292c") + upright(-0.14, 0.05, 0.4, 0.57, 2.48, "#3c4a50") +
  upright(-0.2, 0.36, 0, 0.17, 2.4, "#3a3f40") +
  // right wall: the glass board and the old panel door
  onLeft(1.5, 1.95, 0.3, 0.62, "#c4d4cb", 1) + onLeft(1.55, 1.7, 0.33, 0.6, "#e6efe6", 1) +
  onLeft(1.12, 1.38, 0, 0.58, "#fff8ea", 1) + onLeft(1.16, 1.23, 0.32, 0.53, "#dfcfae", 1) + onLeft(1.27, 1.34, 0.32, 0.53, "#dfcfae", 1) +
  onLeft(1.16, 1.23, 0.07, 0.27, "#dfcfae", 1) + onLeft(1.27, 1.34, 0.07, 0.27, "#dfcfae", 1) +
  fan(0.02, 2.2);

/** Paintings on the left wall, kept apart so they can sway when the door opens */
const canvas = (z1: number, z2: number, y1: number, y2: number, base: string, detail: string) =>
  onLeft(z1 + 0.02, z2 + 0.035, y1 - 0.03, y2 - 0.02, "rgba(90,60,20,.28)") + onLeft(z1, z2, y1, y2, base, -0.99) + detail;
const stroke = (z1: number, z2: number, y: number, h: number, color: string) => onLeft(z1, z2, y, y + h, color, -0.985);
export const paintings = [
  canvas(1.0, 1.13, 0.34, 0.68, "#c5303a", stroke(1.025, 1.105, 0.4, 0.22, "#ece6d8") + stroke(1.035, 1.095, 0.45, 0.07, "#39444a") + stroke(1.035, 1.095, 0.52, 0.06, "#a7b0b0")),
  canvas(1.2, 1.38, 0.33, 0.68, "#b2215a", [
    [1.2, 1.31, 0.645], [1.25, 1.38, 0.61], [1.2, 1.28, 0.578], [1.22, 1.38, 0.545], [1.3, 1.38, 0.508], [1.2, 1.34, 0.474], [1.24, 1.38, 0.436], [1.2, 1.29, 0.404], [1.27, 1.38, 0.372], [1.2, 1.33, 0.345],
  ].map(([z1, z2, y], i) => stroke(z1, z2, y, i % 3 ? 0.009 : 0.014, i % 2 ? "#e9a2c0" : "#d65a8b")).join("")),
  canvas(1.47, 1.7, 0.34, 0.68, "#3458ad", ["#3a6fbd", "#3d8bc4", "#3fa3bd", "#4cb5ad", "#63c39a", "#7ccc8b", "#93d487"].map((color, i) => onLeft(1.47, 1.7, 0.34, 0.63 - i * 0.041, color, -0.985)).join("")),
  canvas(1.82, 2.1, 0.36, 0.66, "#1f8398", stroke(1.88, 2.03, 0.42, 0.18, "#efe9d6") + stroke(1.9, 2.01, 0.48, 0.05, "#46565c")),
];

const [mugX, mugY] = at(0.2, 0.2, 1.42);
const [lapX, lapY] = at(-0.16, 0.2, 1.5);
export const furniture =
  // the big canvases leaning on the wall
  onLeft(1.16, 1.42, 0.0, 0.29, "#2f7c93", -0.95) + onLeft(1.2, 1.38, 0.04, 0.12, "#4f9db0", -0.94) + onLeft(1.22, 1.36, 0.17, 0.25, "#25667c", -0.94) +
  onLeft(1.48, 1.78, 0.0, 0.31, "#e58fb0", -0.95) + onLeft(1.52, 1.72, 0.1, 0.2, "#f0b0c8", -0.94) +
  // the long table and its chairs
  flat(-0.34, 0.5, 0, 1.3, 2.05, "rgba(70,34,10,.3)") +
  chair(-0.47, 1.95, 1) + chair(0.58, 1.95, -1) + chair(-0.47, 1.6, 1) + chair(0.6, 1.6, -1) +
  [-0.33, 0.45].map((x) => upright(x, x + 0.035, 0, 0.19, 2.0, "#e7dcc4") + upright(x, x + 0.035, 0, 0.19, 1.3, "#fffaf0")).join("") +
  flat(-0.36, 0.51, 0.205, 1.27, 2.05, "#e2b071") + flat(0.04, 0.11, 0.206, 1.27, 2.05, "#fff4df") +
  upright(-0.36, 0.51, 0.18, 0.205, 1.27, "#b98245") +
  `<path d="M${n(lapX - 22)} ${n(lapY - 30)}h42l5 31h-42z" fill="#59666b"/><path d="M${n(lapX - 18)} ${n(lapY - 27)}h35l4 25h-35z" fill="#93a5ab"/><path d="M${n(lapX - 17)} ${n(lapY)}h43l6 5h-46z" fill="#424c50"/>` +
  `<path d="M${n(mugX - 7)} ${n(mugY - 14)}h14v13q-7 4-14 0z" fill="#7fae93"/><path d="M${n(mugX + 7)} ${n(mugY - 11)}q7 3 0 8" fill="none" stroke="#7fae93" stroke-width="2.6"/>` +
  chair(0.08, 1.16, 0);

const spot = (x: number, z: number) => {
  const [cx, cy] = at(x * 0.93, 0.93, z);
  return `<path d="M${n(cx)} ${n(cy)}l${n((-x * 6) / z)} ${n(16 / z)}" stroke="#f4efe2" stroke-width="${n(10 / z)}" stroke-linecap="round"/><circle cx="${n(cx - (x * 8) / z)}" cy="${n(cy + 19 / z)}" r="${n(6.5 / z)}" fill="#fff6cf"/>`;
};
const pool = (x: number, z: number) => {
  const [cx, cy] = at(x, 0.9, z);
  const [, by] = at(x, 0.4, z);
  return `<path d="M${n(cx)} ${n(cy)}Q${n(cx - 34 / z)} ${n(cy + 30 / z)} ${n(cx - 30 / z)} ${n(by)}h${n(60 / z)}Q${n(cx + 34 / z)} ${n(cy + 30 / z)} ${n(cx)} ${n(cy)}z" fill="var(--lamp)"/>`;
};
const lampDepths = [1.08, 1.29, 1.58, 1.95];
export const lampLight = lampDepths.map((z) => pool(-0.98, z)).join("");
export const lamps = lampDepths.map((z) => spot(-1, z) + spot(1, z)).join("") + fan(0.0, 1.22);

// ---------------------------------------------------------------- outside

/** The low gray building across the lot, the houses behind it. Quiet on purpose. */
export const across = (() => {
  const wall = "#4f6068";
  const deep = "#40515a";
  const pale = "#7d8a89";
  return (
    // houses down the block
    poly([[2405, 190], [2470, 128], [2560, 128], [2600, 100], [2690, 128], [2690, 420], [2405, 420]], "#465a64") +
    [2430, 2490, 2560, 2625].map((x) => box(x, 230, 26, 44, "#5b6f78")).join("") +
    poly([[2640, 268], [2720, 172], [2990, 172], [3080, 268]], "#3d5059") + box(2652, 262, 418, 158, "#5a6468") +
    [2690, 2780, 2900, 2980].map((x) => box(x, 316, 42, 36, "#42535b")).join("") +
    box(2400, 396, 1500, 60, "#3a4b54") +
    // the lot
    poly([[1902, 446], [3900, 426], [3900, 530], [1902, 530]], "#4c585c") +
    // the gray building itself
    poly([[1908, 48], [1908, 30], [1946, 30], [1946, 50], [1976, 50], [1976, 42], [2290, 42], [2290, 54], [2316, 54], [2316, 28], [2326, 28], [2326, 18], [2346, 18], [2346, 28], [2358, 28], [2358, 460], [1908, 460]], wall) +
    poly([[2358, 28], [2358, 460], [2408, 452], [2408, 34], [2398, 34], [2398, 26], [2384, 26], [2384, 48], [2370, 48], [2370, 28]], deep) +
    [2010, 2050, 2090, 2170, 2210, 2250].map((x) => diamond(x, 92, 4, 4, deep)).join("") + diamond(2130, 92, 8, 8, deep) +
    box(2322, 62, 11, 48, deep) + box(2344, 62, 9, 48, deep) +
    box(1956, 226, 62, 64, pale) + box(1952, 290, 70, 8, pale) + box(1986, 226, 2, 64, wall) + box(1956, 256, 62, 2, wall) +
    box(2074, 216, 52, 236, pale) + box(2080, 224, 40, 22, "#33454e") +
    box(2182, 216, 176, 158, pale) + box(2192, 224, 142, 140, "#33454e") + poly([[2290, 224], [2334, 224], [2334, 262], [2240, 364], [2200, 364]], "#3f535d") +
    box(2366, 222, 34, 228, pale) + box(2371, 260, 24, 186, "#33454e") +
    box(1908, 452, 450, 9, "#35454d")
  );
})();

/** The brick building attached on the left, with its deep balconies. Faded, like everything that isn't 705. */
export const nextDoor = (() => {
  const brick = "#4b4447";
  const deep = "#3f3b40";
  const dark = "#24333b";
  const stone = "#7a8482";
  const trim = "#43565b";
  const lit = "#566b6f";
  const rail = (x: number, y: number, w: number, h: number) =>
    line(`M${x} ${y + h / 2}h${w}`, "#141f25", h, 'stroke-dasharray="3 13"') + box(x - 4, y - 3, w + 8, 6, "#141f25");
  // a balcony floor that bows out toward the street
  const slab = (x: number, y: number, w: number) =>
    poly([[x - 40, y + 14], [x + 40, y], [x + w - 40, y], [x + w + 40, y + 14], [x + w + 40, y + 26], [x + w - 34, y + 46], [x + 34, y + 46], [x - 40, y + 26]], stone) +
    poly([[x - 40, y + 26], [x + w + 40, y + 26], [x + w - 34, y + 46], [x + 34, y + 46]], "#59666a");
  const balconies = (x: number) =>
    [[-722, 278], [-346, 314]].map(([y, h]) =>
      box(x + 74, y, 438, h, dark) + box(x + 74, y, 438, 34, "#1b272e") +
      box(x + 150, y + 74, 78, h - 74, "#33454c") + box(x + 262, y + 60, 62, h - 60, "#4a5c62") + box(x + 372, y + 86, 92, 110, "#33454c") +
      box(x + 498, y, 14, h, deep) + rail(x + 74, y + h - 98, 438, 98)
    ).join("") +
    slab(x + 74, -448, 438) + box(x, -36, 586, 74, stone) + slab(x + 74, -34, 438) +
    // its shop window
    box(x + 6, 60, 574, 444, trim) + box(x + 20, 72, 380, 84, dark) + box(x + 20, 170, 380, 236, dark) + box(x + 418, 72, 60, 334, "#1d2b33") + box(x + 500, 84, 66, 420, "#1d2b33") +
    poly([[x + 300, 170], [x + 380, 170], [x + 170, 406], [x + 90, 406]], "#34474f") +
    [140, 270].map((d) => box(x + d, 72, 12, 334, trim)).join("") + box(x + 20, 430, 380, 56, lit) + box(x + 20, 410, 458, 8, lit);
  const doorway = (x: number) =>
    box(x, -865, 343, 1370, brick) + box(x, -865, 10, 830, deep) + box(x + 333, -865, 10, 830, deep) +
    [[-690, 286], [-250, 216]].map(([y, h]) =>
      box(x + 96, y, 150, h, trim) + box(x + 108, y + 12, 126, h - 22, dark) +
      times(Math.floor(h / 18), (i) => box(x + 108, y + 14 + i * 9, 126, 5, "#5d7077")) + box(x + 104, y + h / 2, 134, 8, trim) +
      box(x + 80, y + h, 182, 16, stone)
    ).join("") +
    box(x + 76, -286, 190, 32, stone) +
    box(x - 10, -36, 363, 82, stone) + box(x - 10, 40, 363, 8, "#59666a") +
    [x + 10, x + 265].map((px) => box(px - 6, 48, 80, 62, stone) + box(px, 110, 68, 310, brick) + box(px - 6, 420, 80, 86, stone)).join("") +
    box(x + 78, 48, 187, 80, deep) + box(x + 78, 128, 187, 18, stone) +
    box(x + 84, 150, 175, 354, trim) + box(x + 98, 172, 66, 220, dark) + box(x + 178, 172, 66, 220, dark) + box(x + 170, 150, 3, 354, dark);
  const wing = (x: number) => box(x, -865, 586, 1370, brick) + box(x + 210, -830, 110, 28, deep) + balconies(x);
  return (
    wing(-528) + doorway(-871) + wing(-1457) +
    // stone band and cornice, stepping forward over the doorway
    box(-1457, -772, 1515, 50, stone) + box(-1457, -724, 1515, 7, deep) + box(-881, -778, 363, 58, stone) +
    box(-1457, -905, 1515, 46, trim) + line("M-1450-880H58", lit, 8, 'stroke-dasharray="22 14" opacity=".5"') +
    box(-1457, -972, 1515, 68, trim) + box(-1457, -930, 1515, 26, "#2f4147") + box(-1457, -976, 1515, 9, lit) +
    box(-893, -984, 387, 62, trim) + box(-893, -988, 387, 9, lit) + [-880, -550].map((x) => box(x, -930, 26, 74, lit) + box(x + 26, -930, 8, 74, "#2f4147")).join("") +
    box(-1457, 500, 1515, 14, "#1f2a2e")
  );
})();

/** A bare street tree. Seeded, so it grows the same way every build. */
export const tree = (() => {
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const limbs: string[] = [];
  const grow = (x: number, y: number, angle: number, length: number, width: number) => {
    const bend = (rand() - 0.5) * 0.5;
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;
    const cx = x + Math.cos(angle + bend) * length * 0.55;
    const cy = y + Math.sin(angle + bend) * length * 0.55;
    const d = `M${n(x)} ${n(y)}Q${n(cx)} ${n(cy)} ${n(x2)} ${n(y2)}`;
    limbs.push(line(d, width > 6 ? "#3b3a38" : "#34393a", n(width), 'stroke-linecap="round"'));
    if (width > 9) limbs.push(line(`M${n(x - width * 0.22)} ${n(y)}Q${n(cx - width * 0.22)} ${n(cy)} ${n(x2 - width * 0.18)} ${n(y2)}`, "#5b5751", n(width * 0.26), 'stroke-linecap="round"'));
    if (width < 2) return;
    const forks = width > 14 ? 3 : 2;
    for (let i = 0; i < forks; i++) {
      const spread = (i - (forks - 1) / 2) * (0.62 + rand() * 0.3) + (rand() - 0.5) * 0.25;
      grow(x2, y2, Math.max(-2.9, Math.min(-0.25, angle + spread)), length * (0.68 + rand() * 0.18), width * (0.56 + rand() * 0.12));
    }
  };
  grow(560, 580, -1.6, 290, 34);
  return `<ellipse cx="562" cy="582" rx="74" ry="12" fill="#3a302a"/>` + limbs.join("");
})();

/**
 * A black 2012 4Runner Limited on bronze wheels, seen from the driver's side.
 * Traced from a side photo, then checked against the published size: 109.8in
 * between the wheels (480 here), 189.9in long, about 71.5in tall.
 * Front bumper at 0, rear at 830, tires on y = 0.
 */
export const truck = (() => {
  const body = "#111517";
  const low = "#1c2326";
  const sheen = "#2d383d";
  const bright = "#566770";
  const chrome = "#c6cfcd";
  const seam = "#050708";
  const glass = "#222e34";
  // paths are written as "x height"; this evens out the photo's perspective
  const at = (d: string) =>
    `M${d}`.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, h) => `${n(+x < 155 ? 155 - (155 - +x) * 1.06 : +x)} ${n(-h * 0.92)}`);
  const fill = (d: string, color: string, extra = "") => `<path d="${at(d)}" fill="${color}" ${extra}/>`;
  const rule = (d: string, color: string, width: number, extra = "") => line(at(d), color, width, `stroke-linecap="round" stroke-linejoin="round" ${extra}`);

  const [FRONT, REAR] = [155, 635];
  // the opening and its wide squared flare, built outward from the hub so the wheel is always centered
  const arch = (hub: number) => {
    const side = (points: Point[]) => {
      const pts = [...points.map(([x, h]): Point => [hub - x, h]), ...points.map(([x, h]): Point => [hub + x, h]).reverse()];
      return pts.map(([x, h]) => `${n(x)} ${n(-h)}`);
    };
    const shape = (points: Point[]) => {
      const [a, b, c, d, e, e2, d2, c2, b2, a2] = side(points);
      return `M${a}L${b}Q${c} ${d}L${e}L${e2}L${d2}Q${c2} ${b2}L${a2}z`;
    };
    return (
      `<path d="${shape([[95, 76], [76, 128], [66, 156], [42, 161], [20, 164]])}" fill="${bright}"/>` +
      `<path d="${shape([[92, 74], [73, 123], [63, 150], [40, 155], [20, 157]])}" fill="${sheen}"/>` +
      `<path d="${shape([[79, 72], [64, 116], [55, 141], [36, 146], [18, 148]])}" fill="#040506"/>`
    );
  };
  const wheel = (x: number) =>
    // all-terrain tire: shoulder blocks, sidewall, a hint of raised lettering
    `<circle cx="${x}" cy="-69" r="66" fill="#0a0c0d" stroke="#0a0c0d" stroke-width="6" stroke-dasharray="7.4 2.9"/>` +
    `<circle cx="${x}" cy="-69" r="61" fill="none" stroke="#24292b" stroke-width="5" stroke-dasharray="3.4 5"/>` +
    `<circle cx="${x}" cy="-69" r="58" fill="#191d1f"/>` +
    `<circle cx="${x}" cy="-69" r="50.5" fill="none" stroke="#2c3235" stroke-width="5" stroke-dasharray="3.2 1.8 2 1.8 3.6 1.8 2.6 2 3 1.6"  stroke-dashoffset="4" opacity=".8"/>` +
    // the wheel: a plain rim, a ring of slots open to the brake, a deep dish
    `<circle cx="${x}" cy="-69" r="43" fill="#0c0d0e"/><circle cx="${x}" cy="-69" r="41.5" fill="#4a382e"/><circle cx="${x}" cy="-69" r="40" fill="#765b4b"/>` +
    times(20, (i) => `<path d="M${x - 3.5}-105.5h7l-1.2 11q-2.3 3.4-4.6 0z" fill="#121010" transform="rotate(${i * 18} ${x} -69)"/>`) +
    `<circle cx="${x}" cy="-69" r="21.5" fill="#8b6d5a"/><circle cx="${x}" cy="-69" r="20" fill="#513d33"/>` +
    `<path d="M${x - 19}-63a20 20 0 0 0 38 0a24 24 0 0 1-38 0z" fill="#8b6d5a"/>` +
    times(6, (i) => `<circle cx="${x}" cy="-82.5" r="2.5" fill="#15100e" transform="rotate(${i * 60 + 30} ${x} -69)"/>`) +
    `<circle cx="${x}" cy="-69" r="9" fill="#2a201b"/><circle cx="${x}" cy="-70" r="8.2" fill="#6b5244"/>` +
    `<path d="M${x - 37}-84a40 40 0 0 1 30-24" fill="none" stroke="#b08c72" stroke-width="2.4" stroke-linecap="round"/>`;

  return (
    `<ellipse cx="418" cy="1" rx="424" ry="13" fill="#0c1316" opacity=".65"/>` +
    // everything above the axles rides a few inches over stock
    `<g transform="translate(0 -13)">` +
    // underneath
    fill("150 92L640 92L640 46L560 40L250 40L150 46z", "#060809") +
    // the antenna sits on the far fender
    rule("206 240L200 322", "#0b0f10", 2) +
    // body
    fill("12 120L10 165Q10 195 21 210Q30 224 50 232Q75 242 105 247Q150 252 195 253L226 249L298 317Q318 332 360 334Q480 338 680 336L750 332Q772 322 781 304L812 243Q832 238 832 226L827 180L823 166L821 140Q820 108 803 98L726 78L560 72L245 72L72 64Q45 71 32 88L20 100Q12 108 12 120z", body) +
    // hood: a long flat top with a crease down to the lamp
    fill("22 211Q30 224 50 232Q75 242 105 247Q150 252 195 253L226 249L246 236Q205 243 160 239Q90 232 34 215z", bright) +
    fill("70 209Q130 226 246 227L250 217Q150 216 74 199z", sheen) +
    // windshield edge-on, the pillar, the cowl
    fill("229 247L299 316Q306 322 316 325L250 238z", "#6b818a") + fill("240 247L300 306L304 312L236 246z", "#a9bcc1", 'opacity=".55"') +
    fill("196 254L228 250L238 244L206 247z", "#070a0b") +
    // roof edge catching the sky
    fill("316 325Q336 333 362 334Q480 338 680 336L750 332L757 327L690 329Q480 331 366 327Q342 325 326 317z", bright) +
    // spoiler with its underside
    fill("738 334L752 333L796 328L790 319L772 313L760 322z", "#2b363b") + fill("738 334L752 333L796 328L794 325L750 328z", bright) +
    // side glass: front door, rear door and its small fixed pane, the wraparound back window
    fill("258 230Q278 252 296 270L324 300Q336 314 356 315L450 319L444 235L262 231z", seam) +
    fill("272 235Q286 254 300 270L327 299Q338 311 356 312L447 315.500L441 237z", glass) +
    fill("475 235L474 319L582 317Q592 316 597 306L632 238z", seam) +
    fill("479 238L478 316L577 314Q582 314 582 309L583 240z", glass) + fill("589 240L588 311Q592 309 595 303L626 241z", glass) +
    fill("640 318Q644 323 654 322L738 320Q752 319 759 309L791 262Q797 247 780 246L700 243Q692 243 687 250z", seam) +
    fill("645 317Q648 319 655 319L737 317Q750 316 756 307L787 261Q791 250 779 249L701 246Q694 246 690 252z", glass) +
    fill("300 236L358 312L396 314L340 237zM479 268L512 315L540 315L482 238L479 238zM694 247L730 317L752 312L716 247z", "#6d858f", 'opacity=".42"') +
    // chrome-free belt line, and the light that runs along the shoulder
    rule("262 232L446 235M474 236L636 240", "#3d4a50", 2.4) +
    fill("254 224L640 231L812 240L829 235L830 226L640 218L254 211z", sheen) +
    fill("254 224L640 231L812 240L829 235L829 232L640 226.500L254 219z", bright, 'opacity=".7"') +
    // street reflected in the doors
    fill("262 178L452 182L460 172L548 174L566 158L574 140L262 134z", low) +
    fill("262 178L452 182L460 172L548 174L566 158L568 153L546 166L458 164L450 174L262 170z", sheen, 'opacity=".8"') +
    rule("268 112L556 115", sheen, 2) +
    // seams: front door, middle, the back door following the wheel opening
    rule("258 231Q252 222 253 200L254 120L262 90", seam, 2.6) + rule("463 326L461 236L457 160L456 90", seam, 2.6) +
    rule("600 322Q612 312 620 296L642 242Q650 224 650 206L648 176", seam, 2.6) +
    // fuel door
    `<rect x="739" y="-203" width="31" height="29" rx="5" fill="none" stroke="${seam}" stroke-width="2"/><path d="M742-172.500h25" stroke="${sheen}" stroke-width="1.6"/>` +
    // handles: chrome bar over a dark cup, key lock on the front one
    [[408, 201], [580, 205]].map(([x, h], i) =>
      `<ellipse cx="${x + 24}" cy="${n(-h * 0.92)}" rx="25" ry="8.500" fill="${seam}"/><path d="M${x + 6} ${n(-h * 0.92 + 8)}q18 4 36 0" stroke="${sheen}" stroke-width="1.6" fill="none"/>` +
      `<rect x="${x}" y="${n(-h * 0.92 - 4.5)}" width="48" height="7.500" rx="3.700" fill="${chrome}"/><rect x="${x + 2}" y="${n(-h * 0.92 - 4)}" width="44" height="2.500" rx="1.200" fill="#fff" opacity=".7"/>` +
      (i ? "" : `<circle cx="${x + 42}" cy="${n(-h * 0.92 - 0.8)}" r="1.900" fill="#6f7a7a"/>`)).join("") +
    // lower body, sill and the chrome strip along the doors
    fill("254 82L566 82L562 72L250 72z", low) + fill("262 90L452 91L452 87L262 86zM460 91L543 92L541 88L460 87z", chrome) +
    arch(FRONT) + arch(REAR) +
    // headlamp: clear on top, amber low at the back
    fill("22 208Q44 214 71 213L68 196Q62 180 50 172L26 177Q19 192 22 208z", "#cfd3c4") +
    fill("23 207Q44 213 70 212L69 205Q46 206 23 200z", "#f3f3e6") +
    fill("40 200Q54 203 67 201L66 194Q60 181 50 174L38 177Q35 190 40 200z", "#dd7430") + fill("40 200Q54 203 67 201L66 196Q52 197 39 194z", "#f0a05c") +
    rule("24 176L50 171Q63 180 69 197", seam, 2) +
    // front bumper: fog lamp seen from the side, chrome trim, chin
    fill("10 158L19 154Q28 138 29 122L20 116L12 122z", low) + fill("14 146L21 142L26 126L17 124z", chrome) +
    fill("34 111L64 108L62 103L38 105z", chrome) + rule("30 116Q36 136 74 146", seam, 2) + rule("22 100Q40 96 70 92", sheen, 2) +
    // rear bumper, its crease and the seam above it
    fill("714 136L821 143L821 134Q820 128 814 126L720 118z", sheen) + fill("714 136L821 143L821 139L716 132z", bright) + rule("716 138L822 145", seam, 2.4) +
    fill("727 90L806 104Q814 108 818 118L820 128Q820 108 803 98L728 78L728 90z", "#07090a") + rule("731 91L804 105", sheen, 1.8) +
    // tail lamp: red over clear, wrapping round
    fill("786 236L826 236Q833 234 832 226L829 206L794 207Q786 220 786 236z", "#a8242b") +
    fill("787 234L826 234L829 226L788 226z", "#dd5a5c") + rule("790 217L830 217", "#7c161d", 1.6) +
    fill("794 207L829 206L826 182L820 179Q804 190 794 207z", "#d8cfc4") + fill("797 204L828 203L827 197L801 198z", "#fff", 'opacity=".6"') +
    // raised silver roof rail on wide feet
    fill("438 335Q452 348 470 348L716 347Q732 346 746 332L722 334L708 338L496 339L478 336z", "#98a5a8") +
    fill("438 335Q452 348 470 348L716 347L730 343L472 344Q458 343 446 336z", "#e2e8e5") +
    // mirror with its turn signal
    fill("270 244Q268 264 288 265L308 262Q317 259 316 248L313 233Q296 228 276 232z", "#0a0d0f") + fill("273 252Q276 264 290 264L308 261L311 254Q292 257 273 250z", bright) +
    fill("288 248L312 249L311 242L289 242z", chrome) + fill("262 231L276 236L280 230L262 229z", seam) +
    // running board: black tread, polished edge, rounded ends
    `<rect x="258" y="-57" width="300" height="16" rx="7" fill="#0b0e10"/><rect x="262" y="-57" width="292" height="3.500" rx="1.700" fill="${sheen}"/>` +
    `<rect x="276" y="-50" width="264" height="8" fill="${chrome}"/><rect x="276" y="-50" width="264" height="2.500" fill="#f4f7f4"/><rect x="276" y="-44" width="264" height="2" fill="#7f8b8b"/>` +
    `</g>` +
    wheel(FRONT) + wheel(REAR)
  );
})();
