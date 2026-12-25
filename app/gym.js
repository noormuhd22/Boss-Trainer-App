/* B055 gym module: animated exercise demos, exercise info, strength stats, streaks, plates, sounds. */

/* ================= animation engine =================
   Side-view figure facing right in a 200×200 box, ground at y=182.
   A pose: hip [x,y], lean (deg, + leans forward, -90 lies on back to the left),
   h: hands (relative to shoulder, or {a:[x,y]} absolute), f: feet (absolute),
   kd / ed: bend direction for knees / elbows (one value or [near, far]), fv: foot vector.
   Front-view poses (front:1) use arm angle + bend for raises and flies. */
const L = { torso: 52, neck: 7, head: 10, ua: 30, fa: 28, th: 40, sh: 40 };
const GROUND = 182;
const rad = d => d * Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * t);

function ik(P, Q, l1, l2, dir) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1];
  let d = Math.hypot(dx, dy) || 0.001; const a = Math.atan2(dy, dx);
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.2);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), t = Math.acos(Math.max(-1, Math.min(1, c)));
  const j = [P[0] + l1 * Math.cos(a + dir * t), P[1] + l1 * Math.sin(a + dir * t)];
  return [j, [P[0] + d * Math.cos(a), P[1] + d * Math.sin(a)]];
}
const pick = (v, i, d) => Array.isArray(v) ? (v[i] ?? v[0]) : (v ?? d);

function solve(p) {
  const hip = p.hip, s = rad(p.lean || 0);
  const sh = [hip[0] + L.torso * Math.sin(s), hip[1] - L.torso * Math.cos(s)];
  const hd = [sh[0] + (L.neck + L.head) * Math.sin(s), sh[1] - (L.neck + L.head) * Math.cos(s)];
  const limbs = [0, 1].map(i => {
    const hh = p.h[i] ?? p.h[0], hand = hh.a ? hh.a : [sh[0] + hh[0], sh[1] + hh[1]];
    const [el, hn] = ik(sh, hand, L.ua, L.fa, pick(p.ed, i, 1));
    const ft = p.f[i] ?? p.f[0];
    const [kn, an] = ik(hip, ft, L.th, L.sh, pick(p.kd, i, -1));
    const fvv = !p.fv ? [13, 1] : Array.isArray(p.fv[0]) ? (p.fv[i] ?? p.fv[0]) : p.fv;
    return { el, hn, kn, an, toe: [an[0] + fvv[0], an[1] + fvv[1]] };
  });
  return { hip, sh, hd, limbs };
}
function mix(a, b, t) {
  if (a.front) return { front: 1, arm: lerp(a.arm, b.arm, t), bend: lerp(a.bend || 0, b.bend || 0, t) };
  const m = (x, y) => Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : (typeof x === 'object' && x) ? { a: m(x.a, y.a) } : lerp(x, y, t);
  const H = [0, 1].map(i => { const x = a.h[i] ?? a.h[0], y = b.h[i] ?? b.h[0]; return (!!x.a === !!y.a) ? m(x, y) : (t < .5 ? x : y); });
  return { ...a, hip: m(a.hip, b.hip), lean: lerp(a.lean || 0, b.lean || 0, t), h: H, f: [0, 1].map(i => m(a.f[i] ?? a.f[0], b.f[i] ?? b.f[0])), fv: a.fv && b.fv ? m(a.fv, b.fv) : (a.fv || b.fv) };
}

