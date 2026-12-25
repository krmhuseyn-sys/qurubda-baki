// Baku landmarks, version 2. Same API as landmarks.js (LANDMARKS: id, name, caption, lon, lat,
// headingDeg, radius, replaces, build) with one optional third argument:
//   build(THREE, quality, { textures, ground })
//     textures - result of loadTextures(THREE, './tex/'); plain materials are used without it
//     ground   - (x, z) => height in the model's local metres (used by the funicular)
// Metres, origin on the ground at lon/lat, +X east, +Y up, +Z south, already turned to the real
// orientation. Geometry is made here; stone textures are CC0 scans from ambientCG (see tex/CREDITS.txt).
// The Crystal Hall of version 1 is left out: its position could not be confirmed.

const FP = {"t1":[[49.827035,40.359353],[49.826946,40.359453],[49.826814,40.359404],[49.826743,40.359381],[49.826671,40.359367],[49.826516,40.359345],[49.826535,40.359217],[49.826613,40.359068],[49.826716,40.358966],[49.82682,40.358899],[49.826998,40.358847],[49.827088,40.358967],[49.827111,40.359064],[49.827103,40.3592]],"t2":[[49.826119,40.35998],[49.826168,40.360126],[49.825965,40.360137],[49.825757,40.360114],[49.825597,40.360075],[49.825479,40.360022],[49.825356,40.359911],[49.825475,40.359807],[49.825588,40.359758],[49.825759,40.359719],[49.825971,40.359717],[49.826124,40.359747],[49.826107,40.359859],[49.826102,40.359917]],"t3":[[49.826801,40.360759],[49.826743,40.360854],[49.826609,40.360949],[49.826569,40.360935],[49.826463,40.360877],[49.826388,40.360796],[49.826321,40.36067],[49.826299,40.360509],[49.826324,40.36039],[49.826471,40.360393],[49.826547,40.360391],[49.826621,40.360381],[49.826723,40.36036],[49.826772,40.360351],[49.826827,40.360473],[49.826835,40.360588],[49.826838,40.360634]],"podium":[[49.826723,40.360289],[49.826723,40.36036],[49.826621,40.360381],[49.826547,40.360391],[49.826471,40.360393],[49.826324,40.36039],[49.826299,40.360509],[49.826321,40.36067],[49.826264,40.360556],[49.826257,40.360472],[49.826177,40.360571],[49.825899,40.360388],[49.825672,40.360227],[49.825761,40.360155],[49.825965,40.360137],[49.826168,40.360126],[49.826119,40.35998],[49.826102,40.359917],[49.826107,40.359859],[49.826124,40.359747],[49.825971,40.359717],[49.825759,40.359719],[49.825785,40.359628],[49.825876,40.359507],[49.825924,40.359516],[49.825959,40.359483],[49.825949,40.359462],[49.826072,40.359383],[49.826131,40.359407],[49.826138,40.359391],[49.826093,40.359366],[49.82637,40.359141],[49.826366,40.359094],[49.826477,40.359056],[49.826512,40.359093],[49.826589,40.359025],[49.82653,40.359005],[49.826681,40.358804],[49.82683,40.35872],[49.827017,40.358725],[49.827153,40.35878],[49.827244,40.358883],[49.827265,40.359154],[49.827117,40.359361],[49.8272,40.359384],[49.827166,40.359541],[49.827156,40.359592],[49.827099,40.35969],[49.827117,40.359695],[49.827123,40.359712],[49.827111,40.359754],[49.827082,40.359802],[49.827008,40.359867],[49.827036,40.359892],[49.826994,40.359989],[49.826915,40.359975],[49.827,40.36004],[49.827007,40.360087],[49.826972,40.360159],[49.826934,40.36021],[49.826879,40.360236],[49.826847,40.36024],[49.826742,40.360244]],"maiden":[[49.837142,40.366198],[49.837121,40.366171],[49.837117,40.36614],[49.837129,40.36611],[49.837156,40.366087],[49.837193,40.366074],[49.837234,40.366074],[49.837272,40.366086],[49.837303,40.366118],[49.837423,40.366085],[49.83743,40.366112],[49.837308,40.36617],[49.837288,40.366197],[49.837256,40.366215],[49.837216,40.366222],[49.837176,40.366216]],"maidenpart":[[49.837303,40.366118],[49.837312,40.366139],[49.837308,40.36617],[49.837288,40.366197],[49.837256,40.366215],[49.837216,40.366222],[49.837176,40.366216],[49.837142,40.366198],[49.837121,40.366171],[49.837117,40.36614],[49.837129,40.36611],[49.837156,40.366087],[49.837193,40.366074],[49.837234,40.366074],[49.837272,40.366086]],"gov":[[49.852148,40.373953],[49.851941,40.373884],[49.852029,40.373732],[49.852066,40.373744],[49.852164,40.373574],[49.852198,40.373515],[49.852157,40.373502],[49.852253,40.373335],[49.852482,40.373412],[49.852388,40.373573],[49.85236,40.373564],[49.852228,40.373793],[49.85295,40.374035],[49.853087,40.373798],[49.853045,40.373783],[49.853138,40.373622],[49.85338,40.373703],[49.853285,40.373868],[49.853254,40.373857],[49.853118,40.374091],[49.853151,40.374102],[49.853062,40.374257],[49.852853,40.374186],[49.85287,40.374156],[49.852559,40.374052],[49.852167,40.37392]],"carpet":[[49.835131,40.360108],[49.834877,40.36014],[49.834867,40.360066],[49.834829,40.359779],[49.836224,40.35958],[49.836291,40.359889],[49.83632,40.360024],[49.836093,40.360052],[49.836064,40.359916],[49.836041,40.359806],[49.835271,40.359902],[49.83531,40.360086]],"flag":[[49.844625,40.345609],[49.844621,40.345614],[49.844579,40.345642],[49.844528,40.345662],[49.844474,40.345655],[49.844415,40.345732],[49.844368,40.345767],[49.844329,40.345783],[49.844287,40.345791],[49.844241,40.345792],[49.844197,40.345785],[49.844154,40.345769],[49.844117,40.345745],[49.844089,40.345714],[49.844072,40.345679],[49.844067,40.345651],[49.844069,40.345622],[49.844106,40.345546],[49.844066,40.345504],[49.844042,40.345466],[49.844043,40.345419],[49.844085,40.345338],[49.843772,40.345196],[49.843696,40.34514],[49.843641,40.345079],[49.843599,40.345],[49.843589,40.34497],[49.843579,40.344879],[49.843594,40.344801],[49.844115,40.344065],[49.844645,40.343221],[49.84479,40.343129],[49.84497,40.34307],[49.845089,40.343058],[49.845186,40.343064],[49.845301,40.34309],[49.845574,40.34321],[49.845604,40.343182],[49.84564,40.343167],[49.845697,40.343155],[49.845824,40.34321],[49.845836,40.343249],[49.84583,40.343276],[49.845816,40.343299],[49.846331,40.343509],[49.84644,40.343606],[49.846493,40.343686],[49.846525,40.343775],[49.846533,40.343863],[49.846514,40.343965],[49.846465,40.34406],[49.846452,40.344078],[49.846203,40.344481],[49.846341,40.34453],[49.846376,40.344563],[49.846379,40.344597],[49.84637,40.344634],[49.846446,40.344681],[49.846471,40.344705],[49.846488,40.344732],[49.8465,40.344778],[49.846497,40.344806],[49.846488,40.344832],[49.846474,40.344856],[49.846453,40.344878],[49.846425,40.344898],[49.846392,40.344913],[49.84633,40.344927],[49.846294,40.344928],[49.846259,40.344923],[49.846172,40.344893],[49.846142,40.344921],[49.846091,40.344938],[49.846021,40.344937],[49.845902,40.344904],[49.84583,40.345016],[49.845646,40.345303],[49.845506,40.345496],[49.845428,40.345574],[49.845318,40.345636],[49.84521,40.345668],[49.845103,40.34568],[49.844963,40.345668],[49.844664,40.345561]],"wallA":[[49.834829,40.368471],[49.834831,40.368462],[49.834581,40.368378],[49.834572,40.368389],[49.834564,40.368393],[49.834556,40.368394],[49.834545,40.368393],[49.834537,40.368389],[49.834532,40.368383],[49.83453,40.368376],[49.834534,40.368366],[49.834297,40.368308],[49.834302,40.368296],[49.83455,40.368357],[49.834543,40.368374],[49.834543,40.36838],[49.83455,40.368384],[49.834559,40.368384],[49.834563,40.36838],[49.834573,40.368364],[49.834848,40.368457],[49.834842,40.368468],[49.834844,40.368474],[49.834849,40.368478],[49.834858,40.368478],[49.834865,40.368475],[49.834872,40.368465],[49.835013,40.368521],[49.835143,40.368573],[49.835135,40.368583],[49.835135,40.368589],[49.835138,40.368594],[49.835144,40.368596],[49.835153,40.368595],[49.835158,40.368591],[49.835165,40.368581],[49.835429,40.368694],[49.835423,40.368704],[49.835425,40.36871],[49.835431,40.368714],[49.83544,40.368715],[49.835447,40.368712],[49.835453,40.368703],[49.835761,40.368758],[49.835758,40.368779],[49.835765,40.368788],[49.83578,40.368789],[49.835789,40.368782],[49.835794,40.368764],[49.836009,40.368764],[49.836008,40.368772],[49.835816,40.368774],[49.835814,40.368787],[49.835805,40.368798],[49.83579,40.368806],[49.83577,40.368808],[49.835754,40.368805],[49.83574,40.368795],[49.835733,40.368785],[49.835732,40.368777],[49.835734,40.368766],[49.835463,40.368713],[49.835455,40.368723],[49.835443,40.368729],[49.835429,40.36873],[49.835416,40.368726],[49.835407,40.368718],[49.835404,40.36871],[49.835404,40.368702],[49.835407,40.368697],[49.835172,40.368595],[49.835163,40.368607],[49.835149,40.368612],[49.835139,40.368612],[49.835125,40.368607],[49.83512,40.368603],[49.835116,40.368597],[49.835114,40.368589],[49.835119,40.368577],[49.835008,40.368531],[49.834879,40.368478],[49.834874,40.368484],[49.834867,40.368488],[49.834859,40.36849],[49.834849,40.36849],[49.834841,40.368488],[49.834834,40.368484],[49.834831,40.368478]],"wallB":[[49.836083,40.368772],[49.836008,40.368772],[49.836009,40.368764],[49.836097,40.368763],[49.8361,40.368775],[49.836106,40.368781],[49.836114,40.368783],[49.836121,40.368782],[49.836128,40.368779],[49.836133,40.368775],[49.836135,40.36877],[49.836137,40.368763],[49.836195,40.368764],[49.836195,40.368755],[49.836249,40.368754],[49.836359,40.368756],[49.836389,40.368756],[49.836389,40.368763],[49.836445,40.368764],[49.836446,40.368772],[49.836453,40.368778],[49.836462,40.368781],[49.836472,40.368778],[49.836475,40.368772],[49.836478,40.368763],[49.836804,40.368772],[49.836804,40.368779],[49.836809,40.368784],[49.836819,40.368785],[49.836827,40.368784],[49.836832,40.36878],[49.836834,40.368773],[49.836828,40.368765],[49.836962,40.368657],[49.837067,40.36862],[49.837064,40.368633],[49.836971,40.368666],[49.836844,40.368767],[49.836845,40.368775],[49.836842,40.368784],[49.836837,40.36879],[49.836829,40.368793],[49.836821,40.368795],[49.836808,40.368794],[49.8368,40.368791],[49.836792,40.368784],[49.83649,40.368776],[49.836487,40.368784],[49.83648,40.36879],[49.83647,40.368794],[49.836457,40.368795],[49.836444,40.368792],[49.836437,40.368786],[49.836435,40.368779],[49.836434,40.368772],[49.836387,40.368772],[49.836387,40.368781],[49.836359,40.368781],[49.836326,40.36878],[49.836326,40.368771],[49.836257,40.368771],[49.836257,40.368783],[49.836242,40.368783],[49.836196,40.368783],[49.836196,40.368773],[49.836146,40.368772],[49.836145,40.368779],[49.836143,40.368784],[49.836135,40.368791],[49.836127,40.368794],[49.836113,40.368795],[49.836101,40.368794],[49.836092,40.36879],[49.836087,40.368784]],"palace":[[49.833204,40.366087],[49.833352,40.366086],[49.833351,40.36602],[49.833495,40.366019],[49.833496,40.366056],[49.833558,40.366056],[49.833559,40.366107],[49.83362,40.366106],[49.833621,40.366165],[49.833671,40.366165],[49.833672,40.366239],[49.833633,40.36624],[49.833634,40.366352],[49.833423,40.366353],[49.833385,40.366353],[49.833353,40.366354],[49.833352,40.366316],[49.833351,40.366196],[49.83335,40.366157],[49.833205,40.366158]],"divan":[[49.833422,40.366556],[49.833127,40.366558],[49.833125,40.366354],[49.833162,40.366354],[49.833163,40.366529],[49.833387,40.366528],[49.833385,40.366353],[49.833423,40.366353]],"filarm":[[49.832144,40.364173],[49.831323,40.364531],[49.831301,40.364509],[49.831273,40.364514],[49.831245,40.36451],[49.831222,40.364497],[49.831207,40.364479],[49.831204,40.364457],[49.831214,40.364436],[49.831234,40.36442],[49.831261,40.364413],[49.831289,40.364414],[49.831315,40.364424],[49.83146,40.364364],[49.831406,40.364288],[49.831357,40.364287],[49.831321,40.364279],[49.831276,40.364258],[49.831249,40.364237],[49.831228,40.36421],[49.831214,40.364173],[49.831215,40.364133],[49.831231,40.364096],[49.831254,40.36407],[49.831273,40.364055],[49.831315,40.364031],[49.831244,40.363927],[49.83183,40.363713]],"dmall":[[49.836415,40.358286],[49.836691,40.35809],[49.836573,40.35782],[49.836589,40.357759],[49.836659,40.35773],[49.83705,40.357742],[49.837214,40.357491],[49.837281,40.357462],[49.837356,40.357479],[49.837617,40.357687],[49.83796,40.357599],[49.838038,40.357605],[49.838072,40.357652],[49.838064,40.357961],[49.838373,40.358088],[49.838424,40.358135],[49.838418,40.35818],[49.838145,40.358386],[49.838255,40.358672],[49.838239,40.358727],[49.838188,40.358756],[49.837804,40.358742],[49.837614,40.359005],[49.837552,40.35903],[49.837485,40.35902],[49.837227,40.358801],[49.836879,40.358887],[49.83679,40.358879],[49.83675,40.358823],[49.836774,40.358527],[49.83642,40.358388],[49.836405,40.358364],[49.836388,40.358339],[49.836402,40.358312]],"tvbase":[[49.823163,40.351591],[49.823258,40.351183],[49.82349,40.351182],[49.823564,40.3516]],"ismail":[[49.833522,40.368445],[49.833767,40.368127],[49.833961,40.368235],[49.833922,40.368283],[49.833897,40.368292],[49.833857,40.368277],[49.833843,40.368295],[49.833883,40.368312],[49.833876,40.368324],[49.833951,40.368349],[49.833971,40.368319],[49.834019,40.368338],[49.834073,40.368247],[49.834162,40.368271],[49.833895,40.368736],[49.833444,40.368573]],"funiU":[[49.828774,40.358579],[49.828731,40.358637],[49.828471,40.358541],[49.828333,40.358651],[49.828288,40.358676],[49.828257,40.358679],[49.828229,40.358663],[49.828218,40.358638],[49.828222,40.358615],[49.828229,40.358593],[49.82824,40.35857],[49.828268,40.358554],[49.828308,40.35854],[49.828358,40.358509],[49.8284,40.358468],[49.8284,40.358306],[49.828411,40.358297],[49.828435,40.358282],[49.828464,40.358274],[49.828497,40.358277],[49.828526,40.358292],[49.828539,40.358308],[49.828535,40.358333],[49.828509,40.358401],[49.828506,40.358471]],"funiL":[[49.833179,40.360366],[49.832914,40.360257],[49.832998,40.360137],[49.833264,40.360246],[49.833219,40.360309]],"palwall":[[49.833219,40.366015],[49.83307,40.366018],[49.832997,40.366018],[49.832977,40.366007],[49.832946,40.366006],[49.832786,40.366008],[49.832744,40.366064],[49.832722,40.366054],[49.832582,40.365994],[49.832525,40.366055],[49.832448,40.366265],[49.832617,40.366292],[49.832667,40.366282],[49.832699,40.366276],[49.83309,40.366325],[49.833105,40.366326],[49.833125,40.366329],[49.833125,40.366354],[49.833127,40.366558],[49.833422,40.366556],[49.833634,40.366352],[49.833854,40.366122],[49.833849,40.366049],[49.833845,40.365952],[49.83358,40.365843],[49.833309,40.365803],[49.833219,40.366015]]};
const ID = {"t1":"c3674177-fedf-4b5a-ab2b-ec7b908e46e5","t2":"5c00964e-f127-454f-b01f-6970a80667fd","t3":"43ec16b3-5bdf-4500-bafc-765a5ba44fc2","podium":"2cc49c7e-4806-424b-848d-63680c77c058","maiden":"b540e6e6-fe15-459d-b811-671b4a1e6f05","maidenpart":"523986ae-e4bd-3b75-9155-914d15069569","gov":"0dcfeae3-91ad-4be1-96b2-c9b64ff968f1","carpet":"62c69ac6-af47-402c-b40e-9a8e50e61208","flag":"9fac4660-95a5-4cbe-84ef-a8b6ce2db0d2","wallA":"77e6b479-00f1-45fb-b177-9690fb199a3e","wallB":"337bd094-c6ae-4d69-ad7f-984ec22d5b41","palace":"a616149a-d111-4cda-aeaa-91bc84e8e170","divan":"92b4c485-cf41-44f8-ac0f-6d67971b54d9","filarm":"badb5ba3-97eb-4b8f-b38c-f661fc80a275","dmall":"f46c0ff0-1c3e-4fa7-9e02-5b096d0532ee","tvbase":"9fa22c67-2804-4806-b738-c1d7debd22ae","ismail":"821232a0-dd36-4744-a763-959eaaa36949","funiU":"e2363e12-ca5c-405f-bdb7-b78dd8fc7726","funiL":"7adc17da-c05a-48ac-8b8e-93a1ed0fe4b0","palwall":"57f650e6-495b-3cc3-84ef-ca216087e8fb"};

const M_LON = 84800, M_LAT = 111080;
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const local = (key, o) => FP[key].map(([lo, la]) => [(lo - o.lon) * M_LON, -(la - o.lat) * M_LAT]);
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const ccw = r => area(r) > 0 ? r : r.slice().reverse();
const centre = r => { const x = r.map(p => p[0]), z = r.map(p => p[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...z) + Math.max(...z)) / 2]; };
// edges of a positive-area ring with outward normals
function eachEdge(ring, cb) {
  ring = ccw(ring);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L > 0.05) cb(a, b, [dz / L, -dx / L], L, i);
  });
}
function offset(ring, d) {
  ring = ccw(ring);
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n];
    const e = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], L = Math.hypot(x, z) || 1; return [z / L, -x / L]; };
    const n1 = e(a, p), n2 = e(p, b), k = d / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

const TEX = {};
let rs = 7;
const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
function tex(THREE, name, w, h, draw, repX = 1, repY = 1) {
  if (TEX[name]) return TEX[name];
  const c = typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h);
  rs = 11; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(repX, repY); t.anisotropy = 4;
  return (TEX[name] = t);
}
// 4 m x 4 m of ashlar

/* ---------- textures (optional) ---------- */
const TEX_SETS = ['ashlar', 'rubble', 'plaster'];
/** Loads the CC0 stone sets from tex/ and resolves to the object build() takes as {textures}. Missing files are skipped. */
export async function loadTextures(THREE, base = './tex/') {
  const loader = new THREE.TextureLoader(), out = {};
  await Promise.all(TEX_SETS.map(async set => {
    try {
      const [map, normalMap, roughnessMap] = await Promise.all(['c', 'n', 'r'].map(k => loader.loadAsync(`${base}${set}_${k}.jpg`)));
      for (const t of [map, normalMap, roughnessMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
      map.colorSpace = THREE.SRGBColorSpace;
      out[set] = { map, normalMap, roughnessMap };
    } catch (e) { /* plain material is used instead */ }
  }));
  return out;
}

/* ---------- shader pieces ---------- */
const GLSL_NOISE = `
float bkH(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bkN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(bkH(i),bkH(i+vec3(1,0,0)),f.x),mix(bkH(i+vec3(0,1,0)),bkH(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(bkH(i+vec3(0,0,1)),bkH(i+vec3(1,0,1)),f.x),mix(bkH(i+vec3(0,1,1)),bkH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function patch(m, key, uniforms, vDecl, vBody, fDecl, hooks) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = vDecl + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vBody);
    let f = s.fragmentShader;
    for (const [chunk, code] of hooks) f = f.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`);
    s.fragmentShader = fDecl + f;
  };
  m.customProgramCacheKey = () => key;
}

/* ---------- mesh builder ---------- */
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const L = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / L, a[1] / L, a[2] / L]; };

