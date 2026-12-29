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
    box(x + 8, y + 9, w - 16, h - 16, GLASS) +
    times(Math.floor((h * blinds) / 8), (i) => box(x + 8, y + 12 + i * 8, w - 16, 4.6, "var(--blind)")) +
    poly([[x + w - 8, mid + 8], [x + w - 8, y + h - 34], [x + 8 + w * 0.3, y + h - 7], [x + 8, y + h - 7], [x + 8, y + h - 40]], "var(--sky-in-glass)") +
    box(x + 5, mid, w - 10, 8, TRIM) +
    box(x + 5, mid + 8, w - 10, 3, SHADE) +
    box(x + 8, y + 9, w - 16, 6, SHADE)
  );
};

// ---------------------------------------------------------------- the bay

const BAY = { mid: 1312, front: 136, side: 224, drop: 30 };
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
/** A shape on an angled side, from a to b where 0 is the front corner and 1 is the wall */
const onSide = (dir: 1 | -1, a: number, b: number, y1: number, y2: number, fill: string) => {
  const { mid, front, side, drop } = BAY;
  const x = (t: number) => mid + dir * (front + t * (side - front));
  return poly([[x(a), y1 + a * drop], [x(b), y1 + b * drop], [x(b), y2 + b * drop], [x(a), y2 + a * drop]], fill);
};
const diamond = (x: number, y: number, w: number, h: number, fill: string) =>
  poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], fill);

const bayFloor = (top: number, sill: number, panelTop: number, panelBottom: number, blinds: number) => {
  const { mid } = BAY;
  const midPanel = (panelTop + panelBottom) / 2;
  const side = (dir: 1 | -1) =>
    onSide(dir, 0.2, 0.84, top + 6, sill, DARK) +
    onSide(dir, 0.32, 0.72, top + 14, sill - 8, GLASS) +
    times(Math.floor(((sill - top) * blinds) / 8), (i) => onSide(dir, 0.32, 0.72, top + 18 + i * 8, top + 22.6 + i * 8, "var(--blind)")) +
    onSide(dir, 0.26, 0.78, (top + sill) / 2 - 4, (top + sill) / 2 + 4, TRIM) +
    onSide(dir, 0.18, 0.84, panelTop, panelBottom, PANEL) +
    onSide(dir, 0.18, 0.84, panelTop, panelTop + 4, SHADE);
  return (
    course(top - 26, panelBottom + 14 - top + 26, 0, TRIM) +
    side(-1) +
    side(1) +
    onSide(1, 0, 1, top - 26, panelBottom + 14, SHADE) +
    sash(mid - 108, top, 102, sill - top, blinds) +
    sash(mid + 6, top, 102, sill - top, blinds) +
    [mid - 132, mid + 116].map((x) => inset(x, top + 22, 14, sill - top - 34) + strip(x - 3, top + 4, 20, 9, PANEL)).join("") +
    course(sill, 11, 8, PANEL) +
    inset(mid - 116, panelTop, 232, panelBottom - panelTop) +
    diamond(mid, midPanel + 3, 62, (panelBottom - panelTop) / 2 + 2, SHADE) +
    diamond(mid, midPanel, 60, (panelBottom - panelTop) / 2, DARK) +
    diamond(mid, midPanel, 30, (panelBottom - panelTop) / 4, RED)
  );
};

const bay =
  // its shadow on the bricks
  poly([[1536, -800], [1572, -786], [1572, 6], [1536, 30]], "#000", 'opacity=".28"') +
  bayFloor(-742, -522, -486, -424, 0.95) +
  course(-410, 12, 6, TRIM) +
  course(-396, 6, 3, RED) +
  course(-388, 16, 10, PANEL) +
  bayFloor(-346, -122, -88, -10, 0.55) +
  course(-1, 14, 14, PANEL) +
  poly([[1176, 13], [1448, 13], [1548, 44], [1548, 54], [1076, 54], [1076, 44]], DARK) +
  // the bay's own little roof
  course(-800, 26, 6, TRIM) +
  course(-776, 8, 4, RED) +
  course(-822, 20, 30, PANEL) +
  course(-838, 14, 50, TRIM) +
  beads(1180, 1446, -772) +
  line("M1452-771L1532-744M1172-771L1092-744", RED_LIGHT, 4.8, 'stroke-linecap="round" stroke-dasharray="0 9"');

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
  `<circle cx="${x}" cy="${y}" r="23" fill="${LIGHT}"/><circle cx="${x}" cy="${y}" r="17" fill="${DARK}"/>` +
  star(x, y, 15);
const bracket = (x: number) =>
  box(x - 6, -972, 34, 104, SHADE) +
  `<path d="M${x - 14}-976h28v34q-1 18-6 24v42q-8 12-16 0v-42q-5-6-6-24z" fill="${TRIM}"/>` +
  `<path d="M${x - 14}-976h7v34q0 16 2 24v44l-3-2v-42q-5-6-6-24z" fill="${LIGHT}"/>` +
  `<circle cx="${x}" cy="-946" r="6" fill="${DARK}"/>` +
  box(x - 20, -984, 40, 11, PANEL);
