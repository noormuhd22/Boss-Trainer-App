import * as CFG from './config.js';
import * as G from './gym.js';

/* ================= setup ================= */
const API = (CFG.API_BASE || '').replace(/\/$/, '') + '/api/';
const SITE = (CFG.API_BASE || '').replace(/\/$/, '') || location.origin;
const APP_LINK = CFG.APP_LINK || SITE;
const $ = s => document.querySelector(s);
const root = $('#root'), ov = $('#ov'), sheetEl = $('#sheet'), player = $('#player');

/* ================= helpers ================= */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const pd = s => new Date(s + 'T00:00');
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const addMonths = (s, n) => { const d = pd(s); d.setMonth(d.getMonth() + n); return ymd(d); };
const diff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const fmtD = s => s ? pd(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: pd(s).getFullYear() === new Date().getFullYear() ? undefined : '2-digit' }) : '—';
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => v === '' || v == null || isNaN(+v) ? null : +v;
const lc = s => String(s || '').trim().toLowerCase();
const val = id => (document.getElementById(id)?.value ?? '').trim();
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const midx = s => (pd(s).getDay() + 6) % 7;
const weekStart = s => addDays(s, -midx(s));
const COLS = ['#8C6A45', '#5E6B58', '#6B5876', '#4F6470', '#7A4E45', '#66604F', '#5C5A73', '#7A6440'];
const col = s => COLS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLS.length];
const ini = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const first = n => String(n || '').trim().split(/\s+/)[0] || '';
const mmss = s => Math.floor(s / 60) + ':' + pad(Math.max(0, s % 60));
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 2600); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast('Could not copy'); } }
const isPhoto = s => typeof s === 'string' && (s.startsWith('data:image/') || /^img\/[\w.-]+\.jpg$/.test(s));

const IC = {
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 8M22 21c0-3-1.5-5-4-5.6"/>',
  dumb: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  gift: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7C9 7 7 3 9.5 3S12 7 12 7s0-4 2.5-4S15 7 12 7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  chart: '<path d="M3 20h18M5 16l5-5 4 3 6-7"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  xls: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  warn: '<path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  up: '<path d="M18 15l-6-6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>'
};
const ic = (n, sz = 20, st = 'currentColor', w = 2) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="${n === 'play' ? st : 'none'}" stroke="${n === 'play' ? 'none' : st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* ================= content ================= */
const EXLIB = ['Barbell back squat', 'Front squat', 'Goblet squat', 'Leg press', 'Romanian deadlift', 'Conventional deadlift', 'Trap-bar deadlift', 'Walking lunges', 'Bulgarian split squat', 'Leg curl', 'Leg extension', 'Hip thrust', 'Standing calf raise', 'Flat barbell bench press', 'Incline dumbbell press', 'Dumbbell bench press', 'Push-ups', 'Chest fly (cable)', 'Seated shoulder press', 'Overhead barbell press', 'Lateral raise', 'Rear delt fly', 'Pull-ups', 'Lat pulldown', 'Barbell row', 'Seated cable row', 'One-arm dumbbell row', 'Face pull', 'Barbell curl', 'Dumbbell hammer curl', 'Triceps pushdown', 'Overhead triceps extension', 'Dips', 'Plank', 'Hanging leg raise', 'Cable crunch', 'Farmer carry', 'Incline treadmill walk', 'Cycling intervals', 'Rowing machine', 'Burpees', 'Mountain climbers'];
const E = (n, sets, reps, rest = 90, target = '', cue = '') => ({ n, sets, reps, rest, target, cue });
const R = () => ({ title: 'Rest', rest: true, ex: [] });
const TEMPLATES = [
  { name: 'Push Pull Legs', weeks: 8, days: [
    { title: 'Push A', ex: [E('Flat barbell bench press', 4, '6-8', 120, 'RPE 8', 'Pause 1 s on the chest.'), E('Incline dumbbell press', 3, '8-10', 90), E('Seated shoulder press', 3, '10', 90), E('Lateral raise', 4, '15', 60), E('Triceps pushdown', 3, '12', 60)] },
    { title: 'Pull A', ex: [E('Conventional deadlift', 3, '5', 180, 'RPE 8'), E('Pull-ups', 4, '6-8', 120), E('Barbell row', 3, '8', 90), E('Face pull', 3, '15', 60), E('Barbell curl', 3, '10', 60)] },
    { title: 'Legs A', ex: [E('Barbell back squat', 4, '6-8', 150, 'RPE 8'), E('Romanian deadlift', 3, '10', 120), E('Leg press', 3, '12', 90), E('Leg curl', 3, '12', 60), E('Standing calf raise', 4, '15', 60)] },
    R(),
    { title: 'Push B', ex: [E('Overhead barbell press', 4, '6-8', 120), E('Dumbbell bench press', 3, '10', 90), E('Chest fly (cable)', 3, '12', 60), E('Lateral raise', 4, '15', 60), E('Overhead triceps extension', 3, '12', 60)] },
    { title: 'Pull B', ex: [E('Lat pulldown', 4, '10', 90), E('Seated cable row', 3, '10', 90), E('One-arm dumbbell row', 3, '10', 60), E('Rear delt fly', 3, '15', 60), E('Dumbbell hammer curl', 3, '12', 60)] },
    R()] },
  { name: 'Fat loss · 3 days full body', weeks: 8, days: [
    { title: 'Full body A', ex: [E('Goblet squat', 3, '12', 60), E('Push-ups', 3, '12', 60), E('One-arm dumbbell row', 3, '12', 60), E('Romanian deadlift', 3, '10', 90), E('Plank', 3, '40 s', 45), E('Incline treadmill walk', 1, '20 min', 0)] },
    R(),
    { title: 'Full body B', ex: [E('Leg press', 3, '15', 60), E('Lat pulldown', 3, '12', 60), E('Seated shoulder press', 3, '10', 60), E('Walking lunges', 3, '12 each', 60), E('Cable crunch', 3, '15', 45), E('Cycling intervals', 1, '15 min', 0)] },
    R(),
    { title: 'Full body C', ex: [E('Trap-bar deadlift', 3, '8', 120), E('Incline dumbbell press', 3, '10', 60), E('Seated cable row', 3, '12', 60), E('Farmer carry', 4, '30 m', 60), E('Rowing machine', 1, '12 min', 0)] },
    R(), R()] },
  { name: 'Home · bodyweight', weeks: 6, days: [
    { title: 'Lower body', ex: [E('Goblet squat', 4, '20', 45, 'Bodyweight'), E('Walking lunges', 3, '12 each', 45), E('Hip thrust', 3, '20', 45), E('Plank', 3, '45 s', 30)] },
    R(),
    { title: 'Upper body', ex: [E('Push-ups', 4, 'max', 60), E('One-arm dumbbell row', 3, '15', 45, 'Backpack'), E('Dips', 3, '12', 45), E('Mountain climbers', 3, '30 s', 30)] },
    R(),
    { title: 'Conditioning', ex: [E('Burpees', 5, '10', 45), E('Mountain climbers', 5, '30 s', 30), E('Plank', 4, '30 s', 30)] },
    R(), R()] }
];
const DT = {
  'Fat loss · 1,800 kcal veg': { kcal: 1800, p: 110, c: 190, f: 60, meals: 'Breakfast | 8:00 | Vegetable oats 60g, 200ml milk, 10 almonds\nMid-morning | 11:00 | 1 apple, green tea\nLunch | 13:30 | 2 phulka, 1 bowl dal, 150g paneer bhurji, salad\nEvening | 17:00 | Roasted chana 30g, black coffee\nDinner | 20:00 | 150g tofu or paneer tikka, sautéed vegetables, curd' },
  'Fat loss · 1,900 kcal non-veg': { kcal: 1900, p: 140, c: 180, f: 60, meals: 'Breakfast | 8:00 | 3 egg-white + 1 whole egg omelette, 2 brown bread\nMid-morning | 11:00 | Guava or orange, buttermilk\nLunch | 13:30 | 1 cup rice, 150g chicken curry, dal, salad\nEvening | 17:00 | Whey shake in water, 1 banana\nDinner | 20:00 | 150g grilled fish, 2 phulka, stir-fried vegetables' },
  'Muscle gain · 2,700 kcal': { kcal: 2700, p: 160, c: 330, f: 80, meals: 'Breakfast | 7:30 | 4 eggs, 3 dosa or 3 toast, 1 banana\nMid-morning | 10:30 | Peanut butter sandwich, 300ml milk\nLunch | 13:30 | 1.5 cups rice, 200g chicken or soya chunks, dal, curd\nPre-workout | 17:00 | Poha 1 plate, black coffee\nPost-workout | 19:00 | Whey shake, 2 dates\nDinner | 21:00 | 3 chapati, 150g paneer, vegetables' }
};
const parseMeals = t => t.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const p = l.split('|').map(x => x.trim()); return p.length >= 3 ? { n: p[0], t: p[1], i: p.slice(2).join(' | ') } : p.length === 2 ? { n: p[0], t: '', i: p[1] } : { n: 'Meal', t: '', i: p[0] }; });
const mealText = a => (a || []).map(m => [m.n, m.t, m.i].join(' | ')).join('\n');

/* ================= state & api ================= */
const S = { ready: false, user: null, role: null, settings: {}, clients: [], programs: [], ck: {}, done: {}, me: null, view: 'dash', cid: null, tab: 'overview', q: '', f: 'all', metric: 'weight', authMode: 'in', draft: null, pday: 0, ob: null, live: null };
const GALDEF = [
  { src: 'img/medal-aspire.jpg', cap: 'Aspire Classic Kerala 2025 · NPC' },
  { src: 'img/stage-npc.jpg', cap: 'On stage · NPC Sports & Bodybuilding' },
  { src: 'img/transformation.jpg', cap: 'Client transformation' },
  { src: 'img/client.jpg', cap: 'Client session' },
  { src: 'img/coaching.jpg', cap: 'Coaching on the floor' },
  { src: 'img/physique.jpg', cap: 'Physique' },
  { src: 'img/backstage.jpg', cap: 'Backstage, competition day' },
  { src: 'img/mirror.jpg', cap: 'Off-season' },
  { src: 'img/cert-k11.jpg', cap: 'Diploma in Personal Training · K11' },
  { src: 'img/k11.jpg', cap: 'K11 Fitness Academy' },
  { src: 'img/k11-batch.jpg', cap: 'K11 batch' },
  { src: 'img/cert-trauma.jpg', cap: 'Trauma Response certificate' }];
const SETDEF = { gymName: 'B055', trainerName: 'Shafi', tagline: 'Certified personal trainer · NPC competitor', photo: 'img/shafi.jpg', years: '', trained: '', transformations: '', instagram: '_sh4fii._', gallery: GALDEF, achievements: [
  { year: '2026', text: 'Diploma in Personal Training, Distinction · K11 Fitness Academy (REPS India)' },
  { year: '2026', text: 'Trauma Response certified · Australian Life Saving Academy, NSW' },
  { year: '2025', text: 'Aspire Classic Kerala 2025 medal · NPC Sports & Bodybuilding' }], reward: '₹500 off next month', rewardValue: 500, friendOffer: '10% off the first month' };
const st = () => { const o = { ...SETDEF, ...S.settings }; if (!o.trainerName) o.trainerName = 'Shafi'; if (!o.gymName) o.gymName = 'B055'; return o; };
const SH = () => esc(first(st().trainerName) || 'Shafi');
const PH = {};
const TOKEN_KEY = 'coach_token';
let token = (() => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } })();
const setToken = t => { token = t; try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { } };
async function api(path, method = 'GET', body) {
  let r;
  try { r = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new Error('No internet connection.'); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && token && !/^(login|signup|google)$/.test(path)) { setToken(''); S.user = null; S.role = null; render(); }
  if (!r.ok) { const er = new Error(d.error || ('Error ' + r.status)); er.status = r.status; er.data = d; throw er; }
  return d;
}
boot();
async function boot() {
  try { const p = await api('public'); S.settings = p.settings || {}; S.gcid = p.googleClientId || ''; } catch { }
  S.ready = true;
  if (token) await load(); else render();
  setInterval(() => { if (token && document.visibilityState === 'visible' && !ov.classList.contains('open') && !S.live && S.view !== 'builder' && !document.activeElement?.matches('input,textarea,select')) load(true); }, 45000);
  document.addEventListener('visibilitychange', () => { if (token && document.visibilityState === 'visible' && !S.live) load(true); });
}
async function load(quiet) {
  try {
    const d = await api('me'), prev = S.role;
    S.user = { email: d.email }; S.settings = d.settings || {}; S.ck = d.ck || {}; S.done = d.done || {}; S.role = d.role;
    if (d.role === 'trainer') { S.clients = d.clients || []; S.programs = d.programs || []; }
    if (d.role === 'client') { S.me = d.me; S.cid = d.me.id; }
    if (prev !== d.role) S.view = d.role === 'trainer' ? 'dash' : 'today';
    render();
  } catch (e) { if (!quiet) toast(e.message); if (!S.user) render(); }
}

/* ================= derived ================= */
const byId = id => S.role === 'client' ? (S.me?.id === id ? S.me : null) : S.clients.find(c => c.id === id);
const cks = id => S.ck[id] || [];
const lastCk = id => cks(id)[0];
const wSeries = id => cks(id).filter(k => num(k.weight) != null).slice().reverse();
const wChange = id => { const a = wSeries(id); return a.length > 1 ? +(a.at(-1).weight - a[0].weight).toFixed(1) : null; };
const dones = id => S.done[id] || [];
const doneOn = (id, d) => dones(id).find(x => x.date === d);
const didTrain = (id, d) => { const x = doneOn(id, d); return !!(x && (x.count > 0)); };
const dayOf = (c, d) => { const p = c?.program; if (!p || !p.days) return null; const x = p.days[midx(d)]; return x && !x.rest && (x.ex || []).length ? x : null; };
const plannedIn = (c, from, to) => { let n = 0; for (let d = from; d <= to; d = addDays(d, 1)) if (dayOf(c, d) && (!c.program?.start || d >= c.program.start)) n++; return n; };
function onPlan(c) { const to = addDays(today(), -1), from = addDays(today(), -14); const p = plannedIn(c, from, to); if (!p) return null; let d = 0; for (let x = from; x <= to; x = addDays(x, 1)) if (didTrain(c.id, x)) d++; return Math.min(100, Math.round(d / p * 100)); }
const paidOnce = c => (c.payments || []).length > 0;
const renewState = c => { if (!c.renewDate) return null; const d = diff(today(), c.renewDate); return d < 0 ? { t: 'Overdue ' + (-d) + 'd', k: 'bad' } : d <= 7 ? { t: 'Renews in ' + d + 'd', k: 'warn' } : { t: 'Paid till ' + fmtD(c.renewDate), k: 'ok' }; };
const refsOf = id => S.clients.filter(c => c.referredBy === id);
const refStats = c => { const t = S.role === 'trainer' ? refsOf(c.id).length : (c.refTotal || 0), p = S.role === 'trainer' ? refsOf(c.id).filter(paidOnce).length : (c.refPaid || 0), r = c.redeemed || 0; return { total: t, paid: p, red: r, bal: Math.max(0, p - r) }; };
const makeCode = n => (String(n).replace(/[^a-z]/gi, '').slice(0, 4).toUpperCase() || 'FIT') + Math.floor(100 + Math.random() * 900);
function attention(c) {
  if (c.status === 'paused') return null;
  if (!c.program) return c.profile?.done ? 'Details in · assign a program' : 'No program yet';
  const op = onPlan(c); if (op != null && op < 60) return 'On plan ' + op + '% · check in';
  const r = renewState(c); if (r && r.k === 'bad') return 'Payment ' + r.t.toLowerCase();
  return null;
}
function prevSets(id, name, before) { for (const d of dones(id)) { if (d.date >= before) continue; const e = (d.ex || []).find(x => lc(x.n) === lc(name)); if (e && (e.sets || []).some(s => s.done)) return e.sets; } return null; }

