/* A walking person: Nərmin (q) or Orxan (o). The body and the clothes were made in Blender (piyada/blender), the movement is worked out here, frame by frame:
   the joints follow measured curves of human walking and running, and a foot that has come down stays exactly where it stands until it is lifted again.
   The city (9x.js) and the life story use the same file, so both show the same people. */
const D = Math.PI / 180, { sin, cos, min, max, abs, hypot, atan2, sqrt, PI } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), wrap = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; }, fr = p => p - Math.floor(p);
/* bones: 22 of the body, two halves of the coat's skirt, the hair */
const PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20, 0, 0, 5], NB = 25, PIV = [14, 18, 5];
/* one step cycle in per cent from heel strike to heel strike; degrees: hip forwards, knee bent, toes up */
const curve = l => { const n = l.length / 2, x = i => l[(i % n + n) % n * 2] + Math.floor(i / n) * 100, y = i => l[(i % n + n) % n * 2 + 1], T = new Float32Array(257), s = i => (y(i + 1) - y(i - 1)) / (x(i + 1) - x(i - 1));
  for (let k = 0, i = 0; k <= 256; k++) { const p = k / 256 * 100; while (x(i + 1) <= p) i++; const h = x(i + 1) - x(i), t = (p - x(i)) / h, a = y(i), b = y(i + 1); T[k] = (2 * t ** 3 - 3 * t * t + 1) * a + (t ** 3 - 2 * t * t + t) * h * s(i) + (3 * t * t - 2 * t ** 3) * b + (t ** 3 - t * t) * h * s(i + 1); } return p => { p = fr(p) * 256; const i = p | 0; return T[i] + (T[i + 1] - T[i]) * (p - i); }; };
const WALK = { hip: curve([0, 28, 10, 25, 20, 16, 30, 7, 40, -3, 50, -10, 55, -9, 62, -1, 70, 14, 80, 27, 88, 31, 95, 29]), knee: curve([0, 4, 6, 11, 13, 18, 20, 16, 30, 8, 40, 5, 50, 12, 60, 38, 66, 54, 72, 60, 78, 55, 86, 32, 93, 9, 97, 4]), ank: curve([0, -1, 6, -6, 13, -2, 30, 6, 42, 10, 48, 9, 56, -6, 62, -17, 67, -13, 75, -2, 82, 2, 92, 0]), duty: .62, mid: 9 };
const RUN = { hip: curve([0, 34, 10, 31, 20, 18, 30, 3, 38, -8, 45, -4, 55, 14, 65, 34, 75, 45, 83, 46, 92, 40]), knee: curve([0, 16, 8, 32, 15, 40, 22, 36, 32, 20, 38, 17, 46, 34, 55, 68, 65, 92, 72, 90, 82, 60, 90, 28, 96, 15]), ank: curve([0, 2, 8, 13, 18, 21, 26, 12, 35, -14, 40, -20, 47, -14, 58, -2, 70, 4, 85, 3]), duty: .36, mid: 16 };

