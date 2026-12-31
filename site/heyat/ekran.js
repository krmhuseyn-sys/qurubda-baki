// The screen: story with choices, the button phone, the plan of the days. The same file serves the test page and the 3D city.
// HY.ekran(host): root = where the elements are (document or a shadow root), body = the element that gets the class "smart",
// pic(sc, S, key) = show the place of this moment, drive(kind, S, done, part) = the player takes the wheel (3D only; done gets { t: 0..3, ... } or null),
// extra(S) = more buttons for the plan of the days [label, small line, function], menu(S) = more lines for the menu of the phone, top() = back to the first line
globalThis.HY.ekran = host => {
const HY = globalThis.HY, $ = i => host.root.getElementById(i), KEY = host.key || 'bs.heyat1', bd = host.body;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let S, res = '', feed = [], ph = { scr: 'home', sel: 0, st: [] }, ring = 0, sc = 'bus', busy = 0;
const L = () => S.lives[S.active], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'], GUN = ['bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə', 'bazar'];
const man = x => (Math.abs(x % 1) > 0.004 && Math.abs(x) < 1000 ? x.toFixed(2).replace('.', ',') : Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ' ')) + ' manat';
const dat = d => { const x = new Date(Date.parse(S.start) + d * 864e5); return x.getUTCDate() + ' ' + AY[x.getUTCMonth()]; }, dshort = d => { const x = new Date(Date.parse(S.start) + d * 864e5); return x.getUTCDate() + ' ' + AY[x.getUTCMonth()].slice(0, 3); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ s: S, res, feed })); } catch (e) { } };
const fresh = () => { S = HY.newGame((Math.random() * 1e9) | 0); HY.fdStart(S); res = ''; feed = []; ph = { scr: 'home', sel: 0, st: [] }; };
const FD = () => S.fd && S.fd.at !== 'done';

// ---- the story side
const WHERE = { station_night: 'station', station_out: 'station', newcomer: 'station', bench: 'station', driver: 'station', rent_sms: 'room', rent_talk: 'kitchen', fridge: 'kitchen', letter: 'kitchen', guests: 'kitchen', evicted: 'stairs', samir: 'stairs', cat: 'stairs', ill: 'room', tooth: 'room', quake: 'stairs', beg_police: 'metro', beg_exit: 'metro', same_bus: 'bus' };
const btn = (t, f, cls) => { const b = document.createElement('button'); b.textContent = t; if (cls) b.className = cls; b.onclick = f; return b; };
const para = (t, cls) => { const p = document.createElement('p'); p.textContent = t; if (cls) p.className = cls; return p; };
function draw() { let key = 'plan';
  const st = $('story'), first = FD() && S.fd.at === 'seat'; st.textContent = ''; $('ttl').hidden = !first; $('line').hidden = first; $('peek').hidden = first; bd.classList.toggle('smart', !!L().items.phone2);
  $('line').innerHTML = FD() ? '<span>' + dat(S.fd.at === 'morning' ? 0 : -1) + (S.fd.at === 'morning' ? ', səhər' : ', gecə') + '</span><b>' + HY.hhmm(S.min) + '</b>' : '<span>' + dat(S.day) + ' ' + new Date(Date.parse(S.start) + S.day * 864e5).getUTCFullYear() + ', ' + GUN[HY.dow(S)] + '</span><b>' + esc(man(L().money)) + '</b>';
  if (res) st.append(para(res, 'res'));
  const box = document.createElement('div'); box.className = 'opts';
  if (FD()) { const v = HY.fdView(S); sc = v.sc; key = 'fd:' + v.id; st.append(para(v.text)); if (S.fd.dial) { box.append(btn('Telefonda sonuncu rəqəmi bas', () => open('dial'))); box.append(btn('Fikrimi dəyişdim', () => { S.fd.dial = 0; draw(); }, 'soft')); } else v.opts.forEach(o => box.append(btn(o.t, () => o.drive && host.drive ? host.drive(o.drive, S, r => pickFd(o, r)) : pickFd(o), o.soft ? 'soft' : ''))); st.append(box); }
  else { const v = HY.view(S, L()); S.part = 0;
    if (v) { key = 'ev:' + v.id; sc = WHERE[v.id] || 'city'; S.part = ['zeng', 'sms'].includes(v.kind) ? 2 : 0; st.append(para((v.kind === 'zeng' ? 'Zəng: ' : v.kind === 'sms' ? 'Mesaj: ' : '') + v.who, 'who'), para(v.text)); v.opts.forEach((o, i) => box.append(btn(o.t, () => { res = HY.answer(S, L(), i); if (!HY.view(S, L())) push(S.day, res || v.who); after(); }, o.ai && o.ai.no ? 'soft' : ''))); st.append(box); }
    else { sc = L().home === 'station' ? 'station' : 'city'; plan(st); } }
  if (first && !host.pic) st.append(Object.assign(para('Sınaq səhifəsidir: həyat hissəsi 3D şəhərdən ayrı oynanır.'), { style: 'color:var(--stone2);font-size:15px;margin-top:18px' }));
  peek(); lcd(); save(); if (host.pic) host.pic(sc, S, key);
}
function pickFd(o, r) { const n0 = L().inbox.length; res = o.go(r) || ''; if (L().inbox.length > n0) buzz(); if (S.fd.dial) { draw(); open('dial'); return; } if (S.fd.at === 'done') { ending(); } after(); }
const after = () => { draw(); host.top ? host.top() : scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); };
function ending() { const m = Object.keys(L().mem).filter(k => HY.WHAT[k] && L().mem[k].rel >= 1.4); res = 'Kartda ' + man(L().money) + ' qalıb. ' + (m.length ? 'Bu şəhərdə səni yadda saxlayan var: ' + m.map(k => HY.WHAT[k]).join('; ') + '.' : 'Bu şəhərdə səni hələ heç kim tanımır.') + (S.bond.met ? ' Öz çamadanın da tapılıb.' : ' Çamadan isə hələ də özgəninkidir.'); }

