/* ---------- shared by the page and the tile worker: data formats and the height field ---------- */
const MAP = { meta: null, H: null, hw: 0, hh: 0, x0: 0, z0: 0 };
function initMap(meta, terrain) {
  MAP.meta = meta; MAP.H = new Int16Array(terrain); MAP.hu = meta.hu || .1; MAP.hw = meta.nx * 16 + 1; MAP.hh = meta.nz * 16 + 1; MAP.x0 = meta.tx0 * meta.tile; MAP.z0 = meta.tz0 * meta.tile;
}
/* height of the ground mesh: exactly the two triangles of each 16 m cell, so roads, cars and buildings all agree */
function groundH(x, z) {
  const G = MAP.meta.grid, W = MAP.hw, H = MAP.H;
  let fx = (x - MAP.x0) / G, fz = (z - MAP.z0) / G;
  fx = fx < 0 ? 0 : fx > W - 1.001 ? W - 1.001 : fx; fz = fz < 0 ? 0 : fz > MAP.hh - 1.001 ? MAP.hh - 1.001 : fz;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * W + i;
  return (u + v <= 1 ? H[k] + (H[k + 1] - H[k]) * u + (H[k + W] - H[k]) * v
    : H[k + W + 1] + (H[k + W] - H[k + W + 1]) * (1 - u) + (H[k + 1] - H[k + W + 1]) * (1 - v)) * MAP.hu;
}
/* road classes: 0 motorway 1 trunk 2 primary 3 secondary 4 tertiary 5 residential 6 living 7 unclassified 8 service | 9 pedestrian 10 footway 11 path 12 cycleway 13 steps */
function readRoads(buf, wide) {   /* wide: the country map keeps centimetres, inner points as steps from the one before */
  const d = new DataView(buf); let o = 8; const nn = d.getUint32(0, true), ne = d.getUint32(4, true);
  const nodes = new Float32Array(nn * 2); if (wide) for (let i = 0; i < nn * 2; i++, o += 4) nodes[i] = d.getInt32(o, true) * .01; else for (let i = 0; i < nn * 2; i++, o += 2) nodes[i] = d.getInt16(o, true) * .25;
  const edges = new Array(ne);
  for (let e = 0; e < ne; e++) {
    const a = d.getUint32(o, true), b = d.getUint32(o + 4, true), cls = d.getUint8(o + 8), fl = d.getUint8(o + 9), w = d.getUint8(o + 10) * .25, pv = d.getUint8(o + 11) * .25, name = d.getUint16(o + 12, true), ni = d.getUint16(o + 14, true); o += 16;
    const n = ni + 2, p = new Float32Array(n * 2); p[0] = nodes[a * 2]; p[1] = nodes[a * 2 + 1]; p[n * 2 - 2] = nodes[b * 2]; p[n * 2 - 1] = nodes[b * 2 + 1];
    if (wide) for (let i = 1, x = Math.round(p[0] * 100), z = Math.round(p[1] * 100); i <= ni; i++, o += 4) { x += d.getInt16(o, true); z += d.getInt16(o + 2, true); p[i * 2] = x * .01; p[i * 2 + 1] = z * .01; } else for (let i = 1; i <= ni; i++, o += 4) { p[i * 2] = d.getInt16(o, true) * .25; p[i * 2 + 1] = d.getInt16(o + 2, true) * .25; }
    let off = null; if (fl & 8) { off = new Float32Array(n); if (wide) { for (let i = 0; i < n; i++) off[i] = d.getUint16(o + i * 2, true) * .01; o += n * 2; } else { for (let i = 0; i < n; i++) off[i] = d.getUint8(o + i) * .1; o += n; } }
    const s = new Float32Array(n); for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
    edges[e] = { a, b, cls, ow: fl & 1, w, pv, name: name === 65535 ? -1 : name, p, s, len: s[n - 1], off, id: e };
  }
  return { nodes, edges };
}
/* parked cars: which kerb of a street may hold them (also used by the lane offset of moving cars) */
/* narrow two-way streets: cars stand half on the pavement */
const parkHalf = e => !e.off && !e.ow && e.cls >= 4 && e.cls <= 7 && e.w >= 6.8 && e.w < 9 && e.pv >= 1.4;
const parkSides = e => parkHalf(e) ? (e.pv >= 2 ? 2 : 1) : (e.off || e.cls < 2 || e.cls > 7 || !(e.pv > 0)) ? 0 : e.cls === 2 ? (e.ow ? (e.w >= 9 ? 1 : 0) : (e.w >= 13 ? 2 : 0)) : e.ow ? (e.w >= 5.2 ? 1 : 0) : (e.w >= 9 ? 2 : 0);
/* lateral offset of the driving line, positive to the right of travel */
const laneOf = e => { if (e.w > 12.6 && !(e.pv > 0)) return e.w >= 16 ? 6 : 4.65; if (e.ow) return parkSides(e) ? -.7 : (e.w > 9 ? e.w * .17 : 0); const q = e.w * .25; return parkHalf(e) ? 1.12 : parkSides(e) ? Math.min(q, e.w / 2 - 3.15) : Math.max(.9, q); };
/* wide streets carry two lanes each way; ln 0 is the kerb side, 1 the middle */
const laneAt = (e, ln) => { if (e.w > 12.6 && !(e.pv > 0)) return e.w >= 16 ? (ln ? 2.35 : 6) : ln ? 1.75 : 4.65; if (parkHalf(e)) return 1.12; const p = parkSides(e) ? 2.1 : .3; if (e.ow) { const u = e.w - p; return u >= 6 ? (ln ? -1 : 1) * u * .25 - (p > 1 ? 1.05 : 0) : laneOf(e); } const h = e.w / 2 - p; return h >= 5.6 ? h * (ln ? .26 : .74) : laneOf(e); };
/* integer hash used by facades: the same answer in the worker and in the wall shader */
/* bays are numbered from the middle of a wall (even walls around 64, odd ones around 192), so balconies stand in symmetrical columns */
const bayOff = n => !Number.isInteger(n) || n > 126 ? 0 : n % 2 ? 192 - (n - 1) / 2 : 64 - n / 2;
const altBay = (seed, j, f, fam) => { const k = j > 127 ? Math.abs(j - 192) : j > 63 ? j - 64 : 63 - j, m = fam === 1 || fam === 5 ? 2 + seed % 3 : seed % 5; return m === 0 ? f === 0 : m === 1 ? k === 0 : m === 2 ? k % 3 === 0 : m === 3 ? k % 2 === 1 : k % 3 === 1; };
/* families: 0 sandstone centre, 1 Soviet block, 2 glass tower, 3 low house, 4 Old City, 5 new residential, 6 sheds and halls */
const FAM = [
  { bay: 3.1, fh: 3.6, up: [[0, 1], [2, 3], [30, 32], [31, 33]], top: [2, 42, 31, 30, 0], gr: 4, gr2: 34, shop: 1 },
  { bay: 3.0, fh: 3.0, up: [[5, 6], [7, 8], [35, 36]], gr: 9, shop: 1 },
  { bay: 3.0, fh: 3.5, up: [[10, 10], [37, 37], [38, 38], [11, 11]], gr: 12, shop: 1 },
  { bay: 3.4, fh: 3.2, up: [[13, 13], [41, 41]], gr: 14, shop: 0 },
  { bay: 3.0, fh: 3.1, up: [[15, 16]], gr: 16, shop: 1 },
  { bay: 3.2, fh: 3.2, up: [[17, 18], [39, 40]], gr: 9, shop: 1 },
  { bay: 5.0, fh: 4.0, up: [[19, 19]], gr: 19, shop: 0 }];
/* window rectangle of each wall layer as fractions of a bay: x0, x1, y0, y1, detail kind */
const WIN = { 0: [.27, .73, .15, .84, 'arch'], 1: [.26, .74, .03, .80, 'balc'], 2: [.29, .71, .18, .80, 'rect'], 3: [.26, .74, .03, .80, 'balc'],
  5: [.22, .78, .28, .80, 'rect'], 6: [.06, .94, .04, .86, 'sbalc'], 7: [.20, .80, .30, .80, 'rect'], 8: [.06, .94, .05, .92, 'sbox'],
  13: [.30, .70, .28, .76, 'rect'], 15: [.34, .66, .30, .74, 'shebeke'], 17: [.18, .82, .16, .84, 'rect'], 18: [.14, .86, .03, .84, 'mbalc'],
  30: [.23, .77, .17, .84, 'none'], 31: [.28, .72, .16, .80, 'none'], 32: [.27, .73, .03, .86, 'balc'], 33: [.29, .71, .03, .79, 'balc'], 35: [.20, .80, .29, .77, 'none'], 36: [.06, .94, .05, .92, 'sbox'],
  39: [.16, .84, .10, .88, 'none'], 40: [.10, .90, .03, .88, 'mbalc'], 41: [.33, .67, .26, .74, 'none'] };
const TINTS = [
  ['#eee3cd', '#e0cba2', '#d5cfc3', '#f0eadf', '#c8b48e', '#e4d2be', '#c2bcae', '#ead8b0'],
  ['#d8d4c9', '#cbbfaa', '#e4dccd', '#bcbdba', '#d6bfa6', '#b9b0a2', '#d9cfb4', '#b9c3c4'],
  ['#aeb9be', '#c6ccce', '#8f9ca6', '#c9b79c', '#a3b5ac', '#9fa8ae', '#d2d4d2', '#7f8d99'],
  ['#f0e2ca', '#e4c8a2', '#d9b894', '#f2ead8', '#ccbba0', '#e9d5ae', '#d5c4ae', '#e0b898'],
  ['#ead09e', '#dbbd8a', '#ceb184', '#e2c8a0', '#d6bb90', '#e6cfa6', '#c9ab7e', '#dfc292'],
  ['#f0e7d6', '#e5d3b6', '#dadad6', '#f1dfbe', '#cad2d6', '#e9d9c4', '#d4c2a8', '#f4ecdf'],
  ['#d0c6b8', '#bab5aa', '#c6ac8c', '#a8aeb0', '#d8cdb8', '#b4a48e', '#c2bdb0', '#9f9a92'],
  ['#c9d0ba', '#e2c3b2', '#c4cdd2', '#dcc08c', '#efe6d6', '#d8b49a', '#cfc6d0', '#e9dcc0']];   /* painted plaster */
/* ---------- tile worker: turns map records into ground textures, meshes, props and collision edges ---------- */
const W_ = { roads: null, edges: null, byTile: null, bin: {}, replaced: new Set(), deg: null };
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const tkey = (tx, tz) => tz * 1000 + tx;

function init(m) {
  initMap(m.meta, m.terrain); W_.bin = { b: new DataView(m.buildings), a: new DataView(m.areas), p: new DataView(m.points) }; W_.replaced = new Set(m.replaced || []); W_.open = new Set(m.open || []); if (m.cover) { AZ_.cov = new Uint8Array(m.cover); AZ_.w = m.meta.nx * 8; AZ_.h = m.meta.nz * 8; }
  const R = readRoads(m.roads, m.meta.az); W_.edges = R.edges; W_.nodes = R.nodes; const M = m.meta;
  /* the same road must get the same trees, lamps and parked cars in every region that holds it: seeds come from its place in the world */
  AZ_.ox = M.o ? M.o[0] * M.tile : 0; AZ_.oz = M.o ? M.o[1] * M.tile : 0; if (M.az) for (const e of R.edges) e.id = azH(Math.round((e.p[0] + AZ_.ox) * 8), Math.round((e.p[1] + AZ_.oz) * 8)) * 1e9 ^ Math.round(e.len * 8);
  W_.byTile = new Map(); W_.deg = new Uint8Array(R.nodes.length / 2); W_.nodeW = new Float32Array(R.nodes.length / 2);
  for (const e of R.edges) {
    if (e.cls <= 7) { W_.deg[e.a]++; W_.deg[e.b]++; W_.nodeW[e.a] = Math.max(W_.nodeW[e.a], e.w); W_.nodeW[e.b] = Math.max(W_.nodeW[e.b], e.w); }
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < e.p.length; i += 2) { x0 = Math.min(x0, e.p[i]); x1 = Math.max(x1, e.p[i]); z0 = Math.min(z0, e.p[i + 1]); z1 = Math.max(z1, e.p[i + 1]); }
    const pad = e.w / 2 + e.pv + 9;
    for (let tz = Math.floor((z0 - pad) / M.tile) - M.tz0; tz <= Math.floor((z1 + pad) / M.tile) - M.tz0; tz++) for (let tx = Math.floor((x0 - pad) / M.tile) - M.tx0; tx <= Math.floor((x1 + pad) / M.tile) - M.tx0; tx++) { const k = tkey(tx, tz); let l = W_.byTile.get(k); if (!l) W_.byTile.set(k, l = []); l.push(e); }
  }
}