const C = { near: '#D4A877', far: '#7E6448', eq: '#8A8C93', eqDark: '#3A3B40', plate: '#5B5D63' };
const ln = (cls, w, col) => `<line class="${cls}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;

/* Static scenery, in figure coordinates */
const S = {
  floor: `<line x1="10" x2="190" y1="${GROUND + 1}" y2="${GROUND + 1}" stroke="${C.eqDark}" stroke-width="2"/>`,
  bench: `<rect x="36" y="124" width="118" height="9" rx="3" fill="${C.eqDark}"/><rect x="56" y="133" width="6" height="49" fill="${C.eqDark}"/><rect x="128" y="133" width="6" height="49" fill="${C.eqDark}"/>`,
  benchProne: `<rect x="44" y="134" width="118" height="9" rx="3" fill="${C.eqDark}"/><rect x="62" y="143" width="6" height="39" fill="${C.eqDark}"/><rect x="138" y="143" width="6" height="39" fill="${C.eqDark}"/>`,
  incline: `<path d="M44 74 L128 132" stroke="${C.eqDark}" stroke-width="9" stroke-linecap="round"/><rect x="104" y="132" width="40" height="8" rx="3" fill="${C.eqDark}"/><rect x="118" y="140" width="6" height="42" fill="${C.eqDark}"/>`,
  seat: `<rect x="70" y="134" width="48" height="9" rx="3" fill="${C.eqDark}"/><rect x="90" y="143" width="7" height="39" fill="${C.eqDark}"/>`,
  seatBack: `<rect x="70" y="134" width="48" height="9" rx="3" fill="${C.eqDark}"/><rect x="90" y="143" width="7" height="39" fill="${C.eqDark}"/><rect x="66" y="70" width="8" height="66" rx="3" fill="${C.eqDark}"/>`,
  pullbar: `<line x1="60" x2="150" y1="14" y2="14" stroke="${C.eq}" stroke-width="5" stroke-linecap="round"/>`,
  dipbars: `<line x1="70" x2="140" y1="100" y2="100" stroke="${C.eq}" stroke-width="5" stroke-linecap="round"/><line x1="76" x2="76" y1="100" y2="182" stroke="${C.eqDark}" stroke-width="4"/><line x1="134" x2="134" y1="100" y2="182" stroke="${C.eqDark}" stroke-width="4"/>`,
  padHigh: `<rect x="118" y="108" width="26" height="10" rx="5" fill="${C.eqDark}"/>`,
  boxLow: `<rect x="34" y="140" width="40" height="42" rx="4" fill="${C.eqDark}"/>`,
  boxLeft: `<rect x="22" y="128" width="62" height="10" rx="3" fill="${C.eqDark}"/><rect x="40" y="138" width="7" height="44" fill="${C.eqDark}"/>`,
  rowBench: `<rect x="124" y="120" width="60" height="9" rx="3" fill="${C.eqDark}"/><rect x="150" y="129" width="6" height="53" fill="${C.eqDark}"/>`,
  pressSeat: `<path d="M24 104 L76 150" stroke="${C.eqDark}" stroke-width="9" stroke-linecap="round"/><rect x="60" y="150" width="34" height="8" rx="3" fill="${C.eqDark}"/>`,
  extSeat: `<rect x="56" y="134" width="74" height="9" rx="3" fill="${C.eqDark}"/><rect x="52" y="76" width="8" height="66" rx="3" fill="${C.eqDark}"/><rect x="88" y="143" width="7" height="39" fill="${C.eqDark}"/>`,
  rail: `<line x1="40" x2="196" y1="166" y2="166" stroke="${C.eqDark}" stroke-width="4"/><rect x="176" y="146" width="16" height="22" rx="3" fill="${C.eqDark}"/>`,
  rowFoot: `<rect x="150" y="150" width="8" height="32" rx="2" fill="${C.eqDark}"/><rect x="186" y="120" width="10" height="62" rx="2" fill="${C.eqDark}"/>`,
  tread: `<path d="M24 184 L184 176" stroke="${C.eqDark}" stroke-width="6" stroke-linecap="round"/><line x1="170" x2="160" y1="176" y2="96" stroke="${C.eqDark}" stroke-width="4"/>`,
  bike: `<circle cx="110" cy="158" r="22" fill="none" stroke="${C.eqDark}" stroke-width="3"/><path d="M92 104 L110 158 L150 98" stroke="${C.eqDark}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="80" y="100" width="24" height="7" rx="3" fill="${C.eqDark}"/><line x1="110" x2="96" y1="158" y2="182" stroke="${C.eqDark}" stroke-width="4"/><line x1="110" x2="128" y1="158" y2="182" stroke="${C.eqDark}" stroke-width="4"/>`,
  mat: `<rect x="20" y="180" width="170" height="4" rx="2" fill="${C.eqDark}"/>`,
};

