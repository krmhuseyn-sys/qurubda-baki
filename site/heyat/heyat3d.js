// The story inside the 3D city. The city calls open, mode, cam, pre, tick and wheel (9y.js); everything else is here and in the files beside this one.
import { director } from './rejissor.js'; import { driver } from './surus.js'; import { walker } from './gezinti.js'; import { CSS, PHONE } from './uslub.js';
const FILES = ['qiymet', 'bacariq', 'muherrik', 'isler', 'hadise', 'iller', 'bot', 'ilkgun', 'sehne', 'yerler', 'yolda', 'ekran'], url = f => new URL(f, import.meta.url).href;
let A, HY, el, root, app, E = null, V, D, W, was = null, shift = [0, 0], tgt = [0, 0], scene = 'bus', pulse = 0;
const $ = i => root.getElementById(i), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
async function build(api) {
  A = api; for (const f of FILES) await import(url(f + '.js')); HY = globalThis.HY;
  const F = (n, f, w, u) => document.fonts.add(new FontFace(n, `url(${url(f)})`, { weight: w, unicodeRange: u, display: 'swap' })); for (const w of ['400', '600']) { F('Lit', `lit-latin-${w}.woff2`, w, 'U+0000-00FF,U+2000-206F,U+2190-21FF,U+2212'); F('Lit', `lit-latin-ext-${w}.woff2`, w, 'U+0100-02BA'); } F('Uni', 'uni.woff2', '400', 'U+0-10FFFF');
  el = document.createElement('div'); el.id = 'heyat'; root = el.attachShadow({ mode: 'open' }); const st = document.createElement('style'); st.textContent = CSS; root.append(st);
  app = document.createElement('div'); app.className = 'app'; app.innerHTML = `<div class="look" id="look"></div><h1 class="ttl" id="ttl">Qürub Yolu: ilk gecə</h1><button class="out" id="out">Şəhərə qayıt</button><div class="side" id="side"><div class="line" id="line"></div><section class="story" id="story" aria-live="polite"></section><button class="more" id="more" aria-label="Aşağı" hidden>↓</button></div><button class="peek" id="peek"></button><div class="shade" id="shade"></div>${PHONE}<div class="strip" id="strip" hidden></div><div class="flash" id="flash"></div><div class="veil" id="veil"><canvas id="cv" width="200" height="112"></canvas></div><dialog id="dlg"></dialog>`; root.append(app); document.body.append(el);
  const css = document.createElement('style'); css.textContent = 'body.hylife :is(#auto,#carbtn,#pcar,#lvb,#mgo,#azpause,#azmap){display:none!important}@media(max-height:370px){body.hylife #msg{top:94px!important}}'; document.head.append(css);
  const ui = { veil, free: () => shift, $, still }; V = director(A, HY, ui); D = driver(A, HY, ui, V); W = walker(A, HY, ui, V, D);
  $('out').onclick = close; let x0 = null; $('look').onclick = () => { app.classList.toggle('bare'); free(); }; void x0; drag(); const more = $('more'); more.onclick = () => $('story').scrollBy({ top: $('story').clientHeight * .7, behavior: still ? 'auto' : 'smooth' }); setInterval(() => { const s = $('story'); const b = [...s.querySelectorAll('.opts button, .hand button, .go button')].filter(x => getComputedStyle(x.parentNode).position !== 'sticky').pop(); more.hidden = app.hidden || !b || A.G.mode !== 'life' || b.getBoundingClientRect().bottom < s.getBoundingClientRect().bottom + 6 - (s.querySelector('.go') && s.clientHeight < 400 ? 50 : 0); }, 250); new ResizeObserver(free).observe($('side')); addEventListener('resize', free);
}
// a finger on the text, the list or the phone moves it here and not by the browser: some browsers do not
function drag() {
  let q = null, run = 0; const box = t => { for (let n = t; n && n !== root; n = n.parentElement) if (n.matches('.story,.scroll,dialog') && n.scrollHeight > n.clientHeight + 2) return n; return null; };
  root.addEventListener('touchstart', e => { run++; const t = e.touches[0], b = e.touches.length === 1 && t && box(e.target); q = b ? { b, y: t.clientY, x: t.clientX, top: b.scrollTop, on: false, v: 0, ly: t.clientY, lt: e.timeStamp } : null; }, { passive: true });
  root.addEventListener('touchmove', e => { if (e.target.closest && e.target.closest('.story,.scroll,dialog')) e.stopPropagation(); if (!q) return; const t = e.touches[0], d = q.y - t.clientY; if (!e.cancelable) { q = null; return; } if (!q.on) { if (Math.abs(d) < 7 || Math.abs(d) < Math.abs(t.clientX - q.x)) return; q.on = true; q.y = t.clientY; q.top = q.b.scrollTop; } e.preventDefault(); q.b.scrollTop = q.top + q.y - t.clientY; const dt = Math.max(1, e.timeStamp - q.lt); q.v = q.v * .6 + (q.ly - t.clientY) / dt * .4; q.ly = t.clientY; q.lt = e.timeStamp; }, { passive: false });
  const end = e => { const s = q; q = null; if (!s || !s.on) return; if (e.cancelable) e.preventDefault(); if (Math.abs(s.v) < .15 || e.timeStamp - s.lt > 80) return; const n = ++run; let t = performance.now(), y = s.b.scrollTop; const go = c => { if (n !== run) return; const dt = Math.min(60, c - t); t = c; y += s.v * dt; s.b.scrollTop = y; s.v *= Math.exp(-dt / 320); if (Math.abs(s.v) > .03) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  root.addEventListener('touchend', end, { passive: false }); root.addEventListener('touchcancel', () => { q = null; }, { passive: true });
}
// the middle of what the text leaves free, seen from the middle of the screen
function free() { if (!app) return; const r = $('side').getBoundingClientRect(), W = innerWidth, H = innerHeight; if (app.classList.contains('bare') || app.hidden || !r.width) tgt = [0, 0]; else if (r.width > W * .9) tgt = [0, (H - $('side').offsetHeight + 26) / 2 / H - .5]; else tgt = [(W - $('side').offsetWidth * .86) / 2 / W - .5, 0]; }
function veil(on, name) { const v = $('veil'); if (on) { try { HY.scene($('cv'), scene, 1, E ? E.S : null); } catch (e) { } } v.classList.toggle('on', !!on); void name; }
// a walk of the day: the place is settled when one sets out
const walk = S => { const L = S.lives[S.active], s = A.LIFE.foot ? HY.walkable(S, L) : null; return s == null ? [] : [['Piyada gəz', ['Səhər', 'Günorta', 'Axşam'][s] + ', yaxında bir yer', () => { const w = HY.walkPlan(S, L); E.shut(); W.start(w.at, S, r => { if (!E) return; if (r) { E.res = HY.walkAct(S, L, w, s); E.after(); } else E.draw(); }, { btn: 'Evə qayıt', back: 1, key: 'walk', light: ['morning', 'noon', 'sunset'][s] }); }]]; };
const host = {
  pic(sc, S, key) { scene = sc; if (!LIFE().on) return; free(); if (key === V.D.key && V.D.pl) return V.show(key, S); shiftNow(); V.show(key, S); },
  drive(kind, S, done, part) { if (E) E.shut(); if (kind.startsWith('gez:')) return W.start(kind.slice(4), S, r => { if (E) done(r); }); D.start(kind, S, r => { if (E) done(r); }, part); },
  extra: S => [...walk(S), ...(S.lives[S.active].car ? [['Öz maşınınla şəhərə çıx', 'Pul gəlmir, radar isə işləyir', () => D.start('free', S, () => E.draw())]] : [])],
  menu: () => [['Şəhərə qayıt', '', () => close()]], top() { $('story').scrollTop = 0; }, off: () => A.G.mode !== 'life'
};
const LIFE = () => A.LIFE, shiftNow = () => { shift = tgt.slice(); };
export async function open(api) {
  if (!A) await build(api); if (A.onRoads()) { await A.leaveRoads(); if (A.onRoads()) throw new Error('yol'); }
  was = { x: A.P.x, z: A.P.z, yaw: A.P.yaw, y: A.P.y, car: A.opt.car, paint: A.opt.paint, cpaint: { ...A.opt.cpaint }, time: A.opt.time, wx: A.opt.wx, cam: A.Cam.mode }; A.clearGoal(); A.LIFE.on = true; document.body.classList.add('hylife'); app.hidden = false; app.classList.remove('bare'); A.G.loading = true; veil(1); A.setMode('life');
  if (!E) E = HY.ekran({ root, body: app, ...host }); else E.draw(); free(); shiftNow();
}
function close() {
  if (!was) return; const w = was; was = null; D.stop(); W.stop(); if (E) { E.shut(); E.save(); } V.leave(); A.LIFE.on = false; document.body.classList.remove('hylife'); app.hidden = true; A.opt.paint = w.paint; A.opt.cpaint = w.cpaint; A.Cam.mode = w.cam; A.setCar(w.car); A.setPaint(); A.clearGoal(); A.setTime(w.time); A.wxGo(w.wx === 'auto' ? 'clear' : w.wx, true); A.placeAt(w.x, w.z, w.yaw, w.y); A.G.loading = true; A.Cam.snap = true; if (A.G.mode !== 'menu') A.setMode('menu');
}
// the city tells every change of its mode
export function mode(m) { if (!A || !A.LIFE.on) { if (app) app.hidden = true; return; } if (m === 'menu') return close(); const go = D.on || W.on; if ((m === 'car' || m === 'lvl') && go) return A.setMode('play'); app.hidden = !(m === 'life' || m === 'play' && go); app.classList.toggle('tch', !!A.touch); if (W.on) W.mode(m); else D.mode(m); for (const i of ['side', 'peek', 'out', 'look']) $(i).hidden = m !== 'life'; if (m !== 'life') $('ttl').hidden = true; free(); }
export function cam(dt) { const k = dt ? 1 - Math.exp(-dt * 5) : 1; for (const i of [0, 1]) shift[i] += (tgt[i] - shift[i]) * k; if ((pulse += dt) > .11 && $('veil').classList.contains('on')) { pulse = 0; try { HY.scene($('cv'), scene, performance.now() / 1000, E ? E.S : null); } catch (e) { } } return V.cam(dt); }
export function pre() { V.pre(); D.pre(); }
export const tick = dt => { D.tick(dt); W.tick(dt); }, wheel = inp => D.wheel(inp);
export const test = { get A() { return A; }, get E() { return E; }, get V() { return V; }, get D() { return D; }, get W() { return W; }, close, get app() { return app; }, get root() { return root; } };