const NOIX = [0, 0, 0, 0, 0, 0];
/* ----- record readers ----- */
/* the map gives one default height to every block without a known floor count; those get a believable spread instead */
const DEFH = { 0: [10.7, 14, 7.4], 1: [17.3, 30.5, 14], 2: [53.6], 5: [40.4, 47, 33.8] };
function heightOf(b) {
  const l = DEFH[b.fam]; if (!l || !l.some(h => Math.abs(h - b.h) < .06)) return b.h;
  const q = ((Math.imul(b.hid | 0, 0x9E3779B1) >>> 8) & 1023) / 1024, fh = FAM[b.fam].fh;
  return b.fam === 2 ? 30 + q * q * 62 : b.fam === 5 ? b.h + (Math.floor(q * 9) - 4) * fh : b.fam === 1 ? b.h + (q < .25 ? -fh : q > .8 ? fh : 0) : b.h + (q < .3 ? -fh * (b.h > 8 ? 1 : 0) : q > .62 ? fh : 0);
}
function* buildings(tx, tz) {
  const M = MAP.meta, ix = M.index[tz * M.nx + tx] || NOIX, d = W_.bin.b, ox = (M.tx0 + tx) * M.tile, oz = (M.tz0 + tz) * M.tile; let o = ix[0]; const end = o + ix[1];
  while (o < end) {
    const b = { hid: d.getUint32(o, true), fam: d.getUint8(o + 4), seed: d.getUint8(o + 5), h: d.getUint16(o + 6, true) * .1, shop: d.getUint8(o + 8) & 1, rings: [] }; const nr = d.getUint8(o + 9); o += 10; b.h = heightOf(b); let nv = 0;
    for (let r = 0; r < nr; r++) { const n = d.getUint16(o, true); o += 2; const p = new Float32Array(n * 2); for (let i = 0; i < n; i++, o += 4) { p[i * 2] = ox + d.getInt16(o, true) * .1; p[i * 2 + 1] = oz + d.getInt16(o + 2, true) * .1; } b.rings.push(p); nv += n; }
    const nt = d.getUint16(o, true); o += 2; const t = new Uint16Array(nt * 3); const big = nv > 256; for (let i = 0; i < nt * 3; i++) { t[i] = big ? d.getUint16(o, true) : d.getUint8(o); o += big ? 2 : 1; } b.tris = t; yield b;
  }
}
function* areas(tx, tz) {
  const M = MAP.meta, ix = M.index[tz * M.nx + tx] || NOIX, d = W_.bin.a, ox = (M.tx0 + tx) * M.tile, oz = (M.tz0 + tz) * M.tile; let o = ix[2]; const end = o + ix[3];
  while (o < end) {
    const type = d.getUint8(o), nr = d.getUint8(o + 1); o += 2; const rings = [];
    for (let r = 0; r < nr; r++) { const n = d.getUint16(o, true); o += 2; const p = new Float32Array(n * 2); for (let i = 0; i < n; i++, o += 4) { p[i * 2] = ox + d.getInt16(o, true) * .1; p[i * 2 + 1] = oz + d.getInt16(o + 2, true) * .1; } rings.push(p); }
    yield { type, rings };
  }
}
function* points(tx, tz) {
  const M = MAP.meta, ix = M.index[tz * M.nx + tx] || NOIX, d = W_.bin.p, ox = (M.tx0 + tx) * M.tile, oz = (M.tz0 + tz) * M.tile; let o = ix[4]; const end = o + ix[5];
  for (; o < end; o += 7) yield [d.getUint8(o), ox + d.getInt16(o + 1, true) * .1, oz + d.getInt16(o + 3, true) * .1, d.getUint8(o + 5) / 256 * Math.PI * 2, d.getUint8(o + 6)];
}

/* ----- growable geometry ----- */
class Geo {
  constructor(walls) { this.walls = walls; this.cap = 4096; this.n = 0; this.ni = 0; this.P = new Float32Array(this.cap * 3); this.N = new Int8Array(this.cap * 4); this.C = new Uint8Array(this.cap * 4); this.U = walls ? new Float32Array(this.cap * 2) : null; this.I = new Uint32Array(this.cap * 2); }
  room(v, i) { if (this.n + v > this.cap) { while (this.n + v > this.cap) this.cap *= 2; const g = (a, k) => { const b = new a.constructor(this.cap * k); b.set(a.subarray(0, this.n * k)); return b; }; this.P = g(this.P, 3); this.N = g(this.N, 4); this.C = g(this.C, 4); if (this.U) this.U = g(this.U, 2); } if (this.ni + i > this.I.length) { let c = this.I.length; while (this.ni + i > c) c *= 2; const b = new Uint32Array(c); b.set(this.I.subarray(0, this.ni)); this.I = b; } }
  v(x, y, z, nx, ny, nz, c0, c1, c2, c3, u, w) { const k = this.n++; this.P[k * 3] = x; this.P[k * 3 + 1] = y; this.P[k * 3 + 2] = z; this.N[k * 4] = nx * 127; this.N[k * 4 + 1] = ny * 127; this.N[k * 4 + 2] = nz * 127; this.C[k * 4] = c0; this.C[k * 4 + 1] = c1; this.C[k * 4 + 2] = c2; this.C[k * 4 + 3] = c3; if (this.U) { this.U[k * 2] = u; this.U[k * 2 + 1] = w; } return k; }
  tri(a, b, c) { const I = this.I; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  /* flat quad a,b,c,d counter clockwise seen from the front; colour or wall data */
  quad(a, b, c, d, col, uv) {
    this.room(4, 6); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = this.n, q = [a, b, c, d]; for (let i = 0; i < 4; i++) this.v(q[i][0], q[i][1], q[i][2], nx, ny, nz, col[0], col[1], col[2], col[3] ?? 255, uv ? uv[i * 2] : 0, uv ? uv[i * 2 + 1] : 0);
    this.tri(k, k + 1, k + 2); this.tri(k, k + 2, k + 3);
  }
  box(cx, cy, cz, ax, az, hl, hh, hw, col, uv) { // oriented box, (ax,az) unit long axis
    const px = -az, pz = ax, P = (s, t, u) => [cx + ax * hl * s + px * hw * u, cy + hh * t, cz + az * hl * s + pz * hw * u];
    const face = (a, b, c, d, w, h) => this.quad(a, b, c, d, col, uv ? [0, 0, w, 0, w, h, 0, h] : null);
    face(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), hl / 1.5, hh / 1.5); face(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), hl / 1.5, hh / 1.5);
    face(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), hw / 1.5, hh / 1.5); face(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), hw / 1.5, hh / 1.5);
    face(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), hl / 1.5, hw / 1.5);
  }
  out() { if (!this.ni) return null; const o = { P: this.P.slice(0, this.n * 3), N: this.N.slice(0, this.n * 4), C: this.C.slice(0, this.n * 4), I: this.I.slice(0, this.ni) }; if (this.U) o.U = this.U.slice(0, this.n * 2); let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9; for (let i = 0; i < o.P.length; i += 3) { const x = o.P[i], y = o.P[i + 1], z = o.P[i + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z; } o.S = new Float32Array([(a + d) / 2, (b + e) / 2, (c + f) / 2, Math.hypot(d - a, e - b, f - c) / 2 + .01]); return o; }
}

/* ----- rasters ----- */
function fillPoly(B, N, rings, ox, oz, px, val) { // even-odd scanline fill at texel centres
  let z0 = 1e9, z1 = -1e9; for (const r of rings) for (let i = 1; i < r.length; i += 2) { z0 = Math.min(z0, r[i]); z1 = Math.max(z1, r[i]); }
  const j0 = Math.max(0, Math.floor((z0 - oz) / px - .5)), j1 = Math.min(N - 1, Math.ceil((z1 - oz) / px - .5)), xs = [];
  for (let j = j0; j <= j1; j++) {
    const z = oz + (j + .5) * px; xs.length = 0;
    for (const r of rings) for (let i = 0, n = r.length, k = n - 2; i < n; k = i, i += 2) { const az = r[k + 1], bz = r[i + 1]; if ((az <= z) !== (bz <= z)) xs.push(r[k] + (z - az) / (bz - az) * (r[i] - r[k])); }
    xs.sort((a, b) => a - b);
    for (let s = 0; s + 1 < xs.length; s += 2) { const i0 = Math.max(0, Math.ceil((xs[s] - ox) / px - .5)), i1 = Math.min(N - 1, Math.floor((xs[s + 1] - ox) / px - .5)); if (i1 >= i0) B.fill(val, j * N + i0, j * N + i1 + 1); }
  }
}
function capsuleDir(F, A, N, ox, oz, px, ax, az, bx, bz, rad, reach) { // as capsule, and A = direction of the nearest segment (0..255 over half a turn)
  const R = rad + reach, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - ox) / px)), i1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx) + R - ox) / px)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - R - oz) / px)), j1 = Math.min(N - 1, Math.ceil((Math.max(az, bz) + R - oz) / px));
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6; let an = Math.atan2(dz, dx); if (an < 0) an += Math.PI; const ab = Math.round(an / Math.PI * 255) % 256;
  for (let j = j0; j <= j1; j++) { const z = oz + (j + .5) * px - az; let k = j * N + i0; for (let i = i0; i <= i1; i++, k++) { const x = ox + (i + .5) * px - ax; let t = (x * dx + z * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - dx * t, ez = z - dz * t, d = Math.sqrt(ex * ex + ez * ez) - rad; if (d < F[k]) { F[k] = d; A[k] = ab; } } }
}
function capsule(F, N, ox, oz, px, ax, az, bx, bz, rad, reach) { // F = min(F, distance to segment - rad)
  const R = rad + reach, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - ox) / px)), i1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx) + R - ox) / px)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - R - oz) / px)), j1 = Math.min(N - 1, Math.ceil((Math.max(az, bz) + R - oz) / px));
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6;
  for (let j = j0; j <= j1; j++) { const z = oz + (j + .5) * px - az; let k = j * N + i0; for (let i = i0; i <= i1; i++, k++) { const x = ox + (i + .5) * px - ax; let t = (x * dx + z * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - dx * t, ez = z - dz * t, d = Math.sqrt(ex * ex + ez * ez) - rad; if (d < F[k]) F[k] = d; } }
}