/* Patterns. eq: bb (barbell plate at hands), db (dumbbells), db1 (near hand only), cable [x,y] anchor, plat (leg-press platform at feet) */
const SF = [[103, 180], [99, 180]];
const P = {
  squat: { eq: 'bb', sc: 'floor', p: [{ hip: [100, 100], lean: 4, h: [[-9, 3]], f: SF }, { hip: [78, 136], lean: 40, h: [[-9, 3]], f: SF }] },
  frontsquat: { eq: 'bb', sc: 'floor', p: [{ hip: [100, 100], lean: 2, h: [[13, 4]], f: SF, ed: -1 }, { hip: [82, 138], lean: 26, h: [[13, 4]], f: SF, ed: -1 }] },
  goblet: { eq: 'db', sc: 'floor', p: [{ hip: [100, 100], lean: 3, h: [[12, 16]], f: SF }, { hip: [82, 138], lean: 24, h: [[12, 16]], f: SF }] },
  deadlift: { eq: 'bb', r: 20, sc: 'floor', p: [{ hip: [84, 136], lean: 50, h: [[0, 57]], f: [[106, 180], [102, 180]] }, { hip: [100, 100], lean: 0, h: [[3, 57]], f: [[106, 180], [102, 180]] }] },
  rdl: { eq: 'bb', sc: 'floor', p: [{ hip: [100, 100], lean: 0, h: [[3, 57]], f: SF }, { hip: [88, 106], lean: 70, h: [[0, 57]], f: SF }] },
  bench: { eq: 'bb', sc: 'bench', p: [{ hip: [124, 118], lean: -90, h: [[0, -56]], f: [[156, 180], [150, 180]], ed: -1 }, { hip: [124, 118], lean: -90, h: [[5, -16]], f: [[156, 180], [150, 180]], ed: -1 }] },
  incline: { eq: 'db', sc: 'incline', p: [{ hip: [116, 126], lean: -56, h: [[16, -54]], f: [[160, 180], [154, 180]], ed: -1 }, { hip: [116, 126], lean: -56, h: [[8, -16]], f: [[160, 180], [154, 180]], ed: -1 }] },
  pushup: { sc: 'floor', p: [{ hip: [104, 140], lean: -74, h: [{ a: [56, 180] }, { a: [52, 180] }], f: [[176, 180], [172, 180]], fv: [6, 2], ed: -1 }, { hip: [104, 157], lean: -81, h: [{ a: [56, 180] }, { a: [52, 180] }], f: [[176, 180], [172, 180]], fv: [6, 2], ed: -1 }] },
  ohp: { eq: 'bb', sc: 'floor', p: [{ hip: [100, 100], lean: -2, h: [[12, -2]], f: SF, ed: -1 }, { hip: [100, 100], lean: -3, h: [[2, -58]], f: SF, ed: -1 }] },
  seatpress: { eq: 'db', sc: 'seatBack', p: [{ hip: [86, 130], lean: -2, h: [[12, -4]], f: [[132, 180], [128, 180]], ed: -1 }, { hip: [86, 130], lean: -2, h: [[2, -58]], f: [[132, 180], [128, 180]], ed: -1 }] },
  row: { eq: 'bb', sc: 'floor', p: [{ hip: [90, 112], lean: 62, h: [[0, 56]], f: SF }, { hip: [90, 112], lean: 60, h: [[-24, 24]], f: SF }] },
  dbrow: { eq: 'db1', sc: 'rowBench', p: [{ hip: [84, 104], lean: 78, h: [[0, 54], { a: [150, 120] }], f: [[96, 180], [70, 180]] }, { hip: [84, 104], lean: 76, h: [[-24, 16], { a: [150, 120] }], f: [[96, 180], [70, 180]] }] },
  cablerow: { eq: 'handle', cable: [192, 152], sc: 'rowFoot', p: [{ hip: [72, 168], lean: 22, h: [[50, 14]], f: [[150, 166], [146, 166]], fv: [4, -10] }, { hip: [72, 168], lean: -10, h: [[20, 26]], f: [[150, 166], [146, 166]], fv: [4, -10] }] },
  rower: { eq: 'handle', cable: [184, 152], sc: 'rail', p: [{ hip: [112, 156], lean: 26, h: [[40, 18]], f: [[168, 160], [164, 160]], fv: [3, -10] }, { hip: [72, 156], lean: -18, h: [[18, 24]], f: [[168, 160], [164, 160]], fv: [3, -10] }] },
  pulldown: { eq: 'handle', cable: [106, -10], sc: 'seat', st: 'padHigh', p: [{ hip: [94, 132], lean: -6, h: [{ a: [108, 22] }, { a: [102, 22] }], f: [[140, 180], [136, 180]] }, { hip: [94, 132], lean: -12, h: [{ a: [110, 82] }, { a: [104, 82] }], f: [[140, 180], [136, 180]] }] },
  pullup: { sc: 'pullbar', p: [{ hip: [100, 126], lean: -2, h: [{ a: [108, 16] }, { a: [100, 16] }], f: [[92, 200], [96, 200]], kd: 1 }, { hip: [100, 96], lean: -4, h: [{ a: [108, 16] }, { a: [100, 16] }], f: [[90, 172], [94, 172]], kd: 1 }] },
  facepull: { eq: 'handle', cable: [196, 44], sc: 'floor', p: [{ hip: [96, 100], lean: -6, h: [[54, 4]], f: [[100, 180], [92, 180]] }, { hip: [96, 100], lean: -8, h: [[14, -12]], f: [[100, 180], [92, 180]], ed: -1 }] },
  curl: { eq: 'db', sc: 'floor', p: [{ hip: [100, 100], lean: 0, h: [[2, 57]], f: SF }, { hip: [100, 100], lean: -2, h: [[12, 6]], f: SF }] },
  bbcurl: { eq: 'bb', r: 13, sc: 'floor', p: [{ hip: [100, 100], lean: 0, h: [[4, 57]], f: SF }, { hip: [100, 100], lean: -3, h: [[13, 6]], f: SF }] },
  pushdown: { eq: 'handle', cable: [128, -10], sc: 'floor', p: [{ hip: [98, 100], lean: 10, h: [[18, 24]], f: SF }, { hip: [98, 100], lean: 10, h: [[8, 56]], f: SF }] },
  ohext: { eq: 'db', sc: 'floor', p: [{ hip: [100, 100], lean: -2, h: [[-8, -28]], f: SF, ed: -1 }, { hip: [100, 100], lean: -2, h: [[2, -58]], f: SF, ed: -1 }] },
  dips: { sc: 'dipbars', p: [{ hip: [100, 98], lean: 2, h: [{ a: [104, 100] }, { a: [98, 100] }], f: [[80, 150], [84, 150]], kd: 1 }, { hip: [96, 128], lean: 14, h: [{ a: [104, 100] }, { a: [98, 100] }], f: [[76, 178], [80, 178]], kd: 1 }] },
  lunge: { eq: 'db', sc: 'floor', p: [{ hip: [100, 100], lean: 0, h: [[2, 57]], f: SF }, { hip: [99, 130], lean: 2, h: [[2, 57]], f: [[134, 180], [64, 180]], fv: [[13, 1], [6, 2]] }] },
  bulgarian: { eq: 'db', sc: 'boxLow', p: [{ hip: [100, 108], lean: 4, h: [[2, 57]], f: [[124, 180], [58, 136]], fv: [[13, 1], [-12, 2]] }, { hip: [96, 134], lean: 10, h: [[2, 57]], f: [[124, 180], [58, 136]], fv: [[13, 1], [-12, 2]] }] },
  legpress: { eq: 'plat', sc: 'pressSeat', p: [{ hip: [76, 150], lean: -50, h: [{ a: [82, 154] }], f: [[140, 102], [136, 106]], fv: [8, -8], kd: 1 }, { hip: [76, 150], lean: -50, h: [{ a: [82, 154] }], f: [[110, 116], [106, 120]], fv: [8, -8], kd: 1 }] },
  legext: { sc: 'extSeat', p: [{ hip: [82, 128], lean: -6, h: [{ a: [96, 136] }], f: [[124, 172], [120, 172]], kd: 1, fv: [10, -6] }, { hip: [82, 128], lean: -8, h: [{ a: [96, 136] }], f: [[160, 116], [156, 118]], kd: 1, fv: [6, -12] }] },
  legcurl: { sc: 'benchProne', p: [{ hip: [114, 126], lean: -90, h: [{ a: [48, 136] }], f: [[190, 126], [186, 128]], fv: [6, 8] }, { hip: [114, 126], lean: -90, h: [{ a: [48, 136] }], f: [[132, 86], [130, 90]], kd: 1, fv: [10, -4] }] },
  hipthrust: { eq: 'bb', r: 14, sc: 'boxLeft', p: [{ hip: [110, 166], lean: -78, h: [{ a: [108, 152] }], f: [[150, 180], [146, 180]] }, { hip: [116, 132], lean: -96, h: [{ a: [114, 118] }], f: [[150, 180], [146, 180]] }] },
  calf: { eq: 'db', sc: 'floor', p: [{ hip: [100, 100], lean: 0, h: [[2, 57]], f: [[102, 180], [98, 180]], fv: [13, 1] }, { hip: [100, 91], lean: 0, h: [[2, 57]], f: [[104, 171], [100, 171]], fv: [9, 10] }] },
  plank: { sc: 'mat', p: [{ hip: [104, 150], lean: -76, h: [{ a: [82, 180] }, { a: [78, 180] }], f: [[178, 180], [174, 180]], fv: [6, 2], ed: -1 }, { hip: [104, 146], lean: -74, h: [{ a: [82, 180] }, { a: [78, 180] }], f: [[178, 180], [174, 180]], fv: [6, 2], ed: -1 }], t: 1600 },
  legraise: { sc: 'pullbar', p: [{ hip: [100, 126], lean: 0, h: [{ a: [104, 16] }, { a: [98, 16] }], f: [[100, 204], [96, 204]] }, { hip: [104, 122], lean: -8, h: [{ a: [104, 16] }, { a: [98, 16] }], f: [[180, 112], [176, 116]], fv: [6, -10] }] },
  cablecrunch: { eq: 'handle', cable: [118, -10], sc: 'mat', p: [{ hip: [100, 134], lean: 16, h: [[6, 4]], f: [[60, 180], [56, 180]], fv: [-10, 0] }, { hip: [100, 134], lean: 72, h: [[4, 10]], f: [[60, 180], [56, 180]], fv: [-10, 0] }] },
  crunch: { sc: 'mat', p: [{ hip: [116, 170], lean: -92, h: [[-8, -8]], f: [[154, 180], [150, 180]] }, { hip: [116, 170], lean: -60, h: [[-8, -8]], f: [[154, 180], [150, 180]] }] },
  walk: { eq: 'db', sc: 'floor', t: 520, hold: 0, p: [
    { hip: [100, 102], lean: 2, h: [[0, 57]], f: [[118, 180], [84, 179]], fv: [[13, 1], [11, -4]] },
    { hip: [100, 99], lean: 2, h: [[0, 57]], f: [[104, 180], [102, 170]], fv: [[13, 1], [12, 2]] },
    { hip: [100, 102], lean: 2, h: [[0, 57]], f: [[84, 179], [118, 180]], fv: [[11, -4], [13, 1]] },
    { hip: [100, 99], lean: 2, h: [[0, 57]], f: [[102, 170], [104, 180]], fv: [[12, 2], [13, 1]] }] },
  treadmill: { sc: 'tread', t: 520, hold: 0, p: [
    { hip: [100, 100], lean: 6, h: [[14, 52], [-14, 52]], f: [[120, 179], [84, 182]], fv: [[13, -2], [11, -4]] },
    { hip: [100, 97], lean: 6, h: [[2, 56], [2, 56]], f: [[104, 180], [102, 170]], fv: [[13, 1], [12, 2]] },
    { hip: [100, 100], lean: 6, h: [[-14, 52], [14, 52]], f: [[84, 182], [120, 179]], fv: [[11, -4], [13, -2]] },
    { hip: [100, 97], lean: 6, h: [[2, 56], [2, 56]], f: [[102, 170], [104, 180]], fv: [[12, 2], [13, 1]] }] },
  bike: { sc: 'bike', t: 220, hold: 0, p: [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k / 8 * Math.PI * 2, b = a + Math.PI; return { hip: [92, 100], lean: 34, h: [{ a: [148, 100] }, { a: [144, 102] }], f: [[110 + 16 * Math.cos(a), 158 + 16 * Math.sin(a)], [110 + 16 * Math.cos(b), 158 + 16 * Math.sin(b)]], fv: [12, 2] }; }) },
  burpee: { sc: 'floor', t: 520, hold: 120, p: [
    { hip: [100, 100], lean: 0, h: [[2, 57]], f: SF },
    { hip: [86, 140], lean: 46, h: [{ a: [128, 180] }, { a: [124, 180] }], f: SF },
    { hip: [104, 140], lean: -74, h: [{ a: [56, 180] }, { a: [52, 180] }], f: [[176, 180], [172, 180]], fv: [6, 2], ed: -1 },
    { hip: [86, 140], lean: 46, h: [{ a: [128, 180] }, { a: [124, 180] }], f: SF },
    { hip: [100, 82], lean: -2, h: [[4, -56]], f: [[102, 164], [98, 164]], fv: [11, 6], ed: -1 }] },
  climber: { sc: 'floor', t: 320, hold: 0, p: [
    { hip: [104, 140], lean: -74, h: [{ a: [56, 180] }, { a: [52, 180] }], f: [[118, 166], [176, 180]], fv: [6, 2], ed: -1 },
    { hip: [104, 140], lean: -74, h: [{ a: [56, 180] }, { a: [52, 180] }], f: [[176, 180], [118, 166]], fv: [6, 2], ed: -1 }] },
  carry: { eq: 'db', sc: 'floor', t: 480, hold: 0, ref: 'walk' },
  lateral: { front: 1, eq: 'db', p: [{ front: 1, arm: 12, bend: 8 }, { front: 1, arm: 86, bend: 10 }] },
  fly: { front: 1, eq: 'cable2', p: [{ front: 1, arm: 112, bend: 18 }, { front: 1, arm: 24, bend: 22 }] },
  reardelt: { eq: 'db', sc: 'floor', p: [{ hip: [90, 108], lean: 72, h: [[0, 56]], f: SF }, { hip: [90, 108], lean: 72, h: [[-34, 34]], f: SF }] },
};
P.carry.p = P.walk.p;