class Kit {
  constructor(THREE, quality, floodH = 30, opts = {}) {
    this.T = THREE; this.lo = quality === 'low'; this.b = new Map(); this.mats = {}; this.night = []; this.anim = []; this.extra = [];
    this.floodH = floodH; this.col = new THREE.Color(); this.tx = opts.textures || null; this.weather = 1; this.base = 0;
  }
  // wall-like materials: photo-scanned stone if given, weathering, darkening at the foot, dusk up-lighting
  stoneMat(set, rough, metal, weather, flood) {
    const T = this.T, t = this.tx && this.tx[set];
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });
    if (t) {
      m.map = t.map; m.normalMap = t.normalMap; m.roughnessMap = t.roughnessMap; m.roughness = 1;
      m.color.setRGB(1.5, 1.5, 1.5); // the maps are neutral and about 0.67 in linear light
    }
    const u = { uFlood: { value: 0 }, uFloodH: { value: this.floodH }, uWeather: { value: weather }, uBase: { value: this.base } };
    patch(m, 'bkStone', u,
      'varying vec3 vObj;\nvarying float vUp;\n', 'vObj = position; vUp = abs(objectNormal.y);',
      'uniform float uFlood, uFloodH, uWeather, uBase;\nvarying vec3 vObj;\nvarying float vUp;\n' + GLSL_NOISE, [
        ['color_fragment', `{
  float mac = bkN(vObj*vec3(.11,.16,.11)) , mid = bkN(vObj*vec3(.62,.9,.62));
  diffuseColor.rgb *= .84 + .2*mac + .12*mid;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.06,.98,.9), bkN(vObj*.23+7.));
  float run = bkN(vObj*vec3(1.35,.085,1.35)) * (.45 + bkN(vObj*vec3(.33,.2,.33)+3.));
  diffuseColor.rgb *= 1. - uWeather*.34*smoothstep(.42,.85,run)*(1.-vUp);
  diffuseColor.rgb *= mix(.66, 1., smoothstep(-.3, 3.2, vObj.y-uBase + bkN(vObj*1.7)*1.1));
}`],
        ['emissivemap_fragment', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0,0.6,0.26) * uFlood * (0.4 + 0.6 * exp(-max(vObj.y-uBase,0.0) / uFloodH));'],
      ]);
    this.night.push(v => { u.uFlood.value = flood * (this.floodK ?? 1) * v; });
    return m;
  }
  mat(key) {
    if (this.mats[key]) return this.mats[key];
    const T = this.T; let m;
    if (key === 'stone') m = this.stoneMat('ashlar', 0.86, 0, this.weather, 0.75);
    else if (key === 'rubble') m = this.stoneMat('rubble', 0.9, 0, this.weather, 0.8);
    else if (key === 'plain') m = this.stoneMat('plaster', 0.72, 0, this.weather * 0.7, 0.65);
    else if (key === 'metal') m = this.stoneMat(null, 0.36, 0.72, 0.25, 0.22);
    else if (key === 'win') {
      m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0.88, envMapIntensity: 1.3 });
      const u = { uNight: { value: 0 } };
      patch(m, 'bkGlass', u, 'varying vec3 vObj;\n', 'vObj = position;', 'uniform float uNight;\nvarying vec3 vObj;\n' + GLSL_NOISE, [
        ['normal_fragment_maps', 'normal = normalize(normal + .05*(vec3(bkH(floor(vObj*.71+.137)), bkH(floor(vObj*.71+5.3)), bkH(floor(vObj*.71+9.1)))-.5));'],
        ['emissivemap_fragment', `{ vec3 cell = floor(vObj*vec3(.55,.27,.55)+.137);
  float h = bkH(cell), lit = .17 + step(.5,h)*(.14+.34*bkH(cell+11.));
  lit *= .55 + .45*smoothstep(.04,.16,fract(vObj.y/4.4));
  totalEmissiveRadiance += uNight*lit*(.8+.4*bkN(vObj*.9))*mix(vec3(1.,.58,.25),vec3(1.,.74,.48),bkH(cell+4.)); }`],
      ]);
      this.night.push(v => { u.uNight.value = v; });
    } else if (key === 'lamp') {
      m = new T.MeshStandardMaterial({ color: 0x8a7a62, emissive: 0xffc070, emissiveIntensity: 0, roughness: 0.6 });
      this.night.push(v => { m.emissiveIntensity = 2.2 * v; });
    } else throw new Error('mat ' + key);
    m.name = key;
    return (this.mats[key] = m);
  }
  bk(key) {
    let k = this.b.get(key);
    if (!k) this.b.set(key, (k = { p: [], n: [], u: [], c: [], i: [] }));
    return k;
  }
  push(k, p, n, uv, c) {
    k.p.push(p[0], p[1], p[2]); k.n.push(n[0], n[1], n[2]);
    if (uv) k.u.push(uv[0], uv[1]); // world scale: one texture tile = 4 m
    else if (Math.abs(n[1]) > 0.72) k.u.push(p[0] / 4, p[2] / 4);
    else { const L = Math.hypot(n[0], n[2]) || 1; k.u.push((p[0] * n[2] - p[2] * n[0]) / L / 4, p[1] / 4); }
    k.c.push(c.r, c.g, c.b);
    return k.p.length / 3 - 1;
  }
  tri(key, a, b, c, color, hint, uvs) {
    let n = cross(sub3(b, a), sub3(c, a));
    const L = Math.hypot(n[0], n[1], n[2]); if (L < 1e-7) return;
    n = [n[0] / L, n[1] / L, n[2] / L];
    let flip = false;
    if (hint && dot3(n, hint) < 0) { flip = true; n = [-n[0], -n[1], -n[2]]; }
    const k = this.bk(key), col = this.col.set(color);
    const i0 = this.push(k, a, n, uvs && uvs[0], col), i1 = this.push(k, b, n, uvs && uvs[1], col), i2 = this.push(k, c, n, uvs && uvs[2], col);
    if (flip) k.i.push(i0, i2, i1); else k.i.push(i0, i1, i2);
  }
  quad(key, a, b, c, d, color, hint, uv) {
    let n = cross(sub3(c, a), sub3(d, b));
    const L = Math.hypot(n[0], n[1], n[2]); if (L < 1e-7) return;
    n = [n[0] / L, n[1] / L, n[2] / L];
    let flip = false;
    if (hint && dot3(n, hint) < 0) { flip = true; n = [-n[0], -n[1], -n[2]]; }
    const k = this.bk(key), col = this.col.set(color);
    const i = [a, b, c, d].map((p, j) => this.push(k, p, n, uv && uv[j], col));
    if (flip) k.i.push(i[0], i[2], i[1], i[0], i[3], i[2]); else k.i.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  // smooth surface; fn(i,j) -> [x,y,z]; out(i,j,p) -> rough outward direction
  grid(key, rows, cols, fn, color, out, uvf, closed) {
    const P = [];
    for (let i = 0; i <= rows; i++) { P.push([]); for (let j = 0; j <= cols; j++) P[i].push(fn(i, j)); }
    const k = this.bk(key), col = this.col.set(color).clone(), base = [];
    for (let i = 0; i <= rows; i++) {
      base.push([]);
      for (let j = 0; j <= cols; j++) {
        let jm = j - 1, jp = j + 1;
        if (closed) { if (jm < 0) jm = cols - 1; if (jp > cols) jp = 1; } else { jm = Math.max(0, jm); jp = Math.min(cols, jp); }
        let n = cross(sub3(P[i][jp], P[i][jm]), sub3(P[Math.min(rows, i + 1)][j], P[Math.max(0, i - 1)][j]));
        const o = out(i, j, P[i][j]);
        if (Math.hypot(n[0], n[1], n[2]) < 1e-6) n = o;
        n = unit(n); if (dot3(n, o) < 0) n = [-n[0], -n[1], -n[2]];
        base[i].push(this.push(k, P[i][j], n, uvf && uvf(i, j), col));
      }
    }
    const tri = (a, b, c) => {
      const pa = k.p.slice(a * 3, a * 3 + 3), n = cross(sub3(k.p.slice(b * 3, b * 3 + 3), pa), sub3(k.p.slice(c * 3, c * 3 + 3), pa));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-7) return;
      const d = n[0] * (k.n[a * 3] + k.n[b * 3] + k.n[c * 3]) + n[1] * (k.n[a * 3 + 1] + k.n[b * 3 + 1] + k.n[c * 3 + 1]) + n[2] * (k.n[a * 3 + 2] + k.n[b * 3 + 2] + k.n[c * 3 + 2]);
      if (d < 0) k.i.push(a, c, b); else k.i.push(a, b, c);
    };
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      tri(base[i][j], base[i][j + 1], base[i + 1][j + 1]); tri(base[i][j], base[i + 1][j + 1], base[i + 1][j]);
    }
  }
  geom(key, g, x, y, z, color, ry = 0) {
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const k = this.bk(key), col = this.col.set(color).clone(), P = g.attributes.position, N = g.attributes.normal, off = k.p.length / 3;
    for (let i = 0; i < P.count; i++) this.push(k, [P.getX(i), P.getY(i), P.getZ(i)], [N.getX(i), N.getY(i), N.getZ(i)], null, col);
    if (g.index) for (let i = 0; i < g.index.count; i++) k.i.push(off + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) k.i.push(off + i);
    g.dispose();
  }
  box(key, x, y0, z, w, h, d, color, ry = 0) { this.geom(key, new this.T.BoxGeometry(w, h, d), x, y0 + h / 2, z, color, ry); }
  beam(key, a, b, y0, h, th, color, extend = 0) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    this.box(key, (a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, L + extend, h, th, color, Math.atan2(-dz, dx));
  }
  cyl(key, x, y0, z, rt, rb, h, seg, color, open = false, ry = 0) {
    this.geom(key, new this.T.CylinderGeometry(rt, rb, h, seg, 1, open), x, y0 + h / 2, z, color, ry);
  }
  dome(key, x, y0, z, r, color, seg = 12, sy = 1) {
    const g = new this.T.SphereGeometry(r, this.lo ? 10 : seg, this.lo ? 4 : 8, 0, TAU, 0, PI / 2);
    g.scale(1, sy, 1); this.geom(key, g, x, y0, z, color);
  }
  // surface of revolution from a profile of [radius, height]; sharp creases where the profile turns hard
  revolve(key, cx, cz, prof, seg, color, sweep = TAU, a0 = 0) {
    const run = [];
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], dr = r1 - r0, dy = y1 - y0, L = Math.hypot(dr, dy) || 1;
      run.push([dy / L, -dr / L]);
    }
    const nAt = (i, end) => {
      const j = end ? i + 1 : i - 1, a = run[i];
      if (j < 0 || j >= run.length || a[0] * run[j][0] + a[1] * run[j][1] < 0.6) return a;
      return unit([a[0] + run[j][0], a[1] + run[j][1], 0]);
    };
    const k = this.bk(key), col = this.col.set(color).clone(), steps = Math.max(3, Math.round(seg * sweep / TAU));
    let s = 0;
    for (let i = 0; i < prof.length - 1; i++) {
      const len = Math.hypot(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]), flat = Math.abs(run[i][1]) > 0.72;
      const off = k.p.length / 3;
      for (let j = 0; j <= steps; j++) {
        const a = a0 + sweep * j / steps, ca = Math.cos(a), sa = Math.sin(a);
        for (let e = 0; e < 2; e++) {
          const [r, y] = prof[i + e], n = nAt(i, e === 1), R = Math.max(prof[i][0], prof[i + 1][0]);
          const p = [cx + ca * r, y, cz + sa * r];
          this.push(k, p, [ca * n[0], n[1], sa * n[0]], flat ? null : [a * R / 4, Math.abs(dy01(prof, i)) > 0.75 * len ? y / 4 : (s + e * len) / 4], col);
        }
      }
      for (let j = 0; j < steps; j++) {
        const a = off + j * 2, b = a + 1, c = a + 2, d = a + 3;
        k.i.push(a, b, d, a, d, c);
      }
      s += len;
    }
  }
  cap(key, ring, y, color, up = 1) {
    const T = this.T, pts = ring.map(p => new T.Vector2(p[0], p[1]));
    for (const f of T.ShapeUtils.triangulateShape(pts, []))
      this.tri(key, ...f.map(i => [ring[i][0], y, ring[i][1]]), color, [0, up, 0]);
  }
  prism(key, ring, y0, y1, color, top = true, topColor = color, bottom = false) {
    eachEdge(ring, (a, b, n) => this.quad(key, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color, [n[0], 0, n[1]]));
    if (top) this.cap(key, ring, y1, topColor);
    if (bottom) this.cap(key, ring, y0, color, -1);
  }
  cornice(ring, y, h, out, color, key = 'plain') { this.prism(key, offset(ring, out), y, y + h, color, true, color, true); }

  /* --- facade frame: u along the wall, v up, d out of the wall --- */
  facade(A, B, n) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L;
    if (!n) n = [dz, -dx];
    const F = { L, n, dx, dz, A, B };
    F.P = (u, v, d = 0) => [A[0] + dx * u + n[0] * d, v, A[1] + dz * u + n[1] * d];
    F.xz = (u, d = 0) => [A[0] + dx * u + n[0] * d, A[1] + dz * u + n[1] * d];
    F.front = [n[0], 0, n[1]];
    return F;
  }
  rect(F, u0, u1, v0, v1, d, color, key = 'stone') { this.quad(key, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), color, F.front); }
  // a moulding or pilaster: box from depth d0 to d1 (no back face)
  block(F, u0, u1, v0, v1, d0, d1, color, key = 'plain', bottom = true) {
    const P = F.P, ax = [F.dx, 0, F.dz];
    this.quad(key, P(u0, v0, d1), P(u1, v0, d1), P(u1, v1, d1), P(u0, v1, d1), color, F.front);
    this.quad(key, P(u0, v1, d0), P(u1, v1, d0), P(u1, v1, d1), P(u0, v1, d1), color, [0, 1, 0]);
    if (bottom) this.quad(key, P(u0, v0, d0), P(u1, v0, d0), P(u1, v0, d1), P(u0, v0, d1), color, [0, -1, 0]);
    this.quad(key, P(u0, v0, d0), P(u0, v0, d1), P(u0, v1, d1), P(u0, v1, d0), color, [-ax[0], 0, -ax[2]]);
    this.quad(key, P(u1, v0, d0), P(u1, v0, d1), P(u1, v1, d1), P(u1, v1, d0), color, ax);
  }
  // stepped cornice profile along a wall
  band(F, u0, u1, v, h, out, color, key = 'plain') {
    if (this.lo) { this.block(F, u0, u1, v, v + h, 0, out, color, key); return; }
    this.block(F, u0 - out * 0.3, u1 + out * 0.3, v, v + h * 0.28, 0, out * 0.3, color, key);
    this.block(F, u0 - out * 0.65, u1 + out * 0.65, v + h * 0.28, v + h * 0.62, 0, out * 0.65, color, key);
    this.block(F, u0 - out, u1 + out, v + h * 0.62, v + h, 0, out, color, key);
  }
  // outline of an opening from the left sill, over the head, to the right sill
  arch(cx, v0, w, h, type, seg) {
    const r = w / 2, pts = [[cx - r, v0]];
    if (type === 'flat') pts.push([cx - r, v0 + h], [cx + r, v0 + h]);
    else if (type === 'pointed') {
      const rise = Math.min(h * 0.62, w * 0.72), spring = v0 + h - rise;
      // two circular arcs meeting in a point
      const c = (rise * rise - r * r) / (2 * r), R = r + c, top = Math.atan2(rise, c);
      for (let i = 0; i <= seg; i++) { const a = top * i / seg; pts.push([cx + c - Math.cos(a) * R, spring + Math.sin(a) * R]); }
      for (let i = seg - 1; i >= 0; i--) { const a = top * i / seg; pts.push([cx - c + Math.cos(a) * R, spring + Math.sin(a) * R]); }
    } else {
      const rise = Math.min(h * 0.6, r), spring = v0 + h - rise, s = seg * 2;
      for (let i = 0; i <= s; i++) { const a = PI - PI * i / s; pts.push([cx + Math.cos(a) * r, spring + Math.sin(a) * rise]); }
    }
    pts.push([cx + r, v0]);
    return pts;
  }
  /* wall panel [u0,u1]x[v0,v1] with one real opening: reveals, recessed glazing, mullions, raised archivolt */
  opening(F, u0, u1, v0, v1, o) {
    const P = F.P, key = o.key || 'stone', col = o.col, cx = (u0 + u1) / 2 + (o.shift || 0);
    const w = Math.min(o.w, u1 - u0 - 0.05), sill = v0 + (o.sill || 0), h = Math.min(o.h, v1 - sill - 0.03);
    const type = o.type || 'round', seg = o.seg || (this.lo ? 2 : 4), depth = o.depth ?? 0.5;
    const pts = this.arch(cx, sill, w, h, type, seg), x0 = cx - w / 2, x1 = cx + w / 2;
    this.quad(key, P(u0, v0), P(x0, v0), P(x0, v1), P(u0, v1), col, F.front);
    this.quad(key, P(x1, v0), P(u1, v0), P(u1, v1), P(x1, v1), col, F.front);
    if (o.sill > 0.01) this.quad(key, P(x0, v0), P(x1, v0), P(x1, sill), P(x0, sill), col, F.front);
    for (let i = 1; i < pts.length - 2; i++) this.quad(key, P(pts[i][0], pts[i][1]), P(pts[i + 1][0], pts[i + 1][1]), P(pts[i + 1][0], v1), P(pts[i][0], v1), col, F.front);
    // reveals: the thickness of the wall, shaded darker
    const rev = o.reveal ?? shade(col, 0.78);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (o.through && i === pts.length - 1) continue;
      const mu = cx - (a[0] + b[0]) / 2, mv = sill + h / 2 - (a[1] + b[1]) / 2;
      this.quad(key, P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], -depth), P(a[0], a[1], -depth), rev, [F.dx * mu, mv, F.dz * mu]);
    }
    if (!o.through) {
      const gk = o.glass || 'win', gc = o.gcol ?? 0x5d7488;
      for (let i = 1; i < pts.length - 2; i++) this.tri(gk, P(cx, sill, -depth), P(pts[i][0], pts[i][1], -depth), P(pts[i + 1][0], pts[i + 1][1], -depth), gc, F.front);
      this.tri(gk, P(cx, sill, -depth), P(x0, sill, -depth), P(pts[1][0], pts[1][1], -depth), gc, F.front);
      this.tri(gk, P(cx, sill, -depth), P(pts[pts.length - 2][0], pts[pts.length - 2][1], -depth), P(x1, sill, -depth), gc, F.front);
      if (o.mull && !this.lo) {
        const m = o.mull, d = -depth + 0.1, mc = o.mcol ?? 0x4a3f33, rise = type === 'flat' ? 0 : Math.min(h * 0.6, type === 'pointed' ? w * 0.72 : w / 2);
        this.rect(F, cx - m / 2, cx + m / 2, sill, sill + h - (type === 'flat' ? 0 : rise * 0.25), d, mc, o.mkey || 'metal');
        this.rect(F, x0, x1, sill + h - rise - m, sill + h - rise, d + 0.005, mc, o.mkey || 'metal');
      }
    }
    if (o.frame && !this.lo) { // archivolt: a raised band following the head
      const t = o.frame, fd = o.fd ?? 0.14, fc = o.fcol ?? shade(col, 1.12);
      const out = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const du = b[0] - a[0], dv = b[1] - a[1], L = Math.hypot(du, dv) || 1;
        return i === 0 || i === pts.length - 1 ? [p[0] + (i ? t : -t), p[1]] : [p[0] - dv / L * t, p[1] + du / L * t];
      });
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], A = out[i], B = out[i + 1];
        this.quad('plain', P(a[0], a[1], fd), P(b[0], b[1], fd), P(B[0], B[1], fd), P(A[0], A[1], fd), fc, F.front);
        this.quad('plain', P(A[0], A[1], 0), P(B[0], B[1], 0), P(B[0], B[1], fd), P(A[0], A[1], fd), fc, [F.dx * ((A[0] + B[0]) / 2 - cx), (A[1] + B[1]) / 2 - sill - h / 2, F.dz * ((A[0] + B[0]) / 2 - cx)]);
      }
      if (o.sill > 0.2) this.block(F, x0 - t * 1.4, x1 + t * 1.4, sill - t, sill, 0, fd * 1.8, fc);
    }
  }
  // a row of equal bays, each with one opening
  row(F, u0, u1, v0, v1, n, o) {
    const w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) this.opening(F, u0 + i * w, u0 + (i + 1) * w, v0, v1, o);
  }
  column(F, u, d, v0, h, r, color, key = 'plain') {
    const [x, z] = F.xz(u, d);
    this.colAt(x, z, v0, h, r, color, key);
  }
  colAt(x, z, v0, h, r, color, key = 'plain') {
    if (this.lo) { this.cyl(key, x, v0, z, r * 0.9, r, h, 6, color, true); return; }
    this.revolve(key, x, z, [[r * 1.55, v0], [r * 1.5, v0 + r * 0.55], [r, v0 + r * 1.1], [r * 0.84, v0 + h - r * 1.8], [r * 1.05, v0 + h - r * 1.6], [r * 1.5, v0 + h - r * 0.5]], 8, color);
    this.box(key, x, v0 + h - r * 0.5, z, r * 3.2, r * 0.5, r * 3.2, color);
  }
  finish(name) {
    const T = this.T, group = new T.Group(); group.name = name;
    for (const [key, k] of this.b) {
      if (!k.i.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(k.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(k.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(k.u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(k.c, 3));
      g.setIndex(k.i);
      g.computeBoundingSphere(); g.computeBoundingBox();
      const mesh = new T.Mesh(g, this.mat(key)); mesh.name = key;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    for (const o of this.extra) group.add(o);
    const night = this.night, anim = this.anim;
    group.userData.setNight = v => { v = clamp(v); night.forEach(f => f(v)); };
    if (anim.length) group.userData.update = t => anim.forEach(f => f(t));
    group.userData.setNight(0);
    return group;
  }
}
const dy01 = (prof, i) => prof[i + 1][1] - prof[i][1];
function shade(hex, k) {
  const c = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return (c(hex >> 16 & 255) << 16) | (c(hex >> 8 & 255) << 8) | c(hex & 255);
}

/* ================= 1. Flame Towers ================= */
const ORG_FLAME = { lon: 49.826469, lat: 40.359695 };
function resample(ring, N) {
  const n = ring.length, fine = [];
  for (let i = 0; i < n; i++) {
    const p0 = ring[(i + n - 1) % n], p1 = ring[i], p2 = ring[(i + 1) % n], p3 = ring[(i + 2) % n];
    for (let s = 0; s < 8; s++) {
      const t = s / 8;
      fine.push([0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
    }
  }
  const len = [0];
  for (let i = 1; i <= fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i % fine.length][0] - fine[i - 1][0], fine[i % fine.length][1] - fine[i - 1][1]));
  const out = []; let j = 0;
  for (let i = 0; i < N; i++) {
    const s = len[fine.length] * i / N; while (len[j + 1] < s) j++;
    const a = fine[j], b = fine[(j + 1) % fine.length], t = (s - len[j]) / (len[j + 1] - len[j] || 1);
    out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
  }
  return { pts: out, length: len[fine.length] };
}
// curtain-wall glass: floor bands and mullions drawn per pixel, LED flame and flag show after dusk
function towerGlass(kit) {
  const T = kit.T, U = { uT: { value: 0 }, uK: { value: 0 } };
  const m = new T.MeshStandardMaterial({ color: 0x9dbbd6, metalness: 0.9, roughness: 0.09, envMapIntensity: 1.35 });
  patch(m, 'bkTower', U, 'attribute vec3 led;\nvarying vec3 vLed;\nvarying vec2 vPane;\nvarying vec3 vObj;\n', 'vLed = led; vPane = uv; vObj = position;',
    `uniform float uT, uK;\nvarying vec3 vLed;\nvarying vec2 vPane;\nvarying vec3 vObj;\n${GLSL_NOISE}
float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+1.),f.x),f.y);}
// share of the pixel covered by a line of width w at every whole number, box filtered
float bkLine(float x,float w){float d=max(fwidth(x),1e-4);float a=x-d*.5,b=x+d*.5;
 float ia=floor(a)*w+min(fract(a),w), ib=floor(b)*w+min(fract(b),w);return clamp((ib-ia)/d,0.,1.);}
vec3 ledShow(){
  float a=vLed.x*6.2831853, h=vLed.y, tw=vLed.z*7.3;
  vec2 p=vec2(cos(a),sin(a))*5.+tw;
  float wob=ln(vec2(p.y,h*6.-uT*1.8))-.5;
  float n=ln(vec2(p.x+p.y*.7+wob*1.6, h*3.2-uT*1.3))*.62+ln(vec2(p.y*2.-p.x+wob*2.4, h*8.-uT*2.7))*.38;
  float f=clamp((n-.5)*2.5+.74-h*.72,0.,1.);
  vec3 fire=mix(vec3(.045,.002,.004),vec3(.62,.025,.0),smoothstep(.02,.42,f));
  fire=mix(fire,vec3(1.,.22,.0),smoothstep(.48,.8,f)); fire=mix(fire,vec3(1.,.55,.04),smoothstep(.86,1.,f));
  float w=h+.028*sin(a*2.+h*9.-uT*2.2)+.012*sin(a*5.+uT*3.);
  vec3 flag= w>.62 ? vec3(0.,.46,.75) : (w>.31 ? vec3(.86,.02,.05) : vec3(.05,.42,.03));
  flag*=.8+.2*sin(a*3.+h*14.-uT*2.6);
  float c=fract(uT/36.);
  return mix(fire,flag,smoothstep(.52,.58,c)*(1.-smoothstep(.94,1.,c)));
}
`, [
      ['color_fragment', `
  float bkFloor = bkLine(vPane.y, .17), bkMull = bkLine(vPane.x, .07);
  float bkFrame = max(bkFloor, bkMull);
  { vec3 cell = vec3(floor(vPane.x), floor(vPane.y), vLed.z);
    diffuseColor.rgb *= .84 + .22*bkH(cell) ;
    diffuseColor.rgb *= mix(.9, 1.08, bkN(vec3(vPane.x*.18, vPane.y*.09, vLed.z*5.)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.66,.7), bkFloor*.85);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2,.25,.3), bkMull*.7); }`],
      ['roughnessmap_fragment', 'roughnessFactor = mix(roughnessFactor, .45, bkFrame);'],
      ['metalnessmap_fragment', 'metalnessFactor = mix(metalnessFactor, .55, bkFrame);'],
      ['normal_fragment_maps', 'normal = normalize(normal + .035*(vec3(bkH(vec3(floor(vPane),1.)), bkH(vec3(floor(vPane),2.)), bkH(vec3(floor(vPane),3.)))-.5)*(1.-bkFrame));'],
      ['emissivemap_fragment', `{ float row = .7+.3*(1.-bkLine(vPane.y*2., .3));
  totalEmissiveRadiance += ledShow()*uK*row*(1.-.5*bkFrame);
  diffuseColor.rgb *= 1. - clamp(uK*.7,0.,.8); }`],
    ]);
  kit.night.push(v => { U.uK.value = 1.0 * smooth((v - 0.2) / 0.55); });
  kit.anim.push(t => { U.uT.value = t; });
  m.name = 'led';
  return m;
}
function flameTowers(THREE, quality, opts) {
  const kit = new Kit(THREE, quality, 14, opts), o = ORG_FLAME, lo = kit.lo; kit.weather = 0.35;
  const N = lo ? 28 : 112, R = lo ? 20 : 84;
  const towers = [['t1', 181.8], ['t2', 164.6], ['t3', 160.8]];
  const rings = towers.map(([k]) => ccw(local(k, o)));
  const G = [0, 1].map(k => rings.reduce((s, r) => s + centre(r)[k], 0) / 3);
  const pos = [], nor = [], uv = [], led = [], idx = [], crest = [];
  towers.forEach(([, H], ti) => {
    const { pts, length } = resample(rings[ti], N), c = centre(rings[ti]);
    let dx = G[0] - c[0], dz = G[1] - c[1]; const dl = Math.hypot(dx, dz); dx /= dl; dz /= dl;
    const rel = pts.map(p => [(p[0] - c[0]) * dx + (p[1] - c[1]) * dz, -(p[0] - c[0]) * dz + (p[1] - c[1]) * dx]);
    const ext = Math.max(...rel.map(p => Math.abs(p[0])));
    // flame silhouette: waisted at the foot, full belly at about 40 %, hooked point leaning to the group
    const at = (t, j) => {
      const q = clamp((t - 0.38) / 0.62);
      const s = t < 0.38 ? 0.8 + 0.2 * Math.sin(PI / 2 * t / 0.38) : Math.max(0.008, Math.pow(1 - Math.pow(q, 1.6), 0.9));
      const lean = ext * 0.86 * Math.pow(t, 2.6);
      const twist = 0.16 * (t - 0.4), ct = Math.cos(twist), st = Math.sin(twist);
      const [a, b] = rel[j % N];
      const a1 = a * s, b1 = b * Math.pow(s, 1.25);
      const u = lean + a1 * ct - b1 * st, v = a1 * st + b1 * ct;
      return [c[0] + u * dx - v * dz, H * t, c[1] + u * dz + v * dx];
    };
    const off = pos.length / 3, cols = N + 1, mul = Math.round(length / 1.9);
    const ts = Array.from({ length: R + 1 }, (_, i) => { const x = i / R; return x * 0.6 + 0.4 * Math.sin(x * PI / 2); });
    const P = ts.map(t => Array.from({ length: cols }, (_, j) => at(t, j)));
    for (let i = 0; i <= R; i++) {
      const cx = P[i].slice(0, N).reduce((s, q) => s + q[0], 0) / N, cz = P[i].slice(0, N).reduce((s, q) => s + q[2], 0) / N;
      for (let j = 0; j < cols; j++) {
        const p = P[i][j], a = P[i][(j + N - 1) % N], b = P[i][(j + 1) % N];
        let n = unit(cross(sub3(b, a), sub3(P[Math.min(R, i + 1)][j], P[Math.max(0, i - 1)][j])));
        if (n[0] * (p[0] - cx) + n[2] * (p[2] - cz) < 0) n = [-n[0], -n[1], -n[2]];
        pos.push(...p); nor.push(...n);
        uv.push(j / N * mul, p[1] / 3.9); led.push(j / N, ts[i], ti);
      }
    }
    const V = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const mid = off + Math.floor(R / 3) * cols;
    const fwd = dot3(cross(sub3(V(mid + 1), V(mid)), sub3(V(mid + cols + 1), V(mid))), [nor[mid * 3], nor[mid * 3 + 1], nor[mid * 3 + 2]]) > 0;
    for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) {
      const a = off + i * cols + j, b = a + 1, d = a + cols, e = d + 1;
      if (fwd) idx.push(a, b, e, a, e, d); else idx.push(a, e, b, a, d, e);
    }
    // the two sharp edges of the leaf shape get a metal rib
    const side = [rel.reduce((m, p, j) => p[1] > rel[m][1] ? j : m, 0), rel.reduce((m, p, j) => p[1] < rel[m][1] ? j : m, 0)];
    for (const j of side) crest.push(Array.from({ length: (lo ? 10 : 34) + 1 }, (_, i) => at(Math.min(0.995, i / (lo ? 10 : 34)), j)));
    crest.tips = (crest.tips || []).concat([at(1, 0)]);
    // entrance canopy ring and lobby glazing at the foot
    kit.cornice(offset(rings[ti], -1.2), 13.4, 0.55, 2.1, 0xd9d4ca);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('led', new THREE.Float32BufferAttribute(led, 3));
  g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
  const mesh = new THREE.Mesh(g, towerGlass(kit)); mesh.name = 'towers'; mesh.castShadow = mesh.receiveShadow = true;
  kit.extra.push(mesh);
  for (const line of crest) for (let i = 0; i < line.length - 1; i++) {
    const a = new THREE.Vector3(...line[i]), b = new THREE.Vector3(...line[i + 1]), d = b.clone().sub(a), L = d.length();
    const w = 0.55 * (1 - i / line.length * 0.6);
    const cg = new THREE.CylinderGeometry(w * 0.55, w * 0.6, L, 5, 1, true);
    cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    kit.geom('metal', cg, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0xc9d4de);
  }
  // podium: beige stone piers, three glazed levels, set-back roof storey with terrace rail
  const pod = ccw(local('podium', o)), beige = 0xcfc0a2, trim = 0xe2d8c2;
  kit.prism('plain', offset(pod, 0.35), 0, 0.9, 0x8d877c, false);
  eachEdge(pod, (a, b, n, L) => {
    const F = kit.facade(a, b, n), m = L < 3 ? 0 : Math.max(1, Math.round(L / (lo ? 14 : 5.4)));
    if (!m) { kit.rect(F, 0, L, 0.9, 12.4, 0, beige); return; }
    kit.row(F, 0, L, 0.9, 6.4, m, { w: L / m - 1.0, h: 4.9, type: 'flat', depth: 0.9, col: beige, mull: 0.12, gcol: 0x3f5b70 });
    kit.row(F, 0, L, 7.2, 12.4, m, { w: L / m - 0.7, h: 4.3, sill: 0.45, type: 'flat', depth: 0.45, col: beige, mull: 0.1, gcol: 0x5c7c94 });
    kit.band(F, 0, L, 6.4, 0.8, 0.9, trim);
    kit.band(F, 0, L, 12.4, 0.9, 1.3, trim);
    if (!lo) for (let i = 0; i <= m; i++) { const u = L * i / m; kit.block(F, Math.max(0, u - 0.35), Math.min(L, u + 0.35), 0.9, 6.4, 0, 0.3, trim, 'stone', false); }
  });
  kit.cap('plain', pod, 13.0, 0xa79f90);
  const upper = offset(pod, -5);
  eachEdge(upper, (a, b, n, L) => {
    const F = kit.facade(a, b, n), m = L < 4 ? 0 : Math.max(1, Math.round(L / (lo ? 16 : 6)));
    if (m) kit.row(F, 0, L, 13, 17.2, m, { w: L / m - 0.5, h: 3.6, sill: 0.2, type: 'flat', depth: 0.3, col: trim, gcol: 0x5c7c94 }); else kit.rect(F, 0, L, 13, 17.2, 0, trim);
  });
  kit.cornice(upper, 17.2, 0.5, 1.0, trim);
  kit.cap('plain', upper, 17.71, 0x9b948a);
  eachEdge(offset(pod, 0.9), (a, b, n, L) => {
    const F = kit.facade(a, b, n);
    kit.block(F, 0, L, 14.2, 14.3, -0.1, 0, 0x9aa4ad, 'metal');
    if (!lo) for (let u = 0.6; u < L; u += 2.2) kit.block(F, u, u + 0.08, 13.3, 14.2, -0.1, 0, 0x9aa4ad, 'metal', false);
  });
  return kit.finish('alov-qulleleri');
}

/* ================= 2. Maiden Tower ================= */
function maidenTower(THREE, quality, opts) {
  const o = { lon: 49.837214, lat: 40.366148 }, kit = new Kit(THREE, quality, 16, opts), lo = kit.lo; kit.floodK = 1.5;
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = 8.25;
  // outline in plan: drum + narrow neck + rounded end of the buttress, towards the east-south-east
  const th = Math.atan2(5.4, 18), ex = Math.cos(th), ez = Math.sin(th), D = 14.6, rb = 3.9, w = 3.45;
  const toXZ = (u, v) => [ex * u - ez * v, ez * u + ex * v];
  const al = Math.asin(w / R), bu = D - Math.sqrt(rb * rb - w * w), be = Math.atan2(w, bu - D);
  const parts = [];
  const step = lo ? 1.9 : 0.74;
  const arcPts = (cu, r, a0, a1, tag) => {
    const n = Math.max(2, Math.round(Math.abs(a1 - a0) * r / step));
    return Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return { p: [cu + Math.cos(a) * r, Math.sin(a) * r], n: [Math.cos(a), Math.sin(a)], tag }; });
  };
  const linePts = (u0, u1, v, nv, tag) => {
    const n = Math.max(1, Math.round(Math.abs(u1 - u0) / step));
    return Array.from({ length: n + 1 }, (_, i) => ({ p: [lerp(u0, u1, i / n), v], n: [0, nv], tag }));
  };
  parts.push(arcPts(0, R, al, TAU - al, 0));
  parts.push(linePts(R * Math.cos(al), bu, -w, -1, 1));
  parts.push(arcPts(D, rb, -be, be, 2));
  parts.push(linePts(bu, R * Math.cos(al), w, 1, 1));
  const at = (s, y, d) => { const [x, z] = toXZ(s.p[0] + s.n[0] * d, s.p[1] + s.n[1] * d); return [x, y, z]; };
  const hint = s => { const [x, z] = toXZ(s.n[0], s.n[1]); return [x, 0, z]; };
  const palette = [0xab9a7c, 0xa08d70, 0xb7a586, 0x998872, 0xb0a087, 0xbca987, 0x948267];
  const stone = () => palette[Math.floor(rnd() * palette.length)];
  // one ring of stones: every stone has its own tone and stands a little proud or shy
  const course = (y0, y1, prof, jit, col, key = 'rubble') => {
    for (const P of parts) for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], j = (rnd() - 0.5) * jit, c = col ?? stone();
      for (let k = 0; k < prof.length - 1; k++) {
        const [f0, d0] = prof[k], [f1, d1] = prof[k + 1];
        const v0 = lerp(y0, y1, f0), v1 = lerp(y0, y1, f1);
        const h = hint(a), up = (d0 - d1) / (Math.abs(v1 - v0) + Math.abs(d0 - d1) + 1e-6);
        kit.quad(key, at(a, v0, d0 + j), at(b, v0, d0 + j), at(b, v1, d1 + j), at(a, v1, d1 + j), c, [h[0], up * 2, h[2]]);
      }
    }
  };
  // battered foot and the smooth lower quarter
  course(0, 1.0, [[0, 0.75], [1, 0.5]], 0.14, 0x8e7a5c);
  const low = 9.2, ch = lo ? 2.1 : 0.42;
  for (let y = 1.0; y < low - 0.01; y += ch) {
    const k0 = 0.42 * (1 - (y - 1) / (low - 1)), k1 = 0.42 * (1 - (Math.min(low, y + ch) - 1) / (low - 1));
    course(y, Math.min(low, y + ch), [[0, k0 + 0.04], [1, k1 + 0.04]], 0.11);
  }
  // ribbed upper courses: a half-round stone band, then a recessed one
  const pitch = lo ? 2.45 : 0.9, top = 28.0;
  const bead = lo ? [[0, 0], [0.12, 0.3], [0.55, 0.3], [0.62, 0]] : [[0, 0], [0.07, 0.21], [0.22, 0.34], [0.38, 0.34], [0.52, 0.21], [0.6, 0]];
  const nR = Math.round((top - low) / pitch), pr = (top - low) / nR;
  for (let i = 0; i < nR; i++) {
    const y = low + i * pr, c = [0xb7a586, 0xad9b7d, 0xbeac8c][i % 3];
    course(y, y + pr, bead, 0.06, null);
    course(y + pr * 0.6, y + pr, [[0, 0], [1, 0]], 0.05, shade(c, 0.86));
  }
  course(28.0, 28.35, [[0, 0.02], [0.3, 0.34], [1, 0.3]], 0.02, 0xc9b089, 'plain');
  course(28.35, 29.5, [[0, 0.04], [1, 0.0]], 0.08);
  // buttress end rises a little higher than the neck
  const bulb = parts[2];
  for (let i = 0; i < bulb.length - 1; i++) {
    const a = bulb[i], b = bulb[i + 1];
    kit.quad('rubble', at(a, 29.5, -0.1), at(b, 29.5, -0.1), at(b, 30.3, -0.45), at(a, 30.3, -0.45), 0xb39a72, hint(a));
  }
  // parapet top, inner face and roof
  const outline = []; for (const P of parts) for (const s of P.slice(0, -1)) outline.push(toXZ(s.p[0], s.p[1]));
  const inner = offset(outline, -0.75);
  const ringQ = (A, B, y0, y1, c, h) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; kit.quad('plain', [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], c, h || [-(A[i][0]), 0, -(A[i][1])]); } };
  const o2 = ccw(outline);
  ringQ(o2, ccw(inner), 29.5, 29.5, 0xcdb58e, [0, 1, 0]);
  ringQ(ccw(inner), ccw(inner), 28.2, 29.5, 0xa99270);
  kit.cap('plain', ccw(inner), 28.2, 0x8d7a5e);
  kit.cyl('rubble', -1.5, 28.2, -1, 1.5, 1.6, 1.5, 12, 0xab9470);
  // slit windows climbing the south-south-east face, with stone surrounds
  const face = (deg, y, ww, hh, d) => {
    const a = deg * PI / 180, ux = Math.cos(a), uz = Math.sin(a);
    const F = kit.facade([ux * d - uz * -1.0, uz * d + ux * -1.0], [ux * d - uz * 1.0, uz * d + ux * 1.0], [ux, uz]);
    kit.rect(F, 1 - ww / 2, 1 + ww / 2, y, y + hh, 0.02, 0x1d1712, 'plain');
    for (const s of [-1, 1]) kit.block(F, 1 + s * (ww / 2 + 0.11) - 0.11, 1 + s * (ww / 2 + 0.11) + 0.11, y, y + hh, -0.5, 0.14, 0xc6ae86);
    kit.block(F, 1 - ww / 2 - 0.3, 1 + ww / 2 + 0.3, y + hh, y + hh + 0.24, -0.5, 0.2, 0xcab28a);
    kit.block(F, 1 - ww / 2 - 0.25, 1 + ww / 2 + 0.25, y - 0.18, y, -0.5, 0.2, 0xbfa77f);
  };
  for (let k = 0; k < 8; k++) face(62, 5.6 + k * 2.75 - (k < 2 ? 0 : 0), 0.34, 1.15, R + (5.6 + k * 2.75 > low ? 0.34 : 0.3));
  for (const [deg, y] of [[150, 12.3], [205, 17.7], [250, 23.1], [112, 14.1]]) face(deg, y, 0.42, 0.8, R + 0.36);
  { // doorway with a pointed stone arch
    const a = 90 * PI / 180, ux = Math.cos(a), uz = Math.sin(a), d = R + 0.55;
    const F = kit.facade([ux * d + uz * 1.7, uz * d - ux * 1.7], [ux * d - uz * 1.7, uz * d + ux * 1.7], [ux, uz]);
    kit.opening(F, 0, 3.4, 0, 4.3, { w: 1.7, h: 3.2, type: 'pointed', depth: 0.7, col: 0xbfa67e, glass: 'plain', gcol: 0x2a2018, frame: 0.28, key: 'rubble', seg: 4 });
    kit.block(F, 0, 3.4, 4.3, 4.6, -0.8, 0.12, 0xcab28a);
    for (const u of [0, 3.4]) kit.quad('rubble', F.P(u, 0), F.P(u, 0, -0.9), F.P(u, 4.3, -0.9), F.P(u, 4.3), 0xb59c74, [u ? F.dx : -F.dx, 0, u ? F.dz : -F.dz]);
  }
  // paved apron and the low retaining wall on the seaward side
  const apron = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU; const [x, z] = toXZ(3 + Math.cos(a) * 19, Math.sin(a) * 14); return [x, z]; });
  kit.prism('plain', apron, 0, 0.12, 0xa79c88);
  for (let i = 0; i < 16; i++) {
    const a = (i / 30 + 0.02) * TAU, b = ((i + 1) / 30 + 0.02) * TAU;
    const pa = toXZ(3 + Math.cos(a) * 18.5, Math.sin(a) * 13.6), pb = toXZ(3 + Math.cos(b) * 18.5, Math.sin(b) * 13.6);
    kit.beam('rubble', pa, pb, 0, 1.05, 0.55, 0xa9926e, 0.2);
    kit.beam('plain', pa, pb, 1.05, 0.14, 0.72, 0xc2ab84, 0.2);
  }
  return kit.finish('qiz-qalasi');
}

