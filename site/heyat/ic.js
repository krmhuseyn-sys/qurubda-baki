// The rooms: a place inside, made in Blender with its light already in the pictures (hekaye-v3/bl). One mesh a thing, one material for all; the city rests while a room is shown (LIFE.room, 9y.js).
// yer/<set>.txt = shapes, yer/<set>_gun.jpg and yer/<set>_gece.jpg = the light of day and of night. Things are named as in src/yasayer.js.
export function rooms(A, HY) {
  const { THREE, camera } = A, base = new URL('yer/', import.meta.url).href, still = matchMedia('(prefers-reduced-motion: reduce)').matches, V3 = THREE.Vector3, clamp = THREE.MathUtils.clamp, made = new Map(), who = {};
  const R = { on: false, set: null, scene: null, eye: new V3(), yaw: 0, pitch: -.08, ty: 0, tp: -.08, foc: null, fk: 0, t: 0, hot: null, off: new Set(), parts: [], lampOff: false, k: 0, sway: 1 };
  const U = { tD: { value: null }, tN: { value: null }, uK: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uE: { value: 1.18 }, uHot: { value: 0 } };
  const VS = 'varying vec2 vU; varying vec3 vN; void main(){ vU=uv; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const mat = () => new THREE.ShaderMaterial({ uniforms: { ...U, uHot: { value: 0 } }, vertexShader: VS, fragmentShader: 'uniform sampler2D tD,tN; uniform float uK,uE,uHot; uniform vec3 uTint; varying vec2 vU; varying vec3 vN; void main(){ vec3 a=texture2D(tD,vU,-1.2).rgb*uTint, b=texture2D(tN,vU,-1.2).rgb; vec3 c=mix(a,b,uK); c*=uE*(1.+uHot*.55); c+=uHot*vec3(.035,.045,.008); gl_FragColor=vec4(c,1.); }', side: THREE.DoubleSide, toneMapped: false });
  const back = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: THREE.DoubleSide, fog: false });
  const tex = u => new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.anisotropy = A.touch ? 2 : 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; ok(t); }, undefined, no));
  async function load(set) {
    if (made.has(set)) return made.get(set); const j = (async () => {
      const tx = fetch(base + set + '.txt').then(r => { if (!r.ok) throw new Error('yer ' + set + ' ' + r.status); return r.text(); }), [s, D, N] = await Promise.all([tx, tex(base + set + '_gun.jpg'), tex(base + set + '_gece.jpg')]);
      const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const buf = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), hl = new Uint32Array(buf, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
      let o = 4 + hl; const pad = n => n + (4 - n % 4) % 4, scene = new THREE.Scene(), things = {}, m0 = mat();
      for (const q of head.o) {
        const g = new THREE.BufferGeometry(), p = new Uint16Array(buf, o, q.v * 3); o += pad(q.v * 6); const n = new Int8Array(buf, o, q.v * 3); o += pad(q.v * 3); const uv = new Uint16Array(buf, o, q.v * 2); o += pad(q.v * 4); const ix = q.b ? new Uint32Array(buf, o, q.i) : new Uint16Array(buf, o, q.i); o += pad(q.i * (q.b ? 4 : 2));
        g.setAttribute('position', new THREE.BufferAttribute(p, 3, true)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
        const S = q.n === 'S', mesh = new THREE.Mesh(g, q.n[0] === '*' ? back : S ? m0 : mat()); mesh.position.set(...q.lo); mesh.scale.set(...q.s); mesh.frustumCulled = false; mesh.name = q.n; mesh.matrixAutoUpdate = true; scene.add(mesh); if (S || q.n[0] === '*') continue;
        const box = new THREE.Box3(new V3(...q.lo), new V3(q.lo[0] + q.s[0], q.lo[1] + q.s[1], q.lo[2] + q.s[2])); things[q.n] = { mesh, box, at: box.getCenter(new V3()), home: mesh.position.clone(), size: box.getSize(new V3()).length() }; if (q.n === 'perde') things.perde.at.x = box.min.x + .16;
      }
      for (const [k, a] of Object.entries(head.anc || {})) if (a) things[k] = { mesh: null, box: new THREE.Box3(new V3(a[0] - .25, 0, a[2] - .25), new V3(a[0] + .25, a[1] + .2, a[2] + .25)), at: new V3(...a), home: new V3(...a), size: 1.2, who: true };
      return { set, head, scene, things, D, N };
    })().catch(e => { made.delete(set); throw e; }); made.set(set, j); return j;
  }
  // ---- people: the two bodies of the story with other clothes, hair and age
  async function person(w) {
    const key = [w.k, w.jac, w.hair, w.mus].join(); if (who[key]) return who[key]; const p = await A.LIFE.foot.person(w.k); p.env = { ...p.env, ground: () => 0 };
    try { const im = p.mesh.material.map.image, S = im.width, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, S, S), a = d.data, J = new THREE.Color(w.jac).convertLinearToSRGB(), H = new THREE.Color(w.hair).convertLinearToSRGB(), hx = w.k === 'o' ? .865 : .865;
      for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2], px = (i / 4) % S / S; if (px > hx) { const l = (r + g + b) / 3 / (w.k === 'o' ? 22 : 62); a[i] = Math.min(255, H.r * 255 * l); a[i + 1] = Math.min(255, H.g * 255 * l); a[i + 2] = Math.min(255, H.b * 255 * l); continue; }
        const cloth = w.k === 'o' ? b > r * 1.55 && g > r * 1.2 && b > 58 : r > g * 2.4 && r > b * 2.2 && r > 60; if (!cloth) continue; const l = w.k === 'o' ? (r + g + b) / 3 / 82 : (r + g + b) / 3 / 72; a[i] = Math.min(255, J.r * 255 * l); a[i + 1] = Math.min(255, J.g * 255 * l); a[i + 2] = Math.min(255, J.b * 255 * l); }
      x.putImageData(d, 0, 0); if (w.mus && w.k === 'o') { x.fillStyle = w.hair; x.globalAlpha = .82; x.beginPath(); const X = S * .1045, Y = S * .767; x.ellipse(X, Y, S * .0055, S * .0215, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
      const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; p.mesh.material.map = t; } catch (e) { console.warn('uz', e.message); }
    p.mesh.castShadow = false; p.mesh.receiveShadow = false; return who[key] = p;
  }
  // ---- in and out
  async function show(set, { night = 0, tint = [1, 1, 1], window: win = null } = {}) {
    const n = ++R.n || (R.n = 1), q = await load(set); if (n !== R.n) return false; R.set = q; R.scene = q.scene; U.tD.value = q.D; U.tN.value = q.N; light(night, tint); R.eye.set(q.head.eye[0], q.head.eye[2], -q.head.eye[1]); R.yaw = R.ty = q.head.yaw || 0; R.pitch = R.tp = q.head.pitch ?? -.10; R.foc = null; R.fk = 0; R.off.clear(); R.t = 0; for (const k in q.things) { const T = q.things[k]; T.gone = false; if (T.mesh) { T.mesh.visible = true; T.mesh.position.copy(T.home); T.mesh.material.uniforms.uHot.value = 0; } }
    if (win) { if (back.map) back.map.dispose(); const t = new THREE.CanvasTexture(win); t.colorSpace = THREE.SRGBColorSpace; back.map = t; back.color.setScalar(1.05); back.needsUpdate = true; }
    for (const p of R.men || []) p.p.mesh.visible = false; R.men = []; A.LIFE.room = R; R.on = true;
    if (A.LIFE.foot) for (const w of q.head.who || []) person(w).then(p => { if (n !== R.n || !R.on) return; q.scene.add(p.mesh); p.mesh.visible = true; p.mesh.scale.setScalar(w.h || 1); p.reset(w.at[0] / (w.h || 1), 0, w.at[1] / (w.h || 1), w.yaw || 0); for (let i = 0; i < 4; i++) p.update(.1, w.at[0] / (w.h || 1), 0, w.at[1] / (w.h || 1), w.yaw || 0, 0); R.men.push({ p, w }); }).catch(e => console.warn('adam', e.message));
    return true;
  }
  function light(night, tint) { R.k = night; U.uK.value = night; U.uTint.value.setRGB(...tint); }
  function hide() { R.on = false; R.n = (R.n || 0) + 1; A.LIFE.room = null; for (const p of R.men || []) p.p.mesh.visible = false; R.men = []; for (const s of R.parts) s.m.parent && s.m.parent.remove(s.m); R.parts.length = 0; camera.clearViewOffset(); }
  // ---- the eye: rests at its place, turns with the finger, leans towards the thing one looks at
  const E = new THREE.Euler(), a = new V3(), b = new V3(), cv = new V3();
  function cam(dt, u) {
    if (!R.on) return false; R.t += dt; const H = R.set.head, lim = H.lim || [.62, .22], k = dt ? 1 - Math.exp(-dt * 6) : 1; R.ty = clamp(R.ty, -lim[0], lim[0]); R.tp = clamp(R.tp, -.10 - lim[1], -.10 + lim[1]);
    let yaw = R.ty, pitch = R.tp; const f = R.foc && R.set.things[R.foc]; R.fk += ((f ? 1 : 0) - R.fk) * (dt ? 1 - Math.exp(-dt * 4.2) : 1); a.copy(R.eye);
    if (f || R.fk > .002) { if (f) R.fl = f; const T = R.fl; b.copy(T.at); const d = b.distanceTo(R.eye), near = clamp(T.size * 1.35, .62, 2.2), g = clamp(1 - near / d, 0, .72) * R.fk; a.lerp(b, g); a.y = R.eye.y + (b.y + clamp(T.size * .35, .12, .5) - R.eye.y) * g; if (f) { yaw = Math.atan2(b.x - a.x, -(b.z - a.z)); pitch = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)); } }
    R.yaw += (yaw - R.yaw) * k; R.pitch += (pitch - R.pitch) * k; const s = still ? 0 : 1, po = camera.aspect < 1, sw = Math.sin(R.t * .27) * .018 * s;
    camera.position.set(a.x + Math.cos(R.yaw) * sw, a.y + Math.sin(R.t * .41) * .006 * s, a.z + Math.sin(R.yaw) * sw); E.set(R.pitch, -R.yaw, 0, 'YXZ'); camera.quaternion.setFromEuler(E); const fov = (po ? 66 : 54) - R.fk * (po ? 12 : 8); camera.fov = fov; camera.near = .05; camera.far = 60; camera.setViewOffset(innerWidth, innerHeight, Math.round(-u[0] * innerWidth), Math.round(-u[1] * innerHeight), innerWidth, innerHeight); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    for (const key in R.set.things) { const T = R.set.things[key]; if (!T.mesh) continue; const h = T.mesh.material.uniforms.uHot, w = R.foc === key ? .5 + .2 * Math.sin(R.t * 3.2) : R.hot === key ? 1 : 0; h.value += (w - h.value) * Math.min(1, (dt || 1) * 8); }
    for (const m of R.men) m.p.update(Math.max(dt, 1 / 120), m.w.at[0] / (m.w.h || 1), 0, m.w.at[1] / (m.w.h || 1), m.w.yaw || 0, 0); fxTick(dt); return true;
  }
  // where a thing is on the screen: [x, y, how far] or null when it is behind or outside
  function spot(k) { const T = R.set && R.set.things[k]; if (!T) return null; cv.copy(T.at); if (T.who) cv.y += .22; else cv.y = Math.min(T.box.max.y, T.at.y + .25) + .02; const d = cv.distanceTo(camera.position); cv.project(camera); if (cv.z > 1 || cv.x < -1.05 || cv.x > 1.05 || cv.y < -1.05 || cv.y > 1.05) return null; return [(cv.x + 1) / 2 * innerWidth, (1 - cv.y) / 2 * innerHeight, d]; }
  // how far to the left (-) or right (+) of the look a thing stands, in radians; at the end of the turn: 0 for things one cannot turn to
  function side(k) { const T = R.set && R.set.things[k]; if (!T) return 0; const a = Math.atan2(T.at.x - camera.position.x, -(T.at.z - camera.position.z)) - R.yaw, q = Math.atan2(Math.sin(a), Math.cos(a)), l = (R.set.head.lim || [.62])[0]; return q < 0 && R.ty <= -l + .01 || q > 0 && R.ty >= l - .01 ? 0 : q; }
  const ray = new THREE.Raycaster(), hitP = new V3();
  function pick(x, y, ok) { if (!R.on) return null; ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, camera); let best = null, bd = 1e9; for (const k in R.set.things) { const T = R.set.things[k]; if (T.gone || !ok(k)) continue; if (T.mesh) { if (!ray.ray.intersectBox(T.box, hitP)) continue; const h = ray.intersectObject(T.mesh, false)[0]; let d = h ? h.distance : T.size < .6 ? hitP.distanceTo(camera.position) + .5 : 1e9; if (d < bd) { bd = d; best = k; } } else if (ray.ray.intersectBox(T.box, hitP)) { const d = hitP.distanceTo(camera.position) + .1; if (d < bd) { bd = d; best = k; } } } return best; }
  // ---- small answers of the picture: steam, a drop, a note, a thing that comes to the hand, a lamp
  const dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ffffff88'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const noteT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '54px Georgia'; x.textAlign = 'center'; x.fillText('♪', 32, 52); return new THREE.CanvasTexture(c); })();
  const part = (t, at, v, s, life, col, grow = 1, op = .5) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.position.copy(at); m.scale.setScalar(s); R.scene.add(m); R.parts.push({ m, v, t: 0, life, s, grow, op }); };
  function fx(kind, k) {
    const T = R.set && R.set.things[k]; if (!T || !R.on) return; const top = new V3(T.at.x, T.box.max.y, T.at.z);
    if (kind === 'steam') for (let i = 0; i < 10; i++) setTimeout(() => R.on && part(dotT, top.clone().add(new V3((Math.random() - .5) * .05, .01, (Math.random() - .5) * .05)), new V3((Math.random() - .5) * .03, .13 + Math.random() * .06, 0), .06, 2.2, '#ffffff', 3.4, .20), i * 160);
    if (kind === 'drop') for (let i = 0; i < 9; i++) part(dotT, top.clone().add(new V3((Math.random() - .5) * .12, .18, (Math.random() - .5) * .1)), new V3(0, -.35 - Math.random() * .2, 0), .016, .6, '#bfe6ff', 1, .9);
    if (kind === 'note') for (let i = 0; i < 5; i++) setTimeout(() => R.on && part(noteT, top.clone().add(new V3((Math.random() - .5) * .14, .02, .03)), new V3((Math.random() - .5) * .07, .11, .03), .07, 2.4, '#b8cc52', 1.3, .95), i * 340);
    if (kind === 'take') { const m = R.set.things[k]; for (let i = 0; i < 6; i++) part(dotT, m.at.clone().add(new V3((Math.random() - .5) * .14, .05, .05)), camera.position.clone().sub(m.at).multiplyScalar(.5).add(new V3(0, -.12, 0)), .05, .8, '#ffe6b0', .4, .55); T.jump = .5; }
    if (kind === 'light') T.jump = .3; if (kind === 'lamp') light(R.k > .5 ? R.k : 1 - R.k, [1, 1, 1]); T.jump = T.jump || .35;
  }
  function fxTick(dt) { for (let i = R.parts.length - 1; i >= 0; i--) { const p = R.parts[i]; p.t += dt; const u = p.t / p.life; if (u >= 1) { p.m.parent && p.m.parent.remove(p.m); p.m.material.dispose(); R.parts.splice(i, 1); continue; } p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(p.s * (1 + (p.grow - 1) * u)); p.m.material.opacity = p.op * Math.sin(Math.PI * Math.min(1, u * 1.15 + .06)); }
    for (const k in R.set.things) { const T = R.set.things[k]; if (!T.jump || !T.mesh) continue; T.jump = Math.max(0, T.jump - dt); T.mesh.position.y = T.home.y + Math.sin(T.jump * Math.PI * 4) * .010 * T.jump * (T.size < .8 ? 2 : .6); } }
  return { R, load, show, hide, light, cam, spot, side, pick, fx, focus(k) { R.foc = k && R.set && R.set.things[k] ? k : null; if (!R.foc) { R.ty = clamp(R.yaw, -.62, .62); R.tp = -.10; } }, turn(dx, dy) { R.ty -= dx; R.tp += dy; }, get things() { return R.set ? R.set.things : {}; } };
}