/* ----- one tile ----- */
const KERN = new Map();
function buildTile(tx, tz, res) {
  const M = MAP.meta, T = M.tile, ox = (M.tx0 + tx) * T, oz = (M.tz0 + tz) * T, px = T / res, inside = (x, z) => x >= ox && x < ox + T && z >= oz && z < oz + T;
  const N = res, dir = new Uint8Array(N * N), road = new Float32Array(N * N).fill(8), pave = new Float32Array(N * N).fill(8), type = new Uint8Array(N * N), light = new Uint8Array(N * N);
  const cross = [], walls = new Geo(true), flat = new Geo(false), details = [], props = [], col = [], bars = [];
  /* street fronts twice: flat for distance, with real window reveals for close up; four quarters of the tile */
  const fronts = [0, 1, 2, 3].map(() => ({ f: new Geo(true), r: new Geo(true) })), frontAt = (x, z) => fronts[(x >= ox + T / 2 ? 1 : 0) + (z >= oz + T / 2 ? 2 : 0)];
  const lines = []; let hasLand = false;
  const edge = new Float32Array(N * N).fill(2.5); // distance to the nearest edge between two kinds of ground, for crisp curved borders
  if (M.az) azGround(type, N, ox, oz, px);
  for (const a of areas(tx, tz)) if (a.type < 20) { fillPoly(type, N, a.rings, ox, oz, px, a.type); for (const r of a.rings) for (let i = 0, n = r.length, k = n - 2; i < n; k = i, i += 2) capsule(edge, N, ox, oz, px, r[k], r[k + 1], r[i], r[i + 1], 0, 2.5); } else lines.push(a);
  const edges = W_.byTile.get(tkey(tx, tz)) || [];
  for (const e of edges) {
    for (let i = 0; i + 1 < e.s.length; i++) {
      if (e.off && (e.off[i] + e.off[i + 1]) / 2 > .6) continue;
      const ax = e.p[i * 2], az = e.p[i * 2 + 1], bx = e.p[i * 2 + 2], bz = e.p[i * 2 + 3];
      if (e.cls <= 8) { capsule(road, N, ox, oz, px, ax, az, bx, bz, e.w / 2, 8); capsuleDir(pave, dir, N, ox, oz, px, ax, az, bx, bz, e.w / 2 + e.pv, 6); }
      else capsuleDir(pave, dir, N, ox, oz, px, ax, az, bx, bz, e.w / 2, 6);
    }
  }
  const sample = (F, x, z) => { const i = clamp((x - ox) / px | 0, 0, N - 1), j = clamp((z - oz) / px | 0, 0, N - 1); return F[j * N + i]; };

  /* ----- markings ----- */
  const near = []; for (const e of edges) if (e.cls <= 7) for (let i = 0; i + 1 < e.s.length; i++) near.push(e, i);
  const covered = (x, z, me, dx, dz) => { // is this point on another road that runs a different way?
    for (let k = 0; k < near.length; k += 2) { const e = near[k]; if (e === me || (e.off && me.off === null)) continue; const i = near[k + 1], ax = e.p[i * 2], az = e.p[i * 2 + 1], bx = e.p[i * 2 + 2], bz = e.p[i * 2 + 3], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1e-6; let t = ((x - ax) * ex + (z - az) * ez) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = ax + ex * t - x, qz = az + ez * t - z; if (qx * qx + qz * qz < (e.w / 2 - .3) ** 2 && Math.abs(dx * ez - dz * ex) / Math.sqrt(l2) > .45) return true; } return false; };
  const white = [214, 208, 194, 255], yellow = [222, 160, 40, 255];
  const strip = (x0, z0, x1, z1, wd, c, lift = .03, y0 = null, y1 = null) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * wd / 2, nz = dx / l * wd / 2, p = (x, z, y) => [x, (y ?? groundH(x, z)) + lift, z]; flat.quad(p(x0 + nx, z0 + nz, y0), p(x1 + nx, z1 + nz, y1), p(x1 - nx, z1 - nz, y1), p(x0 - nx, z0 - nz, y0), c); };
  const at = (e, s, out) => { let i = 0; while (i < e.s.length - 2 && e.s[i + 1] < s) i++; const L = e.s[i + 1] - e.s[i] || 1, t = clamp((s - e.s[i]) / L, 0, 1), ax = e.p[i * 2], az = e.p[i * 2 + 1], dx = (e.p[i * 2 + 2] - ax) / L, dz = (e.p[i * 2 + 3] - az) / L; out.x = ax + dx * L * t; out.z = az + dz * L * t; out.dx = dx; out.dz = dz; out.off = e.off ? e.off[i] + (e.off[i + 1] - e.off[i]) * t : 0; return out; };
  const A = {}, B = {};
  for (const e of edges) {
    if (e.cls > 7 || e.len < 6) continue;
    const trim0 = W_.deg[e.a] > 2 ? W_.nodeW[e.a] / 2 + 2.5 : 0, trim1 = W_.deg[e.b] > 2 ? W_.nodeW[e.b] / 2 + 2.5 : 0, s0 = trim0, s1 = e.len - trim1; if (s1 - s0 < 3) continue;
    const lines_ = []; // [offset, dashed, width]
    if (e.w >= 5.8) {
      if (!e.ow) { const per = Math.max(1, Math.round(e.w / 2 / 3.4)); if (e.w >= 12.5) lines_.push([-.14, 0, .12], [.14, 0, .12]); else lines_.push([0, e.cls >= 4 ? 1 : 0, .13]); for (let k = 1; k < per; k++) lines_.push([k * e.w / 2 / per, 1, .12], [-k * e.w / 2 / per, 1, .12]); }
      else { const per = Math.max(1, Math.round(e.w / 3.4)); for (let k = 1; k < per; k++) lines_.push([-e.w / 2 + k * e.w / per, 1, .12]); }
    }
    if (e.cls <= 3) lines_.push([e.w / 2 - .32, 0, .12], [-e.w / 2 + .32, 0, .12]);
    for (const [off, dashed, wd] of lines_) {
      const step = dashed ? 9 : 4, seg = dashed ? 3 : 4;
      for (let s = s0; s < s1 - .5; s += step) { const sm = s + Math.min(seg, s1 - s) / 2; at(e, sm, A); const mx = A.x - A.dz * off, mz = A.z + A.dx * off; if (!inside(mx, mz) || covered(mx, mz, e, A.dx, A.dz)) continue; at(e, s, A); at(e, Math.min(s1, s + seg), B); strip(A.x - A.dz * off, A.z + A.dx * off, B.x - B.dz * off, B.z + B.dx * off, wd, white, .028, groundH(A.x - A.dz * off, A.z + A.dx * off) + A.off, groundH(B.x - B.dz * off, B.z + B.dx * off) + B.off); }
    }
    /* stop line before a junction on the bigger streets */
    if (e.cls <= 4 && !(M.az && e.cls < 3 && !(e.pv > 0))) for (const [has, s, dirSign] of [[trim1 > 0, s1 - .4, 1], [trim0 > 0 && !e.ow, s0 + .4, -1]]) if (has) { at(e, s, A); if (!inside(A.x, A.z)) continue; const lo = e.ow ? -e.w / 2 + .4 : .2, hi = e.w / 2 - .4; strip(A.x - A.dz * lo * dirSign, A.z + A.dx * lo * dirSign, A.x - A.dz * hi * dirSign, A.z + A.dx * hi * dirSign, .4, white, .03); }
  }

  /* ----- points: crossings become paint, everything else is instanced by the page ----- */
  for (const [t, x, z, ang, ex] of points(tx, tz)) {
    if (t === 9) { // zebra: ang is the road direction
      const fx = Math.sin(ang), fz = Math.cos(ang), rx = fz, rz = -fx, w = ex / 4;
      for (let d = -w / 2 + .7; d <= w / 2 - .6; d += 1.05) { const cx = x + rx * d, cz = z + rz * d; strip(cx - fx * 1.6, cz - fz * 1.6, cx + fx * 1.6, cz + fz * 1.6, .52, white, .036); }
      continue;
    }
    props.push(t, x, groundH(x, z), z, ang, ex);
  }

  /* light on the ground at night: a pool under every lamp head, neighbours' lamps included so pools never stop at a tile edge */
  const pool = (x, z, h, reach, k) => { if (x + reach < ox || z + reach < oz || x - reach > ox + T || z - reach > oz + T) return;
    const key = h + ':' + px, r = Math.ceil(reach / px), w = r * 2 + 1; let K = KERN.get(key);
    if (!K) { K = new Float32Array(w * w); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const d2 = (a * a + b * b) * px * px, e = 1 - Math.sqrt(d2) / reach, q = 1 + d2 / (h * h); K[(b + r) * w + a + r] = e > 0 ? Math.min(1, e * 2.5) / (q * Math.sqrt(q)) : 0; } KERN.set(key, K); }
    const ci = Math.floor((x - ox) / px), cj = Math.floor((z - oz) / px), a0 = Math.max(-r, -ci), a1 = Math.min(r, N - 1 - ci);
    for (let b = Math.max(-r, -cj), b1 = Math.min(r, N - 1 - cj); b <= b1; b++) { let c = (cj + b) * N + ci + a0, q = (b + r) * w + a0 + r; for (let a = a0; a <= a1; a++, c++, q++) { const v = light[c] + k * K[q]; light[c] = v > 255 ? 255 : v; } } };
  const posts_ = [];
  for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if (tx + u < 0 || tz + v < 0 || tx + u >= M.nx || tz + v >= M.nz) continue; for (const [t, x, z, ang, ex] of points(tx + u, tz + v)) if (t === 6 && ex) posts_.push(x, z), pool(x - 1.8 * Math.sin(ang), z - 1.8 * Math.cos(ang), 7, 21, 175); else if (t === 6 || t === 7) posts_.push(x, z), pool(x, z, 3.8, 11, 120); }
  /* streets the map gives no lamps for get their own, staggered on both sides */
  for (const e of edges) { if (e.cls > 5 || e.off || e.len < 24 || M.az && !(e.pv > 0)) continue; let k = e.id & 1;
    for (let s = 12; s < e.len - 8; s += 17) { at(e, s, A); k ^= 1; const sd = k ? 1 : -1, off = sd * (e.w / 2 + .55), nx = -A.dz * sd, nz = A.dx * sd, x = A.x - A.dz * off, z = A.z + A.dx * off; let near = false; for (let q = 0; q < posts_.length && !near; q += 2) near = (posts_[q] - x) ** 2 + (posts_[q + 1] - z) ** 2 < 20 * 20; if (near || covered(x, z, e, A.dx, A.dz)) continue;
      if (inside(x, z)) { if (sample(road, x, z) < .3 || sample(pave, x, z) > .4) continue; props.push(6, x, groundH(x, z) + .1, z, Math.atan2(nx, nz), 1); }
      posts_.push(x, z); pool(x - nx * 1.8, z - nz * 1.8, 7, 21, 175); } }

  /* two roads that run together at a sharp angle: nobody parks in the lane of the other one, nor right by the junction */
  const onOther = (x, z, me, cx, cz) => { for (let k = 0; k < near.length; k += 2) { const e = near[k]; if (e === me) continue; const i = near[k + 1], ax = e.p[i * 2], az = e.p[i * 2 + 1], ex = e.p[i * 2 + 2] - ax, ez = e.p[i * 2 + 3] - az, l2 = ex * ex + ez * ez || 1e-6, d = (px, pz) => { let t = ((px - ax) * ex + (pz - az) * ez) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(ax + ex * t - px, az + ez * t - pz); }; if (d(x, z) < e.w / 2 + 1.6 && d(cx, cz) > 1) return true; } return false; };
  /* ----- parked cars ----- */
  for (const e of edges) {
    const sides = parkSides(e); if (!sides || e.len < 24 || M.az && !(e.pv > 0)) continue; const r = rnd(e.id * 17 + 5), busy = r() * .4 + .58, half = parkHalf(e);
    for (let k = 0; k < sides; k++) { const side = k ? -1 : 1; for (let s = 11 + r() * 8; s < e.len - 11; s += 5.6 + r() * 2.5) { if (r() > busy) { s += 6 + r() * 12; continue; } at(e, Math.max(0, s - 9), A); const bx = A.dx, bz = A.dz; at(e, Math.min(e.len, s + 9), A); if (bx * A.dx + bz * A.dz < .93) continue; /* nobody parks in a bend */ at(e, s, A); const off = side * (e.w / 2 - (half ? .32 : 1.02)), x = A.x - A.dz * off, z = A.z + A.dx * off; if (!inside(x, z) || covered(x, z, e, A.dx, A.dz) || M.az && onOther(x, z, e, A.x, A.z)) continue; let zebra = false; for (let q = 0; q < props.length; q += 6) if (props[q] === 9 && (props[q + 1] - x) ** 2 + (props[q + 3] - z) ** 2 < 81) zebra = true; if (zebra) continue; props.push(20, x, groundH(x, z) + (half ? .045 : 0), z, Math.atan2(A.dx, A.dz) + (side < 0 ? Math.PI : 0), r() * 250 | 0); } }
  }

  /* ----- kerbs: marching squares over the carriageway distance field ----- */
  {
    const segs = [], F = road, V = (i, j) => F[j * N + i];
    const lerpP = (i0, j0, i1, j1) => { const a = V(i0, j0), b = V(i1, j1), t = a / (a - b); return [ox + (i0 + (i1 - i0) * t + .5) * px, oz + (j0 + (j1 - j0) * t + .5) * px]; };
    const step = 2;
    for (let j = 0; j < N - 1; j += step) for (let i = 0; i < N - 1; i += step) {
      const i1 = Math.min(N - 1, i + step), j1 = Math.min(N - 1, j + step), m = (V(i, j) < 0 ? 1 : 0) | (V(i1, j) < 0 ? 2 : 0) | (V(i1, j1) < 0 ? 4 : 0) | (V(i, j1) < 0 ? 8 : 0); if (!m || m === 15) continue;
      const E = [() => lerpP(i, j, i1, j), () => lerpP(i1, j, i1, j1), () => lerpP(i1, j1, i, j1), () => lerpP(i, j1, i, j)];
      for (const [a, b] of [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[2, 0]], [[0, 1], [2, 3]], [[2, 1]], [[1, 3]], [[1, 0]], [[0, 3]], []][m]) segs.push([E[a](), E[b]()]);
    }
    /* chain and simplify, so straight kerbs cost two triangles per face */
    const key = p => (p[0] * 20 | 0) + ',' + (p[1] * 20 | 0), from = new Map(); segs.forEach((s, i) => from.set(key(s[0]), i)); const used = new Uint8Array(segs.length), hasPrev = new Uint8Array(segs.length);
    for (const s of segs) { const n = from.get(key(s[1])); if (n !== undefined) hasPrev[n] = 1; }
    const stone = [176, 166, 150, 255], stone2 = [128, 120, 108, 255];
    for (let pass = 0; pass < 2; pass++) for (let s = 0; s < segs.length; s++) {
      if (used[s] || (pass === 0 && hasPrev[s])) continue; const chain = [segs[s][0]]; let c = s; while (c !== undefined && !used[c]) { used[c] = 1; chain.push(segs[c][1]); c = from.get(key(segs[c][1])); }
      const out = [chain[0]]; let a = 0; for (let k = 2; k < chain.length; k++) { const p = chain[a], q = chain[k], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; let bad = l > 12; for (let m = a + 1; m < k && !bad; m++) bad = Math.abs((chain[m][0] - p[0]) * dz - (chain[m][1] - p[1]) * dx) / l > .12; if (bad) { a = k - 1; out.push(chain[a]); } } out.push(chain[chain.length - 1]);
      for (let k = 0; k + 1 < out.length; k++) {
        const [x0, z0] = out[k], [x1, z1] = out[k + 1], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); if (l < .1) continue; let nx = -dz / l, nz = dx / l; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (sample(road, mx + nx * .8, mz + nz * .8) < sample(road, mx - nx * .8, mz - nz * .8)) { nx = -nx; nz = -nz; }
        if (sample(pave, mx + nx * .9, mz + nz * .9) > 0 || sample(type, mx + nx, mz + nz) === 3) continue;
        const y0 = groundH(x0, z0), y1 = groundH(x1, z1), h = .11, t = .24, fwd = -(dz * nx - dx * nz) > 0;
        const a0 = [x0, y0, z0], a1 = [x1, y1, z1], b0 = [x0, y0 + h, z0], b1 = [x1, y1 + h, z1], c0 = [x0 + nx * t, y0 + h, z0 + nz * t], c1 = [x1 + nx * t, y1 + h, z1 + nz * t];
        const face = (p, q, r, s2, colr) => { const ux = q[0] - p[0], uz = q[2] - p[2], vx = s2[0] - p[0], vy = s2[1] - p[1], vz = s2[2] - p[2], uy = q[1] - p[1]; const ny = uz * vx - ux * vz, fnx = uy * vz - uz * vy, fnz = ux * vy - uy * vx; const good = Math.abs(ny) > Math.abs(fnx) + Math.abs(fnz) ? ny > 0 : fnx * -nx + fnz * -nz > 0; if (good) flat.quad(p, q, r, s2, colr); else flat.quad(q, p, s2, r, colr); };
        face(a0, a1, b1, b0, stone2); face(b0, b1, c1, c0, stone);
      }
    }
  }

  /* ----- elevated decks ----- */
  const HB = M.az ? (M.sights || []).filter(q => q[0] === 'korpu') : [], hung = (x, z) => HB.some(q => Math.hypot(q[3] - x, q[4] - z) < q[7][0] - 6);   /* between the towers of a hanging bridge no pillars */
  for (const e of edges) {
    if (!e.off || e.cls > 8) continue;
    for (let i = 0; i + 1 < e.s.length; i++) {
      const ax = e.p[i * 2], az = e.p[i * 2 + 1], bx = e.p[i * 2 + 2], bz = e.p[i * 2 + 3]; if (!inside((ax + bx) / 2, (az + bz) / 2)) continue; const o0 = e.off[i], o1 = e.off[i + 1]; if (o0 < .15 && o1 < .15) continue;
      const l = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / l, dz = (bz - az) / l, nx = -dz, nz = dx, hw = e.w / 2 + .3, y0 = groundH(ax, az) + o0 + .02, y1 = groundH(bx, bz) + o1 + .02;
      const L0 = [ax - nx * hw, y0, az - nz * hw], R0 = [ax + nx * hw, y0, az + nz * hw], L1 = [bx - nx * hw, y1, bz - nz * hw], R1 = [bx + nx * hw, y1, bz + nz * hw];
      flat.quad(L0, R0, R1, L1, M.az ? [15, 15, 16, 255] : [46, 44, 46, 255]);
      for (const [P, Q, s] of [[L0, L1, -1], [R0, R1, 1]]) {
        const d0 = Math.max(.02, Math.min(.9, o0)), d1 = Math.max(.02, Math.min(.9, o1)), pa = o0 > 1.2 || o1 > 1.2 ? 1.0 : .15, b0 = [P[0], P[1] - d0, P[2]], b1 = [Q[0], Q[1] - d1, Q[2]], t0 = [P[0], P[1] + pa, P[2]], t1 = [Q[0], Q[1] + pa, Q[2]], c = [172, 160, 144, 255];
        if (s > 0) { flat.quad(b1, b0, t0, t1, c); flat.quad(b0, b1, t1, t0, c); } else { flat.quad(b0, b1, t1, t0, c); flat.quad(b1, b0, t0, t1, c); }
      }
      flat.quad([L0[0], y0 - .9, L0[2]], [L1[0], y1 - .9, L1[2]], [R1[0], y1 - .9, R1[2]], [R0[0], y0 - .9, R0[2]], [120, 112, 102, 255]);
      if ((o0 + o1) / 2 > 3 && !hung(ax, az) && Math.floor(e.s[i] / 21) !== Math.floor(e.s[i + 1] / 21)) { const g = groundH(ax, az); if (sample(road, ax, az) > 1) flat.box(ax, (g + y0 - .9) / 2, az, dx, dz, .6, (y0 - .9 - g) / 2, Math.min(3, hw * .6), [160, 150, 136, 255]); }
    }
  }

  /* the esplanade: light stone for some metres behind the sea balustrade */
  { const prom = new Float32Array(N * N).fill(8); let any = false; for (const L of lines) if (L.type === 20 || L.type === 21) for (const p of L.rings) for (let i = 0; i + 3 < p.length; i += 2) { capsule(prom, N, ox, oz, px, p[i], p[i + 1], p[i + 2], p[i + 3], 11, 1); any = true; }
    if (any) for (let k = 0; k < N * N; k++) if (type[k] === 0 || type[k] === 2) { if (prom[k] < 0) type[k] = 7; edge[k] = Math.min(edge[k], Math.abs(prom[k])); } }
  /* bollards along the busier centre pavements, and litter bins */
  for (const e of edges) { if (e.cls < 3 || e.cls > 6 || e.off || e.len < 30 || e.pv < 1.2) continue; const centre = !M.az && e.p[0] > -1500 && e.p[0] < 300 && e.p[1] > 200 && e.p[1] < 1600, r = rnd(e.id * 31 + 3), posts = centre && r() < .55, A = {};
    for (const side of [-1, 1]) { if (posts) for (let s = 9; s < e.len - 9; s += 2.6) { at(e, s, A); const off = side * (e.w / 2 + .5), x = A.x - A.dz * off, z = A.z + A.dx * off; if (inside(x, z) && sample(road, x, z) > .3) { props.push(22, x, groundH(x, z) + .1, z, 0, 0); col.push(x - .08, z, x + .08, z); } }
      for (let s = 16 + r() * 20; s < e.len - 8; s += 55 + r() * 30) { at(e, s, A); const off = side * (e.w / 2 + .95), x = A.x - A.dz * off, z = A.z + A.dx * off; if (inside(x, z) && sample(road, x, z) > .5) props.push(23, x, groundH(x, z) + .1, z, 0, 0); } } }
  /* cobbles belong to the Old City lanes, not to the avenues that run past them */
  { const major = new Float32Array(N * N).fill(8); let any = false; for (const e of edges) if (e.cls <= 4) for (let i = 0; i + 1 < e.s.length; i++) { capsule(major, N, ox, oz, px, e.p[i * 2], e.p[i * 2 + 1], e.p[i * 2 + 2], e.p[i * 2 + 3], e.w / 2 + e.pv, 1); any = true; }
    if (any) for (let k = 0; k < N * N; k++) if (type[k] === 6) { if (major[k] < .3) type[k] = 0; edge[k] = Math.min(edge[k], Math.abs(major[k] - .3)); } }
  /* keep edge distances only where the kind of ground really changes nearby (overlapping areas leave hidden outlines) */
  { const near = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, t = type[k]; if ((i + 1 < N && type[k + 1] !== t) || (j + 1 < N && type[k + N] !== t)) { near[k] = 1; if (i + 1 < N) near[k + 1] = 1; if (j + 1 < N) near[k + N] = 1; } }
    const R = Math.ceil(2.5 / px);
    for (let j = 0; j < N; j++) { let last = -1e9; for (let i = 0; i < N; i++) { if (near[j * N + i]) last = i; tmp[j * N + i] = i - last <= R ? 1 : 0; } last = 1e9; for (let i = N - 1; i >= 0; i--) { if (near[j * N + i]) last = i; if (last - i <= R) tmp[j * N + i] = 1; } }
    for (let i = 0; i < N; i++) { let last = -1e9; for (let j = 0; j < N; j++) { if (tmp[j * N + i]) last = j; near[j * N + i] = j - last <= R ? 1 : 0; } last = 1e9; for (let j = N - 1; j >= 0; j--) { if (tmp[j * N + i]) last = j; if (last - j <= R) near[j * N + i] = 1; } }
    for (let k = 0; k < N * N; k++) if (!near[k]) edge[k] = 2.5; }
  /* ----- coast, walls, fences ----- */
  for (const L of lines) {
    const p = L.rings[0];
    for (let i = 0; i + 3 < p.length; i += 2) {
      let ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3]; const l = Math.hypot(bx - ax, bz - az); if (l < .2) continue; let dx = (bx - ax) / l, dz = (bz - az) / l;
      if (L.type <= 21) { // coast: face the sea, block the car from the land side
        let nx = -dz, nz = dx; const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (sample(type, mx + nx * 2, mz + nz * 2) !== 3) { nx = -nx; nz = -nz; } if (sample(type, mx - nx * 2, mz - nz * 2) === 3) continue;
        const ay = groundH(ax - nx, az - nz), by = groundH(bx - nx, bz - nz); const c = [150, 132, 108, 255], cap = [186, 170, 146, 255];
        let p0 = [ax, -1.5, az], p1 = [bx, -1.5, bz], q1 = [bx, by + .12, bz], q0 = [ax, ay + .12, az];
        if ((dz * nx - dx * nz) < 0) flat.quad(p0, p1, q1, q0, c); else flat.quad(p1, p0, q0, q1, c);
        strip(ax - nx * .45, az - nz * .45, bx - nx * .45, bz - nz * .45, .9, cap, .14, ay, by);
        if (L.type === 20) for (let s = 1.4; s < l; s += 2.76) { const x = ax + dx * s - nx * .45, z = az + dz * s - nz * .45; props.push(21, x, groundH(x - nx, z - nz) + .1, z, Math.atan2(dx, dz), 0); }
        const inx = -nx, inz = -nz; if (dz * inx - dx * inz > 0) col.push(ax + inx * .2, az + inz * .2, bx + inx * .2, bz + inz * .2); else col.push(bx + inx * .2, bz + inz * .2, ax + inx * .2, az + inz * .2);
      } else {
        const city = L.type === 22, h = city ? 8.5 : L.type === 23 ? 2.2 : 1.25, th = city ? 2.4 : L.type === 23 ? .35 : .1;
        for (let s = 0; s < l; s += 8) { const e2 = Math.min(l, s + 8), cx = ax + dx * (s + e2) / 2, cz = az + dz * (s + e2) / 2, g = Math.min(groundH(ax + dx * s, az + dz * s), groundH(ax + dx * e2, az + dz * e2)) - .3, hl = (e2 - s) / 2;
          if (!inside(cx, cz)) continue;
          if (L.type === 24) { walls.box(cx, g + .3 + h - .08, cz, dx, dz, hl, .05, .04, [25, 25, 29, 255], 1); for (let q = -hl; q <= hl; q += .5) walls.box(cx + dx * q, g + .3 + h / 2, cz + dz * q, dx, dz, .025, h / 2, .025, [25, 25, 29, 255], 1); }
          else { walls.box(cx, g + h / 2, cz, dx, dz, hl + .05, h / 2, th / 2, [city ? 25 : 29, city ? 25 : 29, (Math.abs(cx * 7 + cz * 13) | 0) & 255, city ? 0 : 2], 1); if (city) for (let q = -hl + .7; q <= hl - .6; q += 2.2) for (const side of [-1, 1]) walls.box(cx + dx * q - dz * side * (th / 2 - .25), g + h + .45, cz + dz * q + dx * side * (th / 2 - .25), dx, dz, .6, .45, .25, [25, 25, 0, 0], 1); } }
        bars.push(ax, az, bx, bz, th / 2);
      }
    }
  }

  /* ----- buildings ----- */
  for (const b of buildings(tx, tz)) buildHouse(b, walls, details, col, road, pave, sample, frontAt, (x, z) => pool(x, z, 2.4, 6.5, 62));

  const az = M.az ? azProps(tx, tz, ox, oz, N, px, T, edges, sample, road, pave, type, flat, bars, props, at) : null;
  /* ----- ground grid and data texture ----- */
  const tex = new Uint8Array(N * N * 4), edgeB = new Uint8Array(N * N * 4), wallD = new Float32Array(N * N).fill(8); for (let i = 0; i < col.length; i += 4) capsule(wallD, N, ox, oz, px, col[i], col[i + 1], col[i + 2], col[i + 3], 0, 8);   /* third channel: distance to the nearest wall, for the soft shade at its foot */
  for (let k = 0; k < N * N; k++) { edgeB[k * 4] = Math.min(255, edge[k] * 100 + .5); edgeB[k * 4 + 1] = dir[k]; edgeB[k * 4 + 2] = Math.min(255, wallD[k] * 31.875); edgeB[k * 4 + 3] = 255; }
  for (let k = 0; k < N * N; k++) { tex[k * 4] = clamp(road[k] * 16 + 128, 0, 255); tex[k * 4 + 1] = clamp(pave[k] * 16 + 128, 0, 255); tex[k * 4 + 2] = type[k]; tex[k * 4 + 3] = light[k]; if (type[k] !== 3) hasLand = true; }
  let ground = null;
  if (hasLand) {
    const n = 17, P = new Float32Array(n * n * 3), Nn = new Float32Array(n * n * 3), U = new Float32Array(n * n * 2), I = new Uint16Array(16 * 16 * 6); let q = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ox + i * 16, z = oz + j * 16, k = j * n + i, gx = (groundH(x + 16, z) - groundH(x - 16, z)) / 32, gz = (groundH(x, z + 16) - groundH(x, z - 16)) / 32, l = Math.hypot(gx, 1, gz); P.set([x, groundH(x, z), z], k * 3); Nn.set([-gx / l, 1 / l, -gz / l], k * 3); U.set([i / 16, j / 16], k * 2); }
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const a = j * n + i; I.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], q); q += 6; }
    ground = { P, N: Nn, U, I };
  }
  return { ground, tex, edge: edgeB, walls: walls.out(), fronts: fronts.map(q => [q.f.out(), q.r.out()]), flat: flat.out(), details: new Float32Array(details), props: new Float32Array(props), col: new Float32Array(col.concat(bars.filter((_, i) => i % 5 < 4))), bar: new Float32Array(bars.filter((_, i) => i % 5 === 4)), az };
}