/* ================= 3. Government House ================= */
function govHouse(THREE, quality, opts) {
  const o = { lon: 49.852660, lat: 40.373796 }, kit = new Kit(THREE, quality, 20, opts), lo = kit.lo; kit.weather = 0.75;
  const c = 0xcdbb98, c2 = 0xd6c6a4, trim = 0xe4d9bc, dk = 0xb4a182, wood = 0x5a3b24, glass = 0x4b6076;
  // plan frame: u along the long front, s towards the sea
  const M = [-6, -13], U = [0.916, -0.40], S = [0.40, 0.916];
  const W = (u, s) => [M[0] + U[0] * u + S[0] * s, M[1] + U[1] * u + S[1] * s];
  const wall = (u0, s0, u1, s1, nu, ns) => kit.facade(W(u0, s0), W(u1, s1), [U[0] * nu + S[0] * ns, U[1] * nu + S[1] * ns]);
  const box = (u0, u1, s0, s1) => [W(u0, s0), W(u1, s0), W(u1, s1), W(u0, s1)];
  const roof = (u0, u1, s0, s1, y) => kit.cap('plain', box(u0, u1, s0, s1), y, 0x8f8676);
  const merlons = (F, v, step = 2.0) => {
    kit.block(F, 0, F.L, v, v + 0.55, -0.5, 0.05, c2, 'stone', false);
    if (!lo) for (let u = 0.3; u < F.L - 0.5; u += step) { kit.block(F, u, u + step * 0.5, v + 0.55, v + 1.15, -0.35, 0.05, trim, 'plain', false); }
  };
  const turret = (u, s, y, r, h) => {
    const [x, z] = W(u, s), q = lo ? 5 : 6;
    kit.cyl('stone', x, y, z, r, r, h, q, c2, true);
    if (!lo) {
      for (let k = 0; k < 8; k += 2) { const a = k / 8 * TAU; kit.box('plain', x + Math.cos(a) * r * 0.97, y + h * 0.25, z + Math.sin(a) * r * 0.97, 0.12, h * 0.55, r * 0.34, 0x3a3128, -a); }
      kit.revolve('plain', x, z, [[r, y + h], [r * 1.35, y + h + 0.3], [r * 1.35, y + h + 0.55], [r * 0.92, y + h + 0.6], [r * 0.92, y + h + 1.1], [r * 0.6, y + h + 1.9], [r * 0.2, y + h + 2.5], [r * 0.1, y + h + 3.4], [0.03, y + h + 3.9]], 6, trim);
    } else kit.cyl('plain', x, y + h, z, 0, r * 1.2, r * 2.6, q, trim, true);
  };
  // small rectangular office windows in a regular grid
  const grid = (F, u0, u1, v0, floors, fh, bw, col = c, fine = F.n[0] * S[0] + F.n[1] * S[1] > -0.5) => {
    const n = Math.max(1, Math.round((u1 - u0) / (lo ? bw * 3.2 : bw)));
    const rows = lo ? Math.ceil(floors / 2) : floors, rh = floors * fh / rows;
    for (let f = 0; f < rows; f++) {
      kit.row(F, u0, u1, v0 + f * rh, v0 + (f + 1) * rh, n, { w: (u1 - u0) / n * 0.46, h: rh * 0.64, sill: rh * 0.2, type: 'flat', depth: 0.42, col, gcol: glass, mull: fine ? 0.09 : 0, mcol: 0x8d7a60 });
      if (!lo && fine) for (let i = 0; i < n; i++) { const cx = u0 + (i + 0.5) * (u1 - u0) / n, hw = (u1 - u0) / n * 0.29; kit.block(F, cx - hw, cx + hw, v0 + f * rh + rh * 0.84, v0 + f * rh + rh * 0.92, 0, 0.2, trim); }
    }
  };
  // rusticated two-storey base: paired windows between deep horizontal joints
  const base = (F, u0, u1, bw, doors) => {
    const n = Math.max(1, Math.round((u1 - u0) / (lo ? bw * 2.4 : bw))), w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) {
      const a = u0 + i * w, m = a + w / 2;
      if (doors) kit.opening(F, a, a + w, 0.9, 8.6, { w: w * 0.62, h: 6.4, type: 'round', depth: 1.2, col: c, frame: 0.35, glass: 'metal', gcol: wood, mull: 0.14, mcol: 0x3a2617 });
      else if (lo || F.n[0] * S[0] + F.n[1] * S[1] < -0.5) kit.opening(F, a, a + w, 0.9, 8.6, { w: w * 0.45, h: 6.2, sill: 0.8, type: 'flat', depth: 0.55, col: c, gcol: glass });
      else {
        for (const [p, q] of [[a, m], [m, a + w]]) {
          kit.opening(F, p, q, 0.9, 4.6, { w: w * 0.26, h: 2.4, sill: 0.8, type: 'flat', depth: 0.55, col: c, gcol: glass, mull: 0.09 });
          kit.opening(F, p, q, 4.6, 8.6, { w: w * 0.26, h: 2.7, sill: 0.7, type: 'round', depth: 0.55, col: c, gcol: glass, frame: 0.16 });
        }
      }
    }
    if (!lo && F.n[0] * S[0] + F.n[1] * S[1] > -0.5) for (let y = 1.7; y < 8.2; y += 1.35) for (let i = 0; i <= n * (doors ? 1 : 2); i++) {
      const x = u0 + (u1 - u0) * i / (n * (doors ? 1 : 2)), hw = w * (doors ? 0.16 : 0.09);
      kit.block(F, Math.max(u0, x - hw), Math.min(u1, x + hw), y, y + 1.1, 0, 0.16, c2, 'stone', false);
    }
    kit.rect(F, u0, u1, 0, 0.9, 0, dk);
    kit.block(F, u0, u1, 0, 0.9, 0, 0.35, dk, 'stone', false);
  };
  // giant order: deep arches on paired columns with windows on the recessed wall behind
  const loggia = (F, u0, u1, v0, h, n, deep, pair = true) => {
    const w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) {
      const a = u0 + i * w, cx = a + w / 2, aw = w * 0.76, ah = h * 0.93;
      kit.opening(F, a, a + w, v0, v0 + h, { w: aw, h: ah, type: 'round', depth: deep, col: c2, through: true, frame: lo ? 0 : 0.34, seg: lo ? 2 : 4, reveal: dk });
      const G = kit.facade(F.xz(a, -deep), F.xz(a + w, -deep), F.n);
      const sill = v0;
      if (lo) kit.opening(G, 0, w, sill, v0 + h, { w: aw * 0.55, h: h * 0.7, sill: h * 0.1, type: 'round', depth: 0.3, col: dk, gcol: glass });
      else {
        kit.opening(G, 0, w, sill, sill + h * 0.48, { w: aw * 0.5, h: h * 0.34, sill: h * 0.09, type: 'flat', depth: 0.35, col: dk, gcol: glass, mull: 0.1 });
        kit.opening(G, 0, w, sill + h * 0.48, v0 + h, { w: aw * 0.5, h: h * 0.38, sill: h * 0.06, type: 'round', depth: 0.35, col: dk, gcol: glass, mull: 0.1, frame: 0.14 });
      }
      kit.quad('plain', F.P(a, v0 + 0.02), F.P(a + w, v0 + 0.02), F.P(a + w, v0 + 0.02, -deep), F.P(a, v0 + 0.02, -deep), dk, [0, 1, 0]);
      if (!lo) kit.block(F, cx - aw / 2, cx + aw / 2, v0 + 1.0, v0 + 1.18, -0.35, -0.15, trim);
      if (!lo) for (let x = cx - aw / 2 + 0.3; x < cx + aw / 2; x += 1.1) kit.block(F, x - 0.09, x + 0.09, v0 + 0.02, v0 + 1.0, -0.32, -0.18, trim, 'plain', false);
    }
    const spring = v0 + h * 0.93 - Math.min(h * 0.93 * 0.6, w * 0.38);
    for (let i = 0; i <= n; i++) {
      const u = u0 + i * w;
      for (const s of pair && !lo ? [-1, 1] : [0]) {
        const uu = clamp(u + s * w * 0.075, u0 + 0.35, u1 - 0.35);
        kit.column(F, uu, 0.45, v0, spring - v0, w * 0.052, trim);
      }
      if (!lo) kit.block(F, Math.max(u0, u - w * 0.14), Math.min(u1, u + w * 0.14), spring, spring + 0.45, 0, 0.75, trim);
    }
  };
  // upper tier: one large arch between two small ones
  const triple = (F, u0, u1, v0, h) => {
    const L = u1 - u0, side = L * 0.27;
    for (const [a, b, ww, hh] of [[u0, u0 + side, 0.5, 0.62], [u0 + side, u1 - side, 0.68, 0.9], [u1 - side, u1, 0.5, 0.62]]) {
      if (lo && ww < 0.6) { kit.rect(F, a, b, v0, v0 + h, 0, c2); continue; }
      kit.opening(F, a, b, v0, v0 + h, { w: (b - a) * ww, h: h * hh, sill: h * 0.05, type: 'round', depth: 1.0, col: c2, gcol: glass, mull: 0.14, mcol: 0x9d896a, frame: 0.3, seg: lo ? 2 : 4 });
      if (!lo && F.n[0] * S[0] + F.n[1] * S[1] > -0.5) for (const s of [-1, 1]) kit.column(F, (a + b) / 2 + s * ((b - a) * ww / 2 + 0.28), 0.3, v0 + h * 0.05, h * hh - (b - a) * ww * 0.5, 0.2, trim);
    }
  };
  const smallRow = (F, v0, h, bw, col = c) => {
    const n = Math.max(1, Math.round(F.L / (lo ? bw * 3 : bw)));
    kit.row(F, 0, F.L, v0, v0 + h, n, { w: F.L / n * 0.5, h: h * 0.7, sill: h * 0.15, type: 'round', depth: 0.45, col, gcol: glass, frame: lo ? 0 : 0.14, seg: lo ? 2 : 3 });
  };

  // ---- long central front: base, arcade on columns, six floors of small windows, crenellation
  const Fm = wall(-31, 0, 31, 0, 0, 1);
  const bayM = 62 / 11;
  base(Fm, 0, bayM * 4, bayM, false); base(Fm, bayM * 4, bayM * 7, bayM, true); base(Fm, bayM * 7, 62, bayM, false);
  kit.band(Fm, 0, 62, 8.6, 0.8, 0.8, trim);
  loggia(Fm, 0, 62, 9.4, 7.2, 11, 1.5, false);
  kit.band(Fm, 0, 62, 16.6, 0.8, 0.9, trim);
  grid(Fm, 0, 62, 17.4, 5, 2.75, 3.1);
  kit.band(Fm, 0, 62, 31.15, 0.9, 1.0, trim);
  merlons(Fm, 32.05);
  // monumental stair up to the three doors
  for (let i = 0; i < (lo ? 3 : 9); i++) {
    const n = lo ? 3 : 9, hh = 1.6 * (n - i) / n, depth = 1.6 + (i + 1) * 4.8 / n;
    kit.block(Fm, 31 - 11 - i * 0.25, 31 + 11 + i * 0.25, hh - 1.6 / n, hh, 0, depth, 0xb9aa8e, 'plain', false);
  }
  // ---- rear front of the central block
  const Fr = wall(31, -15, -31, -15, 0, -1);
  base(Fr, 0, 62, 6.2, false); kit.band(Fr, 0, 62, 8.6, 0.8, 0.6, trim);
  grid(Fr, 0, 62, 9.4, 8, 2.72, 3.1); kit.band(Fr, 0, 62, 31.15, 0.9, 0.9, trim); merlons(Fr, 32.05, 3.0);
  roof(-33, 33, -15, 0, 32.1);

  for (const m of [-1, 1]) {
    const X = u => m * u;
    // ---- rear end blocks
    const re = [wall(X(52), -19, X(33), -19, 0, -1), wall(X(52), -1, X(52), -19, m, 0), wall(X(33), -19, X(33), -15, -m, 0), wall(X(48), -1, X(52), -1, 0, 1)];
    for (const F of re) {
      base(F, 0, F.L, 6, false); kit.band(F, 0, F.L, 8.6, 0.8, 0.6, trim);
      if (F.L > 8) { loggia(F, 0, F.L, 9.4, 9, 3, 1.0); kit.band(F, 0, F.L, 18.4, 0.8, 0.8, trim); grid(F, 0, F.L, 19.2, 4, 3, 3); }
      else grid(F, 0, F.L, 9.4, 7, 3.11, 3.2);
      kit.band(F, 0, F.L, 31.15, 0.9, 0.9, trim); merlons(F, 32.05, 2.0);
    }
    roof(X(33), X(52), -19, -1, 32.1);
    for (const u of lo ? [] : [33.9, 51.1]) for (const s of [-18.1, -1.9]) turret(X(u), s, 32.1, 0.85, 2.0);
    // ---- wing between the court and the outer side
    const wOut = wall(X(48), 28, X(48), -1, m, 0), wIn = wall(X(33), 0, X(33), 28, -m, 0);
    for (const F of [wOut, wIn]) {
      base(F, 0, F.L, 5.6, false); kit.band(F, 0, F.L, 8.6, 0.8, 0.7, trim);
      loggia(F, 0, F.L, 9.4, 9, 5, 1.2);
      kit.band(F, 0, F.L, 18.4, 0.8, 0.8, trim); smallRow(F, 19.2, 4.6, 2.9); kit.band(F, 0, F.L, 23.8, 0.5, 0.45, trim);
      smallRow(F, 24.3, 4.4, 2.9, c2); kit.band(F, 0, F.L, 28.7, 0.8, 0.9, trim); merlons(F, 29.5);
    }
    roof(X(33), X(48), -1, 28, 29.55);
    // ---- the tall end pavilion towards the sea
    const front = m < 0 ? wall(-52, 47, -31, 47, 0, 1) : wall(31, 47, 52, 47, 0, 1);
    const outer = wall(X(52), 47, X(52), 28, m, 0), inner = wall(X(31), 28, X(31), 47, -m, 0), back = wall(X(31), 28, X(52), 28, 0, -1);
    for (const F of [front, outer, inner]) {
      base(F, 0, F.L, F.L / 3, false);
      kit.band(F, 0, F.L, 8.6, 0.9, 1.0, trim);
      loggia(F, 0.9, F.L - 0.9, 9.5, 13.2, 3, 2.2);
      kit.rect(F, 0, 0.9, 9.5, 22.7, 0, c2); kit.rect(F, F.L - 0.9, F.L, 9.5, 22.7, 0, c2);
      kit.band(F, 0, F.L, 22.7, 1.2, 1.3, trim);
    }
    base(back, 0, back.L, 7, false); grid(back, 0, back.L, 8.6, 5, 2.82, 3.2); kit.band(back, 0, back.L, 22.7, 1.2, 0.9, trim);
    const u0 = Math.min(X(31), X(52)), u1 = Math.max(X(31), X(52));
    roof(u0, u1, 28, 47, 23.95);
    // second tier, set back behind a terrace
    const t2 = [wall(u0 + 1.2, 45.8, u1 - 1.2, 45.8, 0, 1), wall(X(50.8), 45.8, X(50.8), 29.2, m, 0), wall(X(32.2), 29.2, X(32.2), 45.8, -m, 0), wall(u1 - 1.2, 29.2, u0 + 1.2, 29.2, 0, -1)];
    for (const F of t2) { triple(F, 0, F.L, 23.9, 8.6); kit.band(F, 0, F.L, 32.5, 1.0, 1.1, trim); merlons(F, 33.5); }
    roof(u0 + 1.2, u1 - 1.2, 29.2, 45.8, 33.55);
    for (const u of [32.3, 50.7]) for (const s of [29.3, 45.7]) turret(X(u), s, 33.5, 1.05, 3.0);
    // third tier
    const t3 = [wall(u0 + 4, 43, u1 - 4, 43, 0, 1), wall(X(48), 43, X(48), 32, m, 0), wall(X(35), 32, X(35), 43, -m, 0), wall(u1 - 4, 32, u0 + 4, 32, 0, -1)];
    for (const F of t3) { triple(F, 0, F.L, 33.5, 7.0); kit.band(F, 0, F.L, 40.5, 0.9, 0.9, trim); merlons(F, 41.4, 1.6); }
    roof(u0 + 4, u1 - 4, 32, 43, 41.45);
    for (const u of [35.1, 47.9]) for (const s of [32.1, 42.9]) turret(X(u), s, 41.4, 0.9, 2.6);
    turret(X(41.5), 43.2, 42.9, 0.6, 1.3);
  }
  return kit.finish('hokumet-evi');
}