// ---- the days
const NAME = a => a === 'rest' ? 'Dincəl' : HY.ACTS[a] ? HY.ACTS[a].n : a, PART = ['Səhər', 'Günorta', 'Axşam'];
function fixed(wd, s) { const l = L(); if (l.course && s === 2 && wd === 'wd') return 'Kurs, həftədə 3 axşam'; if (l.biz && s < 2 && wd === 'wd') return 'Öz işin'; if (l.job) { const J = HY.JOBS[l.job.id]; if (J.slots[s] && wd === 'wd') return J.n; if (J.slots[s] && J.days > 5) return J.days > 6 ? J.n : J.n + ', bazar boş'; } return ''; }
function plan(st) { const g = document.createElement('div'); g.className = 'plan'; const h = t => { const i = document.createElement('i'); i.textContent = t; return i; }; g.append(h(''), h('İş günləri'), h('Həftə sonu'));
  for (let s = 0; s < 3; s++) { g.append(h(PART[s])); for (const wd of ['wd', 'we']) { const f = fixed(wd, s); if (f && !(f.includes('bazar'))) { const x = document.createElement('span'); x.textContent = f; g.append(x); } else g.append(btn(NAME(L().plan[wd][s]), () => choose(wd, s))); } }
  const hand = document.createElement('div'); hand.className = 'hand'; if (host.drive) for (const [id, s] of HY.handy(S, L())) { const A = HY.ACTS[id], b = btn(A.hand || A.n, () => byHand(id, s)), m = document.createElement('small'); m.textContent = PART[s] + ', ' + A.at; b.append(m); hand.append(b); } if (host.extra) for (const [t, x, f] of host.extra(S)) { const b = btn(t, f); if (x) { const m = document.createElement('small'); m.textContent = x; b.append(m); } hand.append(b); }
  const go = document.createElement('div'); go.className = 'go'; go.append(btn('Bir gün', () => run(1)), btn('Günlər axsın', () => run(30), 'main')); st.append(g); if (hand.childNodes.length) st.append(hand); if (S.day < 6) st.append(para('Xanaya toxun, vaxtını nəyə verdiyini dəyiş.', 'hint')); st.append(go);
  if (feed.length) { const u = document.createElement('ul'); u.className = 'feed'; for (const [d, t, m] of feed.slice(-9).reverse()) { const li = document.createElement('li'), w = document.createElement('span'), tm = document.createElement('time'); tm.textContent = dshort(d); w.textContent = t + (m ? ' ' : ''); if (m) { const e = document.createElement('em'); e.textContent = (m > 0 ? '+' : '−') + man(Math.abs(m)); w.append(e); } li.append(tm, w); u.append(li); } st.append(u); } }
