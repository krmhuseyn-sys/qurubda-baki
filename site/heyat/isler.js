// What can be done: places, jobs, own business, courses, things to buy. Texts in Azerbaijani, never naming a hidden skill as such.
(function (G) {
const HY = G.HY, q = HY.q, can = HY.can, P = HY.P;
const a = (L, qiz, oglan) => L.id === 'q' ? qiz : oglan; HY.by = a;

const SKILL = HY.SKILL; HY.FEEL = {}; for (const s of HY.SK) HY.FEEL[s] = SKILL[s].feel;   // how a try feels: [bad, passable, good, people stop]
HY.feel = (L, s, t) => HY.pick(L, HY.FEEL[s][t]);

// one part of a day: e = tiredness, hard = how much one must know, pay for the four results
// what belongs to one skill or to a pair is in bacariq.js; here are only the things anybody does
HY.ACTS = {
  seek:     { n: 'İş axtar', at: 'Şəhər', e: 8, slots: [0, 1], after: (S, L, o) => { o.x = HY.offers(S, L); if (!o.x && HY.rnd(L) < 0.16) o.x = newPlace(L); } },
  walk:     { n: 'Şəhəri gəz', at: 'Şəhər', e: 3, after: (S, L, o) => { if (HY.rnd(L) < 0.45) HY.plant(S, L, 'touch', 0); else if (HY.rnd(L) < 0.75) o.x = newPlace(L); } },
  beg:      { n: 'Yerə papaq qoy, otur', at: 'Metronun ağzı', e: 7, pay: [9], tire: 0.13, floor: 0.35, npc: 'mursel', after: (S, L) => { L.flags.beg = (L.flags.beg || 0) + 1; if (L.flags.beg === 6) HY.plant(S, L, 'beg_exit', 0); if (HY.rnd(L) < 0.035) HY.plant(S, L, 'beg_police', 0); if (L.flags.beg % 60 === 59) HY.plant(S, L, 'beg_exit2', 0); } },
  porter:   { n: 'Bazarda yük daşı', at: 'Səkkizinci kilometr bazarı', e: 16, slots: [0, 1], pay: [14], tire: 0.03, npc: 'elman' },
};
// ---- a walk on one's own feet (3D, 3d/gezinti.js): once a day, in a part of the day that is free. The dice belong to the day, so going back and starting again finds the same
const LOOK = {
  meydan: 'Fəvvarənin qırağında oturub adamlara baxırsan. Heç kim tələsmir, sən də.', nizami: 'Vitrinlərin işığı ilə küçənin bu başından o başına gedirsən. Heç nə almırsan, amma hamısını görürsən.', icerisheher: 'Daş küçələr ayağını özü aparır. İki dəfə azırsan, ikisində də eyni pişiyin yanına çıxırsan.',
  bulvar: 'Dənizdən külək gəlir. Uzaqdakı boş skamyaya qədər gedib qayıdırsan.', dagustu: 'Şəhər ayağının altındadır. Öz evini axtarırsan, tapmırsan, amma harada olduğunu bilirsən.', kitabxana: 'Pilləkəndə tələbələr oturub, hərəsinin əlində bir vərəq. Qapıdan kağız qoxusu gəlir.',
  merkez: 'Ağ binanın bir küncü də yoxdur. Uşaqlar otluqdan diyirlənir, analar say-hesabı itirib.', saray: 'Afişalar təzələnib. Adların heç birini tanımırsan, hələ.', metro_28: 'Qatarın səsi, metronun səsi, üç dildə elan. Bir az dayanıb hamısına qulaq asırsan.', bazar: 'Satıcı bir dilim alma uzadır: "Dad, pulsuzdur." Dadırsan. Pulsuz olanı həmişə şirin olur.',
};
HY.walkable = (S, L) => L.sick || L.pend.length || L.energy < 8 || L.flags.wd === S.day || (S.fd && S.fd.at !== 'done') ? null : [2, 1, 0].find(s => !HY.busy(S, L, s) && !(L.did && L.did[s])) ?? null;
HY.walkPlan = (S, L) => { const r = { r: (S.seed * 31 + S.day * 101 + (L.id === 'q' ? 1 : 2)) | 0 }, F = L.flags, since = L.done.touch == null ? 99 : S.day - L.done.touch; for (let i = 0; i < 4; i++) HY.rnd(r);
  if (since > (!F.first || S.day < 15 ? 1 : S.day < 200 ? 4 : 9)) { HY.EV.touch.pre(L, S); const at = HY.SKILL[F.tq].street.at; return { touch: 1, at: HY.WALK[at] ? at : 'asxana' }; }
  return { at: HY.pick(r, Object.keys(LOOK)), hear: HY.rnd(r) < 0.45 }; };
// one has come there: a street scene opens, a new place is heard of, or one simply looks around
HY.walkAct = (S, L, w, s) => { const F = L.flags; F.wd = S.day; F.wa = w.at; F.ws = s; L.energy = HY.clamp(L.energy - 3, 0, 100); (L.did = L.did || {})[s] = { id: 'walk', t: -1, m: 0, x: '' }; HY.shot(S, L, 'gez_' + w.at, 'İlk dəfə piyada: ' + HY.PLACE[w.at].n);
  if (w.touch) { L.q = L.q.filter(x => x[1] !== 'touch' || x[0] > S.day + 1); L.pend.unshift('touch'); return ''; } return w.hear && newPlace(L) || LOOK[w.at]; };
const newPlace = L => { const k = HY.hearNew(L); return k ? 'Yolda gözünə bir yer dəyir: ' + HY.ACTS[k].at + '. Yadında saxlayırsan.' : ''; };
for (const s of HY.SK) for (const k in SKILL[s].acts) HY.ACTS[k] = Object.assign({ sk: s }, SKILL[s].acts[k]);
for (const k in HY.PAIRS) { const p = HY.PAIRS[k]; HY.ACTS['x_' + k] = { n: p.n, at: p.at, sk: p.a, sk2: p.b, hard: 25, e: 9, pay: [0, 15, 34, 58], tire: 0.1, if: L => L.pair[k] }; }
const A = HY.ACTS; HY.SKACTS = {}; for (const k in A) if (A[k].sk && !A[k].sk2) (HY.SKACTS[A[k].sk] = HY.SKACTS[A[k].sk] || []).push(k);

// pay = a month at the lowest level that is taken, top = times at the very best. slots = morning, afternoon, evening
HY.JOBS = {
  dish:   { n: 'Restoranda qabyuyan', fx: 'trick', pay: q('dish'), slots: [0, 1, 1], days: 6, e: 9, week: 1 },
  shop:   { n: 'Mağazada satıcı', pay: q('shop'), slots: [1, 1, 0], days: 6, e: 8, week: 1 },
  build:  { n: 'Tikintidə fəhlə', pay: q('buildDay') * 24, slots: [1, 1, 0], days: 6, e: 14, week: 1 },
  guard:  { n: 'Gecə gözətçisi', pay: 520, slots: [0, 0, 1], days: 7, e: 7, week: 1 },
  foot:   { n: 'Piyada kuryer', fx: 'way', pay: 760, slots: [0, 1, 1], days: 6, e: 11, week: 1, need: 'phone2' },
};
for (const s of HY.SK) { const [a1, a2] = SKILL[s].jobs; HY.JOBS[s + '1'] = Object.assign({ sk: s, next: s + '2' }, a1); HY.JOBS[s + '2'] = Object.assign({ sk: s }, a2); }
for (const k in HY.PAIRS) { const p = HY.PAIRS[k]; HY.JOBS['x_' + k] = { n: p.job, sk: p.a, sk2: p.b, lvl: 45, pay: 1360, top: 2, slots: [1, 1, 0], days: 5, e: 9, lic: p.lic }; }
HY.jobOk = (S, L, id) => { const J = HY.JOBS[id]; return (!J.need || L.items[J.need]) && (!J.lic || (L.licence && !L.noLic)) && (!L.job || L.job.id !== id); };
HY.SEEK = ['Elandakı nömrə cavab vermir.', '"Təcrübə var?" Təcrübə üçün iş lazımdır, iş üçün təcrübə.', 'Qapıdakı kağızı bu səhər çıxarıblar.', '"Sabah gəl" deyirlər. Dünən də belə demişdilər.', 'Anketdə "tanışınız varmı" sətri var. Boş qalır.', 'Üç yerə nömrəni qoyursan. Üçündə də eyni dəftərdir.', 'Müdir nahardadır. Saat dörddür.', 'Ayaqqabının altı isinib. Hava isə yox.'];
// what a day of asking brings: plain work, and now and then a door that needs a hand that knows
HY.offers = (S, L) => {
  const plain = HY.shuffle(L, ['dish', 'shop', 'build', 'guard', 'foot']).filter(j => HY.jobOk(S, L, j)).slice(0, 2), out = [];
  if (HY.rnd(L) < 0.15) out.push(plain[0]); if (out.length && HY.rnd(L) < 0.35 && plain[1]) out.push(plain[1]);
  const kn = HY.SK.filter(s => L.seen[s]); const own = HY.good(L).filter(s => !L.seen[s]); const s = kn.length && HY.rnd(L) < 0.6 ? HY.pick(L, kn) : own.length && HY.rnd(L) < 0.45 ? HY.pick(L, own) : HY.pick(L, HY.SK);
  if (HY.rnd(L) < (L.seen[s] ? 0.16 : 0.09)) { const j2 = s + '2', j1 = s + '1'; const j = L.seen[s] && L.sk[s] >= HY.JOBS[j2].lvl && HY.jobOk(S, L, j2) ? j2 : j1; if (HY.jobOk(S, L, j)) out.push(j); }
  if (out.length) { L.flags.offers = out; HY.plant(S, L, 'offers', 0); return ''; }
  return HY.pick(L, HY.SEEK);
};
// own business: from level 72 and with the money for the start
HY.BIZ = {}; HY.COURSES = {}; for (const s of HY.SK) { HY.BIZ[s] = SKILL[s].biz; if (SKILL[s].course) HY.COURSES[s] = SKILL[s].course; }

// menus of the phone: homes, things, courses. run returns the line to show
const thing = (id, n, k, t, iff) => ({ id, g: 'al', n, cost: S => P(S, k), if: L => !L.items[id] && (!iff || iff(L)), run: (S, L) => { L.items[id] = 1; return t; } });
HY.OPS = [
  { id: 'room', g: 'ev', n: 'Otaq, ev sahibəsi ilə', cost: S => P(S, 'room'), if: L => L.home !== 'room' && HY.rel(L, 'solmaz') > -4, move: 1 },
  { id: 'hostel', g: 'ev', n: 'Hosteldə çarpayı', cost: S => P(S, 'hostel'), per: 'gecə', if: L => L.home !== 'hostel', move: 1 },
  { id: 'flat', g: 'ev', n: 'Birotaqlı mənzil', cost: S => P(S, 'flat'), if: L => L.home !== 'flat', move: 1 },
  { id: 'flatNew', g: 'ev', n: 'Yeni binada mənzil', cost: S => P(S, 'flatNew'), if: L => L.home !== 'flatNew', move: 1 },
  { id: 'own', g: 'ev', n: 'Öz mənzilin, ilkin ödəniş', cost: S => Math.round(P(S, 'buyFlat') * q('mortgageDown')), if: (L, S) => !L.own && (L.job || L.biz) && L.y.in >= 0 && HY.income(S, L) > P(S, 'buyFlat') * 0.75 * 0.0084 * 2, run: (S, L) => { L.own = 1; L.home = 'own'; L.loan = P(S, 'buyFlat') * 0.75; L.pay = Math.round(L.loan * 0.0084); L.rentDay = S.day + 30; L.late = 0; HY.shot(S, L, 'own', 'Öz qapının açarı'); return 'Açar ovcundadır. Divarlar boşdur, amma sənindir. Ayda ' + L.pay + ' manat ipoteka.'; } },
  thing('phone2', 'İşlənmiş smartfon', 'phone2', 'Ekran işıqlanır: xəritə, elanlar, sifariş tətbiqləri. Köhnə telefon siyirtmədə qalır.'),
  thing('laptop', 'İşlənmiş noutbuk', 'laptop', 'Bir düyməsi yoxdur, qalanı işləyir.'),
  thing('guitar', 'İşlənmiş gitara', 'guitar', 'Dekasında kimsə "Lalə" yazıb. İndi sənindir.'),
  thing('tools', 'Alət qutusu', 'tools', 'Qutu ağırdır, səsi xoşdur.'),
  { id: 'licence', g: 'al', n: 'Sürücülük məktəbi və vəsiqə', cost: S => P(S, 'licence'), if: L => !L.licence, run: (S, L) => { L.licence = 1; HY.learn(L, 'drive', 6); HY.shot(S, L, 'licence', 'Vəsiqədəki pis şəkil'); return 'Vəsiqədəki şəklin pisdir. Hamınınkı kimi.'; } },
  { id: 'carOld', g: 'al', n: 'Qoca, köhnə maşın', cost: S => P(S, 'carOld'), if: L => !L.car && L.licence, run: (S, L) => { L.car = 'qoca'; HY.shot(S, L, 'car', 'Qoca ilə ilk axşam'); return 'Qapısı yalnız içəridən açılır. Adı Qocadır, sən qoymamısan.'; } },
  { id: 'carMid', g: 'al', n: 'Yaxşı maşın', cost: S => P(S, 'carMid'), if: L => L.licence && L.car !== 'mid', run: (S, L) => { if (L.car === 'qoca') HY.give(L, P(S, 'carOld') * 0.6); L.car = 'mid'; HY.shot(S, L, 'car2', 'İkinci maşın'); return 'Səssizdir. Birinci həftə Qocanın tıqqıltısı üçün darıxırsan.'; } },
];
for (const s in HY.COURSES) HY.OPS.push({ id: 'c_' + s, g: 'kurs', sk: s, n: HY.COURSES[s][0], cost: S => Math.round(HY.COURSES[s][1] * HY.idx(S)), if: L => !L.course && !(L.job && HY.JOBS[L.job.id].slots[2]), run: (S, L) => { L.course = { sk: s, left: 36 }; return 'On iki həftə, həftədə üç axşam.'; } });
HY.income = (S, L) => (L.job ? HY.wage(S, L, L.job.id) : 0) + (L.biz ? (L.biz.last || 900) : 0);
// one who can haggle pays less for homes and things, one who cannot pays more
HY.costOf = (S, L, o) => Math.round(o.cost(S) * (o.g === 'kurs' || o.per || o.id === 'own' || o.id === 'licence' ? 1 : 2 - HY.eff(L, 'bargain')));
HY.ops = (S, L, g) => HY.OPS.filter(o => (!g || o.g === g) && o.if(L, S)).map(o => Object.assign({}, o, { cost: () => HY.costOf(S, L, o) }));
HY.buy = (S, L, id) => { const o = HY.OPS.find(o => o.id === id); if (!o || !o.if(L, S)) return null; const c = HY.costOf(S, L, o); if (!can(L, c)) return null;
  if (o.move) { const from = L.home; if (!HY.move(S, L, id)) return null; if (from === 'room') L.flags.leftRoom = S.day; const t = { room: 'Açar, bir çarpayı, bir pəncərə.', hostel: 'Altı çarpayı, bir şkaf. Səninki yuxarıdakıdır.', flat: 'Qapını bağlayırsan və heç kim səni çağırmır.', flatNew: 'Lift işləyir, güzgüsü var. On birinci mərtəbə.' }[id]; HY.shot(S, L, 'home_' + id, t); return t; }
  HY.take(L, c); return o.run(S, L); };
})(globalThis);