/* ----- one building ----- */
/* a quad whose front must face (nx, ny, nz) */
function face(G, p0, p1, p2, p3, c, uv, nx, ny, nz) {
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
  if ((uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz >= 0) G.quad(p0, p1, p2, p3, c, uv);
  else G.quad(p0, p3, p2, p1, c, [uv[0], uv[1], uv[6], uv[7], uv[4], uv[5], uv[2], uv[3]]);
}
const SHOPWIN = [.04, .96, .0, .755];
/* one strip of floors cut into bays, each opening recessed into the wall */
function relief(G, e, b, ya, yb, layer, alt, va, vb) {
  const { ax, az, bx, bz, bays, nx, nz, ex, ez } = e;
  const P = (u, y, d) => [bx + (ax - bx) * u / bays - nx * d, y, bz + (az - bz) * u / bays - nz * d];
  const Y = v => ya + (v - va) / (vb - va) * (yb - ya);
  const n = Math.max(1, Math.round(bays));
  for (let f = Math.floor(va + .001); f < vb - .001; f++) {
    const v0 = Math.max(va, f), v1 = Math.min(vb, f + 1);
    for (let j = 0; j < n; j++) {
      const l = f >= 0 && alt !== layer && (alt === 14 ? (j + e.off) % 128 === 64 : altBay(b.seed, j + e.off, f, b.fam)) ? alt : layer, c = [l, l, b.seed, e.ti], u0 = j * bays / n, u1 = (j + 1) * bays / n, o = e.off;
      const shopL = l >= 20 && l <= 23, w = shopL ? SHOPWIN : WIN[l];
      const flatQ = (a0, a1, b0, b1) => face(G, P(a1, Y(b0), 0), P(a1, Y(b1), 0), P(a0, Y(b1), 0), P(a0, Y(b0), 0), c, [a1 + o, b0, a1 + o, b1, a0 + o, b1, a0 + o, b0], nx, 0, nz);
      if (!w || f < 0 || v1 - v0 < .99) { if (f < 0) { const k = [16, 16, b.seed, e.ti]; face(G, P(u1, Y(v0), -.04), P(u1, Y(v1), -.04), P(u0, Y(v1), -.04), P(u0, Y(v0), -.04), k, [u1, .5, u1, .9, u0, .9, u0, .5], nx, 0, nz); } else flatQ(u0, u1, v0, v1); continue; }
      const wu0 = u0 + (u1 - u0) * w[0], wu1 = u0 + (u1 - u0) * w[1], wv0 = f + Math.max(w[2], .004), wv1 = f + w[3], d = shopL ? .34 : e.depth;
      flatQ(u0, wu0, v0, v1); flatQ(wu1, u1, v0, v1); if (wv0 > v0 + .01) flatQ(wu0, wu1, v0, wv0); flatQ(wu0, wu1, wv1, v1);
      /* the pane, set back */
      face(G, P(wu1, Y(wv0), d), P(wu1, Y(wv1), d), P(wu0, Y(wv1), d), P(wu0, Y(wv0), d), c, [wu1 + o, wv0, wu1 + o, wv1, wu0 + o, wv1, wu0 + o, wv0], nx, 0, nz);
      /* jambs, head and sill: plain stone, turned to face into the opening */
      const k = [24, 24, b.seed, e.ti], q = [0, .2, 0, .8, .08, .8, .08, .2], tx = (ax - bx), tz = (az - bz), tl = Math.hypot(tx, tz) || 1, hx = tx / tl, hz = tz / tl;
      face(G, P(wu0, Y(wv0), 0), P(wu0, Y(wv1), 0), P(wu0, Y(wv1), d), P(wu0, Y(wv0), d), k, q, hx, 0, hz);
      face(G, P(wu1, Y(wv0), 0), P(wu1, Y(wv1), 0), P(wu1, Y(wv1), d), P(wu1, Y(wv0), d), k, q, -hx, 0, -hz);
      face(G, P(wu0, Y(wv1), 0), P(wu1, Y(wv1), 0), P(wu1, Y(wv1), d), P(wu0, Y(wv1), d), k, q, 0, -1, 0);
      face(G, P(wu0, Y(wv0), 0), P(wu1, Y(wv0), 0), P(wu1, Y(wv0), d), P(wu0, Y(wv0), d), k, q, 0, 1, 0);
    }
  }
}
/* one of the eight stone colours of its family; one old house in six is painted plaster */
const facadeTint = (fam, seed) => (seed >> 3) % 8 + (fam === 0 && seed % 6 === 5 ? 56 : fam * 8);
function buildHouse(b, W, details, col, road, pave, sample, frontAt, spill) {
  const ring0 = b.rings[0];
  if (b.fam === 4) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < ring0.length; i += 2) { x0 = Math.min(x0, ring0[i]); x1 = Math.max(x1, ring0[i]); z0 = Math.min(z0, ring0[i + 1]); z1 = Math.max(z1, ring0[i + 1]); } if (Math.hypot(x1 - x0, z1 - z0) > 55) b.fam = 0; }   /* long blocks on the edge of the Old City are 19th-century stone, not old houses */
  const F = FAM[b.fam], r = rnd(b.hid | 0);
  let lo = 1e9, hi = -1e9; for (let i = 0; i < ring0.length; i += 2) { const h = groundH(ring0[i], ring0[i + 1]); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const base = lo - .2, hid = W_.replaced.has(b.hid);
  let front_ = -1e9; for (let i = 0, n = ring0.length; i < n; i += 2) { const k = (i + 2) % n, dx = ring0[k] - ring0[i], dz = ring0[k + 1] - ring0[i + 1], len = Math.hypot(dx, dz); if (len < 2.4) continue; const mx = (ring0[i] + ring0[k]) / 2, mz = (ring0[i + 1] + ring0[k + 1]) / 2, nx = dz / len, nz = -dx / len; if (sample(road, mx + nx * 5, mz + nz * 5) < 7.5 || sample(pave, mx + nx * 3, mz + nz * 3) < 1) front_ = Math.max(front_, groundH(mx, mz)); }
  if (front_ > -1e8) hi = Math.min(hi, front_ + .15);
  if (!W_.open.has(b.hid)) for (const p of b.rings) for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n; col.push(p[i], p[i + 1], p[k], p[k + 1]); }
  if (hid) return;
  const tf0 = facadeTint(b.fam, b.seed), variant0 = F.up[b.seed % F.up.length];
  const gfh = b.shop && F.shop ? 4.2 : F.fh, floors = Math.max(1, Math.round((b.h - gfh) / F.fh) + 1), H = floors === 1 ? Math.max(3, b.h) : gfh + (floors - 1) * F.fh, y0 = base, yg = hi + Math.min(gfh, H), yt = hi + H;
  const pitched = (b.fam === 3 || (b.fam === 4 && b.seed % 3 === 0)) && b.rings.length === 1 && ring0.length === 8 && floors <= 3, parapet0 = pitched ? .05 : b.fam === 2 ? 1.2 : .75;
  const C = (layer, alt) => [layer, alt, b.seed, tf0];
  const corners = [];
  const cornice = b.fam === 0 || (b.fam === 5 && b.seed % 2) || (b.fam === 4 && b.seed % 4 === 0);
  for (let ri = 0; ri < b.rings.length; ri++) {
    const p = b.rings[ri], n = p.length;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, x0_ = p[i], z0_ = p[i + 1], x1_ = p[k], z1_ = p[k + 1], full = Math.hypot(x1_ - x0_, z1_ - z0_); if (full < .25) continue;
      /* a whole block drawn as one outline is really a row of houses: long street walls are cut into fronts of their own */
      const parts = b.fam === 0 && ri === 0 && full > 38 ? Math.round(full / (21 + b.hid % 9)) : 1; if (b.fam === 0 && ri === 0 && full > 5) corners.push([i, k]);
      for (let part = 0; part < parts; part++) {
      const ax = x0_ + (x1_ - x0_) * part / parts, az = z0_ + (z1_ - z0_) * part / parts, bx = x0_ + (x1_ - x0_) * (part + 1) / parts, bz = z0_ + (z1_ - z0_) * (part + 1) / parts, dx = bx - ax, dz = bz - az, len = full / parts;
      const seed = parts > 1 ? (b.seed + i * 29 + part * 83 + (part * part % 7) * 11) & 255 : b.seed, tf = parts > 1 ? facadeTint(b.fam, seed) : tf0, variant = parts > 1 ? F.up[seed % F.up.length] : variant0, topL = b.fam === 0 && floors > 3 ? F.top[(seed >> 2) % 5] : -1, parapet = parapet0 + (parts > 1 ? seed % 4 * .28 : 0), Bs = parts > 1 ? { fam: b.fam, seed } : b;
      const C = (layer, alt) => [layer, alt, seed, tf];
      const nx = dz / len, nz = -dx / len, mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const street = ri === 0 && len > 2.4 && (sample(road, mx + nx * 5, mz + nz * 5) < 7.5 || sample(pave, mx + nx * 3, mz + nz * 3) < 1);
      const bays = len < 1.8 ? len / F.bay : Math.max(1, Math.round(len / F.bay)), bw = len / bays, small = len < 1.8;
      const front = street && !small && b.fam !== 2 && b.fam !== 6 ? frontAt(mx, mz) : null, E = { ax, az, bx, bz, bays, nx, nz, off: bayOff(bays), ti: tf, depth: [.28, .2, 0, .22, .3, .2, 0][b.fam] };
      const wall = (ya, yb, layer, alt, va, vb, u0 = bays) => { (front ? front.f : W).quad([ax, ya, az], [ax, yb, az], [bx, yb, bz], [bx, ya, bz], C(layer, alt), [u0 + E.off, va, u0 + E.off, vb, E.off, vb, E.off, va]); if (front) relief(front.r, E, Bs, ya, yb, layer, alt, va, vb); };
      const plain = b.fam === 4 ? 25 : b.fam === 3 ? 29 : 24;
      const shop = b.shop && F.shop && street && !small && len > 3.5, gl = small ? plain : shop ? 20 + (seed + i) % 4 : F.gr2 && seed & 2 ? F.gr2 : F.gr;
      const vg0 = (y0 - hi) / gfh;
      const gy = Math.max(y0, Math.min(groundH(ax, az), groundH(bx, bz)) - .04);   /* the ground floor reaches the pavement in front of this wall */
      if (floors === 1) wall(gy, yt, shop ? gl : small ? plain : variant[0], shop ? gl : variant[1], 0, 1);
      else {
        wall(gy, yg, gl === 14 ? 13 : gl, gl, 0, 1);
        if (topL >= 0) { wall(yg, yt - F.fh, small ? plain : variant[0], small ? plain : variant[1], 0, floors - 2); wall(yt - F.fh, yt, small ? plain : topL, small ? plain : topL, 0, 1); }
        else wall(yg, yt, small ? plain : variant[0], small ? plain : variant[1], 0, floors - 1);
      }
      wall(yt, yt + parapet, b.fam === 2 ? 11 : b.fam === 3 ? 29 : 24, b.fam === 2 ? 11 : b.fam === 3 ? 29 : 24, 0, parapet / 1.5);
      const ex = dx / len, ez = dz / len;
      const ledge = (y, h, out) => { const x0 = ax - ex * out * .6, z0_ = az - ez * out * .6, x1 = bx + ex * out * .6, z1 = bz + ez * out * .6, o = nx * out, q = nz * out, c = C(24, 24), U = len / 3;
        W.quad([x0 + o, y, z0_ + q], [x0 + o, y + h, z0_ + q], [x1 + o, y + h, z1 + q], [x1 + o, y, z1 + q], c, [U, 0, U, h, 0, h, 0, 0]);
        W.quad([x0, y + h, z0_], [x1, y + h, z1], [x1 + o, y + h, z1 + q], [x0 + o, y + h, z0_ + q], c, [0, 0, U, 0, U, .3, 0, .3]);
        W.quad([x0, y, z0_], [x0 + o, y, z0_ + q], [x1 + o, y, z1 + q], [x1, y, z1], c, [0, 0, 0, .3, U, .3, U, 0]); };
      if (cornice && len > 1.2) { ledge(yt + parapet - .42, .42, .42); if (floors > 1) ledge(yg - .14, .28, .26); if (b.fam === 0 && street) ledge(y0, Math.max(.3, gy - y0 + .28), .09); if (topL >= 0 && street && seed % 3) ledge(yt - F.fh - .1, .16, .15); }
      else if (b.fam === 1 && floors > 1 && street) ledge(yg - .08, .18, .18);
      if (!street || small) continue;
      if (b.fam === 0 && len > 5) {
        const post = (t, w, y1, y2, o) => { const cx = ax + dx * t, cz = az + dz * t, x0 = cx - ex * w, z0_ = cz - ez * w, x1 = cx + ex * w, z1 = cz + ez * w, X = nx * o, Z = nz * o, c = C(24, 24), v = (y2 - y1) / 3;
          W.quad([x0 + X, y1, z0_ + Z], [x0 + X, y2, z0_ + Z], [x1 + X, y2, z1 + Z], [x1 + X, y1, z1 + Z], c, [.3, 0, .3, v, 0, v, 0, 0]);
          W.quad([x0, y1, z0_], [x0, y2, z0_], [x0 + X, y2, z0_ + Z], [x0 + X, y1, z0_ + Z], c, [.1, 0, .1, v, 0, v, 0, 0]); W.quad([x1 + X, y1, z1 + Z], [x1 + X, y2, z1 + Z], [x1, y2, z1], [x1, y1, z1], c, [.1, 0, .1, v, 0, v, 0, 0]); };
        if (floors > 1 && seed % 5 < 2) { post(.34 / len, .32, yg, yt, .09); post(1 - .34 / len, .32, yg, yt, .09); if (bays > 7 && bays % 2 === 0) post(.5, .3, yg, yt, .09); }
        /* a raised attic over the middle of the front */
        if (len > 13 && seed % 7 < 3) { const w = Math.min(bw * (bays % 2 ? 1.5 : 1), len / 4), cx = mx - nx * .22, cz = mz - nz * .22, h = .55 + (seed % 3) * .2, y = yt + parapet;
          W.box(cx, y + h / 2, cz, ex, ez, w, h / 2, .24, C(24, 24), 1);
          if (seed % 2) { const g = (o, s) => { const a = [mx - ex * w * s + nx * o, y + h, mz - ez * w * s + nz * o], q = [mx + ex * w * s + nx * o, y + h, mz + ez * w * s + nz * o], t = [mx + nx * o, y + h + w * .42, mz + nz * o]; W.quad(q, a, t, t, C(24, 24), [0, 0, 1, 0, .5, .4, .5, .4]); }; g(.02, 1); g(-.46, -1); const L = [mx - ex * w, y + h, mz - ez * w], Rr = [mx + ex * w, y + h, mz + ez * w], T = [mx, y + h + w * .42, mz], e2 = (p, o) => [p[0] + nx * o, p[1], p[2] + nz * o], c = C(24, 24); face(W, e2(L, .1), e2(T, .1), e2(T, -.5), e2(L, -.5), c, [0, 0, 1, 0, 1, .3, 0, .3], 0, 1, 0); face(W, e2(T, .1), e2(Rr, .1), e2(Rr, -.5), e2(T, -.5), c, [0, 0, 1, 0, 1, .3, 0, .3], 0, 1, 0); } }
      }
      /* real depth near the player: frames, balconies, awnings, signs */
      const yaw = Math.atan2(nx, nz);
      for (let j = 0; j < bays; j++) {
        const t = (j + .5) / bays, x = bx - dx * t, z = bz - dz * t;
        for (let f = floors === 1 ? 0 : 1; f < floors; f++) {
          const alt = altBay(seed, j + E.off, floors === 1 ? 0 : f - 1, b.fam), layer = topL >= 0 && f === floors - 1 ? topL : variant[alt ? 1 : 0], w = WIN[layer]; if (!w || (floors === 1 && shop)) continue;
          const fh = floors === 1 ? H : F.fh, fy = floors === 1 ? hi : yg + (f - 1) * F.fh, kind = w[4];
          const code = kind === 'none' || (kind === 'rect' && b.fam === 1) ? -1 : kind === 'rect' ? 0 : kind === 'arch' ? 1 : kind === 'balc' ? 2 : kind === 'sbalc' ? 3 : kind === 'sbox' ? 4 : kind === 'shebeke' ? 8 : 9;
          if (code >= 0) details.push(code, x, fy + w[2] * fh, z, yaw, (w[1] - w[0]) * bw, (w[3] - w[2]) * fh, tf);
          if (b.fam !== 2 && b.fam < 5 && r() < (b.fam === 1 ? .16 : .07)) details.push(7, x + ex * (w[1] - w[0]) * bw * .62, fy + .5, z + ez * (w[1] - w[0]) * bw * .62, yaw, .8, .55, 0);
        }
        if (shop) { if (r() < .5) details.push(5, x, hi + 2.95, z, yaw, bw * .92, .7, (seed + j) % 6); }
      }
      if (shop) { const k = Math.max(1, Math.round(len / 3.2)); for (let q = 0; q < k; q++) { const t = (q + .5) / k; spill(ax + dx * t + nx * .7, az + dz * t + nz * .7); } }
      if (shop) details.push(6, mx, hi + 3.3, mz, yaw, Math.min(len * .8, 5.2), .72, (seed * 3 + i) % 16);
      }
    }
  }
  /* roof */
  if (pitched) {
    const p = ring0, X = i => p[(i & 3) * 2], Z = i => p[(i & 3) * 2 + 1], l01 = Math.hypot(X(1) - X(0), Z(1) - Z(0)), l12 = Math.hypot(X(2) - X(1), Z(2) - Z(1)), s = l01 > l12 ? 1 : 0, short = Math.min(l01, l12), long = Math.max(l01, l12);
    const rise = Math.min(2.6, short * .28), inset = Math.min(.45, short * .5 / (long || 1)), y = yt + parapet0;
    const m1 = [(X(s) + X(s + 1)) / 2, (Z(s) + Z(s + 1)) / 2], m2 = [(X(s + 2) + X(s + 3)) / 2, (Z(s + 2) + Z(s + 3)) / 2];
    const R1 = [m1[0] + (m2[0] - m1[0]) * inset, y + rise, m1[1] + (m2[1] - m1[1]) * inset], R2 = [m2[0] + (m1[0] - m2[0]) * inset, y + rise, m2[1] + (m1[1] - m2[1]) * inset];
    const layer = b.seed % 3 === 0 ? 28 : 27, c = [layer, layer, b.seed, (b.seed % 8) + 48], P = i => [X(i), y, Z(i)];
    const face = (a, q, d, e) => { const u = [q[0] - a[0], q[2] - a[2]], v = [e[0] - a[0], e[2] - a[2]]; const up = u[1] * v[0] - u[0] * v[1] > 0; const L = Math.hypot(u[0], u[1]) / 2; if (up) W.quad(a, q, d, e, c, [0, 0, L, 0, L, 1.6, 0, 1.6]); else W.quad(q, a, e, d, c, [0, 0, L, 0, L, 1.6, 0, 1.6]); };
    face(P(s), P(s + 1), R1, R1); face(P(s + 1), P(s + 2), R2, R1); face(P(s + 2), P(s + 3), R2, R2); face(P(s + 3), P(s), R1, R2);
  } else {
    const y = yt + .02, layer = 26, c = [layer, layer, b.seed, (b.seed % 8) + 48]; let nv = 0; const at = []; for (const p of b.rings) for (let i = 0; i < p.length; i += 2) { at.push(p[i], p[i + 1]); nv++; }
    W.room(nv, b.tris.length); const k = W.n; for (let i = 0; i < nv; i++) W.v(at[i * 2], y, at[i * 2 + 1], 0, 1, 0, c[0], c[1], c[2], c[3], at[i * 2] / 5, at[i * 2 + 1] / 5);
    for (let i = 0; i < b.tris.length; i += 3) { const a = b.tris[i], d = b.tris[i + 1], e = b.tris[i + 2], up = (at[d * 2 + 1] - at[a * 2 + 1]) * (at[e * 2] - at[a * 2]) - (at[d * 2] - at[a * 2]) * (at[e * 2 + 1] - at[a * 2 + 1]) > 0; W.tri(k + a, k + (up ? d : e), k + (up ? e : d)); }
    /* roofs: stair heads, water tanks, aerials and dishes, only where the roof really is */
    const inside = (x, z) => { let k = false; for (let i = 0, j = ring0.length - 2; i < ring0.length; j = i, i += 2) if ((ring0[i + 1] > z) !== (ring0[j + 1] > z) && x < (ring0[j] - ring0[i]) * (z - ring0[i + 1]) / (ring0[j + 1] - ring0[i + 1]) + ring0[i]) k = !k; return k; };
    let area = 0, cx = 0, cz = 0; for (let i = 0, n = ring0.length; i < n; i += 2) { const k = (i + 2) % n, q = ring0[i] * ring0[k + 1] - ring0[k] * ring0[i + 1]; area += q; } area = Math.abs(area) / 2; for (let i = 0; i < ring0.length; i += 2) { cx += ring0[i]; cz += ring0[i + 1]; } cx /= ring0.length / 2; cz /= ring0.length / 2;
    let bl = 0, ux = 1, uz = 0; for (let i = 0, n = ring0.length; i < n; i += 2) { const k = (i + 2) % n, dx = ring0[k] - ring0[i], dz = ring0[k + 1] - ring0[i + 1], l = Math.hypot(dx, dz); if (l > bl) { bl = l; ux = dx / l; uz = dz / l; } }
    if ((b.fam === 2 || b.fam === 5) && floors > 7 && inside(cx, cz)) crown(W, cx, cz, ux, uz, yt, Math.sqrt(area), b);
    const nb = ring0.length < 8 || b.fam === 6 || area < 70 ? 0 : b.fam === 3 ? (r() < .3 ? 1 : 0) : Math.min(5, 1 + (area / 160 | 0));
    for (let q = 0; q < nb; q++) { const i = (r() * ring0.length / 2 | 0) * 2, t = .3 + r() * .5, x = cx + (ring0[i] - cx) * t, z = cz + (ring0[i + 1] - cz) * t, kind = b.fam === 3 ? 1 : r() * 4 | 0; if (!inside(x, z) || !inside(x + ux * 2, z + uz * 2) || !inside(x - ux * 2, z - uz * 2)) continue;
      if (kind === 0) W.box(x, yt + 1.25, z, ux, uz, 1.7, 1.25, 1.3, C(24, 24), 1);
      else if (kind === 1) { W.box(x, yt + .35, z, ux, uz, .45, .35, .4, [24, 24, b.seed, 55], 1); W.box(x, yt + 1.2, z, ux, uz, .75, .5, .55, [24, 24, b.seed, r() < .5 ? 50 : 58], 1); }
      else if (kind === 2) { const h = 1.6 + r() * 1.8; W.box(x, yt + h, z, ux, uz, .03, h, .03, [24, 24, b.seed, 255]); for (const y of [.75, .9, 1]) W.box(x, yt + h * 2 * y, z, uz, -ux, .5 * (1.5 - y), .02, .02, [24, 24, b.seed, 255]); }
      else W.box(x, yt + .5, z, ux, uz, .9 + r(), .5, .5 + r() * .5, [24, 24, b.seed, 51], 1);
    }
    /* a corner turret with a small zinc dome, as on the oil-boom houses */
    if (b.fam === 0 && floors >= 3 && b.seed % 4 === 2) for (const [i, k] of corners) { const nx_ = corners.find(q => q[0] === k); if (!nx_) continue; const j = nx_[1], ax = ring0[i] - ring0[k], az = ring0[i + 1] - ring0[k + 1], bx = ring0[j] - ring0[k], bz = ring0[j + 1] - ring0[k + 1], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); if (Math.abs((ax * bx + az * bz) / la / lb) > .5 || Math.min(la, lb) < 8) continue;
      const R = 1.75, tx = ring0[k] + (ax / la + bx / lb) * 1.7, tz = ring0[k + 1] + (az / la + bz / lb) * 1.7; if (!inside(tx, tz)) continue; turret(W, tx, tz, yt, R, C(24, 24), [28, 28, b.seed, 49]); break; }
  }
}

