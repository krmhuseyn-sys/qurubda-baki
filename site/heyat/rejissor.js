// The director: which place of the city belongs to this moment, where the camera stands, who is in the picture, what hour and weather it is.
import { sets } from './pencere.js'; import { people } from './adamlar.js';
export function director(A, HY, ui) {
  const { THREE, P, camera, G, Cam, WX, LIFE, Nav } = A, W = sets(A), H = people(A), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = { id: '', pl: null, t: 0, n: 0, base: null, set: null, sway: 1, busy: false };
  const rad = a => a * Math.PI / 180, fwd = y => [Math.sin(y), Math.cos(y)], wait = ms => new Promise(r => setTimeout(r, ms));
  const LMK = id => A.LM.find(l => l.id === id);
  // eye and look point of a place, in metres of the city
  function frame(p) {
    if (p.win) { const [x, z, y] = p.win, e = A.groundH(x, z) + (p.h || 5), [fx, fz] = fwd(y); return { x: x + fx * .4, y: e, z: z + fz * .4, yaw: y, pitch: p.pitch ?? -.05, fov: p.fov || 56, near: 1 }; }
    if (p.door) { const [x, z, y] = p.door, [fx, fz] = fwd(y), a = p.off ?? 5, d = p.d || 13, cx = x + fx * d - fz * a, cz = z + fz * d + fx * a; return at(cx, cz, 1.7, x + fx * .5, z + fz * .5, p.up ?? 3.4, p.fov || 54); }
    if (p.l) { const l = LMK(p.l), r = rad(p.a), cx = l.x + Math.sin(r) * p.d, cz = l.z + Math.cos(r) * p.d; return at(cx, cz, p.h || 1.7, l.x + (p.dx || 0), l.z + (p.dz || 0), p.up ?? 3.2, p.fov || 54); }
    return at(p.cam[0], p.cam[2], p.cam[1], p.see[0], p.see[2], p.see[1], p.fov || 54);
  }
  const at = (x, z, h, lx, lz, lh, fov) => { const y = A.groundH(x, z) + h, ly = A.groundH(lx, lz) + lh, d = Math.hypot(lx - x, lz - z) || 1; return { x, y, z, yaw: Math.atan2(lx - x, lz - z), pitch: Math.atan2(ly - y, d), fov }; };
  const spot = p => p.ride ? p.ride[0] : p.win ? p.win : p.door ? p.door : p.l ? [LMK(p.l).x, LMK(p.l).z] : [p.cam[0], p.cam[2]];
  // people of the picture, seen from the camera: ahead, to the right, turned away from it by so much
  function cast(p, b, S) { const L = S.lives[S.active], [fx, fz] = fwd(b.yaw), out = [], put = (k, [a, r, t = 0], ph, bag) => out.push([k, b.x + fx * a - fz * r, b.z + fz * a + fx * r, b.yaw + t, ph, bag]); if (p.me) put(L.id, p.me, 0, p.bag === 0 ? 0 : p.bag || 0); for (const w of p.who || []) put(w[3], w, w[4] || 0, 0); if (p.other && S.bond.met) put(L.id === 'q' ? 'o' : 'q', p.other, 0, 0); return out; }
  // hour and weather. The same day of the story always has the same weather
  const HOUR = m => m < 300 || m >= 1200 ? 'night' : m < 660 ? 'morning' : m < 1020 ? 'noon' : 'sunset';
  function sky(S, key, p) { const night = key.startsWith('fd:') ? HOUR(S.min) : p.hour || HY.hourOf(S, key), s = HY.season(S), r = { r: (S.seed * 13 + (key.startsWith('fd:') ? -1 : S.day) * 7) | 0 }; for (let i = 0; i < 3; i++) HY.rnd(r); const x = HY.rnd(r), wx = key.startsWith('fd:') ? (s === 'payız' || s === 'qış' ? 'rain' : 'clear') : s === 'yay' ? (x < .94 ? 'clear' : 'cloudy') : s === 'yaz' ? (x < .62 ? 'clear' : x < .86 ? 'cloudy' : 'rain') : x < .42 ? 'clear' : x < .66 ? 'cloudy' : x < .92 ? 'rain' : 'fog'; return [p.t || night, key === 'fd:morning' ? 'clear' : wx]; }
  function light([t, w]) { if (D.sky === t + w) return; D.sky = t + w; WX.kind = w; Object.assign(WX.tg, {}); A.setTime(t); A.wxGo(w, true); }
  // what stands where the hidden car of the player waits: beside the place, never on a lane
  async function show(key, S, force) {
    const name = HY.placeOf(S, key), p = HY.PLACE[name] || HY.PLACE.ev_otaq, id = name + (p.ride ? '' : ''); D.key = key; clearTimeout(D.lt); if (id === D.id && !force) { D.lt = setTimeout(() => { if (D.pl === p) light(sky(S, key, p)); }, 280); return; } /* while the days run, the sky waits for the day on which they stop */
    if (S.fd && S.fd.at !== 'seat') H.wake(S.active); const n = ++D.n, from = D.pl, to = spot(p), far = !from || Math.hypot(P.x - to[0], P.z - to[1]) > 60 || p.ride || from.ride; D.id = id; D.busy = true; ui.veil(1, name); await wait(from ? 170 : 0); if (n !== D.n) return;
    if (p.me) await Promise.race([H.wake(S.active), wait(2600)]); if (p.other && S.bond.met) H.wake(S.active === 'q' ? 'o' : 'q'); if (n !== D.n) return;
    LIFE.ride = false; A.clearGoal(); LIFE.hide = true; light(sky(S, key, p)); W.hide(); D.set = null; H.clear();
    const g = p.ride ? 0 : 1; let yaw = 0; if (g) { const b = frame(p); yaw = b.yaw; }
    for (const c of A.cars) c.on = false; for (const q of A.peds) q.on = false; for (const q of A.CROWD.list) q.on = false;
    if (p.ride) { P.yaw = Math.atan2(p.ride[1][0] - to[0], p.ride[1][1] - to[1]); A.resetToRoad(to[0], to[1]); } else { const [sx, sz] = beside(p, to, yaw); A.placeAt(sx, sz, yaw); }
    G.loading = true; const t0 = performance.now(); for (;;) { if (A.LIFE.dev) A.flush(); if (A.tileReady() && A.settled() || performance.now() - t0 > (far ? 5200 : 900)) break; await wait(40); if (n !== D.n) return; } A.refill();
    if (p.ride) { D.goal = p.ride[1]; A.setGoal(p.ride[1][0], p.ride[1][1], '', true); LIFE.ride = true; const sp = 11; P.vx = Math.sin(P.yaw) * sp; P.vz = Math.cos(P.yaw) * sp; P.v = sp; D.base = null; } else D.base = frame(p);
    D.pl = p; D.t = 0; const k = p.set === 'bus' && S.active === 'o' ? 'bus_qiz' : p.set; D.set = k ? W.get(k) : null; if (!p.ride) H.set(cast(p, D.base, S), p.prop); else H.set([], ''); D.busy = false; cam(0); ui.veil(0);
  }
  // a dry place for the hidden car: off the road, out of the picture
  function beside(p, to, yaw) { const b = frame(p), [fx, fz] = fwd(b.yaw); for (const d of [3, 6, 10, 14, 20]) for (const s of [0, 4, -4, 9, -9]) { const x = b.x - fx * d - fz * s, z = b.z - fz * d + fx * s, u = A.probe(x, z); if (!A.nearestRoad(x, z, 4.5, 7)) { void u; return [x, z]; } } return [b.x - fx * 6, b.z - fz * 6]; }
  function tint(q) { const n = A.TM.night, t = A.opt.time; q.material.color.setRGB(...(n ? [1, 1, 1] : t === 'sunset' ? [1.25, 1.08, 1.02] : [1.4, 1.65, 2.2])); }
  function cam(dt) {
    const p = D.pl; if (!p) return false; D.t += dt; const u = ui.free(), t = D.t; // u = [shift x, shift y] of the middle of the picture that the text leaves free, in parts of the screen
    let x, y, z, yaw, pitch, fov;
    if (p.ride) { const Y = P.yaw, [fx, fz] = fwd(Y), s = p.side === 'l' ? 1 : -1, bus = p.set === 'bus', o = bus ? .55 : .1; if (D.yaw === undefined || dt === 0) D.yaw = Y; D.yaw += Math.atan2(Math.sin(Y - D.yaw), Math.cos(Y - D.yaw)) * Math.min(1, dt * 3); yaw = D.yaw + s * (bus ? 1.12 : .86); const j = still ? 0 : (Math.sin(t * 7.3) * .004 + Math.sin(t * 11.9) * .003) * Math.min(1, P.v / 9); x = P.x + fz * o * s; z = P.z - fx * o * s; y = (D.y = dt ? D.y + (P.y - D.y) * Math.min(1, dt * 7) : P.y) + (bus ? 2.35 : 1.22) + j; pitch = -.035 + j; fov = bus ? 54 : 58; if (P.v < .6) { D.stop = (D.stop || 0) + dt; } else D.stop = 0; }
    else { const b = D.base, k = still ? 0 : 1, g = b.near ? .05 : .35, e = 1 - Math.exp(-t * .06), [fx, fz] = fwd(b.yaw), sx = Math.sin(t * .23) * g * k, go = b.near ? .10 * e * k : 1.5 * e * k; x = b.x + fx * go - fz * sx; z = b.z + fz * go + fx * sx; y = b.y + Math.sin(t * .31) * (b.near ? .012 : .05) * k; yaw = b.yaw - (b.near ? 0 : sx * .02); pitch = b.pitch; fov = b.fov; }
    const po = camera.aspect < 1; if (po) fov = Math.min(96, 2 * Math.atan(Math.tan(rad(fov) / 2) * (D.set ? 1.5 : 1.38)) * 180 / Math.PI);
    camera.position.set(x, y, z); E.set(pitch, yaw + Math.PI, 0, 'YXZ'); camera.quaternion.setFromEuler(E); camera.fov = fov; camera.setViewOffset(innerWidth, innerHeight, Math.round(-u[0] * innerWidth), Math.round(-u[1] * innerHeight), innerWidth, innerHeight); camera.updateMatrixWorld();
    if (D.set) { const q = D.set; q.visible = true; q.position.set(x, y, z); if (!p.ride) { const b = D.base; q.position.set(b.x, b.y, b.z); } E.set(p.ride ? pitch : 0, yaw, 0, 'YXZ'); q.quaternion.setFromEuler(E); if (p.ride && p.side === 'l' ) q.scale.x = -1; else q.scale.x = 1; tint(q); }
    A.Cam.yaw = yaw; void V; void Q; return true;
  }
  // what is seen from the place where the eye stands now, as a small picture (for the window of a room): no frame of a window, no people of the picture
  function snap(p, w, h) { if (!p || !D.pl) return null; const s = D.set, vis = s && s.visible, u = ui.free; D.set = null; if (s) s.visible = false; H.clear(); ui.free = () => [0, 0]; try { cam(0); camera.clearViewOffset(); camera.fov = 62; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); return A.grab(w, h); } catch (e) { console.warn('pencere', e.message); return null; } finally { ui.free = u; D.set = s; if (s) s.visible = vis; } }
  return { D, W, H, show, cam, snap, pre: () => { if (G.mode === 'life' || G.mode === 'play') H.pre(); }, leave() { D.n++; clearTimeout(D.lt); D.id = ''; D.pl = null; D.sky = ''; LIFE.ride = false; LIFE.hide = false; W.hide(); H.clear(); camera.clearViewOffset(); }, light, sky, frame, cast };
}