/* ================= 4. Carpet Museum ================= */
// an original pattern: eight-pointed medallions on cream panels, drawn here, not copied from any carpet
let carpetCache = null;
function carpetTexture(T) {
  if (carpetCache) return carpetCache;
  const S = 512, c = typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: S, height: S }) : new OffscreenCanvas(S, S);
  const g = c.getContext('2d'), gold = '#a5772f', dk = '#6e4a20', cream = '#e6dcc4';
  g.fillStyle = cream; g.fillRect(0, 0, S, S);
  const star = (x, y, r1, r2, n, fill, rot = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, r = i % 2 ? r2 : r1; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fillStyle = fill; g.fill(); };
  const diamond = (x, y, r, fill) => star(x, y, r, r * 0.42, 4, fill);
  for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S]]) { star(x, y, 96, 70, 8, gold); star(x, y, 58, 40, 8, cream, PI / 8); star(x, y, 36, 16, 8, dk); }
  const m = S / 2;
  star(m, m, 196, 150, 8, gold); star(m, m, 164, 128, 8, cream); star(m, m, 140, 96, 8, dk, PI / 8);
  star(m, m, 108, 82, 16, gold); star(m, m, 76, 52, 8, cream); star(m, m, 60, 24, 8, gold, PI / 8); star(m, m, 20, 12, 8, dk);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; diamond(m + Math.cos(a) * 122, m + Math.sin(a) * 122, 15, cream); diamond(m + Math.cos(a + PI / 8) * 205, m + Math.sin(a + PI / 8) * 205, 13, gold); }
  for (const [x, y] of [[m, 0], [m, S], [0, m], [S, m]]) { diamond(x, y, 46, gold); diamond(x, y, 24, cream); diamond(x, y, 11, dk); }
  g.strokeStyle = 'rgba(120,104,78,.75)'; g.lineWidth = 6; g.strokeRect(0, 0, S, S);
  g.strokeStyle = 'rgba(165,119,47,.55)'; g.lineWidth = 3; g.strokeRect(14, 14, S - 28, S - 28);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return (carpetCache = t);
}
function carpetMuseum(THREE, quality, opts) {
  const o = { lon: 49.835574, lat: 40.359860 }, kit = new Kit(THREE, quality, 14, opts), lo = kit.lo; kit.weather = 0.35;
  const ux = 0.983, uz = 0.183, sx = -uz, sz = ux, M = [1, 1], HL = 56;
  const W = (u, s, y) => [M[0] + ux * u + sx * s, y, M[1] + uz * u + sz * s];
  const gold = 0xa9803a, gold2 = 0xc79c4e, goldDk = 0x6f5226, dark = 0x55504a;
  // cross-section of the roll: a slightly tilted, flattened loop
  const CY = 12.6, A = 11.6, B = 9.8, tilt = 0.14, ct = Math.cos(tilt), st = Math.sin(tilt);
  const sec = (a, k = 1) => { // a: angle, 0 = towards the sea, PI/2 = top
    const x = Math.cos(a), y = Math.sin(a), px = Math.sign(x) * Math.pow(Math.abs(x), 0.88) * A * k, py = Math.sign(y) * Math.pow(Math.abs(y), 0.88) * B * k;
    return [px * ct - py * st, CY + px * st + py * ct];
  };
  const seg = lo ? 28 : 72;
  const tube = new THREE.MeshStandardMaterial({ map: carpetTexture(THREE), roughness: 0.4, metalness: 0.3 });
  {
    const u = { uFlood: { value: 0 } };
    patch(tube, 'bkCarpet', u, 'varying float vHt;\n', 'vHt = position.y;', 'uniform float uFlood;\nvarying float vHt;\n', [['emissivemap_fragment', 'totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.66,.3)*uFlood;']]);
    kit.night.push(v => { u.uFlood.value = 0.55 * v; });
  }
  tube.name = 'carpet';
  { // patterned skin
    const pos = [], nor = [], uv = [], idx = [], inset = 3.4;
    let arc = 0, prev = null;
    for (let j = 0; j <= seg; j++) {
      const a = -PI / 2 + j / seg * TAU, p = sec(a), q = sec(a + 0.01), r = sec(a - 0.01);
      if (prev) arc += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      prev = p;
      const n = unit([(q[1] - r[1]), -(q[0] - r[0]), 0]);
      for (const e of [-1, 1]) {
        pos.push(...W(e * (HL - inset), p[0], p[1])); nor.push(sx * n[0], n[1], sz * n[0]);
        uv.push(e * (HL - inset) / 6.6, arc / 6.6);
      }
    }
    const V = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const fwd = dot3(cross(sub3(V(1), V(0)), sub3(V(2), V(0))), [nor[0], nor[1], nor[2]]) > 0;
    for (let j = 0; j < seg; j++) { const a = j * 2, b = a + 1, c = a + 2, d = a + 3; if (fwd) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, tube); mesh.name = 'carpet'; mesh.castShadow = mesh.receiveShadow = true;
    kit.extra.push(mesh);
  }
  // thick gilded rims: concentric rolled layers stepping in towards the glass
  for (const e of [-1, 1]) {
    const P = (j, k, d) => { const p = sec(-PI / 2 + j / seg * TAU, k); return W(e * (HL - d), p[0], p[1]); };
    const layers = lo ? [[1.012, 3.4], [1.02, 0], [0.86, 0], [0.84, 1.6]] : [[1.012, 3.4], [1.02, 2.2], [1.04, 2.0], [1.035, 0.15], [0.99, 0], [0.975, 0.22], [0.955, 0.22], [0.945, 0], [0.915, 0], [0.9, 0.3], [0.875, 0.3], [0.865, 0.05], [0.83, 0.2], [0.815, 2.4]];
    for (let i = 0; i < layers.length - 1; i++) {
      const [k0, d0] = layers[i], [k1, d1] = layers[i + 1], colr = [gold, gold, gold2, gold2, goldDk, goldDk, gold, goldDk, gold2, goldDk, gold, gold2, gold][i % 13];
      for (let j = 0; j < seg; j++) {
        const a = P(j, k0, d0), b = P(j + 1, k0, d0), c = P(j + 1, k1, d1), d = P(j, k1, d1);
        const m = sec(-PI / 2 + (j + 0.5) / seg * TAU), nr = [sx * m[0], m[1] - CY, sz * m[0]], inward = k1 < k0 - 0.001, along = Math.abs(d1 - d0) > Math.abs(k1 - k0) * 12;
        const h = along ? (d1 > d0 && k0 < 0.9 ? nr.map(v => -v) : nr) : [e * ux, 0, e * uz];
        kit.quad('metal', a, b, c, d, colr, h);
      }
    }
    // glazed end: deeply recessed curtain wall with a white grid
    const gd = 2.4, kin = 0.815;
    const mid = W(e * (HL - gd), 0, CY);
    for (let j = 0; j < seg; j++) kit.tri('win', mid, P(j, kin, gd), P(j + 1, kin, gd), 0x6f93ad, [e * ux, 0, e * uz]);
    const halfAt = s => B * kin * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s) / (A * kin), 1.9)), 0.5);
    const bar = (s0, y0, s1, y1, th) => { const a = W(e * (HL - gd + 0.12), s0, y0), b = W(e * (HL - gd + 0.12), s1, y1), dy = s0 === s1 ? [sx * th, 0, sz * th] : [0, th, 0];
      kit.quad('metal', a, b, [b[0] + dy[0], b[1] + dy[1], b[2] + dy[2]], [a[0] + dy[0], a[1] + dy[1], a[2] + dy[2]], 0xdfe3e6, [e * ux, 0, e * uz]); };
    if (!lo) {
      for (let s = -8.4; s <= 8.5; s += 1.4) { const hh = halfAt(s); bar(s, CY - hh + s * st, s, CY + hh + s * st, 0.09); }
      for (let y = -6; y <= 6.1; y += 3) { const hw = A * kin * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y) / (B * kin), 1.9)), 0.5); bar(-hw, CY + y - hw * st, hw, CY + y + hw * st, 0.11); }
    }
    // the curl of the carpet end: a gilded tongue sweeping across the glass
    const tongue = [];
    for (let i = 0; i <= (lo ? 8 : 20); i++) { const t = i / (lo ? 8 : 20); tongue.push([lerp(-9.4, 6.5, t), CY - 2.2 - 3.4 * Math.pow(t, 3) + Math.sin(t * PI) * 0.6]); }
    for (let i = 0; i < tongue.length - 1; i++) {
      const [s0, y0] = tongue[i], [s1, y1] = tongue[i + 1];
      const q = (s, y, d) => W(e * (HL - d), s, y);
      kit.quad('metal', q(s0, y0, 0.3), q(s1, y1, 0.3), q(s1, y1 + 1.25, 0.3), q(s0, y0 + 1.25, 0.3), gold2, [e * ux, 0, e * uz]);
      kit.quad('metal', q(s0, y0 + 1.25, gd), q(s1, y1 + 1.25, gd), q(s1, y1 + 1.25, 0.3), q(s0, y0 + 1.25, 0.3), gold, [0, 1, 0]);
      kit.quad('metal', q(s0, y0, gd), q(s1, y1, gd), q(s1, y1, 0.3), q(s0, y0, 0.3), goldDk, [0, -1, 0]);
      if (!lo) for (const f of [0.32, 0.62]) kit.quad('metal', q(s0, y0 + f * 1.25, 0.24), q(s1, y1 + f * 1.25, 0.24), q(s1, y1 + f * 1.25 + 0.14, 0.24), q(s0, y0 + f * 1.25 + 0.14, 0.24), goldDk, [e * ux, 0, e * uz]);
    }
  }
  // the unrolled edge: a striped gilded canopy sliding out from under the roll towards the sea
  const flap = (u0, u1) => {
    const n = lo ? 10 : 34, us = Array.from({ length: n + 1 }, (_, i) => lerp(u0, u1, i / n));
    const prof = u => { // [s, y] from the belly of the roll to the lip
      const t = clamp((u - u0) / (u1 - u0));
      const yl = 5.1 + 1.9 * smooth((t - 0.55) / 0.45) - 0.9 * Math.sin(t * PI), sl = 13.2 + 5.2 * smooth((t - 0.45) / 0.55);
      return [[4.5, 4.4 + 0.2 * t], [8.5, 4.6], [11.4, (yl + 5.4) / 2], [sl, yl]];
    };
    const stripes = lo ? 3 : 9;
    for (let i = 0; i < n; i++) {
      const a = prof(us[i]), b = prof(us[i + 1]);
      for (let k = 0; k < 3; k++) for (let s = 0; s < (k === 2 ? stripes : 1); s++) {
        const f0 = s / (k === 2 ? stripes : 1), f1 = (s + 1) / (k === 2 ? stripes : 1);
        const at = (p, u, f, dy = 0) => W(u, lerp(p[k][0], p[k + 1][0], f), lerp(p[k][1], p[k + 1][1], f) + dy);
        kit.quad('metal', at(a, us[i], f0), at(b, us[i + 1], f0), at(b, us[i + 1], f1), at(a, us[i], f1), k < 2 ? gold : [gold2, goldDk, gold][s % 3], [0, 1, 0]);
      }
      const la = a[3], lb = b[3];
      kit.quad('metal', W(us[i], la[0], la[1]), W(us[i + 1], lb[0], lb[1]), W(us[i + 1], lb[0], lb[1] - 1.1), W(us[i], la[0], la[1] - 1.1), gold2, [sx, 0, sz]);
      if (!lo) kit.quad('metal', W(us[i], la[0] + 0.03, la[1] - 0.45), W(us[i + 1], lb[0] + 0.03, lb[1] - 0.45), W(us[i + 1], lb[0] + 0.03, lb[1] - 0.65), W(us[i], la[0] + 0.03, la[1] - 0.65), goldDk, [sx, 0, sz]);
      kit.quad('plain', W(us[i], a[1][0], a[1][1] - 0.5), W(us[i + 1], b[1][0], b[1][1] - 0.5), W(us[i + 1], lb[0], lb[1] - 1.1), W(us[i], la[0], la[1] - 1.1), 0x8d857a, [0, -1, 0]);
    }
  };
  flap(-HL + 6, HL + 3);
  // lower floor: glass between dark grey piers, set back under the canopy; entrance with doors
  const floor1 = (s, u0, u1, n, out) => {
    const F = kit.facade([M[0] + ux * u0 + sx * s, M[1] + uz * u0 + sz * s], [M[0] + ux * u1 + sx * s, M[1] + uz * u1 + sz * s], out);
    kit.row(F, 0, F.L, 0.5, 4.5, lo ? Math.ceil(n / 3) : n, { w: F.L / (lo ? Math.ceil(n / 3) : n) - 0.5, h: 3.6, sill: 0.15, type: 'flat', depth: 0.5, col: dark, key: 'plain', gcol: 0x56748a, mull: 0.1, mcol: 0xbfc4c8 });
    kit.block(F, 0, F.L, 4.5, 4.85, -0.6, 0.15, 0x9a938a);
  };
  floor1(8.2, -HL + 8, HL - 6, 30, [sx, sz]);
  floor1(-8.2, HL - 6, -HL + 8, 30, [-sx, -sz]);
  for (const [u, o1] of [[-HL + 8, -1], [HL - 6, 1]]) {
    const F = kit.facade([M[0] + ux * u + sx * 8.2, M[1] + uz * u + sz * 8.2], [M[0] + ux * u - sx * 8.2, M[1] + uz * u - sz * 8.2], [o1 * ux, o1 * uz]);
    kit.row(F, 0, F.L, 0.5, 4.5, lo ? 2 : 6, { w: F.L / (lo ? 2 : 6) - 0.45, h: 3.6, sill: 0.15, type: 'flat', depth: 0.4, col: dark, key: 'plain', gcol: 0x56748a });
  }
  // plinth and paving
  const plinth = [W(-HL - 2, 17, 0), W(HL + 2, 17, 0), W(HL + 2, -13, 0), W(-HL - 2, -13, 0)].map(p => [p[0], p[2]]);
  kit.prism('plain', plinth, 0, 0.5, 0xbcb3a2);
  return kit.finish('xalca-muzeyi');
}