/* ================= gym stats ================= */
const FLAME = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4A877" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z"/></svg>`;
const planDays = (c, w) => { let n = 0; for (let i = 0; i < 7; i++) if (dayOf(c, addDays(w, i))) n++; return n; };
const streakOf = c => G.streak(d => didTrain(c.id, d), w => planDays(c, w), today());
const heatLvl = c => d => { const x = doneOn(c.id, d); if (!x || !x.count) return 0; const p = x.total ? x.count / x.total : 1; return p >= .99 ? 3 : p >= .5 ? 2 : 1; };
function streakCard(c) {
  const sk = streakOf(c), all = dones(c.id).filter(d => d.count), vol = all.filter(d => d.date >= addDays(today(), -27)).reduce((a, d) => a + G.volumeOf(d), 0);
  return `<div class="card"><div class="ch"><h2>Consistency</h2><span class="tag ${sk.weeks ? 'p' : ''}">${FLAME.replace('width="22" height="22"', 'width="14" height="14"')}&nbsp;${sk.weeks}-week streak</span></div>
<div class="g3 minis"><div><b>${sk.weeks}</b><span>week streak</span></div><div><b>${all.length}</b><span>workouts logged</span></div><div><b>${vol >= 10000 ? (vol / 1000).toFixed(1) + 'k' : vol.toLocaleString('en-IN')}</b><span>kg lifted in 4 weeks</span></div></div>
${G.heatmap(heatLvl(c), today(), 12)}<div class="heatkey"><span>12 weeks ago</span><span class="sw"><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i></span><span>Today</span></div></div>`;
}
function strengthCard(c) {
  const R = G.records(dones(c.id));
  return `<div class="card"><div class="ch"><h2>Strength &amp; PRs</h2><span class="sub">Best set · est. 1-rep max</span></div>${R.length ? `<div class="rows" style="margin-top:6px">${R.slice(0, 14).map(r => `<button type="button" class="row" data-demo="${esc(r.name)}" data-dc="${esc(c.id)}" style="min-height:62px"><span class="dthumb sm">${G.demoSVG(r.name, 44, true) || ic('dumb', 20, '#D4A877')}</span><span style="flex:1;min-width:0"><b class="nm" style="font-weight:600">${esc(r.name)}</b><div class="sub">${r.heavy ? esc(r.heavy.kg + ' kg × ' + r.heavy.reps) + ' · ' : ''}${r.sessions} session${r.sessions > 1 ? 's' : ''}</div></span><span style="text-align:right"><b style="font-size:18px">${r.e1rm}<small class="muted" style="font-size:12px;font-weight:600"> kg</small></b><div class="sub">${r.gain != null && r.gain > 0 ? `<span style="color:var(--ok)">+${r.gain}%</span>` : 'est. 1RM'}</div></span></button>`).join('')}</div>` : '<div class="empty">PRs appear here after the first logged workouts.</div>'}</div>`;
}
function spark(h) {
  if (h.length < 2) return '';
  const W = 320, H = 90, P = 10, v = h.map(x => x.e1rm), lo = Math.min(...v), hi = Math.max(...v), r = Math.max(1, hi - lo);
  const pts = v.map((y, i) => `${(P + i / (v.length - 1) * (W - 2 * P)).toFixed(1)},${(H - P - (y - lo) / r * (H - 2 * P)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Estimated 1-rep max over time"><polyline points="${P},${H} ${pts} ${W - P},${H}" fill="#D4A877" opacity=".1"/><polyline points="${pts}" fill="none" stroke="#D4A877" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function plateViz(kg, bar) {
  const p = G.plates(kg, bar), col = { 25: '#C8553D', 20: '#3E6FB0', 15: '#D9B43B', 10: '#4E9A62', 5: '#EDE8E1', 2.5: '#8A8C93', 1.25: '#5B5D63' };
  if (!(+kg > 0)) return '<p class="muted">Enter the total weight on the bar.</p>';
  if (p.side <= 0) return `<p class="muted">${+kg <= bar ? 'That’s the empty bar (' + bar + ' kg).' : ''}</p>`;
  return `<div class="pbar" aria-hidden="true"><span class="sleeve"></span>${p.list.map(x => `<i style="background:${col[x]};height:${30 + x * 2.6}px"></i>`).join('')}<span class="col"></span></div><p style="margin:12px 0 0;font-size:17px"><b>Each side:</b> ${p.list.join(' + ')} kg</p>${p.rest ? `<p class="muted" style="margin:4px 0 0">${p.rest} kg per side can’t be made with standard plates.</p>` : ''}`;
}

/* ================= writes ================= */
async function saveClient(c) {
  const i = S.clients.findIndex(x => x.id === c.id); if (i >= 0) S.clients[i] = c; else S.clients.push(c); render();
  try { await api('clients/' + encodeURIComponent(c.id), 'PUT', c); await load(true); return true; } catch (e) { toast('Not saved: ' + e.message); await load(true); return false; }
}
async function saveSettings(patch) { try { await api('settings', 'PUT', { ...st(), ...patch }); toast('Saved'); await load(true); } catch (e) { toast('Not saved: ' + e.message); } }
async function shrink(file, max = 640, q = .72) {
  const bmp = await createImageBitmap(file); const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', q);
}
async function doExport(clientId) {
  try { toast('Preparing your sheet…'); const r = await api('export-link', 'POST', { clientId: clientId || null }); location.href = SITE + r.path; }
  catch (e) { toast('Export failed: ' + e.message); }
}
function loadPhotos() {
  document.querySelectorAll('img[data-ph]').forEach(async img => {
    const id = img.dataset.ph; if (PH[id]) { img.src = PH[id]; return; } if (PH[id] === 0) return; PH[id] = 0;
    try { const r = await api('photo/' + encodeURIComponent(id)); if (isPhoto(r.photo)) { PH[id] = r.photo; document.querySelectorAll(`img[data-ph="${CSS.escape(id)}"]`).forEach(x => x.src = r.photo); } } catch { delete PH[id]; }
  });
}

/* ================= pieces ================= */
const avatar = (c, sz = 40) => `<span class="av" style="width:${sz}px;height:${sz}px;background:${col(c.id || c.name)}">${esc(ini(c.name))}</span>`;
const igH = () => String(st().instagram || '').replace(/^@/, '').replace(/[^\w.]/g, '');
const galL = () => (Array.isArray(st().gallery) ? st().gallery : []).filter(g => isPhoto(g.src));
const thumbOf = src => src.replace(/\.jpg$/, '-t.jpg');
const galGrid = (edit) => { const g = galL(); return g.length ? `<div class="gal">${g.map((x, i) => `<span><button type="button" data-gal="${i}" aria-label="${esc(x.cap || 'Photo')}"><img src="${esc(thumbOf(x.src))}" alt="" loading="lazy"></button>${edit ? `<button type="button" class="x" data-galdel="${i}" aria-label="Remove photo">×</button>` : ''}</span>`).join('')}</div>` : '<p class="muted">No photos.</p>'; };
const igBtn = () => igH() ? `<a class="btn" href="https://www.instagram.com/${igH()}/" target="_blank" rel="noopener">${ic('ig', 16)}@${esc(igH())}</a>` : '';
const shafiCard = () => { const s = st(); return `<div class="card"><div style="display:flex;gap:12px;align-items:center">${coachAv(56)}<div style="flex:1"><h2>${esc(s.trainerName || 'Shafi')}</h2><div class="sub">${esc([s.tagline, s.gymName !== s.trainerName ? s.gymName : ''].filter(Boolean).join(' · '))}</div></div></div>${(s.achievements || []).length ? `<div style="margin-top:12px">${s.achievements.map(a => `<div class="ach"><b>${esc(a.year)}</b><span>${esc(a.text)}</span></div>`).join('')}</div>` : ''}<div style="margin-top:14px">${galGrid(false)}</div>${igBtn() ? `<div style="margin-top:12px">${igBtn()}</div>` : ''}</div>`; };
const coachAv = (sz = 40) => { const s = st(); return isPhoto(s.photo) ? `<span class="av" style="width:${sz}px;height:${sz}px"><img src="${esc(s.photo)}" alt=""></span>` : `<span class="av" style="width:${sz}px;height:${sz}px;background:var(--p)">${esc(ini(s.trainerName || 'Shafi'))}</span>`; };
const modeTag = c => c.mode === 'online' ? '<span class="tag p">Online</span>' : '<span class="tag">In gym</span>';
const pctHtml = p => p == null ? '<span class="muted">—</span>' : `<span class="pct ${p >= 75 ? 'ok' : p < 60 ? 'bad' : ''}">${p}%</span>`;
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const head = (title, sub, actions = '') => `<div class="head"><div class="t">${sub ? `<small>${sub}</small>` : ''}<h1>${title}</h1></div>${actions}</div>`;

function shell(items, content) {
  const cur = { client: 'clients', builder: 'programs' }[S.view] || S.view;
  const s = st();
  return `<div class="app"><aside class="side"><div class="brand"><div class="wm">B<em>055</em></div><div class="wmt">COACHED BY ${esc(String(s.trainerName || 'Shafi').toUpperCase())}</div></div>
${items.map(([v, l, i]) => `<button class="nav" data-go="${v}" aria-current="${cur === v ? 'page' : 'false'}">${ic(i)}${l}</button>`).join('')}
<div class="me">${S.role === 'trainer' ? coachAv(36) : avatar(S.me, 36)}<div style="min-width:0"><b style="font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(S.role === 'trainer' ? (s.trainerName || 'Shafi') : S.me.name)}</b><button class="btn ghost sm" data-a="signout" style="padding:0;height:22px">Sign out</button></div></div></aside>
<main class="main"><div class="page">${content}</div></main>
<nav class="bnav" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))">${items.map(([v, l, i]) => `<button data-go="${v}" aria-current="${cur === v ? 'page' : 'false'}">${ic(i, 22)}${l}</button>`).join('')}</nav></div>`;
}

/* ================= render ================= */
function render() {
  if (!S.ready) return;
  const a = document.activeElement, aid = a?.id, sel = a?.selectionStart;
  document.title = 'B055';
  if (!S.user) { root.innerHTML = vAuth(); setTimeout(mountGoogle, 0); }
  else if (!S.role) root.innerHTML = '<div class="loading">Loading…</div>';
  else if (S.role === 'unlinked') root.innerHTML = vUnlinked();
  else if (S.role === 'trainer') {
    const v = { dash: tDash, clients: tClients, client: tClient, programs: tPrograms, builder: tBuilder, refs: tRefs, settings: tSettings }[S.view] || tDash;
    root.innerHTML = shell([['dash', 'Home', 'home'], ['clients', 'Clients', 'users'], ['programs', 'Programs', 'dumb'], ['refs', 'Referrals', 'gift'], ['settings', 'Settings', 'gear']], v());
  } else if (S.role === 'client') {
    if (!S.me.profile?.done || S.ob) root.innerHTML = vOnboard();
    else { const v = { today: cToday, plan: cPlan, progress: cProgress, me: cMe }[S.view] || cToday; root.innerHTML = shell([['today', 'Today', 'home'], ['plan', 'Plan', 'dumb'], ['progress', 'Progress', 'chart'], ['me', 'Me', 'me']], v()); }
  }
  document.querySelectorAll('svg.chart').forEach(s => { ro.observe(s); draw(s); });
  loadPhotos(); G.mountAnims(root);
  if (aid && !ov.contains(a) && !player.contains(a)) { const e = document.getElementById(aid); if (e) { e.focus(); try { if (sel != null) e.setSelectionRange(sel, sel); } catch { } } }
}
function go(v, cid, tab) { S.view = v; if (cid !== undefined) S.cid = cid; if (tab) S.tab = tab; render(); scrollTo(0, 0); }

/* ================= auth ================= */
function vAuth() {
  const s = st(), up = S.authMode === 'up';
  return `<div class="auth"><div class="art">${isPhoto(s.photo) ? `<div class="ph"><img src="${esc(s.photo)}" alt=""></div>` : ''}
<div><div class="wm" style="font-size:40px">B<em>055</em></div><div class="wmt" style="color:#C9C3BA">COACHED BY ${esc(String(s.trainerName || 'Shafi').toUpperCase())}</div></div>
<div><span class="eyebrow">● Certified PT · NPC competitor</span><h1 style="margin-top:16px">Train with<br><em>${SH()}.</em></h1><p style="color:#C9C3BA;margin:16px 0 0;max-width:440px;font-size:16px">Track every rep. Your workouts, diet and progress, planned by ${SH()}.</p>${(s.achievements || []).length ? `<div class="achc">${s.achievements.slice(0, 3).map(a => `<span>${esc(a.text.split(' · ')[0])}</span>`).join('')}</div>` : ''}</div></div>
<div class="form"><div class="box">${S.gcid && !S.showPw ? gAuth() : `<form id="authForm" novalidate>
<h2 style="font-size:26px;font-weight:800">${up ? 'Create your account' : 'Welcome back'}</h2>
<p class="muted" style="margin:6px 0 0">${up ? 'Use the email ' + SH() + ' added and the join code from ' + SH() + '.' : 'Log in to see your plan.'}</p>
<div class="seg"><button type="button" data-auth="in" aria-pressed="${!up}">Log in</button><button type="button" data-auth="up" aria-pressed="${up}">Create account</button></div>
<label class="l" for="a_email">Email</label><input class="in" id="a_email" type="email" autocomplete="email">
<label class="l" for="a_pass">${up ? 'Choose a password' : 'Password'}</label><input class="in" id="a_pass" type="password" autocomplete="${up ? 'new-password' : 'current-password'}">
${up ? '<label class="l" for="a_code">Join code</label><input class="in" id="a_code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.12em" placeholder="6 letters from ' + SH() + '"><p class="hint">Passwords need at least 6 characters.</p>' : ''}
<p class="err" id="a_err"></p>
<button class="btn pri lg full" type="submit">${up ? 'Create account' : 'Log in'}</button>
${up ? '' : '<button class="btn ghost full" type="button" data-a="forgot" style="margin-top:8px">Forgot password?</button>'}
${S.gcid ? '<button class="btn ghost full" type="button" data-a="useGoogle" style="margin-top:4px">← Back to Google sign-in</button>' : ''}
</form>`}</div></div></div>`;
}
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const GLOGO = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function gAuth() {
  const need = S.gNeed;
  return `<h2 style="font-size:28px;font-weight:800">${need ? 'One more step' : 'Welcome'}</h2>
<p class="muted" style="margin:6px 0 0">${need ? 'You’re the first to sign in. Enter the trainer setup code to create ' + SH() + '’s account with ' + esc(need.email) + '.' : 'Sign in with the Google account (Gmail) that ' + SH() + ' added for you.'}</p>
${need ? `<form id="gCodeForm" novalidate><label class="l" for="g_code">Setup code</label><input class="in" id="g_code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.12em"><p class="err" id="a_err"></p><button class="btn pri lg full" type="submit">Continue</button><button class="btn ghost full" type="button" data-a="gCancel" style="margin-top:8px">Use another account</button></form>`
  : `<div style="margin-top:26px">${isNative() ? `<button class="btn lg full gbtn" type="button" data-a="gNative">${GLOGO}<span>Continue with Google</span></button>` : '<div id="gbtn" class="gwrap"></div>'}</div>
<p class="err" id="a_err" aria-live="polite"></p>
<div class="or"><span>or</span></div>
<button class="btn ghost full" type="button" data-a="usePw">Use email and password</button>
<p class="hint" style="margin-top:18px;text-align:center">New here? Ask ${SH()} to add your Gmail address first.</p><p class="hint" style="text-align:center;margin-top:6px"><a href="${APP_LINK}/privacy.html" target="_blank" rel="noopener">Privacy policy</a></p>`}`;
}
async function gSignIn(credential, code) {
  const err = document.getElementById('a_err'); if (err) err.textContent = '';
  try { const r = await api('google', 'POST', { credential, code }); S.gNeed = null; setToken(r.token); await load(); }
  catch (x) {
    if (x.status === 409 && x.data && x.data.needCode) { S.gNeed = { email: x.data.email, credential }; render(); return; }
    const e2 = document.getElementById('a_err'); if (e2) e2.textContent = x.message; else toast(x.message);
  }
}
let gsiLoaded = null;
function mountGoogle() {
  const el = document.getElementById('gbtn'); if (!el || !S.gcid || isNative()) return;
  const draw = () => { if (!window.google?.accounts?.id) return; google.accounts.id.initialize({ client_id: S.gcid, callback: r => gSignIn(r.credential), ux_mode: 'popup', auto_select: false, itp_support: true }); google.accounts.id.renderButton(el, { theme: 'filled_black', shape: 'pill', size: 'large', text: 'continue_with', width: Math.min(400, el.clientWidth || 360) }); };
  if (window.google?.accounts?.id) return draw();
  if (!gsiLoaded) gsiLoaded = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
  gsiLoaded.then(draw).catch(() => { const e = document.getElementById('a_err'); if (e) e.textContent = 'Couldn’t load Google sign-in. Check your connection, or use email and password.'; });
}
const vUnlinked = () => `<div class="loading"><div class="card" style="max-width:440px;margin:20px"><h2 style="font-size:22px">Almost there</h2><p>You’re signed in as <b>${esc(S.user.email)}</b>, but no client uses this email any more.</p><p class="muted">Ask ${SH()} to add you again and send a new join code.</p><button class="btn" data-a="signout">Sign out</button></div></div>`;

/* ================= trainer: dashboard ================= */
function tDash() {
  const act = S.clients.filter(c => c.status !== 'paused'), t = today();
  const sched = act.filter(c => dayOf(c, t)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const trained = act.filter(c => didTrain(c.id, t)).length;
  const ym = t.slice(0, 7), rev = S.clients.reduce((s, c) => s + (c.payments || []).filter(p => (p.date || '').startsWith(ym)).reduce((a, p) => a + (+p.amount || 0), 0), 0);
  const ren = act.filter(c => c.renewDate && diff(t, c.renewDate) <= 7).length;
  const att = act.filter(attention);
  const list = act.slice().sort((a, b) => (attention(b) ? 1 : 0) - (attention(a) ? 1 : 0) || a.name.localeCompare(b.name)).slice(0, 7);
  const feed = [];
  for (const c of S.clients) {
    for (const d of dones(c.id)) if (diff(d.date, t) <= 3 && d.count) feed.push({ at: d.at || 0, d: d.date, c, h: `finished ${esc(d.title || 'a workout')} · ${d.count}/${d.total} sets`, tab: 'log' });
    for (const k of cks(c.id)) if (diff(k.date, t) <= 3) feed.push({ at: k.at || 0, d: k.date, c, h: `logged a check-in${num(k.weight) != null ? ' · ' + esc(k.weight) + ' kg' : ''}`, tab: 'progress' });
    if (c.profile?.updatedAt && Date.now() - c.profile.updatedAt < 3 * 864e5) feed.push({ at: c.profile.updatedAt, d: ymd(new Date(c.profile.updatedAt)), c, h: 'filled in their details', tab: 'details' });
  }
  feed.sort((a, b) => b.at - a.at);
  return head(greet() + ', ' + esc(first(st().trainerName) || 'Shafi'), new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }),
    `<button class="btn" data-a="exportAll">${ic('xls', 16, '#7FBF8E')}Export</button><button class="btn pri" data-a="newClient">${ic('plus', 16, '#17181A', 2.6)}Add client</button>`) +
    `<div class="kpis"><div class="kpi hot"><span>Active clients</span><b>${act.length}</b><small>${act.filter(c => c.mode === 'online').length} online · ${act.filter(c => c.mode !== 'online').length} in gym</small></div>
<div class="kpi"><span>Trained today</span><b>${trained}</b><small>of ${sched.length} scheduled</small></div>
<div class="kpi"><span>Collected · ${new Date().toLocaleDateString('en-IN', { month: 'short' })}</span><b>${rev >= 100000 ? '₹' + (rev / 100000).toFixed(1) + 'L' : rev >= 1000 ? '₹' + Math.round(rev / 1000) + 'k' : inr(rev)}</b><small>${ren} renewal${ren === 1 ? '' : 's'} due this week</small></div>
<div class="kpi ${att.length ? 'bad' : ''}"><span>Need attention</span><b>${att.length}</b><small>${att.length ? 'see the list' : 'all on track'}</small></div></div>
<div class="cols"><div class="card"><div class="ch"><h2>Clients</h2><button class="btn ghost sm" data-go="clients" style="color:var(--p)">View all</button></div>${clientTable(list)}</div>
<div class="stack"><div class="card"><div class="ch"><h2>Today</h2><span class="tag">${DAYS[midx(t)]}</span></div><div class="rows">${sched.map(c => `<button class="row" data-open="${esc(c.id)}" data-t="log" style="min-height:48px"><span style="flex:1"><b>${esc(c.time || '—')}</b> · <span class="nm" style="display:inline">${esc(c.name)}</span><div class="sub">${esc(dayOf(c, t).title)}</div></span>${didTrain(c.id, t) ? '<span class="tag ok">Done</span>' : modeTag(c)}</button>`).join('') || '<div class="empty">No sessions scheduled today.</div>'}</div></div>
<div class="card"><div class="ch"><h2>Activity</h2></div><div class="rows">${feed.slice(0, 8).map(x => `<button class="row" data-open="${esc(x.c.id)}" data-t="${x.tab}" style="align-items:flex-start;min-height:48px">${avatar(x.c, 32)}<span style="flex:1;font-size:14px"><b>${esc(first(x.c.name))}</b> ${x.h}<div class="sub">${fmtD(x.d)}</div></span></button>`).join('') || '<div class="empty">Workouts, check-ins and new details from clients show here.</div>'}</div></div></div></div>`;
}
function clientTable(list) {
  if (!list.length) return `<div class="empty">${S.clients.length ? 'No clients match.' : 'No clients yet. Tap <b>Add client</b>, then send them the invite.'}</div>`;
  return `<div class="tr h"><span>Client</span><span class="d">Program</span><span class="d">On plan</span><span class="d">Membership</span><span></span></div>` + list.map(c => {
    const a = attention(c), r = renewState(c), op = onPlan(c);
    return `<button class="tr" data-open="${esc(c.id)}"><span class="who">${avatar(c)}<span style="min-width:0"><span class="nm">${esc(c.name)}</span><span class="sub" style="${a ? 'color:var(--bad)' : ''}">${esc(a || (c.mode === 'online' ? 'Online' : 'In gym') + (didTrain(c.id, today()) ? ' · trained today' : ''))}</span></span></span>
<span class="d sub" style="color:var(--ink)">${c.program ? esc(c.program.name) : '<span class="muted">Not assigned</span>'}</span><span class="d">${pctHtml(op)}</span><span class="d">${r ? `<span class="tag ${r.k}">${esc(r.t)}</span>` : '<span class="muted">—</span>'}</span>
<span>${!c.program ? '<span class="tag p mob">Assign</span>' : `<span class="mob">${pctHtml(op)}</span>`}<span class="desk" style="color:var(--m)">${ic('back', 16).replace('M15 6l-6 6 6 6', 'M9 6l6 6-6 6')}</span></span></button>`;
  }).join('');
}

