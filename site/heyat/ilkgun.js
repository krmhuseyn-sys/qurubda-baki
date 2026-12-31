// The first evening, 21:30 to the first morning. S.fd = where we are; every node: text, options [label, what happens -> next node].
(function (G) {
const HY = G.HY, { give, take, can, remember: rem, sms, shot, plant, tryIt, learn, found, feel, pick, rnd } = HY, q = HY.q;
const N = {}, U = S => S.lives[S.active];
const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); HY.hhmm = hhmm;
const W = { qış: 'Qar deyil, yağış da deyil, ikisinin arasında nəsə yağır.', yaz: 'Külək plastik stəkanı perronun bu başından o başına aparır.', yay: 'Gecədir, amma asfalt hələ istidir.', payız: 'Yağış perronun işıqlarını yerə tökür.' };

// what happens at the station and in the kitchen belongs to the skills: spot and home in bacariq.js
const SKILL = HY.SKILL, spotOf = s => SKILL[s].spot, npcOf = s => spotOf(s).npc || SKILL[s].npc[0], fx = HY.fx;
const tr = (S, L, s, hard) => { const t = tryIt(L, s, hard - HY.RULES.easy); learn(L, s, 0.5); L.tries[s] = (L.tries[s] || 0) + 1; if (t >= 2) found(S, L, s, 'gece'); return t; };

HY.fdStart = S => { S.fd = { at: 'seat', late: 0, did: [], bat: 3, sleep: 'room' }; S.min = 1290; };
HY.fdPick = (S, id) => { // the evening is laid out by the seed and by who this is
  S.active = id; const L = U(S), F = S.fd, r = { r: (S.seed * 97 + (id === 'q' ? 1 : 2)) | 0 }; for (let i = 0; i < 4; i++) rnd(r);
  // mostly this person's own things, one or two by chance; what is seen on the bus speaks of something else again, so the first hour shows six sides of one person
  const good = HY.shuffle(r, HY.good(L)), top = L.mix.top[0], weak = HY.shuffle(r, L.mix.weak), used = [], any = f => HY.shuffle(r, HY.SK).find(s => !used.includes(s) && (!f || f(s))), put = s => (used.push(s), s), own = f => good.find(s => !used.includes(s) && (!f || f(s)));
  F.spots = [put(rnd(r) < 0.7 ? top : any()), put(rnd(r) < 0.65 && own() || any()), put(rnd(r) < 0.35 ? weak.find(s => !used.includes(s)) || any() : any())]; F.spots = HY.shuffle(r, F.spots);
  F.inn = put(rnd(r) < 0.5 && own(s => SKILL[s].home) || any(s => SKILL[s].home)); F.habit = own() || top; F.slip = weak.find(s => !used.includes(s)) || weak[0];
  HY.firstNight(S, HY.other(S, L)); HY.other(S, L).plan = { wd: ['seek', 'walk', 'rest'], we: ['rest', 'rest', 'rest'] };
  S.min = 1290; sms(S, L, 'Solmaz xala', HY.by(L, 'Qızım', 'Oğlum') + ', Səkkizinci kilometr, su kioskunun arxası, 2-ci mərtəbə. Qapını on birdə bağlayıram.');
  F.at = 'bus';
};
const go = (S, m, to) => { S.min += m; S.fd.at = to; };
const n = (id, sc, text, opts) => { N[id] = { id, sc, text, opts }; };

n('seat', 'bus', () => 'Axşam avtobusu. On dördüncü və on beşinci yer. Yanaşı oturan iki nəfər üç saatdır bir-birinə bir söz deməyib.\n\nBaqajda iki qəhvəyi çamadan var. Eyni çamadan.', S => [
  ['14-cü yer. Nərmin.', () => { HY.fdPick(S, 'q'); return ''; }], ['15-ci yer. Orxan.', () => { HY.fdPick(S, 'o'); return ''; }]]);
n('bus', 'bus', S => 'Pəncərədə hələ çöl var, uzaqda isə göy narıncıdır. Bakı oradadır.\n\nKartında 500 manat, cibində düyməli telefon, baqajda bir çamadan. Yanındakı ' + (S.active === 'q' ? 'oğlan' : 'qız') + ' başını şüşəyə söykəyib yatıb.\n\n' + (S.fd.habit ? SKILL[S.fd.habit].habit + '\n\n' : '') + 'Telefon titrəyir.', S => [
  ['Çatana qədər pəncərədən bax', () => { go(S, 18, 'off'); return ''; }]]);
n('off', 'station', S => 'Bakı Avtovağzalı, ' + hhmm(S.min) + '. ' + W[HY.season(S)] + '\n\nHamı birdən düşür, hamı birdən danışır. Sürücü baqajdan çamadanları uzadır. "Qəhvəyi kimindir? Götür, qızım, götür, oğlum, tez olun!"' + (S.fd.slip ? '\n\n' + SKILL[S.fd.slip].slip : ''), S => [
  ['Çamadanı götür', () => { go(S, 3, 'hub'); return 'Ağırdır. Səhər bu qədər ağır deyildi.'; }],
  ['Əvvəl kilidinə bax', () => { go(S, 5, 'hub'); S.fd.lock = 1; return 'Kilidi əyridir, səninki kimi. Arxadakı adam səni itələyir: "Buyurun da!"'; }]]);
n('hub', 'station', S => { const F = S.fd, L = U(S), left = 1380 - S.min; const s = F.spots.find(x => !F.did.includes(x));
  return (F.did.includes('mursel') ? '' : 'Divarın dibində, kartonun üstündə qoca bir kişi oturub. Heç kimdən heç nə istəmir.\n\n') + (s ? spotOf(s).t : 'Perron boşalır. Növbəti avtobus səhər altıdadır.') + '\n\n' + (left > 60 ? 'Qapı on birdə bağlanır.' : left > 30 ? 'Qapının bağlanmasına ' + left + ' dəqiqə var.' : 'Vaxt azdır.'); }, S => {
  const F = S.fd, L = U(S), o = []; const s = F.spots.find(x => !F.did.includes(x));
  if (s) { const X = spotOf(s), who = npcOf(s); HY.hear(L, s); o.push([X.go, () => { const t = tr(S, L, s, X.hard); F.did.push(s); S.min += X.min; rem(S, L, who, 'gece' + t, [0.3, 0.6, 1.5, 2][t]); if (s === 'lang' && t > 0) L.flags.tourist = 1; const p = X.pay[t]; if (p) give(L, p); (F.mem = F.mem || []).push([who, t]); return feel(L, s, t) + ' ' + X.end[t] + (p ? ' ' + p + ' manat.' : ''); }]); o.push(['Keç', () => { F.did.push(s); S.min += 1; return ''; }, 1]); }
  if (!F.did.includes('mursel')) o.push(['Qocanın yanında dayan', () => { F.at = 'mursel'; return ''; }]);
  o.push(['Şəhərə çıx', () => { F.at = 'go'; return ''; }, 0, 'gez:cixis']); return o; });
n('mursel', 'station', () => 'Yanında bir termos, bir də dayanmış qol saatı var. Səni görüb kartonun yarısını boşaldır. "Otur. Birinci gecədir? Birinci gecə hamının üzü belə olur."', S => { const F = S.fd, L = U(S), done = t => { F.did.push('mursel'); F.at = 'hub'; (F.mem = F.mem || []).push(['mursel', 2]); L.flags.mursel = 1; return t; }; return [
  ['5 manat ver', () => { take(L, 5); S.min += 3; rem(S, L, 'mursel', 'pul', 1); return done('Pula baxmır, sənə baxır. "Adım Mürsəldir. Yadda saxla, mən də saxlayacağam."'); }],
  ['Otur, çayını iç', () => { S.min += 12; rem(S, L, 'mursel', 'cay', 1.5); return done('Çay ilıqdır. Saatı göstərir: "Mən bunların ustası idim. İşləyir ha, sadəcə tələsmir." Adı Mürsəldir.'); }],
  ['Heç nə demədən keç', () => { F.did.push('mursel'); F.at = 'hub'; S.min += 1; return 'Kartonun yarısı boş qalır.'; }, 1]]; });
const knowsZ = L => ['gece1', 'gece2', 'gece3'].some(k => HY.knows(L, 'zaur', k));
// one who always finds the way is home sooner, one who never does comes out of the wrong exit
const astray = L => fx(L, 'way') < 0 ? 22 : fx(L, 'way') > 0.15 ? -8 : 0;
n('go', 'station', S => 'Səkkizinci kilometr şəhərin o biri tərəfidir. Metronun işığı görünür, dayanacaqda son avtobus durub, taksi sürücüləri isə sənə artıq "' + HY.by(U(S), 'bacıqızı', 'bacıoğlu') + '" deyir.\n\n' + (knowsZ(U(S)) ? 'Zaur' : 'Qolu gipsdə bir sürücü') + ' maşının açarını barmağında fırladır: "Vəsiqə məndə, sağ qol səndə. Beş manat, amma özün sürürsən."', S => { const L = U(S), F = S.fd; const o = [
  ['Metro, 60 qəpik və kart', () => { take(L, q('metro') + q('card')); F.how = 'metro'; go(S, 36 + astray(L), 'ride'); return ''; }],
  ['Avtobus, 60 qəpik və kart', () => { take(L, q('bus') + q('card')); F.how = 'bus'; go(S, 54 + astray(L), 'ride'); return ''; }],
  ['Taksi, "iyirmi manat, ucuz deyirəm"', () => { F.at = 'taxi'; return ''; }]];
  o.splice(2, 0, ['Açarı götür, beş manat', () => { take(L, 5); F.how = 'sur'; F.at = 'ride'; return ''; }]); return o; });
n('taxi', 'station', () => '"İyirmi. Gecədir, benzin bahalaşıb, çamadan da var." Qapını artıq açıb.', S => { const L = U(S), F = S.fd; return [
  ['Min', () => { take(L, 20); F.how = 'taxi'; go(S, 22, 'ride'); return ''; }],
  ['Qiymətini danış', () => { const t = tr(S, L, 'bargain', 13), p = [20, 17, 12, 9][t]; F.how = 'taxi'; take(L, p); S.min += 4; go(S, 22, 'ride'); return feel(L, 'bargain', t) + ' Qiymət: ' + p + ' manat.'; }],
  ['Yox, sağ ol', () => { F.at = 'go'; S.min += 2; return '"Metroda itərsən" deyir arxanca.'; }, 1]]; });
n('ride', S => S.fd.how === 'metro' ? 'metro' : 'road', S => ({ metro: 'Vaqon demək olar boşdur. Qarşıdakı şüşədə öz əksin var: gözləri qırmızı, çamadanlı.\n\nQonşu vaqonda biri də eyni qəhvəyi çamadanla oturub. Qapılar açılır, sən düşürsən, o qalır.', bus: 'Avtobus hər dayanacaqda dayanır, heç kim minmir. Sürücü öz-özünə mahnı oxuyur.\n\nPəncərədən bir taksi keçir, arxa oturacaqda qəhvəyi çamadan.', taxi: 'Sürücü yol boyu danışır: benzin, oğlu, yenə benzin. Sahil birdən açılır, bütün işıqlar suyun içindədir.\n\nDanışmağı dayandırır. "Birinci dəfədir? Onda bax."', sur: (knowsZ(U(S)) ? 'Zaur' : 'Sürücünün adı Zaurdur. O') + ' sağ tərəfə keçib, gipsini pəncərəyə söykəyir. "Sahil yolu ilə get, orada işıq çoxdur. Məni fikirləşmə, mən gözümü yumacağam."\n\nSükan soyuqdur. Maşın köhnədir, amma mühərriki susmur.' })[S.fd.how === 'zaur' ? 'taxi' : S.fd.how] + (['metro', 'bus'].includes(S.fd.how) ? { 22: '\n\nÇıxanda sola dönürsən. Sağa lazım imiş. İyirmi dəqiqə.', '-8': '\n\nHəyətlərin arasından keçirsən. Bu yolu bilmirsən, amma ayağın bilir.' }[astray(U(S))] || '' : ''), S => S.fd.how === 'sur' ? [['Sükana keç', r => { const L = U(S), t = r ? r.t : tryIt(L, 'drive', 11); learn(L, 'drive', 0.6); L.tries.drive = (L.tries.drive || 0) + 1; if (t >= 2) found(S, L, 'drive', 'gece'); S.min += r && r.min ? r.min : 30 - t * 3; rem(S, L, 'zaur', 'sur' + t, [0.2, 0.8, 1.8, 2.4][t]); (S.fd.mem = S.fd.mem || []).push(['zaur', t]); S.fd.at = S.min <= 1380 ? 'door' : 'shut';
  return (r ? '' : feel(L, 'drive', t) + ' ') + ['Zaur düşüb maşının dövrəsinə bir dəfə fırlanır, cızıqları sayır, sonra saymağı dayandırır. "Sağ ol ki, sağıq."', 'Zaur əlini qapının dəstəyindən yavaş-yavaş çəkir. "Çatdıq. Əsas budur."', 'Zaur yolun yarısından sonra həqiqətən gözünü yumub. "Bu qol açılana qədər gecələr mənə adam lazımdır" deyir.', 'Zaur bir müddət düşmür. "Otuz ildir bu maşındayam, onu belə sakit görməmişəm. Gecələr gəl, yarı-yarı."'][t]; }, 0, 'sur']] : [['Düş', () => { S.fd.at = S.min <= 1380 ? 'door' : 'shut'; return ''; }, 0, S.fd.how === 'taxi' ? '' : 'gez:qapi']]);
n('shut', 'stairs', S => hhmm(S.min) + '. Su kiosku, ikinci mərtəbə. Qapı bağlıdır, altından işıq gəlmir. Pilləkəndə təmiz döşəmə qoxusu var.', S => { const L = U(S), F = S.fd; F.late = 1; return [
  F.bat > 0 && ['Solmaz xalaya zəng et', () => { F.bat--; take(L, q('call')); S.min += 3; rem(S, L, 'solmaz', 'oyatdi', -0.6); F.at = 'door'; return 'Səkkizinci siqnalda işıq yanır. "On bir demişdim" deyir, amma açır.'; }],
  ['Yavaşca döy', () => { S.min += 10; if (rnd(L) < 0.5) { F.at = 'door'; rem(S, L, 'solmaz', 'doydu', -0.3); return 'On dəqiqədən sonra zəncir səslənir. Oyaq imiş, səni gözləyirmiş.'; } return 'Heç nə. Qonşu qapıda it bir dəfə hürür və fikrini dəyişir.'; }],
  ['Pilləkəndə otur, səhəri gözlə', () => { F.sleep = 'stairs'; L.energy = 26; F.at = 'case'; return 'Soyuq pillə. Üçüncü mərtəbədən kiminsə televizoru eşidilir.'; }, 1]].filter(Boolean); });
n('door', 'stairs', S => (S.fd.late ? 'Solmaz xala xalatdadır, saçı dağılıb.' : 'Solmaz xala qapını döyməmişdən açır.') + ' Əvvəl çamadana baxır, sonra ayaqqabına, axırda üzünə.\n\n"İki yüz ayın sonunda. Bu gün yüz manat beh. Qayda budur: səs yox, qonaq yox, çay var."', S => { const L = U(S), F = S.fd, pay = p => { take(L, p); F.beh = p; F.at = 'kitchen'; S.min += 5; }; return [
  ['Yüz manatı ver', () => { pay(100); rem(S, L, 'solmaz', 'beh', 0.5); return 'Pulu saymadan cibinə qoyur. Saydığını sonra başa düşürsən.'; }],
  ['Behi danış', () => { const t = tr(S, L, 'bargain', 14), p = [100, 80, 60, 45][t]; pay(p); return feel(L, 'bargain', t) + ' "' + p + ' ver, keç içəri."'; }],
  ['"Hamısı bu qədərdir, iş tapmalıyam"', () => { pay(60); rem(S, L, 'solmaz', 'duz', 0.8); return 'Bir az susur. "Altmış ver. Qırxı qalsın çörəyə."'; }]]; });
n('kitchen', 'kitchen', S => 'Mətbəx istidir. Stolda iki stəkan var, biri çoxdan səni gözləyir.\n\n' + (S.fd.inn ? SKILL[S.fd.inn].home.t : ''), S => { const L = U(S), F = S.fd, s = F.inn; return [
  s && [SKILL[s].home.go, () => { HY.hear(L, s); const t = tr(S, L, s, 11); S.min += 18; rem(S, L, 'solmaz', 'komek', [0.5, 0.8, 2.2, 2.8][t]); (F.mem = F.mem || []).push(['solmaz', t]); F.at = 'room'; return feel(L, s, t) + ' ' + (SKILL[s].home.end || ['Solmaz xala gülməkdən oturur. "Heç olmasa ev açıldı."', '"Bu da bir şeydir" deyir, çayını təzələyir.', 'Solmaz xala bir müddət danışmır. Sonra ikinci yastığı gətirir.', 'Solmaz xala bacısına zəng edir, gecənin bu vaxtı. "Gəl gör" deyir.'])[t]; }],
  ['Çayı iç, otağa keç', () => { S.min += 8; F.at = 'room'; return 'Çay tünddür. Pilləkəndəki səslər kəsilir.'; }, 1]].filter(Boolean); });
n('room', 'room', () => 'Çarpayı, stol, bir pəncərə. Pəncərədə şəhər var, yarısı işıqlı.\n\nÇamadanı çarpayının üstünə qoyursan. Kilid açılmır, sonra açılır.', S => [['Çamadanı aç', () => { S.min += 2; S.fd.at = 'case'; return ''; }]]);
n('case', S => S.fd.sleep === 'stairs' ? 'stairs' : 'room', S => { const L = U(S), a = HY.bagThings(S, L); return 'Bu köynək sənin deyil.\n\nHeç biri sənin deyil. Üst-üstə səliqə ilə yığılmış paltar, dibində üç şey: ' + a[0] + ', ' + a[1] + ' və ' + a[2] + '.\n\nŞarj cihazın da o biri çamadandadır. Telefonda ' + ['heç', 'bir', 'iki', 'üç'][S.fd.bat] + ' xətt qalıb.'; }, S => [['Kənardakı etiketə bax', () => { S.fd.tag = 1; S.min += 1; S.fd.at = 'tag'; return ''; }]]);
n('tag', S => S.fd.sleep === 'stairs' ? 'stairs' : 'room', S => S.bond.met ? 'O biri çamadan da tapıldı. Sabah, Fəvvarələr meydanı.\n\nPəncərədə işıqlar bir-bir sönür.' : 'Etiketdə ad yoxdur, bircə nömrə var: 033 014 15 və bir rəqəm. Sonuncu rəqəm yayılıb, oxunmur.\n\nOn ehtimal var. Zəng bir xətt aparır.', S => { const F = S.fd, L = U(S); return [
  !S.bond.met && F.bat > 0 && ['Nömrəni yığ', () => { F.dial = 1; return ''; }],
  !F.mum && ['Evə yaz: "Çatdım"', () => { F.mum = 1; S.min += 2; take(L, q('sms')); rem(S, L, 'ana', 'catdim', 0.6); sms(S, L, 'Anan', 'Çox şükür. Yemisən? Qapını bağla, pəncərəni açıq qoyma. Yat.'); return 'Cavab dərhal gəlir. Demək, telefon əlində imiş.'; }],
  !F.mum && F.bat > 0 && ['Evə zəng et', () => { F.mum = 1; F.bat--; S.min += 6; take(L, q('call')); rem(S, L, 'ana', 'zeng', 1); L.energy += 4; return '"Yerin istidir?" "İstidir." "Yemisən?" "Yemişəm." İkiniz də bir az yalan danışırsınız.'; }],
  ['Yat', () => { if (!F.mum) { plant(S, L, 'mum_wait', 1); } F.slept = S.min; F.at = 'morning'; S.min = F.sleep === 'stairs' ? 390 : 465; L.energy = F.sleep === 'stairs' ? 34 : Math.min(80, L.energy + 8); return ''; }, 1]].filter(Boolean); });
// who answers when the last digit is wrong; late = after 23:00
const WHO = [
  ['"Ansambl eşidir. Toy, yoxsa yas?"', 'music'], ['"Aşxana bağlıdır! Amma sabah qabyuyan lazımdır, səsin gəncdir."', 'job'], ['Bir uşaq: "Nənəm yatıb. Sən canavarsan?" Yox deyirsən. İnanmır.', ''], ['"Taksi. Hara? Hara deyirsən, çatdırarıq."', 'drive'], ['Avtomat səs: "Tam vaxt: iyirmi üç, qırx iki, on saniyə." Bir az qulaq asırsan, yaxşı səsdir.', ''],
  ['"Kitab evi. Bağlıyıq. Nə oxuyursan?" Yarım saat davam edərdi, xətt imkan vermir.', 'aqil'], ['"Nəhayət! Boru partlayıb, haradasan?" Usta olmadığını deyəndə: "Onda gəl, birlikdə baxaq."', 'craft'], ['Susur. Sonra: "Səhv düşmüsən. Amma sağ ol, bu gün zəng edən bircə sən oldun."', 'k'], ['"Tərcümə bürosu, avtomatik cavab. Siqnaldan sonra istənilən dildə danışın." Siqnal gəlmir.', 'lang'],
];
HY.fdDial = (S, d) => { const L = U(S), F = S.fd; if (F.bat <= 0 || S.bond.met) return null; F.bat--; S.min += 3; const r = HY.dial(S, L, d); F.dial = 0;
  if (r === 'right') { L.q = L.q.filter(x => x[1] !== 'meet'); L.flags.own3 = 1; const B = HY.other(S, L); B.q = B.q.filter(x => x[1] !== 'meet'); S.bond.trust = 4; shot(S, L, 'meet', 'İlk gecə tapılan nömrə'); rem(S, L, 'other', 'ilk gece', 2);
    return 'Bir siqnal. "Alo? Qəhvəyi çamadan?" Səs yorğundur, sonra gülür. "On ' + (L.id === 'q' ? 'beşinci' : 'dördüncü') + ' yer. Üç saat yanaşı oturmuşuq." Adı ' + B.name + '. "Çamadanından ' + HY.THINGS[L.gift][0].split(',')[0] + ' düşdü, vallah, özüm açmamışam. Bu nədir?" Bir az susursan. Özün də çoxdan fikirləşməmisən.'; }
  const w = WHO[(d + S.bag[L.id]) % 9]; if (w[1] === 'job') { L.flags.offers = ['dish']; plant(S, L, 'offers', 2); } else if (w[1] === 'k') plant(S, L, 'wrong', 20, 60); else if (HY.SK.includes(w[1])) plant(S, L, 'touch', 3, 9); else if (w[1] === 'aqil') rem(S, L, 'aqil', 'zeng', 0.8);
  return w[0]; };
const WHAT = { solmaz: 'Solmaz xala', mursel: 'Mürsəl kişi, vağzal', aqil: 'Aqil müəllim, kitabxana' }; for (const s of HY.SK) WHAT[SKILL[s].npc[0]] = SKILL[s].npc[2]; HY.WHAT = WHAT;
n('morning', S => S.fd.sleep === 'stairs' ? 'stairs' : 'dawn', S => { const F = S.fd, L = U(S), st = F.sleep === 'stairs';
  return hhmm(S.min) + '. ' + (st ? 'Qapı açılır. Solmaz xala əlində zibil vedrəsi, səni görüb dayanır. "Döysəydin də, ' + HY.by(L, 'qızım', 'oğlum') + '." Beh söhbətini çaydan sonraya saxlayır: ' + 100 + ' manat.' : 'Pəncərədə vinç, damlar, arxada bir zolaq dəniz. Mətbəxdən qaşıq səsi gəlir.') + '\n\nHeç kim sənə nə etməli olduğunu demir. Telefon susur, çamadan ağzı açıq qalıb, küçə isə artıq oyaqdır.'; }, S => [['Günlər başlasın', () => { const L = U(S); if (S.fd.sleep === 'stairs') { take(L, 100); rem(S, L, 'solmaz', 'pilleken', 0.8); } HY.sow(S, L); L.home = 'room'; L.rentDay = 30; L.plan = { wd: ['seek', 'rest', 'rest'], we: ['rest', 'rest', 'rest'] }; shot(S, L, 'first', 'Bakıda ilk səhər'); S.fd.at = 'done'; S.day = 0; S.min = 480; return ''; }]]);

HY.fdView = S => { const X = N[S.fd.at]; if (!X) return null; const f = v => typeof v === 'function' ? v(S) : v; return { id: X.id, sc: f(X.sc), text: f(X.text), opts: X.opts(S).map(o => ({ t: o[0], go: o[1], soft: !!o[2], drive: o[3] })) }; };
HY.fdNodes = N;
})(globalThis);