/* ================= 6. Old City wall with the Double Gate ================= */
function cityWall(THREE, quality, opts) {
  const o = { lon: 49.8357, lat: 40.3687 }, kit = new Kit(THREE, quality, 9, opts), lo = kit.lo; kit.floodK = 1.3;
  const col = 0xc0a478, col2 = 0xc9ae82, cap = 0xd3ba8e, dk = 0x8a7356;
  const west = [[-119, 44.5], [-97, 35.5], [-72, 25.5], [-48, 12.5], [-23, -0.5], [6, -8], [26, -8], [35, -8]];
  const east = [[65, -8], [95, -8], [106, 0], [116, 8]];
  const TH = 3.2, H = 9.0;
  // rounded merlon with a slit, standing on a facade at height v
  const merlon = (F, u, v, w, h, d0, d1) => {
    kit.block(F, u - w / 2, u + w / 2, v, v + h * 0.68, d0, d1, col, 'stone', false);
    if (lo) return;
    const n = 4, pts = Array.from({ length: n + 1 }, (_, i) => { const a = PI * i / n; return [u - Math.cos(a) * w / 2, v + h * 0.68 + Math.sin(a) * h * 0.32]; });
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      kit.quad('plain', F.P(a[0], v + h * 0.68, d1), F.P(b[0], v + h * 0.68, d1), F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), cap, F.front);
      kit.quad('plain', F.P(a[0], v + h * 0.68, d0), F.P(b[0], v + h * 0.68, d0), F.P(b[0], b[1], d0), F.P(a[0], a[1], d0), col2, [-F.n[0], 0, -F.n[1]]);
      kit.quad('plain', F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), cap, [F.dx * ((a[0] + b[0]) / 2 - u), 1, F.dz * ((a[0] + b[0]) / 2 - u)]);
    }
    kit.rect(F, u - 0.07, u + 0.07, v + h * 0.2, v + h * 0.7, d1 + 0.012, 0x2a2118, 'plain');
  };
  const merlons = (F, u0, u1, v, step = 2.0, d0 = -0.55, d1 = 0) => {
    const n = Math.max(1, Math.floor((u1 - u0) / (lo ? step * 2 : step))), s = (u1 - u0) / n;
    for (let i = 0; i < n; i++) merlon(F, u0 + (i + 0.5) * s, v, s * 0.66, 1.55, d0, d1);
  };
  for (const line of [west, east]) for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1];
    let nx = -(b[1] - a[1]), nz = b[0] - a[0]; const L = Math.hypot(nx, nz); nx /= L; nz /= L;
    if (nz > 0) { nx = -nx; nz = -nz; } // outer face looks north
    const off = (p, s) => [p[0] + nx * s, p[1] + nz * s];
    for (const s of [1, -1]) {
      const F = kit.facade(off(a, s * TH / 2), off(b, s * TH / 2), [nx * s, nz * s]);
      // battered foot, wall face, string course
      kit.quad('rubble', F.P(0, 0, 0.75), F.P(F.L, 0, 0.75), F.P(F.L, 2.6, 0), F.P(0, 2.6, 0), 0xae9269, [nx * s, 0.4, nz * s]);
      kit.rect(F, 0, F.L, 2.6, H, 0, col, 'rubble');
      kit.block(F, 0, F.L, H - 0.15, H + 0.2, 0, 0.25, cap);
      merlons(F, 0, F.L, H + 0.2);
      if (!lo) for (let u = 3; u < F.L - 1; u += 5.5) { kit.rect(F, u - 0.12, u + 0.12, 5.6, 6.9, 0.015, 0x231b13, 'plain'); kit.block(F, u - 0.34, u + 0.34, 6.9, 7.12, 0, 0.1, cap); }
    }
    kit.quad('plain', [...off(a, TH / 2)].reduce((p, v, k) => (p[k * 2] = v, p), [0, H, 0]), [off(b, TH / 2)[0], H, off(b, TH / 2)[1]], [off(b, -TH / 2)[0], H, off(b, -TH / 2)[1]], [off(a, -TH / 2)[0], H, off(a, -TH / 2)[1]], dk, [0, 1, 0]);
  }
  // round towers: battered drum, corbelled gallery, merlons around
  const tower = (x, z, r, h) => {
    const seg = lo ? 12 : 30;
    kit.revolve('rubble', x, z, [[r + 0.85, 0], [r + 0.15, 2.8], [r, h - 0.9]], seg, col);
    kit.revolve('plain', x, z, [[r, h - 0.9], [r + 0.2, h - 0.75], [r + 0.2, h - 0.55], [r, h - 0.45]], seg, cap);
    kit.revolve('stone', x, z, [[r, h - 0.45], [r + 0.5, h + 0.25], [r + 0.5, h + 1.0], [r + 0.05, h + 1.0], [r + 0.05, h + 0.35], [0.05, h + 0.35]], seg, col2);
    const nc = lo ? 0 : Math.round(TAU * r / 0.9);
    for (let i = 0; i < nc; i++) { const a = i / nc * TAU; kit.box('plain', x + Math.cos(a) * (r + 0.22), h - 0.45, z + Math.sin(a) * (r + 0.22), 0.6, 0.55, 0.3, cap, -a); }
    const nm = Math.round(TAU * (r + 0.4) / (lo ? 3.6 : 1.75));
    for (let i = 0; i < nm; i++) {
      const a0 = i / nm * TAU, a1 = (i + 0.64) / nm * TAU, R = r + 0.5;
      const F = kit.facade([x + Math.cos(a0) * R, z + Math.sin(a0) * R], [x + Math.cos(a1) * R, z + Math.sin(a1) * R], [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2)]);
      merlon(F, F.L / 2, h + 1.0, F.L, 1.35, -0.45, 0);
    }
    for (const a of [-PI / 2, -PI / 2 + 0.9, -PI / 2 - 0.9]) kit.box('plain', x + Math.cos(a) * (r + 0.1), h * 0.6, z + Math.sin(a) * (r + 0.1), 0.25, 1.4, 0.26, 0x231b13, -a);
  };
  for (const [x, z] of [[-118, 45], [-97, 36], [-72, 26], [-48, 12], [-23, -1], [7, -9], [95, -9.5]]) tower(x, z, 3.3, 10.2);
  tower(36, -9, 3.9, 12.6); tower(64, -9, 3.9, 12.6);
  // Qosha Gala: two pointed gateways in one tall front
  const gx = 50, gz = -8, GH = 11.2, D = 4.6, half = 11;
  for (const s of [-1, 1]) { // -1 = outer (north) face, 1 = inner
    const zf = gz + s * D / 2;
    const F = kit.facade([gx + s * -half, zf], [gx + s * half, zf], [0, s]);
    for (let i = 0; i < 2; i++) {
      const a = i * half, cx = a + half / 2;
      kit.opening(F, a, a + half, 0, 8.3, { w: 4.9, h: 6.9, type: 'pointed', depth: D / 2, col, through: true, seg: lo ? 3 : 8, key: 'rubble', reveal: dk });
      kit.rect(F, a, a + half, 8.3, GH, 0, col, 'rubble');
      if (!lo) {
        // moulded pointed arch and the rectangular frame around it
        const pts = kit.arch(cx, 0, 4.9, 6.9, 'pointed', 8);
        for (let j = 1; j < pts.length - 2; j++) {
          const p = pts[j], q = pts[j + 1], g = v => [cx + (v[0] - cx) * 1.18, v[1] + 0.42 * Math.min(1, (v[1] - 2.5) / 2.5)];
          const P2 = g(p), Q2 = g(q);
          kit.quad('plain', F.P(p[0], p[1], 0.22), F.P(q[0], q[1], 0.22), F.P(Q2[0], Q2[1], 0.22), F.P(P2[0], P2[1], 0.22), cap, F.front);
          kit.quad('plain', F.P(P2[0], P2[1]), F.P(Q2[0], Q2[1]), F.P(Q2[0], Q2[1], 0.22), F.P(P2[0], P2[1], 0.22), col2, [0, 1, 0]);
        }
        for (const e of [-1, 1]) kit.block(F, cx + e * 3.35 - 0.22, cx + e * 3.35 + 0.22, 0, 7.9, 0, 0.3, col2);
        kit.block(F, cx - 3.57, cx + 3.57, 7.65, 7.95, 0, 0.34, cap);
        // projecting gallery on corbels above each gate (machicolation)
        const gw = 5.2, gy = 8.75, n = 6, bw = gw / n;
        kit.block(F, cx - gw / 2, cx + gw / 2, gy + 1.15, gy + 1.5, 0, 0.72, cap);
        kit.block(F, cx - gw / 2, cx + gw / 2, gy + 1.5, gy + 1.85, 0, 0.6, col2, 'stone');
        for (let k = 0; k <= n; k++) { const u = cx - gw / 2 + k * bw; kit.block(F, u - 0.13, u + 0.13, gy - 0.35, gy + 0.1, 0, 0.32, cap); kit.block(F, u - 0.13, u + 0.13, gy + 0.1, gy + 1.15, 0, 0.68, col2); }
        for (let k = 0; k < n; k++) {
          const G = kit.facade(F.xz(cx - gw / 2 + k * bw + 0.13, 0.6), F.xz(cx - gw / 2 + (k + 1) * bw - 0.13, 0.6), F.n);
          kit.opening(G, 0, G.L, gy + 0.1, gy + 1.15, { w: G.L, h: 0.95, type: 'pointed', depth: 0.45, col: col2, glass: 'plain', gcol: 0x2a2016, seg: 3, reveal: dk });
        }
        // row of small square holes under the parapet
        for (let u = a + 0.8; u < a + half - 0.4; u += 1.15) kit.rect(F, u, u + 0.42, 10.55, 10.95, 0.015, 0x231b13, 'plain');
      }
    }
    kit.block(F, 0, 2 * half, GH - 0.1, GH + 0.25, 0, 0.3, cap);
    merlons(F, 0, 2 * half, GH + 0.25, 1.75);
  }
  for (const x of [gx - half, gx + half]) kit.quad('rubble', [x, 0, gz - D / 2], [x, 0, gz + D / 2], [x, GH, gz + D / 2], [x, GH, gz - D / 2], col, [x - gx, 0, 0]);
  kit.quad('plain', [gx - half, GH, gz - D / 2], [gx + half, GH, gz - D / 2], [gx + half, GH, gz + D / 2], [gx - half, GH, gz + D / 2], dk, [0, 1, 0]);
  for (const x of [gx - 5.5, gx + 5.5]) for (const z of [gz - D / 2 - 0.9, gz + D / 2 + 0.9]) kit.box('lamp', x, 7.2, z, 0.3, 0.45, 0.22, 0xffffff);
  return kit.finish('qala-divarlari');
}

