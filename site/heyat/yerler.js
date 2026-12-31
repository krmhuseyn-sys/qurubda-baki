// Where the story happens in the 3D city. Only data: change a place, a camera or an hour here and nothing else has to be touched.
// PLACE: a spot in the city. l = a landmark of the city (its id), a = from which side one looks at it (degrees), d = from how far, h = eye height, up = how high one looks, fov.
//        or cam = [x, height, z], see = [x, height, z] in metres of the city map.
//        win = [x, z, direction], h = height: a view out of a window of a real house, set = what stands in the window (3d/pencere.js).
//        ride = [[x, z], [x, z]]: a moving view, side = which window ('r' right, 'l' left), set = 'bus' | 'taxi'.
//        me = [ahead, to the right, turned]: where the player's person stands, seen from the camera. who = other people [ahead, right, turned, look 0..5]. prop = things of the place (3d/esya.js).
(function (G) {
const HY = G.HY;
HY.PLACE = {
  gece_avtobusu: { n: 'Bakıya gələn avtobus', ride: [[-1210, -8020], [-4147, -4194]], side: 'r', set: 'bus' },
  vagzal:     { n: 'Avtovağzal', cam: [-4486, 1.9, -4424], see: [-4392, 11, -4438], fov: 58, me: [7.8, -1.2, .25], bag: 1, prop: 'perron', who: [[15, 5.2, 2.6, 2], [16.2, 5.9, -2.1, 3], [24, -7, .6, 4]] },
  vagzal_cixis: { n: 'Avtovağzal, çıxış', l: 'avtovagzal-metro', a: 118, d: 19, me: [6, -1.3, .1], bag: 1 },
  yol_avtobus: { n: 'Gecə avtobusu', ride: [[-1743, -170], [300, 470]], side: 'l', set: 'bus' },
  yol_taksi:  { n: 'Sahil yolu', ride: [[-1190, 2090], [900, 760]], side: 'r', set: 'taxi' },
  metro_8km:  { n: 'Neftçilər metrosu', l: 'neftciler-metro', a: 200, d: 19, me: [6, -1.4, -.2], bag: 1 },
  ev_qapi:    { n: 'Səkkizinci kilometr, evin qapısı', door: [7724.7, -3734.8, -1.01], me: [6.4, -1, .2], bag: 1 },
  ev_otaq:    { n: 'Otağın pəncərəsi', win: [7724.7, -3734.8, -1.01], h: 5.6, set: 'otaq' },
  ev_metbex:  { n: 'Mətbəx', win: [7764.5, -3672.2, -1.06], h: 5.4, set: 'metbex' },
  ev_camadan: { n: 'Açıq çamadan', win: [7724.7, -3734.8, -1.01], h: 5.6, set: 'camadan' },
  pillekan:   { n: 'Pilləkən', win: [7645.3, -3620.6, -1.05], h: 7.4, set: 'pillekan' },
  meydan:     { n: 'Fəvvarələr meydanı', l: 'fevvareler', a: 40, d: 33, me: [4.4, -1.1, .1] },
  metro_28:   { n: '28 May metrosu', l: '28may-metro', a: 120, d: 20, me: [6.4, -1.6, .3] },
  kitabxana:  { n: 'Mərkəzi Elmi Kitabxana', l: 'elmi-kitabxana', a: 290, d: 60, up: 9, me: [6, -1.4, 0] },
  bulvar:     { n: 'Kiçik Venesiya, bulvar', l: 'venesiya', a: 250, d: 30 },
  bazar:      { n: 'Səkkizinci kilometr bazarı', l: 'neftciler-metro', a: 245, d: 24, t: 'morning', me: [6, -1.6, .2], who: [[11, 1.5, 2.4, 0], [12.4, 2.6, -2.2, 4], [15, -3.6, .5, 3], [18, .4, 3, 5]] },
  icerisheher: { n: 'İçərişəhər, Qoşa Qala', l: 'qala-divarlari', a: 150, d: 34, up: 5, me: [6.4, -1.6, .2], who: [[13, 2.4, 2.6, 1], [13.9, 3.2, -2.4, 3]] },
  qizqalasi:  { n: 'Qız qalası', win: [-1112.3, 1232.8, 1.12], h: 18, set: 'menzil' },
  hostel:     { n: 'Hostel, İçərişəhər', win: [-1280.7, 1342.1, .62], h: 5.5, set: 'pillekan' },
  menzil:     { n: 'Birotaqlı mənzil, Nərimanov', win: [1258.5, -2494, -.73], h: 10, set: 'menzil' },
  teze_bina:  { n: 'Təzə bina, bulvarın üstü', win: [-1358.5, 1742.6, 1.03], h: 34, set: 'menzil' },
  oz_evin:    { n: 'Öz evin', win: [-618.4, 880.6, .56], h: 22, set: 'menzil' },
  saray:      { n: 'Heydər Əliyev Sarayı', l: 'heydar-sarayi', a: 200, d: 64, up: 9, me: [6.5, -1.7, .1] },
  merkez:     { n: 'Heydər Əliyev Mərkəzi', l: 'heydar-merkezi', a: 200, d: 150, up: 16, me: [6.5, -1.7, .1] },
  mall:       { n: 'Park Bulvar', l: 'park-bulvar', a: 130, d: 70, up: 8, me: [6.5, -1.7, .1] },
  nizami:     { n: 'Nizami küçəsi', l: 'nizami-muzeyi', a: 0, d: 40, up: 7, me: [6.4, -1.6, .1], who: [[14, 2.6, 2.7, 5], [15, 3.5, -2.3, 1]] },
  universitet: { n: 'Bakı Dövlət Universiteti', l: 'bdu', a: 30, d: 58, up: 8, me: [6.5, -1.6, .1], who: [[12, 2.2, 2.7, 3]] },
  stadion:    { n: 'Stadionun yanındakı meydança', l: 'stadion', a: 150, d: 150, up: 14, me: [6.4, -1.6, .2], who: [[12, 2.4, 2.6, 2], [13.4, 3.4, -2.4, 0]] },
  dagustu:    { n: 'Dağüstü park', l: 'ebedi-mesel', a: 70, d: 46, up: 7, me: [6.4, -1.6, .2] },
  kristal:    { n: 'Bulvar, Kristal zala baxış', l: 'serr-carxi', a: 250, d: 90, up: 22, me: [6, -1.7, .1] },
  yolda:      { n: 'Yolda', ride: [[-1190, 2090], [900, 760]], side: 'r', set: 'taxi' },
  servis:     { n: 'Servis', door: [1582.4, -2321.2, -.74], d: 15, off: -7, me: [6.2, -1.4, .2], who: [[12, 2.2, 2.6, 3]] },
  magaza:     { n: 'Dükanlar, İçərişəhər', l: 'qala-divarlari', a: 60, d: 38, up: 5, me: [6.4, -1.6, .2] },
  asxana:     { n: 'Aşxana', l: 'opera', a: 160, d: 44, up: 6, me: [6.3, -1.5, .1], who: [[11.5, 2, 2.6, 4]] },
};
// on foot (3d/gezinti.js): the short ways that are really walked. p = points of the way in metres, from the start to the spot where the person of the scene stands. Found on the ground of the city by 3d/sinaq/yol-tap.js,
// 105 to 150 m each. cixis and qapi belong to the first night; the others are names from PLACE and wait for "Piyada gəz". Another place: run yol-tap.js for it and put its line here.
HY.WALK = {
  cixis: { n: 'Vağzalın çıxışı', place: 'vagzal', say: 'Çıxış o biri tərəfdədir. Çamadan ağırdır.', bag: 1, car: [-4450.5, -4329.5, 1.62], who: [[5, -4453.4, -4332.6, 2.9]], p: [[-4476, -4434], [-4472, -4424], [-4461, -4412], [-4453, -4374], [-4452.6, -4335.6]] },
  qapi: { n: 'Solmaz xalanın evi', place: 'ev_qapi', say: 'Su kioskunun arxası, ikinci mərtəbə.', bag: 1, p: [[7829.1, -3738.3], [7792.1, -3746.3], [7732.1, -3741.3], [7727.1, -3744.3], [7723.1, -3743.3], [7719.1, -3738.6], [7722.4, -3733.8]] },
  meydan: { p: [[-1091.5, 899.6], [-1124.5, 839.6], [-1128.5, 779.6], [-1130.5, 764.6]] },
  nizami: { p: [[-1280.6, 919.6], [-1238.6, 904.6], [-1195.6, 890.6], [-1183.6, 889.6], [-1177.6, 885.6], [-1148.6, 877.6]] },
  icerisheher: { p: [[-1305.5, 858], [-1280.5, 881], [-1220.5, 941], [-1197.5, 954]] },
  magaza: { p: [[-1147.1, 1102.3], [-1159.1, 1042.3], [-1162.1, 1027.3], [-1177.1, 1029.3], [-1185.1, 994.3]] },
  bulvar: { p: [[-1334, 1864.1], [-1287, 1805.1], [-1229, 1787.2]] },
  bazar: { p: [[7701.7, -3777.9], [7761.7, -3746.9], [7794.7, -3745.9], [7805.7, -3742.9], [7821.7, -3738.9]] },
  dagustu: { p: [[-1799.8, 2552], [-1739.8, 2493], [-1691.8, 2447]] },
  saray: { p: [[-714.1, -203.6], [-717.1, -172.6], [-730.1, -159.6], [-733.1, -158.6], [-735.1, -98.6], [-738.1, -83.6]] },
  kitabxana: { p: [[-3329.7, 272.8], [-3269.7, 300.8], [-3252.7, 300.8], [-3215.7, 347.8]] },
  universitet: { p: [[-3215.7, 347.6], [-3211.7, 407.6], [-3211.7, 467.6], [-3209.7, 483.6]] },
  merkez: { p: [[1536.5, -2280.4], [1476.5, -2220.4], [1431.5, -2175.4]] },
  asxana: { p: [[-513.7, 427.1], [-512.7, 416.1], [-452.7, 357.1], [-411.7, 346.1], [-402.7, 346.1]] },
  metro_28: { p: [[-167.4, -81.4], [-191.4, -146.4], [-196.4, -161.4], [-197.4, -216.4]] },
};
HY.WALK.ev_qapi = { p: HY.WALK.qapi.p };
// who speaks where. Values are names from PLACE. What is not in these lists happens at home: in the window of the place where one lives.
const WORK = {}; for (const s of HY.SK) WORK[s] = HY.SKILL[s].place;       // bacariq.js says where the work of each one is
HY.WHERE3 = {
  fd: { seat: 'gece_avtobusu', bus: 'gece_avtobusu', off: 'vagzal', hub: 'vagzal', mursel: 'vagzal', go: 'vagzal_cixis', taxi: 'vagzal_cixis', ride: S => ({ metro: 'metro_8km', bus: 'yol_avtobus' })[S.fd.how] || 'yol_taksi', shut: 'ev_qapi', door: 'ev_qapi', kitchen: 'ev_metbex', room: 'ev_otaq', case: 'ev_camadan', tag: 'ev_camadan', morning: 'ev_otaq' },
  home: { room: 'ev_otaq', hostel: 'hostel', station: 'vagzal', flat: 'menzil', flatNew: 'teze_bina', own: 'oz_evin' },
  ev: { rent_talk: 'ev_metbex', fridge: 'ev_metbex', letter: 'ev_metbex', guests: 'ev_metbex', solmaz_sell: 'ev_metbex', evicted: 'pillekan', samir: 'pillekan', cat: 'pillekan', samir_up: 'pillekan', tenant: 'pillekan', busted: 'pillekan', kittens: 'ev_camadan', oldphone: 'ev_camadan',
    station_night: 'vagzal', station_out: 'vagzal', newcomer: 'vagzal', bench: 'vagzal', driver: 'vagzal_cixis', beg_exit: 'metro_28', beg_exit2: 'metro_28', beg_police: 'metro_28', station_new: 'metro_8km', rain: 'metro_8km', isare: S => { const s = HY.SKILL[S.lives[S.active].flags.sg]; return s ? s.sign.at : 'nizami'; }, touch: S => { const F = S.lives[S.active].flags, s = HY.SKILL[F.tq]; if (F.wd === S.day && F.wa) return F.wa; return s ? s.street.at : 'icerisheher'; }, tourist_back: 'icerisheher', wallet: 'nizami', award: 'nizami', nigar_bad: 'merkez', mursel_back: 'meydan', vaqif_guitar: 'metro_28', job_centre: 'universitet', course_end: 'universitet', letter_back: 'kitabxana', novruz: 'ev_qapi', yard: 'ev_qapi', yard_ok: 'ev_qapi', yard_no: 'ev_qapi', quake: 'ev_qapi', oldroom: 'ev_qapi', snow: 'ev_qapi', xezri: 'bulvar', shoes: 'bulvar', coat: 'bulvar', newyear: 'kristal', sea: 'kristal', year: 'dagustu', pyramid: 'mall', pyramid2: 'mall', bag_job: 'servis', fake: 'bazar', fake_back: 'bazar', fire: 'bazar', fire2: 'bazar', tofiq_out: 'bazar', shock: 'bazar' },
  work: WORK
};
for (const s of HY.SK) if (HY.SKILL[s].bad.at) HY.WHERE3.ev['zeif_' + s] = HY.SKILL[s].bad.at;
const JOBEV = ['promo', 'warned', 'fired', 'closed', 'overtime', 'loan', 'loan_good', 'loan_bad', 'guarantor', 'staff', 'big', 'rough', 'appr', 'appr_good', 'appr_bad', 'biz_end'];
// the hour of an event when its text needs one; the days of the plan go round by themselves
const HOUR3 = { quake: 'night', fire: 'night', newyear: 'night', newcomer: 'night', station_night: 'night', tooth: 'night', novruz: 'sunset', bag_job: 'night', ill: 'morning', letter_back: 'noon', busted: 'morning', yard_no: 'morning', beg_exit: 'morning', station_out: 'morning', year: 'sunset', oldroom: 'night', driver: 'sunset', award: 'sunset' };
// key: 'fd:node', 'ev:event' or 'plan'
HY.placeOf = (S, key) => { const L = S.lives[S.active], W = HY.WHERE3, [a, b] = key.split(':'), f = v => typeof v === 'function' ? v(S) : v, home = W.home[L.home] || 'ev_otaq';
  if (a === 'yer') return HY.PLACE[b] ? b : home; if (a === 'fd') return f(W.fd[b]) || 'ev_otaq'; if (a !== 'ev') return home; if (W.ev[b]) return f(W.ev[b]); if (['zeng', 'sms'].includes((HY.EV[b] || {}).kind)) return home;
  if (JOBEV.includes(b)) { const J = L.job && HY.JOBS[L.job.id]; return WORK[L.biz ? L.biz.id || L.biz.sk || L.biz : J && J.sk] || (L.job && L.job.id === 'dish' ? 'asxana' : L.job ? 'magaza' : home); } return home; };
HY.hourOf = (S, key) => { const id = key.split(':')[1], F = S.lives[S.active].flags; if (S.lives[S.active].g && (key.startsWith('yer:') || S.lives[S.active].g.d === S.day && !S.lives[S.active].g.over)) return HY.light(S.lives[S.active].g.min % 1440); if (id === 'touch' && F.wd === S.day && F.wa) return ['morning', 'noon', 'sunset'][F.ws] || 'noon'; return HOUR3[id] || ['morning', 'sunset', 'noon', 'night', 'sunset'][(S.day * 7 + S.seed) % 5]; };
})(globalThis);