function frontSVG(pat, pose) {
  const cx = 100, shY = 48, hipY = 100, a = rad(pose.arm), b = rad(pose.arm - (pose.bend || 0));
  const arm = sgn => { const sx = cx + sgn * 19, e = [sx + sgn * L.ua * Math.sin(a), shY + L.ua * Math.cos(a)], h = [e[0] + sgn * L.fa * Math.sin(b), e[1] + L.fa * Math.cos(b)]; return { s: [sx, shY], e, h }; };
  const A = arm(-1), B = arm(1);
  const seg = (p, q, w, c) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  let s = S.floor;
  if (pat.eq === 'cable2') s += `<circle cx="16" cy="18" r="5" fill="${C.eqDark}"/><circle cx="184" cy="18" r="5" fill="${C.eqDark}"/>` + seg([16, 18], A.h, 1.5, C.eq) + seg([184, 18], B.h, 1.5, C.eq);
  s += seg([cx - 10, hipY], [cx - 12, 180], 9, C.near) + seg([cx + 10, hipY], [cx + 12, 180], 9, C.near);
  s += seg([cx - 12, 180], [cx - 22, 181], 7, C.near) + seg([cx + 12, 180], [cx + 22, 181], 7, C.near);
  s += `<path d="M${cx - 19} ${shY} L${cx + 19} ${shY} L${cx + 11} ${hipY} L${cx - 11} ${hipY} Z" fill="${C.near}" stroke="${C.near}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<circle cx="${cx}" cy="${shY - L.neck - L.head + 2}" r="${L.head}" fill="${C.near}"/>`;
  for (const m of [A, B]) { s += seg(m.s, m.e, 8, C.near) + seg(m.e, m.h, 7, C.near); if (pat.eq === 'db') s += `<rect x="${(m.h[0] - 9).toFixed(1)}" y="${(m.h[1] - 4).toFixed(1)}" width="18" height="8" rx="3" fill="${C.eq}"/>`; else s += `<circle cx="${m.h[0].toFixed(1)}" cy="${m.h[1].toFixed(1)}" r="4" fill="${C.eq}"/>`; }
  return s;
}

