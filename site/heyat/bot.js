// Simulated players. The life the player is not living is also led by this, with one of three tempers.
(function (G) {
const HY = G.HY, { rnd, pick } = HY;
// weights for the tags of an option; plan(S, L) is asked once a week
const T = HY.TEMPER = {
  curious: { m: 1, r: -0.6, k: 1, x: 1.6, g: -3, no: -1, seek: 1, course: 0.5, try: 0.75, eat: 1 },
  steady:  { m: 1.6, r: -1.5, k: 0.8, x: 0.2, g: -3, no: 0, seek: 1, course: 0.25, try: 0.25, eat: 1 },
  bold:    { m: 1.8, r: 0.3, k: 0.3, x: 1, g: -0.4, no: -0.5, seek: 1, course: 0.3, try: 0.5, eat: 1, style: 2 },
  greedy:  { m: 3, r: 0.2, k: -1, x: 0.3, g: 0.8, no: -0.3, seek: 1, course: 0.2, try: 0.4, eat: 0, style: 2 },
  lazy:    { m: 0.3, r: -0.5, k: 0.2, x: -0.8, g: -1, no: 1.2, seek: 0.25, course: 0, try: 0.1, eat: 1 },
  begfirst:{ m: 1, r: -0.6, k: 1, x: 1.6, g: -3, no: -1, seek: 0, course: 0.5, try: 0.75, eat: 0, until: 120 },
  stubborn:{ m: 1, r: -0.6, k: 1, x: 1, g: -3, no: -1, seek: 1, course: 1.5, try: 0.5, eat: 1, own: 1 },
  beggar:  { m: 0.5, r: -0.5, k: 0.3, x: -0.5, g: -1, no: 0.8, seek: 0, course: 0, try: 0, eat: 0 },
  random:  { rnd: 1, seek: 0.6, course: 0.3, try: 0.5, eat: 1 },
  crook:   { m: 2, r: 1.5, k: -1.5, x: 0.2, g: 3, no: -0.5, seek: 0.6, course: 0, try: 0.2, eat: 1, style: 2 },
};
const best = L => L.flags.target && L.seen[L.flags.target] ? L.flags.target : HY.SK.filter(s => L.seen[s]).sort((a, b) => L.sk[b] - L.sk[a])[0];
HY.choose = (S, L, v, B) => {
  if (B.rnd) return Math.floor(rnd(L) * v.opts.length);
  let bi = 0, bs = -1e9;
  v.opts.forEach((o, i) => { const t = o.ai || {}; let s = rnd(L) * 1.2; for (const k in t) if (typeof t[k] === 'number' && B[k] != null) s += t[k] * B[k];
    if (t.job) { const now = L.job ? HY.wage(S, L, L.job.id) : L.biz ? 1e5 : 0; const j = HY.JOBS[t.job], w = HY.wage(S, L, t.job); s += w > now * 1.1 || (j.sk && L.seen[j.sk] && w > now * 0.9) ? (B.seek > 0.3 ? 5 : B.seek * 4) : -4; if (j.sk && !L.seen[j.sk] && L.sk[j.sk] < j.lvl) s += B.try * 2 - 1; }
    if (t.sk) s += t.sk === best(L) ? 3 : 0; if (s > bs) { bs = s; bi = i; } });
  return bi;
};
HY.plan = (S, L, B) => {
  if (B.until && S.day > B.until) B = T.curious;
  if (B.own && !L.flags.target) { const c = HY.SK.filter(s => HY.COURSES[s] && !L.mix.top.includes(s) && !L.mix.mid.includes(s)); L.flags.target = c[S.seed % c.length]; }
  L.style = B.style == null ? 1 : B.style; L.eat = L.money > 900 ? Math.max(1, B.eat) : B.eat;
  const low = L.money < HY.P(S, 'room') * 0.6, ok = s => { const a = Object.keys(HY.ACTS).filter(k => HY.ACTS[k].sk && HY.canAct(S, L, k, s)); return a; };
  const gig = s => { const a = ok(s), b = best(L); const two = a.filter(k => HY.ACTS[k].sk2), mine = two.length && rnd(L) < 0.7 ? two : b && a.filter(k => HY.ACTS[k].sk === b && HY.ACTS[k].pay); if (mine && mine.length && rnd(L) > B.try * 0.35) return pick(L, mine); if (rnd(L) < B.try) { const un = a.filter(k => !L.seen[HY.ACTS[k].sk]); const least = un.sort((x, y) => (L.tries[HY.ACTS[x].sk] || 0) - (L.tries[HY.ACTS[y].sk] || 0)); return least.length ? least[Math.floor(rnd(L) * Math.min(4, least.length))] : pick(L, a) || 'walk'; } return null; };
  const tired = L.energy < 38, wd = ['rest', 'rest', 'rest'], we = ['rest', 'rest', 'rest'];
  if (B.seek === 0) { wd[0] = wd[1] = 'beg'; we[0] = 'beg'; }
  else {
    if (!L.job && !L.biz) { wd[0] = rnd(L) < B.seek ? 'seek' : 'rest'; wd[1] = low ? (rnd(L) < 0.75 ? 'porter' : 'beg') : gig(1) || (rnd(L) < 0.4 ? 'walk' : 'rest'); if (L.money < 25) wd[0] = 'porter'; }
    if (!tired) { for (let s = 0; s < 3; s++) if (wd[s] === 'rest' && (s === 2 || !L.job)) wd[s] = gig(s) || 'rest'; if (L.job && rnd(L) < B.try * 0.5) we[0] = gig(0) || 'rest'; we[1] = rnd(L) < B.try * 0.6 ? 'walk' : 'rest'; }
    if (L.job && L.money < 60) we[0] = 'porter';
  }
  L.plan = { wd, we };
  // homes, things, courses
  const inc = HY.income(S, L), buy = id => HY.buy(S, L, id);
  if (L.home === 'station') { if (L.money > HY.P(S, 'room') + 45 && HY.rel(L, 'solmaz') > -4) buy('room'); else if (L.money > 45) buy('hostel'); }
  else if (L.home === 'hostel') { if (L.money > HY.P(S, 'room') + 45) { if (HY.rel(L, 'solmaz') > -4 && !L.flags.leftRoom && S.day < 1200) buy('room'); else if (inc > HY.P(S, 'flat') * 2.2 || L.money > HY.P(S, 'flat') * 3) buy('flat'); } }
  else if (L.home === 'room' && inc > HY.P(S, 'flat') * 3.2 && L.money > HY.P(S, 'flat') * 3) buy('flat');
  else if (L.home === 'flat' && inc > HY.P(S, 'flatNew') * 3.4 && L.money > HY.P(S, 'flatNew') * 4 && L.flags.wish !== 'ev') buy('flatNew');
  if (!L.own && L.money > HY.P(S, 'buyFlat') * 0.24) buy('own');
  if (B.seek === 0 || L.money < 420) return;
  const sp = L.money - 320; const b = best(L);
  for (const f of L.fines.slice()) HY.payFine(S, L, 0);
  if (!L.items.phone2 && sp > HY.P(S, 'phone2')) buy('phone2');
  else if (!L.course && rnd(L) < B.course * 0.25 && !(b && L.sk[b] > 55)) { const s = L.flags.target || b && HY.COURSES[b] ? L.flags.target || b : pick(L, Object.keys(HY.COURSES)); if (sp > HY.COURSES[s][1]) buy('c_' + s); }
  else if (!L.licence && (b === 'drive' || rnd(L) < 0.01) && sp > HY.P(S, 'licence')) buy('licence');
  else if (b === 'music' && !L.items.guitar && sp > 200) buy('guitar'); else if (b === 'code' && !L.items.laptop && sp > 700) buy('laptop'); else if (b === 'craft' && !L.items.tools && sp > 250) buy('tools');
  else if (L.licence && !L.car && sp > HY.P(S, 'carOld') * 1.4 && !L.biz && rnd(L) < 0.08) buy('carOld');
};
HY.auto = (S, L, B) => {
  B = B || T[S.mode[L.id]];
  for (let n = 0; L.pend.length && n < 6; n++) { const v = HY.view(S, L); if (!v) { L.pend.shift(); continue; } if (!v.opts.length) { L.pend.shift(); continue; } HY.answer(S, L, HY.choose(S, L, v, B)); }
  if ((S.day + (L.id === 'o' ? 3 : 0)) % 7 === 0 || (!L.job && !L.biz && S.day % 4 === 0)) HY.plan(S, L, B);
};
// a first night nobody plays: used by the other life and by the simulation
HY.firstNight = (S, L, B) => { B = B || T[S.mode[L.id]]; const k = B.rnd ? 0 : B.k || 0; HY.take(L, 0.6 + 2); if (rnd(L) < 0.35 + k * 0.3) { L.flags.mursel = 1; HY.take(L, 2); HY.remember(S, L, 'mursel', 'salam', 1); } if (rnd(L) < 0.3 + (B.x || 0) * 0.2) L.flags.tourist = 1; HY.take(L, HY.q('deposit')); HY.sow(S, L); };
})(globalThis);