/* ================= trainer: clients ================= */
function tClients() {
  const q = S.q.toLowerCase();
  const list = S.clients.filter(c => (S.f === 'all' || (S.f === 'att' ? attention(c) : S.f === 'paused' ? c.status === 'paused' : c.mode === S.f && c.status !== 'paused')) && (!q || [c.name, c.phone, c.email, c.goal, c.code].join(' ').toLowerCase().includes(q))).sort((a, b) => a.name.localeCompare(b.name));
  const F = [['all', 'All'], ['att', 'Need attention'], ['offline', 'In gym'], ['online', 'Online'], ['paused', 'Paused']];
  return head('Clients', S.clients.length + ' total', `<label class="search">${ic('search', 18, '#A39D94')}<input id="search" type="search" placeholder="Search name, email, code" value="${esc(S.q)}" aria-label="Search clients"></label><button class="btn pri" data-a="newClient">${ic('plus', 16, '#17181A', 2.6)}Add client</button>`) +
    `<div class="tabs">${F.map(([k, l]) => `<button data-f="${k}" aria-selected="${S.f === k}">${l}</button>`).join('')}</div><div class="card">${clientTable(list)}</div>`;
}

/* ================= trainer: client detail ================= */
function tClient() {
  const c = byId(S.cid); if (!c) { S.view = 'clients'; return tClients(); }
  const T = [['overview', 'Overview'], ['details', 'Details'], ['program', 'Program'], ['diet', 'Diet'], ['progress', 'Progress'], ['log', 'Workout log'], ['payments', 'Payments'], ['referral', 'Referral']];
  const ph = String(c.phone || '').replace(/\D/g, ''), wa = ph ? (ph.length === 10 ? '91' + ph : ph) : '';
  const body = { overview: pOverview, details: pDetails, program: pProgram, diet: pDiet, progress: c2 => progressView(c2, true) + strengthCard(c2), log: c2 => streakCard(c2) + pLog(c2), payments: c2 => payView(c2, true), referral: c2 => refView(c2, true) }[S.tab] || pOverview;
  return `<div class="head"><button class="icon" data-go="clients" aria-label="Back to clients">${ic('back')}</button>${avatar(c, 52)}<div class="t"><h1 style="font-size:24px">${esc(c.name)}</h1><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${modeTag(c)}${c.status === 'paused' ? '<span class="tag warn">Paused</span>' : '<span class="tag ok">Active</span>'}${c.registered ? '<span class="tag">App joined</span>' : `<span class="tag warn">Not joined · code ${esc(c.joinCode)}</span>`}</div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">${wa ? `<a class="btn" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="btn" data-a="invite">Invite</button><button class="btn" data-a="exportOne">${ic('xls', 16, '#7FBF8E')}Export</button><button class="btn" data-a="editClient">Edit</button></div></div>
<div class="tabs" role="tablist">${T.map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${l}</button>`).join('')}</div>${body(c, wa)}`;
}
function pOverview(c) {
  const l = lastCk(c.id), ch = wChange(c.id), op = onPlan(c), r = renewState(c);
  const four = dones(c.id).filter(d => diff(d.date, today()) < 28 && d.count).length, pl = plannedIn(c, addDays(today(), -27), today());
  const notes = (c.coachNotes || []).slice(-4).reverse(), p = c.profile || {};
  return `<div class="kpis"><div class="kpi"><span>Weight</span><b>${l && num(l.weight) != null ? esc(l.weight) : '—'}</b><small style="color:${ch == null ? 'var(--m)' : ch <= 0 ? 'var(--ok)' : 'var(--bad)'}">${ch == null ? 'kg' : (ch > 0 ? '+' : '') + ch + ' kg since start'}</small></div>
<div class="kpi"><span>On plan · 2 weeks</span><b>${op == null ? '—' : op + '%'}</b><small>${c.program ? esc(c.program.name) : 'no program'}</small></div>
<div class="kpi"><span>Sessions · 4 weeks</span><b>${four}</b><small>of ${pl} planned</small></div>
<div class="kpi"><span>Membership</span><b style="font-size:20px;margin-top:8px">${r ? esc(r.t) : '—'}</b><small>${esc(c.plan || '')} · ${inr(c.fee)}</small></div></div>
<div class="cols"><div class="stack">${p.injuries ? `<div class="card" style="background:var(--badS);border-color:var(--badL);display:flex;gap:10px">${ic('warn', 20, '#F08A7A')}<div><b>Injuries / pain</b><div style="margin-top:2px">${esc(p.injuries)}</div></div></div>` : ''}
<div class="card"><div class="ch"><h2>Weight</h2><button class="btn sm" data-a="checkin">+ Check-in</button></div><svg class="chart" data-m="weight" data-c="${esc(c.id)}" role="img" aria-label="Weight over time"></svg></div></div>
<div class="card"><div class="ch"><h2>Notes to ${esc(first(c.name))}</h2></div><form id="noteForm" style="display:flex;gap:8px"><input class="in" id="n_text" placeholder="Send a cue or feedback…" aria-label="Note to client"><button class="btn pri" type="submit" aria-label="Send note" style="padding:0 14px">${ic('send', 18, '#fff')}</button></form><p class="hint">Shows on ${esc(first(c.name))}’s home screen.</p>
<div class="rows" style="margin-top:10px">${notes.map(n => `<div class="row" style="align-items:flex-start;min-height:0"><span style="flex:1;font-size:14px">${esc(n.text)}<div class="sub">${fmtD(ymd(new Date(n.at)))}</div></span><button class="x" data-delnote="${esc(n.id)}" aria-label="Delete note">×</button></div>`).join('') || '<div class="empty">No notes yet.</div>'}</div></div></div>`;
}
function profileRows(p) {
  const L = [['Sex', p.sex], ['Age', p.age && p.age + ' years'], ['Height', p.height && p.height + ' cm'], ['Weight at start', p.weight && p.weight + ' kg'], ['Goal weight', p.goalWeight && p.goalWeight + ' kg'], ['Main goal', p.goal], ['Experience', p.experience], ['Days per week', p.daysPerWeek], ['Medical conditions', p.conditions], ['Medicines', p.meds], ['Food', p.diet], ['Allergies', p.allergies], ['Sleep', p.sleep && p.sleep + ' hours'], ['Daily activity', p.activity], ['Anything else', p.notes]];
  return L.filter(x => x[1]);
}
function pDetails(c) {
  const p = c.profile || {};
  if (!p.done && !Object.keys(p).length) return `<div class="card"><h2>Not filled in yet</h2><p class="muted" style="margin:6px 0 0">When ${esc(first(c.name))} logs in to the app for the first time, they fill in their body stats, goal, health and food details. They’ll show here.</p></div>`;
  return `${p.injuries ? `<div class="card" style="background:var(--badS);border-color:var(--badL);display:flex;gap:10px">${ic('warn', 20, '#F08A7A')}<div><b>Injuries / pain</b><div>${esc(p.injuries)}</div></div></div>` : ''}<div class="card"><div class="ch"><h2>Filled in by ${esc(first(c.name))}</h2><span class="sub">${p.updatedAt ? 'Updated ' + fmtD(ymd(new Date(p.updatedAt))) : ''}</span></div><div class="kv">${profileRows(p).map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div>`;
}
function programWeek(p, opts = {}) {
  return `<div class="stack" style="gap:10px">${(p.days || []).map((d, i) => d.rest || !(d.ex || []).length ? `<div class="card" style="padding:12px 16px;display:flex;justify-content:space-between;background:transparent;border-style:dashed"><b>${DAYS_LONG[i]}</b><span class="muted">Rest</span></div>` : `<details class="card" style="padding:12px 16px" ${opts.open === i ? 'open' : ''}><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:10px;list-style:none"><span><b>${DAYS_LONG[i]}</b> · ${esc(d.title)}</span><span class="sub">${d.ex.length} exercises · ${d.ex.reduce((a, e) => a + (+e.sets || 0), 0)} sets</span></summary><div class="rows" style="margin-top:8px">${d.ex.map((e, k) => `${k && d.ex[k - 1].ss ? '' : ''}<button type="button" class="row" ${G.patternOf(e.n) ? `data-demo="${esc(e.n)}" data-cue="${esc(e.cue || '')}"` : 'disabled'} style="min-height:56px;padding:8px 0"><span class="dthumb sm">${G.demoSVG(e.n, 44, true) || ic('dumb', 18, '#A39D94')}</span><span style="flex:1;min-width:0"><b class="nm" style="font-weight:600">${esc(e.n)}</b>${e.ss ? ' <span class="tag p" style="padding:2px 8px;font-size:11px">Superset ↓</span>' : ''}${e.cue ? `<div class="sub">${esc(e.cue)}</div>` : ''}</span><span class="sub" style="text-align:right">${esc(e.sets)} × ${esc(e.reps)}${e.target ? '<br>' + esc(e.target) : ''}</span></button>`).join('')}</div></details>`).join('')}</div>`;
}
function pProgram(c) {
  if (!c.program) return `<div class="card"><h2>No program yet</h2><p class="muted" style="margin:6px 0 14px">Pick one of your programs or a ready-made template. You can change any exercise for ${esc(first(c.name))} afterwards.</p><button class="btn pri" data-a="assignTo">Assign a program</button></div>`;
  return `<div class="card"><div class="ch"><div><h2>${esc(c.program.name)}</h2><div class="sub">Started ${fmtD(c.program.start)} · ${c.program.days.filter(d => !d.rest && d.ex.length).length} days a week</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="assignTo">Change program</button><button class="btn soft" data-a="editClientProgram">Edit for ${esc(first(c.name))}</button></div></div></div>${programWeek(c.program, { open: midx(today()) })}`;
}
function dietView(d) {
  const kc = [['Protein', d.p, 4], ['Carbs', d.c, 4], ['Fat', d.f, 9]], tot = kc.reduce((s, [, g, k]) => s + (+g || 0) * k, 0) || 1;
  return `<div class="g2"><div class="card"><h2>${esc(d.kcal)} kcal a day</h2><div class="stack" style="gap:10px;margin-top:12px">${kc.map(([n, g, k]) => `<div><div style="display:flex;justify-content:space-between;font-size:14px"><span>${n}</span><b>${esc(g)} g</b></div><div class="bar" style="margin-top:4px"><i style="width:${Math.round((+g || 0) * k / tot * 100)}%"></i></div></div>`).join('')}</div>${d.note ? `<p class="hint" style="margin-top:12px">${esc(d.note)}</p>` : ''}</div>
<div class="card"><h2>Meals</h2><div class="rows" style="margin-top:6px">${(d.meals || []).map(m => `<div class="row" style="align-items:flex-start;min-height:0;padding:10px 0;display:block"><div style="display:flex;justify-content:space-between"><b>${esc(m.n)}</b><span class="sub">${esc(m.t)}</span></div><div style="font-size:14px">${esc(m.i)}</div></div>`).join('')}</div></div></div>`;
}
function pDiet(c) {
  const sel = `<select class="in" id="dtpl" aria-label="Apply a diet template" style="width:auto;height:44px"><option value="">${c.diet ? 'Replace with template…' : 'Use a template…'}</option>${Object.keys(DT).map(k => `<option>${esc(k)}</option>`).join('')}</select>`;
  return `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-a="editDiet">${c.diet ? 'Edit diet' : 'Write diet plan'}</button>${sel}</div>${c.diet ? dietView(c.diet) : '<div class="card"><p class="muted" style="margin:0">No diet plan yet.</p></div>'}`;
}
function progressView(c, trainer) {
  const ks = cks(c.id), M = [['weight', 'Weight'], ['waist', 'Waist'], ['bf', 'Body fat']];
  return `<div class="card"><div class="ch"><div class="tabs">${M.map(([k, l]) => `<button data-m="${k}" aria-selected="${S.metric === k}">${l}</button>`).join('')}</div><button class="btn pri" data-a="checkin">+ Check-in</button></div><svg class="chart" data-m="${S.metric}" data-c="${esc(c.id)}" role="img" aria-label="Progress chart"></svg></div>
<div class="card"><h2>Check-ins</h2><div class="rows" style="margin-top:6px">${ks.map(k => `<div class="row" style="align-items:flex-start">${k.hasPhoto ? `<img class="thumb" data-ph="${esc(k.id)}" data-zoom="${esc(k.id)}" alt="Progress photo ${esc(fmtD(k.date))}">` : ''}<span style="flex:1"><b>${fmtD(k.date)}${num(k.weight) != null ? ' · ' + esc(k.weight) + ' kg' : ''}</b><div class="sub">${[k.waist && 'Waist ' + k.waist + ' cm', k.chest && 'Chest ' + k.chest + ' cm', k.arms && 'Arms ' + k.arms + ' cm', k.bf && 'Body fat ' + k.bf + '%', k.energy && 'Energy ' + k.energy + '/5'].filter(Boolean).map(esc).join(' · ')}</div>${k.note ? `<div style="font-size:14px;margin-top:2px">${esc(k.note)}</div>` : ''}${trainer && k.by === 'client' ? '' : ''}</span><button class="x" data-delck="${esc(k.id)}" aria-label="Delete check-in">×</button></div>`).join('') || '<div class="empty">No check-ins yet. Log weight and measurements once a week.</div>'}</div></div>`;
}
function calendar(c) {
  const start = addDays(today(), -27); let cells = '';
  for (let i = 0; i < 28; i++) { const d = addDays(start, i), dn = doneOn(c.id, d), pl = dayOf(c, d); const p = dn && dn.total ? dn.count / dn.total : 0; cells += `<div class="${p >= .99 ? 'f' : p > 0 ? 'p' : pl && d < today() && (!c.program?.start || d >= c.program.start) ? 'x' : ''}" title="${fmtD(d)}">${pd(d).getDate()}</div>`; }
  return `<div class="card"><div class="ch"><h2>Last 4 weeks</h2><span class="sub"><span class="tag" style="background:var(--p);color:var(--onp)">All sets</span> <span class="tag p">Some</span> <span class="tag bad">Missed</span></span></div><div class="cal">${cells}</div></div>`;
}
function pLog(c) {
  const ds = dones(c.id).filter(d => d.count);
  return calendar(c) + `<div class="card"><h2>Completed workouts</h2><div class="rows" style="margin-top:6px">${ds.map(d => `<details class="row" style="display:block"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:10px;list-style:none"><span><b>${esc(d.title || 'Workout')}</b><div class="sub">${fmtD(d.date)}${d.mins ? ' · ' + d.mins + ' min' : ''}</div></span><span class="tag ${d.count >= d.total ? 'ok' : 'warn'}">${d.count}/${d.total} sets</span></summary><div style="margin-top:8px">${(d.ex || []).map(e => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:4px 0"><span>${esc(e.n)}</span><span class="sub" style="text-align:right">${(e.sets || []).filter(s => s.done).map(s => esc((s.kg ?? '–') + '×' + (s.reps ?? '–'))).join(', ') || '—'}</span></div>`).join('')}</div></details>`).join('') || '<div class="empty">Nothing logged yet. Workouts appear here as soon as the client ticks off sets.</div>'}</div></div>`;
}
function payView(c, edit) {
  const ps = (c.payments || []).slice().sort((a, b) => a.date < b.date ? 1 : -1), r = renewState(c), tot = ps.reduce((s, p) => s + (+p.amount || 0), 0);
  return `<div class="card"><div class="ch"><h2>Membership</h2>${edit ? '<button class="btn pri" data-a="pay">+ Record payment</button>' : ''}</div><div class="kv"><div><span>Status</span><b>${r ? `<span class="tag ${r.k}">${esc(r.t)}</span>` : 'Not set'}</b></div><div><span>Package</span><b>${esc(c.plan || '—')}</b></div><div><span>Monthly fee</span><b>${inr(c.fee)}</b></div><div><span>Total paid</span><b>${inr(tot)}</b></div></div></div>