function choose(wd, s) { const l = L(), rank = k => { const A = HY.ACTS[k]; return !A.sk ? -200 : A.sk2 ? -100 : l.seen[A.sk] ? -HY.lvlOf(l, A) : l.tries[A.sk] ? 1 : 0; };
  // only places one has heard of; what goes well comes first, the rest waits behind one button
  const d = $('dlg'), a = Object.keys(HY.ACTS).filter(k => { const A = HY.ACTS[k]; return HY.known(l, k) && (!A.slots || A.slots.includes(s)) && (!A.if || A.if(l, S)); }).sort((x, y) => rank(x) - rank(y)); d.textContent = ''; let n = 0; const h = document.createElement('h2'); h.textContent = PART[s] + (wd === 'wd' ? ', iş günləri' : ', həftə sonu'); d.append(h);
  for (const k of ['rest', ...a]) { const b = btn(NAME(k), () => { L().plan[wd][s] = k; d.close(); draw(); }), m = document.createElement('small'); m.textContent = k === 'rest' ? 'Ev' : HY.ACTS[k].at + (HY.ACTS[k].cost ? ', ' + man(HY.P(S, HY.ACTS[k].cost)) : ''); b.append(m); if (++n > 13) b.hidden = true; d.append(b); } if (n > 13) { const mo = btn('Başqa yerlər, ' + (n - 13), () => { for (const b of d.querySelectorAll('button[hidden]')) b.hidden = false; mo.remove(); }, 'soft'); d.append(mo); } d.showModal(); d.scrollTop = 0; }
const push = (d, t, m) => { const x = feed[feed.length - 1]; if (x && x[0] === d && x[1] === t) return; feed.push([d, t, m || 0]); if (feed.length > 40) feed.shift(); };
function day() { const l = L(), d = S.day, n0 = l.inbox.length, r = HY.step(S); for (const o of l.today || []) {
    if (o.id === 'wage') push(d, 'Maaş gəldi.', o.m); else if (o.id === 'rent') push(d, 'Kirayə verildi.', o.m); else if (o.id === 'biz') push(d, 'Ayın hesabı bağlandı.', o.m); else { const A = HY.ACTS[o.id], u = l.told = l.told || {}; const k = o.id + o.t; if (o.x) { if (Math.random() < 0.5) push(d, o.x); } else if (A.sk && (!u[k] || S.day - u[k] > 24)) { u[k] = S.day; push(d, A.at + '. ' + HY.FEEL[A.sk][o.t][S.day % 2], o.m); } else if (!A.sk && A.pay && (!u[o.id] || S.day - u[o.id] > 12)) { u[o.id] = S.day; push(d, NAME(o.id) + '.', o.m); } } }
  if (l.inbox.length > n0) buzz(); return r; }
// one part of today lived with one's own hands at the wheel, the rest of the day goes by the plan
function byHand(id, s) { host.drive(HY.ACTS[id].drive, S, r => { if (!r) return draw(); const o = HY.handAct(S, L(), id, s, r); run(1); res = HY.ACTS[id].at + '. ' + HY.feel(L(), HY.ACTS[id].sk, o.t) + (o.m ? ' ' + man(o.m) + '.' : '') + (o.x ? ' ' + o.x : ''); after(); }, s); }
function run(n) { if (busy) return; res = ''; busy = 1; const t = () => { const r = day(); n--; if (HY.view(S, L()) || n <= 0) { busy = 0; if (L().pend.length && ['sms', 'zeng'].includes(HY.EV[L().pend[0]].kind)) buzz(); after(); } else { draw(); setTimeout(t, still ? 0 : 90); } }; t(); }