function sideSVG(pat, pose) {
  const k = solve(pose), seg = (p, q, w, c) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const limb = (m, c) => seg(k.hip, m.kn, 10, c) + seg(m.kn, m.an, 9, c) + seg(m.an, m.toe, 7, c);
  const arm = (m, c) => seg(k.sh, m.el, 8, c) + seg(m.el, m.hn, 7, c);
  const n = k.limbs[0], f = k.limbs[1];
  let back = (S[pat.sc] || '') + (pat.st ? S[pat.st] : ''), front = '';
  if (pat.cable) back += `<circle cx="${pat.cable[0]}" cy="${Math.max(pat.cable[1], 6)}" r="5" fill="${C.eqDark}"/>` + seg([pat.cable[0], Math.max(pat.cable[1], 6)], n.hn, 1.6, C.eq);
  if (pat.eq === 'plat') { const t = n.toe, an = n.an, dx = t[0] - an[0], dy = t[1] - an[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; back += seg([an[0] - ux * 22 + 3, an[1] - uy * 22 - 1], [t[0] + ux * 16 + 3, t[1] + uy * 16 - 1], 7, C.eq) + seg([an[0] + 6, an[1] + 2], [200, an[1] + 30], 3, C.eqDark); }
  const bbR = pat.r || 15;
  if (pat.eq === 'bb') front += `<circle cx="${n.hn[0].toFixed(1)}" cy="${n.hn[1].toFixed(1)}" r="${bbR}" fill="${C.plate}" stroke="${C.eqDark}" stroke-width="2"/><circle cx="${n.hn[0].toFixed(1)}" cy="${n.hn[1].toFixed(1)}" r="3" fill="${C.eq}"/>`;
  if (pat.eq === 'db' || pat.eq === 'db1') { back += pat.eq === 'db' ? `<rect x="${(f.hn[0] - 8).toFixed(1)}" y="${(f.hn[1] - 4).toFixed(1)}" width="16" height="8" rx="3" fill="${C.eqDark}"/>` : ''; front += `<rect x="${(n.hn[0] - 9).toFixed(1)}" y="${(n.hn[1] - 4.5).toFixed(1)}" width="18" height="9" rx="3" fill="${C.eq}"/>`; }
  if (pat.eq === 'handle') front += `<circle cx="${n.hn[0].toFixed(1)}" cy="${n.hn[1].toFixed(1)}" r="4" fill="${C.eq}"/>`;
  const body = limb(f, C.far) + arm(f, C.far) + seg(k.hip, k.sh, 13, C.near) + `<circle cx="${k.hd[0].toFixed(1)}" cy="${k.hd[1].toFixed(1)}" r="${L.head}" fill="${C.near}"/>` + limb(n, C.near) + arm(n, C.near);
  return back + body + front;
}

const frame = (pat, pose) => pat.front ? frontSVG(pat, pose) : sideSVG(pat, pose);

/* Running animations, one loop for all */
const live = new Set(); let raf = 0;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(now) {
  raf = 0;
  for (const a of live) {
    if (!a.el.isConnected) { live.delete(a); continue; }
    if (document.hidden) continue;
    const pat = a.pat, n = pat.p.length, T = pat.t || 1000, H = pat.hold ?? 260, seg = T + H;
    const two = n === 2, total = two ? seg * 2 : seg * n;
    let t = ((now - a.t0) % total + total) % total, i = Math.floor(t / seg), u = Math.min(1, (t - i * seg) / T);
    const A = pat.p[i % n], B = pat.p[(i + 1) % n];
    a.g.innerHTML = frame(pat, mix(A, B, pat.t && pat.t < 600 ? u : ease(u)));
  }
  if (live.size) raf = requestAnimationFrame(loop);
}

/* ================= exercise library ================= */
const INFO = {
  squat: ['Quads, glutes, core', ['Bar on your upper back, feet shoulder-width, brace your core.', 'Sit down and back until your thighs are at least parallel.', 'Drive up through your whole foot, chest tall.']],
  frontsquat: ['Quads, glutes, upper back', ['Bar resting on the front of your shoulders, elbows high.', 'Sit straight down, keeping your torso upright.', 'Stand up hard without letting your elbows drop.']],
  goblet: ['Quads, glutes, core', ['Hold one dumbbell close to your chest.', 'Squat down between your heels, elbows inside your knees.', 'Push the floor away to stand.']],
  deadlift: ['Glutes, hamstrings, back', ['Bar over mid-foot, grip just outside your knees.', 'Brace, pull the slack out, keep the bar against your legs.', 'Push the floor away until you stand tall, then lower with control.']],
  rdl: ['Hamstrings, glutes', ['Stand tall holding the bar, soft knees.', 'Push your hips back, bar sliding down your thighs.', 'Feel the hamstring stretch, then squeeze your glutes to stand.']],
  bench: ['Chest, front delts, triceps', ['Shoulder blades pinned, feet planted, slight arch.', 'Lower the bar to your mid-chest with control.', 'Press up and slightly back to lockout.']],
  incline: ['Upper chest, front delts', ['Bench at 30–45°, dumbbells at chest height.', 'Press up until your arms are straight above your chest.', 'Lower slowly until you feel a stretch.']],
  pushup: ['Chest, triceps, core', ['Hands under your shoulders, body in one straight line.', 'Lower your chest to just above the floor.', 'Push back up without letting your hips sag.']],
  ohp: ['Shoulders, triceps', ['Bar at your collarbone, squeeze glutes and core.', 'Press straight up, moving your head back out of the way.', 'Lock out overhead, then lower to your chin.']],
  seatpress: ['Shoulders, triceps', ['Sit tall against the pad, weights at shoulder height.', 'Press up until your arms are straight.', 'Lower under control to ear level.']],
  row: ['Lats, mid back, biceps', ['Hinge forward with a flat back, arms hanging.', 'Pull the bar to your lower ribs, elbows back.', 'Lower slowly, keep your torso still.']],
  dbrow: ['Lats, mid back', ['One hand and knee on the bench, back flat.', 'Pull the dumbbell to your hip.', 'Lower all the way for a full stretch.']],
  cablerow: ['Mid back, lats', ['Sit tall, feet on the plate, arms reaching forward.', 'Pull the handle to your belly, chest up.', 'Squeeze your shoulder blades, then reach forward again.']],
  rower: ['Full body, cardio', ['Push with your legs first.', 'Then lean back and pull the handle to your chest.', 'Return arms, body, then legs. Keep a steady rhythm.']],
  pulldown: ['Lats, biceps', ['Thighs under the pad, wide grip.', 'Pull the bar to your upper chest, elbows down.', 'Let it rise slowly until your arms are straight.']],
  pullup: ['Lats, biceps, grip', ['Hang from the bar, shoulders engaged.', 'Pull until your chin clears the bar.', 'Lower all the way with control.']],
  facepull: ['Rear delts, upper back', ['Rope at face height, step back to tension.', 'Pull to your face, elbows high, hands apart.', 'Hold a moment, then return slowly.']],
  curl: ['Biceps', ['Elbows tucked at your sides.', 'Curl the weight up without swinging.', 'Lower slowly all the way down.']],
  bbcurl: ['Biceps', ['Hold the bar shoulder-width, elbows at your sides.', 'Curl up to your chest, no swinging.', 'Lower under control.']],
  pushdown: ['Triceps', ['Elbows pinned to your sides.', 'Push down until your arms are straight.', 'Let it come up to chest height, slowly.']],
  ohext: ['Triceps (long head)', ['Hold the weight behind your head, elbows up.', 'Straighten your arms overhead.', 'Lower slowly behind your head.']],
  dips: ['Chest, triceps', ['Support yourself on straight arms.', 'Lower until your shoulders are just below your elbows.', 'Press back up to lockout.']],
  lunge: ['Quads, glutes', ['Step forward into a long stride.', 'Drop your back knee toward the floor.', 'Drive through the front heel to the next step.']],
  bulgarian: ['Quads, glutes', ['Back foot on a bench, front foot well forward.', 'Lower straight down until your back knee nearly touches.', 'Drive up through your front heel.']],
  legpress: ['Quads, glutes', ['Feet shoulder-width on the platform.', 'Lower until your knees come close to your chest.', 'Press back up without locking your knees.']],
  legext: ['Quads', ['Pad on your lower shins, sit back.', 'Straighten your legs and squeeze at the top.', 'Lower slowly.']],
  legcurl: ['Hamstrings', ['Pad just above your heels.', 'Curl your heels toward your glutes.', 'Lower slowly to straight.']],
  hipthrust: ['Glutes', ['Upper back on the bench, bar over your hips.', 'Drive your hips up until your body is flat.', 'Squeeze your glutes, then lower.']],
  calf: ['Calves', ['Stand tall, balls of your feet planted.', 'Rise up as high as you can.', 'Lower slowly for a full stretch.']],
  plank: ['Core', ['Forearms under shoulders, body in a straight line.', 'Squeeze glutes and brace your stomach.', 'Breathe steadily and hold.']],
  legraise: ['Lower abs, hip flexors', ['Hang from the bar, no swinging.', 'Raise your legs as high as you can.', 'Lower slowly.']],
  cablecrunch: ['Abs', ['Kneel, rope beside your head.', 'Crunch down, bringing your elbows toward your knees.', 'Rise back up with control.']],
  crunch: ['Abs', ['Lie with knees bent, hands by your head.', 'Curl your shoulders off the floor.', 'Lower slowly.']],
  walk: ['Cardio, legs', ['Walk tall, steady pace.', 'Swing your arms naturally.', 'Keep breathing easy.']],
  treadmill: ['Cardio, glutes, calves', ['Set the incline and a brisk pace.', 'Walk tall without holding the rails.', 'Keep breathing steady.']],
  bike: ['Cardio, legs', ['Seat at hip height.', 'Pedal smoothly in circles.', 'Mix hard and easy intervals.']],
  burpee: ['Full body, cardio', ['Squat down, hands to the floor.', 'Jump your feet back to a plank.', 'Jump your feet in and jump up.']],
  climber: ['Core, cardio', ['Start in a high plank.', 'Drive one knee toward your chest.', 'Switch legs quickly.']],
  carry: ['Grip, core, traps', ['Heavy dumbbells at your sides.', 'Walk tall with short, quick steps.', 'Keep your shoulders back.']],
  lateral: ['Side delts', ['Dumbbells at your sides, slight bend in the elbows.', 'Raise your arms out to shoulder height.', 'Lower slowly.']],
  fly: ['Chest', ['Handles out wide, slight bend in the elbows.', 'Bring your hands together in front of you.', 'Open back up slowly.']],
  reardelt: ['Rear delts, upper back', ['Hinge forward, dumbbells hanging.', 'Raise your arms out and back.', 'Lower slowly.']],
};
const MAP = [
  [/front squat/, 'frontsquat'], [/goblet/, 'goblet'], [/bulgarian|split squat/, 'bulgarian'], [/hack|squat/, 'squat'],
  [/romanian|rdl|stiff/, 'rdl'], [/deadlift/, 'deadlift'], [/hip thrust|glute bridge/, 'hipthrust'],
  [/leg press/, 'legpress'], [/leg ext/, 'legext'], [/leg curl|hamstring curl/, 'legcurl'], [/calf/, 'calf'], [/lunge/, 'lunge'],
  [/incline/, 'incline'], [/push-?up/, 'pushup'], [/bench|chest press/, 'bench'], [/fly|pec deck|crossover/, /rear/, 'fly'],
  [/rear delt|reverse fly/, 'reardelt'], [/lateral|side raise/, 'lateral'], [/seated.*press|shoulder press|arnold|dumbbell press/, 'seatpress'],
  [/overhead.*press|military|ohp/, 'ohp'], [/pull-?up|chin-?up/, 'pullup'], [/pulldown|pull down/, 'pulldown'],
  [/one-?arm|single-?arm|dumbbell row/, 'dbrow'], [/cable row|seated row/, 'cablerow'], [/rowing|rower|erg/, 'rower'], [/row/, 'row'],
  [/face pull/, 'facepull'], [/barbell curl|ez|preacher/, 'bbcurl'], [/curl/, 'curl'], [/pushdown|push down/, 'pushdown'],
  [/overhead.*tricep|tricep.*overhead|skull|extension/, 'ohext'], [/dip/, 'dips'], [/plank/, 'plank'], [/leg raise|knee raise/, 'legraise'],
  [/cable crunch/, 'cablecrunch'], [/crunch|sit-?up/, 'crunch'], [/farmer|carry/, 'carry'], [/treadmill|walk/, 'treadmill'],
  [/cycl|bike/, 'bike'], [/burpee/, 'burpee'], [/climber/, 'climber'], [/jog|run/, 'treadmill'],
];
export function patternOf(name) {
  const n = String(name || '').toLowerCase();
  for (const m of MAP) {
    if (m.length === 3) { if (m[0].test(n) && !m[1].test(n)) return m[2]; continue; }
    if (m[0].test(n)) return m[1];
  }
  return null;
}
export function exInfo(name) { const k = patternOf(name); return k ? { key: k, muscles: INFO[k][0], steps: INFO[k][1] } : null; }

/* Markup for an animation slot. data-anim holds the pattern; mountAnims() brings it to life. */
export function demoSVG(name, size = 200, still = false) {
  const k = patternOf(name); if (!k) return '';
  const pat = P[k];
  return `<svg class="demo" data-anim="${k}"${still ? ' data-still="1"' : ''} viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="How to do ${String(name).replace(/[<>"&]/g, '')}"><g>${frame(pat, pat.p[0])}</g></svg>`;
}
export function mountAnims(rootEl = document) {
  rootEl.querySelectorAll('svg.demo[data-anim]').forEach(el => {
    if (el.dataset.on) return; el.dataset.on = '1';
    const pat = P[el.dataset.anim]; if (!pat) return;
    if (el.dataset.still || reduce()) { el.querySelector('g').innerHTML = frame(pat, mix(pat.p[0], pat.p[1], .5)); return; }
    live.add({ el, g: el.querySelector('g'), pat, t0: performance.now() - Math.random() * 300 });
  });
  if (live.size && !raf) raf = requestAnimationFrame(loop);
}

/* ================= strength stats ================= */
export const e1rm = (kg, reps) => { kg = +kg; reps = +reps; if (!(kg > 0) || !(reps > 0)) return 0; return reps === 1 ? kg : kg * (1 + reps / 30); };
const lc = s => String(s || '').trim().toLowerCase();
const work = s => s && s.done && !s.w;
/* history of one exercise across workouts, oldest first */
export function history(dones, name) {
  const out = [];
  for (const d of dones || []) {
    const e = (d.ex || []).find(x => lc(x.n) === lc(name)); if (!e) continue;
    const sets = (e.sets || []).filter(work); if (!sets.length) continue;
    let best = 0, top = null, vol = 0;
    for (const s of sets) { const v = e1rm(s.kg, s.reps); vol += (+s.kg || 0) * (+s.reps || 0); if (v > best) { best = v; top = s; } }
    out.push({ date: d.date, e1rm: Math.round(best * 10) / 10, top, vol: Math.round(vol), sets });
  }
  return out.sort((a, b) => a.date < b.date ? -1 : 1);
}
/* personal records per exercise */
export function records(dones) {
  const names = new Map();
  for (const d of dones || []) for (const e of d.ex || []) if ((e.sets || []).some(work)) names.set(lc(e.n), e.n);
  return [...names.values()].map(n => {
    const h = history(dones, n); if (!h.length) return null;
    let heavy = null; for (const x of h) for (const s of x.sets) if (!heavy || +s.kg > +heavy.kg || (+s.kg === +heavy.kg && +s.reps > +heavy.reps)) heavy = { ...s, date: x.date };
    const bestE = h.reduce((a, b) => b.e1rm > a.e1rm ? b : a), first = h[0];
    return { name: n, sessions: h.length, e1rm: bestE.e1rm, e1rmDate: bestE.date, heavy, gain: h.length > 1 && first.e1rm ? Math.round((bestE.e1rm - first.e1rm) / first.e1rm * 100) : null, last: h.at(-1).date };
  }).filter(Boolean).sort((a, b) => b.sessions - a.sessions || b.e1rm - a.e1rm);
}
/* best e1RM for an exercise before a date (to spot PRs live) */
export function bestBefore(dones, name, before) { let b = 0; for (const x of history(dones, name)) if (x.date < before && x.e1rm > b) b = x.e1rm; return b; }
export const volumeOf = rec => { let v = 0; for (const e of rec.ex || []) for (const s of e.sets || []) if (work(s)) v += (+s.kg || 0) * (+s.reps || 0); return Math.round(v); };

/* ================= streaks & heatmap ================= */
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const monday = s => { const d = pd(s), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return ymd(d); };
/* weekly streak: weeks in a row where the client hit their planned days (or 2+ workouts without a plan) */
export function streak(trained, plannedInWeek, todayStr) {
  let wk = monday(todayStr), n = 0, total = 0;
  const hit = w => { let d = 0; for (let i = 0; i < 7; i++) if (trained(add(w, i))) d++; const p = plannedInWeek(w); return { d, ok: d > 0 && d >= Math.min(p || 2, 6) }; };
  const cur = hit(wk); if (cur.ok) n++;
  for (let i = 1; i < 60; i++) { wk = add(wk, -7); const h = hit(wk); if (!h.ok) break; n++; }
  return { weeks: n, thisWeek: cur.d };
}
export function heatmap(level, todayStr, weeks = 12) {
  const start = add(monday(todayStr), -7 * (weeks - 1)); let cols = '';
  for (let w = 0; w < weeks; w++) { let cells = ''; for (let i = 0; i < 7; i++) { const d = add(start, w * 7 + i), v = d > todayStr ? -1 : level(d); cells += `<i class="h${v < 0 ? 'f' : v}" title="${d}"></i>`; } cols += `<span>${cells}</span>`; }
  return `<div class="heat" role="img" aria-label="Training heatmap, last ${weeks} weeks">${cols}</div>`;
}

/* ================= plates ================= */
export function plates(total, bar = 20) {
  const side = (Math.max(0, +total || 0) - bar) / 2; if (side <= 0) return { side: 0, list: [], rest: 0 };
  const list = []; let r = side;
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (r >= p - 1e-9) { list.push(p); r = Math.round((r - p) * 100) / 100; }
  return { side, list, rest: r };
}
export function warmups(top, bar = 20) {
  top = +top || 0; if (top <= bar) return [];
  const r = v => Math.max(bar, Math.round(v / 2.5) * 2.5);
  return [{ kg: r(top * 0.5), reps: '10' }, { kg: r(top * 0.7), reps: '5' }, { kg: r(top * 0.85), reps: '2' }].filter((s, i, a) => s.kg < top && (!i || s.kg > a[i - 1].kg));
}

/* ================= sound + vibration + wake lock ================= */
let ac = null;
export function beep(freq = 880, ms = 160, vol = .25) {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(vol, ac.currentTime + .01); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + ms / 1000); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000 + .02); } catch { }
}
export const unlockAudio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); } catch { } };
export function buzz(p) { try { navigator.vibrate?.(p); } catch { } }
let wl = null;
export async function keepAwake(on) {
  try { if (on && 'wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener?.('release', () => { wl = null; }); } if (!on && wl) { await wl.release(); wl = null; } } catch { wl = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && wl === null && keepAwake.want) keepAwake(true); });
/* frames for previews and tests */
export function previewFrames(k, n = 3) { const pat = P[k]; if (!pat) return []; const out = []; const m = pat.p.length; for (let i = 0; i < n; i++) { const t = i / (n - 1) * (m === 2 ? 1 : m - 1), a = Math.floor(Math.min(t, m - 1.0001)), u = t - a; out.push(frame(pat, mix(pat.p[a], pat.p[(a + 1) % m], u))); } return out; }
export const PATTERN_KEYS = Object.keys(P);
