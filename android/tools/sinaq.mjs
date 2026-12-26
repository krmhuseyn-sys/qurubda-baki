// Runs the app on an Android emulator and looks at it from inside (DevTools of the web view) and from outside (adb).
// node sinaq.mjs <app-debug.apk> <folder for pictures>. Speeds measured here mean nothing: the emulator draws without a graphics chip.
import { execFileSync, spawnSync } from 'node:child_process'; import { writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
const [apk, out] = process.argv.slice(2), ID = 'io.github.krmhuseynsys.qurubdabaki.sinaq', ACT = ID + '/io.github.krmhuseynsys.qurubdabaki.MainActivity', WEB = 'https://krmhuseyn-sys.github.io/qurubda-baki/'; mkdirSync(out, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28 }), sh = c => { const r = spawnSync('adb', ['shell', c], { encoding: 'utf8', maxBuffer: 1 << 28 }); return (r.stdout || '') + (r.stderr || ''); };
const wait = ms => new Promise(r => setTimeout(r, ms)), T0 = Date.now(), log = (...a) => { const s = `[${((Date.now() - T0) / 1000).toFixed(0)}s] ` + a.join(' '); console.log(s); appendFileSync(out + '/netice.txt', s + '\n'); };
let bad = 0; const ok = (name, v, more = '') => { if (!v) bad++; log(v ? 'OK  ' : 'BAD ', name, more); };
const pic = n => { try { writeFileSync(`${out}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 })); } catch (e) { log('no picture', n); } };
let ws, id = 0; const open = new Map(), errs = [];
async function page(limit = 90000) {   /* connects to the page inside the running app; tries again while the page does not answer */
  const t = Date.now(); for (;;) { try { const pid = sh('pidof ' + ID).trim(); if (pid) { adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid); const l = await (await fetch('http://127.0.0.1:9222/json/list')).json(), p = l.find(q => q.type === 'page' && q.url.startsWith('https://')); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const q = open.get(d.id); open.delete(d.id); if (q) d.error ? q[1](new Error(d.error.message)) : q[0](d.result); } else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
    await send('Runtime.enable', {}, 20000); return; } } } catch (e) { try { ws && ws.close(); } catch (_) {} } if (Date.now() - t > limit) throw new Error('the page of the app does not answer'); await wait(1000); }
}
const send = (method, params = {}, ms = 60000) => new Promise((r, j) => { const k = ++id, t = setTimeout(() => { open.delete(k); j(new Error(method + ': no answer')); }, ms); open.set(k, [v => { clearTimeout(t); r(v); }, e => { clearTimeout(t); j(e); }]); ws.send(JSON.stringify({ id: k, method, params })); });
const ev = async (f, a) => { const r = await send('Runtime.evaluate', { expression: typeof f === 'string' ? f : `(${f})(${JSON.stringify(a) ?? ''})`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
const until = async (f, ms = 60000, a) => { const t = Date.now(); for (;;) { let v; try { v = await ev(f, a); } catch (e) {} if (v) return v; if (Date.now() - t > ms) return null; await wait(700); } };
const ready = () => until(() => window.__game && document.getElementById('load').style.opacity === '0', 420000);
const start = async (extra = []) => { adb('shell', 'am', 'start', '-W', '-n', ACT, ...extra); await page(); };
const stop = async () => { try { ws.close(); } catch (e) {} sh('am force-stop ' + ID); await wait(1500); };
const top = () => (/(?:topResumedActivity|mResumedActivity|ResumedActivity)[^\n]*?([\w.]+)\/[\w.$]+/.exec(sh('dumpsys activity activities')) || [])[1];
const back = async () => { sh('input keyevent 4'); await wait(2500); }, mode = () => ev(() => window.__game.G.mode);

const parts = {
  async old() {   /* a phone whose web engine was never updated: a clear message instead of a black picture */
    log('android', sh('getprop ro.build.version.release').trim(), 'web view', (/versionName=(\S+)/.exec(sh('dumpsys package com.google.android.webview')) || [])[1]); adb('install', '-r', '-g', apk); adb('shell', 'am', 'start', '-W', '-n', ACT); await wait(6000); pic('0-kohne');
    const x = sh('uiautomator dump /sdcard/u.xml >/dev/null; cat /sdcard/u.xml'); ok('old engine: the message is shown', /Android System WebView/.test(x) && /Yenilə/i.test(x), (/text="([^"]*WebView[^"]*)"/.exec(x) || [])[1]);
  },
  async start() {
    log('android', sh('getprop ro.build.version.release').trim(), 'web view', (/versionName=(\S+)/.exec(sh('dumpsys package com.google.android.webview')) || [])[1]);
    adb('install', '-r', '-g', apk); await start(); await wait(4000); pic('1-acilis'); await ev(() => localStorage.setItem('bs.q', '"low"')); await ev(() => location.reload()); const t = Date.now(); await wait(1500); const r = await ready(); ok('the game opens', r, ((Date.now() - t) / 1000).toFixed(0) + ' s here'); if (!r) { log(await ev(() => document.getElementById('load').innerText + ' | ' + document.getElementById('ftxt').innerText)); pic('x-acilmadi'); throw new Error('did not open'); }
    log(JSON.stringify(await ev(() => { const g = window.__game, gl = g.R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return { url: location.href, gl: gl.getParameter(gl.VERSION), chip: x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL), size: innerWidth + 'x' + innerHeight + '@' + devicePixelRatio, touch: matchMedia('(pointer: coarse)').matches, phone: QBAndroid.phone(), secure: isSecureContext }; })));
    ok('public address', (await ev(() => location.origin + location.pathname)) === WEB); pic('2-bas-sehife');
    ok('no buttons for full screen and home screen', await ev(() => ['inst', 'fsm', 'fsp'].every(i => document.getElementById(i).hidden)));
  },
  async drive() {
    await ev(() => document.getElementById('play').click()); await wait(1500); ok('drive starts', await mode() === 'play');
    await ev(() => { window.__game.startTour(); }); const a = await ev(() => [window.__game.P.x, window.__game.P.z]); await wait(25000); const b = await ev(() => [window.__game.P.x, window.__game.P.z, window.__game.P.v]); ok('the car moves', Math.hypot(a[0] - b[0], a[1] - b[1]) > 3, Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(0) + ' m'); pic('3-surus');
    ok('screen stays lit', /KEEP_SCREEN_ON/.test(sh('dumpsys window windows | grep -A30 ' + ID)));
    ok('sound runs', await ev(() => window.__game.snd.ac && window.__game.snd.ac.state === 'running')); const s = await until(() => { const e = window.__game.RD.el; return e && !e.paused && e.currentTime > .3 && e.duration > 10 ? e.src.split('/').pop() + ' ' + e.duration.toFixed(0) + ' s' : 0; }, 40000); ok('radio plays', s, s);
{ const r = await ev(async () => { const l = await (await fetch('radio/radio.json')).json(), f = 'radio/' + l[0].t[0].f, a = new Uint8Array(await (await fetch(f)).arrayBuffer()), r = await fetch(f, { headers: { Range: 'bytes=1000-1099' } }), b = new Uint8Array(await r.arrayBuffer()); let at = -1; for (let i = 0; i < 5000 && at < 0; i++) if (b.every((v, k) => k > 99 || v === a[i + k])) at = i; return [r.status, b.length, at, r.headers.get('content-range'), a.length]; }); console.log('range ' + JSON.stringify(r)); }
    { const r = await ev(async () => { const l = await (await fetch('radio/radio.json')).json(), e = new Audio('radio/' + l[0].t[0].f); e.muted = true; await e.play(); e.currentTime = e.duration - 20; await new Promise(r => setTimeout(r, 4000)); const v = [Math.round(e.duration), +e.currentTime.toFixed(1), e.paused, e.error && e.error.code, e.seekable.length && e.seekable.end(0) | 0]; e.pause(); return v; }); ok('a song can be played from the middle', r[1] > r[0] - 20 && !r[2] && !r[3], JSON.stringify(r)); }
    ok('a missing file says 404', await ev(async () => (await fetch('yoxdur.json')).status === 404));
  },
  async back() {
    await ev(() => { if (window.__game.G.mode !== 'play') window.__game.startDrive(); }); await back(); ok('back: drive -> menu of the drive', await mode() === 'pause'); await back(); ok('back: and on', await mode() === 'play');
    await ev(() => document.getElementById('mapbtn').click()); await wait(1500); ok('map opens', await mode() === 'map'); await back(); ok('back closes the map', await mode() === 'play');
    await ev(() => window.__game.openCars()); await wait(1500); await back(); ok('back closes the car picker', await mode() !== 'car'); await ev(() => { document.getElementById('pbtn').click(); document.getElementById('pcred').click(); }); await back(); ok('back closes the licences first', await ev(() => document.getElementById('cred').hidden) && await mode() === 'pause');
    await ev(() => document.getElementById('tomenu').click()); await wait(1000); ok('start page', await mode() === 'menu'); await back(); const t = top(); ok('back on the start page: app goes to the background', t !== ID, t); ok('and lives on', !!sh('pidof ' + ID).trim()); adb('shell', 'am', 'start', '-W', '-n', ACT); await wait(2500); ok('and comes back as it was', top() === ID && await mode() === 'menu');
  },
  async away() {
    await ev(() => window.__game.startDrive()); await wait(3000); await ev(() => { window.__hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) window.__hid++; }); }); sh('input keyevent 3'); await wait(7000);
    const r = await ev(() => ({ h: window.__hid, ac: window.__game.snd.ac?.state, rad: !window.__game.RD.el || window.__game.RD.el.paused, m: window.__game.G.mode })).catch(e => ({ e: e.message })); await wait(3000); adb('shell', 'am', 'start', '-W', '-n', ACT); await wait(3000); const q = await ev(() => ({ h: window.__hid, ac: window.__game.snd.ac?.state, m: window.__game.G.mode, v: document.visibilityState }));
    log(JSON.stringify([r, q])); ok('home button: the page hears it', q.h >= 1); ok('sound and radio stop', r.e || r.ac === 'suspended' && r.rad); ok('the drive waits in its menu', q.m === 'pause'); await ev(() => document.getElementById('resume').click()); await wait(1500); ok('sound comes back', await ev(() => window.__game.snd.ac.state === 'running'));
  },
  async turn() {
    const drawn = async () => { await ev(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))); await wait(4000); };
    sh('settings put system accelerometer_rotation 0'); const a = await ev(() => { window.__mark = 1; return [innerWidth, innerHeight]; }); sh('settings put system user_rotation 1'); await wait(6000); const b = await ev(() => [innerWidth, innerHeight, window.__mark]); await drawn(); pic('4-cevrilmis'); sh('settings put system user_rotation 0'); await wait(5000); const c = await ev(() => [innerWidth, innerHeight, window.__mark]); await drawn(); pic('5-duz'); ok('turning the phone turns the game, without a new start', (a[0] > a[1]) !== (b[0] > b[1]) || (b[0] > b[1]) !== (c[0] > c[1]), [a, b, c].join(' | ')); ok('no new start', b[2] === 1 && c[2] === 1);
  },
  async keep() {
const pos = () => ev(() => JSON.parse(localStorage.getItem('bs.pos') || '[0,0]')), near = p => Math.hypot(p[0] + 801, p[1] - 1030) < 90;
    await ev(() => { window.__game.startDrive(); window.__game.resetToRoad(-801, 1030); }); ok('the game writes its place down', await until(() => { const p = JSON.parse(localStorage.getItem('bs.pos') || '[0,0]'); return Math.hypot(p[0] + 801, p[1] - 1030) < 90; }, 60000));
    sh('input keyevent 3'); await wait(1500); await stop(); await start(); ok('opens again', await ready()); let p = await pos(); ok('the saved game stays when the app is swiped away at once', near(p), JSON.stringify(p));
    await ev(() => { localStorage.clear(); }); await wait(7000); await stop(); await start(); await ready(); p = await pos(); ok("the app's own copy brings a lost game back", near(p), JSON.stringify(p));
  },
  async links() {
    adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', 'qurubdabaki://d/ABCDEFGH12', ID); await wait(2500); await ready(); let r = await until(() => window.__dst && (window.__dst.pend || !document.getElementById('onl').hidden) && [window.__dst.pend, document.getElementById('onln').textContent, location.href], 30000); ok('invitation from the button', r && r[0] === 'ABCDEFGH12', JSON.stringify(r)); pic('6-devet');
    adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', WEB + '?d=ZYXWVTSR98', ID); await wait(2500); await ready(); r = await until(() => window.__dst && window.__dst.pend, 30000); ok('invitation by the public address', r === 'ZYXWVTSR98', r);
    adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', WEB + '?d=javascript%3Aalert%281%29', ID); await wait(2500); ok('a strange code is not taken', (await ev(() => window.__dst.pend)) === 'ZYXWVTSR98');
    await back(); await ev(() => { document.getElementById('mcred').click(); document.querySelector('#cred a[target=_blank]').click(); }); await wait(5000); const t = top(); ok('a link opens outside the app', t && t !== ID, t); pic('7-xarici-link'); adb('shell', 'am', 'start', '-W', '-n', ACT); await wait(2500); ok('the game is still there', await ev(() => location.href.startsWith('https://krmhuseyn-sys.github.io/qurubda-baki/') && !!window.__game)); await back();
    await ev(() => navigator.share({ text: 'Gəl sürək', url: 'https://example.org/?d=1' })); await wait(3500); const c = top(); ok('sharing opens Android\'s window', c !== ID, c); pic('8-paylas'); await back(); await ev(() => navigator.clipboard.writeText('köçürüldü')); ok('copying does not fail', true);
  },
  async base() {   /* the real database, only reading */
    const r = await ev(async () => { const u = /url: '(https:\/\/[a-z]+\.supabase\.co)', key: '([^']+)'/.exec(document.querySelector('script[type=module]').textContent), a = performance.now(), q = await fetch(u[1] + '/auth/v1/settings', { headers: { apikey: u[2] } }); return [q.status, Math.round(performance.now() - a)]; }).catch(e => [e.message]); ok('the database answers the app', r[0] === 200, r.join(' '));
  },
  async offline() {
    sh('svc wifi disable; svc data disable; cmd connectivity airplane-mode enable'); await wait(4000); await stop(); await start(); ok('opens without the internet', await ready()); const n = await ev(async () => { try { await fetch('https://asuinssqzubrdkvbzpgs.supabase.co/auth/v1/health', { signal: AbortSignal.timeout(6000) }); return 'net'; } catch (e) { return e.name; } }); ok('there is really no internet', n !== 'net', n);
    await ev(() => { window.__game.startDrive(); window.__game.startTour(); }); const a = await ev(() => window.__game.P.x + window.__game.P.z); let far = 0; for (let i = 0; i < 24 && far <= 2; i++) { await wait(2500); far = Math.abs(await ev(() => window.__game.P.x + window.__game.P.z) - a); } ok('drives', far > 2, far.toFixed(0) + ' m'); ok('radio plays without the internet', await until(() => { const e = window.__game.RD.el; return e && !e.paused && e.currentTime > .3; }, 40000));
    await ev(async () => { await window.__az.regGo('az', 'Gəncə').catch(() => 0); }).catch(() => 0); ok('a country map loads', await ev(async () => (await fetch('reg/az.txt')).ok)); pic('9-internetsiz'); sh('cmd connectivity airplane-mode disable; svc wifi enable; svc data enable'); await wait(8000);
  },
  async fps() {
    await ev(() => { if (window.__game.G.mode !== 'play') window.__game.startDrive(); window.__qb.test.run(); }); await wait(8000); pic('10-fps-gedir'); const r = await until(() => window.__qb.test.text, 300000); ok('FPS test ends with a text', r); if (r) log('\n' + r); await wait(1500); pic('11-fps-netice'); await back(); ok('back closes it', await ev(() => document.getElementById('fpsv').hidden)); ok('everything as before', await ev(() => window.__game.opt.q === 'low' && document.getElementById('fpsb').hidden));
  },
  async crash() { send('Page.enable').catch(() => 0); send('Page.navigate', { url: 'chrome://crash' }).catch(() => 0); send('Page.crash', {}, 4000).catch(() => 0); await wait(15000); try { ws.close(); } catch (e) {} pic('12-cokmeden-sonra'); await page(180000); ok('after a crash of the page the game opens again', await ready()); ok('app in front', top() === ID); }
};
const want = (process.env.PARTS || Object.keys(parts).filter(k => k !== 'old').join(' ')).split(' ');
for (const k of want) { log('--', k); try { await parts[k](); } catch (e) { bad++; log('BAD ', k, 'stopped:', e.message); pic('x-' + k); if (k === 'start') break; } }
log('page errors', errs.length, errs.slice(0, 5).join(' || ')); writeFileSync(out + '/logcat.txt', sh('logcat -d -v time | grep -E "Qurubda|chromium|AndroidRuntime|cr_" | tail -400')); log(bad ? bad + ' BAD' : 'ALL OK'); try { ws.close(); } catch (e) {} process.exit(bad ? 1 : 0);