function turret(W, x, z, y, R, wall, zinc) {
  const n = 10, ring = [[R, 0], [R, 2.3], [R + .28, 2.4], [R + .28, 2.65], [R * .98, 2.75], [R * .93, 3.35], [R * .74, 4.05], [R * .42, 4.6], [.12, 4.95], [.06, 6.1]];
  for (let q = 0; q < ring.length - 1; q++) { const [r0, h0] = ring[q], [r1, h1] = ring[q + 1]; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, d = (i + 1) / n * 6.2832, p = (r, h, t) => [x + Math.cos(t) * r, y + h, z + Math.sin(t) * r], m = (a + d) / 2; face(W, p(r0, h0, a), p(r1, h1, a), p(r1, h1, d), p(r0, h0, d), q < 3 ? wall : zinc, [0, h0 / 3, 0, h1 / 3, .3, h1 / 3, .3, h0 / 3], Math.cos(m), .4, Math.sin(m)); } }
}
/* plant floor and crown of a tower: a set-back storey, sometimes two, with a mast */
function crown(W, cx, cz, ux, uz, y, s, b) {
  const k = b.seed % 4, c = b.fam === 2 ? [38, 38, b.seed, (b.seed >> 3) % 8 + 16] : [24, 24, b.seed, (b.seed >> 3) % 8 + 40], w = s * .3, d = s * .22;
  W.box(cx, y + 1.9, cz, ux, uz, w, 1.9, d, c, 1); if (k === 1) W.box(cx, y + 5.2, cz, ux, uz, w * .6, 1.5, d * .7, c, 1); if (k === 2) W.box(cx + ux * w * .3, y + 8, cz + uz * w * .3, ux, uz, .09, 4.4, .09, [24, 24, b.seed, 255]); if (k === 3) W.box(cx - ux * w * .4, y + 4.8, cz - uz * w * .4, ux, uz, w * .35, 1.1, d * .8, [24, 24, b.seed, 51], 1);
}