// ---- the phone
const buzz = () => { ring = 1; const p = $('peek'); p.classList.remove('ring'); void p.offsetWidth; p.classList.add('ring'); };
const unread = () => L().inbox.filter(m => m.n).length;
const bat = () => FD() ? S.fd.bat : 3;
function open(scr) { $('ph').classList.add('on'); $('shade').classList.add('on'); if (scr) { ph = { scr, sel: 0, st: ['home'] }; } lcd(); }
const shut = () => { $('ph').classList.remove('on'); $('shade').classList.remove('on'); ph = { scr: 'home', sel: 0, st: [] }; lcd(); };
const to = (scr, arg) => { ph.st.push([ph.scr, ph.sel, ph.arg]); ph = { scr, sel: 0, arg, st: ph.st }; lcd(); };
const back = () => { const x = ph.st.pop(); if (!x || x === 'home') ph = { scr: 'home', sel: 0, st: [] }; else ph = { scr: x[0], sel: x[1], arg: x[2], st: ph.st }; if (S.fd && S.fd.dial && ph.scr !== 'dial') { S.fd.dial = 0; draw(); } else lcd(); };
const say = t => { to('text', t); };
const WHO = { solmaz: 'Solmaz xala', mursel: 'Mürsəl kişi', aqil: 'Aqil müəllim', samir: 'Samir', nigar: 'Nigar', rovsen: 'Rövşən', deniz: 'Gülnar', ana: 'Anam' }; for (const s of HY.SK) WHO[HY.SKILL[s].npc[0]] = HY.SKILL[s].npc[1];
const relw = r => r >= 6 ? 'yaxındır' : r >= 2.5 ? 'dostdur' : r >= 0.8 ? 'tanıyır' : r > -1 ? 'üzdən' : 'küsülü';
const shop = g => ({ empty: g === 'kurs' ? (L().course ? 'Kursa gedirsən.' : 'Axşamların doludur.') : 'Heç nə qalmayıb.', t: { ev: 'Ev', al: 'Alış', kurs: 'Kurslar' }[g], items: HY.ops(S, L(), g).map(o => [o.n, Math.round(o.cost(S)), () => { const c = o.cost(S); if (L().money < c) return say(o.n + '. ' + man(c) + (o.per ? ', bir ' + o.per : '') + '.\n\nPulun çatmır.'); to('ask', [o.n + '\n' + man(c) + (o.per ? ', bir ' + o.per : o.g === 'ev' && o.id !== 'own' ? ', bir ay' : '') + '\n\nAlırsan?', () => { const t = HY.buy(S, L(), o.id); if (t != null) { res = t; push(S.day, t, -c); } shut(); after(); }]); }]) });
const SCR = {
  menu: () => ({ t: 'Menyu', items: [['Mesajlar', unread() || '', () => to('sms')], FD() ? ['Nömrə yığ', '', () => S.fd.at === 'tag' && !S.bond.met && bat() ? (S.fd.dial = 1, to('dial')) : say(bat() ? 'Yığmağa nömrə yoxdur.' : 'Xətt bitib.')] : !S.bond.met ? ['Etiketdəki nömrə', '', () => to('dial')] : [HY.other(S, L()).name, '', () => { const B = HY.other(S, L()); say(B.name + '.\n\n' + (B.home === 'station' ? 'Vağzaldadır.' : B.biz ? 'Öz işi var.' : B.job ? HY.JOBS[B.job.id].n + '.' : 'İş axtarır.')); }], ['Pul', '', () => to('money')], ['Adamlar', '', () => to('people')], ['Xatirələr', L().album.length || '', () => to('album')], ...(FD() ? [] : [['Cərimələr', L().fines.length || '', () => to('fines')], ['Ev', '', () => to('ev')], ['Alış', '', () => to('al')], ['Kurslar', '', () => to('kurs')], ['O biri həyat', HY.other(S, L()).name, () => to('ask', ['O biri personaja keçirsən: ' + HY.other(S, L()).name + '. Bu həyat sənsiz davam edəcək.', swap])]]), ...(host.menu ? host.menu(S) : []), ['Yeni oyun', '', () => to('ask', ['Hər şey silinir, başqa insan, başqa gecə. Başlayaq?', () => { fresh(); shut(); after(); }])]] }),
  sms: () => ({ t: 'Mesajlar', empty: 'Mesaj yoxdur.', items: L().inbox.slice().reverse().map(m => [(m.n ? '✉ ' : '') + m.from, FD() ? '' : dshort(m.d), () => { m.n = 0; ring = 0; peek(); save(); say(m.from + ':\n' + m.t); }]) }),
  people: () => ({ t: 'Adamlar', empty: 'Hələ heç kim.', items: Object.keys(L().mem).filter(k => WHO[k]).sort((a, b) => L().mem[b].rel - L().mem[a].rel).map(k => [WHO[k], relw(L().mem[k].rel), () => say(WHO[k] + ', ' + relw(L().mem[k].rel) + '.\n\nSon görüş: ' + dat(L().mem[k].f[L().mem[k].f.length - 1][0]) + '.')]) }),
  album: () => ({ t: 'Xatirələr', empty: 'Hələ boşdur.', items: L().album.slice().reverse().map(a => [a[2], '', () => say(dat(a[0]) + ' ' + new Date(Date.parse(S.start) + a[0] * 864e5).getUTCFullYear() + '\n\n' + a[2])]) }),
  fines: () => ({ t: 'Cərimələr', empty: 'Cərimə yoxdur.', items: L().fines.map((f, i) => [HY.TXT.fine[f.k] ? HY.TXT.fine[f.k].split(' ').slice(0, 2).join(' ') : 'Yerdə satış', f.sum, () => to('ask', [(HY.TXT.fine[f.k] || 'Qaydaya zidd satış və ya dilənçilik.') + '\n' + f.sum + ' manat. Ödəyirsən?', () => { const ok = HY.payFine(S, L(), i); if (!ok) return say('Pulun çatmır.'); push(S.day, 'Cərimə ödənildi.', -f.sum); shut(); draw(); }])]) }),
  ev: () => shop('ev'), al: () => shop('al'), kurs: () => shop('kurs'),
};
const swap = () => { S.active = S.active === 'q' ? 'o' : 'q'; feed = L().log.slice(-7).map(x => [x[0], x[1], 0]); L().pend.length || (L().plan = L().plan); res = L().name + '. Son aylar belə keçib.'; shut(); after(); };
function lcd() { const e = $('lcd'), l = L(), b = bat(); const bars = (n, m) => '<span class="bars">' + Array.from({ length: m }, (_, i) => '<i class="' + (i < n ? '' : 'o') + '" style="height:' + (4 + i * 3) + 'px"></i>').join('') + '</span>';
  let mid = '', L1 = 'Menyu', R1 = '', cls = ''; const off = FD() && b === 0;
  if (off && ph.scr !== 'text') { mid = '<div class="c" style="margin-top:46px">Enerji bitdi</div>'; L1 = ''; }
  else if (ph.scr === 'home') { mid = '<div class="clock">' + (FD() ? HY.hhmm(S.min) : '08:00') + '</div><div class="c">' + dat(FD() && S.fd.at !== 'morning' ? -1 : S.day) + '</div>' + (unread() ? '<div class="c">✉ ' + unread() + ' yeni mesaj</div>' : ''); if (unread()) R1 = 'Oxu'; }
  else if (ph.scr === 'text') { mid = esc(ph.arg); cls = 'scroll'; L1 = ''; R1 = 'Geri'; }
  else if (ph.scr === 'ask') { mid = esc(ph.arg[0]); cls = 'scroll'; L1 = 'Hə'; R1 = 'Yox'; }
  else if (ph.scr === 'dial') { mid = '<div style="margin-top:8px">033 014 15 <b>' + (ph.d == null ? '_' : ph.d) + '</b></div><div style="margin-top:14px">' + (S.bag.tried[l.id].length ? 'Yoxlanıb: ' + S.bag.tried[l.id].join(' ') : 'Sonuncu rəqəmi bas.') + '</div>'; L1 = ph.d == null ? '' : 'Zəng'; R1 = 'Geri'; }
  else if (ph.scr === 'money') { mid = 'Kartda: ' + man(l.money) + (FD() ? '' : '\nKirayə: ' + (['room', 'flat', 'flatNew'].includes(l.home) ? man(l.rent) + ', ' + (l.late ? 'gecikir' : dat(l.rentDay)) : l.home === 'own' ? man(l.pay) + ' ipoteka' : 'yoxdur') + '\nMaaş: ' + (l.job ? man(Math.round(HY.wage(S, l, l.job.id) / 10) * 10) : 'yoxdur') + (l.tab > 0.5 ? '\nDükana borc: ' + man(l.tab) : '')); cls = 'scroll'; L1 = ''; R1 = 'Geri'; }
  else { const d = SCR[ph.scr](), n = d.items.length, V = bd.classList.contains('smart') ? 7 : 5; ph.items = d.items; ph.sel = HY.clamp(ph.sel, 0, Math.max(0, n - 1)); const a = HY.clamp(ph.sel - 2, 0, Math.max(0, n - V)); mid = n ? d.items.slice(a, a + V).map((x, i) => '<button class="it' + (a + i === ph.sel ? ' s' : '') + '" data-i="' + (a + i) + '"><span>' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span></button>').join('') : '<div class="c" style="margin-top:36px">' + d.empty + '</div>'; L1 = n ? 'Seç' : ''; R1 = 'Geri'; }
  e.innerHTML = '<div class="top">' + bars(4, 4) + '<span>' + (ph.scr === 'home' || off ? '' : SCR[ph.scr] ? SCR[ph.scr]().t : '') + '</span>' + bars(b, 3) + '</div><div class="mid ' + cls + '">' + mid + '</div><div class="bot"><button data-k="l">' + L1 + '</button><button data-k="r">' + R1 + '</button></div>';
}
function press(k) { if (FD() && !bat() && ph.scr !== 'text') return shut();
  if (ph.scr === 'dial' && /^\d$/.test(k)) { ph.d = +k; return lcd(); }
  if (k === 'u' || k === 'd') { const m = $('lcd').querySelector('.mid.scroll'); if (m) { m.scrollTop += k === 'd' ? 44 : -44; return; } ph.sel += k === 'd' ? 1 : -1; return lcd(); }
  if (k === 'r') { if (ph.scr === 'home') { if (unread()) return to('sms'); return shut(); } return back(); }
  if (k !== 'l' && k !== 'ok') return;
  if (ph.scr === 'home') return to('menu'); if (ph.scr === 'text' || ph.scr === 'money') return back(); if (ph.scr === 'ask') { const f = ph.arg[1]; back(); return f(); }
  if (ph.scr === 'dial') { if (ph.d == null) return; const d = ph.d; if (FD()) { const t = HY.fdDial(S, d); shut(); res = t || ''; return after(); } const r = HY.dial(S, L(), d); ph.d = null; if (r === 'right') { shut(); HY.begin(S, L()); return after(); } return say(['"Səhv düşmüsən."', '"Alo? Alo? Eşidilmir."', 'Uzun siqnal. Heç kim.', '"Çamadan? Yox, bizdə ancaq soyuducu var."', '"Rəşad?"'][d % 5]); }
  const it = ph.items && ph.items[ph.sel]; if (it) it[2](); }
const peek = () => { const u = unread(), p = $('peek'); p.innerHTML = '<span>' + (FD() ? HY.hhmm(S.min) : '☎ Telefon') + '</span><span>' + (FD() && !S.fd.bat ? 'Enerji bitdi' : u ? '✉ ' + u + ' yeni mesaj' : FD() ? 'Telefonu aç ▲' : 'Aç ▲') + '</span>'; };
$('keys').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(k => '<button data-n="' + k + '">' + k + '</button>').join('');
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) press(b.dataset.n); };
$('ku').onclick = () => press('u'); $('kd').onclick = () => press('d'); $('ko').onclick = () => press('ok'); $('kl').onclick = () => press('l'); $('kr').onclick = () => press('r');
$('lcd').onclick = e => { const i = e.target.closest('[data-i]'), k = e.target.closest('[data-k]'); if (i) { ph.sel = +i.dataset.i; press('ok'); } else if (k) press(k.dataset.k); else if (ph.scr === 'home') press('l'); };
$('peek').onclick = () => { open(); if (unread() && bat()) to('sms'); }; $('shade').onclick = shut; $('dlg').onclick = e => { if (e.target === $('dlg')) $('dlg').close(); };
addEventListener('keydown', e => { if ($('dlg').open || host.off && host.off()) return; if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Escape') press('r'); });

// ---- start
let old = null; try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } let was = null; if (old && old.s) try { was = HY.load(JSON.stringify(old.s)); } catch (e) { } if (was) { S = was; res = old.res || ''; feed = old.feed || []; if (S.fd) S.fd.dial = 0; } else fresh();
draw();
return { get S() { return S; }, set S(v) { S = v; }, draw, fresh, run, open, shut, press, save, buzz, after, push: (t, m) => push(S.day, t, m), get sc() { return sc; }, set sc(v) { sc = v; }, set res(v) { res = v; }, still };
};