<div class="card"><h2>Payment history</h2><div class="rows" style="margin-top:6px">${ps.map(p => `<div class="row"><span style="flex:1"><b>${inr(p.amount)}</b><div class="sub">${fmtD(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</div></span>${edit ? `<button class="x" data-delpay="${esc(p.id)}" aria-label="Delete payment">×</button>` : ''}</div>`).join('') || '<div class="empty">No payments recorded.</div>'}</div></div>`;
}
const shareMsg = c => { const s = st(); return `Hey! I've been training with ${s.trainerName || 'Shafi'}${s.gymName ? ' at ' + s.gymName : ''}. Join with my code ${c.code} and get ${s.friendOffer}. ${APP_LINK}`; };
function refView(c, trainer) {
  const r = refStats(c), s = st(), msg = shareMsg(c), friends = trainer ? refsOf(c.id) : [], by = trainer && c.referredBy ? byId(c.referredBy) : null;
  return `<div class="g2"><div class="card"><h2>${trainer ? 'Referral code' : 'Your referral code'}</h2><div class="code" style="margin:12px 0">${esc(c.code)}</div><p class="muted" style="margin:0">Friends get ${esc(s.friendOffer)}. ${trainer ? esc(first(c.name)) + ' earns' : 'You earn'} ${esc(s.reward)} for each friend who joins and pays.</p><div class="acts"><button class="btn" data-copy="${esc(msg)}">Copy invite</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Share on WhatsApp</a></div></div>
<div class="card"><h2>Rewards</h2><div class="kv" style="margin-top:12px"><div><span>Friends referred</span><b>${r.total}</b></div><div><span>Joined and paid</span><b>${r.paid}</b></div><div><span>Given</span><b>${r.red}</b></div><div><span>${trainer ? 'To give' : 'Waiting for you'}</span><b style="color:var(--p)">${r.bal}</b></div></div>${trainer ? `<div class="acts">${r.bal ? '<button class="btn pri" data-a="redeem">Mark 1 given</button>' : ''}${r.red ? '<button class="btn" data-a="unredeem">Undo</button>' : ''}</div>` : ''}</div></div>
${trainer ? `<div class="card"><h2>Friends referred</h2><div class="rows" style="margin-top:6px">${friends.map(x => `<button class="row" data-open="${esc(x.id)}">${avatar(x, 36)}<span style="flex:1"><span class="nm">${esc(x.name)}</span><span class="sub">Joined ${fmtD(x.start)}</span></span>${paidOnce(x) ? '<span class="tag ok">Paid</span>' : '<span class="tag warn">Not paid yet</span>'}</button>`).join('') || '<div class="empty">No one yet.</div>'}</div>${by ? `<p class="hint">Referred by ${esc(by.name)}.</p>` : ''}</div>` : ''}`;
}