/* ================= 7. Shirvanshahs' Palace ================= */
function shirvanshah(THREE, quality, opts) {
  const o = { lon: 49.833438, lat: 40.366186 }, kit = new Kit(THREE, quality, 9, opts), lo = kit.lo; kit.weather = 0.8;
  const col = 0xd2bd93, col2 = 0xdcc9a0, trim = 0xe6d5ae, base = 0xb9a27a, dark = 0x2b2118, dome = 0xcbb890;
  const wall = local('palwall', o);
  for (let i = 0; i < wall.length - 1; i++) {
    const a = wall[i], b = wall[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.8) continue;
    kit.beam('rubble', a, b, 0, 3.5, 0.9, base, 0.5);
    kit.beam('plain', a, b, 3.5, 0.3, 1.15, trim, 0.5);
  }
  // a tall portal (pishtaq): frame within frame around a deep pointed niche
  const portal = (F, cx, w, h, proud) => {
    const hw = w / 2, iw = w * 0.58, ih = h * 0.82;
    const G = kit.facade(F.xz(cx - hw, proud), F.xz(cx + hw, proud), F.n);
    kit.opening(G, 0, w, 0, h, { w: iw, h: ih, type: 'pointed', depth: proud + 1.1, col: col2, glass: 'stone', gcol: col, seg: lo ? 3 : 8, reveal: col });
    for (const [u, d] of [[0, -1], [w, 1]]) kit.quad('stone', G.P(u, 0), G.P(u, 0, -proud), G.P(u, h, -proud), G.P(u, h), col2, [d * G.dx, 0, d * G.dz]);
    kit.quad('plain', G.P(0, h), G.P(w, h), G.P(w, h, -proud), G.P(0, h, -proud), trim, [0, 1, 0]);
    for (const [t, d] of lo ? [[0.3, 0.15]] : [[0.22, 0.2], [0.55, 0.12], [0.95, 0.16]]) {
      const x0 = hw - iw / 2 - t, x1 = hw + iw / 2 + t, y1 = ih + t * 1.5;
      if (x0 < 0.05) continue;
      kit.block(G, x0 - 0.13, x0, 0, y1, 0, d, trim); kit.block(G, x1, x1 + 0.13, 0, y1, 0, d, trim); kit.block(G, x0 - 0.13, x1 + 0.13, y1, y1 + 0.13, 0, d, trim);
    }
    kit.block(G, -0.2, w + 0.2, h, h + 0.3, -0.2, 0.3, trim); kit.block(G, -0.1, w + 0.1, h + 0.3, h + 0.55, -0.1, 0.18, col2, 'stone');
    const D = kit.facade(G.xz(hw - 1, -(proud + 1.05)), G.xz(hw + 1, -(proud + 1.05)), F.n);
    kit.opening(D, 0, 2, 0, ih * 0.56, { w: 1.6, h: ih * 0.5, type: 'flat', depth: 0.2, col: col2, glass: 'metal', gcol: 0x4a3320, mull: 0.1, frame: 0.18 });
  };
  const domeAt = (x, z, y, r, drum = 1.3) => {
    kit.revolve('stone', x, z, [[r * 1.04, y], [r * 1.04, y + drum]], 8, col);
    kit.revolve('plain', x, z, [[r * 1.04, y + drum], [r * 1.14, y + drum + 0.14], [r * 1.14, y + drum + 0.3], [r * 0.98, y + drum + 0.32]], 8, trim);
    const prof = [];
    for (let i = 0; i <= (lo ? 5 : 12); i++) { const a = i / (lo ? 5 : 12) * PI / 2; prof.push([Math.max(0.02, Math.cos(a) * r * 0.97), y + drum + 0.32 + Math.sin(a) * r * 0.93 + Math.pow(i / (lo ? 5 : 12), 6) * r * 0.1]); }
    kit.revolve('plain', x, z, prof, lo ? 10 : 28, dome);
    kit.revolve('metal', x, z, [[0.14, y + drum + r * 1.3], [0.22, y + drum + r * 1.3 + 0.3], [0.05, y + drum + r * 1.3 + 0.5], [0.02, y + drum + r * 1.3 + 1.1]], 6, 0x9a8456);
  };
  // ---- the residential palace: two storeys of pointed windows in stone frames
  const pal = ccw(local('palace', o));
  eachEdge(pal, (a, b, n, L) => {
    const F = kit.facade(a, b, n), m = L < 3.2 ? 0 : Math.max(1, Math.round(L / (lo ? 7 : 3.7)));
    kit.block(F, 0, L, 0, 0.9, 0, 0.3, base, 'rubble', false);
    if (!m) { kit.rect(F, 0, L, 0.9, 11.4, 0, col); return; }
    kit.row(F, 0, L, 0.9, 5.4, m, { w: 0.85, h: 1.9, sill: 1.6, type: 'pointed', depth: 0.55, col, gcol: 0x33404c, frame: 0.2, mull: 0.08 });
    kit.row(F, 0, L, 5.4, 11.4, m, { w: 1.45, h: 3.3, sill: 1.1, type: 'pointed', depth: 0.65, col, gcol: 0x33404c, frame: 0.24, mull: 0.1 });
    kit.band(F, 0, L, 5.2, 0.3, 0.2, trim);
  });
  kit.cornice(pal, 11.4, 0.45, 0.4, trim);
  kit.prism('stone', pal, 11.85, 12.4, col2, false);
  kit.cap('plain', pal, 11.9, 0xa8956f);
  portal(kit.facade([19.8, 2.3], [19.8, -5.9], [1, 0]), 4.1, 7.6, 14.6, 1.1);
  domeAt(6, -8, 11.9, 4.6); domeAt(-12, 7, 11.9, 3.2, 1.0); domeAt(8, 8, 11.9, 2.4, 0.8);
  // ---- Divankhana: an open octagonal arcade round an inner chamber, on a raised floor
  const d = [-14.5, -29];
  const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * TAU; return [d[0] + Math.cos(a) * r, d[1] + Math.sin(a) * r]; });
  kit.prism('stone', oct(6.0), 0, 0.6, base);
  kit.prism('stone', oct(5.4), 0.6, 1.3, col);
  eachEdge(oct(5.0), (a, b, n, L) => {
    const F = kit.facade(a, b, n);
    kit.opening(F, 0, L, 1.3, 5.9, { w: L * 0.72, h: 4.15, type: 'pointed', depth: 0.55, col: col2, through: true, seg: lo ? 3 : 7, frame: 0.18, reveal: col });
    kit.opening(kit.facade(F.xz(L, -0.55), F.xz(0, -0.55), [-n[0], -n[1]]), 0, L, 1.3, 5.9, { w: L * 0.72, h: 4.15, type: 'pointed', depth: 0, col, through: true, seg: lo ? 3 : 7 });
    for (const u of [0, L]) kit.colAt(...F.xz(u, 0.12), 1.3, 2.5, 0.19, trim);
    kit.band(F, 0, L, 5.9, 0.55, 0.4, trim);
  });
  kit.cap('plain', oct(5.0), 6.45, 0xa8956f);
  eachEdge(oct(3.0), (a, b, n, L) => {
    const F = kit.facade(a, b, n);
    kit.opening(F, 0, L, 1.3, 6.45, { w: L * 0.6, h: 3.6, type: 'pointed', depth: 0.45, col, glass: n[0] > 0.5 ? 'metal' : 'stone', gcol: n[0] > 0.5 ? 0x4a3320 : col2, frame: 0.15 });
    kit.rect(F, 0, L, 6.45, 7.6, 0, col);
  });
  domeAt(d[0], d[1], 7.0, 3.05, 0.7);
  portal(kit.facade([d[0] + 5.2, d[1] + 2.4], [d[0] + 5.2, d[1] - 2.4], [1, 0]), 2.4, 4.8, 8.6, 0.7);
  // ---- court arcade on real columns, three sides
  const x0 = d[0] - 10.5, x1 = d[0] + 10.5, z0 = d[1] - 9.5, z1 = d[1] + 9.5;
  for (const [a, b, n] of [[[x0, z0], [x1, z0], [0, 1]], [[x1, z0], [x1, z1 - 7], [-1, 0]], [[x0, z1], [x0, z0], [1, 0]]]) {
    const F = kit.facade(a, b, n), m = Math.max(1, Math.round(F.L / 3.1)), w = F.L / m;
    const back = kit.facade(F.xz(0, -2.4), F.xz(F.L, -2.4), n);
    for (let i = 0; i < m; i++) {
      const u = i * w, pts = kit.arch(u + w / 2, 2.6, w - 0.42, 2.0, 'pointed', lo ? 3 : 7);
      for (const [dd, hint] of [[0, F.front], [-0.5, [-n[0], 0, -n[1]]]]) {
        kit.quad('stone', F.P(u, 2.6, dd), F.P(u + 0.21, 2.6, dd), F.P(u + 0.21, 5.1, dd), F.P(u, 5.1, dd), col2, hint);
        kit.quad('stone', F.P(u + w - 0.21, 2.6, dd), F.P(u + w, 2.6, dd), F.P(u + w, 5.1, dd), F.P(u + w - 0.21, 5.1, dd), col2, hint);
        for (let j = 1; j < pts.length - 2; j++) kit.quad('stone', F.P(pts[j][0], pts[j][1], dd), F.P(pts[j + 1][0], pts[j + 1][1], dd), F.P(pts[j + 1][0], 5.1, dd), F.P(pts[j][0], 5.1, dd), col2, hint);
      }
      for (let j = 1; j < pts.length - 2; j++) kit.quad('plain', F.P(pts[j][0], pts[j][1]), F.P(pts[j + 1][0], pts[j + 1][1]), F.P(pts[j + 1][0], pts[j + 1][1], -0.5), F.P(pts[j][0], pts[j][1], -0.5), col, [0, -1, 0]);
    }
    for (let i = 0; i <= m; i++) kit.colAt(...F.xz(i * w, -0.25), 0.3, 2.35, 0.21, trim);
    kit.block(F, -0.3, F.L + 0.3, 5.1, 5.45, -2.9, 0.3, trim);
    kit.block(F, 0, F.L, 0, 0.3, -2.4, 0.2, base, 'stone', false);
    kit.rect(back, 0, F.L, 0, 5.1, 0, col);
    kit.quad('stone', back.P(0, 0, -0.5), back.P(F.L, 0, -0.5), back.P(F.L, 5.1, -0.5), back.P(0, 5.1, -0.5), col, [-n[0], 0, -n[1]]);
  }
  // paved court, a small pool and cypresses
  kit.prism('plain', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, 0.06, 0xbfae8c);
  kit.revolve('plain', d[0] + 9, d[1] + 17, [[2.3, 0], [2.3, 0.55], [1.9, 0.55], [1.9, 0.2], [0.05, 0.2]], 8, trim);
  for (const [x, z, h] of [[-27, -12, 7.5], [-25, -15.5, 6], [3, -28, 8], [4, -33, 6.5]]) {
    kit.cyl('plain', x, 0, z, 0.14, 0.2, 1.2, 6, 0x5b4630);
    kit.revolve('plain', x, z, [[0.1, 0.8], [0.95, 2.0], [0.82, h * 0.6], [0.4, h * 0.85], [0.02, h]], lo ? 6 : 10, 0x34482c);
  }
  return kit.finish('sirvansahlar');
}

/* ================= 8. Philharmonic Hall ================= */
function philharmonic(THREE, quality, opts) {
  const o = { lon: 49.831674, lat: 40.364122 }, kit = new Kit(THREE, quality, 12, opts), lo = kit.lo; kit.weather = 0.45;
  const col = 0xdcaa4c, col2 = 0xe3b660, white = 0xeee7d4, base = 0xbfae8a, roof = 0x8b8173, gold = 0xc9a24a, wood = 0x4a2f1f, glass = 0x46586a;
  const ring = ccw(local('filarm', o));
  const balustrade = (F, v) => {
    kit.block(F, 0, F.L, v, v + 0.18, -0.35, 0.1, white, 'plain', false);
    if (lo) { kit.block(F, 0, F.L, v + 0.18, v + 1.0, -0.2, -0.05, white, 'plain', false); return; }
    for (let u = 0.35; u < F.L - 0.2; u += 0.55) kit.block(F, u - 0.09, u + 0.09, v + 0.18, v + 0.88, -0.22, -0.04, white, 'plain', false);
    kit.block(F, 0, F.L, v + 0.88, v + 1.06, -0.3, 0.06, white);
    for (let u = 0; u <= F.L; u += Math.max(3, F.L / Math.max(1, Math.round(F.L / 4.4)))) { kit.block(F, u - 0.22, u + 0.22, v + 0.18, v + 1.25, -0.4, 0.14, white, 'plain', false); }
  };
  // two storeys of arched windows, white surrounds and pilasters
  const facadeRun = (a, b, n) => {
    const F = kit.facade(a, b, n), L = F.L, m = L < 2.6 ? 0 : Math.max(1, Math.round(L / (lo ? 8 : 3.9)));
    kit.block(F, 0, L, 0, 1.2, 0, 0.3, base, 'stone', false);
    if (!m) { kit.rect(F, 0, L, 1.2, 15.0, 0, col, 'plain'); }
    else {
      const w = L / m;
      kit.row(F, 0, L, 1.2, 7.6, m, { w: Math.min(1.9, w * 0.55), h: 4.4, sill: 1.0, depth: 0.5, col, key: 'plain', gcol: glass, frame: 0.24, fcol: white, mull: 0.09, mcol: 0x5a3b24 });
      kit.row(F, 0, L, 7.6, 15.0, m, { w: Math.min(2.0, w * 0.56), h: 5.0, sill: 1.1, depth: 0.5, col: col2, key: 'plain', gcol: glass, frame: 0.3, fcol: white, mull: 0.09, mcol: 0x5a3b24 });
      if (!lo) for (let i = 0; i <= m; i++) {
        const u = clamp(i * w, 0.3, L - 0.3);
        kit.block(F, u - 0.3, u + 0.3, 1.2, 7.2, 0, 0.16, white);
        kit.block(F, u - 0.26, u + 0.26, 8.3, 14.0, 0, 0.14, white);
        kit.block(F, u - 0.42, u + 0.42, 14.0, 14.55, 0, 0.28, white);
      }
    }
    kit.band(F, 0, L, 7.2, 0.75, 0.55, white);
    kit.band(F, 0, L, 15.0, 1.1, 1.0, white);
    if (L > 1.5) balustrade(F, 16.1);
  };
  eachEdge(ring, (a, b, n) => facadeRun(a, b, n));
  kit.cap('plain', ring, 16.15, roof);
  // low gilded domes: over the rounded corner pavilion and over the entrance rotunda
  const goldDome = (x, z, y, r, rise) => {
    kit.revolve('plain', x, z, [[r, y], [r, y + 1.1], [r * 1.09, y + 1.25], [r * 1.09, y + 1.45], [r * 0.94, y + 1.5]], lo ? 10 : 28, col);
    const prof = [];
    for (let i = 0; i <= (lo ? 4 : 9); i++) { const a = i / (lo ? 4 : 9) * PI / 2; prof.push([Math.max(0.03, Math.cos(a) * r * 0.93), y + 1.5 + Math.sin(a) * rise]); }
    kit.revolve('metal', x, z, prof, lo ? 10 : 28, gold);
    if (!lo) for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; for (let i = 0; i < prof.length - 1; i++) { const p = prof[i], q = prof[i + 1]; kit.beam('metal', [x + Math.cos(a) * (p[0] + 0.05), z + Math.sin(a) * (p[0] + 0.05)], [x + Math.cos(a) * (q[0] + 0.05), z + Math.sin(a) * (q[0] + 0.05)], (p[1] + q[1]) / 2, 0.16, 0.14, 0xb0873a); } }
    kit.revolve('metal', x, z, [[0.5, y + 1.5 + rise], [0.6, y + 2 + rise], [0.15, y + 2.3 + rise], [0.04, y + 3.6 + rise]], 8, gold);
  };
  goldDome(-35.2, -37.8, 16.1, 4.5, 2.4);
  goldDome(-28, -4, 16.1, 8.6, 4.2);
  // the two slender white-and-yellow towers
  const tower = (x, z) => {
    const q = h => [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]];
    const sides = (h, v0, v1, op, c) => eachEdge(q(h), (a, b, n, L) => { const F = kit.facade(a, b, n); kit.opening(F, 0, L, v0, v1, { depth: 0.45, col: c, key: 'plain', gcol: glass, frame: 0.2, fcol: white, ...op }); if (!lo) for (const u of [0.28, L - 0.28]) kit.block(F, u - 0.26, u + 0.26, v0, v1, 0, 0.18, white); });
    sides(3.0, 0, 8, { w: 1.3, h: 4.2, sill: 1.6 }, col);
    sides(3.0, 8, 16.1, { w: 1.5, h: 4.8, sill: 1.4 }, col);
    sides(2.85, 16.1, 21.5, { w: 1.4, h: 3.6, sill: 0.8 }, col2);
    kit.cornice(q(2.85), 21.5, 0.7, 0.55, white);
    sides(2.35, 22.2, 27.4, { w: 2.1, h: 4.4, sill: 0.35, gcol: 0x2a3038, depth: 0.8, mull: 0.1, mcol: 0xd9d2c0 }, white);
    if (!lo) for (const p of q(2.55)) kit.colAt(p[0], p[1], 22.2, 4.3, 0.24, white);
    kit.cornice(q(2.35), 27.4, 0.6, 0.6, white);
    for (const p of q(2.5)) kit.revolve('plain', p[0], p[1], [[0.32, 28], [0.32, 28.8], [0.16, 29], [0.28, 29.3], [0.02, 30.2]], 6, white);
    kit.revolve('plain', x, z, [[2.0, 28], [2.0, 30.6], [2.3, 30.8], [2.3, 31.1], [1.9, 31.15]], 8, white);
    if (!lo) for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; kit.box('plain', x + Math.cos(a) * 1.93, 28.7, z + Math.sin(a) * 1.93, 0.1, 1.4, 0.6, 0x2a3038, -a); }
    kit.revolve('metal', x, z, [[1.85, 31.15], [1.95, 31.9], [1.6, 32.8], [0.9, 33.5], [0.35, 34.1], [0.18, 34.9], [0.4, 35.3], [0.06, 35.7], [0.03, 37.4]], lo ? 8 : 16, gold);
  };
  tower(-29.6, -16.8); tower(-29.2, 9.4);
  // dark timber balconies on the south-western side
  const F = kit.facade([-30.4, 10.1], [-36.5, 21.7]);
  for (const [u0, u1] of [[2.0, 11.5]]) {
    kit.block(F, u0, u1, 8.6, 9.0, 0, 1.3, wood, 'metal');
    kit.block(F, u0, u1, 9.0, 10.1, 1.1, 1.25, wood, 'metal');
    kit.block(F, u0, u1, 12.9, 13.3, 0, 1.35, wood, 'metal');
    for (let u = u0; u <= u1 + 0.01; u += (u1 - u0) / (lo ? 3 : 8)) kit.block(F, u - 0.09, u + 0.09, 9.0, 12.9, 1.05, 1.22, wood, 'metal');
    for (let u = u0 + 0.4; u < u1; u += (u1 - u0) / 4) kit.block(F, u, u + 0.2, 7.9, 8.6, 0, 0.9, wood, 'metal');
    kit.rect(F, u0 + 0.1, u1 - 0.1, 10.1, 12.9, 0.95, 0x55697a, 'win');
  }
  // hall roof with a shallow hip
  kit.cyl('metal', 4, 16.15, -2, 6, 15, 2.8, 4, 0x8f8678, false, PI / 4 - 0.5);
  return kit.finish('filarmoniya');
}