/* small matrices, rows first */
const M = () => new Float64Array(9), mul = (o, a, b) => { for (let i = 0; i < 3; i++) { const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2]; o[i * 3] = x * b[0] + y * b[3] + z * b[6]; o[i * 3 + 1] = x * b[1] + y * b[4] + z * b[7]; o[i * 3 + 2] = x * b[2] + y * b[5] + z * b[8]; } return o; };
const rX = (o, a) => { const s = sin(a), c = cos(a); o[0] = 1; o[1] = o[2] = o[3] = o[6] = 0; o[4] = c; o[5] = -s; o[7] = s; o[8] = c; return o; }, rY = (o, a) => { const s = sin(a), c = cos(a); o[4] = 1; o[1] = o[3] = o[5] = o[7] = 0; o[0] = c; o[2] = s; o[6] = -s; o[8] = c; return o; }, rZ = (o, a) => { const s = sin(a), c = cos(a); o[8] = 1; o[2] = o[5] = o[6] = o[7] = 0; o[0] = c; o[1] = -s; o[3] = s; o[4] = c; return o; };
const _a = M(), _b = M(), _c = M(), _d = M(), _e = M(), eul = (o, x, y, z) => mul(o, mul(_a, rY(_b, y), rX(_c, x)), rZ(_d, z));   /* first z, then x, then y */
/* the turn that carries a bone lying along d0 with its hinge along (1,0,0) to one lying along d with its hinge along h */
const frame = (o, dx, dy, dz, hx, hy, hz) => { const l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let k = hx * dx + hy * dy + hz * dz; hx -= dx * k; hy -= dy * k; hz -= dz * k; k = hypot(hx, hy, hz) || 1; hx /= k; hy /= k; hz /= k; o[0] = hx; o[3] = hy; o[6] = hz; o[1] = dx; o[4] = dy; o[7] = dz; o[2] = hy * dz - hz * dy; o[5] = hz * dx - hx * dz; o[8] = hx * dy - hy * dx; return o; };
const tmul = (o, a, b) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j * 3] + a[i * 3 + 1] * b[j * 3 + 1] + a[i * 3 + 2] * b[j * 3 + 2]; return o; };   /* a times b turned back */