/* ================= trainer: programs ================= */
function tPrograms() {
  const assigned = p => S.clients.filter(c => c.program?.from === p.id).length;
  return head('Programs', 'Weekly splits you can assign to clients', `<button class="btn pri" data-a="newProgram">${ic('plus', 16, '#17181A', 2.6)}New program</button>`) +
    `<div class="g3">${S.programs.map(p => { const wd = p.days.filter(d => !d.rest && d.ex.length); return `<button class="card" data-editprog="${esc(p.id)}" style="text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px"><h2>${esc(p.name)}</h2><span class="tag p">${assigned(p)} client${assigned(p) === 1 ? '' : 's'}</span></div><div class="sub">${wd.length} days a week · ${p.weeks || '—'} weeks</div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px">${p.days.map((d, i) => `<span style="text-align:center;font-size:11px;padding:6px 0;border-radius:8px;${d.rest || !d.ex.length ? 'color:var(--m);border:1px dashed var(--line)' : 'background:var(--pS);color:var(--p);font-weight:600'}">${DAYS[i][0]}</span>`).join('')}</div></button>`; }).join('')}</div>
${S.programs.length ? '' : '<div class="card"><p class="muted" style="margin:0">No programs yet. Start from a template below or make your own.</p></div>'}
<div class="card"><div class="ch"><h2>Start from a template</h2></div><div class="rows">${TEMPLATES.map((t, i) => `<div class="row"><span style="flex:1"><b>${esc(t.name)}</b><div class="sub">${t.days.filter(d => !d.rest).length} days a week · ${t.weeks} weeks</div></span><button class="btn sm soft" data-tpl="${i}">Use template</button></div>`).join('')}</div></div>`;
}
function openBuilder(draft, target) { S.draft = JSON.parse(JSON.stringify(draft)); S.draft.target = target; S.pday = S.draft.days.findIndex(d => !d.rest); if (S.pday < 0) S.pday = 0; go('builder'); }
function tBuilder() {
  const p = S.draft; if (!p) { S.view = 'programs'; return tPrograms(); }
  const d = p.days[S.pday], forClient = p.target && p.target !== 'program' ? byId(p.target) : null;
  return `<div class="head"><button class="icon" data-a="closeBuilder" aria-label="Back">${ic('back')}</button><div class="t"><small>${forClient ? 'Program for ' + esc(forClient.name) : 'Program'}</small><input class="in" data-pf="name" value="${esc(p.name)}" aria-label="Program name" style="font-size:22px;font-weight:800;height:48px;margin-top:4px;max-width:420px"></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">${forClient ? '' : (p.id ? '<button class="btn danger" data-a="delProgram">Delete</button>' : '')}<button class="btn" data-a="saveProgram">${forClient ? 'Save for ' + esc(first(forClient.name)) : 'Save'}</button>${forClient ? '' : '<button class="btn pri" data-a="assignProgram">Save &amp; assign</button>'}</div></div>
<div class="card" style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end"><div style="width:120px"><label class="l" for="p_weeks" style="margin-top:0">Length (weeks)</label><input class="in" id="p_weeks" data-pf="weeks" type="number" inputmode="numeric" value="${esc(p.weeks || '')}"></div><p class="hint" style="flex:1;min-width:200px;margin:0 0 12px">Set each weekday as a workout or rest. Clients see today’s workout and log their sets against it.</p></div>
<div class="days">${p.days.map((x, i) => `<button data-pday="${i}" aria-pressed="${S.pday === i}" class="${x.rest ? 'rd' : ''}"><small>${DAYS[i]}</small><b>${esc(x.rest ? 'Rest' : x.title || 'Workout')}</b></button>`).join('')}</div>
<div class="card stack"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end"><div style="flex:1;min-width:180px"><label class="l" for="d_title" style="margin-top:0">${DAYS_LONG[S.pday]} workout name</label><input class="in" id="d_title" data-df="title" value="${esc(d.rest ? '' : d.title)}" placeholder="e.g. Push day" ${d.rest ? 'disabled' : ''}></div>
<button class="btn ${d.rest ? 'pri' : ''}" data-a="toggleRest">${d.rest ? 'Make it a workout day' : 'Make it a rest day'}</button>${d.rest ? '' : '<button class="btn" data-a="copyDay">Copy to…</button>'}</div>
${d.rest ? '<p class="muted" style="margin:0">Rest day. Nothing scheduled.</p>' : `<div class="stack" style="gap:10px">${d.ex.map((e, i) => `<div class="exed"><div class="top"><span class="tag">${i + 1}</span><input list="exlib" data-ef="${i}:n" value="${esc(e.n)}" placeholder="Exercise" aria-label="Exercise name" style="flex:1;font-weight:600"><button class="x" data-exup="${i}" aria-label="Move up">${ic('up', 16)}</button><button class="x" data-exdel="${i}" aria-label="Remove exercise">×</button></div>
<div class="f5"><label>Sets<input data-ef="${i}:sets" type="number" inputmode="numeric" value="${esc(e.sets)}"></label><label>Reps<input data-ef="${i}:reps" value="${esc(e.reps)}" placeholder="8-10"></label><label>Rest (s)<input data-ef="${i}:rest" type="number" inputmode="numeric" value="${esc(e.rest)}"></label><label>Target<input data-ef="${i}:target" value="${esc(e.target)}" placeholder="60 kg / RPE 8"></label></div>
<input data-ef="${i}:cue" value="${esc(e.cue)}" placeholder="Coaching cue (optional), e.g. pause 1 s at the bottom" aria-label="Coaching cue"><div class="exopts">${i < d.ex.length - 1 ? `<label class="ssl"><input type="checkbox" data-ss="${i}" ${e.ss ? 'checked' : ''}><span>Superset with next exercise</span></label>` : '<span></span>'}${G.patternOf(e.n) ? `<button type="button" class="btn ghost sm" data-demo="${esc(e.n)}" data-cue="${esc(e.cue || '')}">${ic('play', 14, '#D4A877')}Demo</button>` : ''}</div></div>`).join('')}
<button class="btn soft" data-a="addEx" style="height:48px">${ic('plus', 16, '#D4A877', 2.6)}Add exercise</button></div>`}
<datalist id="exlib">${EXLIB.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>`;
}

/* ================= trainer: referrals & settings ================= */
function tRefs() {
  const s = st(), all = S.clients.map(c => ({ c, ...refStats(c) })), lead = all.filter(x => x.total).sort((a, b) => b.paid - a.paid || b.total - a.total);
  const tr = S.clients.filter(c => c.referredBy).length, owe = all.reduce((a, x) => a + x.bal, 0);
  return head('Referrals', 'Clients who bring friends') + `<div class="kpis"><div class="kpi hot"><span>From referrals</span><b>${tr}</b><small>clients</small></div><div class="kpi"><span>Share of clients</span><b>${S.clients.length ? Math.round(tr / S.clients.length * 100) : 0}%</b></div><div class="kpi"><span>Rewards to give</span><b>${owe}</b><small>${inr(owe * (+s.rewardValue || 0))}</small></div><div class="kpi"><span>Friend offer</span><b style="font-size:16px;margin-top:8px">${esc(s.friendOffer)}</b></div></div>
<div class="card"><div class="ch"><h2>Leaderboard</h2><button class="btn sm" data-go="settings">Change rewards</button></div><div class="rows">${lead.map((x, i) => `<button class="row" data-open="${esc(x.c.id)}" data-t="referral"><b style="width:22px;color:var(--p)">${i + 1}</b>${avatar(x.c, 36)}<span style="flex:1"><span class="nm">${esc(x.c.name)}</span><span class="sub">${x.total} referred · ${x.paid} paid</span></span>${x.bal ? `<span class="tag p">${x.bal} to give</span>` : ''}</button>`).join('') || '<div class="empty">No referrals yet. Clients find their code in the app under Me.</div>'}</div></div>`;
}
function tSettings() {
  const s = st();
  return head('Settings', 'Your profile shows on the login page and on clients’ screens') + `<form id="profForm" class="stack">
<div class="card"><h2>Your profile</h2><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:12px">${isPhoto(s.photo) ? `<img src="${esc(s.photo)}" alt="" style="width:88px;height:110px;object-fit:cover;border-radius:14px">` : '<div style="width:88px;height:110px;border-radius:14px;background:var(--line2);display:grid;place-items:center" class="muted">No photo</div>'}<div style="flex:1;min-width:200px"><label class="l" for="pf_photo" style="margin-top:0">Photo</label><label class="up" for="pf_photo"><input id="pf_photo" class="vh" type="file" accept="image/*"><span class="ui">${ic('camera', 22, '#D4A877')}</span><span><b>Change photo</b><small>JPG or PNG</small></span></label><p class="hint">A tall, clear photo works best.</p>${s.photo ? '<button type="button" class="btn sm danger" data-a="rmPhoto">Remove photo</button>' : ''}</div></div>
<div class="f2"><div><label class="l" for="pf_name">Your name</label><input class="in" id="pf_name" value="${esc(s.trainerName)}"></div><div><label class="l" for="pf_gym">Gym or brand</label><input class="in" id="pf_gym" value="${esc(s.gymName)}"></div></div>
<label class="l" for="pf_tag">Title</label><input class="in" id="pf_tag" value="${esc(s.tagline)}" placeholder="e.g. IFBB Pro, head coach">
<div class="f2"><div><label class="l" for="pf_years">Years coaching</label><input class="in" id="pf_years" value="${esc(s.years)}"></div><div><label class="l" for="pf_trained">Clients trained</label><input class="in" id="pf_trained" value="${esc(s.trained)}" placeholder="e.g. 300+"></div></div>
<label class="l" for="pf_ig">Instagram username</label><input class="in" id="pf_ig" value="${esc(s.instagram)}" placeholder="_sh4fii._">
<label class="l" for="pf_ach">Achievements, one per line: year | achievement</label><textarea class="in" id="pf_ach" placeholder="2023 | Mr Kerala, 2nd place">${esc((s.achievements || []).map(a => (a.year ? a.year + ' | ' : '') + a.text).join('\n'))}</textarea></div>
<div class="card"><h2>Photos and certificates</h2><p class="hint">Clients see these on their Me screen, and they show on the install page. Tap × to remove one.</p><div style="margin-top:10px">${galGrid(true)}</div>${galL().length < GALDEF.length ? '<button type="button" class="btn sm" data-a="galReset" style="margin-top:10px">Restore all photos</button>' : ''}</div>
<div class="card"><h2>Referral rewards</h2><div class="f2"><div><label class="l" for="pf_rw">Referrer gets</label><input class="in" id="pf_rw" value="${esc(s.reward)}"></div><div><label class="l" for="pf_rv">Reward value (₹)</label><input class="in" id="pf_rv" type="number" value="${esc(s.rewardValue)}"></div></div><label class="l" for="pf_fo">New friend gets</label><input class="in" id="pf_fo" value="${esc(s.friendOffer)}"></div>
<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri lg" type="submit">Save</button><button class="btn lg" type="button" data-a="exportAll">${ic('xls', 16, '#7FBF8E')}Export all clients</button><button class="btn lg" type="button" data-a="signout">Sign out</button></div>
<p class="hint">Signed in as ${esc(S.user.email)}.</p></form>`;
}

/* ================= client: onboarding ================= */
const OB_STEPS = ['Your body', 'Goal & experience', 'Health', 'Food & routine'];
const chips = (name, opts, cur) => `<div class="chips">${opts.map(o => `<label><input type="radio" name="${name}" value="${esc(o)}"${cur === o ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`;
function vOnboard() {
  if (!S.ob) S.ob = { step: 0, data: { ...(S.me.profile || {}) } };
  const o = S.ob, p = o.data, s = st();
  const F = [
    `<label class="l">Sex</label>${chips('sex', ['Male', 'Female', 'Other'], p.sex)}
<div class="f2"><div><label class="l" for="o_age">Age</label><input class="in" id="o_age" type="number" inputmode="numeric" value="${esc(p.age)}"></div><div><label class="l" for="o_height">Height (cm)</label><input class="in" id="o_height" type="number" inputmode="decimal" value="${esc(p.height)}"></div>
<div><label class="l" for="o_weight">Weight now (kg)</label><input class="in" id="o_weight" type="number" step="0.1" inputmode="decimal" value="${esc(p.weight)}"></div><div><label class="l" for="o_goalWeight">Goal weight (kg)</label><input class="in" id="o_goalWeight" type="number" step="0.1" inputmode="decimal" value="${esc(p.goalWeight)}"></div></div>`,
    `<label class="l">Main goal</label>${chips('goal', ['Lose fat', 'Build muscle', 'Get stronger', 'Get fitter', 'Sport performance'], p.goal)}
<label class="l">Training experience</label>${chips('experience', ['New to the gym', 'Under 1 year', '1–3 years', '3+ years'], p.experience)}
<label class="l">Days a week you can train</label>${chips('daysPerWeek', ['2', '3', '4', '5', '6'], p.daysPerWeek)}`,
    `<label class="l" for="o_injuries">Any injuries or pain? Where?</label><textarea class="in" id="o_injuries" placeholder="e.g. lower back pain when lifting, old knee injury">${esc(p.injuries)}</textarea>
<label class="l" for="o_conditions">Medical conditions (optional)</label><input class="in" id="o_conditions" value="${esc(p.conditions)}" placeholder="e.g. asthma, high blood pressure">
<label class="l" for="o_meds">Medicines you take (optional)</label><input class="in" id="o_meds" value="${esc(p.meds)}"><p class="hint">Only ${SH()} can see this.</p>`,
    `<label class="l">What do you eat?</label>${chips('diet', ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan'], p.diet)}
<label class="l" for="o_allergies">Food allergies or foods you avoid</label><input class="in" id="o_allergies" value="${esc(p.allergies)}" placeholder="e.g. no dairy">
<div class="f2"><div><label class="l" for="o_sleep">Sleep (hours a night)</label><input class="in" id="o_sleep" type="number" inputmode="decimal" value="${esc(p.sleep)}"></div><div><label class="l" for="o_activity">Your day</label><select class="in" id="o_activity">${['', 'Desk job', 'On my feet', 'Physical work', 'Student'].map(x => `<option${p.activity === x ? ' selected' : ''}>${x}</option>`).join('')}</select></div></div>
<label class="l" for="o_notes">Anything else ${SH()} should know?</label><textarea class="in" id="o_notes">${esc(p.notes)}</textarea>`];
  return `<div class="loading" style="place-items:start center;padding:24px 16px 60px"><form id="obForm" class="card" style="width:100%;max-width:560px;padding:24px">
<div style="display:flex;align-items:center;gap:10px">${coachAv(40)}<div style="flex:1"><small class="muted">${o.step + 1} of ${OB_STEPS.length}</small><div style="font-weight:600">${SH()} needs a few details</div></div>${S.me.profile?.done ? '<button type="button" class="btn ghost sm" data-a="obClose">Close</button>' : ''}</div>
<div class="steps">${OB_STEPS.map((_, i) => `<i class="${i <= o.step ? 'on' : ''}"></i>`).join('')}</div>
<h1 style="font-size:26px;font-weight:800">${OB_STEPS[o.step]}</h1>${F[o.step]}
<div class="acts" style="justify-content:space-between">${o.step ? '<button type="button" class="btn lg" data-a="obBack">Back</button>' : '<span></span>'}<button type="submit" class="btn pri lg" id="obNext">${o.step === OB_STEPS.length - 1 ? 'Finish' : 'Continue'}</button></div></form></div>`;
}
function readOb() {
  const f = $('#obForm'); if (!f) return; const p = S.ob.data;
  f.querySelectorAll('input[type=radio]:checked').forEach(r => p[r.name] = r.value);
  f.querySelectorAll('[id^=o_]').forEach(e => p[e.id.slice(2)] = e.value.trim());
}

/* ================= client: views ================= */
function cToday() {
  const c = S.me, t = today(), d = dayOf(c, t), dn = doneOn(c.id, t), ws = weekStart(t);
  let nxt = null; for (let i = 1; i <= 7; i++) { const x = addDays(t, i); if (dayOf(c, x)) { nxt = x; break; } }
  const notes = (c.coachNotes || []).slice(-2).reverse(), l = lastCk(c.id), ch = wChange(c.id), r = renewState(c);
  const wkDone = [0, 1, 2, 3, 4, 5, 6].filter(i => didTrain(c.id, addDays(ws, i))).length, wkPlan = [0, 1, 2, 3, 4, 5, 6].filter(i => dayOf(c, addDays(ws, i))).length;
  let card;
  if (!c.program) card = `<div class="card"><h2>Your program is on its way</h2><p class="muted" style="margin:6px 0 0">${SH()} is building your plan from the details you sent. It’ll appear here.</p></div>`;
  else if (d) { const tot = d.ex.reduce((a, e) => a + (+e.sets || 0), 0); card = `<div class="wcard"><span class="pill">${esc(c.program.name)}</span><div><h2>${esc(d.title)}</h2><p>${d.ex.length} exercises · ${tot} sets${dn ? ` · ${dn.count}/${dn.total} done` : ''}</p></div><button class="btn" data-a="startWorkout">${ic('play', 16, '#D4A877')}${dn && dn.count ? (dn.count >= dn.total ? 'View workout' : 'Continue workout') : 'Start workout'}</button></div>`; }
  else card = `<div class="card"><h2>Rest day</h2><p class="muted" style="margin:6px 0 0">${nxt ? `Next: <b style="color:var(--ink)">${esc(dayOf(c, nxt).title)}</b> on ${DAYS_LONG[midx(nxt)]}${c.time ? ' at ' + esc(c.time) : ''}.` : 'Recover well.'}</p></div>`;
  return head('Hey ' + esc(first(c.name)), new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })) +
    `<div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = addDays(ws, i), on = x === t, pl = dayOf(c, x), dt = didTrain(c.id, x); return `<div class="${on ? 'on' : ''}">${DAYS[i]}<b>${pd(x).getDate()}</b><i class="${dt ? 'd' : on && pl ? 't' : pl ? 'm' : ''}"></i></div>`; }).join('')}</div>
<div class="cols"><div class="stack">${card}${notes.length ? `<div class="card"><div class="ch"><h2>From ${SH()}</h2></div><div class="stack" style="gap:12px">${notes.map(n => `<div class="note">${coachAv(36)}<div style="flex:1"><div style="font-size:15px">${esc(n.text)}</div><div class="sub">${fmtD(ymd(new Date(n.at)))}</div></div></div>`).join('')}</div></div>` : ''}</div>
<div class="stack"><div class="g2"><div class="kpi"><span>This week</span><b>${wkDone}/${wkPlan}</b><small>workouts</small></div><div class="kpi"><span>Weight</span><b>${l && num(l.weight) != null ? esc(l.weight) : '—'}</b><small style="color:${ch == null ? 'var(--m)' : ch <= 0 ? 'var(--ok)' : 'var(--bad)'}">${ch == null ? 'kg' : (ch > 0 ? '+' : '') + ch + ' kg'}</small></div></div>
${(() => { const sk = streakOf(c); return `<button type="button" class="card streakmini" data-go="progress">${FLAME}<div style="flex:1;text-align:left"><b>${sk.weeks ? sk.weeks + '-week streak' : 'Start a streak'}</b><div class="sub">${sk.weeks ? 'Hit your planned days to keep it going.' : 'Complete your planned workouts this week.'}</div></div><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A39D94" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`; })()}
<div class="card"><h2>Weekly check-in</h2><p class="muted" style="margin:6px 0 12px">${l ? 'Last one ' + fmtD(l.date) + '.' : 'No check-ins yet.'} ${!l || diff(l.date, t) >= 7 ? 'Time for a new one.' : ''}</p><button class="btn pri" data-a="checkin">Log check-in</button></div>
${r ? `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><h2>Membership</h2><div class="sub">${esc(c.plan || '')}</div></div><span class="tag ${r.k}">${esc(r.t)}</span></div>` : ''}</div></div>`;
}
function cPlan() {
  const c = S.me;
  return head('My plan', c.program ? esc(c.program.name) : '') + `<div class="cols"><div class="stack"><h2 style="font-size:18px">Workouts</h2>${c.program ? programWeek(c.program, { open: midx(today()) }) : `<div class="card"><p class="muted" style="margin:0">${SH()} hasn’t assigned a program yet.</p></div>`}</div><div class="stack"><h2 style="font-size:18px">Diet</h2>${c.diet ? dietView(c.diet).replace('class="g2"', 'class="stack"') : '<div class="card"><p class="muted" style="margin:0">No diet plan yet.</p></div>'}</div></div>`;
}
const cProgress = () => head('Progress') + `<div class="cols"><div class="stack">${streakCard(S.me)}${strengthCard(S.me)}</div><div class="stack">${progressView(S.me, false)}</div></div>`;
function cMe() {
  const c = S.me, s = st(), p = c.profile || {};
  return head(esc(c.name), esc(S.user.email)) + `<div class="cols"><div class="stack"><div class="card"><div class="ch"><h2>My details</h2><button class="btn sm" data-a="editProfile">Edit</button></div><div class="kv">${profileRows(p).slice(0, 8).map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div>${payView(c, false)}</div>
<div class="stack">${refView(c, false).replace('class="g2"', 'class="stack"')}${shafiCard()}
<button class="btn lg" data-a="signout">Sign out</button></div></div>`;
}

/* ================= live workout ================= */
let liveTimer = null, restLeft = 0, restTotal = 0, saveT = null;
function startWorkout() {
  const c = S.me, t = today(), d = dayOf(c, t); if (!d) return;
  const ex = (doneOn(c.id, t)?.ex) ? JSON.parse(JSON.stringify(doneOn(c.id, t).ex)) : null;
  S.live = { date: t, title: d.title, started: doneOn(c.id, t)?.started || Date.now(), ex: d.ex.map((e, i) => { const prev = (prevSets(c.id, e.n, t) || []).filter(s => !s.w); const old = ex && ex.find(x => lc(x.n) === lc(e.n)); return { ...e, prev, sets: Array.from({ length: Math.max(1, +e.sets || 1) }, (_, j) => old?.sets?.[j] || { kg: prev[j]?.kg ?? '', reps: '', done: false }) }; }) };
  if (ex) S.live.ex.forEach(e => { const old = ex.find(x => lc(x.n) === lc(e.n)); if (old) { e.sets = old.sets; e.warmed = old.sets.some(s => s.w); } });
  player.classList.add('open'); document.body.style.overflow = 'hidden'; document.body.classList.add('pl-open'); drawPlayer();
  G.unlockAudio(); G.keepAwake.want = true; G.keepAwake(true);
  clearInterval(liveTimer); liveTimer = setInterval(tick, 1000);
}
function liveCounts() { let n = 0, t = 0; for (const e of S.live.ex) for (const s of e.sets) { if (s.w) continue; t++; if (s.done) n++; } return [n, t]; }
function drawPlayer() {
  const L = S.live, [n, t] = liveCounts(), curI = L.ex.findIndex(e => e.sets.some(s => !s.done && !s.w) || e.sets.some(s => !s.done));
  const ssOn = i => L.ex[i]?.ss && L.ex[i + 1], ssIn = i => ssOn(i) || ssOn(i - 1);
  player.innerHTML = `<div class="in-w"><div class="ptop"><button class="icon" data-a="hideWorkout" aria-label="Minimise workout">${ic('down')}</button><div class="t"><small>${esc(L.title)}</small><b id="ptime">${mmss(Math.floor((Date.now() - L.started) / 1000))}</b></div><span class="tag ${n === t ? 'ok' : 'p'}">${n}/${t}</span></div>
<div class="prog">${L.ex.map((e, i) => `<i class="${e.sets.every(s => s.done || s.w) ? 'd' : i === curI ? 'c' : ''}"></i>`).join('')}</div>
${L.ex.map((e, i) => { let wn = 0; const hasDemo = !!G.patternOf(e.n); return `<div class="ex ${i === curI ? 'cur' : ''}${ssIn(i) ? ' ssx' : ''}${ssOn(i - 1) ? ' ssj' : ''}"><div class="exh"><div style="flex:1;min-width:0"><small class="muted">Exercise ${i + 1} of ${L.ex.length}</small>${ssIn(i) ? ' <span class="tag p" style="padding:2px 8px;font-size:11px">Superset</span>' : ''}<h3>${esc(e.n)}</h3><div class="sub">${esc(e.sets.filter(s => !s.w).length)} × ${esc(e.reps)}${e.rest ? ' · rest ' + e.rest + ' s' : ''}${e.target ? ' · ' + esc(e.target) : ''}</div></div>${hasDemo ? `<button class="dthumb big" data-demo="${esc(e.n)}" data-cue="${esc(e.cue || '')}" aria-label="How to do ${esc(e.n)}">${G.demoSVG(e.n, 72, i !== curI)}<span>How to</span></button>` : ''}</div>${e.cue ? `<div class="cue"><b>${SH()}:</b> ${esc(e.cue)}</div>` : ''}
<div class="sets"><div class="set h"><span style="text-align:center">Set</span><span>Last time</span><span style="text-align:center">kg</span><span style="text-align:center">Reps</span><span></span></div>
${e.sets.map((s, j) => { const lab = s.w ? 'W' : String(++wn), pv = s.w ? null : e.prev[wn - 1]; return `<div class="set ${s.done ? 'done' : ''}${s.w ? ' wu' : ''}"><span class="n">${lab}</span><span class="prev">${s.pr ? '<b class="pr">PR</b> ' : ''}${s.w ? 'Warm-up' : pv && pv.done ? esc((pv.kg || '–') + ' × ' + (pv.reps || '–')) : '—'}</span><input inputmode="decimal" aria-label="${s.w ? 'Warm-up' : 'Set ' + wn} kg" data-lk="${i}:${j}:kg" value="${esc(s.kg)}" placeholder="${esc(pv?.kg ?? '')}"><input inputmode="numeric" aria-label="${s.w ? 'Warm-up' : 'Set ' + wn} reps" data-lk="${i}:${j}:reps" value="${esc(s.reps)}" placeholder="${esc(s.w ? '' : String(e.reps).split(/[-–]/).pop())}"><button class="ck" data-ldone="${i}:${j}" aria-label="${s.done ? 'Undo' : 'Mark'} ${s.w ? 'warm-up' : 'set ' + wn} ${s.done ? '' : 'done'}">${s.done ? ic('check', 18, '#fff', 3) : ''}</button></div>`; }).join('')}
</div><div class="exacts"><button class="btn ghost sm" data-laddset="${i}">+ Add set</button>${!e.warmed && !e.sets.some(s => s.done) ? `<button class="btn ghost sm" data-warm="${i}">Warm-up sets</button>` : ''}<button class="btn ghost sm" data-plates="${i}">Plates</button></div></div>`; }).join('')}</div>
<div class="rest ${restLeft > 0 ? 'on' : ''}" id="restBox"><svg class="ring" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="rgba(23,24,26,.25)" stroke-width="4"/><circle id="rring" cx="20" cy="20" r="18" fill="none" stroke="#17181A" stroke-width="4" stroke-linecap="round" stroke-dasharray="113.1" stroke-dashoffset="${restTotal ? ((1 - restLeft / restTotal) * 113.1).toFixed(1) : 0}" transform="rotate(-90 20 20)"/></svg><span style="font-size:13px;font-weight:700">Rest</span><b id="rtime">${mmss(restLeft)}</b><button class="btn sm rb" data-a="restMinus" aria-label="15 seconds less">−15</button><button class="btn sm rb" data-a="rest15" aria-label="15 seconds more">+15</button><button class="btn sm" data-a="restSkip">Skip</button></div>
<div class="pbot"><div class="in-w" style="display:flex;gap:10px"><button class="btn lg" data-a="hideWorkout" style="flex:1">Later</button><button class="btn pri lg" data-a="finishWorkout" style="flex:2">${n === t ? 'Finish workout' : 'Finish (' + n + '/' + t + ' sets)'}</button></div></div>`;
  G.mountAnims(player);
}
function tick() {
  if (!S.live) return; const e = document.getElementById('ptime'); if (e) e.textContent = mmss(Math.floor((Date.now() - S.live.started) / 1000));
  if (restLeft > 0) { restLeft--; const r = document.getElementById('rtime'); if (r) r.textContent = mmss(restLeft); const rg = document.getElementById('rring'); if (rg && restTotal) rg.setAttribute('stroke-dashoffset', ((1 - restLeft / restTotal) * 113.1).toFixed(1)); if (restLeft > 0 && restLeft <= 3) { G.beep(660, 90, .18); G.buzz(40); } if (!restLeft) { document.getElementById('restBox')?.classList.remove('on'); G.beep(988, 380, .3); G.buzz([200, 90, 200]); toast('Rest done · next set'); } }
}
function saveLive(now) {
  clearTimeout(saveT); const go2 = async () => {
    const L = S.live; if (!L) return; const [n, t] = liveCounts();
    const rec = { date: L.date, id: L.date, title: L.title, ex: L.ex.map(e => ({ n: e.n, sets: e.sets })), count: n, total: t, started: L.started, mins: Math.round((Date.now() - L.started) / 60000), at: Date.now() };
    S.done[S.me.id] = [rec, ...dones(S.me.id).filter(x => x.date !== L.date)];
    try { await api('done/' + encodeURIComponent(S.me.id) + '/' + L.date, 'PUT', rec); } catch (e) { toast('Not saved yet: ' + e.message); }
  };
  if (now) return go2(); saveT = setTimeout(go2, 700);
}
function closePlayer() { player.classList.remove('open'); document.body.style.overflow = ''; document.body.classList.remove('pl-open'); clearInterval(liveTimer); restLeft = 0; restTotal = 0; S.live = null; G.keepAwake.want = false; G.keepAwake(false); render(); }

/* ================= chart ================= */
function draw(svg) {
  const id = svg.dataset.c, m = svg.dataset.m;
  const pts = cks(id).filter(k => num(k[m]) != null).map(k => ({ d: k.date, v: +k[m] })).sort((a, b) => a.d < b.d ? -1 : 1);
  const W = svg.clientWidth || 320, H = 200, L = 40, R = 12, T = 22, B = 26; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (pts.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="#A39D94" font-size="14">Two or more check-ins draw the trend</text>`; return; }
  const t0 = pd(pts[0].d), span = Math.max(1, pd(pts.at(-1).d) - t0);
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)); const pp = Math.max(.5, (hi - lo) * .15); lo -= pp; hi += pp;
  const x = d => L + (pd(d) - t0) / span * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B), u = { weight: ' kg', waist: ' cm', bf: '%' }[m];
  const g = [0, .5, 1].map(f => { const v = lo + (hi - lo) * (1 - f); return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2C2D31"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#A39D94">${v.toFixed(m === 'weight' ? 1 : 0)}</text>`; }).join('');
  const line = pts.map(p => `${x(p.d).toFixed(1)},${y(p.v).toFixed(1)}`).join(' '), a = pts[0], b = pts.at(-1);
  svg.innerHTML = g + `<polyline points="${L},${H - B} ${line} ${W - R},${H - B}" fill="#D4A877" opacity=".08"/><polyline points="${line}" fill="none" stroke="#D4A877" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map(p => `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="3.5" fill="#fff" stroke="#D4A877" stroke-width="2"/>`).join('') +
    `<text x="${x(b.d)}" y="${y(b.v) - 10}" text-anchor="end" font-size="13" font-weight="700" fill="#EDE8E1">${b.v}${u}</text><text x="${L}" y="${H - 6}" font-size="12" fill="#A39D94">${fmtD(a.d)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="12" fill="#A39D94">${fmtD(b.d)}</text>`;
}
const ro = new ResizeObserver(es => es.forEach(e => draw(e.target)));

/* ================= sheets ================= */
let M = null;
function closeM() { ov.classList.remove('open'); M = null; }
function openM(kind, arg) {
  M = { kind, arg }; const c = byId(S.cid); let h = '';
  if (kind === 'client') {
    const x = arg ? byId(arg) : { mode: 'offline', status: 'active', start: today(), renewDate: addMonths(today(), 1), time: '07:00', fee: 3000, plan: 'Monthly personal training' };
    const others = S.clients.filter(o => o.id !== arg).sort((a, b) => a.name.localeCompare(b.name));
    h = `<h2>${arg ? 'Edit client' : 'Add a client'}</h2><p class="muted" style="margin:0">${arg ? '' : 'They’ll fill in their own body, health and food details when they first log in.'}</p><form id="mf">
<div class="f2"><div><label class="l" for="c_name">Full name</label><input class="in" id="c_name" value="${esc(x.name)}"></div><div><label class="l" for="c_phone">Phone (WhatsApp)</label><input class="in" id="c_phone" type="tel" value="${esc(x.phone)}"></div></div>
<label class="l" for="c_email">${S.gcid ? 'Their Gmail (they’ll sign in with Google)' : 'Email they’ll log in with'}</label><input class="in" id="c_email" type="email" value="${esc(x.email)}" autocomplete="off">
<div class="f2"><div><label class="l" for="c_mode">Training</label><select class="in" id="c_mode"><option value="offline">In gym</option><option value="online"${x.mode === 'online' ? ' selected' : ''}>Online coaching</option></select></div><div><label class="l" for="c_time">Usual session time</label><input class="in" id="c_time" type="time" value="${esc(x.time)}"></div>
<div><label class="l" for="c_plan">Package</label><input class="in" id="c_plan" value="${esc(x.plan)}"></div><div><label class="l" for="c_fee">Monthly fee (₹)</label><input class="in" id="c_fee" type="number" value="${esc(x.fee)}"></div>
<div><label class="l" for="c_start">Start date</label><input class="in" id="c_start" type="date" value="${esc(x.start)}"></div><div><label class="l" for="c_renew">Paid till</label><input class="in" id="c_renew" type="date" value="${esc(x.renewDate)}"></div></div>
<label class="l" for="c_goal">Goal (short)</label><input class="in" id="c_goal" value="${esc(x.goal)}" placeholder="e.g. Lose 8 kg">
<div class="f2"><div><label class="l" for="c_ref">Referred by</label><select class="in" id="c_ref"><option value="">No one</option>${others.map(o => `<option value="${esc(o.id)}"${x.referredBy === o.id ? ' selected' : ''}>${esc(o.name)} (${esc(o.code)})</option>`).join('')}</select></div><div><label class="l" for="c_status">Status</label><select class="in" id="c_status"><option value="active">Active</option><option value="paused"${x.status === 'paused' ? ' selected' : ''}>Paused</option></select></div></div>
<label class="l" for="c_notes">Private notes</label><textarea class="in" id="c_notes" style="min-height:70px">${esc(x.notes)}</textarea>
<div class="acts"><button class="btn pri lg" type="submit">${arg ? 'Save' : 'Add client'}</button><button class="btn lg" type="button" data-a="close">Cancel</button>${arg ? '<button class="btn lg danger" type="button" data-a="askDel" style="margin-left:auto">Delete</button>' : ''}</div></form>`;
  }
  if (kind === 'assign') {
    const opts = [...S.programs.map(p => ({ k: 'p:' + p.id, n: p.name, s: 'Your program' })), ...TEMPLATES.map((t, i) => ({ k: 't:' + i, n: t.name, s: 'Template' }))];
    h = `<h2>Assign a program</h2><p class="muted" style="margin:0">to ${esc(c.name)}</p><form id="mf"><div class="rows" style="margin-top:10px">${opts.map((o, i) => `<label class="row" style="cursor:pointer"><input type="radio" name="prog" value="${o.k}"${i === 0 ? ' checked' : ''} style="width:20px;height:20px;accent-color:#D4A877"><span style="flex:1"><b>${esc(o.n)}</b><div class="sub">${o.s}</div></span></label>`).join('')}</div>
<label class="l" for="a_start">Starts on</label><input class="in" id="a_start" type="date" value="${today()}"><div class="acts"><button class="btn pri lg" type="submit">Assign</button><button class="btn lg" type="button" data-a="close">Cancel</button></div></form>`;
  }
  if (kind === 'assignMany') {
    const p = S.draft;
    h = `<h2>Assign “${esc(p.name)}”</h2><p class="muted" style="margin:0">Pick clients. Their current program is replaced.</p><form id="mf"><div class="rows" style="margin-top:10px;max-height:46vh;overflow:auto">${S.clients.filter(x => x.status !== 'paused').map(x => `<label class="row" style="cursor:pointer"><input type="checkbox" name="cl" value="${esc(x.id)}"${x.program?.from === p.id ? ' checked' : ''} style="width:20px;height:20px;accent-color:#D4A877">${avatar(x, 34)}<span style="flex:1"><span class="nm">${esc(x.name)}</span><span class="sub">${x.program ? esc(x.program.name) : 'No program'}</span></span></label>`).join('') || '<div class="empty">No clients yet.</div>'}</div>
<label class="l" for="a_start">Starts on</label><input class="in" id="a_start" type="date" value="${today()}"><div class="acts"><button class="btn pri lg" type="submit">Assign</button><button class="btn lg" type="button" data-a="close">Cancel</button></div></form>`;
  }
  if (kind === 'copyDay') h = `<h2>Copy ${esc(S.draft.days[S.pday].title)} to…</h2><form id="mf"><div class="chips" style="margin-top:12px">${DAYS.map((d, i) => i === S.pday ? '' : `<label><input type="checkbox" name="cd" value="${i}"><span>${d}</span></label>`).join('')}</div><div class="acts"><button class="btn pri lg" type="submit">Copy</button><button class="btn lg" type="button" data-a="close">Cancel</button></div></form>`;
  if (kind === 'diet') { const d = c.diet || { kcal: 2000, p: 120, c: 220, f: 65, meals: [] }; h = `<h2>Diet plan</h2><form id="mf"><div class="f4"><div><label class="l" for="t_k">Calories</label><input class="in" id="t_k" type="number" value="${esc(d.kcal)}"></div><div><label class="l" for="t_p">Protein g</label><input class="in" id="t_p" type="number" value="${esc(d.p)}"></div><div><label class="l" for="t_c">Carbs g</label><input class="in" id="t_c" type="number" value="${esc(d.c)}"></div><div><label class="l" for="t_f">Fat g</label><input class="in" id="t_f" type="number" value="${esc(d.f)}"></div></div><label class="l" for="t_m">Meals, one per line: meal | time | foods</label><textarea class="in" id="t_m" style="min-height:180px">${esc(mealText(d.meals))}</textarea><label class="l" for="t_n">Note for client</label><input class="in" id="t_n" value="${esc(d.note)}"><div class="acts"><button class="btn pri lg" type="submit">Save</button><button class="btn lg" type="button" data-a="close">Cancel</button>${c.diet ? '<button class="btn lg danger" type="button" data-a="delDiet" style="margin-left:auto">Remove</button>' : ''}</div></form>`; }
  if (kind === 'checkin') { const l = lastCk(c.id) || {}; h = `<h2>Check-in</h2><p class="muted" style="margin:0">Grey numbers are from last time.</p><form id="mf"><div class="f2"><div><label class="l" for="k_d">Date</label><input class="in" id="k_d" type="date" value="${today()}"></div><div><label class="l" for="k_w">Weight (kg)</label><input class="in" id="k_w" type="number" step="0.1" inputmode="decimal" placeholder="${esc(l.weight ?? '')}"></div></div><div class="f4"><div><label class="l" for="k_wa">Waist cm</label><input class="in" id="k_wa" type="number" step="0.1" inputmode="decimal" placeholder="${esc(l.waist ?? '')}"></div><div><label class="l" for="k_c">Chest cm</label><input class="in" id="k_c" type="number" step="0.1" inputmode="decimal" placeholder="${esc(l.chest ?? '')}"></div><div><label class="l" for="k_a">Arms cm</label><input class="in" id="k_a" type="number" step="0.1" inputmode="decimal" placeholder="${esc(l.arms ?? '')}"></div><div><label class="l" for="k_b">Body fat %</label><input class="in" id="k_b" type="number" step="0.1" inputmode="decimal" placeholder="${esc(l.bf ?? '')}"></div></div>
<label class="l">Energy this week</label><div class="seg5" role="group" aria-label="Energy this week, 1 low to 5 high">${chips('k_e', ['1', '2', '3', '4', '5'], '')}<div class="ends"><span>Low</span><span>High</span></div></div><label class="l" for="k_ph">Progress photo (optional)</label><label class="up" for="k_ph"><input id="k_ph" class="vh" type="file" accept="image/*"><span class="ui">${ic('camera', 22, '#D4A877')}</span><span><b data-upt>Add a photo</b><small>Front, same light each week</small></span></label><label class="l" for="k_n">Note</label><input class="in" id="k_n" placeholder="e.g. diet 80% on track"><div class="acts"><button class="btn pri lg" type="submit" id="k_save">Save check-in</button><button class="btn lg" type="button" data-a="close">Cancel</button></div></form>`; }
  if (kind === 'pay') h = `<h2>Record payment</h2><form id="mf"><div class="f2"><div><label class="l" for="p_a">Amount (₹)</label><input class="in" id="p_a" type="number" value="${esc(c.fee)}"></div><div><label class="l" for="p_d">Date</label><input class="in" id="p_d" type="date" value="${today()}"></div></div><label class="l" for="p_m">Extends membership by</label><select class="in" id="p_m">${[0, 1, 2, 3, 6, 12].map(n => `<option value="${n}"${n === 1 ? ' selected' : ''}>${n ? n + ' month' + (n > 1 ? 's' : '') : 'No change'}</option>`).join('')}</select><label class="l" for="p_n">Note</label><input class="in" id="p_n" placeholder="e.g. UPI"><p class="hint">Paid till is now ${fmtD(c.renewDate)}.</p><div class="acts"><button class="btn pri lg" type="submit">Save</button><button class="btn lg" type="button" data-a="close">Cancel</button></div></form>`;
  if (kind === 'del') { const x = byId(arg); h = `<h2>Delete ${esc(x?.name)}?</h2><p>This removes their program, workout log, check-ins and payments, and their login stops working. It can’t be undone.</p><div class="acts"><button class="btn lg" style="background:var(--bad);border-color:var(--bad);color:#fff" data-a="doDel">Delete client</button><button class="btn lg" data-a="close">Cancel</button></div>`; }
  if (kind === 'invite') { const msg = `Hi ${first(c.name)}! Your training plan is ready in B055, my coaching app.\n\n1. Get the app: ${APP_LINK}\n2. ${S.gcid ? `Tap "Continue with Google" and pick ${c.email}` : `Tap "Create account" and use:\n   Email: ${c.email}\n   Join code: ${c.joinCode || ''}`}\n3. Fill in your details so I can build your plan.${S.gcid ? `\n\n(No Google? Use "Email and password" → Create account with join code ${c.joinCode || ''}.)` : ''}\n\n— ${st().trainerName || 'Shafi'}`; const ph = String(c.phone || '').replace(/\D/g, ''), wa = ph ? (ph.length === 10 ? '91' + ph : ph) : ''; h = `<h2>Invite ${esc(first(c.name))}</h2><p class="muted" style="margin:0">${c.registered ? `${esc(first(c.name))} has already joined. A new code lets them set a new password.` : 'Send this so they can create their login.'}</p><pre style="white-space:pre-wrap;background:var(--bg);border:1px solid var(--line);padding:14px;border-radius:12px;font:14px/1.55 Inter,sans-serif;margin:14px 0 0">${esc(msg)}</pre><div class="acts">${wa ? `<a class="btn pri" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ''}<button class="btn" data-copy="${esc(msg)}">Copy</button><button class="btn" data-a="newCode">New join code</button><button class="btn" data-a="close">Close</button></div>`; }
  if (kind === 'gal') { const g = galL()[arg]; h = g ? `<h2>${esc(g.cap || '')}</h2><img src="${esc(g.src)}" alt="${esc(g.cap || '')}" style="width:100%;border-radius:14px;margin-top:10px"><div class="acts">${arg > 0 ? `<button class="btn" data-gal="${arg - 1}">Previous</button>` : ''}${arg < galL().length - 1 ? `<button class="btn" data-gal="${arg + 1}">Next</button>` : ''}<button class="btn" data-a="close">Close</button></div>` : ''; }
  if (kind === 'photo') h = `<h2>${fmtD(cks(S.cid).find(x => x.id === arg)?.date)}</h2>${PH[arg] ? `<img src="${esc(PH[arg])}" alt="Progress photo" style="width:100%;border-radius:14px;margin-top:10px">` : ''}<div class="acts"><button class="btn" data-a="close">Close</button></div>`;
  if (kind === 'demo') {
    const nm = arg.name, info = G.exInfo(nm), cid = arg.cid || S.cid, hs = cid ? G.history(dones(cid), nm) : [], best = hs.length ? Math.max(...hs.map(x => x.e1rm)) : 0;
    h = `<h2>${esc(nm)}</h2>${info ? `<div class="sub" style="margin-top:4px">${esc(info.muscles)}</div>` : ''}<div class="demobig">${G.demoSVG(nm, 260) || '<p class="muted">No animation for this exercise yet.</p>'}</div>${arg.cue ? `<div class="cue"><b>${SH()}:</b> ${esc(arg.cue)}</div>` : ''}${info ? `<ol class="steps">${info.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
${hs.length ? `<div class="ch" style="margin-top:18px"><h2 style="font-size:17px">History</h2><span class="sub">Best est. 1RM <b style="color:var(--ink)">${best} kg</b></span></div>${spark(hs)}<div class="rows">${hs.slice(-5).reverse().map(x => `<div class="row" style="min-height:42px;padding:8px 0"><span style="flex:1">${fmtD(x.date)}</span><span class="sub" style="text-align:right">${x.sets.map(z => esc((z.kg || '–') + '×' + (z.reps || '–'))).join(', ')}</span></div>`).join('')}</div>` : ''}<div class="acts"><button class="btn" data-a="close">Close</button></div>`;
  }
  if (kind === 'plates') h = `<h2>Plate calculator</h2><p class="muted" style="margin:4px 0 0">How to load the bar for your total weight.</p><div style="display:grid;grid-template-columns:minmax(0,1fr) 140px;gap:10px;margin-top:14px"><label class="l" style="margin:0">Total weight (kg)<input class="in" id="pl_kg" inputmode="decimal" value="${esc(arg.kg || '')}" placeholder="e.g. 80"></label><label class="l" style="margin:0">Bar<select class="in" id="pl_bar"><option value="20">20 kg bar</option><option value="15">15 kg bar</option><option value="10">10 kg bar</option><option value="0">No bar</option></select></label></div><div id="pl_out" style="margin-top:16px">${plateViz(arg.kg, 20)}</div><div class="acts"><button class="btn" data-a="close">Close</button></div>`;
  if (kind === 'summary') h = `<div style="text-align:center"><span class="av done-pop" style="width:72px;height:72px;background:var(--ok);margin:0 auto">${ic('check', 34, '#17181A', 3)}</span><h2 style="margin-top:14px">${arg.prs && arg.prs.length ? 'New personal best!' : 'Workout saved'}</h2><p class="muted" style="margin:4px 0 0">${esc(arg.title)}</p></div>
<div class="g3 minis" style="margin-top:16px"><div><b>${arg.mins}</b><span>minutes</span></div><div><b>${arg.count}/${arg.total}</b><span>sets</span></div><div><b>${arg.vol ? arg.vol.toLocaleString('en-IN') : '0'}</b><span>kg lifted</span></div></div>
${arg.prs && arg.prs.length ? `<div class="prlist">${arg.prs.map(p => `<div><b class="pr">PR</b>${esc(p)}</div>`).join('')}</div>` : ''}
${arg.streak ? `<div class="streakmini" style="margin-top:14px">${FLAME}<div><b>${arg.streak}-week streak</b><div class="sub">You hit your plan this week.</div></div></div>` : ''}
<p style="text-align:center;margin:16px 0 0">${SH()} can see it now.</p><div class="acts" style="justify-content:center"><button class="btn pri lg" data-a="close" style="min-width:200px">Done</button></div>`;
  sheetEl.innerHTML = h; sheetEl.className = 'sheet' + (kind === 'client' ? ' wide' : ''); ov.classList.add('open'); G.mountAnims(sheetEl);
  setTimeout(() => { const coarse = matchMedia('(pointer: coarse)').matches; const el = coarse ? sheetEl.querySelector('h2') : sheetEl.querySelector('input:not([type=radio]):not([type=checkbox]):not([type=file]):not([type=date]),textarea,button'); if (el) { if (coarse) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } }, 40);
}

/* ================= events ================= */
sheetEl.addEventListener('submit', async e => {
  e.preventDefault(); const k = M?.kind, c = byId(S.cid);
  if (k === 'client') {
    const old = M.arg ? byId(M.arg) : null, email = lc(val('c_email'));
    if (!val('c_name') || !/^\S+@\S+\.\S+$/.test(email)) { toast('Add a name and a valid email'); return; }
    const x = { payments: [], redeemed: 0, coachNotes: [], ...(old || { id: uid() }), name: val('c_name'), email, phone: val('c_phone'), mode: val('c_mode'), goal: val('c_goal'), plan: val('c_plan'), fee: +val('c_fee') || 0, start: val('c_start'), renewDate: val('c_renew'), time: val('c_time'), status: val('c_status'), referredBy: val('c_ref'), notes: val('c_notes') };
    if (!x.code) { let cd; do { cd = makeCode(x.name); } while (S.clients.some(o => o.code === cd)); x.code = cd; }
    closeM(); const ok = await saveClient(x); if (!old && ok) { go('client', x.id, 'overview'); openM('invite'); } else if (ok) toast('Saved'); return;
  }
  if (k === 'assign') {
    const v = sheetEl.querySelector('input[name=prog]:checked')?.value; if (!v) return;
    const src = v.startsWith('p:') ? S.programs.find(p => p.id === v.slice(2)) : TEMPLATES[+v.slice(2)];
    const x = structuredClone(c); x.program = { ...JSON.parse(JSON.stringify(src)), from: src.id || null, start: val('a_start') || today() }; delete x.program.target; delete x.program.id;
    closeM(); await saveClient(x); toast('Program assigned to ' + first(c.name)); return;
  }
  if (k === 'assignMany') {
    const ids = [...sheetEl.querySelectorAll('input[name=cl]:checked')].map(i => i.value), start = val('a_start') || today();
    const p = await saveProgramDraft(); if (!p) return; closeM();
    for (const id of ids) { const x = structuredClone(byId(id)); x.program = { name: p.name, weeks: p.weeks, days: p.days, from: p.id, start }; await api('clients/' + encodeURIComponent(id), 'PUT', x).catch(() => { }); }
    await load(true); toast(ids.length ? 'Assigned to ' + ids.length + ' client' + (ids.length > 1 ? 's' : '') : 'Program saved'); S.draft = null; go('programs'); return;
  }
  if (k === 'copyDay') { const src = S.draft.days[S.pday]; sheetEl.querySelectorAll('input[name=cd]:checked').forEach(i => S.draft.days[+i.value] = JSON.parse(JSON.stringify(src))); closeM(); render(); return; }
  if (k === 'diet') { const x = structuredClone(c); x.diet = { kcal: +val('t_k') || 0, p: +val('t_p') || 0, c: +val('t_c') || 0, f: +val('t_f') || 0, meals: parseMeals(document.getElementById('t_m').value), note: val('t_n') }; closeM(); saveClient(x); return; }
  if (k === 'checkin') {
    const ck = { date: val('k_d') || today(), weight: num(val('k_w')), waist: num(val('k_wa')), chest: num(val('k_c')), arms: num(val('k_a')), bf: num(val('k_b')), energy: num(sheetEl.querySelector('input[name=k_e]:checked')?.value), note: val('k_n') };
    const f = document.getElementById('k_ph').files[0];
    if ([ck.weight, ck.waist, ck.chest, ck.arms, ck.bf].every(v => v == null) && !ck.note && !f) { toast('Enter at least one measurement'); return; }
    const b = document.getElementById('k_save'); b.disabled = true; b.textContent = 'Saving…';
    try { if (f) ck.photo = await shrink(f); await api('checkins', 'POST', { clientId: c.id, ...ck }); closeM(); toast('Check-in saved'); load(true); } catch (err) { b.disabled = false; b.textContent = 'Save check-in'; toast('Not saved: ' + err.message); }
    return;
  }
  if (k === 'pay') { const x = structuredClone(c), m = +val('p_m'); x.payments = [...(x.payments || []), { id: uid(), date: val('p_d') || today(), amount: +val('p_a') || 0, note: val('p_n') || (m ? m + ' month' + (m > 1 ? 's' : '') : '') }]; if (m) { const base = x.renewDate && x.renewDate > today() ? x.renewDate : today(); x.renewDate = addMonths(base, m); } closeM(); await saveClient(x); toast(m ? 'Paid till ' + fmtD(x.renewDate) : 'Payment saved'); }
});
ov.addEventListener('click', e => { if (e.target === ov) closeM(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('open')) closeM(); });

async function saveProgramDraft() {
  const p = S.draft; if (!p.name?.trim()) { toast('Give the program a name'); return null; }
  if (!p.days.some(d => !d.rest && d.ex.some(e => e.n))) { toast('Add at least one exercise'); return null; }
  const clean = { name: p.name.trim(), weeks: +p.weeks || null, days: p.days.map(d => d.rest ? { title: 'Rest', rest: true, ex: [] } : { title: d.title || 'Workout', ex: d.ex.filter(e => e.n?.trim()).map(e => ({ ...e, n: e.n.trim(), sets: +e.sets || 1, rest: +e.rest || 0 })) }) };
  if (p.target && p.target !== 'program') { const x = structuredClone(byId(p.target)); x.program = { ...clean, from: x.program?.from || null, start: x.program?.start || today() }; await saveClient(x); toast('Saved for ' + first(x.name)); return clean; }
  if (!p.id) p.id = uid();
  try { await api('programs/' + encodeURIComponent(p.id), 'PUT', clean); await load(true); return { ...clean, id: p.id }; } catch (e) { toast('Not saved: ' + e.message); return null; }
}

const A = {
  close: closeM, newClient: () => openM('client'), editClient: () => openM('client', S.cid), invite: () => openM('invite'), askDel: () => openM('del', M.arg),
  doDel: async () => { const id = M.arg; closeM(); S.view = 'clients'; render(); try { await api('clients/' + encodeURIComponent(id), 'DELETE'); toast('Client deleted'); } catch (e) { toast(e.message); } load(true); },
  newCode: async () => { try { await api('clients/' + encodeURIComponent(S.cid) + '/new-code', 'POST', {}); await load(true); openM('invite'); toast('New code made'); } catch (e) { toast(e.message); } },
  assignTo: () => openM('assign'), editClientProgram: () => openBuilder(byId(S.cid).program, S.cid),
  editDiet: () => openM('diet'), checkin: () => openM('checkin'), pay: () => openM('pay'),
  delDiet: () => { const x = structuredClone(byId(S.cid)); delete x.diet; closeM(); saveClient(x); },
  redeem: () => { const x = structuredClone(byId(S.cid)); x.redeemed = (x.redeemed || 0) + 1; saveClient(x); },
  unredeem: () => { const x = structuredClone(byId(S.cid)); x.redeemed = Math.max(0, (x.redeemed || 0) - 1); saveClient(x); },
  exportAll: () => doExport(null), exportOne: () => doExport(S.cid),
  newProgram: () => openBuilder({ name: '', weeks: 8, days: DAYS.map((_, i) => i % 2 === 0 && i < 5 ? { title: 'Day ' + (i / 2 + 1), ex: [] } : { title: 'Rest', rest: true, ex: [] }) }, 'program'),
  closeBuilder: () => { const t = S.draft?.target; S.draft = null; t && t !== 'program' ? go('client', t, 'program') : go('programs'); },
  saveProgram: async () => { const t = S.draft.target, r = await saveProgramDraft(); if (r) { S.draft = null; if (t && t !== 'program') go('client', t, 'program'); else { toast('Program saved'); go('programs'); } } },
  assignProgram: () => openM('assignMany'),
  delProgram: async () => { try { await api('programs/' + encodeURIComponent(S.draft.id), 'DELETE'); toast('Program deleted'); S.draft = null; await load(true); go('programs'); } catch (e) { toast(e.message); } },
  toggleRest: () => { const d = S.draft.days[S.pday]; if (d.rest) S.draft.days[S.pday] = { title: DAYS_LONG[S.pday] + ' workout', ex: [] }; else S.draft.days[S.pday] = { title: 'Rest', rest: true, ex: [] }; render(); },
  copyDay: () => openM('copyDay'),
  addEx: () => { S.draft.days[S.pday].ex.push({ n: '', sets: 3, reps: '10', rest: 90, target: '', cue: '' }); render(); const ins = document.querySelectorAll('[data-ef$=":n"]'); ins[ins.length - 1]?.focus(); },
  rmPhoto: () => saveSettings({ photo: '' }),
  galReset: () => saveSettings({ gallery: GALDEF }),
  signout: async () => { try { await api('logout', 'POST', {}); } catch { } try { window.google?.accounts?.id?.disableAutoSelect(); } catch { } if (isNative()) { try { await (window.Capacitor.Plugins?.SocialLogin || window.Capacitor.registerPlugin?.('SocialLogin'))?.logout({ provider: 'google' }); } catch { } } setToken(''); Object.assign(S, { user: null, role: null, clients: [], me: null, ob: null, view: 'dash' }); render(); },
  usePw: () => { S.showPw = true; render(); },
  useGoogle: () => { S.showPw = false; render(); },
  gCancel: () => { S.gNeed = null; render(); },
  gNative: async () => {
    const err = document.getElementById('a_err'); if (err) err.textContent = '';
    try {
      const SL = window.Capacitor.Plugins?.SocialLogin || window.Capacitor.registerPlugin?.('SocialLogin'); if (!SL) throw new Error('Google sign-in isn’t available in this app version. Please update the app.');
      if (!S.gInit) { await SL.initialize({ google: { webClientId: S.gcid, mode: 'online' } }); S.gInit = true; }
      const r = await SL.login({ provider: 'google', options: {} });
      const idt = r?.result?.idToken; if (!idt) throw new Error('Google didn’t return a sign-in. Please try again.');
      await gSignIn(idt);
    } catch (x) { const m = String(x?.message || x); if (!/cancel/i.test(m)) { const e = document.getElementById('a_err'); if (e) e.textContent = /no credential|no account/i.test(m) ? 'Add a Google account to this phone in Settings, then try again.' : 'Google sign-in didn’t work: ' + m; } }
  },
  forgot: () => { $('#a_err').textContent = 'Ask ' + SH() + ' for a new join code, then tap Create account and sign up again with it. ' + SH() + ': use your setup code.'; },
  obBack: () => { readOb(); S.ob.step--; render(); }, obClose: () => { S.ob = null; render(); },
  editProfile: () => { S.ob = { step: 0, data: { ...(S.me.profile || {}) } }; render(); scrollTo(0, 0); },
  startWorkout, hideWorkout: () => { saveLive(true); closePlayer(); },
  finishWorkout: async () => { const L = S.live, [n, t] = liveCounts(); let vol = 0; for (const e of L.ex) for (const s of e.sets) if (s.done && !s.w) vol += (+s.kg || 0) * (+s.reps || 0); const mins = Math.round((Date.now() - L.started) / 60000); const prs = L.ex.filter(e => e.sets.some(s => s.pr)).map(e => { const b = e.sets.filter(s => s.pr).sort((x, y) => G.e1rm(y.kg, y.reps) - G.e1rm(x.kg, x.reps))[0]; return e.n + ' · ' + b.kg + ' kg × ' + b.reps; }); await saveLive(true); closePlayer(); const sk = streakOf(S.me); if (prs.length) { G.beep(784, 120); setTimeout(() => G.beep(1047, 260), 150); } openM('summary', { title: L.title, count: n, total: t, mins, vol: Math.round(vol), prs, streak: sk.weeks }); },
  rest15: () => { restLeft += 15; restTotal = Math.max(restTotal, restLeft); const r = document.getElementById('rtime'); if (r) r.textContent = mmss(restLeft); },
  restMinus: () => { restLeft = Math.max(1, restLeft - 15); const r = document.getElementById('rtime'); if (r) r.textContent = mmss(restLeft); },
  restSkip: () => { restLeft = 0; document.getElementById('restBox')?.classList.remove('on'); }
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a],[data-go],[data-open],[data-tab],[data-f],[data-m],[data-copy],[data-delck],[data-delpay],[data-delnote],[data-auth],[data-zoom],[data-tpl],[data-editprog],[data-pday],[data-exdel],[data-exup],[data-ldone],[data-laddset],[data-gal],[data-galdel],[data-demo],[data-warm],[data-plates]'); if (!t) return;
  const d = t.dataset;
  if (d.a && A[d.a]) { e.preventDefault(); A[d.a](); return; }
  if (d.go) { if (S.view === 'builder' && d.go !== 'builder') S.draft = null; go(d.go); return; }
  if (d.open) { e.preventDefault(); closeM(); go('client', d.open, d.t || 'overview'); return; }
  if (d.tab) { S.tab = d.tab; render(); return; }
  if (d.f) { S.f = d.f; render(); return; }
  if (d.m) { S.metric = d.m; render(); return; }
  if (d.auth) { S.authMode = d.auth; render(); return; }
  if (d.copy) { copy(d.copy); return; }
  if (d.gal != null) { openM('gal', +d.gal); return; }
  if (d.galdel != null) { const g = galL(); g.splice(+d.galdel, 1); saveSettings({ gallery: g }); return; }
  if (d.zoom) { const id = d.zoom; if (PH[id]) openM('photo', id); else api('photo/' + encodeURIComponent(id)).then(r => { PH[id] = r.photo; openM('photo', id); }).catch(err => toast(err.message)); return; }
  if (d.delck) { api('checkins/' + encodeURIComponent(d.delck), 'DELETE').then(() => load(true)).catch(err => toast(err.message)); return; }
  if (d.delpay) { const x = structuredClone(byId(S.cid)); x.payments = x.payments.filter(p => p.id !== d.delpay); saveClient(x); return; }
  if (d.delnote) { const x = structuredClone(byId(S.cid)); x.coachNotes = (x.coachNotes || []).filter(n => n.id !== d.delnote); saveClient(x); return; }
  if (d.tpl) { openBuilder(TEMPLATES[+d.tpl], 'program'); return; }
  if (d.editprog) { openBuilder(S.programs.find(p => p.id === d.editprog), 'program'); return; }
  if (d.pday) { S.pday = +d.pday; render(); return; }
  if (d.exdel) { S.draft.days[S.pday].ex.splice(+d.exdel, 1); render(); return; }
  if (d.exup) { const a = S.draft.days[S.pday].ex, i = +d.exup; if (i > 0) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; render(); } return; }
  if (d.demo) { e.preventDefault(); openM('demo', { name: d.demo, cid: d.dc || (S.role === 'client' ? S.me.id : S.cid), cue: d.cue || '' }); return; }
  if (d.warm) { const e2 = S.live.ex[+d.warm], top = +(e2.sets.find(x => !x.w && +x.kg > 0)?.kg || e2.prev[0]?.kg || parseFloat(e2.target) || 0); const w = G.warmups(top); if (!w.length) { toast('Enter your working weight first (over 20 kg)'); return; } e2.sets.unshift(...w.map(x => ({ kg: String(x.kg), reps: x.reps, done: false, w: 1 }))); e2.warmed = true; drawPlayer(); saveLive(); return; }
  if (d.plates) { const e2 = S.live.ex[+d.plates], s2 = e2.sets.find(x => !x.done && !x.w) || e2.sets.at(-1); openM('plates', { kg: s2?.kg || e2.prev[0]?.kg || '' }); return; }
  if (d.ldone) { const [i, j] = d.ldone.split(':').map(Number), e2 = S.live.ex[i], s = e2.sets[j]; s.done = !s.done; s.pr = false;
    if (s.done) {
      const wi = e2.sets.slice(0, j).filter(x => !x.w).length, pv = s.w ? null : e2.prev[wi];
      if (!s.w && (s.reps === '' || s.reps == null)) s.reps = String(e2.reps).split(/[-–]/).pop().replace(/\D/g, '') || '';
      if ((s.kg === '' || s.kg == null) && pv?.kg) s.kg = pv.kg;
      if (!s.w) { const v = G.e1rm(s.kg, s.reps), past = G.bestBefore(dones(S.me.id), e2.n, S.live.date), now = Math.max(0, ...e2.sets.filter((x, k) => k !== j && x.done && !x.w).map(x => G.e1rm(x.kg, x.reps))); if (v > 0 && past > 0 && v > past + 0.01 && v > now) { e2.sets.forEach(x => { if (x !== s) x.pr = false; }); s.pr = true; toast('New PR · ' + e2.n + ' ' + s.kg + ' kg × ' + s.reps); G.beep(988, 120); setTimeout(() => G.beep(1319, 220), 140); G.buzz([60, 40, 120]); } }
      const nx = S.live.ex[i + 1];
      if (e2.ss && nx && !s.w) { restLeft = 0; restTotal = 0; toast('Superset · now ' + nx.n); }
      else { restLeft = s.w ? Math.min(60, +e2.rest || 60) : (+e2.rest || 0); restTotal = restLeft; }
    }
    drawPlayer(); saveLive(); return; }
  if (d.laddset) { const e2 = S.live.ex[+d.laddset]; e2.sets.push({ kg: e2.sets.at(-1)?.kg ?? '', reps: '', done: false }); drawPlayer(); saveLive(); }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'search') { S.q = t.value; render(); return; }
  if (d.pf) { S.draft[d.pf] = t.value; return; }
  if (d.df) { S.draft.days[S.pday][d.df] = t.value; const b = document.querySelector(`[data-pday="${S.pday}"] b`); if (b) b.textContent = t.value || 'Workout'; return; }
  if (d.ef) { const [i, f] = d.ef.split(':'); S.draft.days[S.pday].ex[+i][f] = t.value; return; }
  if (d.lk) { const [i, j, f] = d.lk.split(':'); S.live.ex[+i].sets[+j][f] = t.value; saveLive(); }
  if (t.id === 'pl_kg' || t.id === 'pl_bar') { const o = document.getElementById('pl_out'); if (o) o.innerHTML = plateViz(document.getElementById('pl_kg').value, +document.getElementById('pl_bar').value); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.ss != null && S.draft) { S.draft.days[S.pday].ex[+t.dataset.ss].ss = t.checked; return; }
  if (t.id === 'pl_bar') { const o = document.getElementById('pl_out'); if (o) o.innerHTML = plateViz(document.getElementById('pl_kg').value, +t.value); return; }
  if (t.id === 'dtpl' && t.value) { const p = DT[t.value], x = structuredClone(byId(S.cid)); x.diet = { kcal: p.kcal, p: p.p, c: p.c, f: p.f, meals: parseMeals(p.meals), note: '' }; saveClient(x); toast('Diet template applied'); }
  if (t.type === 'file' && t.files[0] && t.closest('.up')) { const u = t.closest('.up'), b = u.querySelector('[data-upt]'); if (b) b.textContent = t.files[0].name; const ui = u.querySelector('.ui'); if (ui && t.files[0].type.startsWith('image/')) { const im = new Image(); im.alt = ''; im.src = URL.createObjectURL(t.files[0]); ui.replaceChildren(im); } }
  if (t.id === 'pf_photo' && t.files[0]) { try { const p = await shrink(t.files[0], 900, .8); await saveSettings({ photo: p }); } catch { toast('Could not read that photo'); } }
});
document.addEventListener('submit', async e => {
  const f = e.target;
  if (f.id === 'gCodeForm') { e.preventDefault(); const c = val('g_code'); if (!c) { document.getElementById('a_err').textContent = 'Enter the setup code.'; return; } await gSignIn(S.gNeed.credential, c); return; }
  if (f.id === 'authForm') {
    e.preventDefault(); const em = val('a_email'), pw = document.getElementById('a_pass').value, err = $('#a_err'); err.textContent = '';
    if (!em || !pw) { err.textContent = 'Enter your email and password.'; return; }
    const b = f.querySelector('button[type=submit]'); b.disabled = true;
    try { const r = S.authMode === 'up' ? await api('signup', 'POST', { email: em, password: pw, code: val('a_code') }) : await api('login', 'POST', { email: em, password: pw }); setToken(r.token); await load(); }
    catch (x) { err.textContent = x.message; }
    b.disabled = false;
  }
  if (f.id === 'profForm') {
    e.preventDefault();
    const ach = document.getElementById('pf_ach').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const p = l.split('|'); return p.length > 1 ? { year: p[0].trim(), text: p.slice(1).join('|').trim() } : { year: '', text: l }; });
    saveSettings({ trainerName: val('pf_name'), gymName: val('pf_gym'), tagline: val('pf_tag'), years: val('pf_years'), trained: val('pf_trained'), instagram: val('pf_ig'), achievements: ach, reward: val('pf_rw'), rewardValue: +val('pf_rv') || 0, friendOffer: val('pf_fo') });
  }
  if (f.id === 'noteForm') {
    e.preventDefault(); const tx = val('n_text'); if (!tx) return; const x = structuredClone(byId(S.cid)); x.coachNotes = [...(x.coachNotes || []), { id: uid(), at: Date.now(), text: tx }].slice(-30); await saveClient(x); toast('Sent to ' + first(x.name));
  }
  if (f.id === 'obForm') {
    e.preventDefault(); readOb(); const o = S.ob, last = o.step === OB_STEPS.length - 1;
    if (o.step === 0 && (!o.data.age || !o.data.height || !o.data.weight)) { toast('Please fill in age, height and weight'); return; }
    if (o.step === 1 && !o.data.goal) { toast('Pick your main goal'); return; }
    const b = document.getElementById('obNext'); b.disabled = true;
    const wasDone = !!S.me.profile?.done;
    try {
      await api('profile', 'PUT', { profile: { ...o.data, done: last || wasDone } });
      if (last) { if (!wasDone && num(o.data.weight) != null) await api('checkins', 'POST', { clientId: S.me.id, date: today(), weight: num(o.data.weight), note: 'Starting weight' }).catch(() => { }); S.ob = null; await load(true); toast(wasDone ? 'Details updated' : 'Thanks! ' + SH() + ' can see your details now.'); }
      else { o.step++; render(); scrollTo(0, 0); }
    } catch (x) { toast(x.message); b.disabled = false; }
  }
});