/* ================= 9. Deniz Mall ================= */
function denizMall(THREE, quality, opts) {
  const o = { lon: 49.837406, lat: 40.358246 }, kit = new Kit(THREE, quality, 14, opts), lo = kit.lo; kit.weather = 0.15;
  const ring = ccw(local('dmall', o));
  const white = 0xeef0f0, soffit = 0xc9ced2, glass = 0x52788c, mull = 0xdfe4e8, dark = 0x3b3d40;
  kit.prism('plain', offset(ring, 1.2), 0, 1.0, 0xaaa398);
  kit.prism('plain', offset(ring, -5), 1.0, 3.4, dark);
  // eight roof shells, long and short in turn, ordered round the centre
  const tips = [[-84, -5, 1], [-64, 55, 0], [-10, 86, 1], [54, 68, 0], [85, 12, 1], [70, -55, 0], [12, -86, 1], [-55, -68, 0]];
  // sorted by bearing so that each petal reaches exactly half way to its two neighbours
  const polar = tips.map(([x, z, big]) => ({ a: Math.atan2(z, x), r: Math.hypot(x, z), big })).sort((p, q) => p.a - q.a);
  const nu = lo ? 6 : 16, nv = lo ? 8 : 20;
  polar.forEach((p, i) => {
    const prev = polar[(i + 7) % 8], next = polar[(i + 1) % 8];
    const wrap = d => ((d % TAU) + TAU) % TAU;
    const hl = wrap(p.a - prev.a) / 2, hr = wrap(next.a - p.a) / 2;
    const over = 1.0;
    const R = p.r * (p.big ? 1.02 : 0.94);
    const tipY = p.big ? 42 : 30;
    // u: 0 at the core, 1 at the outer edge; v: -1..1 across the petal
    const roof = (u, v, lift = 0) => {
      const av = Math.abs(v);
      const ang = p.a + (v < 0 ? v * hl : v * hr) * over;
      const Re = R * (1 - (p.big ? 0.5 : 0.42) * Math.pow(av, 0.75));
      const r = 9 + (Re - 9) * u;
      const inner = 29 - 11 * Math.pow(av, 1.2);
      const tip = (tipY - 17) * Math.pow(1 - av, 1.7);
      const y = lerp(inner, 17 - 4 * av, smooth(u)) + tip * Math.pow(u, 2.3) + 4.5 * Math.sin(PI * u) * (1 - av) + lift;
      return [Math.cos(ang) * r, y, Math.sin(ang) * r];
    };
    const cell = (i2, j2) => [i2 / nu, j2 / nv * 2 - 1];
    kit.grid('plain', nu, nv, (a, b) => roof(...cell(a, b), p.big ? 0.35 : 0), p.big ? white : 0xe2e6e8, () => [0, 1, 0]);
    kit.grid('plain', nu, nv, (a, b) => roof(...cell(a, b), -0.8), soffit, () => [0, -1, 0]);
    const up = p.big ? 0.35 : 0, dir = [Math.cos(p.a), 0, Math.sin(p.a)];
    // standing seams on the shell
    if (!lo) for (const v of [-0.55, 0, 0.55]) for (let k = 0; k < nu; k++) {
      const w = v ? 0.012 : 0.02;
      kit.quad('metal', roof(k / nu, v - w, up + 0.12), roof((k + 1) / nu, v - w, up + 0.12), roof((k + 1) / nu, v + w, up + 0.12), roof(k / nu, v + w, up + 0.12), 0xaab3b9, [0, 1, 0]);
    }
    // white edge all round the shell
    for (let j = 0; j < nv; j++) {
      const a = roof(1, j / nv * 2 - 1, up), b = roof(1, (j + 1) / nv * 2 - 1, up), c = roof(1, (j + 1) / nv * 2 - 1, -0.8), d = roof(1, j / nv * 2 - 1, -0.8);
      kit.quad('plain', a, b, c, d, white, dir);
    }
    for (const v of [-1, 1]) for (let k = 0; k < nu; k++) {
      const a = roof(k / nu, v, up), b = roof((k + 1) / nu, v, up), c = roof((k + 1) / nu, v, -0.8), d = roof(k / nu, v, -0.8);
      const n = p.a + v * (v < 0 ? hl : hr) * over + v * PI / 2;
      kit.quad('plain', a, b, c, d, white, [Math.cos(n), 0, Math.sin(n)]);
    }
    // curved glass front under the edge, leaning outwards as it rises
    const foot = (v) => { const t = roof(1, v, -0.8), k = 0.8; return [t[0] * k, 3.4, t[2] * k]; };
    const wallAt = (h, v) => {
      const t = roof(1, v, -0.8), f = foot(v), e = Math.pow(h, 1.5);
      return [lerp(f[0], t[0] * 0.97, e), lerp(f[1], t[1], h), lerp(f[2], t[2] * 0.97, e)];
    };
    const gv = lo ? 6 : 16, gh = lo ? 3 : 7;
    kit.grid('win', gh, gv, (a, b) => wallAt(a / gh, (b / gv * 2 - 1) * 0.98), glass, () => dir);
    const bar = (P, Q, w) => {
      const a = new THREE.Vector3(...P), b = new THREE.Vector3(...Q), d = b.clone().sub(a), L = d.length();
      if (L < 0.05) return;
      const g = new THREE.BoxGeometry(w, L, w);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
      kit.geom('plain', g, (a.x + b.x) / 2 + dir[0] * 0.12, (a.y + b.y) / 2, (a.z + b.z) / 2 + dir[2] * 0.12, mull);
    };
    if (!lo) {
      for (let j = 0; j <= gv; j += 2) for (let k = 0; k < gh; k++) bar(wallAt(k / gh, (j / gv * 2 - 1) * 0.98), wallAt((k + 1) / gh, (j / gv * 2 - 1) * 0.98), 0.22);
      for (const k of [2, 4, 6]) for (let j = 0; j < gv; j++) bar(wallAt(k / gh, (j / gv * 2 - 1) * 0.98), wallAt(k / gh, ((j + 1) / gv * 2 - 1) * 0.98), 0.3);
    }
    // floor slab over the plinth
    for (let j = 0; j < gv; j++) {
      const a = foot((j / gv * 2 - 1) * 0.98), b = foot(((j + 1) / gv * 2 - 1) * 0.98);
      kit.quad('plain', [a[0] * 1.06, 3.4, a[2] * 1.06], [b[0] * 1.06, 3.4, b[2] * 1.06], [b[0] * 1.06, 4.0, b[2] * 1.06], [a[0] * 1.06, 4.0, a[2] * 1.06], white, dir);
      kit.quad('plain', [a[0], 4.0, a[2]], [b[0], 4.0, b[2]], [b[0] * 1.06, 4.0, b[2] * 1.06], [a[0] * 1.06, 4.0, a[2] * 1.06], soffit, [0, 1, 0]);
    }
  });
  // glazed core and the copper-red bud that crowns it, with a diagonal lattice
  kit.revolve('win', 0, 0, [[20, 3.4], [19, 20], [14, 27.2]], lo ? 16 : 40, glass);
  const bud = [[13, 27], [13.6, 29.2], [13.2, 32], [11.8, 34.8], [9.4, 37.6], [6.3, 40.2], [3.1, 42.2], [1.2, 43.3], [0.6, 44.6], [0.05, 46]];
  kit.revolve('win', 0, 0, bud.slice(0, 8), lo ? 14 : 36, 0xc0664a);
  kit.revolve('metal', 0, 0, bud.slice(7), 10, 0xd8d2c6);
  kit.revolve('plain', 0, 0, [[12.6, 26.4], [14.2, 26.9], [14.2, 27.4], [13.0, 27.6]], lo ? 16 : 40, white);
  const rAt = y => { for (let i = 0; i < 7; i++) if (y <= bud[i + 1][1]) return lerp(bud[i][0], bud[i + 1][0], clamp((y - bud[i][1]) / (bud[i + 1][1] - bud[i][1]))); return 1.2; };
  const ribs = lo ? 8 : 16, steps = lo ? 5 : 14;
  for (let k = 0; k < ribs; k++) for (const s of [-1, 1]) for (let i = 0; i < steps; i++) {
    const at = j => { const y = lerp(27.5, 43, j / steps), a = k / ribs * TAU + s * j / steps * 1.9, r = rAt(y) + 0.12; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); };
    const a = at(i), b = at(i + 1), d = b.clone().sub(a), L = d.length();
    const g = new THREE.BoxGeometry(0.22, L, 0.22);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    kit.geom('metal', g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0xd9b9a2);
  }
  return kit.finish('deniz-mall');
}

/* ================= 11. Ismailiyya Palace ================= */
function ismailiyya(THREE, quality, opts) {
  const o = { lon: 49.833803, lat: 40.368431 }, kit = new Kit(THREE, quality, 14, opts), lo = kit.lo; kit.weather = 0.85;
  const col = 0xd4bd92, col2 = 0xdcc8a0, trim = 0xe9dab6, base = 0xb8a27c, glass = 0x3f4f5e, inlay = [0x8d4a3a, 0x3f5f78], wood = 0x4f3522;
  const ring = ccw(local('ismail', o));
  const seg = lo ? 2 : 5;
  const pinnacle = (x, z, y, h, r = 0.26) => {
    if (lo) { kit.cyl('plain', x, y, z, 0, r * 1.5, h, 4, trim); return; }
    kit.box('plain', x, y, z, r * 2.1, h * 0.36, r * 2.1, col2);
    kit.box('plain', x, y + h * 0.36, z, r * 2.8, h * 0.07, r * 2.8, trim);
    kit.cyl('plain', x, y + h * 0.43, z, 0.03, r * 1.15, h * 0.5, 4, trim, false, PI / 4);
    kit.box('plain', x, y + h * 0.9, z, r * 0.9, r * 0.7, r * 0.9, trim);
  };
  // tracery: mullion, two little pointed lights and a circle under the main arch
  const tracery = (F, cx, v0, w, h, depth) => {
    if (lo) return;
    const d = -depth + 0.14, rise = Math.min(h * 0.62, w * 0.72), spring = v0 + h - rise;
    const bar = (a, b, t = 0.1) => {
      const du = b[0] - a[0], dv = b[1] - a[1], L = Math.hypot(du, dv) || 1, nu = -dv / L * t / 2, nv = du / L * t / 2;
      kit.quad('plain', F.P(a[0] + nu, a[1] + nv, d), F.P(b[0] + nu, b[1] + nv, d), F.P(b[0] - nu, b[1] - nv, d), F.P(a[0] - nu, a[1] - nv, d), trim, F.front);
    };
    bar([cx, v0], [cx, spring + 0.1], 0.15);
    for (const s of [-1, 1]) {
      const pts = kit.arch(cx + s * w / 4, v0, w / 2 - 0.04, spring + w * 0.3 - v0, 'pointed', 4);
      for (let i = 1; i < pts.length - 2; i++) bar(pts[i], pts[i + 1]);
    }
    const c = [cx, spring + rise * 0.54], r = w * 0.17;
    for (let i = 0; i < 10; i++) bar([c[0] + Math.cos(i / 10 * TAU) * r, c[1] + Math.sin(i / 10 * TAU) * r], [c[0] + Math.cos((i + 1) / 10 * TAU) * r, c[1] + Math.sin((i + 1) / 10 * TAU) * r], 0.08);
    bar([cx - w / 2, spring], [cx + w / 2, spring], 0.08);
  };
  // carved and inlaid panel between storeys
  const panel = (F, u0, u1, v0, v1, i) => {
    kit.rect(F, u0, u1, v0, v1, 0.03, col2, 'plain');
    if (lo) return;
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, r = Math.min(u1 - u0, v1 - v0) * 0.38;
    kit.block(F, u0, u1, v1, v1 + 0.1, 0, 0.14, trim); kit.block(F, u0, u1, v0 - 0.1, v0, 0, 0.14, trim);
    for (let k = 0; k < 8; k++) kit.tri('plain', F.P(cu, cv, 0.09), F.P(cu + Math.cos(k / 8 * TAU) * r, cv + Math.sin(k / 8 * TAU) * r, 0.06), F.P(cu + Math.cos((k + 1) / 8 * TAU) * r, cv + Math.sin((k + 1) / 8 * TAU) * r, 0.06), inlay[(k + i) % 2], F.front);
    for (const s of [-1, 1]) { const x = cu + s * (u1 - u0) * 0.34; kit.quad('plain', F.P(x - r * 0.55, cv, 0.06), F.P(x, cv - r * 0.8, 0.06), F.P(x + r * 0.55, cv, 0.06), F.P(x, cv + r * 0.8, 0.06), inlay[i % 2], F.front); }
  };
  const bays = (F, u0, u1, m, rich) => {
    const w = (u1 - u0) / m;
    for (let i = 0; i < m; i++) {
      const a = u0 + i * w, cx = a + w / 2;
      const gw = Math.min(1.7, w * 0.5), pw = Math.min(2.4, w * 0.66);
      kit.opening(F, a, a + w, 1.3, 6.9, { w: gw, h: 4.3, sill: 0.8, depth: 0.6, col: base, gcol: glass, frame: 0.3, fcol: trim, mull: 0.1, seg });
      panel(F, a + w * 0.14, a + w * 0.86, 6.95, 7.45, i);
      kit.opening(F, a, a + w, 8.0, 15.2, { w: pw, h: 6.3, sill: 0.45, type: 'pointed', depth: 0.85, col, gcol: glass, frame: 0.28, fcol: trim, seg });
      tracery(F, cx, 8.45, pw, 6.3, 0.85);
      kit.rect(F, a, a + w, 7.6, 8.0, 0, col);
      for (const s of [-0.24, 0.24]) kit.opening(F, a + w / 2 + (s < 0 ? -w / 2 : 0), a + w / 2 + (s < 0 ? 0 : w / 2), 15.7, 18.9, { w: w * 0.27, h: 2.5, sill: 0.3, type: 'pointed', depth: 0.4, col, gcol: glass, frame: 0.12, fcol: trim, seg: lo ? 2 : 3 });
      if (!lo) {
        for (const s of [-1, 1]) kit.column(F, cx + s * (pw / 2 + 0.16), 0.2, 8.45, 6.3 - Math.min(6.3 * 0.62, pw * 0.72), 0.12, trim);
        // little balcony under the tall window
        kit.block(F, cx - pw / 2 - 0.25, cx + pw / 2 + 0.25, 8.0, 8.22, 0, 0.55, trim);
        for (let x = cx - pw / 2; x <= cx + pw / 2 + 0.01; x += pw / 5) kit.block(F, x - 0.05, x + 0.05, 8.22, 8.95, 0.42, 0.52, trim, 'plain', false);
        kit.block(F, cx - pw / 2 - 0.15, cx + pw / 2 + 0.15, 8.95, 9.05, 0.38, 0.56, trim);
      }
    }
    // slim buttresses between the bays, ending in pinnacles
    for (let i = 0; i <= m; i++) {
      const u = clamp(u0 + i * w, u0 + 0.3, u1 - 0.3);
      kit.block(F, u - 0.3, u + 0.3, 1.3, 7.0, 0, 0.32, col2, 'stone');
      kit.block(F, u - 0.22, u + 0.22, 8.0, 18.9, 0, 0.22, col2, 'stone');
      const [x, z] = F.xz(u, 0.25); pinnacle(x, z, 20.0, rich ? 2.9 : 2.3, 0.27);
    }
  };
  const crown = (F, u0, u1, y) => { // pierced, stepped parapet
    kit.block(F, u0, u1, y, y + 0.25, -0.35, 0.2, trim, 'plain', false);
    const n = Math.max(1, Math.round((u1 - u0) / (lo ? 2.6 : 0.95))), s = (u1 - u0) / n;
    for (let i = 0; i < n; i++) {
      const u = u0 + i * s;
      kit.block(F, u + s * 0.12, u + s * 0.88, y + 0.25, y + 0.85, -0.2, 0.02, col2, 'plain', false);
      kit.block(F, u + s * 0.3, u + s * 0.7, y + 0.85, y + 1.3, -0.16, 0.0, trim, 'plain', false);
      if (!lo) kit.block(F, u + s * 0.42, u + s * 0.58, y + 1.3, y + 1.6, -0.12, -0.02, trim, 'plain', false);
    }
  };
  let front = null;
  eachEdge(ring, (a, b, n, L) => { const score = L * Math.max(0, n[0] * -0.5 + n[1] * -0.87); if (!front || score > front.score) front = { a, b, n, L, score }; });
  eachEdge(ring, (a, b, n, L) => {
    const F = kit.facade(a, b, n), isFront = a[0] === front.a[0] && a[1] === front.a[1];
    kit.block(F, 0, L, 0, 1.3, 0, 0.35, base, 'stone', false);
    const m = L < 3 ? 0 : Math.max(1, Math.round(L / (lo ? 8 : 4.3)));
    if (!m) kit.rect(F, 0, L, 1.3, 19, 0, col);
    else if (isFront) { const w = Math.min(13.5, L * 0.36), h = (L - w) / 2, k = Math.max(1, Math.round(h / (lo ? 8 : 4.2))); bays(F, 0, h, k, true); bays(F, L - h, L, k, true); }
    else bays(F, 0, L, m, false);
    kit.band(F, 0, L, 7.45, 0.55, 0.45, trim);
    kit.band(F, 0, L, 15.2, 0.5, 0.4, trim);
    kit.band(F, 0, L, 18.9, 0.95, 0.75, trim);
    if (!lo) for (let u = 0.3; u < L - 0.2; u += 0.62) kit.block(F, u - 0.12, u + 0.12, 18.55, 18.9, 0, 0.35, trim);
    if (L > 1.5) crown(F, 0, L, 19.85);
    const [x, z] = F.xz(0, 0);
    if (L > 6) pinnacle(x, z, 19.9, 3.8, 0.45);
  });
  kit.cap('plain', ring, 19.9, 0x8f8676);
  // the central gabled bay of the street front
  const Fs = kit.facade(front.a, front.b, front.n), w = Math.min(13.5, front.L * 0.36), u0 = (front.L - w) / 2;
  const G = kit.facade(Fs.xz(u0, 0.9), Fs.xz(u0 + w, 0.9), front.n);
  kit.block(G, -0.2, w + 0.2, 0, 1.3, -0.9, 0.35, base, 'stone', false);
  for (let i = 0; i < 3; i++) kit.opening(G, i * w / 3, (i + 1) * w / 3, 1.3, 7.6, { w: w / 3 * 0.66, h: 5.4, type: 'pointed', depth: 1.3, col: base, glass: 'metal', gcol: wood, frame: 0.34, fcol: trim, mull: 0.14, mcol: 0x35241a, seg });
  kit.rect(G, 0, w, 7.6, 8.0, 0, col);
  kit.opening(G, 0, w, 8.0, 16.6, { w: w * 0.56, h: 8.1, sill: 0.3, type: 'pointed', depth: 1.0, col, gcol: glass, frame: 0.5, fcol: trim, seg: lo ? 3 : 9 });
  tracery(G, w / 2, 8.3, w * 0.56, 8.1, 1.0);
  if (!lo) for (const s of [-1, 1]) { tracery(G, w / 2 + s * w * 0.14, 8.3, w * 0.27, 5.0, 0.97); kit.column(G, w / 2 + s * (w * 0.28 + 0.3), 0.3, 8.3, 8.1 - Math.min(8.1 * 0.62, w * 0.56 * 0.72), 0.2, trim); }
  panel(G, 0.9, w - 0.9, 17.0, 18.6, 1);
  kit.rect(G, 0, w, 16.6, 18.9, 0, col);
  for (const u of [0, w]) kit.quad('stone', G.P(u, 1.3), G.P(u, 1.3, -0.9), G.P(u, 22.5, -0.9), G.P(u, 22.5), col, [u ? G.dx : -G.dx, 0, u ? G.dz : -G.dz]);
  kit.band(G, 0, w, 7.45, 0.55, 0.45, trim);
  kit.band(G, 0, w, 18.9, 0.95, 0.75, trim);
  kit.rect(G, 0, w, 19.85, 22.5, 0, col);
  // pointed gable with a rose and crockets
  const apex = 26.8;
  kit.tri('stone', G.P(1.4, 22.5), G.P(w - 1.4, 22.5), G.P(w / 2, apex), col, G.front);
  kit.tri('stone', G.P(1.4, 22.5, -0.7), G.P(w - 1.4, 22.5, -0.7), G.P(w / 2, apex, -0.7), col, [-G.n[0], 0, -G.n[1]]);
  for (const [a, b] of [[[1.4, 22.5], [w / 2, apex]], [[w / 2, apex], [w - 1.4, 22.5]]]) {
    kit.quad('plain', G.P(a[0], a[1], 0.25), G.P(b[0], b[1], 0.25), G.P(b[0], b[1] + 0.45, 0.25), G.P(a[0], a[1] + 0.45, 0.25), trim, G.front);
    kit.quad('plain', G.P(a[0], a[1] + 0.45, -0.75), G.P(b[0], b[1] + 0.45, -0.75), G.P(b[0], b[1] + 0.45, 0.25), G.P(a[0], a[1] + 0.45, 0.25), trim, [0, 1, 0]);
    if (!lo) for (let k = 1; k < 6; k++) { const [x, z] = G.xz(lerp(a[0], b[0], k / 6), -0.1); pinnacle(x, z, lerp(a[1], b[1], k / 6) + 0.35, 0.85, 0.15); }
  }
  { const n = lo ? 8 : 16; for (let k = 0; k < n; k++) { const P = (r, j, d) => G.P(w / 2 + Math.cos(j / n * TAU) * r, 23.9 + Math.sin(j / n * TAU) * r, d);
    kit.tri('win', G.P(w / 2, 23.9, 0.06), P(0.9, k, 0.06), P(0.9, k + 1, 0.06), glass, G.front);
    kit.quad('plain', P(0.9, k, 0.18), P(0.9, k + 1, 0.18), P(1.25, k + 1, 0.18), P(1.25, k, 0.18), trim, G.front); } }
  kit.band(G, 0, w, 22.35, 0.4, 0.3, trim);
  { const [x, z] = G.xz(w / 2, -0.2); pinnacle(x, z, apex + 0.3, 2.6, 0.3); }
  // slim octagonal turrets framing the gable
  for (const u of [-0.15, w + 0.15]) {
    const [x, z] = G.xz(u, 0.1);
    kit.revolve('stone', x, z, [[0.85, 0], [0.75, 7.4], [0.66, 7.6], [0.62, 23.6]], 8, col2);
    for (const y of [7.45, 15.2, 18.9, 23.4]) kit.revolve('plain', x, z, [[0.7, y], [0.95, y + 0.25], [0.95, y + 0.45], [0.68, y + 0.55]], 8, trim);
    kit.revolve('plain', x, z, [[0.56, 23.9], [0.56, 25.4], [0.82, 25.55], [0.82, 25.75], [0.5, 25.8], [0.22, 27.4], [0.08, 28.4], [0.2, 28.6], [0.02, 29.2]], 8, trim);
  }
  return kit.finish('ismailiyye');
}

