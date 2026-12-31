// The life: time, money, home, work, hidden skills, fines, memory, two lives. No drawing here.
// S = the whole game (plain data, JSON). L = one life in it. Everything random comes from L.r / S.r, so a seed gives the same game.
(function (G) {
const HY = G.HY, q = HY.q;
const SKILL = HY.SKILL, SK = HY.SK = Object.keys(SKILL);          // all of them live in bacariq.js
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const rnd = o => { o.r = (o.r + 0x6D2B79F5) | 0; let t = Math.imul(o.r ^ o.r >>> 15, 1 | o.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (o, a, b) => a + Math.floor(rnd(o) * (b - a + 1));
const pick = (o, a) => a[Math.floor(rnd(o) * a.length)];
const shuffle = (o, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(o, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
Object.assign(HY, { clamp, rnd, ri, pick, shuffle });

// ---- rules in one place
const R = HY.RULES = {
  learn: { act: 0.1, job: 0.026, course: 0.45 },      // how much one part of a day teaches
  sleep: { station: 13, hostel: 19, room: 21, flat: 24, flatNew: 27, own: 28 },
  food: [0, 5, 8],
  creep: 700,                                         // the more one earns, the more slips through the fingers
  tab: 40,                                            // how much the corner shop writes down
  lateTalk: 6, lateOut: 16,                           // days after the rent day
  eventDay: 0.125, eventNew: 0.17,                     // chance of something happening on a day; in the first 150 days, when everything is new
  luck: 3,                                             // beginner's luck: so much more a day for one's own things, until the first of them goes well (HY.tryIt); after that it is gone for good
  easy: 4,                                             // by so much a chance on the street or on the first evening forgives more than work does
  bagCalls: 0.0035,                                   // chance a day that the other one finds you first
};
const STARTS = ['2026-10-04', '2027-01-10', '2026-09-13', '2027-03-07', '2027-06-13', '2026-11-08'];
const NAMES = { q: 'Nərmin', o: 'Orxan' };

// a person is put together by chance: who is strong in what, what sleeps, where the holes are. not = what the other one already has
const PAIRED = {}; for (const p of Object.values(HY.PAIRS)) { (PAIRED[p.a] = PAIRED[p.a] || []).push(p.b); (PAIRED[p.b] = PAIRED[p.b] || []).push(p.a); }
HY.mix = (o, not) => {
  const F = HY.SHAPE, ks = Object.keys(F); let x = rnd(o) * ks.reduce((a, k) => a + F[k].w, 0), shape = ks[0]; for (const k of ks) { x -= F[k].w; if (x <= 0) { shape = k; break; } }
  const f = F[shape], M = { shape, top: [], mid: [], sleep: [], weak: [] }, used = {}, sk = {}, apt = {}, all = shuffle(o, SK);
  const put = (list, s, a, lv) => { M[list].push(s); used[s] = 1; apt[s] = a; sk[s] = ri(o, lv[0], lv[1]); };
  // strong ones: of different kinds, never two of the same kind while there is a choice, and not the other person's; sometimes two that make a pair
  f.top.forEach((lv, i) => { const kinds = M.top.map(s => SKILL[s].g), free = all.filter(s => !used[s] && !(not || []).includes(s)); let c = null;
    if (i === 1 && rnd(o) < 0.45) c = shuffle(o, PAIRED[M.top[0]] || []).find(s => free.includes(s)); 
    put('top', c || free.find(s => !kinds.includes(SKILL[s].g) && (i || !SKILL[s].big || rnd(o) < 0.8)) || free[0], HY.APT.top[i], lv); });
  f.mid.forEach(lv => put('mid', all.find(s => !used[s]), HY.APT.mid, lv));
  const mates = shuffle(o, M.top.flatMap(s => PAIRED[s] || [])).filter(s => !used[s]);                      // what sleeps is now and then the other half of a pair
  for (let i = 0; i < f.sleep; i++) { const m = mates.find(s => !used[s]); put('sleep', m && rnd(o) < 0.6 ? m : all.find(s => !used[s]), HY.APT.sleep, [6, 12]); }
  for (let i = 0; i < f.weak; i++) put('weak', all.find(s => !used[s]), HY.APT.weak, [0, 3]);
  for (const s of SK) if (sk[s] == null) sk[s] = ri(o, 4, 13);
  return { M, sk, apt };
};
// the places one has heard of. Only these can be put into the plan; walking, asking and trying open more
const door = s => { const A = SKILL[s].acts, k = Object.keys(A); return k.find(k => !A[k].near && !A[k].if) || k[0]; };
HY.hear = (L, s, all) => { for (const k of all ? Object.keys(SKILL[s].acts) : [door(s)]) L.know[k] = 1; };
const open1 = (L, s) => Object.keys(SKILL[s].acts).filter(k => { const A = SKILL[s].acts[k]; return !L.know[k] && !A.near && A.at !== 'Ev' && A.at !== 'Şəhər' && (!A.if || A.if(L)); });
HY.hearNew = L => { const un = SK.filter(s => open1(L, s).length); if (!un.length) return null; const own = un.filter(s => !L.seen[s] && HY.good(L).includes(s)); const s = own.length && rnd(L) < 0.4 ? pick(L, own) : pick(L, un), k = open1(L, s)[0]; L.know[k] = 1; return k; };
HY.known = (L, id) => { const A = HY.ACTS[id]; return !A.sk || A.near || !!L.know[id]; };
HY.good = L => [...L.mix.top, ...L.mix.mid, ...L.mix.sleep];
// what a skill does by itself: -1 weak, 0 as anyone, up to 1
const fx = HY.fx = (L, s) => { const x = L.sk[s] || 0; return x >= 20 ? Math.min(1, (x - 14) / 46) : x < 11 && L.mix.weak.includes(s) ? -1 : 0; };
const eff = HY.eff = (L, s) => 1 + fx(L, s) * (HY.FX[s] || 0);

function newLife(S, id, not) {
  const L = { id, name: NAMES[id], r: ri(S, 1, 2e9), money: q('start'), tab: 0, home: 'room', rent: q('room'), rentDay: 30, late: 0, energy: 62, eat: 1,
    sk: {}, seen: {}, tries: {}, disc: {}, know: {}, pair: {}, job: null, biz: null, course: null, items: {}, own: 0, loan: 0,
    plan: { wd: ['seek', 'rest', 'rest'], we: ['rest', 'rest', 'rest'] }, style: 1, fines: [], heat: 0,
    mem: {}, flags: {}, done: {}, q: [], pend: [], use: {}, inbox: [], log: [], album: [], hunger: 0, sick: 0,
    st: { in: 0, out: 0, station: 0, beg: 0, jobs: 0, evicted: 0, fines: 0, ev: 0, years: [] }, y: { in: 0, ev: 0 } };
  const { M, sk, apt } = HY.mix(L, not); Object.assign(L, { mix: M, sk, apt, gift: M.top[0] });
  for (const s of [...shuffle(L, HY.good(L)).slice(0, 3), M.weak[0], ...shuffle(L, SK).slice(0, 4)]) HY.hear(L, s);
  return L;
}
HY.newGame = seed => {
  const S = { v: 3, seed, r: (seed * 2654435761) | 0, day: 0, min: 1270, active: 'q', lives: {}, bond: { met: 0, trust: 0 }, bag: {}, shock: 0 };
  for (let i = 0; i < 5; i++) rnd(S);
  S.start = pick(S, STARTS);
  S.lives.q = newLife(S, 'q');
  S.lives.o = newLife(S, 'o', S.lives.q.mix.top);
  S.bag = { q: ri(S, 0, 9), o: ri(S, 0, 9), tried: { q: [], o: [] } };   // the missing last digit on the tag each one holds
  S.shock = ri(S, 500, 2400);                                             // the day of a bad year for the whole city
  S.mode = { q: pick(S, ['curious', 'steady', 'bold']), o: pick(S, ['curious', 'steady', 'bold']) };
  return S;
};
HY.other = (S, L) => S.lives[L.id === 'q' ? 'o' : 'q'];
HY.save = S => JSON.stringify(S);
HY.load = t => { let S = JSON.parse(t); if (S.v < 3) S = old2(S); if (S.v === 1) old1(S); if (S.v === 2) S.v = 3; if (S.v !== 3) throw new Error('old save'); return S; };
// a life from the time when one could drive (S.v 1 and 2). What the hand knew at the wheel is now in the foot with the ball: the same level, talent, work and business under another name.
// Car and licence are paid back in full, traffic fines are dropped, and a letter tells the player so (event sukan_son)
const ACT2 = { night: 'yard', kart: 'hall', mycar: 'kidsball' };
function old2(S) {
  const nm = k => k.replace(/(^|_)drive(?=$|_|\d)/, '$1ball'), go = v => Array.isArray(v) ? v.map(go) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [nm(k), go(x)])) : typeof v === 'string' && /(^|_)drive($|_|\d)/.test(v) && v.length < 24 ? nm(v) : v; S = go(S);
  if (S.fd && S.fd.how === 'sur' && S.fd.at === 'ride') S.fd.how = 'taxi';
  for (const id of ['q', 'o']) { const L = S.lives[id]; let back = 0; for (const m of ['know', 'use', 'did', 'told']) if (L[m]) for (const k in ACT2) for (const x of Object.keys(L[m])) if (x === k || m === 'told' && x.slice(0, -1) === k) { L[m][ACT2[k] + x.slice(k.length)] = L[m][x]; delete L[m][x]; }
    if (L.plan) for (const w of ['wd', 'we']) L.plan[w] = L.plan[w].map(a => ACT2[a] || a); if (L.did) for (const k in L.did) if (L.did[k] && ACT2[L.did[k].id]) L.did[k].id = ACT2[L.did[k].id]; if (L.today) for (const o of L.today) if (ACT2[o.id]) o.id = ACT2[o.id];
    if (L.car) back += (L.car === 'mid' ? 16500 : 4200) * idx(S); if (L.licence) back += 420 * idx(S); const had = L.car || L.licence || L.job && /^ball|ball_way/.test(L.job.id) || L.biz && L.biz.sk === 'ball' || L.pair && L.pair.ball_way; L.fines = (L.fines || []).filter(f => ['trade', 'beg', 'begging', 'noTicket'].includes(f.k));
    const gone = ['car_break', 'impound', 'licence_off']; L.q = (L.q || []).filter(x => !gone.includes(x[1])); L.pend = (L.pend || []).filter(x => !gone.includes(x)); if (gone.includes(L.asked)) L.asked = null;
    if (had) { L.flags.sukan = Math.round(back); L.money += Math.round(back); if (!L.q.some(x => x[1] === 'sukan_son')) L.q.push([S.day, 'sukan_son']); }
    for (const k of ['car', 'licence', 'noLic', 'pts']) delete L[k]; }
  return S;
}
// a life begun when there were eight skills: it keeps all it has, and gets the new ones by chance (its own dice are not touched, so nothing else in it moves)
const OLD8 = ['music', 'code', 'craft', 'cook', 'talk', 'ball', 'lang', 'draw'];
function old1(S) { ['q', 'o'].forEach((id, n) => { const L = S.lives[id], o = { r: (S.seed * 7919 + n * 104729) | 0 }; for (let i = 0; i < 4; i++) rnd(o); const nw = shuffle(o, SK.filter(s => !OLD8.includes(s)));
    L.apt = { [L.gift]: 1.5, [L.lean]: 1.25, [L.weak]: 0.6 }; L.mix = { shape: 'two', top: [L.gift, nw[0]], mid: [L.lean, nw[1]], sleep: [nw[2]], weak: [L.weak, nw[3], nw[4]] };
    for (const s of nw) L.sk[s] = ri(o, 4, 13); L.sk[nw[0]] = ri(o, 24, 31); L.apt[nw[0]] = 1.4; L.sk[nw[1]] = ri(o, 17, 22); L.apt[nw[1]] = 1.2; L.apt[nw[2]] = 1.9; for (const s of [nw[3], nw[4]]) { L.sk[s] = ri(o, 0, 3); L.apt[s] = 0.6; }
    L.pair = {}; L.know = {}; for (const s of OLD8) HY.hear(L, s, 1); for (const s of [nw[0], nw[3], nw[6], nw[7]]) HY.hear(L, s); if (HY.good(L).some(s => L.seen[s])) L.flags.first = 1; }); S.v = 3; }

// ---- time
const T0 = {};
const base = S => T0[S.start] || (T0[S.start] = Date.parse(S.start + 'T00:00:00Z'));
HY.date = S => new Date(base(S) + S.day * 864e5);
const dowOf = S => (Math.floor(base(S) / 864e5) + 3 + S.day) % 7;    // 0 = Monday
const monOf = S => HY.date(S).getUTCMonth();
HY.dow = dowOf; HY.month = monOf;
HY.season = S => { const m = monOf(S); return m === 11 || m < 2 ? 'qış' : m < 5 ? 'yaz' : m < 8 ? 'yay' : 'payız'; };
const idx = HY.idx = S => Math.pow(1 + q('inflation'), S.day / 365) * (S.day > S.shock && S.day < S.shock + 300 ? 1.07 : 1);
const P = HY.P = (S, k) => { const v = q(k) * idx(S) * (k === 'buyFlat' ? Math.pow(1 + q('flatGrow'), S.day / 365) : 1); return v < 5 ? Math.round(v * 20) / 20 : Math.round(v); };

// ---- small tools used by the content too
const give = HY.give = (L, x) => { L.money += x; L.st.in += x; L.y.in += x; return x; };
const take = HY.take = (L, x) => { const y = Math.min(L.money, x); L.money -= y; L.st.out += y; return y; };
const can = HY.can = (L, x) => L.money >= x;
const mem = HY.memo = (L, who) => L.mem[who] || (L.mem[who] = { rel: 0, f: [] });
HY.rel = (L, who) => L.mem[who] ? L.mem[who].rel : 0;
HY.remember = (S, L, who, key, w) => { const m = mem(L, who); if (w > 0) w *= eff(L, 'faces'); m.rel = clamp(m.rel + (w || 0), -10, 10); m.f.push([S.day, key]); if (m.f.length > 12) m.f.shift(); };
HY.knows = (L, who, key) => !!(L.mem[who] && L.mem[who].f.some(x => x[1] === key));
HY.say = (S, L, t, k) => { L.log.push([S.day, t, k || '']); if (L.log.length > 260) L.log.splice(0, 60); };
HY.sms = (S, L, from, t) => { L.inbox.push({ d: S.day, m: S.min, from, t, n: 1 }); if (L.inbox.length > 40) L.inbox.shift(); };
HY.shot = (S, L, id, t) => { if (!L.album.some(a => a[1] === id)) L.album.push([S.day, id, t]); };
HY.plant = (S, L, ev, a, b) => { if (!L.q.some(x => x[1] === ev)) L.q.push([S.day + ri(L, a, b == null ? a : b), ev]); };
const learn = HY.learn = (L, s, base) => { const a = L.apt[s] || 1; L.sk[s] += base * a * 1.15 * Math.pow(1 - L.sk[s] / 100, 1.6); };
// how well a try goes: 0 bad, 1 passable, 2 good, 3 people stop
// s2 = the second one, when the thing needs two at once
const lucky = (L, s) => !L.flags.first && L.flags.wait && HY.good(L).includes(s) ? L.flags.wait * R.luck : 0;
const tryIt = HY.tryIt = (L, s, hard, s2) => { const x = lucky(L, s) + (s2 ? (L.sk[s] + L.sk[s2]) / 2 : L.sk[s]) - hard + rnd(L) * 28 - 14 - (L.energy < 18 ? 12 : 0); return x < 0 ? 0 : x < 20 ? 1 : x < 45 ? 2 : 3; };
// the first good try: the world starts to answer, the game itself says nothing
const found = HY.found = (S, L, s, where) => { L.seen[s] = (L.seen[s] || 0) + 1; if (L.disc[s] == null) { L.disc[s] = S.day; L.flags['w_' + s] = where; HY.hear(L, s, 1); const first = !L.flags.first && HY.good(L).includes(s); if (first) L.flags.first = S.day + 1; HY.plant(S, L, 'open_' + s, 2, first ? 4 : 9); } };

// ---- one thing done in one part of a day
HY.act = (S, L, id) => {
  const A = HY.ACTS[id], out = { id, t: -1, m: 0, x: '' };
  L.energy = clamp(L.energy - A.e, 0, 100);
  const u = L.use[id] || (L.use[id] = [0, S.day]);
  u[0] = Math.max(0, u[0] - (S.day - u[1]) * 0.33) + 1; u[1] = S.day;
  if (A.cost) take(L, P(S, A.cost));
  if (A.sk) {
    out.t = tryIt(L, A.sk, A.hard, A.sk2);
    for (const s of A.sk2 ? [A.sk, A.sk2] : [A.sk]) { L.tries[s] = (L.tries[s] || 0) + 1; learn(L, s, A.learn || R.learn.act); if (out.t >= 2) found(S, L, s, id); }
  }
  if (A.pay) out.m = give(L, Math.round(A.pay[Math.max(0, out.t)] * (0.75 + rnd(L) * 0.5) * Math.max(A.floor || 0.3, 1 - (A.tire || 0.12) * Math.max(0, u[0] - 2)) * idx(S) * 10) / 10);
  if (A.npc) HY.remember(S, L, A.npc, id, out.t === 0 ? 0.05 : 0.2);
  if (A.after) A.after(S, L, out);
  return out;
};
HY.canAct = (S, L, id, slot) => { const A = HY.ACTS[id]; return !!A && HY.known(L, id) && (!A.slots || slot == null || A.slots.includes(slot)) && (!A.if || !!A.if(L, S)) && (!A.cost || can(L, P(S, A.cost))); };

// ---- work
HY.lvlOf = (L, J) => J.sk2 ? (L.sk[J.sk] + L.sk[J.sk2]) / 2 : L.sk[J.sk];
const wage = HY.wage = (S, L, id) => { const J = HY.JOBS[id]; const l = J.sk ? clamp((HY.lvlOf(L, J) - J.lvl) / (100 - J.lvl), 0, 1) : 0; return J.pay * (J.fx ? eff(L, J.fx) : 1) * (1 + ((J.top || 1) - 1) * l) * idx(S); };
HY.hire = (S, L, id) => { L.job = { id, d: S.day, days: 0, miss: 0, warn: 0 }; L.biz && HY.JOBS[id].slots[0] && 0; L.st.jobs++; HY.shot(S, L, 'job_' + id, HY.JOBS[id].shot || ('İlk iş günü: ' + HY.JOBS[id].n)); };
HY.quit = L => { L.job = null; };
const worksToday = (S, L, slot) => { const d = dowOf(S); if (L.sick) return null;
  if (L.course && slot === 2 && (d === 1 || d === 3 || d === 5)) return 'course';
  if (L.biz && slot < 2 && d < 6) return 'biz';
  if (L.job) { const J = HY.JOBS[L.job.id]; if (J.slots[slot] && d < J.days) return 'job'; }
  return null; };
HY.busy = worksToday;

HY.fine = (S, L, kind) => { const sum = q(kind); L.fines.push({ k: kind, sum, d: S.day, late: 0 }); L.st.fines++; HY.sms(S, L, 'Polis', HY.TXT.fine[kind] + ' Cərimə ' + sum + ' manat. 30 gün ərzində ödənilməlidir.'); };
HY.payFine = (S, L, i) => { const f = L.fines[i]; if (!f || !can(L, f.sum)) return false; take(L, f.sum); L.fines.splice(i, 1); return true; };

// ---- where one lives
const RENT = { room: 'room', flat: 'flat', flatNew: 'flatNew' };
HY.move = (S, L, to) => {
  if (RENT[to]) { const r = Math.round(P(S, RENT[to]) * (2 - eff(L, 'bargain'))); if (!can(L, r)) return false; take(L, r); L.rent = r; L.rentDay = S.day + 30; L.late = 0; }
  L.home = to; if (RENT[to]) L.flags.out = 0; return true;
};
HY.evict = (S, L) => { L.home = 'station'; L.st.evicted++; L.late = 0; L.flags.out = S.day || 1; HY.plant(S, L, 'station_night', 0); HY.plant(S, L, 'come_back', 13, 22); };

// ---- a day: begin (what knocks), end (what is done)
HY.eligible = (S, L) => HY.EVLIST.filter(e => e.w && !(e.once !== false && L.done[e.id] != null) && !(e.cool && L.done[e.id] != null && S.day - L.done[e.id] < e.cool) && (!e.if || e.if(L, S)));
HY.begin = (S, L) => {
  if (!L.flags.first && S.day < 60) L.flags.wait = Math.min(12, (L.flags.wait || 0) + 1);
  const due = L.q.filter(x => x[0] <= S.day);
  if (due.length) { L.q = L.q.filter(x => x[0] > S.day); for (const x of due) { const e = HY.EV[x[1]]; if (e && (!e.if || e.if(L, S))) L.pend.push(x[1]); } }
  if (S.day < 300 && S.day % 11 === 5) HY.hearNew(L);                          // the city gets known by itself, slowly
  if (!L.pend.length && rnd(L) < (S.day < 150 ? R.eventNew : R.eventDay)) {
    const a = HY.eligible(S, L), wt = e => e.w * (L.done[e.id] == null ? (S.day < 200 ? 0.55 : 1.5) : 1); let sum = 0; for (const e of a) sum += wt(e);
    if (rnd(L) * 55 > sum) return;                       // little left to happen: a quiet week, not the same thing again
    let x = rnd(L) * sum; for (const e of a) { x -= wt(e); if (x <= 0) { L.pend.push(e.id); break; } }
  }
};
HY.view = (S, L) => { // the thing now waiting for an answer
  while (L.pend.length) { const x = HY.EV[L.pend[0]]; if (x && (!x.if || L.asked === x.id || x.if(L, S))) break; L.pend.shift(); }  // no longer true by now
  const e = HY.EV[L.pend[0]]; if (!e) return null; L.asked = e.id; if (e.pre) e.pre(L, S);          // pre = settles which one of many it is today, before text and answers are read
  const f = x => typeof x === 'function' ? x(L, S) : x;
  const ops = (typeof e.opts === 'function' ? e.opts(L, S) : e.opts || [{ t: 'Oldu', go: () => '' }]).filter(o => !o.if || o.if(L, S));
  const h = SKILL.lie.hint[e.id], z = h ? fx(L, 'lie') : 0;                        // a sharp eye sees more in a trap, a trusting one is told something nicer
  return { id: e.id, kind: e.kind || 'yer', who: f(e.who) || '', text: f(e.text) + (z > 0.15 ? ' ' + h[0] : z < 0 ? ' ' + h[1] : ''), opts: ops };
};
HY.answer = (S, L, i) => {
  const v = HY.view(S, L); if (!v) return '';
  const o = v.opts[clamp(i, 0, v.opts.length - 1)];
  L.pend.shift(); L.asked = null; L.done[v.id] = S.day; L.st.ev++; L.y.ev++;
  const t = (o.go ? o.go(L, S) : '') || '';
  if (v.kind !== 'silent') HY.say(S, L, t || v.text, 'ev');
  return t;
};
// one part of a day at work
const workPart = HY.workPart = (S, L, s, a) => { if (a === 'biz') { L.energy = clamp(L.energy - 14, 0, 100); learn(L, L.biz.sk, R.learn.job); return; } const J = HY.JOBS[L.job.id];
  L.energy = clamp(L.energy - J.e, 0, 100); if (J.sk) learn(L, J.sk, R.learn.job); if (J.sk2) learn(L, J.sk2, R.learn.job); if (s === (J.slots[0] ? 0 : J.slots[1] ? 1 : 2)) L.job.days++; };
HY.end = (S, L) => { if (L.g && L.g.d === S.day && !L.g.over && HY.gEnd) { HY.gEnd(S, L); HY.gMorning(L); }   // a day begun by oneself and left: it counts as it was
  const d = dowOf(S), wk = d < 5 ? L.plan.wd : L.plan.we; L.today = [];
  const did = L.did || {}; delete L.did;
  for (let s = 0; s < 3; s++) {
    if (did[s]) { L.today.push(did[s]); continue; }
    let a = L.sick ? 'rest' : worksToday(S, L, s) || wk[s] || 'rest';
    if (a === 'job') {
      if (L.energy < 9) { L.job.miss++; L.energy += 8; continue; } workPart(S, L, s, a);
    } else if (a === 'biz') workPart(S, L, s, a);
    else if (a === 'course') { L.energy = clamp(L.energy - 6, 0, 100); learn(L, L.course.sk, R.learn.course); if (--L.course.left <= 0) { const c = L.course; L.course = null; L.flags.lastCourse = c.sk; HY.plant(S, L, 'course_end', 1); } }
    else if (a === 'rest') L.energy = clamp(L.energy + 7, 0, 100);
    else { if (!HY.canAct(S, L, a, s) || L.energy < 8) { L.energy = clamp(L.energy + 7, 0, 100); a = 'rest'; } else { const o = HY.act(S, L, a); L.today.push(o); if (a === 'beg') L.st.beg++; } }
  }
  night(S, L);
};
function night(S, L) {
  if (L.sick) L.sick--;
  // food
  const own = L.g && L.g.d === S.day && L.g.over; let f = L.eat, c = P(S, 'food' + f); if (own) { f = L.g.food; c = 0; if (L.tox < 12) { L.hunger++; L.energy = clamp(L.energy - 8, 0, 100); } } /* a day lived by oneself: what was eaten is already paid */ while (f > 0 && L.money < c * 6) c = P(S, 'food' + (--f));
  if (own) { if (L.tox >= 12) L.hunger = 0; } else if (can(L, c)) { take(L, c); L.hunger = 0; }
  else if (RENT[L.home] && L.tab + c <= R.tab) { L.tab += c; L.hunger = 0; } else { L.hunger++; L.energy = clamp(L.energy - 8, 0, 100); f = 0; }
  take(L, P(S, 'small') * (2 - eff(L, 'num')) * (L.home === 'station' ? 0.3 : own ? 0.4 : 1 + Math.max(0, HY.income(S, L) - 500) / R.creep));
  if (L.tab && L.money > L.tab + 40) { take(L, L.tab); L.tab = 0; }
  // bed
  if (L.home === 'hostel' && !(L.flags.freeBed > S.day)) { const h = P(S, 'hostel'); if (can(L, h)) take(L, h); else { L.home = 'station'; HY.plant(S, L, 'station_night', 0); } }
  if (L.home === 'station') L.st.station++;
  L.energy = clamp(L.energy + R.sleep[L.home] + R.food[f], 0, 100);
  if (L.energy < 7 && !L.sick) { L.sick = 3; HY.plant(S, L, 'ill', 1); }
  // pay
  if (L.job) { const J = HY.JOBS[L.job.id], ev = J.week ? 7 : 15, n = S.day - L.job.d;
    if (n > 0 && n % ev === 0) { const full = J.days * ev / 7; const part = clamp(L.job.days / full, 0, 1); L.today.push({ id: 'wage', m: give(L, Math.round(wage(S, L, L.job.id) * ev / 30 * part)) }); L.job.days = 0; HY.shot(S, L, 'wage', 'İlk maaş');
      if (n % (J.week ? 28 : 30) === 0) monthAtWork(S, L, J); } }
  if (L.biz && (S.day - L.biz.d) % 30 === 29) { const B = HY.BIZ[L.biz.sk], b = L.biz; b.q = clamp(b.q + 0.045 * (1 - b.q), 0, 1);
    const m = Math.round(B.pay * idx(S) * (b.with ? 0.57 : 1) * ((0.3 + 0.7 * b.q) * (0.6 + 0.4 * L.sk[b.sk] / 100) * (0.6 + rnd(L) * 0.8) * (S.day > S.shock && S.day < S.shock + 300 ? 0.55 : 1) - 0.25)); b.last = m; L.today.push({ id: 'biz', m }); if (b.with && m > 0) give(HY.other(S, L), m); if (m >= 0) give(L, m); else if (take(L, -m) < -m) b.bad = (b.bad || 0) + 1; if (m < 0) b.bad = (b.bad || 0) + 0.5; else b.bad = Math.max(0, (b.bad || 0) - 0.25); if (b.bad >= 2) HY.plant(S, L, 'biz_end', 1); }
  // rent
  if (RENT[L.home]) {
    if (S.day >= L.rentDay) { if (can(L, L.rent + 5)) { L.today.push({ id: 'rent', m: -take(L, L.rent) }); L.rentDay += 30; if (L.late > 0) HY.remember(S, L, 'solmaz', 'late', -0.4); else HY.remember(S, L, 'solmaz', 'ontime', 0.15); L.late = 0; HY.shot(S, L, 'rent', 'Kirayə vaxtında verildi'); }
      else { L.late++; if (L.late === 1 || L.late === R.lateTalk) HY.plant(S, L, L.late === 1 ? 'rent_sms' : 'rent_talk', 1); else if (L.late >= R.lateOut + Math.max(0, Math.round(HY.rel(L, 'solmaz'))) * 2) HY.plant(S, L, 'evicted', 0); } }
  } else if (L.home === 'own' && L.loan > 0 && S.day >= L.rentDay) { const m = Math.min(L.loan, L.pay); if (can(L, m)) { take(L, m); L.loan -= m * 0.55; L.rentDay += 30; L.late = 0; } else if (++L.late === 60) HY.plant(S, L, 'bank', 1); }
  // fines
  for (let i = L.fines.length - 1; i >= 0; i--) { const f = L.fines[i], n = S.day - f.d; if (n >= 30 && !f.late) { f.late = 1; f.sum = Math.round(f.sum * q('fineLate')); HY.sms(S, L, 'Polis', 'Cərimə vaxtında ödənilmədi. Yeni məbləğ: ' + f.sum + ' manat.'); } if (n >= 90) { const got = take(L, f.sum); if (got >= f.sum) L.fines.splice(i, 1); else f.sum -= Math.floor(got); } }
  L.heat = Math.max(0, L.heat - 0.01);
  if (S.day % 365 === 364) { L.st.years.push([Math.round(L.y.in), L.y.ev, L.home, L.job ? L.job.id : L.biz ? 'biz_' + L.biz.sk : '-']); L.y = { in: 0, ev: 0 }; }
}
function monthAtWork(S, L, J) {
  const j = L.job; if (j.miss > 4) { if (j.warn) { L.job = null; HY.plant(S, L, 'fired', 1); return; } j.warn = 1; HY.plant(S, L, 'warned', 1); } j.miss = 0;
  if (rnd(L) < (J.week ? 0.035 : 0.011) * (S.day > S.shock && S.day < S.shock + 300 ? 2.4 : 1)) { L.flags.lost = J.n; L.job = null; HY.plant(S, L, 'closed', 1); return; }
  if (J.next && L.sk[J.sk] >= HY.JOBS[J.next].lvl && S.day - j.d > 210 && rnd(L) < 0.3) HY.plant(S, L, 'promo', 2, 8);
  if (J.sk && HY.lvlOf(L, J) > J.lvl + 12) { found(S, L, J.sk, 'job'); if (J.sk2) found(S, L, J.sk2, 'job'); }
}
// ---- both lives through one day. Returns 'ask' when the active one has to answer.
HY.step = S => {
  const A = S.lives[S.active]; if (A.pend.length) return 'ask';
  for (const id of ['q', 'o']) { const L = S.lives[id]; if (id !== S.active) HY.auto(S, L); HY.end(S, L); }
  S.day++; S.min = 480; bond(S);
  for (const id of ['q', 'o']) HY.begin(S, S.lives[id]);
  if (S.active === 'q' || S.active === 'o') { const B = HY.other(S, A); HY.auto(S, B); }
  return A.pend.length ? 'ask' : 'ok';
};
function bond(S) { // two suitcases: sooner or later one finds the other
  if (S.bond.met || S.day < 20) return;
  if (rnd(S) < R.bagCalls) { const by = S.active === 'q' ? 'o' : 'q'; HY.meet(S, by, 'call'); }
}
// they meet: `by` = who found whom, how = 'dial' | 'call' | 'desk' | 'street'
HY.meet = (S, by, how) => {
  if (S.bond.met) return; S.bond = { met: 1, trust: how === 'dial' ? 3 : 2, d: S.day, by, how };
  for (const id of ['q', 'o']) { const L = S.lives[id]; L.flags.bag = 1; HY.plant(S, L, 'meet', 0); }
};
// the last digit on the tag, dialled by L. Returns 'right' or a stranger's number 0..8
HY.dial = (S, L, d) => { S.bag.tried[L.id].push(d); take(L, q('call')); if (d === S.bag[L.id]) { HY.meet(S, L.id, 'dial'); return 'right'; } return d; };
})(globalThis);