const MODELS = {};
/* env: { THREE, gU (the city's uniforms), base (address of the folder), size (of the pictures), unpack } */
export function load(k, env) {
  return MODELS[k] || (MODELS[k] = (async () => {
    const { THREE } = env, get = async e => { const r = await fetch(env.base + k + e); if (!r.ok) throw new Error('piyada ' + k + ' ' + r.status); return r; };
    const pic = async (e, srgb) => { const b = await (await get(e)).blob(), S = env.size; let im; try { im = await createImageBitmap(b, { resizeWidth: S, resizeHeight: S, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (x) { im = await createImageBitmap(b); } const t = new THREE.Texture(im); t.flipY = false; t.premultiplyAlpha = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = env.aniso || 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
    const [B, map, nor] = await Promise.all([get('.gz.txt').then(r => r.text()).then(env.unpack), pic('_c.webp', true), pic('_n.webp', false)]);
    const hl = new Int32Array(B, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, hl))), n = h.n; let o = 4 + hl; const g = new THREE.BufferGeometry(), q = new Int16Array(B, o, n * 4), pos = new Float32Array(n * 3); o += n * 8; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = q[i * 4 + c] * h.s;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B.slice(o, o + n * 4)), 4, true)); o += n * 4; g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B.slice(o, o + n * 4)), 2, true)); o += n * 4;
    g.setAttribute('aB', new THREE.BufferAttribute(new Uint8Array(B.slice(o, o + n * 4)), 4)); o += n * 4; g.setAttribute('aW', new THREE.BufferAttribute(new Uint8Array(B.slice(o, o + n * 4)), 4, true)); o += n * 4; g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.slice(o, o + h.i * 2)), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.35);
    return { k, g, map, nor, h };
  })().catch(e => { delete MODELS[k]; throw e; }));
}
const GLB = `attribute vec4 aB; attribute vec4 aW; uniform vec4 uB[75];
vec4 bR(int r){ int a=int(aB.x+.5)*3+r, b=int(aB.y+.5)*3+r, c=int(aB.z+.5)*3+r, d=int(aB.w+.5)*3+r; return uB[a]*aW.x+uB[b]*aW.y+uB[c]*aW.z+uB[d]*aW.w; }\n`;
let nMat = 0;
export class Adam {
  constructor(m, env) {
    const { THREE } = env, h = m.h; this.k = m.k; this.env = env; this.h = h; this.J = h.J.map(j => j.slice()); for (const i of PIV) this.J.push(h.J[i].slice());
    const J = this.J; this.B = new Float32Array(NB * 12); this.G = Array.from({ length: NB }, M); this.Q = new Float64Array(NB * 3);
    this.lt = hypot(J[15][0] - J[14][0], J[15][1] - J[14][1], J[15][2] - J[14][2]); this.ls = hypot(J[16][0] - J[15][0], J[16][1] - J[15][1], J[16][2] - J[15][2]); this.leg = this.lt + this.ls; this.hA = J[16][1]; this.hip = J[14][1] - J[16][1]; this.zb = J[17][2] - J[16][2]; this.zh = -.052 * h.h / 1.75; this.up = J[0][1] - J[14][1]; this.fwd = J[14][2] - J[0][2]; this.hx = J[14][0]; this.k_ = this.leg / .84;
    /* bind frames of the four leg bones */
    this.F0 = [14, 15, 18, 19].map(i => frame(M(), J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1], J[i + 1][2] - J[i][2], 1, 0, 0));
    /* how far one cycle of the curves carries this body */
    const z = (T, p) => { const a = T.hip(p) * D, b = a - T.knee(p) * D; return this.lt * sin(a) + this.ls * sin(b); }; this.sw = (z(WALK, .02) - z(WALK, .5)) / .48; this.sr = z(RUN, .01) - z(RUN, .355);
    const U = this.U = { uB: { value: this.B }, uNor: { value: m.nor }, uHide: { value: 0 } }, gU = env.gU, mat = this.mat = new THREE.MeshStandardMaterial({ map: m.map, side: THREE.DoubleSide, alphaTest: .42, roughness: 1, metalness: 0 });
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uNight: gU.uNight, uAz: gU.uAz });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uHide;\n' + GLB).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vec4 b0=bR(0), b1=bR(1), b2=bR(2); objectNormal=vec3(dot(b0.xyz,objectNormal),dot(b1.xyz,objectNormal),dot(b2.xyz,objectNormal));').replace('#include <begin_vertex>', 'vec4 p4=vec4(position,1.); vec3 transformed=vec3(dot(b0,p4),dot(b1,p4),dot(b2,p4));').replace('#include <project_vertex>', '#include <project_vertex>\n if(uHide>.5) gl_Position=vec4(2.,2.,2.,1.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNor; uniform float uNight; uniform float uAz;').replace('#include <roughnessmap_fragment>', 'vec3 nq=texture2D(uNor,vMapUv).xyz; float roughnessFactor=clamp(nq.z,.08,1.);')
        .replace('#include <normal_fragment_maps>', `{ vec2 nx=nq.xy*2.-1.; vec3 e0=dFdx(-vViewPosition), e1=dFdy(-vViewPosition); vec2 s0=dFdx(vMapUv), s1=dFdy(vMapUv); vec3 c1=cross(e1,normal), c0=cross(normal,e0), T=c1*s0.x+c0*s1.x, B=c1*s0.y+c0*s1.y; float dt=max(dot(T,T),dot(B,B)); if(dt>0.) normal=normalize((T*nx.x+B*nx.y)*inversesqrt(dt)*float(faceDirection)+normal*sqrt(max(.04,1.-dot(nx,nx)))); }`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=uNight*diffuseColor.rgb*mix(vec3(.15,.115,.075),vec3(.045,.060,.085),uAz);'); };
    mat.customProgramCacheKey = () => 'adam';
    const dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dep.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLB).replace('#include <begin_vertex>', 'vec4 p4=vec4(position,1.); vec3 transformed=vec3(dot(bR(0),p4),dot(bR(1),p4),dot(bR(2),p4));'); }; dep.customProgramCacheKey = () => 'adamD';
    /* each person has materials of its own, because the bones hang on them */ mat.name = 'adam' + nMat++;
    const o = this.mesh = new THREE.Mesh(m.g, mat); o.customDepthMaterial = dep; o.castShadow = true; o.receiveShadow = true; o.userData.dyn = 1; o.name = 'adam-' + m.k;
    this.f = [0, 1].map(i => ({ s: i ? -1 : 1, st: 'lock', X: 0, Z: 0, g: 0, yaw: 0, tilt: 0, x: 0, y: 0, z: 0, th: 0, ex: 0, ey: 0, ez: 0, eyaw: 0, ry: 0, gu: 0, t: 0, d: .3, x0: 0, y0: 0, z0: 0, yaw0: 0, fx: 0 }));
    this.sp = new Float64Array(8); this.onStep = null; this.look = { yaw: 0, pitch: 0, w: 0 }; this.reset(0, 0, 0, 0);
  }
  ground(x, z, y) { return this.env.ground ? this.env.ground(x, z, y) : y; }
  reset(x, y, z, yaw) {
    Object.assign(this, { x, y, z, yaw, ry: y, ph: 0, m: 0, r: 0, mv: false, py: this.hip, t: Math.random() * 9, lean: 0, acc: 0, v: 0, turn: 0, hy: 0, hp: 0, still: 0 }); this.sp.fill(0);
    for (const f of this.f) { const [X, Z] = this.stand(f); Object.assign(f, { st: 'lock', X, Z, yaw: yaw + f.s * .13, tilt: 0, th: 0, ry: 0, ex: 0, ey: 0, ez: 0, g: this.ground(X, Z, y) }); f.x = X; f.z = Z; f.y = f.g + this.hA; f.gu = f.g; }
    this.solve(0, 0); return this;
  }
  shift(dx, dz) { this.x += dx; this.z += dz; for (const f of this.f) { f.X += dx; f.Z += dz; f.x += dx; f.z += dz; f.x0 += dx; f.z0 += dz; } }
  /* where a foot stands when the person stands */
  stand(f) { const a = f.s * .098 * this.k_, b = f.s * .018, s = sin(this.yaw), c = cos(this.yaw); return [this.x + c * a + s * b, this.z - s * a + c * b]; }
  /* the ankle over a foot that touches the ground: toes up it turns on the heel, heel up on the ball */
  over(f, th) { const p = th >= 0 ? this.zb : this.zh, s = sin(th), c = cos(th); this.oz = p + this.hA * s - p * c; this.oy = this.hA * c + p * s; }
  /* x, z: where the body is; y: the ground there; yaw: where it faces; v: how fast it really moved */
  update(dt, x, y, z, yaw, v) {
    dt = min(dt, .1); if (dt <= 0) return; const k = this.k_; this.t += dt; const dv = (v - this.v) / dt; this.v = v; this.acc = damp(this.acc, clamp(dv, -9, 9), 7, dt); this.turn = damp(this.turn, wrap(yaw - this.yaw) / dt, 8, dt); this.x = x; this.z = z; this.yaw = yaw; this.y = y; this.ry = damp(this.ry, y, 11, dt); if (abs(this.ry - y) > .6) this.ry = y;
    const mv = v > .14; if (mv && !this.mv) { /* the foot that is further behind goes first */ const b = this.f.map(f => (f.x - x) * sin(yaw) + (f.z - z) * cos(yaw)), i = b[0] < b[1] ? 0 : 1; this.ph = fr(.625 - i * .5); } this.mv = mv; this.still = mv ? 0 : this.still + dt;
    this.m = damp(this.m, mv ? 1 : 0, mv ? 10 : 8, dt); this.r = damp(this.r, smooth(2.15 * k, 2.95 * k, v), 7, dt); const r = this.r, m = this.m;
    const aw = clamp(.50 + .45 * v / k, .52, 1.32), ar = clamp(.92 + .11 * v / k, 1, 1.5), dr = lerp(.32, .24, smooth(2.6, 5.2, v / k)), duty = lerp(WALK.duty, dr, r); this.duty = duty; const S = lerp(this.sw * aw, this.sr * ar / dr, r); if (mv) this.ph = fr(this.ph + v / S * dt); const ph = this.ph, w2 = 2 * PI;
    /* the hips: they swing over the standing leg, rise and sink twice in a cycle, turn with the step */
    const sway = lerp(.020 * sin(w2 * ph - .37), .008 * sin(w2 * ph), r) * m + (1 - m) * .016 * sin(this.t * .42) * smooth(1, 4, this.still), bob = (lerp(.017 * cos(2 * w2 * (ph - .31)) * aw - .012, -.036 * cos(2 * w2 * (ph - dr * .45)) - .034, r) * m - .004 * (1 - m)) * k;
    const sy = sin(yaw), cy = cos(yaw), hipY = this.hip + bob, F = this.f;
    for (let i = 0; i < 2; i++) {
      const f = F[i], p = fr(ph + i * .5), st = p < duty, u = st ? p / duty : (p - duty) / (1 - duty), pw = st ? u * WALK.duty : WALK.duty + u * (1 - WALK.duty), pr = st ? u * RUN.duty : RUN.duty + u * (1 - RUN.duty);
      const hip = lerp(WALK.mid + (WALK.hip(pw) - WALK.mid) * aw, RUN.mid + (RUN.hip(pr) - RUN.mid) * ar, r) * D, knee = lerp(WALK.knee(pw) * lerp(.55, 1, min(1, aw)), RUN.knee(pr) * lerp(.8, 1, min(1, (ar - 1) * 3)), r) * D, ank = lerp(WALK.ank(pw) * min(1, aw), RUN.ank(pr), r) * D; let th = -(hip - knee + ank) * m;
      const lat = f.s * lerp(.098, lerp(.066, .034, r), m) * k + sway * .3, zz = lerp(f.s * .018, this.lt * sin(hip) + this.ls * sin(hip - knee), m), yy = lerp(this.hA, hipY + this.hA - this.lt * cos(hip) - this.ls * cos(hip - knee), m), X = x + cy * lat + sy * zz, Z = z - sy * lat + cy * zz;
      if (mv) {
        if (f.st === 'step') { f.st = 'gait'; f.ex = f.x - X; f.ez = f.z - Z; f.ey = f.y - (f.gu + yy); f.eyaw = wrap(f.yaw - yaw); f.u0 = st ? 0 : u; }
        if (f.st === 'lock' && (!st || hypot(f.X - x, f.Z - z) > .86 * this.leg)) { f.st = 'gait'; f.ex = f.x - X; f.ez = f.z - Z; f.ey = f.y - (f.gu + yy); f.eyaw = wrap(f.yaw - yaw); f.u0 = st ? 0 : u; }
        else if (f.st === 'gait' && st && f.was === false) this.land(f, true);
        f.was = st;
      } else if (f.st === 'gait') this.step(f, .26);
      if (f.st === 'lock') {
        const flat = lerp(smooth(.05, .12, pw) * (1 - smooth(.33, .43, pw)), smooth(.02, .09, pr) * (1 - smooth(.17, .24, pr)), r); th *= mv ? 1 - flat : 0; if (!mv) th = damp(f.th, 0, 14, dt); f.th = th + f.tilt * (th > .02 ? .3 : 1); this.over(f, f.th); f.ry = damp(f.ry, 0, 22, dt); f.x = f.X + sin(f.yaw) * this.oz; f.z = f.Z + cos(f.yaw) * this.oz; f.y = f.g + this.oy + f.ry;
      } else if (f.st === 'gait') {
        const w = 1 - smooth(f.u0 || 0, min(1, (f.u0 || 0) + .72), st ? 0 : u); f.x = X + f.ex * w; f.z = Z + f.ez * w; f.yaw = yaw + f.eyaw * w + f.s * .06; f.th = damp(f.th, th, 40, dt); f.gu = damp(f.gu, this.ground(f.x, f.z, y), 16, dt); this.over(f, f.th); f.y = max(f.gu + yy + f.ey * w, f.gu + this.oy + .004);
      } else { /* one step on the spot */
        f.t += dt / f.d; const t = min(1, f.t), e = smooth(0, 1, t), [tx, tz] = this.stand(f); const Y = yaw + f.s * .13; f.yaw = f.yaw0 + wrap(Y - f.yaw0) * e; f.gu = damp(f.gu, this.ground(f.x, f.z, y), 16, dt); f.th = lerp(f.th0, 0, e) + sin(PI * t) * .10; f.x = f.x0 + (tx + sin(Y) * 0 - f.x0) * e; f.z = f.z0 + (tz - f.z0) * e; f.y = lerp(f.y0, f.gu + this.hA, e) + sin(PI * t) * .045 * k; if (t >= 1) this.land(f, false);
      }
    }
    if (!mv && F[0].st === 'lock' && F[1].st === 'lock') { let b = null, bd = 0; for (const f of F) { const [X, Z] = this.stand(f), e = hypot(f.X - X, f.Z - Z) + abs(wrap(f.yaw - yaw - f.s * .13)) * .22; if (e > bd) { bd = e; b = f; } } if (bd > (this.still < 1 ? .055 : .13)) this.step(b, clamp(.40 - bd * .3, .24, .36)); }
    this.pose(dt, hipY, sway * k);
  }
  step(f, d) { f.st = 'step'; f.t = 0; f.d = d; f.x0 = f.x; f.y0 = f.y; f.z0 = f.z; f.yaw0 = f.yaw; f.th0 = f.th; }
  land(f, ev) { this.over(f, f.th); f.X = f.x - sin(f.yaw) * this.oz; f.Z = f.z - cos(f.yaw) * this.oz; f.g = this.ground(f.X, f.Z, this.y); f.ry = clamp(f.y - f.g - this.oy, -.12, .12); f.st = 'lock'; const a = this.ground(f.X + sin(f.yaw) * this.zb, f.Z + cos(f.yaw) * this.zb, this.y), b = this.ground(f.X + sin(f.yaw) * this.zh * 1.4, f.Z + cos(f.yaw) * this.zh * 1.4, this.y); f.tilt = abs(a - b) < .075 ? -atan2(a - b, this.zb - this.zh * 1.4) : 0; if (ev && this.onStep) this.onStep(f, this.r); }
  pose(dt, hipY, sway) {
    const { ph, m, r, yaw, G, Q, J, t } = this, w2 = 2 * PI, sy = sin(yaw), cy = cos(yaw), k = this.k_, c1 = cos(w2 * ph), id = 1 - m, calm = smooth(1, 5, this.still);
    const pyaw = -lerp(4.5, 8, r) * D * c1 * m, roll = (lerp(3.2, 3.0, r) * sin(w2 * ph + .6) * m + id * calm * 1.6 * sin(t * .42)) * D, lean = clamp(this.turn * this.v * .035, -.16, .16); this.lean = damp(this.lean, lean, 7, dt); const pit = (lerp(2.2, 7.5, r) * m + 1.0 * id) * D + clamp(this.acc * .016, -.10, .10);
    /* the hips no higher than both legs reach */
    let top = this.ry + this.hA + hipY; for (const f of this.f) { if (f.st === 'gait' && r > .4) continue; const hx = this.x + cy * f.s * this.hx, hz = this.z - sy * f.s * this.hx, d = hypot(f.x - hx, f.z - hz), R = this.leg * .997; top = min(top, f.y + sqrt(max(.04, R * R - d * d))); }
    this.py = damp(this.py, top - this.ry, 24, dt); if (this.py > top - this.ry) this.py = lerp(this.py, top - this.ry, .5); const pY = this.ry + this.py + this.up;
    const g = G[0]; mul(_e, rY(M_1, yaw + pyaw), mul(M_2, rX(_b, pit), rZ(_c, roll + this.lean))); g.set(_e); Q[0] = cy * sway - sy * this.fwd; Q[1] = pY - this.y; Q[2] = -sy * sway - cy * this.fwd;
    const kid = (i, x, y, z) => { mul(G[i], G[PAR[i]], eul(M_3, x, y, z)); this.put(i); }, br = sin(t * 1.55) * lerp(1, .5, m);
    const sh = lerp(6, 11, r) * D * c1 * m, tw = (sh - pyaw) / 3, bend = lerp(-.4, 1.2, r * m) * D, L = this.look; for (let i = 1; i < 4; i++) kid(i, bend + (i === 2 ? -br * .5 * D : 0) - pit * (r > .5 ? .12 : .25), tw, -(roll + this.lean * .55) / 3);
    /* the head stays level and looks where the person looks */
    { const wy = clamp(wrap(L.yaw - yaw), -1.15, 1.15) * L.w; this.hy = damp(this.hy, wy, 5, dt); this.hp = damp(this.hp, clamp(L.pitch, -.45, .4) * L.w, 5, dt); const hY = yaw + this.hy + clamp(this.turn * .10, -.35, .35) * m, nod = lerp(1.2, 1.8, r) * m * D * sin(2 * w2 * ph); mul(M_3, rY(_a, hY), rX(_b, -this.hp + lerp(.02, .06, r) + nod)); mul(M_4, M_3, rZ(_a, this.lean * .3)); half(G[4], G[3], M_4, .45); this.put(4); G[5].set(M_4); this.put(5); }
    /* arms against the legs, elbows bent more the faster it goes */
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a = 6 + i * 4, q = -cos(w2 * (ph + i * .5) - .22), A = lerp(lerp(8, 19, clamp(this.v / 1.6, 0, 1)), 33, r) * m, fl = (lerp(2, -9, r) * m + A * q + id * (1.5 * s * sin(t * .5))) * D, el = (lerp(12 + 9 * max(0, q) * m, 86 + 13 * q, r * m) + id * 3) * D;
      kid(a, 0, -s * lerp(.4, 3, r) * q * m * D, s * (br * .6 + lerp(0, 1.5, r)) * D); kid(a + 1, -fl, s * lerp(2, 14, r * m) * D * -1, s * (lerp(2.6, 6, r * m) + (this.k === 'q' ? 2.4 : 0)) * D); kid(a + 2, -el, -s * lerp(9, 30, max(r * m, m * .35)) * D, 0); kid(a + 3, -lerp(2, 6, r) * D, -s * lerp(34, 14, r * m) * D, s * 2 * D); }
    /* legs: from the hip to where the foot is */
    for (let i = 0; i < 2; i++) { const f = this.f[i], a = 14 + i * 4; this.at(a); const tx = f.x - this.x, ty = f.y - this.y, tz = f.z - this.z; let dx = tx - Q[a * 3], dy = ty - Q[a * 3 + 1], dz = tz - Q[a * 3 + 2], d = hypot(dx, dy, dz), R = this.leg * .9995; const dd = clamp(d, abs(this.lt - this.ls) + .02, R); dx /= d; dy /= d; dz /= d;
      const ka = yaw + wrap(f.yaw - yaw) * .45 + f.s * .05, hx = cos(ka), hz = -sin(ka); /* the hinge of the knee */ let ex = dy * hz, ey = dz * hx - dx * hz, ez = -dy * hx; /* across the leg, forwards */ const el = hypot(ex, ey, ez) || 1; ex /= el; ey /= el; ez /= el; if (ex * sy + ez * cy < 0) { ex = -ex; ey = -ey; ez = -ez; }
      const c = clamp((this.lt * this.lt + dd * dd - this.ls * this.ls) / (2 * this.lt * dd), -1, 1), s = sqrt(1 - c * c), kx = (dx * c + ex * s) * this.lt, ky = (dy * c + ey * s) * this.lt, kz = (dz * c + ez * s) * this.lt, ax = dx * dd - kx, ay = dy * dd - ky, az = dz * dd - kz;
      tmul(G[a], frame(M_1, kx, ky, kz, hx, 0, hz), this.F0[i * 2]); tmul(G[a + 1], frame(M_1, ax, ay, az, hx, 0, hz), this.F0[i * 2 + 1]); this.put(a + 1); const fy = f.yaw - f.s * .06; mul(G[a + 2], rY(_a, fy), rX(_b, f.th)); this.put(a + 2); mul(G[a + 3], rY(_a, fy), rX(_b, f.st === 'lock' ? max(min(f.th, f.tilt), f.th - .75) : f.th * .72)); this.put(a + 3); f.fx = atan2(-(kx * sy + kz * cy), -ky); }
    /* coat and hair: they follow late and swing out */
    const sp = this.sp, spring = (i, to, kk, cc) => { const n = 2, h = dt / n; for (let q = 0; q < n; q++) { sp[i + 1] += ((to - sp[i]) * kk - sp[i + 1] * cc) * h; sp[i] += sp[i + 1] * h; } return sp[i]; };
    for (let i = 0; i < 2; i++) { const a = this.f[i].fx, b = this.f[1 - i].fx, e = 22 + i; this.at(e); eul(M_1, 0, yaw + pyaw * .5, 0); mul(G[e], M_1, rX(_a, clamp(a * (a < 0 ? 1.03 : .96) + b * .02 + clamp(spring(i * 2, a, 260, 22) - a, -.12, .12) * .35, -1.1, .9))); this.fill(e); }
    { this.at(24); const w = clamp(spring(4, this.acc * .02 + this.v * .035 * r + sin(2 * w2 * ph + 1) * .03 * r * m, 120, 13), -.4, .5), s = clamp(spring(6, this.lean * .8 + clamp(this.turn * .02, -.2, .2), 90, 11), -.4, .4); half(M_1, G[5], G[3], .55); mul(G[24], M_1, eul(M_2, w, 0, -s)); this.fill(24); }
    for (let i = 0; i < 22; i++) this.fill(i); const p = this.mesh.position; p.set(this.x, this.y, this.z); this.mesh.updateMatrix(); this.mesh.updateMatrixWorld(true);
  }
  solve() { this.pose(1 / 60, this.hip, 0); }
  /* where a bone begins: carried by its parent */
  at(i) { const a = PAR[i], g = this.G[a], J = this.J, Q = this.Q, x = J[i][0] - J[a][0], y = J[i][1] - J[a][1], z = J[i][2] - J[a][2]; Q[i * 3] = Q[a * 3] + g[0] * x + g[1] * y + g[2] * z; Q[i * 3 + 1] = Q[a * 3 + 1] + g[3] * x + g[4] * y + g[5] * z; Q[i * 3 + 2] = Q[a * 3 + 2] + g[6] * x + g[7] * y + g[8] * z; }
  put(i) { this.at(i); }
  fill(i) { const g = this.G[i], j = this.J[i], o = i * 12, B = this.B, Q = this.Q; for (let r = 0; r < 3; r++) { const a = g[r * 3], b = g[r * 3 + 1], c = g[r * 3 + 2]; B[o + r * 4] = a; B[o + r * 4 + 1] = b; B[o + r * 4 + 2] = c; B[o + r * 4 + 3] = Q[i * 3 + r] - a * j[0] - b * j[1] - c * j[2]; } }
  /* a place on the body in the world: 5 head, 9 left hand, 13 right hand */
  bone(i, v) { return v.set(this.x + this.Q[i * 3], this.y + this.Q[i * 3 + 1], this.z + this.Q[i * 3 + 2]); }
  hide(v) { this.U.uHide.value = v ? 1 : 0; }
}
const M_1 = M(), M_2 = M(), M_3 = M(), M_4 = M();
/* between two turns: mixed and squared up again */
function half(o, a, b, t) { for (let i = 0; i < 9; i++) o[i] = a[i] + (b[i] - a[i]) * t; let l = hypot(o[1], o[4], o[7]); o[1] /= l; o[4] /= l; o[7] /= l; let d = o[0] * o[1] + o[3] * o[4] + o[6] * o[7]; o[0] -= o[1] * d; o[3] -= o[4] * d; o[6] -= o[7] * d; l = hypot(o[0], o[3], o[6]); o[0] /= l; o[3] /= l; o[6] /= l; o[2] = o[3] * o[7] - o[6] * o[4]; o[5] = o[6] * o[1] - o[0] * o[7]; o[8] = o[0] * o[4] - o[3] * o[1]; return o; }