/* ================= 5. National Flag Square ================= */
const flagTex = T => tex(T, 'flag', 512, 256, (g, w, h) => {
  g.fillStyle = '#00B5E2'; g.fillRect(0, 0, w, h / 3);
  g.fillStyle = '#EF3340'; g.fillRect(0, h / 3, w, h / 3);
  g.fillStyle = '#509E2F'; g.fillRect(0, 2 * h / 3, w, h / 3 + 1);
  const cx = w / 2 - h * 0.035, cy = h / 2;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, h * 0.15, 0, TAU); g.fill();
  g.fillStyle = '#EF3340'; g.beginPath(); g.arc(cx + h * 0.033, cy, h * 0.124, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath();
  const sx = cx + h * 0.14;
  for (let i = 0; i < 16; i++) { const a = i * PI / 8, r = i % 2 ? h * 0.042 : h * 0.083; g[i ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.fill();
});
function flagSquare(THREE, quality, opts) {
  const o = { lon: 49.845056, lat: 40.344425 }, kit = new Kit(THREE, quality, 40, opts), lo = kit.lo;
  const sq = local('flag', o);
  kit.prism('plain', sq, 0, 0.12, 0xb9b0a2);
  const seg = lo ? 16 : 40;
  [[24, 0, 1.6], [19, 1.6, 1.5], [14, 3.1, 1.5], [8, 4.6, 1.5]].forEach(([r, y, h], i) => kit.cyl('plain', 0, y, 0, r, r + 0.6, h, seg, i % 2 ? 0xe4dccb : 0xcfc4ae));
  // pole: ten tapering sections from the base (6.1 m) to 201.2 m, 5.7 -> 2.06 m across
  const y0 = 6.1, y1 = 200.2;
  for (let i = 0; i < 10; i++) {
    const a = i / 10, b = (i + 1) / 10, rb = lerp(2.85, 1.03, a), rt = lerp(2.85, 1.03, b);
    kit.cyl('metal', 0, lerp(y0, y1, a), 0, rt, rb, (y1 - y0) / 10, lo ? 10 : 20, 0xdfe2e6, true);
    kit.cyl('metal', 0, lerp(y0, y1, b) - 0.25, 0, rt * 1.09, rt * 1.09, 0.5, lo ? 10 : 20, 0xaab0b8);
  }
  kit.geom('metal', new THREE.SphereGeometry(0.7, 10, 8), 0, 200.5, 0, 0xd9b45a);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kit.box('lamp', Math.cos(a) * 16, 3.1, Math.sin(a) * 16, 0.9, 0.5, 0.9, 0xffffff); }
  // 40 x 80 m flag flying towards the south-east
  const FW = 80, FH = 40;
  const fg = new THREE.PlaneGeometry(FW, FH, lo ? 26 : 56, lo ? 8 : 18);
  fg.translate(FW / 2 + 1.1, 0, 0);
  const fm = new THREE.MeshStandardMaterial({ color: 0xb4b4b4, map: flagTex(THREE), side: THREE.DoubleSide, roughness: 0.7, emissive: 0xffffff, emissiveMap: flagTex(THREE), emissiveIntensity: 0.08 });
  fm.name = 'flag';
  kit.night.push(v => { fm.emissiveIntensity = 0.08 + 0.5 * v; });
  const flag = new THREE.Mesh(fg, fm); flag.name = 'flag'; flag.castShadow = true;
  flag.position.set(0, 179.5, 0); flag.rotation.y = -0.52; flag.frustumCulled = false;
  const base = fg.attributes.position.array.slice();
  const wave = t => {
    const P = fg.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], k = (x - 1.1) / FW;
      const z = (Math.sin(x * 0.16 - t * 2.6 + y * 0.05) * 3.4 + Math.sin(x * 0.37 - t * 4.1 - y * 0.09) * 0.9) * k;
      P.setXYZ(i, x - k * k * 2.5, y - k * k * 5 + Math.sin(x * 0.11 - t * 2) * 1.2 * k, z);
    }
    P.needsUpdate = true; fg.computeVertexNormals();
  };
  wave(0); fg.computeBoundingBox(); fg.computeBoundingSphere();
  kit.anim.push(wave); kit.extra.push(flag);
  return kit.finish('bayraq-meydani');
}

/* ================= 10. TV tower ================= */
function tvTower(THREE, quality, opts) {
  const o = { lon: 49.823372, lat: 40.351556 }, kit = new Kit(THREE, quality, 70, opts), lo = kit.lo;
  const seg = lo ? 14 : 32, conc = 0xd5d0c6;
  const base = ccw(local('tvbase', o));
  kit.prism('plain', base, 0, 7, 0xbdb6a8);
  kit.cornice(base, 7, 0.6, 0.6, 0xd8d2c4);
  for (const [y0, y1, r0, r1] of [[0, 30, 13, 8.5], [30, 90, 8.5, 6.4], [90, 170, 6.4, 4.9], [186, 200, 4.4, 3.6]])
    kit.cyl('plain', 0, y0, 0, r1, r0, y1 - y0, seg, conc, true);
  // observation and restaurant drum
  kit.cyl('metal', 0, 166, 0, 12.5, 5, 5, seg, 0xc8ccd2);
  kit.cyl('win', 0, 171, 0, 12.5, 12.5, 4, seg, 0x35536b);
  kit.cyl('metal', 0, 175, 0, 13.3, 13.3, 1, seg, 0xe4e6ea);
  kit.cyl('win', 0, 176, 0, 11, 11, 3.6, seg, 0x35536b);
  kit.cyl('metal', 0, 179.6, 0, 6, 11.6, 3, seg, 0xc8ccd2);
  kit.cyl('metal', 0, 182.6, 0, 4.6, 6, 3.4, seg, 0xb8bcc2);
  kit.cyl('plain', 0, 200, 0, 5.2, 5.2, 1, seg, conc);
  // red and white antenna mast to 310 m
  let y = 201;
  const parts = [[2.6, 14], [2.4, 14], [2.0, 14], [1.8, 14], [1.3, 13], [1.1, 13], [0.7, 13], [0.55, 14]];
  parts.forEach(([r, h], i) => { kit.cyl('metal', 0, y, 0, r * 0.88, r, h, lo ? 8 : 12, i % 2 ? 0xeeeeee : 0xc4392c); y += h; });
  const lm = kit.mat('lamp'); lm.color.set(0x7a1a10); lm.emissive.set(0xff2a18);
  for (const [ly, r] of [[201.5, 5.3], [243, 2.2], [284, 1.3], [309.2, 0.4]]) {
    kit.geom('lamp', new THREE.SphereGeometry(0.8, 8, 6), 0, ly, 0, 0xffffff);
    if (r > 1) for (let i = 0; i < 4; i++) kit.geom('lamp', new THREE.SphereGeometry(0.55, 6, 4), Math.cos(i * PI / 2) * r, ly, Math.sin(i * PI / 2) * r, 0xffffff);
  }
  kit.anim.push(t => { lm.emissiveIntensity = (kit.nv ?? 0) * 2 + (Math.sin(t * 2.4) > 0.4 ? 1.6 : 0.1); });
  kit.night.push(v => { kit.nv = v; });
  return kit.finish('tv-qullesi');
}

/* ================= 12. Ferris wheel ================= */
function ferris(THREE, quality, opts) {
  const o = { lon: 49.837584, lat: 40.354717 }, kit = new Kit(THREE, quality, 30, opts), lo = kit.lo;
  const HUB = 31.4, R = 27.4, yaw = -1.22; // wheel plane runs along the shore (NNE-SSW)
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const W = (x, z) => [x * cy + z * sy, -x * sy + z * cy];
  kit.cyl('metal', 0, 0, 0, 17, 17.6, 0.9, lo ? 16 : 40, 0x8d8a84);
  const strut = (key, p, q, r, col, seg = 8) => {
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length();
    const g = new THREE.CylinderGeometry(r, r, L, seg, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    kit.geom(key, g, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, col);
  };
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const f = W(e * 11, s * 8), t = W(0, s * 2.3);
    strut('metal', [f[0], 0.8, f[1]], [t[0], HUB, t[1]], 0.7, 0xf2f3f5, lo ? 6 : 10);
  }
  { const a = W(0, -2.6), b = W(0, 2.6); strut('metal', [a[0], HUB, a[1]], [b[0], HUB, b[1]], 1.1, 0xd4d8dd, 12); }
  // ticket pavilion
  const pv = [[-6, 9], [6, 9], [6, 14], [-6, 14]].map(p => W(...p));
  eachEdge(pv, (a, b, n, L) => { const F = kit.facade(a, b, n); if (L < 2.6) kit.rect(F, 0, L, 0.9, 4.3, 0, 0xe8e4da, 'metal'); else kit.row(F, 0, L, 0.9, 4.3, Math.max(1, Math.round(L / 3)), { w: L / Math.max(1, Math.round(L / 3)) * 0.75, h: 2.9, sill: 0.27, type: 'flat', depth: 0.3, col: 0xe8e4da, key: 'metal', gcol: 0x6e879e }); });
  kit.prism('metal', offset(pv, 0.5), 4.3, 4.8, 0xd9d4c8, true, 0xd9d4c8, true);
  // rotating wheel
  const wk = new Kit(THREE, quality);
  const spokes = 30;
  for (const s of [-1, 1]) {
    for (const r of [R, R - 2]) {
      const g = new THREE.TorusGeometry(r, 0.24, lo ? 4 : 6, lo ? 30 : 90);
      wk.geom('metal', g, 0, 0, s * 1.6, 0xf4f6f8);
    }
    for (let i = 0; i < spokes; i += lo ? 2 : 1) {
      const a = i / spokes * TAU, g = new THREE.BoxGeometry(R, 0.14, 0.14);
      g.translate(R / 2, 0, 0); g.rotateZ(a); wk.geom('metal', g, 0, 0, s * 1.6, 0xdfe3e8);
      const h = new THREE.BoxGeometry(2, 0.16, 0.16);
      h.translate(R - 1, 0, 0); h.rotateZ(a + PI / spokes); wk.geom('metal', h, 0, 0, s * 1.6, 0xdfe3e8);
    }
  }
  for (let i = 0; i < spokes; i++) {
    const a = i / spokes * TAU;
    const g = new THREE.BoxGeometry(0.2, 0.2, 3.4);
    wk.geom('metal', g, Math.cos(a) * R, Math.sin(a) * R, 0, 0xc9ced4);
  }
  const wheel = wk.finish('wheel'); wheel.position.set(0, HUB, 0); wheel.rotation.order = 'YXZ'; wheel.rotation.y = yaw;
  const wm = wheel.children[0].material;
  wm.emissive.set(0x3a8cff);
  kit.night.push(v => { wm.emissiveIntensity = 0.9 * v; });
  wk.night.length = 0;
  // 30 cabins stay upright
  const ck = new Kit(THREE, quality);
  ck.cyl('metal', 0, -3.0, 0, 1.15, 0.95, 0.75, lo ? 8 : 12, 0x2f6fb5);
  ck.cyl('metal', 0, -2.25, 0, 1.2, 1.15, 1.2, lo ? 8 : 12, 0x9fc4dc, true);
  ck.cyl('metal', 0, -1.05, 0, 0.75, 1.2, 0.35, lo ? 8 : 12, 0xf2f3f5);
  ck.box('metal', 0, -0.75, 0, 0.14, 0.75, 0.14, 0xaab0b8);
  const cg = ck.finish('cab').children[0].geometry;
  const cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.45, emissive: 0xffd28a, emissiveIntensity: 0 });
  kit.night.push(v => { cm.emissiveIntensity = 0.45 * v; });
  const cabs = new THREE.InstancedMesh(cg, cm, spokes); cabs.name = 'cabins'; cabs.castShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  const move = t => {
    const ang = t * TAU / 150;
    wheel.rotation.z = ang;
    for (let i = 0; i < spokes; i++) {
      const a = i / spokes * TAU + ang, w = W(Math.cos(a) * R, 0);
      cabs.setMatrixAt(i, m4.compose(p.set(w[0], HUB + Math.sin(a) * R, w[1]), q, one));
    }
    cabs.instanceMatrix.needsUpdate = true;
  };
  move(0); cabs.computeBoundingSphere();
  kit.anim.push(move); kit.extra.push(wheel, cabs);
  return kit.finish('serr-carxi');
}

/* ================= 13. Funicular ================= */
function funicular(THREE, quality, opts) {
  const o = { lon: 49.831154, lat: 40.359530 }, kit = new Kit(THREE, quality, 6, opts), lo = kit.lo;
  const toL = (lon, lat) => [(lon - o.lon) * M_LON, -(lat - o.lat) * M_LAT];
  const ground = (opts && opts.ground) || (() => 0); // height of the terrain under a local x,z
  const path = [[49.828720, 40.358589], [49.829412, 40.358837], [49.830508, 40.359288], [49.831154, 40.359530], [49.832930, 40.360197]].map(p => toL(...p));
  const tunnel = [toL(49.829412, 40.358837), toL(49.830508, 40.359288)];
  for (const key of ['funiU', 'funiL']) {
    const ring = ccw(local(key, o));
    // floor at the highest corner; a stone plinth reaches down to the lowest
    const hs = ring.map(p => ground(p[0], p[1])), y = Math.max(...hs), lowest = Math.min(...hs);
    if (y - lowest > 0.05 || y !== 0) kit.prism('rubble', offset(ring, 0.3), lowest - 1, y + 0.05, 0xb3a083);
    eachEdge(ring, (a, b, n, L) => {
      const F = kit.facade(a, b, n), m = L < 2.4 ? 0 : Math.max(1, Math.round(L / (lo ? 6 : 3)));
      if (m) kit.row(F, 0, L, y, y + 4.6, m, { w: L / m * 0.76, h: 3.9, sill: 0.2, depth: 0.4, col: 0xddd0b4, frame: 0.18, mull: 0.09 });
      else kit.rect(F, 0, L, y, y + 4.6, 0, 0xddd0b4);
      kit.band(F, 0, L, y + 4.6, 0.55, 0.8, 0xeee3c8);
    });
    kit.cap('plain', ring, y + 5.15, 0x8d8478);
    kit.prism('stone', offset(ring, -1.5), y + 5.15, y + 6.4, 0xd5c7a8, true, 0x8d8478);
    kit.cornice(offset(ring, -1.5), y + 6.4, 0.3, 0.4, 0xeee3c8);
  }
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    if (i === 1) continue; // the line runs under the road here
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    const n = Math.max(1, Math.ceil(L / (lo ? 24 : 8)));
    const at = (k, s, dy) => { const x = lerp(a[0], b[0], k / n) + nx * s, z = lerp(a[1], b[1], k / n) + nz * s; return [x, ground(x, z) + dy, z]; };
    for (let k = 0; k < n; k++) {
      for (const [s, w, h, col, key] of [[0, 2.8, 0.14, 0x857c70, 'plain'], [-0.72, 0.12, 0.3, 0x70767e, 'metal'], [0.72, 0.12, 0.3, 0x70767e, 'metal']]) {
        const p = at(k, s - w / 2, h), q = at(k + 1, s - w / 2, h), r = at(k + 1, s + w / 2, h), t = at(k, s + w / 2, h);
        kit.quad(key, p, q, r, t, col, [0, 1, 0]);
        for (const [u, v, side] of [[p, q, -1], [t, r, 1]]) kit.quad(key, u, v, [v[0], v[1] - h - 0.4, v[2]], [u[0], u[1] - h - 0.4, u[2]], col, [nx * side, 0, nz * side]);
      }
    }
  }
  for (const p of tunnel) for (const s of [-1, 1]) { const x = p[0] + s * -0.7, z = p[1] + s * 1.75; kit.cyl('plain', x, ground(x, z), z, 0.25, 0.3, 2.4, 8, 0xcabd9e); }
  const ck = new Kit(THREE, quality);
  ck.box('metal', 0, 0.5, 0, 9, 1.1, 2.5, 0xb53b30);
  ck.box('metal', 0, 1.6, 0, 8.6, 1.25, 2.4, 0x3b586e);
  for (let i = -4; i <= 4; i += 2) ck.box('metal', i * 1.04, 1.6, 0, 0.16, 1.25, 2.48, 0xece7dc);
  ck.box('metal', 0, 2.85, 0, 9.2, 0.3, 2.6, 0xece7dc);
  for (const x of [-3, 3]) ck.box('metal', x, 0.15, 0, 1.6, 0.35, 1.7, 0x24262a);
  const car = ck.finish('car'); car.name = 'car';
  const cm = car.children[0].material; cm.emissive.set(0x5a4320);
  kit.night.push(v => { cm.emissiveIntensity = v; }); cm.emissiveIntensity = 0;
  const len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = len[len.length - 1];
  const move = t => {
    const c = (t % 80) / 80; // 40 s each way, with a pause at both ends
    const s = lerp(6, total - 6, smooth(clamp((c < 0.5 ? c : 1 - c) * 2.3 - 0.08)));
    let i = 0; while (i < path.length - 2 && len[i + 1] < s) i++;
    const a = path[i], b = path[i + 1], k = (s - len[i]) / (len[i + 1] - len[i]);
    const cx = lerp(a[0], b[0], k), cz = lerp(a[1], b[1], k);
    car.position.set(cx, ground(cx, cz), cz);
    car.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    car.visible = i !== 1;
  };
  move(0); kit.anim.push(move); kit.extra.push(car);
  return kit.finish('funikulyor');
}

/* ---------- catalogue ---------- */
const L = (id, name, caption, lon, lat, headingDeg, radius, keys, build) => ({ id, name, caption, lon, lat, headingDeg, radius, replaces: keys.map(k => ID[k]), build });

export const LANDMARKS = [
  L('alov-qulleleri', 'Alov qüllələri', 'Üç qüllədən ən hündürü 182 metrdir.', 49.826469, 40.359695, 90, 150, ['t1', 't2', 't3', 'podium'], flameTowers),
  L('qiz-qalasi', 'Qız qalası', 'Qız qalasının hündürlüyü 29,5 metr, oturacağının diametri 16,5 metrdir.', 49.837214, 40.366148, 110, 22, ['maiden', 'maidenpart'], maidenTower),
  L('hokumet-evi', 'Hökumət evi', 'Hökumət evi 1936–1952-ci illərdə tikilib.', 49.852660, 40.373796, 157, 68, ['gov'], govHouse),
  L('xalca-muzeyi', 'Azərbaycan Xalça Muzeyi', 'Muzeyin binası bükülmüş xalça formasındadır.', 49.835574, 40.359860, 190, 68, ['carpet'], carpetMuseum),
  L('bayraq-meydani', 'Dövlət Bayrağı Meydanı', 'Meydandakı yeni bayraq dirəyinin ümumi hündürlüyü təxminən 201 metrdir.', 49.845056, 40.344425, 0, 195, ['flag'], flagSquare),
  L('qala-divarlari', 'İçərişəhərin qala divarları və Qoşa Qala qapısı', 'Bakının qala divarlarının hündürlüyü 8–12 metr olub.', 49.835700, 40.368700, 0, 135, ['wallA', 'wallB'], cityWall),
  L('sirvansahlar', 'Şirvanşahlar sarayı', 'Şirvanşahlar Sarayı Kompleksi UNESCO-nun Ümumdünya İrs Siyahısına daxildir.', 49.833438, 40.366186, 90, 90, ['palace', 'divan'], shirvanshah),
  L('filarmoniya', 'Azərbaycan Dövlət Filarmoniyası', 'Filarmoniyanın binası İçərişəhərin yaxınlığında yerləşir.', 49.831674, 40.364122, 265, 52, ['filarm'], philharmonic),
  L('deniz-mall', 'Dəniz Mall', 'Dəniz Mall Bakı bulvarında yerləşir.', 49.837406, 40.358246, 140, 95, ['dmall'], denizMall),
  L('tv-qullesi', 'Bakı televiziya qülləsi', 'Bakı televiziya qülləsinin hündürlüyü 310 metrdir.', 49.823372, 40.351556, 0, 45, ['tvbase'], tvTower),
  L('ismailiyye', 'İsmailiyyə sarayı', 'İsmailiyyə sarayı İçərişəhərin qala divarlarının yaxınlığındadır.', 49.833803, 40.368431, 330, 48, ['ismail'], ismailiyya),
  L('serr-carxi', 'Bakı seyr çarxı', 'Seyr çarxının hündürlüyü 60 metrdir və 30 kabinəsi var.', 49.837584, 40.354717, 110, 30, [], ferris),
  L('funikulyor', 'Bakı funikulyoru', 'Funikulyor dənizkənarı hissədən yuxarıya, dağüstü tərəfə qalxır.', 49.831154, 40.359530, 70, 270, ['funiU', 'funiL'], funicular),
];

export { Kit };