/* ----- far view: one low-cost box per larger building, per square kilometre ----- */
const signed = p => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n; a += p[i] * p[k + 1] - p[k] * p[i + 1]; } return a; };
/* drop the small steps of an outline */
function thin(p) { let q = Array.from(p); for (let pass = 0; pass < 3; pass++) for (let i = 0; i < q.length && q.length > 8; i += 2) { const n = q.length, a = (i + n - 2) % n, c = (i + 2) % n, dx = q[c] - q[a], dz = q[c + 1] - q[a + 1], l = Math.hypot(dx, dz) || 1; if (Math.abs((q[i] - q[a]) * dz - (q[i + 1] - q[a + 1]) * dx) / l < 1.6) { q.splice(i, 2); i -= 2; } } return q; }
function buildFar() {
  const M = MAP.meta, chunks = new Map();
  for (let tz = 0; tz < M.nz; tz++) for (let tx = 0; tx < M.nx; tx++) for (const b of buildings(tx, tz)) {
    if (W_.replaced.has(b.hid)) continue; const p = b.rings[0]; let area = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n; area += p[i] * p[k + 1] - p[k] * p[i + 1]; } area = Math.abs(area) / 2;
    if (area < 190 && b.h < 15) continue;
    let best = 0, bl = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n, l = Math.hypot(p[k] - p[i], p[k + 1] - p[i + 1]); if (l > bl) { bl = l; best = Math.atan2(p[k + 1] - p[i + 1], p[k] - p[i]); } }
    const ax = Math.cos(best), az = Math.sin(best); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = 0; i < p.length; i += 2) { const u = p[i] * ax + p[i + 1] * az, v = -p[i] * az + p[i + 1] * ax; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const fill = Math.min(1, Math.sqrt(area / Math.max(1, (u1 - u0) * (v1 - v0))) * 1.05), cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, hu = (u1 - u0) / 2 * fill, hv = (v1 - v0) / 2 * fill, cx = cu * ax - cv * az, cz = cu * az + cv * ax;
    const key = (Math.floor(tx / 4) * 1000) + Math.floor(tz / 4); let g = chunks.get(key); if (!g) chunks.set(key, g = new Geo(true));
    const F = FAM[b.fam], variant = F.up[b.seed % F.up.length], y0 = groundH(cx, cz) - 1.5, y1 = y0 + b.h + 1.8, floors = b.h / F.fh;
    const P = (s, t) => [cx + ax * hu * s - az * hv * t, cz + az * hu * s + ax * hv * t];
    const c = [variant[0], variant[1], b.seed, facadeTint(b.fam, b.seed)], Q = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    const boxy = area / Math.max(1, (u1 - u0) * (v1 - v0)) > .74 || area < 1100, ringF = boxy ? null : thin(p), sg = ringF ? Math.sign(signed(ringF)) || 1 : 0, L = ringF ? ringF.length / 2 : 4;
    for (let i = 0; i < L; i++) { const j = (i + 1) % L, a = boxy ? Q[i] : [ringF[i * 2], ringF[i * 2 + 1]], d = boxy ? Q[j] : [ringF[j * 2], ringF[j * 2 + 1]], len = Math.hypot(d[0] - a[0], d[1] - a[1]), bays = Math.max(1, Math.round(len / F.bay)), o = bayOff(bays), uv = [bays + o, -.3, bays + o, floors, o, floors, o, -.3], A = [a[0], y0, a[1]], B = [a[0], y1, a[1]], D = [d[0], y1, d[1]], E = [d[0], y0, d[1]];
      if (boxy) g.quad(A, B, D, E, c, uv); else { const nx = (d[1] - a[1]) / len * sg, nz = -(d[0] - a[0]) / len * sg; face(g, A, B, D, E, c, uv, nx, 0, nz); } }
    if (b.h > 26 && (b.fam === 2 || b.fam === 5)) crown(g, cx, cz, ax, az, y1, Math.sqrt(area), b);
    const rc = [26, 26, b.seed, (b.seed % 8) + 48]; if (!boxy) { const nv = p.length / 2, q = b.rings.reduce((n, r) => n + r.length / 2, 0); g.room(q, b.tris.length); const k = g.n, at = []; for (const r of b.rings) for (const v of r) at.push(v); for (let i = 0; i < q; i++) g.v(at[i * 2], y1, at[i * 2 + 1], 0, 1, 0, rc[0], rc[1], rc[2], rc[3], at[i * 2] / 5, at[i * 2 + 1] / 5); for (let i = 0; i < b.tris.length; i += 3) { const a = b.tris[i], d = b.tris[i + 1], e = b.tris[i + 2], up = (at[d * 2 + 1] - at[a * 2 + 1]) * (at[e * 2] - at[a * 2]) - (at[d * 2] - at[a * 2]) * (at[e * 2 + 1] - at[a * 2 + 1]) > 0; g.tri(k + a, k + (up ? d : e), k + (up ? e : d)); } } else g.quad([Q[0][0], y1, Q[0][1]], [Q[3][0], y1, Q[3][1]], [Q[2][0], y1, Q[2][1]], [Q[1][0], y1, Q[1][1]], rc, [0, 0, 1, 0, 1, 1, 0, 1]);
  }
  if (M.az) return azFar(chunks);
  /* far ground: 32 m grid coloured by land type */
  const step = 32, nx = M.nx * 8, nz = M.nz * 8, P = new Float32Array((nx + 1) * (nz + 1) * 3), Nn = new Float32Array(P.length), C = new Uint8Array((nx + 1) * (nz + 1) * 3), T = new Uint8Array(64 * 64), cols = [[128, 114, 96], [78, 96, 48], [160, 146, 124], [0, 0, 0], [140, 118, 90], [80, 110, 70], [150, 128, 96], [156, 138, 112], [120, 92, 62]];
  const water = new Uint8Array((nx + 1) * (nz + 1));
  for (let tz = 0; tz < M.nz; tz++) for (let tx = 0; tx < M.nx; tx++) {
    T.fill(0); const ox = (M.tx0 + tx) * M.tile, oz = (M.tz0 + tz) * M.tile; for (const a of areas(tx, tz)) if (a.type < 20) fillPoly(T, 64, a.rings, ox, oz, 4, a.type);
    for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { const k = (tz * 8 + j) * (nx + 1) + tx * 8 + i, t = T[Math.min(63, j * 8) * 64 + Math.min(63, i * 8)]; const c = cols[t] || cols[0], n = ((i * 7 + j * 13 + tx * 5 + tz * 3) % 9) * 3 - 12; C.set([clamp(c[0] + n, 0, 255), clamp(c[1] + n, 0, 255), clamp(c[2] + n, 0, 255)], k * 3); water[k] = t === 3 ? 1 : 0; }
  }
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = MAP.x0 + i * step, z = MAP.z0 + j * step, k = j * (nx + 1) + i, gx = (groundH(x + 32, z) - groundH(x - 32, z)) / 64, gz = (groundH(x, z + 32) - groundH(x, z - 32)) / 64, l = Math.hypot(gx, 1, gz); P.set([x, water[k] ? -4 : groundH(x, z) - .4, z], k * 3); Nn.set([-gx / l, 1 / l, -gz / l], k * 3); }
  const I = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; if (water[a] && water[a + 1] && water[a + nx + 1] && water[a + nx + 2]) continue; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  return { ground: { P, N: Nn, C, I: new Uint32Array(I) }, chunks: [...chunks.values()].map(g => g.out()).filter(Boolean) };
}