const roofline =
  box(940, -982, 970, 118, TRIM) +
  box(940, -982, 970, 40, SHADE) +
  line("M984-938H1900", DARK, 9, 'stroke-dasharray="10 9"') +
  [1094, 1322, 1550, 1764].map((x, i) => inset(x - (i === 3 ? 78 : 88), -924, i === 3 ? 156 : 176, 48, DARK) + medallion(x, -900)).join("") +
  strip(940, -872, 972, 14, PANEL) +
  [980, 1208, 1436, 1664, 1862, 1894].map(bracket).join("") +
  box(940, -996, 988, 16, DARK) +
  poly([[940, -1024], [1946, -1024], [1930, -994], [940, -994]], TRIM) +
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
  `<circle cx="1730" cy="131" r="60" fill="${SHADE}"/><circle cx="1730" cy="127" r="60" fill="${DARK}"/><circle cx="1730" cy="127" r="48" fill="${PANEL}"/>` +
  strip(1610, 198, 240, 9, RED) +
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
    box(3110, 236, 1800, 184, "#435760") +
    box(2400, 396, 3000, 60, "#3a4b54") +
    // the lot
    poly([[1902, 446], [5400, 410], [5400, 530], [1902, 530]], "#4c585c") +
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

/** A black 2012 4Runner. Front bumper at 0, rear at 830, tires on y = 0. Wheels are stock-ish until we have photos. */
export const truck = (() => {
  const body = "#14181a";
  const wheel = (x: number) =>
    `<circle cx="${x}" cy="-72" r="72" fill="#0a0c0d"/><circle cx="${x}" cy="-72" r="70" fill="none" stroke="#24292b" stroke-width="5" stroke-dasharray="9 7"/>` +
    `<circle cx="${x}" cy="-72" r="45" fill="#24292b"/>` +
    times(6, (i) => `<path d="M${x - 7}-78l-4-36h22l-4 36z" fill="#6f797c" transform="rotate(${i * 60} ${x} -72)"/>`) +
    `<circle cx="${x}" cy="-72" r="44" fill="none" stroke="#7f898b" stroke-width="4"/><circle cx="${x}" cy="-72" r="11" fill="#3b4346"/>`;
  return (
    `<ellipse cx="415" cy="2" rx="425" ry="15" fill="#10181b" opacity=".6"/>` +
    // underneath
    box(80, -76, 660, 34, "#080a0b") + `<circle cx="152" cy="-76" r="88" fill="#080a0b"/><circle cx="635" cy="-76" r="88" fill="#080a0b"/>` +
    // body
    `<path d="M10-92L6-150Q6-196 24-206L60-218Q150-234 236-236L322-306Q334-318 356-319L664-321Q700-321 716-306L772-232Q786-222 788-196L792-132 826-122 824-78 790-64H716Q712-162 635-162T554-62H234Q230-162 152-162T72-64L30-68Q12-72 10-92z" fill="${body}"/>` +
    // sheen on the hood, shoulder and roof
    `<path d="M26-204Q150-232 238-233L250-226Q130-222 24-190z" fill="#4c5b62"/>` +
    `<path d="M30-184Q300-206 780-206L782-196Q300-196 26-172z" fill="#333e43"/>` +
    `<path d="M340-314Q350-317 664-317 694-317 706-304L690-308H350z" fill="#55656c"/>` +
    `<path d="M246-92H540L544-78H244z" fill="#2a3235"/>` +
    // glass
    `<path d="M262-236L332-300Q338-304 350-304H438V-228H262z" fill="#51666f"/><path d="M452-304H556L584-228H452z" fill="#4a5f68"/><path d="M596-304H672Q690-304 698-294L744-230H622z" fill="#43565f"/>` +
    `<path d="M300-262l42-42h40l-74 76h-42z" fill="#8398a0" opacity=".55"/><path d="M500-304h34l-68 76h-14v-20z" fill="#8398a0" opacity=".4"/>` +
    `<path d="M272-236h28v-24q-22 0-28 14z" fill="${body}"/>` +
    // roof rails
    `<path d="M370-326q6-10 18-10h262q14 0 20 10" fill="none" stroke="#6d797d" stroke-width="6" stroke-linecap="round"/><path d="M446-334v12M576-334v12" stroke="#6d797d" stroke-width="6"/>` +
    // doors and handles
    line("M258-226Q246-150 262-84M445-300V-84M590-226Q604-190 566-150", "#000", 3) +
    `<path d="M392-190h34M528-192h34" stroke="#5f6d72" stroke-width="7" stroke-linecap="round"/>` +
    // arches
    `<path d="M62-70Q60-172 152-172T244-70" fill="none" stroke="#2b3437" stroke-width="11"/><path d="M544-70Q542-172 635-172T726-70" fill="none" stroke="#2b3437" stroke-width="11"/>` +
    // lights and bumpers
    `<path d="M15-182Q34-194 78-196L66-172 13-163z" fill="#b9c6c4"/><path d="M60-194l18-2-12 24-10 1z" fill="#d58a3f"/>` +
    `<path d="M764-222Q782-218 786-190L788-142H766z" fill="#a3262c"/><path d="M772-184h14l1 16h-15z" fill="#e8b0a0"/>` +
    `<path d="M6-126H66L62-104H8z" fill="#2b3437"/><path d="M734-122H826L825-104H732z" fill="#2b3437"/>` +
    box(236, -66, 316, 11, "#394346", 'rx="5"') +
    wheel(152) + wheel(635)
  );
})();
