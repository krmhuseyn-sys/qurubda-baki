/* What the game needs when it runs inside the Android app. Loaded before the game itself (tools/site.py puts it into the page); on the web this file does not exist.
   0 the saved game kept twice, 1 what the page asks of the phone, 2 back button, coming and going, screen, 3 FPS test */
(() => {
  const A = window.QBAndroid; if (!A) return;
  const $ = id => document.getElementById(id), g = () => window.__game, mode = () => g() ? g().G.mode : 'load', def = (o, k, v) => { try { Object.defineProperty(o, k, { configurable: true, value: v }); } catch (e) {} };
  const phone = () => { try { return JSON.parse(A.phone()); } catch (e) { return {}; } };

  /* ---------- 0. the saved game, kept by the app as well ----------
     The web view writes localStorage to disk late; the app writes its copy at once. The newer of the two counts at the next start ("qb.t": when the last copy was made). */
  const L = window.localStorage; let last = '';
  const all = () => { const v = {}; let n = 0; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k.startsWith('bs.')) { v[k] = L.getItem(k); n++; } } return n ? v : null; };
  try { const c = JSON.parse(A.kept() || 'null'); if (c && c.v && c.t > +(L.getItem('qb.t') || 0)) { for (const k of Object.keys(all() || {})) if (!(k in c.v)) L.removeItem(k); for (const k in c.v) L.setItem(k, c.v[k]); L.setItem('qb.t', c.t); } } catch (e) {}
  const keep = () => { try { const v = all(), s = JSON.stringify(v); if (!v || s === last) return; last = s; const t = Date.now(); L.setItem('qb.t', t); A.keep(JSON.stringify({ t, v })); } catch (e) {} };
  addEventListener('visibilitychange', () => { if (document.hidden) keep(); }); addEventListener('pagehide', keep); setInterval(keep, 20000);   /* on the window: after the game's own listeners, which save first */

  /* in the test file everything is open from the start, as on the private test page; the switch "Levelsiz sınaq" in the menu turns levels on */
  if (phone().sinaq) try { if (localStorage.getItem('bs.sinaq') === null) localStorage.setItem('bs.sinaq', '1'); } catch (e) {}

  /* ---------- 1. the page asks, the phone does ---------- */
  def(navigator, 'share', async d => { d = d || {}; A.share([d.text, d.url].filter(Boolean).join(' ')); });
  if (navigator.clipboard) def(navigator.clipboard, 'writeText', async t => { A.copy(String(t)); });
  def(navigator, 'standalone', true);   /* no buttons for the home screen and the full screen: it is both already */
  def(navigator, 'onLine', true);       /* the songs lie in the app, they play without the internet too. Records find out by themselves */

  /* ---------- 2. back button, coming and going, screen ---------- */
  const key = (el, code) => el.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
  const qb = window.__qb = {
    back() {
      const m = mode(); if (m === 'load' || !$('fatal').hidden) return false;
      if (T.on) { T.stop(); return true; } if (!T.box.hidden) { T.box.hidden = true; return true; }
      if ($('onl') && !$('onl').hidden) { key($('onl'), 'Escape'); return true; }
      if (!$('cred').hidden) { $('cred').hidden = true; return true; }
      if (m === 'menu') return false;
      key(window, 'Escape'); return true;
    }
  };
  /* a call or another app: the drive waits in its menu instead of rolling on */
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode() === 'play' && !T.on) $('pbtn').click(); });
  /* lit while the car moves or somebody has just touched the screen */
  let touched = 0, lit = null, fast = null; addEventListener('pointerdown', () => { touched = performance.now(); }, true);
  setInterval(() => {
    const G = g(), m = mode(), on = m === 'load' || T.on || m === 'photo' || m === 'play' && (Math.abs(G.P.v) > 1 || performance.now() - touched < 180000);
    if (on !== lit) A.awake(lit = on); if (G) { const f = G.opt.q === 'fast'; if (f !== fast) A.fastScreen(fast = f); }
  }, 1000);

  /* ---------- 3. FPS test ----------
     The same 6 seconds of the same street, driven by the autopilot: first as the game is, then each time with one thing taken away.
     What the numbers gain shows where the time of a frame goes on this phone. Afterwards everything is as before. */
  const raf = window.requestAnimationFrame.bind(window), M = { on: false, cpu: 0, last: 0, d: [], c: [] };
  window.requestAnimationFrame = f => raf(t => { if (!M.on) return f(t); const a = performance.now(); f(t); if (f.name !== 'frame') return; M.c.push(performance.now() - a); if (M.last) M.d.push(t - M.last); M.last = t; });
  const wait = ms => new Promise(r => setTimeout(r, ms)), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const med = a => { a = [...a].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }, avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const T = qb.test = { on: false, quit: false, box: null, text: '',
    STEPS: [
      ['Olduğu kimi', G => G.forceRatio(1), () => {}],
      ['Piksel az', G => G.forceRatio(.6), G => G.forceRatio(1)],
      ['Kölgə dayanıb', G => { T.sh = G.R.shadowMap.render; G.R.shadowMap.render = () => {}; }, G => { G.R.shadowMap.render = T.sh; }],
      ['Az maşın və detal', G => G.lite(true), G => G.lite(false)],
      ['Yenə olduğu kimi', () => {}, () => {}]],
    async one(name, put, take) {
      const G = g(), put0 = () => { G.P.yaw = T.at[2]; G.resetToRoad(T.at[0], T.at[1]); G.Cam.snap = true; }; $('fpst').textContent = name; put(G); G.Nav.auto = false; put0(); await wait(500); for (let i = 0; i < 80 && !G.idle(); i++) await wait(100);
      put0(); G.setGoal(T.to[0], T.to[1], '', true); await wait(1500);
      M.d = []; M.c = []; M.last = 0; M.on = true; const calls = [], tris = [], gpu = []; for (let i = 0; i < 12 && !T.quit; i++) { await wait(500); calls.push(G.info.calls); tris.push(G.info.tris); const q = /GPU ([\d.]+)/.exec($('fps').textContent); if (q) gpu.push(+q[1]); } M.on = false;
      const c = $('c'), r = { name, fps: M.d.length ? 1000 / avg(M.d) : 0, ms: med(M.d), bad: [...M.d].sort((x, y) => y - x)[Math.floor(M.d.length * .02)] || 0, cpu: avg(M.c), gpu: gpu.length ? med(gpu) : 0, calls: Math.round(avg(calls)), tris: Math.round(avg(tris) / 1000), px: c.width + 'x' + c.height }; take(G); return r;
    },
    async run() {
      const G = g(); if (!G || T.on) return; if (window.__az && __az.Az.on) { const t = $('toast'); t.textContent = 'FPS sınağı Bakıda keçir. Əvvəl Bakıya qayıt.'; t.hidden = false; setTimeout(() => { t.hidden = true; }, 4000); return; } T.on = true; T.quit = false; T.box.hidden = true; const keep = { q: G.opt.q, fps: G.opt.fps, time: G.opt.time, pos: [G.P.x, G.P.z, G.P.yaw], auto: G.Nav.auto }, pace = G.pace && G.pace.tick, out = [];
      try {
        T.at = [-1095, 602, 1.5]; T.to = [-337, 670]; $('fps').hidden = false; G.opt.fps = 1; if (pace) G.pace.tick = () => {}; if (mode() !== 'play') G.startDrive(); $('fpsb').hidden = false;
        for (const [n, a, b] of T.STEPS) { if (T.quit) break; out.push(await T.one(n, a, b)); }
      } catch (e) { console.warn('fps test ' + e.message); } finally {
        if (pace) { G.pace.tick = pace; G.pace.reset(); } G.opt.fps = keep.fps; $('fps').hidden = !keep.fps; $('fpsb').hidden = true; G.Nav.auto = false; G.placeAt(...keep.pos); G.Cam.snap = true; $('pbtn').click(); T.on = false;
      }
      if (T.quit || !out.length) return; const p = phone(), gl = G.R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info');
      T.text = ['Qürubda Bakı FPS sınağı', `${p.telefon}, Android ${p.android}${p.cip ? ', ' + p.cip : ''}`, `${x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''}, WebView ${p.webview}`, `Keyfiyyət ${{ auto: 'Avto', low: 'Aşağı', high: 'Yüksək', fast: '120 FPS' }[keep.q] || keep.q}, ${keep.time}, ekran ${p.hz} Hz${p.qenaet ? ', enerji qənaəti açıqdır' : ''}${p.isti > 1 ? ', telefon isinib (' + p.isti + ')' : ''}, tətbiq ${p.versiya}`,
        ...out.map(r => `${r.name}: ${r.fps.toFixed(1)} FPS, CPU ${r.cpu.toFixed(1)}${r.gpu ? ', GPU ' + r.gpu.toFixed(1) : ''} ms, pis kadr ${r.bad.toFixed(0)} ms, ${r.px}, ${r.calls}/${r.tris}k`)].join('\n');
      T.show(out);
    },
    stop() { T.quit = true; },
    show(out) { const b = T.box; b.replaceChildren(); const d = el('div'), r = out[0]; d.append(el('h2', '', Math.round(r.fps) + ' FPS'), el('p', '', 'Bu, oyunun indiki görünüşü ilə olan rəqəmdir. "Göndər" bas və söhbətimizə yapışdır.')); const t = el('table'); for (const q of out) { const w = el('tr'); w.append(el('td', '', q.name), el('td', '', q.fps.toFixed(1) + ' FPS')); t.append(w); } d.append(t);
      const w = el('div', 'fr'), s = el('button', 'go', 'Göndər'), c = el('button', 'alt', 'Kopyala'), z = el('button', 'alt', 'Bağla'); s.onclick = () => A.share(T.text); c.onclick = () => { A.copy(T.text); c.textContent = 'Kopyalandı'; }; z.onclick = () => { b.hidden = true; }; w.append(s, c, z); d.append(w); b.append(d); b.hidden = false; }
  };
  addEventListener('DOMContentLoaded', () => {
    document.head.insertAdjacentHTML('beforeend', '<style>#fpsv{position:fixed;inset:0;z-index:12;display:grid;place-content:center;background:rgba(10,14,20,.92);padding:20px} #fpsv div{display:grid;gap:12px;max-width:460px} #fpsv table{border-spacing:0 4px;font-variant-numeric:tabular-nums} #fpsv td:last-child{text-align:right;font-weight:800} #fpsv .fr{display:flex;gap:8px} #fpsb{position:fixed;z-index:9;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(10,14,20,.82);border-radius:10px;padding:8px 14px;display:flex;gap:12px;align-items:center;white-space:nowrap} #fpsb[hidden]{display:none} #again{margin-top:22px}</style>');
    document.body.insertAdjacentHTML('beforeend', '<section id="fpsv" hidden aria-label="FPS sınağı"></section><div id="fpsb" hidden><span>FPS sınağı: <b id="fpst"></b></span><button class="alt" id="fpsx">Dayandır</button></div>'); T.box = $('fpsv'); $('fpsx').onclick = () => T.stop();
    /* the message "could not open" has a way out here: there is no reload button as in a browser */
    const b = el('button', 'go', 'Yenidən aç'); b.id = 'again'; b.onclick = () => location.reload(); $('fatal').append(b);
    const pl = document.querySelector('#pause .pg'); if (pl) { const f = el('button', 'alt', 'FPS sınağı'); f.id = 'fpsgo'; f.onclick = () => T.run(); pl.append(f); }
  });
})();