onmessage = ev => {
  const m = ev.data;
  if (m.type === 'init') { init(m); postMessage({ type: 'ready' }); return; }
  if (m.type === 'region') { azRegion(m.text).then(r => postMessage(r, r.tr), e => postMessage({ type: 'fail', message: String(e && e.message || e) })); return; }
  const r = m.type === 'far' ? buildFar() : buildTile(m.tx, m.tz, m.res); r.type = m.type; r.key = m.key; r.gen = m.gen;
  const tr = [], walk = o => { if (ArrayBuffer.isView(o)) tr.push(o.buffer); else if (o && typeof o === 'object') for (const k in o) walk(o[k]); }; walk(r); postMessage(r, tr);
};
/* ---------- the country map in the tile worker: land cover, roadside things, planting ---------- */
const AZ_ = { cov: null, w: 0, h: 0, ox: 0, oz: 0 };
const azH = (a, b) => { let t = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
/* land cover under a point; the lookup is bent by slow waves so the 32 m cells never show */
function azCov(x0, z0) {
  const x = x0 + AZ_.ox, z = z0 + AZ_.oz;
  const wx = x + 11 * Math.sin(z * .037 + 1.3) + 6 * Math.sin(z * .093 + x * .021) + 2.4 * Math.sin(z * .31 + x * .17), wz = z + 11 * Math.sin(x * .034 + 4.1) + 6 * Math.sin(x * .087 - z * .025) + 2.4 * Math.sin(x * .29 - z * .19);
  const i = clamp((wx - AZ_.ox - MAP.x0) / 32 | 0, 0, AZ_.w - 1), j = clamp((wz - AZ_.oz - MAP.z0) / 32 | 0, 0, AZ_.h - 1); return AZ_.cov[j * AZ_.w + i];
}
function azGround(type, N, ox, oz, px) {
  for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { let c = azCov(ox + (i + 1) * px, oz + (j + 1) * px); if (c === 1) c = 17; const k = j * N + i; type[k] = c; if (i + 1 < N) type[k + 1] = c; if (j + 1 < N) { type[k + N] = c; if (i + 1 < N) type[k + N + 1] = c; } }
}
/* things by the road and on the land: [kind, x, y, z, yaw, extra] */
function azProps(tx, tz, ox, oz, N, px, T, edges, sample, road, pave, type, flat, bars, props, at) {
  const out = [], M = MAP.meta, inside = (x, z) => x >= ox && x < ox + T && z >= oz && z < oz + T, A = {}, B = {}, B4 = new Uint8Array(64 * 64); for (const b of buildings(tx, tz)) fillPoly(B4, 64, b.rings, ox, oz, 4, 1);
  const built = (x, z) => { const i = (x - ox) / 4 | 0, j = (z - oz) / 4 | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < 64 && v < 64 && B4[v * 64 + u]) return true; } return false; };
  const box = (cx, cy, cz, ax, az, hl, hh, hw, c) => { const X = -az, Z = ax, p = (s, t, u) => [cx + ax * hl * s + X * hw * u, cy + hh * t, cz + az * hl * s + Z * hw * u]; flat.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), c); flat.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), c); flat.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), c); };
  const conc = [168, 162, 150, 255], conc2 = [196, 190, 176, 255], steel = [150, 154, 158, 255], wire = [44, 42, 42, 255];
  const both = (ax, az, bx, bz, h) => bars.push(ax, az, bx, bz, h);   /* one line with a half thickness */
  for (const e of edges) {
    if (e.pv > 0 || e.cls > 4) continue; const g0 = W_.deg[e.a] > 2 ? W_.nodeW[e.a] / 2 + 15 : 0, g1 = W_.deg[e.b] > 2 ? W_.nodeW[e.b] / 2 + 15 : 0, deckY = (x, z, off) => groundH(x, z) + off;
    /* at a sharp fork the other road still runs beside this one: no wall and no rail in its lanes */
    const fork = edges.filter(q => q !== e && !(q.pv > 0) && (q.a === e.a || q.a === e.b || q.b === e.a || q.b === e.b) && (W_.deg[e.a] > 2 || W_.deg[e.b] > 2)), onFork = (x, z, m) => fork.some(q => { const w2 = (q.w / 2 + m) ** 2; for (let i = 0; i + 1 < q.s.length; i++) { const ax = q.p[i * 2], az = q.p[i * 2 + 1], ex = q.p[i * 2 + 2] - ax, ez = q.p[i * 2 + 3] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); if ((ax + ex * t - x) ** 2 + (az + ez * t - z) ** 2 < w2) return true; } return false; });
    /* middle barrier of the four-lane roads */
    if (e.w >= 16) { const n = Math.max(1, Math.round((e.len - g0 - g1) / 8)), d = (e.len - g0 - g1) / n; if (d > 2) for (let k = 0; k < n; k++) { at(e, g0 + d * (k + .5), A); if (!inside(A.x, A.z) || fork.length && onFork(A.x, A.z, 5)) continue; at(e, g0 + d * k, A); at(e, g0 + d * (k + 1), B);
        const l = Math.hypot(B.x - A.x, B.z - A.z) || 1, nx = -(B.z - A.z) / l, nz = (B.x - A.x) / l, ya = deckY(A.x, A.z, A.off), yb = deckY(B.x, B.z, B.off), P = (q, y, s, h) => [q.x + nx * s, y + h, q.z + nz * s];
        for (const s of [1, -1]) { const f = (h0, r0, h1, r1, c) => s > 0 ? flat.quad(P(B, yb, r0, h0), P(A, ya, r0, h0), P(A, ya, r1, h1), P(B, yb, r1, h1), c) : flat.quad(P(A, ya, -r0, h0), P(B, yb, -r0, h0), P(B, yb, -r1, h1), P(A, ya, -r1, h1), c); f(-.1, .32, .28, .22, conc); f(.28, .22, .86, .10, conc); }
        flat.quad(P(A, ya, .10, .86), P(B, yb, .10, .86), P(B, yb, -.10, .86), P(A, ya, -.10, .86), conc2); both(A.x, A.z, B.x, B.z, .34); } }
    /* steel rail where the ground falls away, and before and after bridges */
    for (const sd of [1, -1]) { const o = sd * (e.w / 2 + .75); let run = false; for (let s = Math.max(6, g0); s + 4 <= e.len - Math.max(6, g1); s += 4) { at(e, s + 2, A); const mx = A.x - A.dz * o, mz = A.z + A.dx * o, fall = groundH(A.x, A.z) - groundH(A.x - A.dz * (o + sd * 15), A.z + A.dx * (o + sd * 15)); if (!e.off && fall < 2.3) continue; if (e.off) continue; if (!inside(mx, mz) || sample(road, mx, mz) < .35 || fork.length && onFork(mx, mz, 1.2)) continue;
        at(e, s, A); at(e, s + 4, B); const ax = A.x - A.dz * o, az = A.z + A.dx * o, bx = B.x - B.dz * o, bz = B.z + B.dx * o, y = (groundH(ax, az) + groundH(bx, bz)) / 2, l = Math.hypot(bx - ax, bz - az) || 1; box((ax + bx) / 2, y + .62, (az + bz) / 2, (bx - ax) / l, (bz - az) / l, l / 2, .15, .05, steel); box(ax, y + .3, az, (bx - ax) / l, (bz - az) / l, .05, .34, .05, steel); both(ax, az, bx, bz, .12); } }
    if (e.off) continue;
    for (let s = 25; s < e.len - 10; s += 50) for (const sd of [1, -1]) { at(e, s, A); const o = sd * (e.w / 2 + 1.25), x = A.x - A.dz * o, z = A.z + A.dx * o; if (inside(x, z) && sample(road, x, z) > .8) out.push(31, x, groundH(x, z), z, Math.atan2(A.dx, A.dz) + (sd < 0 ? Math.PI : 0), 0); }
    /* power line on one side of the main roads */
    if (e.cls <= 1 && e.len > 60) { const n = Math.max(1, Math.round(e.len / 58)), d = e.len / n, o = -(e.w / 2 + 25), pt = (s, q) => { at(e, s, q); return [q.x - q.dz * o, q.z + q.dx * o]; };
      const ok = (x, z) => { const c = azCov(x, z); return c !== 0 && groundH(x, z) > 1.2; };
      for (let k = 0; k <= n; k++) { const [x, z] = pt(Math.min(e.len, d * k), A), yaw = Math.atan2(A.dx, A.dz), y = groundH(x, z); if (!ok(x, z)) continue; if (k < n && inside(x, z) && !built(x, z)) out.push(32, x, y, z, yaw, 0);
        if (k === n) continue; const [x1, z1] = pt(Math.min(e.len, d * (k + 1)), B); if (!ok(x1, z1) || !inside((x + x1) / 2, (z + z1) / 2)) continue; const y1 = groundH(x1, z1), l = Math.hypot(x1 - x, z1 - z) || 1; if (l > 90) continue; const nx = -(z1 - z) / l, nz = (x1 - x) / l;
        for (const w of [-1.15, 0, 1.15]) for (let q = 0; q < 4; q++) { const a = q / 4, b = (q + 1) / 4, sag = t => -1.5 * 4 * t * (1 - t), f = t => [x + (x1 - x) * t + nx * w, y + (y1 - y) * t + (w ? 8.35 : 9.0) + sag(t), z + (z1 - z) * t + nz * w], p = f(a), r = f(b); flat.quad([p[0], p[1] - .025, p[2]], [r[0], r[1] - .025, r[2]], [r[0], r[1] + .025, r[2]], [p[0], p[1] + .025, p[2]], wire); flat.quad([r[0], r[1] - .025, r[2]], [p[0], p[1] - .025, p[2]], [p[0], p[1] + .025, p[2]], [r[0], r[1] + .025, r[2]], wire); } } }
    /* rows of trees along the green stretches */
    if (azH(e.id, 7) < .5) { const kind = (M.med ? [1, 1, 4, 2, 1] : [3, 3, 4, 2])[azH(e.id, 9) * (M.med ? 5 : 4) | 0]; for (let s = 9; s < e.len - 9; s += 12.5) for (const sd of [1, -1]) { at(e, s, A); const o = sd * (e.w / 2 + 6.5), x = A.x - A.dz * o, z = A.z + A.dx * o; if (!inside(x, z) || sample(road, x, z) < 4 || sample(type, x, z) === 10 || built(x, z) || azH((x + AZ_.ox) * 8, (z + AZ_.oz) * 8) < .12) continue; const c = azCov(x, z); if (c !== 11 && c !== 17 && c !== 1 && c !== 12) continue; props.push(kind, x, groundH(x, z), z, azH(x + AZ_.ox, z + AZ_.oz) * 6.28, azH(z + AZ_.oz, x + AZ_.ox) * 255 | 0); } }
  }
  /* nothing grows through a bridge */
  const dk = []; for (const e of edges) if (e.off) for (let i = 0; i + 1 < e.s.length; i++) dk.push(e.p[i * 2], e.p[i * 2 + 1], e.p[i * 2 + 2], e.p[i * 2 + 3], e.w / 2 + 5); const under = (x, z) => { for (let q = 0; q < dk.length; q += 5) { const ex = dk[q + 2] - dk[q], ez = dk[q + 3] - dk[q + 1], t = clamp(((x - dk[q]) * ex + (z - dk[q + 1]) * ez) / (ex * ex + ez * ez || 1), 0, 1); if ((dk[q] + ex * t - x) ** 2 + (dk[q + 1] + ez * t - z) ** 2 < dk[q + 4] ** 2) return true; } return false; };
  if (dk.length) for (let q = props.length - 6; q >= 0; q -= 6) if (props[q] <= 5 && under(props[q + 1], props[q + 3])) props.splice(q, 6);
  const SI = (M.sights || []).filter(q => Math.abs(q[3] - ox - T / 2) < T / 2 + q[6] + 20 && Math.abs(q[4] - oz - T / 2) < T / 2 + q[6] + 20);
  /* lakes close to this tile: [level, rings]: reeds, stones and low bushes along the water */
  const LK_ = (M.lakes || []).filter(q => { const R = q[2][0]; let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = 0; i < R.length; i += 2) { a = Math.min(a, R[i]); b = Math.max(b, R[i]); e = Math.min(e, R[i + 1]); f = Math.max(f, R[i + 1]); } return a < ox + T + 40 && b > ox - 40 && e < oz + T + 40 && f > oz - 40; }), shoreD = (x, z, R) => { let d = 1e9; for (let i = 0, n = R.length, k = n - 2; i < n; k = i, i += 2) { const ex = R[i] - R[k], ez = R[i + 1] - R[k + 1], t = clamp(((x - R[k]) * ex + (z - R[k + 1]) * ez) / (ex * ex + ez * ez || 1), 0, 1); d = Math.min(d, (R[k] + ex * t - x) ** 2 + (R[k + 1] + ez * t - z) ** 2); } return Math.sqrt(d); };
  if (LK_.length) for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const g6 = T / 40, x = ox + (i + .5) * g6 + (azH(i * 7 + tx * 40, j + tz * 40) - .5) * 5, z = oz + (j + .5) * g6 + (azH(j * 5 + tz * 40, i + tx * 40) - .5) * 5, y = groundH(x, z); for (const [, lv, rg] of LK_) { const dh = y - lv; if (dh < -.6 || dh > 3) continue; const d = shoreD(x, z, rg[0]); if (d > 30) continue; const r = azH(x * 3 + AZ_.ox, z * 3 + AZ_.oz), rd = sample(road, x, z); if (rd < 5 || built(x, z) || dk.length && under(x, z) || SI.some(q => Math.hypot(q[3] - x, q[4] - z) < q[6] + 3)) break; const patch = azH(Math.floor((x + AZ_.ox) / 34), Math.floor((z + AZ_.oz) / 34)), yaw = r * 6.28, ex = r * 977 % 1 * 255 | 0;
    if (dh < .75 && patch < .55 && r < .72) out.push(38, x, y, z, yaw, ex); else if (dh > 0 && r > .93) out.push(35, x, y - .15, z, yaw, ex); else if (dh > .3 && r > .74 && r < .86) out.push(37, x, y, z, yaw, ex); break; } }
  /* planting on a jittered 16 m grid */
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const X = M.tx0 * 16 + tx * 16 + i + AZ_.ox / 16, Z = M.tz0 * 16 + tz * 16 + j + AZ_.oz / 16, r = azH(X, Z), x = ox + (i + .15 + .7 * azH(X + 91, Z)) * 16, z = oz + (j + .15 + .7 * azH(X, Z + 57)) * 16, c = azCov(x, z); if (c === 0 || c === 14 || SI.some(q => Math.hypot(q[3] - x, q[4] - z) < q[6] + 9)) continue; const y = groundH(x, z); if (y < 1) continue;
    const rd = sample(road, x, z), ty = sample(type, x, z); if (rd < 4.5 || ty === 10 || ty === 18 || built(x, z) || dk.length && under(x, z)) continue; const q = azH(X * 3 + 1, Z * 5 + 2), yaw = q * 6.28, ex = q * 255 | 0, high = y > 150;
    if (M.med && c !== 12 && y < 26 && r > .90 && r < .955 && c !== 13 && c !== 15) { props.push(q < .45 ? 1 : q < .75 ? 4 : 2, x, y, z, yaw, ex); continue; }
    if (c === 12) { if (r < .9) { if (rd > 7.9) out.push(high ? 36 : 30, x, y, z, yaw, ex); else props.push(high ? 2 : 3, x, y, z, yaw, ex); } }
    else if (c === 1 || c === 17) { if (r < .10) props.push(q < .6 ? 3 : 2, x, y, z, yaw, ex); else if (r < .26) out.push(37, x, y, z, yaw, ex); else if (r > .994) out.push(34, x, y, z, yaw, ex); }
    else if (c === 9) { if (r < .30) out.push(37, x, y, z, yaw, ex); else if (r < .315) props.push(3, x, y, z, yaw, ex); else if (r > .995) out.push(34, x, y, z, yaw, ex); else if (r > .97) out.push(35, x, y - .1, z, yaw, ex); }
    else if (c === 16) { if (r < .16) out.push(37, x, y, z, yaw, ex); else if (r > .94) out.push(35, x, y - .1, z, yaw, ex); }
    else if (c === 11) { if (r < .012) props.push(3, x, y, z, yaw, ex); else if (r > .975) out.push(33, x, y, z, yaw, ex); }
    else if (c === 13) { if (r < .3) out.push(35, x, y - .2, z, yaw, ex | 128); }
  }
  return new Float32Array(out);
}
/* the whole country at a distance: 64 m ground in squares of 2 km, and the main roads as ribbons */
function azFar(chunks) {
  const M = MAP.meta, S = 8, st = 64, n = S * 4, grounds = [];
  for (let cz = 0; cz < M.nz / S; cz++) for (let cx = 0; cx < M.nx / S; cx++) {
    const nx = Math.min(n, (M.nx - cx * S) * 4), nz = Math.min(n, (M.nz - cz * S) * 4), P = new Float32Array((nx + 1) * (nz + 1) * 3), Nn = new Float32Array(P.length), I = [], x0 = MAP.x0 + cx * S * 256, z0 = MAP.z0 + cz * S * 256; let top = -9;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, k = (j * (nx + 1) + i) * 3, h = groundH(x, z), gx = (groundH(x + 40, z) - groundH(x - 40, z)) / 80, gz = (groundH(x, z + 40) - groundH(x, z - 40)) / 80, l = Math.hypot(gx, 1, gz); top = Math.max(top, h); P[k] = x; P[k + 1] = h < 1 ? h - 1.2 : h - .5; P[k + 2] = z; Nn[k] = -gx / l; Nn[k + 1] = 1 / l; Nn[k + 2] = -gz / l; }
    if (top < 0) continue; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
    grounds.push({ P, N: Nn, I: new Uint32Array(I) });
  }
  const G = new Geo(false), A = {}, B = {}; const at = (e, s, o) => { let i = 0; while (i < e.s.length - 2 && e.s[i + 1] < s) i++; const L = e.s[i + 1] - e.s[i] || 1, t = clamp((s - e.s[i]) / L, 0, 1); o.x = e.p[i * 2] + (e.p[i * 2 + 2] - e.p[i * 2]) * t; o.z = e.p[i * 2 + 1] + (e.p[i * 2 + 3] - e.p[i * 2 + 1]) * t; o.dx = (e.p[i * 2 + 2] - e.p[i * 2]) / L; o.dz = (e.p[i * 2 + 3] - e.p[i * 2 + 1]) / L; o.y = groundH(o.x, o.z) + (e.off ? e.off[i] : 0) + .05; };
  for (const e of W_.edges) { if (e.pv > 0 || e.cls > 4) continue; const k = Math.max(1, Math.round(e.len / 40)), h = e.w / 2; for (let q = 0; q < k; q++) { at(e, e.len * q / k, A); at(e, e.len * (q + 1) / k, B); G.quad([A.x - A.dz * -h, A.y, A.z + A.dx * -h], [A.x - A.dz * h, A.y, A.z + A.dx * h], [B.x - B.dz * h, B.y, B.z + B.dx * h], [B.x - B.dz * -h, B.y, B.z + B.dx * -h], [84, 82, 80, 255]); } }
  return { grounds, ribbon: G.out(), chunks: [...chunks.values()].map(g => g.out()).filter(Boolean) };
}

