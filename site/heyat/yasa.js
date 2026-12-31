// A day lived hour by hour: districts of the city, ways from one to another, places with things in them, what a thing does. No drawing here (3d/gun.js draws it).
// The rules behind the numbers are in MENTIQ.md; sinaq/mentiq.mjs checks every place, price and hour against them.
// HY.YER (places and their things) is in yasayer.js, HY.SURP (small surprises) in surpriz.js.
(function (G) {
const HY = G.HY, clamp = HY.clamp, by = (L, q, o) => L.id === 'q' ? q : o;
// xy = metres on the map of the city, k = how dear the street is, m = its metro (minutes on foot from it), pl = the view of the city that shows it (yerler.js)
HY.RAYON = {
  sekkiz:    { n: 'Səkkizinci kilometr', xy: [7760, -3730], k: .85, m: 4, st: 'Neftçilər' },
  vagzal:    { n: 'Avtovağzal', xy: [-4470, -4420], k: 1, m: 3, st: 'Avtovağzal' },
  may28:     { n: '28 May', xy: [-180, -150], k: 1, m: 2, st: '28 May' },
  nerimanov: { n: 'Nərimanov', xy: [1400, -2300], k: 1.05, m: 6, st: 'Nəriman Nərimanov' },
  elmler:    { n: 'Elmlər', xy: [-3230, 400], k: .95, m: 4, st: 'Elmlər Akademiyası' },
  merkez:    { n: 'Nizami küçəsi', xy: [-1140, 790], k: 1.35, m: 6, st: 'Sahil' },
  iceri:     { n: 'İçərişəhər', xy: [-1240, 1240], k: 1.5, m: 5, st: 'İçərişəhər' },
  bulvar:    { n: 'Bulvar', xy: [-1229, 1787], k: 1.3, m: 11, st: 'İçərişəhər' },
  agseher:   { n: 'Ağ Şəhər', xy: [2300, 300], k: 1.7, m: 12, st: 'Xətai' },
  kenar:     { n: 'Şəhərin kənarı', xy: [-5200, -9800], k: .7, m: 0 },
};
const Q = { food: 1, fun: 1 };
// a price of a street: the price of the city x how dear the street is, x years; to 5 qəpik, over 20 to a whole manat. fix = the same everywhere
HY.cost = (S, L, r, p, fix) => { if (!p) return 0; const v = p * (fix ? 1 : HY.RAYON[r].k) * HY.idx(S); return v < 20 ? Math.max(.05, Math.round(v * 20) / 20) : Math.round(v); };
HY.mn = v => (Math.abs(v % 1) > .004 ? v.toFixed(2).replace('.', ',') : String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ' ')) + ' manat';
HY.saat = m => { m = ((m % 1440) + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0'); };
// the weather of the day, the same as the city shows (3d/rejissor.js, sky)
HY.wx = S => { const s = HY.season(S), r = { r: (S.seed * 13 + S.day * 7) | 0 }; for (let i = 0; i < 3; i++) HY.rnd(r); const x = HY.rnd(r); return s === 'yay' ? (x < .94 ? 'clear' : 'cloudy') : s === 'yaz' ? (x < .62 ? 'clear' : x < .86 ? 'cloudy' : 'rain') : x < .42 ? 'clear' : x < .66 ? 'cloudy' : x < .92 ? 'rain' : 'fog'; };
HY.part = m => m < 660 ? 0 : m < 1020 ? 1 : 2;                                  // morning, afternoon, evening: the same three as the plan of the days
HY.light = m => m < 330 || m >= 1200 ? 'night' : m < 660 ? 'morning' : m < 1020 ? 'noon' : 'sunset';

// ---- things in the pocket and at home. p = price of the city, tox/kef/e = what eating or using does, bad = days until it goes off, home: stands in the room
HY.SEY = {
  corek:   { n: 'çörək', p: .8, fix: 1, tox: 16, bad: 3 }, sud: { n: 'süd', p: 2.7, tox: 14, bad: 3 }, yumurta: { n: 'yumurta', p: .27, bad: 14 }, pendir: { n: 'pendir', p: 2.4, tox: 14, bad: 8 }, qend: { n: 'qənd', p: 1.9 }, cay: { n: 'çay', p: 3.4 },
  alma:    { n: 'alma', p: .4, tox: 7, kef: 1, bad: 9 }, nar: { n: 'nar', p: .9, tox: 7, kef: 3, bad: 14 }, goyerti: { n: 'göyərti', p: .5, bad: 2 }, pomidor: { n: 'pomidor', p: .6, bad: 5 }, kartof: { n: 'kartof', p: .35, bad: 30 }, qoz: { n: 'qoz', p: 1.2, tox: 8, kef: 2 },
  su:      { n: 'su', p: .9, tox: 2 }, saqqiz: { n: 'saqqız', p: .4, kef: 1 }, sabun: { n: 'sabun', p: 1.3 }, lampa: { n: 'lampa', p: 2.2 }, batareya: { n: 'batareya', p: 1.6 }, derman: { n: 'başağrısı dərmanı', p: 2.4 }, plaster: { n: 'plastır', p: .6 },
  cetir:   { n: 'çətir', p: 9 }, cicek: { n: 'dibçək gülü', p: 7, home: 1 }, gul: { n: 'gül dəstəsi', p: 8, bad: 5 }, kitab: { n: 'kitab', p: 11, home: 1 }, qezet: { n: 'qəzet', p: .6, bad: 1 }, corab: { n: 'yun corab', p: 5 }, papaq: { n: 'papaq', p: 9 },
};
HY.has = (L, id, n = 1) => !!L.bag && !!L.bag[id] && L.bag[id][0] >= n;
HY.add = (S, L, id, n = 1) => { const B = L.bag = L.bag || {}; const x = B[id] = B[id] || [0, S.day]; if (!x[0]) x[1] = S.day; x[0] += n; };
HY.drop = (L, id, n = 1) => { const x = L.bag && L.bag[id]; if (!x) return; x[0] -= n; if (x[0] <= 0) delete L.bag[id]; };
HY.off = S => L => { for (const k of Object.keys(L.bag || {})) if (HY.SEY[k] && HY.SEY[k].bad && S.day - L.bag[k][1] > HY.SEY[k].bad) { delete L.bag[k]; return k; } return null; };

// ---- the ways
const dist = (a, b) => Math.hypot(HY.RAYON[a].xy[0] - HY.RAYON[b].xy[0], HY.RAYON[a].xy[1] - HY.RAYON[b].xy[1]) / 1000 * 1.28;   // streets are longer than a straight line
HY.km = dist;
HY.ways = (S, L, a, b) => {
  const g = L.g, m = g.min % 1440, d = dist(a, b), wx = HY.wx(S), wet = wx === 'rain' && !HY.has(L, 'cetir'), ix = v => Math.round(v * HY.idx(S) * 20) / 20, w = [];
  if (a === b) return [{ k: 'piyada', n: 'Piyada', min: 5, cost: 0, e: .5 }];
  if (d < 7 || L.money < 1) w.push({ k: 'piyada', n: 'Piyada', min: Math.round(d * 12) + 3, cost: 0, e: Math.round(d * 1.6), wet });
  const A = HY.RAYON[a], B = HY.RAYON[b];
  if (A.m && B.m && d > .9) w.push({ k: 'metro', n: 'Metro', min: Math.round(8 + A.m + B.m + d * 2.5), cost: ix(HY.q('metro')) + (L.items.kart ? 0 : ix(HY.q('card'))), e: 1, card: !L.items.kart, no: m < 360 || m >= 1430 ? 'Metro 06:00-da açılır' : '' });
  if (d > .9) w.push({ k: 'avtobus', n: 'Avtobus', min: Math.round(12 + d * 4), cost: ix(HY.q('bus')) + (L.items.kart ? 0 : ix(HY.q('card'))), e: 1, card: !L.items.kart, no: m < 360 || m >= 1410 ? 'Son avtobus gedib' : '' });
  if (d > .9) w.push({ k: 'taksi', n: 'Taksi', min: Math.round(4 + d * 2), cost: Math.max(3, Math.round((HY.q('taxi0') + HY.q('taxiKm') * d) * (m < 360 ? 1.3 : 1) * (wx === 'rain' ? 1.2 : 1) * HY.idx(S))), e: 0 });
  for (const x of w) if (!x.no && L.money < x.cost) x.no = 'Pulun çatmır'; if (!w.some(x => !x.no)) w.unshift({ k: 'piyada', n: 'Piyada, uzaqdır', min: Math.round(d * 12) + 3, cost: 0, e: Math.round(d * 1.6), wet });
  return w;
};

// ---- the day
HY.gDay = (S, L) => !!(L.g && L.g.d === S.day);
HY.gCan = (S, L) => !L.sick && !L.pend.length && !(S.fd && S.fd.at !== 'done') && !HY.gDay(S, L) && L.energy >= 6;
HY.homeYer = L => ({ room: 'otaq', flat: 'menzil', flatNew: 'menzil', own: 'menzil', hostel: 'hostel', station: 'gozleme' })[L.home];
HY.homeRayon = L => ({ room: 'sekkiz', flat: 'nerimanov', flatNew: 'nerimanov', own: 'merkez', hostel: 'iceri', station: 'vagzal' })[L.home];
HY.rayonOf = (L, y) => HY.YER[y].r === 'ev' ? HY.homeRayon(L) : HY.YER[y].r;
HY.gStart = (S, L) => {
  const fresh = L.tox == null || !L.g || S.day - L.g.d > 1; if (fresh) { L.tox = L.hunger ? 25 : 48; L.kef = clamp(Math.round(42 + L.energy / 6), 20, 70); }
  L.g = { d: S.day, min: 450, at: HY.homeYer(L), m0: L.money, step: 0, use: {}, was: [], sur: 0, w: [0, 0, 0] }; L.st.live = (L.st.live || 0) + 1;
  const o = []; let k; const off = HY.off(S); while ((k = off(L))) o.push(k); L.g.off = o; return L.g;
};
HY.gOpen = (S, y, min) => { const o = HY.YER[y].open; if (!o) return ''; const m = min % 1440, a = o[0] * 60, b = o[1] * 60; if (HY.YER[y].shut && HY.YER[y].shut.includes(HY.dow(S))) return 'Bu gün bağlıdır'; return m >= a && m < b || b > 1440 && m < b - 1440 ? '' : HY.saat(a) + '-da açılır'; };
// places one can go to now. New ones are heard of with time: near = known from the first day, else after so many lived days or when one has been in that district
HY.gPlaces = (S, L) => Object.keys(HY.YER).filter(y => { const Y = HY.YER[y]; if (y === L.g.at || Y.home || Y.off) return false; if (Y.if && !Y.if(L, S)) return false; return Y.know === 0 || Y.r === HY.homeRayon(L) || (L.been || {})[Y.r] || (L.st.live || 0) >= (Y.know || 1); });
HY.gGo = (S, L, y, k) => { // on the way
  const g = L.g, a = HY.rayonOf(L, g.at), b = HY.rayonOf(L, y), w = HY.ways(S, L, a, b).find(x => x.k === k); if (!w || w.no) return null;
  HY.take(L, w.cost); if (w.card) L.items.kart = 1; gTime(S, L, w.min); L.energy = clamp(L.energy - w.e, 0, 100); let t = ''; if (w.wet && w.min > 8) { g.wet = 1; L.kef = clamp(L.kef - 6, 0, 100); t = 'Yağış yolda tutur. Ayaqqabının içi də yağır.'; } if (k === 'metro' || k === 'avtobus') L.st.ride = (L.st.ride || 0) + 1;
  g.at = y; g.step++; (L.been = L.been || {})[b] = (L.been[b] || 0) + 1; const v = L.vis = L.vis || {}; v[y] = (v[y] || 0) + 1; if (!g.was.includes(y)) g.was.push(y); return { w, t: t || (w.card ? 'Əvvəlcə kart alırsan, sonra yol pulunu yükləyirsən.' : '') };
};
const gTime = HY.gTime = (S, L, min) => { const g = L.g; g.min += min; L.tox = clamp(L.tox - min * 60 / 960, 0, 100); if (g.min > 1440) L.energy = clamp(L.energy - min * .06, 0, 100); };
// what stands in a place now. Each: { id, n, t, do: [{ t, i, no, cost, min }] }
const f = (x, L, S, g) => typeof x === 'function' ? x(L, S, g) : x;
HY.gThings = (S, L) => { const g = L.g, Y = HY.YER[g.at]; return Object.entries(Y.o).filter(([, O]) => !O.if || O.if(L, S, g)).map(([id, O]) => ({ id, n: f(O.n, L, S, g), t: f(O.t, L, S, g), do: [...(O.do || []).map((d, i) => gView(S, L, d, i, id)), ...(Y.acts && Y.acts[1] === id ? gActs(S, L, Y) : [])].filter(Boolean) })); };
// what the story lets one do in this place (HY.ACTS), as soon as one has heard of it: three hours each
const gActs = (S, L, Y) => Object.keys(HY.ACTS).filter(a => { const A = HY.ACTS[a], O = Y.o[Y.acts[1]]; return A.at === Y.acts[0] && HY.known(L, a) && (!A.if || A.if(L, S)) && !(O.do || []).some(d => d.act === a); }).map(a => { const A = HY.ACTS[a], g = L.g; return { i: 'a:' + a, t: A.n, min: 180, cost: A.cost ? HY.P(S, A.cost) : 0, no: g.use['a:' + a] ? 'Bu gün bəsdir' : L.energy < A.e + 4 ? 'Gücün çatmır' : A.slots && !A.slots.includes(HY.part(g.min)) ? 'Bu saatda yox' : A.cost && !HY.can(L, HY.P(S, A.cost)) ? 'Pulun çatmır' : '' }; });
function gView(S, L, d, i, id) {
  const g = L.g; if (d.if && !d.if(L, S, g)) return null; const r = HY.rayonOf(L, g.at), cost = gCost(S, L, d, r); let no = '';
  if (d.need) for (const k of [].concat(d.need)) if (!(HY.SEY[k] ? HY.has(L, k) : L.items[k])) no = d.lack || (HY.SEY[k] ? HY.SEY[k].n[0].toLocaleUpperCase('az') + HY.SEY[k].n.slice(1) + ' yoxdur' : 'Lazım olan yoxdur');
  if (d.day && g.use[id + i]) no = d.done || 'Bu gün bəsdir'; if (!no && cost && L.money < cost && !(d.tab && canTab(S, L, cost))) no = 'Pulun çatmır'; if (!no && d.no) no = d.no(L, S, g) || '';
  return { i, t: f(d.t, L, S, g), no, cost, min: f(d.min, L, S, g) || 0 };
}
const canTab = (S, L, c) => L.home === 'room' && L.tab + c <= HY.RULES.tab;
const gCost = (S, L, d, r) => d.p ? HY.cost(S, L, r, f(d.p, L, S, L.g), d.fix) : d.buy ? HY.cost(S, L, r, HY.SEY[d.buy].p * (d.nn || 1), HY.SEY[d.buy].fix) : 0;
// one thing done. Gives { t: what is said, m: money, fx: what the picture does }
HY.gDo = (S, L, id, i) => {
  if (typeof i === 'string') return gAct(S, L, i); const g = L.g, O = HY.YER[g.at].o[id], d = O.do[i], v = gView(S, L, d, i, id); if (!v || v.no) return null; const r = HY.rayonOf(L, g.at), n = g.use[id + i] = (g.use[id + i] || 0) + 1, m0 = L.money; let t = '';
  if (v.cost) { if (L.money < v.cost && d.tab) L.tab += v.cost; else HY.take(L, v.cost); }
  if (d.need && d.eat) for (const k of [].concat(d.need)) if (HY.SEY[k]) HY.drop(L, k); if (d.buy) HY.add(S, L, d.buy, d.nn || 1); if (d.item) L.items[d.item] = 1;
  if (d.act) { const o = HY.act(S, L, d.act); t = o.x || (o.t >= 0 ? HY.feel(L, HY.ACTS[d.act].sk, o.t) : ''); if (HY.ACTS[d.act].cost) void r; }
  gTime(S, L, v.min); const half = n > 1 ? .4 : 1; if (d.tox) L.tox = clamp(L.tox + d.tox, 0, 100); if (d.e) L.energy = clamp(L.energy + d.e, 0, 100); if (d.kef) L.kef = clamp(L.kef + d.kef * (d.kef > 0 ? half : 1), 0, 100); if (d.rel) HY.remember(S, L, d.rel[0], id + i, d.rel[1] * half);
  if (d.sk && n === 1) HY.learn(L, d.sk, .05); g.step++; const s = d.go ? d.go(L, S, g, n) : ''; const say = f(d.say, L, S, g), one = Array.isArray(say) ? say[(S.day + n + (id.length)) % say.length] : say; if (O.abc !== 0) HY.elif(S, L, d.abc || O.abc || f(O.n, L, S, g));
  return { t: [t, s || one].filter(Boolean).join(' '), m: L.money - m0, fx: d.fx || '' };
};
const gAct = (S, L, i) => { const g = L.g, a = i.slice(2), m0 = L.money, x = gActs(S, L, HY.YER[g.at]).find(q => q.i === i); if (!x || x.no) return null; g.use[i] = 1; const o = HY.act(S, L, a); gTime(S, L, 180); g.step++; if (o.t >= 2) L.kef = clamp(L.kef + 8, 0, 100); return { t: o.x || (o.t >= 0 ? HY.feel(L, HY.ACTS[a].sk, o.t) : ''), m: L.money - m0, fx: '' }; };
// the alphabet of the city: every kind of thing one has used, under its first letter
HY.ABC = 'ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVYZ'.split('');
HY.elif = (S, L, n) => { if (!n) return; const E = L.elif = L.elif || {}, w = n.toLocaleLowerCase('az'); if (E[w] == null) { E[w] = S.day; L.g && (L.g.nw = (L.g.nw || 0) + 1); } };
// work: the hours of the job. A part of the day at work is lived there
HY.gWork = (S, L) => { if (!L.job && !L.biz) return null; const g = L.g, d = HY.dow(S); for (let s = HY.part(g.min); s < 3; s++) { const k = HY.busy(S, L, s); if ((k === 'job' || k === 'biz') && !g.w[s]) return { s, k, n: k === 'job' ? HY.JOBS[L.job.id].n : 'Öz işin', from: [540, 780, 1140][s], to: [780, 1140, 1410][s] }; } void d; return null; };
HY.gDoWork = (S, L) => { const w = HY.gWork(S, L), g = L.g; if (!w) return null; let s = w.s, to = w.to; const late = g.min > w.from + 40; while (s < 3 && ['job', 'biz'].includes(HY.busy(S, L, s))) { g.w[s] = 1; HY.workPart(S, L, s, w.k); to = [780, 1140, 1410][s]; s++; }
  gTime(S, L, Math.max(30, to - g.min)); L.tox = clamp(L.tox + 22, 0, 100); g.step++; if (late && w.k === 'job') { L.job.warn += .34; L.kef = clamp(L.kef - 4, 0, 100); } return { late, n: w.n }; };
// the day is over: what was lived takes the place of the plan, then the city counts the night
HY.gEnd = (S, L) => { const g = L.g; L.did = L.did || {}; for (let s = 0; s < 3; s++) { const k = HY.busy(S, L, s); if (k === 'job' && !g.w[s]) L.job.miss++; L.did[s] = { id: 'gun', t: -1, m: 0, x: '' }; } const sum = { was: g.was.length, m: L.money - g.m0, nw: g.nw || 0, kef: Math.round(L.kef), min: g.min }; if (g.min > 1500) L.energy = clamp(L.energy - 8, 0, 100); g.food = L.tox > 66 ? 2 : L.tox > 34 ? 1 : 0; g.over = 1; return sum; };
HY.gMorning = L => { L.tox = clamp(L.tox - 22, 8, 100); L.kef = clamp(L.kef + (50 - L.kef) * .3, 0, 100); };
void Q; void by;
})(globalThis);