/* ----- a region of the country map: one packed file, unpacked here so that the page never stops for it ----- */
async function azRegion(text) {
  const s = atob(text), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  const buf = await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), B = {}; for (const n in head) B[n] = buf.slice(4 + hl + head[n][0], 4 + hl + head[n][0] + head[n][1]);
  const M = JSON.parse(new TextDecoder().decode(B.meta)), T = M.version === 2 ? azTerrain2(new Uint8Array(B.terrain), M) : azTerrain1(new Uint8Array(B.terrain), M);
  init({ meta: M, terrain: T.buffer.slice(0), cover: B.cover.slice(0), buildings: B.buildings, areas: B.areas.slice(0), points: B.points, roads: B.roads.slice(0) });
  const pic = azPictures(M), r = { type: 'region', M, T: T.buffer, cover: B.cover, roads: B.roads, areas: B.areas, mac: pic.mac.buffer, img: pic.img.buffer, shore: azShore(M).buffer }; r.tr = [r.T, r.cover, r.roads, r.areas, r.mac, r.img, r.shore]; return r;
}
function azTerrain1(b, M) { const W = M.nx * 16 + 1, H = M.nz * 16 + 1, n = W * H, T = new Int16Array(n); for (let k = 0; k < n; k++) T[k] = b[k] | b[n + k] << 8; for (let k = W; k < n; k++) T[k] += T[k - W]; for (let j = 0; j < H; j++) for (let i = 1, k = j * W + 1; i < W; i++, k++) T[k] += T[k - 1]; return T; }
/* heights every 64 m everywhere, and what is missing to the 16 m grid only for the tiles near a road */
function azTerrain2(b, M) {
  const W = M.nx * 16 + 1, H = M.nz * 16 + 1, w = M.nx * 4 + 1, h = M.nz * 4 + 1, n = w * h, c = new Int16Array(n), T = new Int16Array(W * H);
  for (let k = 0; k < n; k++) c[k] = b[k] | b[n + k] << 8; for (let j = 0; j < h; j++) for (let i = 1, k = j * w + 1; i < w; i++, k++) c[k] += c[k - 1]; for (let k = w; k < n; k++) c[k] += c[k - w];
  for (let j = 0; j < H; j++) { const a = Math.min(j >> 2, h - 2), v = j - a * 4; for (let i = 0; i < W; i++) { const q = Math.min(i >> 2, w - 2), u = i - q * 4, k = a * w + q; T[j * W + i] = ((c[k] * (4 - u) + c[k + 1] * u) * (4 - v) + (c[k + w] * (4 - u) + c[k + w + 1] * u) * v + 8) >> 4; } }
  const fm = n * 2; let o = fm + M.nx * M.nz, nf = 0; for (let k = 0; k < M.nx * M.nz; k++) nf += b[fm + k]; const hi = o + nf * 256, d = new Int16Array(256);
  for (let z = 0; z < M.nz; z++) for (let x = 0; x < M.nx; x++) { if (!b[fm + z * M.nx + x]) continue; for (let k = 0; k < 256; k++) d[k] = b[o + k] | b[hi + (o - fm - M.nx * M.nz) + k] << 8; o += 256; for (let j = 0; j < 16; j++) for (let i = 1; i < 16; i++) d[j * 16 + i] += d[j * 16 + i - 1]; for (let k = 16; k < 256; k++) d[k] += d[k - 16]; for (let j = 0; j < 16; j++) for (let i = 0, k = (z * 16 + j) * W + x * 16; i < 16; i++) T[k + i] += d[j * 16 + i]; }
  return T;
}
/* metres to the nearest shore for every 32 m cell: 128 + metres on the water, 128 - metres on land. The shore is where the ground itself comes out of the water */
function azShore(M) {
  const w = M.nx * 8, h = M.nz * 8, W = MAP.hw, Hh = MAP.hh, H = MAP.H, hu = MAP.hu, D = new Float32Array(w * h).fill(1e4), out = new Uint8Array(w * h), lv = new Float32Array(W * Hh).fill(.05), S = [];
  for (const [, y, rings] of M.lakes || []) { const R = rings.map(r => Float32Array.from(r)); let z0 = 1e9, z1 = -1e9; for (let i = 1; i < R[0].length; i += 2) { z0 = Math.min(z0, R[0][i]); z1 = Math.max(z1, R[0][i]); } const xs = [];
    for (let j = Math.max(0, Math.ceil((z0 - MAP.z0) / 16)); j <= Math.min(Hh - 1, Math.floor((z1 - MAP.z0) / 16)); j++) { const z = MAP.z0 + j * 16; xs.length = 0; for (const r of R) for (let i = 0, n = r.length, k = n - 2; i < n; k = i, i += 2) if ((r[k + 1] <= z) !== (r[i + 1] <= z)) xs.push(r[k] + (z - r[k + 1]) / (r[i + 1] - r[k + 1]) * (r[i] - r[k])); xs.sort((a, b) => a - b); for (let s = 0; s + 1 < xs.length; s += 2) for (let i = Math.max(0, Math.ceil((xs[s] - MAP.x0) / 16)); i <= Math.min(W - 1, Math.floor((xs[s + 1] - MAP.x0) / 16)); i++) lv[j * W + i] = y; } }
  const f = k => H[k] * hu - lv[k];
  for (let j = 0; j < Hh - 1; j++) for (let i = 0; i < W - 1; i++) { const k = j * W + i, a = f(k), b = f(k + 1), c = f(k + W); if (a > 40 && b > 40 && c > 40) continue; const p = []; if ((a > 0) !== (b > 0)) p.push([i + a / (a - b), j]); if ((a > 0) !== (c > 0)) p.push([i, j + a / (a - c)]); for (const q of p) S.push(q[0] * 16, q[1] * 16); }
  const R = 4; for (let q = 0; q < S.length; q += 2) { const x = S[q], z = S[q + 1], ci = x / 32 | 0, cj = z / 32 | 0; for (let j = Math.max(0, cj - R); j <= Math.min(h - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(w - 1, ci + R); i++) { const d = (i * 32 + 16 - x) ** 2 + (j * 32 + 16 - z) ** 2, k = j * w + i; if (d < D[k]) D[k] = d; } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, d = Math.min(127, Math.sqrt(D[k])); out[k] = f((j * 2 + 1) * W + i * 2 + 1) > 0 ? 128 - d : Math.min(255, 128 + d); }
  return out;
}
/* two pictures of the land in 32 m cells: the softened colours the ground is painted with, and the shaded map */
const AZPAL_ = { 0: ['#8d8270', 0], 1: ['#6f8a45', 1], 9: ['#a2935f', .45], 10: ['#5f7f86', 0], 11: ['#8f9150', .7], 12: ['#4c6433', .9], 13: ['#837b70', .1], 14: ['#c3ae84', 0], 15: ['#e9edf2', 0], 16: ['#ae9a74', .12] };
const AZMAP_ = { 0: [104, 90, 74], 1: [92, 108, 62], 9: [124, 108, 74], 10: [31, 77, 96], 11: [112, 112, 66], 12: [62, 82, 48], 13: [116, 106, 96], 14: [150, 132, 100], 15: [214, 216, 220], 16: [134, 114, 84] };
function azPictures(M) {
  const cw = M.nx * 8, ch = M.nz * 8, n = cw * ch, cov = AZ_.cov, a = new Float32Array(n * 4), mac = new Uint8Array(n * 4), img = new Uint8ClampedArray(n * 4), li = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lin = {}, enc = new Uint8Array(4097);
  for (const k in AZPAL_) { const h = hex(AZPAL_[k][0]); lin[k] = [li(h[0]), li(h[1]), li(h[2]), AZPAL_[k][1]]; } for (let i = 0; i <= 4096; i++) { const v = i / 4096; enc[i] = Math.round((v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) * 255); }
  for (let k = 0; k < n; k++) { const c = lin[cov[k]] || lin[9]; a[k * 4] = c[0]; a[k * 4 + 1] = c[1]; a[k * 4 + 2] = c[2]; a[k * 4 + 3] = c[3]; }
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) { const s = a.slice(); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const k = (j * cw + i) * 4, l = (Math.max(0, j - dy) * cw + Math.max(0, i - dx)) * 4, r = (Math.min(ch - 1, j + dy) * cw + Math.min(cw - 1, i + dx)) * 4; for (let q = 0; q < 4; q++) a[k + q] = s[k + q] * .5 + (s[l + q] + s[r + q]) * .25; } }
  for (let k = 0; k < n * 4; k += 4) { mac[k] = enc[a[k] * 4096 | 0]; mac[k + 1] = enc[a[k + 1] * 4096 | 0]; mac[k + 2] = enc[a[k + 2] * 4096 | 0]; mac[k + 3] = a[k + 3] * 255; }
  const W = MAP.hw, H = MAP.H, hu = MAP.hu; for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const k = j * cw + i, q = (j * 2 + 1) * W + i * 2 + 1, h = H[q] * hu, dz = Math.min(j * 2 + 3, MAP.hh - 1) * W + i * 2 + 1, sh = clamp(1 + (H[j * 2 * W + Math.min(i * 2 + 3, W - 1)] - H[j * 2 * W + Math.max(0, i * 2 - 1)] - H[dz] + H[Math.max(0, j * 2 - 1) * W + i * 2 + 1]) * hu / 64 * 1.3, .45, 1.45), wet = h < .3 || cov[k] === 10, c = wet ? AZMAP_[10] : AZMAP_[cov[k]] || AZMAP_[9], m = wet ? 1 : sh * .82; img[k * 4] = c[0] * m; img[k * 4 + 1] = c[1] * m; img[k * 4 + 2] = c[2] * m; img[k * 4 + 3] = 255; }
  return { mac, img };
}
