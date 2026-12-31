// THE HIDDEN SKILLS: everything about them is in this one file. To add one, write one more add({...}) block; the rest of the game builds itself from it.
//   id, dev = its name for us only (never shown), g = its kind (a person gets good ones of different kinds), big = a trade many live by, place = where its work stands in the 3D city (a name from yerler.js)
//   npc = [id, name, name + who it is]: the one who remembers it
//   habit = a small thing seen on the bus when it is strong, slip = when it is weak, ana = what mother says about it. The game itself never names a skill.
//   feel = how a try goes: [bad, passable, good, people stop], two lines each
//   sign = a small thing the hand does by itself in the first days, nothing to win or lose; somebody notices (at = place in 3D)
//   spot = its scene at the bus station on the first night, home = in Solmaz xala's kitchen, street = met by chance later (win = what is said when it goes well, at = place in 3D)
//   things = two things in the suitcase, acts = what can be done with it in a part of a day (first one = the door into it, near: 1 = needs no finding), jobs = [first work, better work]
//   course = [name, price] or nothing, biz = own business, open = the first call after a good try, more = the offer of steady work
//   bad = what happens to one who is weak in it (at = place, home: 1 = only with a home, room: 1 = only at Solmaz xala's); a choice = [label, tags for the simulated players, { m money, e energy, r [who, how much], up = learns }, result]
// Texts never name the skill. sinaq/test.mjs checks that every one can show itself in enough places.
(function (G) {
const HY = G.HY, q = HY.q, SKILL = HY.SKILL = {}, add = d => { SKILL[d.id] = d; };
const j1 = (n, o) => Object.assign({ n, lvl: 39, pay: 775, top: 1.7, slots: [1, 1, 0], days: 6, e: 9 }, o), j2 = (n, o) => Object.assign({ n, lvl: 61, pay: 1430, top: 1.85, slots: [1, 1, 0], days: 5, e: 9 }, o);

// ---- the first eight
add({ id: 'music', dev: 'musiqi', g: 'səhnə', big: 1, place: 'saray', npc: ['vaqif', 'Vaqif', 'Vaqif, gitaranı sənə verən'],
  habit: 'Barmaqların dizinin üstündə nəsə çalır. Arxadakı uşaq da öz dizində başlayıb.',
  slip: 'Zümzümə edirsən, qabaqdakı qadın dönüb baxır. Dayanırsan.',
  ana: '"Qonşu hələ soruşur, o axşamkı havanı kim çalırdı."',
  feel: [['Simlər bir-birinə dəyir. Yanından keçən uşaq qulaqlarını tutur.', 'Üçüncü notda hər şey dağılır.'], ['Sadə bir hava çıxır. Heç kim dayanmır, amma qaçan da yoxdur.', 'Bir mahnının yarısı alınır, o biri yarısı qaçıb gedir.'], ['Barmaqların sən fikirləşməmiş tərpənir. Üç nəfər ayaq saxlayır.', 'Gözünü yumursan. Açanda qarşında bir neçə adam dayanıb.'], ['Ətraf susur. Axırda kimsə əl çalır, sonra hamı.', 'Bir qoca kişi papağını çıxarıb sonuna qədər dinləyir.']],
  sign: { t: 'Kafedə qaşığı stəkana vurursan, sonra o biri stəkana. Alınan şey havaya oxşayır.', go: 'Bir də vur', end: 'Yan masada iki nəfər söhbəti kəsib. "Dayanma" deyirlər.', at: 'asxana' },
  spot: { t: 'Keçidin ağzında ağ saqqallı kişi gitaranı divara söykəyib, əllərini üfürür. "Barmaqlarım donub. Bir az sən tut, mən çay içim."', go: 'Gitaranı götür', min: 15, hard: 12, pay: [0, 1, 4, 8], end: ['Kişi çayı yarımçıq qoyub qayıdır. "Yaxşı, ver bura."', 'Adı Vaqifdir. "Sabah da burdayam" deyir.', 'Vaqif çayı soyudur. "Sabah bu vaxt burda ol" deyir, zarafat etmir.', 'Vaqif papaqdakı pulu yarı bölür. "Bu, səninkidir. Mənim bütün günümdən çoxdur."'] },
  home: { t: 'Dəhlizdə örtüyün altında sintezator var. "Oğlumundur. On ildir heç kim açmayıb."', go: 'Örtüyü qaldır' },
  street: { t: 'Toy zalının qapısında həyəcanlı kişi: "Müğənni yoldadır, zal gözləyir. Biriniz bir şey çala bilər?"', go: 'Keç içəri', win: 'Zalda çəngəllər dayanır. Müğənni gələndə onu heç kim gözləmirdi.', hard: 13, pay: [0, 10, 40, 70], at: 'saray' },
  things: ['köhnə plektr, bir küncü yeyilib', 'qatlanmış not vərəqi'],
  acts: {
    underpass: { n: 'Keçiddə gitaranı götür', at: 'Metro keçidi', hard: 14, e: 7, slots: [1, 2], pay: [1, 4, 11, 21], npc: 'vaqif' },
    synth: { n: 'Dolabdakı sintezatoru aç', at: 'Solmaz xalanın evi', hard: 10, e: 4, slots: [2], npc: 'solmaz', if: L => L.home === 'room' },
    instr: { n: 'Musiqi mağazasında alətlərə toxun', at: 'Mağaza', hard: 16, e: 3, slots: [0, 1] },
    myguitar: { near: 1, n: 'Öz gitaranda çal', at: 'Ev', hard: 6, e: 4, learn: 0.15, if: L => L.items.guitar },
  },
  jobs: [{ n: 'Restoranda canlı musiqi', lvl: 42, pay: 760, top: 1.8, slots: [0, 0, 1], days: 6, e: 10 },
    { n: 'Toy ansamblı', lvl: 62, pay: 1320, top: 1.8, slots: [0, 1, 1], days: 5, e: 11 }],
  course: ['Gitara dərsləri', 240], biz: { n: 'ansamblın və kiçik səs studiyan', cap: 9400, pay: 3670 },
  open: { t: 'Keçiddə çalanı soruşurlar. Şənbə toyda adam çatmır, gəlirsən? Pulu orada verirlər.', hard: 24, pay: [10, 45, 85, 130] },
  more: 'Səni restorandan soruşurlar, hər axşam çalmağa adam lazımdır.',
  bad: { who: 'Ad günü', t: 'Hamı oxuyur, sən də oxuyursan. Yavaş-yavaş hamı susur, tək qalırsan.', opts: [['Axıra qədər oxu', { x: 1 }, { up: 4 }, 'Axırda əl çalırlar, bitdiyi üçün. Sonra bir nəfər səninlə məşq etməyi təklif edir.'], ['Tortu kəs', {  }, {  }, 'Tort yaxşı fikir idi.']] } });
add({ id: 'code', dev: 'proqram yazmaq', g: 'baş', big: 1, place: 'merkez', npc: ['konul', 'Könül', 'Könül, Samirin anası'],
  habit: 'Avtobusun saatında 88:88 yanır. Hansı düymənin bunu düzəldəcəyini bilirsən, sürücü isə bilmir.',
  slip: 'Telefonunun dili yenə dəyişib. Necə olub, bilmirsən.',
  ana: '"Məktəbin kompüterini yandıran tapılmır. Müəllimin sənə salam deyir."',
  feel: [['Ekranda qırmızı yazı çıxır. Sonra daha çox qırmızı yazı.', 'Kompüter donur. Deyəsən, onu sən dondurmusan.'], ['Kitabdakı kimi yazırsan, üçüncü dəfədən işləyir. Niyə işlədiyini bilmirsən.', 'Yarısı alınır. O biri yarısını sabaha saxlayırsan.'], ['Səhvi gözün özü tapır, elə bil kimsə barmağını ora qoyub.', 'Sətirlər başında öz-özünə düzülür, əlin yazmağa çatmır.'], ['İki saat keçib, xəbərin olmayıb. Proqram isə elə işləyir, sanki həmişə var idi.', 'Arxanda dayanan adam soruşur: bunu harada öyrənmisən?']],
  sign: { t: 'Metroda kart aparatı "xəta 12" yazır, hamı yanından keçir. Sən iki düyməni birlikdə basırsan. Niyə o ikisini, bilmirsən.', go: 'Gözlə', end: 'Aparat açılır. Arxandakı oğlan: "Bunu mənə də göstər."', at: 'metro_28' },
  spot: { t: 'Bilet kassasının ekranı donub. Növbədə on bir nəfər var, kassir hamıya eyni sözü deyir: "Proqram getdi."', go: 'Şüşəyə yaxınlaş', min: 15, hard: 13, npc: 'aqil', pay: [0, 0, 5, 5], end: ['Kassir ekranı özünə tərəf çevirir. "Toxunma, sən Allah."', 'Yarısı açılır. Növbə yarısına razıdır.', 'Ekran yanır. Növbədəki eynəkli kişi qeyd dəftərini açır: "Mən Aqil, kitabxanadan. Bizdə də belə bir kompüter var."', 'Növbə əl çalır. Eynəkli Aqil müəllim kitabxananın ünvanını yazıb verir.'] },
  home: { t: 'Televizorun ekranında bir yazı donub qalıb. "Üç gündür belədir. Serialım getdi."', go: 'Pultu götür' },
  street: { t: 'Aptekdə növbə dayanıb: kassa donub, satıcı düyməni basır, basır, basır.', go: 'Bir baxım', win: 'Bir düyməni basılı saxlayırsan, kassa yanır. Növbə əl çalmır, amma tərpənir. Bu, daha yaxşıdır.', hard: 13, pay: [0, 5, 20, 40], at: 'nizami' },
  things: ['damalı dəftər, içi yarımçıq sətirlərlə dolu', 'məktəb olimpiadasından nişan'],
  acts: {
    samir: { near: 1, n: 'Samirin dərsinə kömək et', at: 'Qonşu mənzil', hard: 12, e: 6, slots: [2], pay: [0, 5, 11, 16], npc: 'samir', if: L => L.flags.samir, after: (S, L) => { L.flags.samir++; } },
    library: { n: 'Kitabxanada kompüter arxasında otur', at: 'Kitabxana', hard: 14, e: 5, slots: [0, 1], learn: 0.12, npc: 'aqil' },
    club: { n: 'İnternet klubun xarab kompüterinə bax', at: 'İnternet klub', hard: 20, e: 7, slots: [1, 2], pay: [0, 4, 11, 19] },
    freelance: { n: 'Noutbukda sifariş götür', at: 'Ev', hard: 36, e: 9, learn: 0.12, pay: [0, 8, 27, 46], if: L => L.items.laptop && L.seen.code },
  },
  jobs: [{ n: 'Kompüter kursunda müəllim', lvl: 40, pay: 790, top: 1.7, slots: [0, 1, 1], days: 5, e: 8 },
    { n: 'Şirkətdə proqramçı', lvl: 62, pay: 1450, top: 1.85, slots: [1, 1, 0], days: 5, e: 9 }],
  course: ['Proqramlaşdırma kursu', 590], biz: { n: 'proqram şirkətin', cap: 9900, pay: 3880 },
  open: { t: 'Samirin anasıyam. Rəfiqəmin mağazasında kompüter hesabı itirib, baxa bilərsən?', hard: 24, pay: [0, 25, 55, 80] },
  more: 'Kursda müəllim çıxıb. Adını dedim, sabah gözləyirlər.',
  bad: { who: 'Bankomat', t: 'Bankomat kartını udub. Ekranda sual var idi, sən "hə" basdın. Deyəsən, "yox" lazım imiş.', opts: [['Növbədəki uşaqdan soruş', { x: 1 }, { e: -4, up: 4 }, 'On yaşlı uşaq üç düymə basır. Dördüncünü sənə basdırır.'], ['Banka get', {  }, { e: -9 }, 'İki növbə, bir imza, bir kart.']] } });
add({ id: 'craft', dev: 'təmir', g: 'əl', big: 1, place: 'servis', npc: ['fuad', 'Fuad usta', 'Fuad, servisi olan'],
  habit: 'Avtobusun sol arxa təkərindən səs gəlir. Podşipnikdir. Bunu haradan bildiyini özün də bilmirsən.',
  slip: 'Yolda oturacağın söykənəcəyini düzəltmək istədin. Sonra üç saat onu əlinlə tutdun.',
  ana: '"Kran yenə damcılayır. Səndən sonra usta gəldi, indi ikisi damcılayır."',
  feel: [['Yığanda bir vint artıq qalır. Bu, yaxşı əlamət deyil.', 'Əlin sürüşür, plastik çatlayır.'], ['Birtəhər yığılır. Tıqqıldayır, amma işləyir.', 'Üç dəfə söküb-yığırsan, axırda dözür.'], ['Səsinə qulaq asırsan və haranın boş olduğunu bilirsən. Açar əlinə özü gəlir.', 'Sökməmişdən görürsən ki, problem kəmərdədir.'], ['İlk dəfədən işə düşür. Yanındakı adam heç nə demir, sadəcə alətlərini sənə tərəf itələyir.', 'Köhnəni elə yığırsan ki, təzədən yaxşı işləyir.']],
  sign: { t: 'Dükanın qapısı hər açılanda cırıldayır. Keçəndə onu əlinlə bir az yuxarı qaldırırsan.', go: 'Bir də aç', end: 'Cırıltı yoxdur. Satıcı qapını özü açıb-bağlayır, üç dəfə. "On ildir belə idi."', at: 'magaza' },
  spot: { t: 'Çayçının radiosu xırıldayır və susur. Çayçı onu yumruqla döyür. "Qırx ildir oxuyurdu, sən gələndə susdu."', go: 'Radionu əlinə al', min: 15, hard: 12, pay: [0, 1, 4, 6], end: ['İndi iki yerə bölünüb. Çayçı heç nə demir, bu, daha pisdir.', 'Xırıltı qayıdır. Mahnı da var, uzaqda.', 'Radio oxuyur. Yanında çay içən yağlı əlli kişi stəkanı qoyur: "Servisim var. Adım Fuaddır."', 'Çayçı çayın pulunu almır. Fuad adlı kişi əlinə baxır, sonra vizit kartı axtarır, tapmır, qəzetə yazır.'] },
  home: { t: 'Kran damcılayır. Altında ləyən, ləyənin altında əsgi. "Usta sabah gələcək. Üç aydır sabah gələcək."', go: 'Kranın altına əyil' },
  street: { t: 'Yağışda maşın dayanıb, qapağı açıqdır. Sürücü telefonla işıq salır, nəyə baxdığını bilmir.', go: 'Yaxınlaş', win: 'Qapağın altına əyilirsən, bir borunu yerinə taxırsan. Mühərrik öskürüb işə düşür.', hard: 13, pay: [0, 5, 20, 40], at: 'yolda' },
  things: ['balaca ox açarı, sapı izolentlə sarınıb', 'boş saat korpusu'],
  acts: {
    garage: { n: 'Fuad ustaya kömək et', at: 'Servis', hard: 14, e: 12, slots: [0, 1], pay: [6, 9, 15, 22], npc: 'fuad' },
    radio: { n: 'Bazardan xarab radio al, düzəlt', at: 'Köhnə mallar bazarı', hard: 18, e: 7, cost: 'food1', pay: [0, 9, 20, 31], tire: 0.2 },
    fixhome: { n: 'Qonşuların sınığını düzəlt', at: 'Məhəllə', hard: 28, e: 11, pay: [0, 13, 27, 44], if: L => L.items.tools && L.seen.craft },
  },
  jobs: [{ n: 'Servisdə usta köməkçisi', lvl: 36, pay: 780, top: 1.7, slots: [1, 1, 0], days: 6, e: 12 },
    { n: 'Servisdə usta', lvl: 60, pay: 1480, top: 1.8, slots: [1, 1, 0], days: 6, e: 11 }],
  course: ['Usta məktəbi', 320], biz: { n: 'servisin', cap: 11900, pay: 3990 },
  open: { t: 'Düzəltdiyin hələ işləyir. Axşama bir maşın gətirirlər, tək çatdırmıram. Gəl.', hard: 22, pay: [8, 25, 50, 75] },
  more: 'Yanımda bir yer var. Hər gün, düz-əməlli maaşla.',
  bad: { who: 'Mətbəx', at: 'ev_metbex', home: 1, t: 'Damcılayan kranı bir az bərkitmək istədin. İndi damcılamır, axır. Aşağı qonşu qapını döyür.', opts: [['Suyu bağla, birlikdə qurudun', { k: 1, x: 1 }, { m: -8, e: -5, up: 4 }, 'Qonşu açarı göstərir: sola yox, sağa. Bütün ömrün boyu lazım olacaq bir cümlə.'], ['Usta çağır, pulunu ver', { m: -1 }, { m: -26 }, 'Usta iki dəqiqə işləyir, on dəqiqə gülür.']] } });
add({ id: 'cook', dev: 'yemək bişirmək', g: 'əl', big: 1, place: 'asxana', npc: ['zerife', 'Zərifə', 'Zərifə, aşxanası olan'],
  habit: 'Yolüstü kafedə şorbaya nə çatmadığını bilirdin. Zirə. Demədin.',
  slip: 'Anan yola qaynadılmış yumurta qoyub. Necə soymağı da başa salıb.',
  ana: '"Dolma sənsiz bükülmür. Qazan da bilir."',
  feel: [['Tüstü mətbəxi bürüyür. Bu, plov deyil, kömürdür.', 'Duzu iki dəfə atmısan. Hamı su içir.'], ['Yeməlidir. İkinci boşqab istəyən olmur.', 'Çörəklə gedir.'], ['Duzu ölçmürsən, əlin bilir. Boşqablar təmiz qayıdır.', 'Qoxu dəhlizə çıxır, qapılar açılmağa başlayır.'], ['Söhbət kəsilir, hamı yeyir. Reseptini soruşurlar, sən izah edə bilmirsən.', 'Bir qadın qaşığı qoyub deyir: anamınkı kimidir.']],
  sign: { t: 'Aşxanada şorba heç nəyə oxşamır. Əlin limona, sonra istiota gedir, ölçmədən.', go: 'Dadına bax', end: 'Yan masa sənin boşqabına baxır: "Nə qatdın?" Özün də dəqiq bilmirsən.', at: 'asxana' },
  spot: { t: 'Dönərçi tək qalıb, köməkçisi çıxıb gedib. On nəfər gözləyir. "Soğanı doğra, sonra danışarıq!"', go: 'Bıçağı götür', min: 20, hard: 12, pay: [2, 4, 6, 8], end: ['Birinci dönər yerə düşür. İkincini it yeyir.', 'Növbə gedir. Heç kim qayıtmır.', 'Növbədəki qadın ikinci dəfə alır. "Mənim aşxanam var, adım Zərifədir. Belə doğrayan adam çoxdan görməmişəm."', 'Dönərçi susub sənə baxır. Zərifə adlı qadın ünvanı salfetə yazır.'] },
  home: { t: 'Stolda xəmir var, Solmaz xalanın biləyi sarıqlıdır. "Qutab istəyirdim. Əlim qoymadı."', go: 'Qollarını çırma' },
  street: { t: 'Həyətdə nəzir verirlər, qazanın başında duran qadın bayılıb oturub. Qazan isə qaynayır.', go: 'Çömçəni götür', win: 'Çömçəni öz bildiyin kimi fırladırsan. Qazan boşalanda qadın soruşur: "Buna nə atmısan?"', hard: 12, pay: [0, 5, 15, 30], at: 'ev_qapi' },
  things: ['yağ ləkəli, əllə yazılmış dəftərçə', 'dəsmala bükülmüş taxta qaşıq'],
  acts: {
    kitchen: { n: 'Solmaz xalanın mətbəxinə keç', at: 'Solmaz xalanın evi', hard: 12, e: 4, slots: [2], npc: 'solmaz', if: L => L.home === 'room' },
    pot: { near: 1, n: 'Hamı üçün bir qazan yemək bişir', at: 'Hostel', hard: 12, e: 6, slots: [2], pay: [0, 3, 7, 12], npc: 'leyla', if: L => L.home === 'hostel' },
    cafe: { n: 'Zərifənin aşxanasında kömək et', at: 'Aşxana', hard: 16, e: 11, pay: [6, 9, 15, 21], npc: 'zerife' },
    lunch: { n: 'Ofislərə ev yeməyi apar', at: 'Ev', hard: 30, e: 11, slots: [0], pay: [0, 14, 28, 46], if: L => L.seen.cook && L.home !== 'station' && L.home !== 'hostel' },
  },
  jobs: [{ n: 'Aşpaz köməkçisi', lvl: 36, pay: 760, top: 1.7, slots: [0, 1, 1], days: 6, e: 11 },
    { n: 'Restoranda aşpaz', lvl: 60, pay: 1470, top: 1.8, slots: [0, 1, 1], days: 6, e: 11 }],
  course: ['Aşpazlıq kursu', 350], biz: { n: 'kafen', cap: 12800, pay: 4040 },
  open: { t: 'Cümə əlli nəfərlik ehsan var, aşpazım xəstələnib. Qazanın başında dura bilərsən?', hard: 24, pay: [8, 30, 60, 85] },
  more: 'Mətbəxdə adamım getdi. Daimi gəl.',
  bad: { who: 'Mətbəx', at: 'ev_metbex', home: 1, t: 'Makaron qazana yapışıb, qazan plitəyə, tüstü pərdəyə.', opts: [['Qazanı qaşı, təzədən qoy', { x: 1 }, { m: -4, up: 4 }, 'İkinci makaron yeməlidir. Üçüncünü bişirməyə də həvəsin qalır.'], ['Çörək-pendir al', {  }, { m: -6 }, 'Qazan bir həftə eyvanda qalır, iyi isə qonşuda.']] } });
add({ id: 'talk', dev: 'satmaq və dil tapmaq', g: 'söz', big: 1, place: 'magaza', npc: ['elman', 'Elman', 'Elman, bazardan'],
  habit: 'Dayanacaqda sürücü ilə iki dəqiqə danışmısan. Adını, qızının harada oxuduğunu və nə qədər borcu olduğunu bilirsən.',
  slip: 'Sürücüyə "sağ ol" demək istəyirdin. "Salam" dedin.',
  ana: '"Qonşular küsüb, barışmır. Sən burda olsaydın, çoxdan barışmışdılar."',
  feel: [['Sözün yarısında adam artıq gedib.', 'Elə tərifləyirsən ki, alıcı şübhələnir.'], ['Bir az dil tökürsən, adam yarı qiymətə razılaşır.', 'Bir nəfər alır, üçü fikirləşəcəyini deyir.'], ['Adamın nə eşitmək istədiyini üzündən oxuyursan. Cüzdanını özü çıxarır.', 'Mübahisə başlayır, sənin iki kəlmənlə bitir.'], ['Almağa gəlməmişdi, iki dənə alıb gedir, üstəlik sağ ol deyir.', 'Qonşu satıcılar öz işini qoyub sənə qulaq asır.']],
  sign: { t: 'Növbədə iki qadın yer üstündə deyişir. Bir söz deyirsən, ikisi də gülür.', go: 'Növbədə qal', end: 'Axırda ikisi də səni qabağa buraxır.', at: 'metro_8km' },
  spot: { t: 'Qadın iki yun şal satır, heç kim dayanmır. "Bir dəqiqə bax bunlara, uşağa su alım."', go: 'Şalları götür', min: 15, hard: 12, pay: [0, 1, 4, 7], end: ['Qadın qayıdanda şalların sayı düzdür, pulun sayı sıfırdır.', 'Biri qiymət soruşur, o birinə baxır, sonra alır.', 'Qadın qayıdanda şal yoxdur, pul var. Kənardan baxan kişi: "Bazarda piştaxtam var. Elman."', 'İkisi də gedib, üstəlik qadının öz şalını soruşurlar. Elman adlı kişi gülməyini saxlaya bilmir.'] },
  street: { t: 'İki sürücü yolun ortasında qışqırır, arxada otuz maşın siqnal verir.', go: 'Araya gir', win: 'İki cümlə deyirsən. Sürücülər bir-birinin əlini sıxır, otuz maşın yola düşür.', hard: 13, pay: [0, 0, 10, 30], at: 'yolda' },
  things: ['üstündə onlarla nömrə yazılmış siqaret qutusu', 'bazar qəbzləri dəstəsi'],
  acts: {
    stall: { n: 'Elmanın piştaxtasında dur', at: 'Səkkizinci kilometr bazarı', hard: 14, e: 9, slots: [0, 1], pay: [6, 10, 16, 24], npc: 'elman' },
    books: { n: 'Qapı-qapı kitab sat', at: 'Məhəllə', hard: 20, e: 10, slots: [1, 2], pay: [0, 6, 15, 26] },
    resell: { n: 'Bazardan al, elanla sat', at: 'Telefon', hard: 32, e: 8, pay: [0, 11, 27, 45], if: L => L.items.phone2 && L.seen.talk },
  },
  jobs: [{ n: 'Texnika mağazasında satış', lvl: 38, pay: 770, top: 1.7, slots: [1, 1, 0], days: 6, e: 9 },
    { n: 'Ev alqı-satqısı ofisi', lvl: 60, pay: 1440, top: 1.85, slots: [1, 1, 0], days: 6, e: 10 }],
  course: ['Satış kursu', 190], biz: { n: 'mağazan', cap: 11000, pay: 3880 },
  open: { t: 'Bir partiya mal qalıb əlimdə, heç kim ala bilmir. Sat, üçdə biri sənin.', hard: 24, pay: [0, 25, 60, 95] },
  more: 'Texnika mağazasında tanışım var, satıcı axtarır. Sənə görə zəng etdim.',
  bad: { who: 'Müsahibə', at: 'merkez', t: 'Soruşurlar: "Özün haqqında danış." Saat çıqqıldayır. Sən susursan, saat susmur.', opts: [['"Bir də soruşun"', { x: 1 }, { up: 4 }, 'İkinci dəfə üç cümlə deyirsən, üçüncüsü pis deyil. İşi vermirlər, amma əlini sıxırlar.'], ['Qalx, sağ ol de', {  }, { e: -3 }, 'Cavab pilləkəndə yadına düşür. Uzun, gözəl cavab.']] } });
add({ id: 'drive', dev: 'maşın sürmək', g: 'duyğu', big: 1, place: 'yolda', npc: ['zaur', 'Zaur', 'Zaur, qolu gipsdə'],
  habit: 'Sürücü əyləci gec basır. Hər döngədə sağ ayağın döşəməni özü basır.',
  slip: 'Yol boyu sənə elə gəldi ki, avtobus çox sürətlə gedir. Qırxla gedirdi.',
  ana: '"On yaşında dayının traktorunu sürmüsən. Mənə bunu indi deyirlər."',
  feel: [['Mühərrik iki dəfə sönür, arxadan siqnal verirlər.', 'Güzgünü səkiyə dəydirirsən.'], ['Düz gedirsən, dayananda bir az əziyyət çəkirsən.', 'Yavaş, amma sağ-salamat.'], ['Dar döngədə əlin sükanı özü buraxır, özü tutur. Yanındakı söhbətini kəsmir.', 'Yaş yolda maşın sürüşür, sən ondan əvvəl tərpənirsən.'], ['Yanındakı kəmərini yoxlayır, sonra gülümsəyib arxaya söykənir.', 'Yanındakı telefonunu unudur: bir də keç ordan.']],
  sign: { t: 'Avtobus dar küçədə ilişib. Pəncərədən baxıb öz-özünə deyirsən: "Sola. İndi düzəlt."', go: 'Bir az ucadan de', end: 'Sürücü eşidir. Avtobus keçir. Güzgüdən sənə baxıb baş barmağını qaldırır.', at: 'yolda' },
  spot: { t: 'Taksi sürücüsünün qolu gipsdədir, maşını isə çıxışı kəsib. Avtobus siqnal verir. "Bunu iki metr geri verə bilən var?"', go: 'Sükana keç', min: 10, hard: 12, pay: [0, 0, 3, 5], end: ['Maşın qabağa gedir. Hamı bir addım geri çəkilir.', 'Üçüncü cəhddə alınır. Avtobus keçir, güzgü yerindədir.', 'Bir hərəkətlə. Sürücü gipsi ilə qapını döyür: "Zaur. Bu qol açılana qədər mənə adam lazımdır."', 'Avtobusun sürücüsü baş barmağını göstərir. Zaur açarı geri almağa tələsmir.'] },
  street: { t: 'Restoranın dayanacaqçısı gəlməyib. Sahibi açarı havada yelləyir: "Bunu ora sığışdıra bilən var?"', go: 'Açarı tut', win: 'Bir hərəkətlə, iki maşının arasına, hər tərəfdən bir qarış. Sahibi açarı geri almağa tələsmir.', hard: 13, pay: [0, 5, 20, 35], at: 'asxana' },
  things: ['tək əlcək, ovcu sürtülüb', 'cırıq yol xəritəsi'],
  acts: {
    night: { n: 'Zaurla gecə növbəsinə çıx', at: 'Zaurun taksisi', hard: 14, e: 9, slots: [2], pay: [2, 6, 13, 21], npc: 'zaur', drive: 'zaur', hand: 'Zaurun taksisini özün sür' },
    kart: { n: 'Kartinqdə iki dövrə vur', at: 'Kartinq', hard: 16, e: 4, slots: [1, 2], cost: 'taxiNight' },
    mycar: { near: 1, n: 'Öz maşınınla sifariş götür', at: 'Şəhər', hard: 8, e: 10, pay: [10, 19, 27, 36], if: (L, S) => L.car && L.licence && !L.noLic && L.items.phone2, drive: 'own', own: 1, hand: 'Sifarişləri özün daşı', after: (S, L, o) => { if (!o.by && HY.rnd(L) < HY.RULES.fine.chance[L.style] * 0.6) HY.fine(S, L, HY.pick(L, ['speed20', 'speed20', 'speed40', 'parking', 'redLight'])); } },
  },
  jobs: [{ n: 'Mopedlə kuryer', lvl: 34, pay: 890, top: 1.55, slots: [0, 1, 1], days: 6, e: 11, need: 'phone2', drive: 1 },
    { n: 'Taksi, şirkətin maşını', lvl: 52, pay: q('taxi'), top: 1.7, slots: [0, 1, 1], days: 6, e: 11, need: 'phone2', lic: 1, drive: 1 }],
  course: null, biz: { n: 'üç maşınlıq taksi parkın', cap: 14200, pay: 4200 },
  open: { t: 'Bir kişinin maşınını Gəncəyə aparmaq lazımdır. Mən yanında oturacağam, sükan sənin.', hard: 22, pay: [10, 35, 60, 80] },
  more: 'Mopedlə daşıyan axtarırlar. Yolu sən tanıyırsan.',
  bad: { who: 'Qonşu', at: 'ev_qapi', t: 'Qonşu açarı uzadır: "Maşını bir az qabağa ver." Bir az qabaqda divar var.', opts: [['"Gəl, boş yerdə öyrət"', { x: 1 }, { e: -4, up: 4 }, 'Boş dayanacaqda iki saat. Axırıncı dövrədə mühərrik bir dəfə də sönmür.'], ['Açarı qaytar', {  }, {  }, '"Elə bil bomba uzatdım" deyir.']] } });
add({ id: 'lang', dev: 'xarici dillər', g: 'söz', big: 1, place: 'icerisheher', npc: ['leyla', 'Leyla', 'Leyla, hosteldən'],
  habit: 'Arxada iki nəfər xarici dildə mübahisə edir. Gülməli yerində gülürsən, sonra tez pəncərəyə baxırsan.',
  slip: 'Yolda xarici mahnı çalınırdı. Sözlərini bildiyini düşünürdün. Sən demə, elə deyilmiş.',
  ana: '"Televizorda xarici film gedir. Sən olsaydın, deyərdin nə danışırlar."',
  feel: [['Əl-qol hərəkəti, bir az gülüş. O, metronu soruşurdu, sən hamamı göstərdin.', 'Bircə "yes" çıxır ağzından, o da yerində deyil.'], ['Üç söz, bir xəritə. Axırda başa düşür.', 'Yavaş danışanda alınır.'], ['Cavab verəndən sonra bilirsən ki, azərbaycanca danışmırdın.', 'Zarafatını tutursan, ikiniz də gülürsünüz.'], ['Yarım saat söhbət edirsiniz. Bakıdan olduğuna inanmır.', 'Üç nəfər, üç dil, ortada sən.']],
  sign: { t: 'Metroda iki qonaq stansiyanı soruşur. Cavab verib düşürsən. Qapı bağlananda başa düşürsən ki, öz dilində danışmamısan.', go: 'Dönüb bax', end: 'Şüşənin o üzündən əl edirlər. Stansiyanı düz demişdin.', at: 'metro_28' },
  spot: { t: 'İki turist xəritəni tərs tutub. Biri sənə nəsə deyir, çox sürətlə, gülümsəyə-gülümsəyə.', go: 'Cavab ver', min: 10, hard: 11, pay: [0, 0, 3, 5], end: ['Barmağınla bir tərəfi göstərirsən. Onlar o biri tərəfə gedir. Yaxşı ki.', 'Xəritəni düz çevirirsən. Bu da kömək idi.', 'Onlar gülür, sən gülürsən. Yanlarındakı qız: "Mən Leyla, hosteldən. Sən harada işləyirsən?"', 'Adlarını, işlərini, itlərinin adını bilirsən. Leyla adlı qız hostelin ünvanını verir.'] },
  home: { t: 'Stolun üstündə xarici zərf var. "Otuz ildir yazışırıq. Bu dəfə bir sözünü tutmadım."', go: 'Məktubu götür' },
  street: { t: 'İki turist xəritəni tərs tutub. Biri səndən nəsə soruşur, çox sürətlə.', go: 'Cavab ver', win: 'Xəritəni də düz çevirirsən, söhbəti də. Axırda səni çaya çağırırlar.', hard: 12, pay: [0, 0, 10, 25], at: 'icerisheher' },
  things: ['kənarları qeydlə dolu cib lüğəti', 'xarici markalı açıqca'],
  acts: {
    oldcity: { n: 'İçərişəhərdə yol soruşanlara kömək et', at: 'İçərişəhər', hard: 14, e: 6, slots: [0, 1], pay: [0, 3, 11, 21] },
    guests: { near: 1, n: 'Qonaqlarla çay iç', at: 'Hostel', hard: 10, e: 2, slots: [2], npc: 'leyla', if: L => L.home === 'hostel' },
    foreign: { n: 'Rəfdən xarici kitab götür', at: 'Kitabxana', hard: 12, e: 4, slots: [0, 1], learn: 0.12, npc: 'aqil' },
    translate: { n: 'Evdə mətn çevir', at: 'Ev', hard: 34, e: 8, pay: [0, 10, 26, 43], if: L => (L.items.laptop || L.items.phone2) && L.seen.lang },
  },
  jobs: [{ n: 'Hoteldə resepsiyon', lvl: 40, pay: 800, top: 1.65, slots: [1, 1, 0], days: 5, e: 8 },
    { n: 'Tərcüməçi', lvl: 62, pay: 1430, top: 1.85, slots: [1, 1, 0], days: 5, e: 9 }],
  course: ['İngilis dili kursu', 330], biz: { n: 'turizm ofisin', cap: 9400, pay: 3780 },
  open: { t: 'Sabah yeddi nəfərlik qrup gəlir, bələdçi telefonu götürmür. Bir gün gəzdirərsən?', hard: 24, pay: [5, 30, 60, 90] },
  more: 'Hoteldə gündüz növbəsi boşdur. Dili olan lazımdır.',
  bad: { who: 'Küçə', at: 'icerisheher', t: 'Turist səndən yol soruşur. Hər şeyi başa düşmüş kimi başını tərpədirsən. Yarım saatdır arxanca gəlir.', opts: [['Birlikdə kitabxanaya gedin', { k: 1, x: 1 }, { e: -5, up: 4 }, 'Lüğətlə danışırsınız. "Muzey" deyirmiş. Bu sözü bilirdin.'], ['Avtobusa min', {  }, {  }, 'O da minir.']] } });
add({ id: 'draw', dev: 'rəsm', g: 'əl', big: 1, place: 'nizami', npc: ['rena', 'Rəna', 'Rəna, üz çəkən'],
  habit: 'Barmağın buğlanmış şüşədə bir üz çəkib. Qabaqdakı qadının üzüdür.',
  slip: 'Yolda buğlanmış şüşədə ev çəkdin. Arxadakı uşaq soruşdu: "Qayıqdır?"',
  ana: '"Divarda çəkdiyin pişiyə dəymirəm. Altı yaşın var idi. Üstündən boya vurdurmadım."',
  feel: [['Çəkdiyin pişik daha çox ütüyə oxşayır.', 'Kağızı büküb cibinə qoyursan ki, heç kim görməsin.'], ['Oxşayır. Uzaqdan baxanda.', 'Əl düzgün çıxıb, üz yox.'], ['Əlin kağızdan ayrılmır. Qadın şəkildə öz gülüşünü tanıyır.', 'Üç xətt çəkirsən, küçə orada peyda olur.'], ['Arxanda adam yığılıb. Kimsə soruşur: bu neçəyədir?', 'Şəkli verirsən, adam çərçivə axtarmağa gedir.']],
  sign: { t: 'Çay gecikir. Bir də görürsən, salfetdə ofisiantın üzü var, qələm isə sənin əlindədir.', go: 'Salfeti ona ver', end: 'Ofisiant onu kassanın yanına yapışdırır. Çayın pulunu almır.', at: 'asxana' },
  spot: { t: 'Divar boyu vərəqlər düzülüb, bir qız sərnişinlərin üzünü çəkir. "Karandaşım artıqdır. Avtobus gələnə qədər sən də çək."', go: 'Karandaşı al', min: 15, hard: 12, pay: [0, 0, 3, 5], end: ['Çəkdiyin adam üzünü turşudur. Qız vərəqi nəzakətlə çevirir.', 'Oxşayır. Qulaqları başqasınındır.', 'Qız vərəqi işığa tutur, uzun baxır. "Mən Rəna. İçərişəhərdə otururam, gündüzlər."', 'Çəkdiyin qadın vərəqi istəyir, pul verir. Rəna öz vərəqini yığışdırır: "Bu gün bəsdir mənə."'] },
  home: { t: 'Nəvəsi üçün boş bir açıqca saxlayıb. "Şəkil istəyir. Mən ancaq ev çəkə bilirəm, o da əyri."', go: 'Qələmi götür' },
  street: { t: 'Uşaq bağçasının hasarı ağdır. Müdirə əlində fırça dayanıb: "Rəssam gəlmədi. Sabah bayramdır."', go: 'Fırçanı al', win: 'Axşama hasarda bir küçə var, içi uşaqla dolu. Müdirə öz bağçasını tanımır.', hard: 13, pay: [0, 10, 35, 60], at: 'universitet' },
  things: ['dişlənmiş karandaş və cib bloknotu', 'boya ləkəli dəsmal'],
  acts: {
    sketch: { n: 'Rənanın yanında oturub çək', at: 'İçərişəhər', hard: 14, e: 6, slots: [0, 1], pay: [0, 3, 12, 21], npc: 'rena' },
    menu: { n: 'Kafenin menyu lövhəsini yaz', at: 'Aşxana', hard: 16, e: 5, slots: [0], pay: [0, 6, 13, 20], tire: 0.3, npc: 'zerife' },
    photo: { n: 'Bulvarda adamların şəklini çək', at: 'Bulvar', hard: 26, e: 7, slots: [1, 2], pay: [0, 7, 19, 33], if: L => L.items.phone2 },
  },
  jobs: [{ n: 'Reklam ofisində köməkçi', lvl: 40, pay: 780, top: 1.7, slots: [1, 1, 0], days: 5, e: 8 },
    { n: 'Dizayner', lvl: 62, pay: 1430, top: 1.85, slots: [1, 1, 0], days: 5, e: 9 }],
  course: ['Rəsm və dizayn kursu', 300], biz: { n: 'dizayn studiyan', cap: 9100, pay: 3670 },
  open: { t: 'Atdığın vərəqi bir nəfər götürüb, çərçivəyə salıb. İndi qızının ad günü üçün də istəyir.', hard: 24, pay: [5, 30, 60, 90] },
  more: 'Reklam ofisi köməkçi axtarır, işlərini göstərdim.',
  bad: { who: 'Dükan', at: 'magaza', t: '"Qapıya \'Açıqdır\' yaz" deyirlər. Yazırsan. İki gün müştəri gəlmir. Uzaqdan "Acıqdır" oxunur.', opts: [['Götür, təzədən yaz', { x: 1 }, { up: 4 }, 'On vərəq gedir. Onuncusu düz oxunur, hətta yaraşır.'], ['Printerdən çıxart', { m: -1 }, { m: -2 }, 'Printer düz yazır. Amma heç kim gülmür.']] } });
// ---- the small and the odd ones
add({ id: 'chess', dev: 'şahmat', g: 'baş', place: 'dagustu', npc: ['boyukaga', 'Böyükağa dayı', 'Böyükağa dayı, parkda taxtası olan'],
  habit: 'Qabaqdakı oturacağın üzü damalıdır. Gözün fiqurları özü düzür.',
  slip: 'Çamadan üçün iki növbə var. Sən yenə yavaş gedəninə durmusan.',
  ana: '"Baban sənə uduzandan sonra taxtanı dolaba qoymuşdu. Dünən çıxarıb, tozunu silir."',
  feel: [['Dördüncü gedişdə vəzirini özün verirsən. Qarşındakı adam üzr istəyir.', 'Atın necə getdiyini soruşursan. Masa susur.'], ['Uduzursan, amma qarşındakı iki dəfə fikrə gedir.', 'Heç-heçə. O, buna heç-heçə demir, sən deyirsən.'], ['Onun üç gediş sonra nə edəcəyini görürsən, sadəcə gözləyirsən.', 'Qarşındakı papağını çıxarır və taxtaya təzədən baxır.'], ['Qonşu masalar öz oyununu saxlayıb səninkinə baxır.', 'Kənardakı qoca əlini stola qoyur: "Bunu mənə heç kim göstərməmişdi."']],
  sign: { t: 'Həyətdə iki qoca dama oynayır. Yanlarından keçəndə barmağın bir daşa uzanır.', go: 'Daşı göstər', end: 'Qoca o daşı çəkir. Qarşısındakı ayağa qalxır: "Kənardan danışmaq olmaz!" Oyun isə artıq bitib.', at: 'ev_qapi' },
  spot: { t: 'Gözləmə zalında iki kişi çamadanın üstündə şahmat oynayır. Biri qalxır: "Avtobusum gəldi. Yerimə otur, onsuz da uduzuram."', go: 'Onun yerinə otur', min: 15, hard: 12, pay: [0, 0, 4, 7], end: ['Qarşındakı kişi fiqurları qutuya yığır. "Bu, onun günahı idi" deyir, səni sevindirmək üçün.', 'Dəyişə-dəyişə axırda iki şah qalır. "Bu da oyundur" deyir kişi.', 'Kişi öz şahını yavaşca yatırır. "Adım Böyükağadır. Dağüstü park, üçüncü skamya."', 'Kişi cibindən pul çıxarır, sonra bir az da çıxarır. "Uduzmağa öyrəşməmişəm. Böyükağa dayı deyirlər mənə, gəl parka."'] },
  home: { t: 'Dolabın üstündə toz basmış şahmat taxtası var, fiqurları düzülü. "Ərimin yarımçıq oyunudur. Ağlar gedir."', go: 'Taxtaya bax' },
  street: { t: 'Parkda on masa var, bir şahmatçı növbə ilə hamı ilə oynayır. Səkkizinci masa boşdur.', go: 'Səkkizinci masaya otur', win: 'İyirmi gedişdən sonra şahmatçı ilk dəfə stul istəyir. Bir azdan əlini sənə uzadır.', hard: 13, pay: [0, 5, 20, 40], at: 'dagustu' },
  things: ['cib şahmatı, bir atı itib', 'gedişlər yazılmış dəftər vərəqi'],
  acts: {
    park: { n: 'Parkda qocalarla şahmat oyna', at: 'Dağüstü park', hard: 14, e: 4, slots: [1, 2], pay: [0, 2, 10, 19], npc: 'boyukaga' },
    board: { n: 'Şahmat dərnəyinin taxtalarını düz', at: 'Şahmat dərnəyi', hard: 16, e: 5, slots: [1], pay: [3, 6, 12, 18] },
    blitz: { n: 'Çayxanada tez oyun oyna', at: 'Çayxana', hard: 30, e: 7, slots: [2], pay: [0, 9, 25, 43], if: L => L.seen.chess },
  },
  jobs: [j1('Şahmat dərnəyində köməkçi', { slots: [0, 1, 1], days: 5, e: 7 }), j2('Şahmat məktəbində məşqçi', { slots: [0, 1, 1] })],
  course: ['Şahmat dərnəyi', 140], biz: { n: 'şahmat klubun', cap: 9200, pay: 3650 },
  open: { t: 'Sabah parkda yarış var, bir nəfərimiz çatmır. Gəl, boş masa ayıbdır.', hard: 23, pay: [5, 28, 55, 85] },
  more: 'Dərnəkdə uşaqlar çoxalıb, tək çatdırmıram. Hər gün gələ bilərsən?',
  bad: { who: 'Park', at: 'dagustu', t: 'Skamyada bir qoca: "Bir əl oynayaq, çay pulundan." Yeddi gedişə bitir.', opts: [['Bir də', { x: 1 }, { m: -4, up: 4 }, 'Bu dəfə on bir gediş. "İrəliləyirsən" deyir, dörd manatını cibinə qoyur.'], ['Çayın pulunu ver, qalx', {}, { m: -2 }, 'Dönüb baxanda fiqurların hələ də taxtadadır, uduzduğu yerdə.']] } });

add({ id: 'bargain', dev: 'qiymət danışmaq', g: 'söz', place: 'bazar', npc: ['naile', 'Nailə', 'Nailə, parça satan'],
  habit: 'Dayanacaqda çay bir manat idi. Sən əlli qəpiyə içdin, necə olduğunu heç özün də bilmədin.',
  slip: 'Dayanacaqda bir su almısan, iki manata. Yanındakı əlli qəpik verib.',
  ana: '"Bazara səninlə gedəndə pulum qalırdı. İndi qalmır."',
  feel: [['Qiymət soruşursan, səsin titrəyir, qiymət qalxır.', '"Elə də baha deyil" deyirsən. Öz əleyhinə.'], ['Bir manat düşür. İkiniz də razı qalmırsınız.', 'Torba pulsuz olur. Qalanı yox.'], ['Çıxıb gedirsən, üç addım sonra arxadan təzə qiymət gəlir.', 'Susursan. Satıcı bu susmağa dözmür, özü endirir.'], ['Axırda satıcı özü izah edir ki, ona niyə sərf edir.', 'Yarı qiymətə alırsan, üstəlik çay da içirsən.']],
  sign: { t: 'Bazarda almanın kilosu iki manatdır. Heç nə demədən torbanı yerə qoyursan.', go: 'Gözlə', end: '"Yaxşı, bir manat əlli." Ağzını da açmamışdın.', at: 'bazar' },
  spot: { t: 'Köşkün qabağında yaşlı kişi telefona şarj cihazı alır. "On beş? Mən bunu beşə almışdım." Satıcı divara baxır. Kişi sənə baxır: "Sən bir söz de."', go: 'Araya gir', min: 10, hard: 12, pay: [0, 0, 3, 5], end: ['Qiymət on altı olur. Necə olduğunu heç kim başa düşmür.', 'On üçə razılaşırlar. Kişi "sağ ol" deyir, amma çox da inanmır.', 'Yeddi manat. Kənardan baxan qadın: "Adım Nailədir, bazarda parça satıram. Belə adam qarşımda yox, yanımda dursun."', 'Beş manat, üstəlik satıcı üzr istəyir. Nailə adlı qadın piştaxtasının nömrəsini ovcuna yazır.'] },
  home: { t: 'Qapıda bir qadın süpürgə satır. "On beş, sənə on dörd." Solmaz xala pulunu artıq çıxarıb.', go: 'Qiymətini soruş' },
  street: { t: 'Lampa dükanında gənc ər-arvad qiyməti eşidib susub. Satıcı da susur, amma başqa cür.', go: 'Yanlarında dayan, soruş', win: 'Üç sual verirsən. Satıcı kağıza bir qiymət yazır, sonra onu pozub azını yazır.', hard: 13, pay: [0, 0, 12, 25], at: 'magaza' },
  things: ['hər səhifəsində üç cür qiymət yazılmış dəftər', 'köhnə tərəzinin daşı'],
  acts: {
    fabric: { n: 'Nailə ilə topdan parça al', at: 'Səkkizinci kilometr bazarı', hard: 14, e: 8, slots: [0], pay: [3, 7, 14, 22], npc: 'naile' },
    carpet: { n: 'Xalça dükanında alıcının yanında dur', at: 'İçərişəhər', hard: 18, e: 6, slots: [0, 1], pay: [0, 4, 15, 27] },
    flea: { n: 'Köhnə mallardan ucuz tap, sat', at: 'Köhnə mallar bazarı', hard: 28, e: 8, slots: [0, 1], pay: [0, 10, 26, 43], if: L => L.seen.bargain },
  },
  jobs: [j1('Anbar üçün mal alan', { days: 6 }), j2('Böyük şirkət üçün mal alan', {})],
  biz: { n: 'topdansatış anbarın', cap: 12200, pay: 4000 },
  open: { t: 'Mal gətirən kişi məni aldadır, hiss edirəm. Sabah yanımda otur, danışan sən ol.', hard: 24, pay: [0, 28, 60, 95] },
  more: 'Mal alan adamım ailə qurdu, getdi. Yeri boşdur, maaşı da var.',
  bad: { who: 'Qonşu', at: 'pillekan', t: 'Qonşu fəxrlə göstərir: sənin aldığın çaydanın eynisi, yarı qiymətinə.', opts: [['Qayıt, fərqini istə', { x: 1 }, { m: 4, e: -6, up: 4 }, 'Yarım saat qızara-qızara danışırsan. Dörd manat qayıdır, üstəlik bir dərs.'], ['Keçsin', {}, { m: -9 }, 'Çaydan hər səhər sənə baxır.']] } });

add({ id: 'mimic', dev: 'səs yamsılamaq', g: 'səhnə', place: 'saray', npc: ['tahir', 'Tahir', 'Tahir, uşaq teatrından'],
  habit: 'Arxada körpə ağlayır. Dodaqların onun səsini təkrar edir, yavaşca, heç kim eşitməsin deyə.',
  slip: 'Telefonda səni yenə başqası sanıblar.',
  ana: '"Qonşu Həsənin səsi ilə məni neçə dəfə eyvana çıxarmısan. İndi özü çağıranda da çıxmıram."',
  feel: [['Donuz səsi çıxarırsan. İnək olmalı idi.', 'Bir uşaq soruşur: "Boğazın ağrıyır?"'], ['Kimi göstərdiyini əvvəl özün deyirsən, sonra gülürlər.', 'Pişik alınır. İt də pişiyə oxşayır.'], ['Arxası sənə dönük adam radionu söndürməyi xahiş edir. Radio yoxdur.', 'Müdirin səsi ilə bir söz deyirsən, hamı ayağa qalxır.'], ['Dörd nəfərin söhbətini tək aparırsan. Qapının dalındakı qız dörd stəkan çay gətirir.', 'Qatarın uzaqdan gəlişini elə verirsən ki, biri çamadanını götürür.']],
  sign: { t: 'Dayanacaqda avtobus gecikir. Öz-özünə onun əyləc səsini çıxarırsan.', go: 'Bir də çıxar', end: 'Skamyadakılar ayağa qalxıb çantalarını götürür. Avtobus isə yoxdur.', at: 'metro_8km' },
  spot: { t: 'Vağzalın səsucaldanı xırıldayıb susur. Növbətçi qadın əlini ağzına tutub qışqırır, eşidən yoxdur. "Gəncə reysini kim elan edər?"', go: 'Elanı sən de', min: 10, hard: 11, pay: [0, 1, 3, 5], end: ['Üç nəfər səhv avtobusa minir. Biri razı qalır.', 'Eşidirlər. Bir də təkrar elətdirirlər.', 'Hamı başını qaldırıb səsucaldana baxır, o isə işləmir. "Mən Tahir, uşaq teatrından" deyir biri. "Səhər harada olacaqsan?"', 'Növbətçi qadın öz səsini eşidir, danışan isə sənsən. Tahir adlı kişi gülməkdən çayını tökür.'] },
  home: { t: 'Divarın o üzündə körpə ağlayır. "Nənəsinin nağılına yatırdı. Nənəsi getdi."', go: 'Divara tərəf nağıl de' },
  street: { t: 'Kukla tamaşasının qabağında qırx uşaq oturub. Pərdənin dalından qız çıxır: "Canavarın səsi batıb. Kim canavar olar?"', go: 'Pərdənin dalına keç', win: 'Pərdənin dalından canavar danışır, qırx uşaq bir-birinə sıxılır. Sonra hamısı birdən: "Bir də!"', hard: 13, pay: [0, 8, 25, 45], at: 'meydan' },
  things: ['kaset, üstündə "səslər" yazılıb', 'barmağa taxılan balaca kukla'],
  acts: {
    puppet: { n: 'Kukla tamaşasında canavar ol', at: 'Uşaq teatrı', hard: 15, e: 6, slots: [1], pay: [3, 6, 13, 20], npc: 'tahir' },
    jokes: { n: 'Meydanda məşhurların səsi ilə danış', at: 'Fəvvarələr meydanı', hard: 18, e: 6, slots: [1, 2], pay: [0, 3, 12, 23] },
    dub: { n: 'Studiyada bir epizod səsləndir', at: 'Dublyaj studiyası', hard: 32, e: 7, slots: [0, 1], pay: [0, 10, 28, 46], if: L => L.seen.mimic },
  },
  jobs: [j1('Uşaq tamaşalarında səs', { slots: [0, 1, 1], days: 5 }), j2('Dublyaj aktyoru', {})],
  course: ['Səs və nitq dərsləri', 270], biz: { n: 'səsləndirmə studiyan', cap: 9600, pay: 3720 },
  open: { t: 'Sabah məktəbdə tamaşamız var. İki aktyoruq, dörd rol var. Gəl.', hard: 23, pay: [5, 28, 55, 85] },
  more: 'Teatrda daimi yer açılıb. Maaşı azdır, canavarı çoxdur.',
  bad: { who: 'Telefon', t: 'Elandakı işə zəng edirsən. Qarşı tərəf: "Uşaq, telefonu böyüyə ver."', opts: [['Güzgü qabağında məşq et, bir də zəng elə', { x: 1 }, { up: 4 }, 'Üçüncü zəngdə axıra qədər dinləyirlər.'], ['Bağla', {}, { e: -3 }, 'Elanın üstündən xətt çəkirsən.']] } });

add({ id: 'faces', dev: 'üz yadda saxlamaq', g: 'baş', place: 'nizami', npc: ['ramin', 'Ramin', 'Ramin, kinoya adam yığan'],
  habit: 'Avtobusda otuz bir nəfər var. Gözünü yumursan, hamısının üzü yerli-yerindədir.',
  slip: 'Sürücüyə ikinci dəfə salam verirsən. İkinci dəfə tanış olursunuz.',
  ana: '"Toyda bir dəfə gördüyün adamları adı ilə çağırırdın. Mən hələ də kim olduqlarını bilmirəm."',
  feel: [['"Tanış olmağımıza şadam" deyirsən. Dünən də demisən.', 'Səhv adamın çiyninə vurursan.'], ['Üzü tanışdır, adı yox. Gülümsəyib keçirsən.', 'Harada gördüyünü bir saat sonra, pilləkəndə xatırlayırsan.'], ['Saqqalını qırxıb, sən yenə tanıyırsan. Özü çaşıb qalır.', 'İki yüz adamın içindən birini göstərirsən: bu, səhər də burda idi.'], ['Köhnə şəkildəki uşağı küçədə, böyümüş halda tapırsan.', 'Siyahını bağlayırlar: "Lazım deyil, hamısı bunun yadındadır."']],
  sign: { t: 'Dükandakı qadın sənə tanış gəlir. Dünən səhər, metronun pilləkənində, yaşıl yaylıqla.', go: 'Yaylığı soruş', end: '"Onu dünən itirmişəm. Siz haradan bildiniz?" Harada itirdiyini də deyirsən.', at: 'magaza' },
  spot: { t: 'Qadın hamıya bir şəkil göstərir: "Qardaşımdır. Bu avtobusların birindən düşməli idi." Sən indicə o qədər üzün arasından keçmisən.', go: 'Şəklə bax, xatırla', min: 10, hard: 12, pay: [0, 0, 3, 5], end: ['Göstərdiyin adam polis çıxır.', '"Oxşayırdı" deyirsən. Qadın hər ehtimala qarşı o tərəfə gedir.', 'Çay köşkünün arxasındadır, saqqal buraxıb. Qadın qışqırır. Kənardan baxan cavan: "Mən Ramin, kinoya adam yığıram. Bunu necə elədin?"', 'Onu da tapırsan, onu axtaran ikinci qardaşı da. Ramin adlı cavan nömrəsini ovcuna yazır: "Sən mənə lazımsan."'] },
  home: { t: 'Divarda köhnə sinif şəkli var, qırx uşaq. "Biri mənəm. Nəvəm tapa bilmədi."', go: 'Şəklə yaxınlaş' },
  street: { t: 'Kafedən ofisiant qaçıb çıxır: "Boz papaqlı kişi hesabı ödəmədi!" Küçədə on boz papaq var.', go: 'Birini göstər', win: 'Üçüncü papağı göstərirsən. Kişi qızarır, cibini axtarır: "Yadımdan çıxmışdı."', hard: 13, pay: [0, 0, 15, 30], at: 'nizami' },
  things: ['sinif şəkli, arxasında hamının adı', 'üstündə adlar yazılmış toy şəkli'],
  acts: {
    extras: { n: 'Kinoya küçədən adam seç', at: 'Nizami küçəsi', hard: 16, e: 6, slots: [0, 1], pay: [0, 5, 14, 23], npc: 'ramin' },
    cloak: { n: 'Teatrın paltar asılqanında dur', at: 'Teatr', hard: 13, e: 6, slots: [2], pay: [4, 7, 13, 19] },
    pickp: { n: 'Bazarda cibgiri gözlə', at: 'Səkkizinci kilometr bazarı', hard: 30, e: 7, slots: [0, 1], pay: [0, 10, 26, 43], if: L => L.seen.faces },
  },
  jobs: [j1('Hoteldə qapıçı', { slots: [0, 1, 1], days: 5 }), j2('Kino üçün aktyor seçən', {})],
  biz: { n: 'aktyor agentliyin', cap: 9000, pay: 3640 },
  open: { t: 'Rejissor "yorğun baxışlı qoca" istəyir, üç gündür tapmıram. Bir gün mənimlə küçəni gəz.', hard: 23, pay: [5, 30, 60, 90] },
  more: 'Böyük hotel qapıya adam axtarır, qonağı ikinci gəlişindən tanıyan. Sənin adını dedim.',
  bad: { who: 'Dükan', at: 'magaza', t: 'Bir kişi sənə əl edir, adınla çağırır. Kim olduğunu bilmirsən.', opts: [['"Bağışlayın, sizi tanımadım"', { k: 1 }, { up: 4 }, 'Gülür: "Üçüncü mərtəbədən qonşunam. Hər səhər salamlaşırıq." Bu üzü daha unutmazsan.'], ['Sən də əl elə, keç', {}, { r: ['solmaz', -0.4] }, 'Axşam Solmaz xala soruşur: "Qardaşıma niyə belə baxmısan?"']] } });

add({ id: 'way', dev: 'yol tapmaq', g: 'duyğu', place: 'nizami', npc: ['kamran', 'Kamran', 'Kamran, kuryerlərin böyüyü'],
  habit: 'Avtobus üç dəfə dönüb. Sən yenə bilirsən: ev arxadadır, bir az solda.',
  slip: 'Avtobusdan düşüb inamla gedirsən. Səhv tərəfə.',
  ana: '"Üç yaşında bazarda itdin, evə özün gəldin. Mən səndən sonra çatdım."',
  feel: [['Xəritəni üç dəfə çevirirsən. Şimal yoxdur.', 'Qısa yol tapırsan. Bir saat çəkir.'], ['Çatırsan. İndi də qayıdan yolu axtarırsan.', 'İki dəfə soruşursan, üçüncüdə çatırsan.'], ['Binaların arasından keçirsən, ilk dəfədir, amma düz çıxırsan.', 'Tıxacı görməmişdən o biri küçəyə dönürsən.'], ['Taksi sürücüsü səndən yol soruşur.', 'Gözüyumulu aparsalar da, harada olduğunu deyərsən. Bir dəfə yoxladılar.']],
  sign: { t: 'Küçə bağlıdır, hamı geri qayıdır. Sən fikirləşmədən iki binanın arasına dönürsən.', go: 'Davam et', end: 'O biri küçəyə çıxırsan. Arxanca üç nəfər də gəlib. "Sağ ol" deyirlər.', at: 'icerisheher' },
  spot: { t: 'Cavan kuryer iki çanta ilə durub, telefonu sönüb. "Bina 14B. Mən 14-ün yanından üç dəfə keçdim." Ünvan vağzalın elə arxasıdır.', go: 'Yolu sən göstər', min: 15, hard: 11, pay: [0, 1, 4, 7], end: ['Birlikdə azırsınız. Tək azmaqdan yaxşıdır.', 'On iki dəqiqəyə tapırsınız. Yemək hələ ilıqdır.', '14B həyətin içindən girir, sən bunu divardan bilirsən. "Böyüyümüz Kamrana deyəcəyəm" deyir kuryer, adını soruşur.', 'Üç dəqiqə. Kuryer telefonunu yandıran kimi zəng edir: "Kamran, bir adam tapmışam."'] },
  street: { t: 'Velosipedli qız səkidə oturub ağlayır: on iki bağlama, on iki ünvan, bir saat.', go: 'Ünvanlara bax', win: 'On iki ünvanı barmağınla bir xətdə birləşdirirsən. Qız vaxtından tez qayıdır, gülə-gülə.', hard: 12, pay: [0, 5, 20, 35], at: 'icerisheher' },
  things: ['əllə çəkilmiş kənd xəritəsi', 'kompas, şüşəsi çatlaq'],
  acts: {
    parcel: { n: 'Piyada bağlama apar', at: 'Kuryer məntəqəsi', hard: 12, e: 9, slots: [0, 1], pay: [4, 8, 14, 21], npc: 'kamran' },
    alleys: { n: 'Qonaqlara dalanları gəzdir', at: 'İçərişəhər', hard: 18, e: 6, slots: [1], pay: [0, 4, 14, 25] },
    late: { n: 'Gecə sifarişlərini payla', at: 'Şəhər', hard: 28, e: 10, slots: [2], pay: [0, 12, 27, 42], if: L => L.seen.way && L.items.phone2 },
  },
  jobs: [j1('Kuryerlərə yol deyən', { days: 6, e: 8 }), j2('Təcili yardımın dispetçeri', {})],
  biz: { n: 'kuryer xidmətin', cap: 11500, pay: 3900 },
  open: { t: 'İki kuryerim xəstədir, əlli bağlama yerdə qalıb. Bu gün sən böl, sən apar.', hard: 22, pay: [8, 28, 55, 80] },
  more: 'Xəritənin qabağında oturub uşaqlara yol deyən lazımdır. Maaşlı yerdir.',
  bad: { who: 'Küçə', at: 'icerisheher', t: 'Bu küçə tanış deyil. O biri də. Görüşə qırx dəqiqə gecikmisən, harada olduğunu isə bilmirsən.', opts: [['Dayan, yolu yadında saxla', { x: 1 }, { e: -7, up: 4 }, 'Bir saata çıxırsan. O dönərxananın tinini daha unutmazsan.'], ['Taksi tut', { m: -1 }, { m: -8 }, 'Sürücü iki dəqiqə gedib dayanır. "Çatdıq. Bu binanın arxasında idin."']] } });

add({ id: 'sew', dev: 'tikiş', g: 'əl', big: 1, place: 'magaza', npc: ['qumru', 'Qumru xala', 'Qumru xala, atelyesi olan'],
  habit: 'Qabaqdakı oturacağın üzü sökülüb. Barmağın tikişin haradan qaçdığını özü tapır.',
  slip: 'Gödəkçənin düyməsi qopub. Neçə aydır cibindədir.',
  ana: '"Məktəbin pərdəsini sən düzəltmişdin. Hələ də asılıdır."',
  feel: [['Düymə möhkəmdir. Köynəyin iki üzünü bir-birinə tikmisən.', 'İynə barmağına girir, sap iynəyə girmir.'], ['Tikiş görünür, amma saxlayır.', 'Bir tərəf o birindən uzundur. Yeriyəndə bilinmir.'], ['Sap özü gedir. Yamağın yerini sonra özün də tapmırsan.', 'Parçanı əlinə alan kimi haradan kəsiləcəyini bilirsən.'], ['Güzgünün qabağında qadın dönür, bir də dönür. Çıxarmaq istəmir.', 'Yaşlı bir dərzi eynəyini taxıb tikişə baxır, sonra eynəyini çıxarır.']],
  sign: { t: 'Çantanın qayışı qopub. Avtobus gözləyə-gözləyə tikirsən, heç baxmadan.', go: 'Tikişə bax', end: 'Yeri görünmür. Yanındakı qız öz çantasını uzadır: "Bunu da."', at: 'metro_8km' },
  spot: { t: 'Gəlin paltarının ətəyi qapıya ilişib cırılıb. Qız ağlamır, bu, lap pisdir. "Toy sabah Şəkidədir. Avtobusa iyirmi dəqiqə var."', go: 'İynəni götür', min: 20, hard: 12, pay: [0, 2, 5, 8], end: ['Cırıq bağlanır, yanında təzəsi açılır.', 'Uzaqdan bilinmir. Qız söz verir ki, uzaqda duracaq.', 'Cırığın yeri itib. Yanındakı qadın ətəyi işığa tutur: "Mən Qumruyam. Atelyem var. Sabah boşsan?"', 'Qız ağlayır, indi yaxşı mənada. Qumru adlı qadın iynəni əlindən alıb baxır, adi iynədir.'] },
  home: { t: 'Solmaz xalanın dizində nəvəsinin forması var, gözü sapı görmür. "Səhər geyinməlidir."', go: 'Sapı iynəyə keçir' },
  street: { t: 'Kişinin şalvarı dizdən cırılıb. "On dəqiqəyə müsahibəm var. Vallah, on dəqiqəyə."', go: 'İynə-sap tap', win: 'Dörd dəqiqə. Kişi dizinə baxır, cırığı tapa bilmir. Müsahibəyə qaçır.', hard: 13, pay: [0, 5, 18, 32], at: 'merkez' },
  things: ['üskük, içi parıldayır', 'parça nümunələri yığılmış zərf'],
  acts: {
    atelier: { n: 'Qumru xalanın atelyesində kömək et', at: 'Atelye', hard: 14, e: 8, slots: [0, 1], pay: [5, 9, 15, 22], npc: 'qumru' },
    hem: { n: 'Bazarda şalvar qısalt', at: 'Səkkizinci kilometr bazarı', hard: 18, e: 7, slots: [0, 1], pay: [0, 7, 16, 27] },
    dress: { n: 'Evdə sifarişlə paltar tik', at: 'Ev', hard: 32, e: 9, pay: [0, 11, 28, 46], if: L => L.seen.sew && L.home !== 'station' && L.home !== 'hostel' },
  },
  jobs: [j1('Atelyedə köməkçi', {}), j2('Dərzi', { days: 6 })],
  course: ['Tikiş kursu', 280], biz: { n: 'atelyen', cap: 10200, pay: 3820 },
  open: { t: 'Rəqs kollektivinə qırx ətək lazımdır, cüməyə. Maşının biri boşdur, gəl.', hard: 23, pay: [8, 30, 58, 85] },
  more: 'Köməkçim köçdü. Onun maşınını sənə verirəm, maaşını da.',
  bad: { who: 'Müsahibə', at: 'merkez', t: 'Müsahibə otağında oturursan və bir cırıltı eşidirsən. Səs şalvarındandır.', opts: [['Gödəkçəni belinə bağla, dayan', { x: 1 }, { up: 4 }, 'Axşam özün tikirsən. Əyridir, amma öz əyrindir.'], ['Arxanı divara verib çıx', {}, { e: -4 }, 'Dəhliz heç vaxt bu qədər uzun olmamışdı.']] } });

add({ id: 'hair', dev: 'saç kəsmək', g: 'əl', big: 1, place: 'nizami', npc: ['valeh', 'Valeh', 'Valeh, Nizamidə bərbər'],
  habit: 'Qabaqdakı kişinin peysəri əyri qırxılıb. Üç saatdır gözünü ondan çəkə bilmirsən.',
  slip: 'Yola çıxmamışdan saçını özün kəsmisən. Papaq taxmısan.',
  ana: '"Dayın saçını heç kimə vermir. Çiyninə çatıb, səni gözləyir."',
  feel: [['Bir tərəfi düzəldirsən, o biri tərəf uzun qalır. Sonra əksinə. Sonra saç qalmır.', 'Adam güzgüyə baxır. Sonra papağını axtarır.'], ['Qısadır, təmizdir. "Uzanar" deyir.', 'Qabağı yaxşıdır. Arxasını isə o görmür.'], ['Qayçı qulağın dibində özü işləyir. Adam mürgüləyir.', 'Başın formasını əvvəl ovcun bilir, sonra gözün.'], ['Adam güzgüdə özünə salam verir.', 'Növbə sənin kreslona yığılır, o biri kreslo boşdur.']],
  sign: { t: 'Səhər güzgünün qabağında saçının ucunu özün düzəldirsən, iki dəqiqəyə.', go: 'Çölə çıx', end: 'Pilləkəndə qonşu dayanır: "Hansı bərbərə gedirsən?" Ünvanını istəyir.', at: 'pillekan' },
  spot: { t: 'Güzgünün qabağında oğlan maşınka ilə əlləşir, yarısı qırxılıb. "Səhər əsgərliyə gedirəm. Arxasını görmürəm!"', go: 'Maşınkanı al', min: 15, hard: 12, pay: [0, 1, 4, 6], end: ['İndi hamısı qısadır. "Onsuz da əsgərlikdir" deyir.', 'Uzaqdan düzdür. Yaxından da, demək olar.', 'Boynunu silkələyir, gülür. Qapıda gözləyən kişi: "Mən Valeh. Nizamidə iki kreslom var, biri boşdur."', 'Güzgünün qabağında növbə yaranır. Valeh adlı kişi salonunun ünvanını qayçının yanına qoyur.'] },
  home: { t: 'Solmaz xala güzgünün qabağında qayçı ilə durub. "Sabah təqaüd vəsiqəsinə şəkil çəkirlər. Ucundan azca."', go: 'Qayçını al' },
  street: { t: 'Ad günü masasında uşağın saçına saqqız yapışıb. Anası qayçını tutub, əli getmir.', go: 'Qayçını götür', win: 'İki balaca hərəkət. Saqqız əlindədir, saçda yeri bilinmir. Uşaq şamları üfürür.', hard: 13, pay: [0, 5, 18, 30], at: 'meydan' },
  things: ['keçə qında köhnə qayçı', 'dişləri seyrək daraq'],
  acts: {
    chair: { n: 'Valehin ikinci kreslosunda dur', at: 'Bərbərxana', hard: 15, e: 8, slots: [0, 1], pay: [4, 8, 15, 23], npc: 'valeh' },
    hostelcut: { near: 1, n: 'Hosteldə növbə ilə hamının saçını kəs', at: 'Hostel', hard: 12, e: 5, slots: [2], pay: [0, 4, 9, 15], npc: 'leyla', if: L => L.home === 'hostel' },
    nursing: { n: 'Qocalar evində saç düzəlt', at: 'Qocalar evi', hard: 16, e: 6, slots: [0, 1], pay: [2, 6, 12, 18] },
    homecut: { n: 'Sifarişlə evlərə saç kəsməyə get', at: 'Şəhər', hard: 30, e: 8, pay: [0, 12, 28, 45], if: L => L.seen.hair },
  },
  jobs: [j1('Bərbərxanada şagird', { slots: [0, 1, 1] }), j2('Saç ustası', { days: 6 })],
  course: ['Bərbərlik kursu', 300], biz: { n: 'bərbərxanan', cap: 9900, pay: 3850 },
  open: { t: 'Toy günüdür, altı nəfər bir kreslo gözləyir. Qayçını götür, gəl.', hard: 23, pay: [8, 30, 58, 85] },
  more: 'İkinci kreslo sənin olsun. Faiz yox, düz-əməlli maaş.',
  bad: { who: 'Güzgü', t: 'Sabah vacib görüşdür, bərbər isə bağlıdır. Evdə güzgü var, qayçı var.', opts: [['Özün kəs', { x: 1 }, { e: -3, up: 4 }, 'Papaq bir ay çıxmır. Amma növbəti dəfə arxası düz alınır.'], ['Belə get', {}, {}, 'Görüşdə hamı qaşına baxır, çünki saçın ora çatıb.']] } });

add({ id: 'kids', dev: 'uşaqlarla dil tapmaq', g: 'söz', big: 1, place: 'universitet', npc: ['aygun', 'Aygün', 'Aygün, bağçası olan'],
  habit: 'Arxadakı uşaq üç saat ağlayıb. Dönüb qaşını qaldıran kimi susur.',
  slip: 'Qabaqdakı körpə sənə baxan kimi ağlayır. Sən heç nə etməmisən.',
  ana: '"Məhəllənin uşaqları qapını döyür, səni soruşur. Deyirəm, Bakıdadır. İnanmırlar."',
  feel: [['Uşaq sənə baxır, dodağı büzülür, sonra hamısı birdən ağlayır.', '"Sakit olun" deyirsən. Bunu "başlayın" kimi eşidirlər.'], ['Beş dəqiqə qulaq asırlar. Altıncı dəqiqədə stolun altındadırlar.', 'Biri qucağında yatır, o biri ayaqqabını yeyir.'], ['Çöməlib pıçıldayırsan. İyirmi uşaq eşitmək üçün susur.', 'Dava iki sualla bitir, indi ikisi də səninlə oynamaq istəyir.'], ['Valideynlər qapıda gözləyir, uşaqlar getmək istəmir.', 'Çoxdan danışmayan uşaq qulağına bir söz deyir.']],
  sign: { t: 'Növbədə bir uşaq qışqırır, anası qızarıb. Sən uşağa yox, onun ayaqqabısına salam verirsən.', go: 'Cavab gözlə', end: 'Uşaq susur, ayaqqabısı cavab verir. Bütün növbə gülür, anası nəfəsini buraxır.', at: 'magaza' },
  spot: { t: 'İki yaşlı uşaq çamadanın üstündə oturub, düşmür. Anası yalvarır, avtobus siqnal verir. "Buna kim bir söz deyə bilər?"', go: 'Uşağın qabağında çömbəl', min: 10, hard: 11, pay: [0, 1, 3, 5], end: ['İndi ikisi ağlayır, uşaq da, ana da.', 'Bir konfetə razılaşır. Konfeti anası tapır.', 'Uşaq əlini sənə verir, avtobusa özü minir. Kənardakı qadın: "Mən Aygünəm. Bağçam var, qırx uşaq, iki tərbiyəçi. Başa düşürsən?"', 'Uşaq pəncərədən əl edə-edə gedir. Aygün adlı qadın bağçanın ünvanını iki dəfə deyir, sonra yazır.'] },
  home: { t: 'Qonşunun balaca qızı mətbəxdə oturub, anası növbədədir. "Yatmır. Mənim nağıllarım qurtarıb."', go: 'Qızın yanında otur' },
  street: { t: 'Qalanın qabağında ekskursiya dağılıb: otuz şagird, bir müəllimə, səsi batıb.', go: 'Otuzunu bir yerə yığ', win: 'Pıçıldayırsan: "Qalada əjdaha yatır, oyatmayın." Otuz uşaq barmaqlarının ucunda sıraya düzülür.', hard: 13, pay: [0, 5, 18, 32], at: 'icerisheher' },
  things: ['yarımçıq rəngli təbaşir qutusu', 'uşaq xətti ilə yazılmış "qayıt gəl" kağızı'],
  acts: {
    garden: { n: 'Aygünün bağçasında kömək et', at: 'Uşaq bağçası', hard: 14, e: 9, slots: [0, 1], pay: [5, 9, 14, 20], npc: 'aygun' },
    nanny: { n: 'Qonşunun uşaqlarına bax', at: 'Məhəllə', hard: 12, e: 6, slots: [2], pay: [0, 6, 12, 18], if: L => L.home !== 'station' && L.home !== 'hostel' },
    toys: { n: 'Oyuncaq dükanında uşaqları əyləndir', at: 'Park Bulvar', hard: 17, e: 6, slots: [1, 2], pay: [2, 6, 13, 20] },
    party: { n: 'Ad günlərində oyun qur', at: 'Şəhər', hard: 28, e: 9, slots: [1, 2], pay: [0, 12, 27, 44], if: L => L.seen.kids },
  },
  jobs: [j1('Uşaq bağçasında köməkçi', { days: 5 }), j2('Uşaq mərkəzində müəllim', {})],
  course: ['Uşaq tərbiyəsi kursu', 310], biz: { n: 'uşaq mərkəzin', cap: 10800, pay: 3830 },
  open: { t: 'Sabah altmış uşağı parka aparırıq, bir nəfər çatmır. Gəl, nahar bizdən.', hard: 22, pay: [8, 28, 50, 75] },
  more: 'Uşaqlar hər səhər səni soruşur. Mən də soruşuram: daimi gələrsən?',
  bad: { who: 'Qonşu', at: 'pillekan', t: 'Qonşu uşağını "beş dəqiqəlik" sənə verir. İkinci dəqiqədə uşaq dolabın üstündədir, üçüncüdə qışqırır.', opts: [['Yerdə otur, sən də qışqır', { x: 1, k: 1 }, { e: -5, up: 4 }, 'Uşaq təəccübdən susur. Bunu yadda saxlayırsan.'], ['Qapıda anasını gözlə', {}, { e: -4 }, 'Beş dəqiqə qırx dəqiqə çəkir.']] } });

add({ id: 'num', dev: 'hesab', g: 'baş', big: 1, place: 'merkez', npc: ['sevda', 'Sevda xanım', 'Sevda xanım, mühasib'],
  habit: 'Yol boyu dirəkləri saymısan. Dörd yüz on iki. Saymaq istəməmişdin.',
  slip: 'Kartda qalan pulu üç dəfə hesablayırsan. Üç ayrı rəqəm alınır.',
  ana: '"Mağazada qəbzi əlinə alıb qırx qəpiyi tapmışdın. Satıcı bunu hələ də danışır."',
  feel: [['Üç dəfə toplayırsan, üç cavab alırsan.', 'Vergülü səhv yerə qoyursan. O vergül qırx manat edir.'], ['Cavab düzdür. Kağızın iki üzü də doludur.', 'Barmaqla sayırsan, stolun altında.'], ['Sütuna baxırsan, səhv rəqəm özü gözünə dəyir.', 'Cəmi kassa aparatından bir saniyə əvvəl deyirsən.'], ['Kalkulyator təsdiq edir. İnanmırlar, kalkulyatora yox, ikinizə.', 'Üç ilin hesabında itən on iki manatı tapırsan.']],
  sign: { t: 'Kassir "on yeddi manat qırx qəpik" deyənə qədər sən pulu artıq uzatmısan. Düz o qədər.', go: 'Qəbzə bax', end: 'Kassir qəbzə baxır, sonra sənə: "Siz bunu nə vaxt saydınız?"', at: 'magaza' },
  spot: { t: 'Kassir qadın növbənin pulunu üçüncü dəfə sayır. "On yeddi manat əskikdir. Cibimdən gedəcək." Kağızlar şüşənin dalında səpilib.', go: 'Kağızlara bax', min: 15, hard: 12, pay: [0, 0, 4, 7], end: ['İndi otuz dörd manat əskikdir.', 'Beşini tapırsınız. On ikisi qalır.', 'İki bilet eyni nömrə ilə gedib. Qadın əlini ürəyinə qoyur. Növbədəki xanım: "Mən Sevda, mühasibəm. Sabah nə edirsən?"', 'Bir baxışla. Kassir inanmır, sayır, inanır. Sevda adlı xanım ofisinin ünvanını yazıb iki əllə verir.'] },
  home: { t: 'Stolda qaz, su, işıq qəbzləri var. "Hər ay çoxalır. Bir yerdə səhv var, tapa bilmirəm."', go: 'Qəbzləri qarşına yığ' },
  street: { t: 'Dükanın qabağında iki ortaq dəftərin üstündə mübahisə edir. İkisi də haqlıdır, cəm isə düz gəlmir.', go: 'Dəftəri istə', win: 'Dəftərin ortasında bir sıfır artıqdır. Onu göstərirsən. Ortaqlar yenidən dost olur.', hard: 13, pay: [0, 5, 20, 38], at: 'magaza' },
  things: ['sütun-sütun rəqəm yazılmış qəbz dəstəsi', 'düymələri silinmiş kalkulyator'],
  acts: {
    ledger: { n: 'Sevda xanımın qəbzlərini düz', at: 'Mühasib ofisi', hard: 14, e: 6, slots: [0, 1], pay: [3, 7, 14, 22], npc: 'sevda' },
    count: { n: 'Anbarda mal say', at: 'Anbar', hard: 16, e: 8, slots: [0, 1], pay: [5, 8, 14, 21] },
    maths: { n: 'Məktəbliyə riyaziyyat başa sal', at: 'Məhəllə', hard: 20, e: 5, slots: [2], pay: [0, 6, 14, 23] },
    shops: { n: 'Kiçik dükanların hesabını apar', at: 'Ev', hard: 32, e: 8, pay: [0, 11, 28, 45], if: L => L.seen.num },
  },
  jobs: [j1('Anbarda uçotçu', { days: 6 }), j2('Mühasib', {})],
  course: ['Mühasibatlıq kursu', 380], biz: { n: 'mühasib ofisin', cap: 9500, pay: 3790 },
  open: { t: 'İl bağlanır, beş dükanın hesabı yarımçıqdır. Gecəyə qalmalıyıq, çay məndən.', hard: 24, pay: [5, 28, 58, 85] },
  more: 'Anbar müdiri hesabı düz çıxan adam axtarır. Belə adam az olur, sənin adını dedim.',
  bad: { who: 'Qalıq', t: 'Evdə qalığı sayırsan. Altı manat əskikdir. Dünən də əskik idi, deyəsən.', opts: [['Otur, hamısını yaz', { x: 1 }, { m: -6, up: 4 }, 'Dəftərin birinci səhifəsi dolur. Sabahdan qəbz cibinə yox, dəftərə gedir.'], ['Olar belə şey', {}, { m: -14 }, 'Olur. Ayda iki dəfə olur.']] } });

add({ id: 'plant', dev: 'bitki yetişdirmək', g: 'duyğu', place: 'bulvar', npc: ['mirze', 'Mirzə əmi', 'Mirzə əmi, bulvarın bağbanı'],
  habit: 'Qaranlıqda tarla görünmür, amma sən bilirsən: burada yonca biçilib.',
  slip: 'Anan yola bir dibçək qoymaq istədi, sonra sənə baxıb fikrini dəyişdi.',
  ana: '"Eyvandakı ətirşah sənsiz küsüb. Telefonu yanına tutum, bir söz de."',
  feel: [['Kaktusu çox sulamısan. Kaktusu.', 'Şitili tərsinə əkirsən. Kökü günəşə baxır.'], ['Yaşıldır. Nə olduğu yazda bilinəcək.', 'Üçü tutur, üçü tutmur.'], ['Yarpağa baxırsan: su yox, torpaq lazımdır. Üç gündən sonra dikəlir.', 'Əlini torpağa salırsan və bilirsən, hələ tezdir.'], ['Qurumuş ağacdan bir budaq kəsirsən, içi yaşıldır. Hamı susur.', 'Əkdiyin iki kol bir aya bütün divarı tutur.']],
  sign: { t: 'Girişdəki dibçək həmişə kölgədədir. Keçəndə onu bir addım sola çəkirsən.', go: 'Səhər bir də bax', end: 'Yarpaqları qalxıb. Qonşu qadın deyir, çoxdan belə görməmişdi.', at: 'ev_qapi' },
  spot: { t: 'Avtobusdan otuz nar şitili düşürürlər, yarısı başını əyib. Papaqlı kişi dövrəsində gəzir: "Yolda getdilər. Hamısı getdi."', go: 'Torpağa əlini vur', min: 15, hard: 12, pay: [0, 1, 3, 6], end: ['Birini çıxarıb baxırsan. İndi o, həqiqətən gedir.', 'Küləkdən bir tərəfə çəkirsiniz. "Səhərə baxarıq."', 'Kökünü islatdırırsan, altısı başını qaldırır. "Mirzə əmiyəm, bulvarın bağbanı" deyir. "Səhər altıda durursan?"', 'İyirmi yeddisi dikəlir. Mirzə əmi papağını çıxarıb şitillərə yox, sənə baxır.'] },
  home: { t: 'Pəncərədə bir dibçək var, bircə yarpağı qalıb. "Ərim əkmişdi. Suyunu verirəm, yenə küsür."', go: 'Dibçəyi özünə tərəf çək' },
  street: { t: 'Gül dükanının qabağında yüz qızılgül başını əyib, satıcı özünü itirib: "Bir saata toya aparacaqlar!"', go: 'Vedrəni götür', win: 'Saplaqlarını suyun içində kəsib yerinə qoyursan. Yarım saatdan sonra yüz gül başını qaldırır.', hard: 12, pay: [0, 5, 18, 32], at: 'nizami' },
  things: ['qovluqda qurudulmuş yarpaqlar', 'içində toxum cingildəyən dərman qutusu'],
  acts: {
    dig: { n: 'Mirzə əmi ilə ağac ək', at: 'Bulvar', hard: 13, e: 9, slots: [0], pay: [5, 9, 14, 20], npc: 'mirze' },
    herbs: { n: 'Pəncərədə reyhan yetişdir, sat', at: 'Ev', hard: 18, e: 4, pay: [0, 4, 11, 18], if: L => L.home !== 'station' && L.home !== 'hostel' },
    seedl: { n: 'Bazarda şitil satanın yanında dur', at: 'Səkkizinci kilometr bazarı', hard: 15, e: 7, slots: [0, 1], pay: [4, 7, 13, 20] },
    yards: { n: 'Həyət bağçalarına bax', at: 'Məhəllə', hard: 30, e: 9, slots: [0, 1], pay: [0, 12, 27, 44], if: L => L.seen.plant },
  },
  jobs: [j1('Gül dükanında köməkçi', {}), j2('Park və bağ ustası', { e: 10 })],
  course: ['Bağbanlıq dərsləri', 160], biz: { n: 'şitilliyin', cap: 9000, pay: 3680 },
  open: { t: 'Dənizkənarı restoran damda bağ istəyir. Kürəyim tutulub, əllərin lazımdır.', hard: 22, pay: [8, 28, 55, 80] },
  more: 'Gül dükanı adam axtarır. Sahibi bacımdır, gülü yox, adamı seçir.',
  bad: { who: 'Solmaz xala', at: 'ev_metbex', room: 1, t: 'Solmaz xala üç günlüyə getmişdi, gülləri sənə tapşırmışdı. Qayıdıb. Güllər isə, demək olar, gedib.', opts: [['Düzünü de, birlikdə xilas edin', { k: 1, x: 1 }, { r: ['solmaz', 0.4], up: 5 }, '"Sulamamısan" deyir. "Çox sulamışam" deyirsən. Uzun-uzadı gülürsünüz.'], ['Təzəsini al, heç nə demə', { m: -1 }, { m: -12, r: ['solmaz', -0.3] }, '"Bu, mənim gülüm deyil" deyir, pərdəni çəkə-çəkə.']] } });

add({ id: 'animal', dev: 'heyvanlarla dil tapmaq', g: 'duyğu', place: 'dagustu', npc: ['lamiye', 'Lamiyə', 'Lamiyə, baytar'],
  habit: 'Dayanacaqda it yalnız sənin ayağının yanında oturdu. Həmişə belə olur.',
  slip: 'Vağzalın pişiyi səni görüb damın üstünə qalxır.',
  ana: '"Küçənin itləri səhərlər qapıda növbə çəkir. Onlara nə deyim?"',
  feel: [['Pişik səndən gizlənməyə stolun altında təzə yer tapır.', 'İt səndən qorxur. Sonra sən itdən.'], ['Əlini iyləyir, gedir. Bu da cavabdır.', 'Yemi götürür, sənə arxasını çevirir.'], ['Yerə oturub gözləyirsən. Bir azdan başı dizindədir.', 'Hürən it səsini kəsib yanında oturur. Yiyəsi ipi əlindən salır.'], ['Heç kimi yaxına buraxmayan at başını çiyninə qoyur.', 'Küçənin itləri arxanca gəlir, sakitcə, iki-iki.']],
  sign: { t: 'Qəssabın qabağındakı it hamıya hürür. Sənə yox.', go: 'Dayan', end: 'Gəlib ayağının üstündə yatır. Qəssab bıçağı yerə qoyur: "Mənə belə etmir."', at: 'bazar' },
  spot: { t: 'Avtobusun altında it yatıb, çıxmır. Sürücü ağac axtarır, bir qadın qışqırır: "Vurma!" Hamı bir addım aralıdadır.', go: 'Yerə uzan, çağır', min: 15, hard: 11, pay: [0, 0, 3, 5], end: ['İt çıxır. O biri tərəfdən, sənin çörəyinlə.', 'Çıxır, amma hamıya hürür, sənə də.', 'Sürünə-sürünə yanına gəlir. Qadın nəfəsini buraxır: "Mən Lamiyəyəm, baytar. Yarım saatdır onu çağırıram."', 'İt çıxır, arxasınca üç balası. Lamiyə adlı qadın onları qutuya yığır, qutunu sənə verir: "Klinikaya gəl, səni soruşacaqlar."'] },
  home: { t: 'Mətbəxin küncündə qəfəs var, üstü örtülü. "Tutuquşum bir ildir susub. Ərimdən sonra."', go: 'Qəfəsin yanında otur' },
  street: { t: 'Ağacda pişik qalıb, üç metr hündürdə. Altında beş adam var, hərə bir söz deyir.', go: 'Yavaşca yaxınlaş', win: 'Adını bilmirsən, amma elə çağırırsan ki, pişik özü düşür, düz çiyninə.', hard: 13, pay: [0, 0, 12, 25], at: 'bulvar' },
  things: ['boş it xaltası', 'baytar resepti, arxasında pişik şəkli'],
  acts: {
    clinic: { n: 'Lamiyənin klinikasında heyvan saxla', at: 'Baytar klinikası', hard: 14, e: 8, slots: [0, 1], pay: [4, 8, 14, 21], npc: 'lamiye' },
    dogs: { n: 'Qonşuların itlərini gəzdir', at: 'Məhəllə', hard: 12, e: 6, slots: [0, 2], pay: [0, 6, 12, 19] },
    zoo: { n: 'Sığınacaqda yem payla', at: 'İt sığınacağı', hard: 15, e: 8, slots: [0, 1], pay: [3, 6, 11, 17] },
    horses: { n: 'Atları yemlə, minənləri gəzdir', at: 'At meydanı', hard: 28, e: 9, slots: [0, 1], pay: [0, 12, 27, 43], if: L => L.seen.animal },
  },
  jobs: [j1('Baytar klinikasında köməkçi', {}), j2('Heyvan təlimçisi', {})],
  course: ['Baytar köməkçisi kursu', 340], biz: { n: 'baytar klinikan', cap: 11200, pay: 3860 },
  open: { t: 'Sığınacaqda otuz it var, biri heç kimi yaxın buraxmır. Sənə buraxar, deyəsən.', hard: 22, pay: [5, 25, 50, 75] },
  more: 'Klinikaya daimi adam lazımdır. Heyvanlar səni seçib, mən yox.',
  bad: { who: 'Həyət', at: 'ev_qapi', t: 'Həyətin iti səni keçirmir. Üçüncü gündür o biri küçədən dolanırsan.', opts: [['Bir tikə çörək at, gözlə', { x: 1 }, { m: -1, up: 4 }, 'Dördüncü gün quyruğunu bir dəfə tərpədir. Bircə dəfə.'], ['O biri küçə ilə get', {}, { e: -6 }, 'Hər səhər on bir dəqiqə artıq. İt isə hər səhər gözləyir.']] } });

add({ id: 'nose', dev: 'iybilmə', g: 'duyğu', place: 'asxana', npc: ['cavahir', 'Cəvahir xanım', 'Cəvahir xanım, ədviyyat satan'],
  habit: 'Şəhər görünmür, sən isə bilirsən, çatırıq. Havada dəniz var, bir az da neft.',
  slip: 'Yol boyu hamı pəncərəyə tərəf çəkilirdi. Sən demə, sənin yumurtalı çörəyinin iyi imiş.',
  ana: '"Südü həmişə sənə iylədirdim. Dünən xarab süd içdim, sənə görə."',
  feel: [['Zəncəfillə sabunu ayıra bilmirsən.', 'Üç stəkanın üçü də sənə çaydır. Biri qəhvədir.'], ['Yaxşı ilə pisi ayırırsan. Yaxşı ilə yaxşını yox.', 'Nəsə var, amma adını tapa bilmirsən.'], ['Qapağı açırsan: darçın, bir az hil, bir az da yalan. Çünki bu, zəfəran deyil.', 'Stəkanı dodağına çatdırmamış deyirsən: su iki dəfə qaynayıb.'], ['Gözüyumulu on iki qutunun adını deyirsən. On üçüncü boşdur, onu da bilirsən.', 'Satıcı qutunun yazısını dəyişir. Sən düz deyirsən.']],
  sign: { t: 'Pilləkəndə bir anlıq dayanırsan. Üçüncü mərtəbədə süd daşır.', go: 'Zəngi bas', end: 'Qadın qapını açır, sonra mətbəxə qaçır. "Haradan bildin?" Pilləkəndən bilmişdin.', at: 'pillekan' },
  spot: { t: 'Çayxanada hamı eyni sözü deyir: "Bu çay çaya oxşamır." Çayçı qutunu iyləyir, heç nə başa düşmür. "Kim deyər, buna nə qatıblar?"', go: 'Qutunu al, iylə', min: 10, hard: 12, pay: [0, 0, 3, 5], end: ['"Yaxşı çaydır" deyirsən. Arxanda biri öskürür.', '"Nəsə var" deyirsən. Bunu hamı bilirdi.', '"Portağal qabığı, özü də köhnə." Çayçı qutunun dibindən tapır. Kənarda oturan qadın: "Mən Cəvahirəm, ədviyyat dükanım var. Bir gün gəl, qoxula."', 'Nə qatıblar, onu da deyirsən, harada saxlayıblar, onu da. Cəvahir xanım çantasından kiçik torba çıxarır: "Bəs bu nədir?" Onu da bilirsən.'] },
  home: { t: 'Solmaz xala plitənin yanında durub. "Mənə elə gəlir, yoxsa qaz iyi var?" Pəncərə bağlıdır.', go: 'Nəfəsini çək, de', end: ['"Yoxdur" deyirsən. Solmaz xala yenə pəncərəni açır. Yaxşı ki açır.', '"Var, deyəsən." Pəncərəni açır, plitəni bağlayır.', '"Arxadakı borudan." Solmaz xala şlanqı bağlayır, əlləri əsir. Sonra ikinci yastığı gətirir.', 'Qapıdan içəri girən kimi demişdin. Solmaz xala bacısına zəng edir, gecənin bu vaxtı: "Bizi xilas etdi."'] },
  street: { t: 'İki qadın bir banka balın üstündə mübahisə edir. "Şəkərdir!" "Dağ balıdır!"', go: 'Bankanı istə', win: 'Bir qaşıq, bir nəfəs. "Dağ balıdır, amma keçən ilindir." Satıcı qızarıb başını tərpədir.', hard: 12, pay: [0, 0, 12, 25], at: 'bazar' },
  things: ['içindən mixək iyi gələn boş qutu', 'yazısız ətir şüşəsi'],
  acts: {
    spice: { n: 'Cəvahir xanımın ədviyyatını ayır', at: 'Ədviyyat dükanı', hard: 14, e: 5, slots: [0, 1], pay: [3, 7, 14, 21], npc: 'cavahir' },
    teas: { n: 'Çay anbarında dəm yoxla', at: 'Çay anbarı', hard: 18, e: 5, slots: [0], pay: [0, 6, 15, 25] },
    fish: { n: 'Balıqçının səhər malını seç', at: 'Balıq bazarı', hard: 16, e: 7, slots: [0], pay: [3, 7, 13, 21] },
    buyer: { n: 'Restoran üçün bazarlıq et', at: 'Səkkizinci kilometr bazarı', hard: 28, e: 8, slots: [0], pay: [0, 12, 27, 44], if: L => L.seen.nose },
  },
  jobs: [j1('Ətir mağazasında satıcı', {}), j2('Çay fabrikində dadbilən', {})],
  biz: { n: 'ədviyyat dükanın', cap: 9300, pay: 3700 },
  open: { t: 'Böyük müştəri gəlir, on iki çay düzməliyəm, burnum isə tutulub. Sənin burnun lazımdır.', hard: 23, pay: [5, 28, 58, 88] },
  more: 'Ətir mağazası adam axtarır. Dedim, biri var, ətri şüşədən yox, havadan tanıyır.',
  bad: { who: 'Gecə üç', t: 'Axşamkı kotlet sənə normal gəlmişdi. Gecə saat üçdür və heç nə normal deyil.', opts: [['Limonlu çay, sübhə qədər', {}, { e: -14, up: 4 }, 'Səhər soyuducudakı hər şeyi bir-bir iyləyirsən.'], ['Aptekə get', { m: -1 }, { m: -9, e: -6, up: 1 }, 'Aptekçi soruşur: "İyləmədin?" İyləmişdin.']] } });

add({ id: 'trick', dev: 'fokus və çevik əllər', g: 'səhnə', place: 'meydan', npc: ['sabir', 'Sabir', 'Sabir, sirkdən'],
  habit: 'Barmaqlarının arasında bir qəpik gəzir. Arxadakı uşaq baxır, qəpik yoxa çıxır.',
  slip: 'Bileti yerə salırsan, sonra telefonu, sonra yenə bileti. Adi gündür.',
  ana: '"Qulağımdan çıxardığın qəpiyi saxlamışam. Hələ də bilmirəm necə."',
  feel: [['Qəpik qolundan düşüb uşağın ayağına yuvarlanır.', '"Kartını yadında saxla" deyirsən. Kart yerdədir, üzü yuxarı.'], ['Qəpik itir. Harada olduğunu iki nəfər görür, nəzakətdən susur.', 'Əllərin çatdırır, üzün çatdırmır.'], ['Qəpik qulağının arxasından çıxır. Adam o biri qulağını da yoxlayır.', 'Üç stəkan, bir top, on iki adam. Topu heç kim tapmır.'], ['Saatını özünə qaytarırsan. İtdiyini bilmirdi.', 'Əl çalmırlar, çünki sənin əllərinə baxırlar.']],
  sign: { t: 'Kassada qəpik bir əlindən sürüşür, o biri əlində çıxır. Bunu istəməmişdin.', go: 'Bir də elə', end: 'Növbədəki uşaq ağzını açıb baxır: "Bir də!" Növbə də gözləyir.', at: 'magaza' },
  spot: { t: 'Avtobusu gecikən beş uşaq bir-birini yeyir. Skamyada təlxək oturub, çantası açıqdır: "Əllərim əsir bu gün. Topları sən götür, beş dəqiqə."', go: 'Topları götür', min: 15, hard: 12, pay: [0, 1, 4, 7], end: ['Topun biri avtobusun altına gedir, uşaqlar da dalınca.', 'Uşaqlar gülür. Topa yox, sənə, amma gülür.', 'Top yoxa çıxır, beş uşaq ciblərini axtarır. "Sabir" deyir təlxək, "sirkdən. Mənə belə əllər lazımdır."', 'Böyüklər də yığılır. Sabir papağını yerə qoyur, papaq dolur, yarısını sənə verir.'] },
  home: { t: 'Solmaz xalanın üzüyü lavabonun borusuna düşüb. Görünür, amma çatmaq olmur. "Barmağı çevik olan lazımdır."', go: 'Qolunu çırma, uzan' },
  street: { t: 'Meydanda fokusçunun tamaşası var, köməkçisi gəlməyib. "Kim qorxmur? Yaxın gəl."', go: 'Qabağa çıx', win: 'Yaylıq sənin əlində yox olur, onu fokusçu özü də axtarır. Adamlar bunu tamaşanın hissəsi sanır.', hard: 13, pay: [0, 5, 20, 38], at: 'meydan' },
  things: ['küncləri yeyilmiş kart dəstəsi, bir kartı artıqdır', 'dibi ikiqat kibrit qutusu'],
  acts: {
    fountain: { n: 'Fəvvarələrdə Sabirlə tamaşa ver', at: 'Fəvvarələr meydanı', hard: 15, e: 7, slots: [1, 2], pay: [0, 5, 14, 24], npc: 'sabir' },
    ward: { n: 'Uşaq xəstəxanasında topları oynat', at: 'Uşaq xəstəxanası', hard: 12, e: 5, slots: [0, 1], pay: [0, 3, 9, 15] },
    peel: { n: 'Aşxanada qab daşı, heç birini salma', at: 'Aşxana', hard: 14, e: 9, slots: [1, 2], pay: [4, 9, 14, 20] },
    tables: { n: 'Restoranda masadan-masaya gəz', at: 'Restoran', hard: 30, e: 8, slots: [2], pay: [0, 12, 29, 47], if: L => L.seen.trick },
  },
  jobs: [j1('Uşaq şənliklərində fokusçu', { slots: [0, 1, 1], days: 5 }), j2('Sirkdə artist', { slots: [0, 1, 1] })],
  course: ['Sirk studiyası', 240], biz: { n: 'şənlik agentliyin', cap: 9200, pay: 3720 },
  open: { t: 'Zavod müdirinin nəvəsinin ad günüdür, altmış qonaq. Toplar məndən, barmaqlar səndən.', hard: 23, pay: [5, 30, 60, 95] },
  more: 'Qocalıram, toplar ağır gəlir. Uşaq şənliklərini sənə verirəm, hər həftə.',
  bad: { who: 'Mətbəx', at: 'ev_metbex', home: 1, t: 'Stəkan əlindən düşür. Onu yığanda nəlbəki də.', opts: [['Yavaş-yavaş yığ', { x: 1 }, { m: -5, up: 4 }, 'Axşam bir qəpiyi barmaqlarının arasında gəzdirirsən. Qəpik sınmır.'], ['Stolun altına it', {}, { m: -3, r: ['solmaz', -0.3] }, 'Səhər kiminsə ayağı tapır.']] } });

add({ id: 'dance', dev: 'rəqs', g: 'səhnə', place: 'saray', npc: ['ziver', 'Zivər müəllimə', 'Zivər müəllimə, rəqs studiyası olan'],
  habit: 'Sürücünün radiosu zəifdir, amma ayağın döşəmədə onun sayını saxlayır.',
  slip: 'Avtobusun pilləsində öz ayağına ilişirsən. Pillə bir dənə idi.',
  ana: '"Xalanın toyunda səni meydandan çıxara bilmirdik. Kasetə baxıb gülürəm."',
  feel: [['Sən sağa gedirsən, hamı sola.', 'Ayağını basdığın adam "eybi yox" deyir. İkinci dəfə demir.'], ['Ritmi tutursan, itirirsən, gülürsən. Heç kim incimir.', 'Əllər yaxşıdır, ayaqlar öz işindədir.'], ['Çiynin musiqidən yarım saniyə əvvəl bilir. Dövrə sənin üçün açılır.', 'Yaşlı bir qadın ayağa qalxır: "Bax, biz belə oynayırdıq."'], ['Nağara susur, sən dayanmırsan, nağara geri qayıdır.', 'Zaldakılar yeməyi unudur, plov soyuyur.']],
  sign: { t: 'Bazarda haradansa nağara səsi gəlir. Torbalar əlindədir, çiyinlərin isə işləyir.', go: 'Dayanma', end: 'Göyərti satan qadın əl çalır, sonra yanındakı da. Bir dəstə keşniş pulsuz gəlir.', at: 'bazar' },
  spot: { t: 'Toy avtobusu xarab olub, qonaqlar perrondadır. Nağaraçı üşüməsinlər deyə çalır. Dövrənin ortası boşdur. "Cavan, keç ortaya!"', go: 'Dövrəyə gir', min: 15, hard: 12, pay: [0, 1, 4, 8], end: ['Dövrə bir az genişlənir. Hər ehtimala qarşı.', 'Əl çalırlar, üşümürlər. Bu da işdir.', 'Dövrə səninlə fırlanır, kimsə pul yapışdırır. Şallı qadın: "Zivər müəllimə. Studiyam var. Sabah nə vaxt boşsan?"', 'Avtobus düzəlir, heç kim minmir. Zivər müəllimə ünvanı deyir, sonra bir də deyir, musiqidən səsi eşidilmir.'] },
  home: { t: 'Radioda köhnə bir hava çalır. Solmaz xala dəsmalı yerə qoyur. "Otuz ildir bu havaya qalxmıram."', go: 'Əlini uzat' },
  street: { t: 'Bulvarda çəkiliş gedir. Oynayanlardan biri ayağını burxub, rejissor saatına baxır: "Boyu uyğun kim var?"', go: 'Qabağa çıx', win: 'Musiqi başlayır, rejissor daha saatına baxmır. "Dayandırma, çək, çək!"', hard: 13, pay: [0, 8, 25, 45], at: 'bulvar' },
  things: ['altı sürtülmüş yüngül ayaqqabı', 'festivaldan qalma döş nişanı'],
  acts: {
    studio: { n: 'Zivər müəllimənin qrupunda yer tut', at: 'Rəqs studiyası', hard: 14, e: 7, slots: [1, 2], pay: [0, 4, 11, 18], npc: 'ziver' },
    quay: { n: 'Bulvarda, dinamikin qabağında oyna', at: 'Bulvar', hard: 16, e: 6, slots: [1, 2], pay: [0, 3, 12, 22] },
    circle: { n: 'Toyda dövrəni sən aç', at: 'Şadlıq sarayı', hard: 20, e: 9, slots: [2], pay: [0, 8, 20, 34] },
  },
  jobs: [j1('Rəqs studiyasında köməkçi', { slots: [0, 1, 1], days: 5 }), j2('Rəqs ansamblı', { slots: [0, 1, 1] })],
  course: ['Rəqs dərsləri', 210], biz: { n: 'rəqs studiyan', cap: 9600, pay: 3700 },
  open: { t: 'Festivala üç gün qalıb, bir yer boşdur. Geyim hazırdır, ölçünü de.', hard: 24, pay: [5, 30, 58, 88] },
  more: 'Balaca qrupu sənə tapşırıram. Maaşı da var, əsəbi də.',
  bad: { who: 'Toy', at: 'saray', t: 'Qonşunun toyundasan. Səni dövrəyə çəkirlər, qaçmaq olmur. Gəlinin ətəyinin üstündə durmusan.', opts: [['Gül, davam et', { x: 1, k: 1 }, { e: -4, up: 4 }, 'Ən pis oynayan sənsən, gecənin axırında isə hamı adını bilir.'], ['Masana qayıt', {}, {}, 'Plov yaxşıdır. Plov səndən heç nə istəmir.']] } });

add({ id: 'write', dev: 'yazı', g: 'söz', big: 1, place: 'kitabxana', npc: ['nadir', 'Nadir', 'Nadir, qəzetdən'],
  habit: 'Biletin arxasına bir cümlə yazmısan: "Hamı bir yerdən gəlir, heç kim demir haradan." Niyə yazdığını bilmirsən.',
  slip: 'Anana SMS yazmısan. O soruşur: "Bunu pişik yazıb?"',
  ana: '"Məktubların siyirtmədədir. Bacıma da oxumuşam, o da ağladı."',
  feel: [['Bir cümlə yazırsan, sonra onu silirsən. Vərəq yaxşılaşır.', 'Oxuyan adam soruşur: "Davamı var?" Bu, axırı idi.'], ['Aydındır. Yadda qalmır, amma aydındır.', 'Üçüncü sətirdə bir söz var, yaxşı sözdür.'], ['Cümlə axıra özü gedir. Oxuyan nəfəsini saxlayır.', 'On dəqiqəlik söhbəti üç sətrə salırsan. Adam "məhz belə" deyir.'], ['Qadın vərəqi qatlayıb çantasına yox, qoynuna qoyur.', 'Ucadan oxuyurlar, otaq susur, kimsə burnunu çəkir.']],
  sign: { t: 'Blokda kağız asılıb: "Lift işləmir." Altına qələmlə bir cümlə yazırsan: "Qonşunla tanış olmaq üçün yaxşı gündür."', go: 'Axşam bir də bax', end: 'Altına kimsə ürək çəkib. Kimsə soruşub: "Bunu kim yazıb?"', at: 'pillekan' },
  spot: { t: 'Qoca qadın sənə kağız-qələm uzadır: "Oğluma iki söz. Əsgərdədir, avtobusla göndərəcəyəm. Əlim yazmır." Nə deyəcəyini bilmir, susur.', go: 'Qələmi al, yaz', min: 15, hard: 12, pay: [0, 1, 3, 5], end: ['Qadın dinləyir. "Yaxşıdır" deyir, altından bir ürək çəkir.', '"Sağ-salamatıq, narahat olma." Düzdür də.', 'Qadın bir cümləni iki dəfə oxutdurur. Yanda duran kişi: "Mən Nadirəm, qəzetdən. O cümləni mənə verərsən?"', 'Sürücü də dinləyir, avtobusu saxlayır. Nadir adlı kişi dəftərindən vərəq cırıb redaksiyanın ünvanını yazır.'] },
  home: { t: 'Solmaz xala başsağlığı yazmalıdır. Kağızda bircə söz var: "Əzizim". "Qalanı gəlmir."', go: 'Qalanını yaz' },
  street: { t: 'Şadlıq sarayının qabağında bəy kağızı əzişdirir: "Anama söz deməliyəm, beş dəqiqəyə. Burda heç nə yoxdur."', go: 'Kağızı istə', win: 'Üç cümlə yazırsan. Bəy oxuyur, səsi titrəyir. "Bunu mən demək istəyirdim" deyir.', hard: 13, pay: [0, 8, 22, 40], at: 'saray' },
  things: ['axıra qədər doldurulmuş dəftər, adı yoxdur', 'qəzetdən kəsilmiş üç sətirlik şeir'],
  acts: {
    news: { n: 'Nadirin redaksiyasında xəbər düzəlt', at: 'Redaksiya', hard: 15, e: 6, slots: [0, 1], pay: [2, 7, 14, 22], npc: 'nadir' },
    letters: { n: 'Poçtda məktub yazdıranlara kömək et', at: 'Poçt', hard: 12, e: 5, slots: [0, 1], pay: [0, 4, 11, 18] },
    diary: { n: 'Kitabxanada gördüklərini yaz', at: 'Kitabxana', hard: 13, e: 4, slots: [0, 1], learn: 0.12, npc: 'aqil' },
    toasts: { n: 'Sifarişlə təbrik və nitq yaz', at: 'Ev', hard: 30, e: 7, pay: [0, 11, 27, 44], if: L => L.seen.write },
  },
  jobs: [j1('Qəzetdə xəbər yazan', { days: 5 }), j2('Ssenarist', {})],
  course: ['Yazı dərnəyi', 130], biz: { n: 'nəşriyyatın', cap: 9800, pay: 3690 },
  open: { t: 'Sabahın nömrəsində bir səhifə boşdur. Vağzal haqqında yaz, bir gecəyə.', hard: 23, pay: [0, 28, 55, 85] },
  more: 'Redaksiyada bir stol boşaldı. Stulu əyridir, stol yaxşıdır.',
  bad: { who: 'SMS', t: 'İş elanına yazmısan: "İşləməyə hazırsan." Cavab gəlir: "Mən hazıram, bəs sən?"', opts: [['Təzədən, yavaş-yavaş yaz', { x: 1 }, { up: 4 }, 'Üç dəfə oxuyub göndərirsən. Bu dəfə zəng edirlər, sadəcə gülmək üçün, amma edirlər.'], ['Telefonu söndür', {}, {}, 'Bir saatdan sonra yandırırsan. Hələ də eləcə yazılıb.']] } });

add({ id: 'lock', dev: 'kilid açmaq', g: 'əl', place: 'servis', npc: ['eldar', 'Eldar', 'Eldar, açar köşkü olan'],
  habit: 'Oturacağın masası ilişib, üç saatdır heç kim aça bilmir. Barmağın toxunur, açılır.',
  slip: 'Evin açarı evdə qalıb. Qapını da çəkib bağlamısan. Bunu yolda xatırlayırsan.',
  ana: '"Zirzəminin qapısı yenə ilişib. Səndən sonra açan olmadı."',
  feel: [['Açar kilidin içində sınır. İndi iki problem var.', 'Qapı açılmır. Dəstəyi isə əlindədir.'], ['Yarım saat, bir az yağ, açılır. İndi də bağlanmır.', 'Açılır. Sən açdın, yoxsa özü, bilinmir.'], ['Qulağını söykəyirsən, içəridə nəsə yerinə düşür. Qapı açıqdır.', 'Barmağın kilidin içini görür. Başqa sözlə demək olmur.'], ['Qapı açılanda qonşu hələ şikayətini deyib qurtarmayıb.', 'Otuz ildir bağlı sandıq. Dörd dəqiqə. Sahibi qapağı qaldırmağa tələsmir.']],
  sign: { t: 'Mağazanın saxlama qutusu ilişib, bir kişi onu yumruqlayır. Sən açarı bir az geri çəkib çevirirsən.', go: 'Qapağı çək', end: 'Açılır. Kişi sağ ol deməyi də unudub, əlinə baxır.', at: 'mall' },
  spot: { t: 'Saxlama dolabının açarı sınıb. Qoca ər-arvadın nəvəyə aldığı hədiyyə içəridə qalıb, avtobusa beş dəqiqə var. Növbətçi çiynini çəkir.', go: 'Kilidə yaxından bax', min: 10, hard: 12, pay: [0, 1, 4, 6], end: ['İkinci açar da sınır. Növbətçi gülür, qocalar gülmür.', 'Qapı əyilir, qutu çıxır, qapı daha bağlanmır.', 'Bir tıqqıltı. Qoca kişi əlini əlinin üstünə qoyur. Növbətçi: "Qardaşım Eldarın açar köşkü var, ona səni deyəcəyəm."', 'Növbətçi çoxdan açılmayan yeddi dolab da göstərir. Hamısı açılır. "Qardaşım Eldara getməlisən" deyir, ünvanı yazır.'] },
  home: { t: 'Hamamın qapısı bağlanıb qalıb, içəridə heç kim yoxdur. "Üç gündür qonşuya gedirəm."', go: 'Qapının qabağında çömbəl' },
  street: { t: 'Qadın öz qapısının ağzında oturub. İçəridə qazan qaynayır, iyi pilləkənə çıxıb. Açar da içəridədir.', go: 'Qapıya bax', win: 'Kilid iki dəfə tıqqıldayır. Qazan hələ yanmayıb. Qadın səni əliboş buraxmır, bir boşqab da verir.', hard: 13, pay: [0, 5, 20, 35], at: 'icerisheher' },
  things: ['açarı olmayan ağır açar halqası', 'bir-birinə keçirilmiş üç balaca kilid'],
  acts: {
    kiosk: { n: 'Eldarın açar köşkündə otur', at: 'Metronun ağzı', hard: 14, e: 6, slots: [0, 1], pay: [4, 8, 14, 22], npc: 'eldar' },
    cases: { n: 'İlişmiş çamadanları aç', at: 'Avtovağzal', hard: 16, e: 6, slots: [0, 1], pay: [0, 5, 14, 24] },
    bikes: { n: 'Velosiped dayanacağında kilidlərə bax', at: 'Bulvar', hard: 15, e: 6, slots: [1], pay: [3, 6, 12, 19] },
    callout: { n: 'Qapıda qalanların yanına get', at: 'Şəhər', hard: 30, e: 8, pay: [0, 12, 29, 47], if: L => L.seen.lock },
  },
  jobs: [j1('Açar köşkündə növbəçi', { days: 6 }), j2('Seyf və kilid ustası', {})],
  course: ['Açar düzəltmə dərsləri', 230], biz: { n: 'kilid emalatxanan', cap: 9900, pay: 3760 },
  open: { t: 'Muzeydə bir sandıq var, açarı yüz ildir yoxdur. Sındırmaq olmaz. Mənimlə gəl.', hard: 24, pay: [5, 28, 58, 90] },
  more: 'Köşkü iki növbəyə bölək. Səhər mən, günorta sən, maaş ayın axırında.',
  bad: { who: 'Qapı', at: 'pillekan', home: 1, t: 'Qapı arxanca çırpılır. Açar stolun üstündədir, sən pilləkəndəsən, corabla.', opts: [['Özün əlləş', { x: 1 }, { e: -7, up: 4 }, 'Bir saatdan sonra açılır. Özün də inanmırsan.'], ['Usta çağır', { m: -1 }, { m: -20 }, 'Usta on saniyəyə açır. İyirmi manat. Saniyəsi iki manat.']] } });

add({ id: 'lie', dev: 'yalanı tutmaq', g: 'duyğu', place: 'magaza', npc: ['tofiq', 'Tofiq', 'Tofiq, sahə müvəkkili'],
  habit: 'Arxada biri telefonda "çatıram" deyir. Çatmır, bunu səsindən bilirsən.',
  slip: '"Bu saat qızıldır, sənə on manata." Dayanacaqda almısan. Saat dayanıb.',
  ana: '"Vazanı kimin sındırdığını indi öyrəndim. Sən o vaxt bilirdin, niyə demədin?"',
  feel: [['İnanırsan. Axıra qədər inanırsan, sonra da bir az.', '"Gözünün içinə baxdım, düz deyir." Düz demirmiş.'], ['Nəsə xoşuna gəlmir. Nə olduğunu deyə bilmirsən.', 'Şübhələnirsən, sonra şübhələndiyin üçün utanırsan.'], ['Sözü düzdür, əli düz deyil. Bir sual verirsən, susur.', 'Eyni sualı ikinci dəfə verirsən. Başqa cavab gəlir.'], ['Heç nə demirsən, baxırsan. Adam özü danışmağa başlayır, axırdan əvvələ.', 'Beş nəfərdən birinə "sən" deyirsən. O biri dördü nəfəs alır.']],
  sign: { t: 'Dükançı "bu, sonuncudur, tez götür" deyir. Sən heç nə demədən piştaxtanın altına baxırsan.', go: 'Sus, gözlə', end: '"Yaxşı, bir də baxım." Altdan üç dənə də çıxarır.', at: 'magaza' },
  spot: { t: 'Sahə müvəkkili iki kişini saxlayıb, ortada bir cüzdan var. İkisi də and içir: "Mənimdir." Müvəkkil yorğundur, sənə baxır: "Kənardan necə görünür, hansı?"', go: 'Üzlərinə bax, birini göstər', min: 10, hard: 12, pay: [0, 0, 0, 0], end: ['Göstərdiyin adam gülür. O birinin şəkli cüzdanın içindən çıxır.', '"Sağdakı, deyəsən." Cüzdanı açırlar, sağdakıdır. Deyəsən.', 'Soldakına bir sual verirsən: "İçində neçə manat var?" Cavab gecikir. Müvəkkil papağını düzəldir: "Tofiq. Bazarda belə göz lazım olur."', 'Heç nə soruşmursan, sadəcə baxırsan. Soldakı öz ayağı ilə gedir. Müvəkkil dəftərini bağlayır: "Adım Tofiqdir. On ildir belə adam axtarıram."'] },
  home: { t: 'Telefon çalır, Solmaz xalanın rəngi qaçır. Dəstəkdə biri: "Nəvən qəza edib, min manat lazımdır, indi."', go: 'Dəstəyi al, dinlə', end: ['Səs çox inandırıcıdır. Yaxşı ki, nəvəsi beş dəqiqədən sonra özü zəng edir.', '"Bir azdan zəng edin" deyirsən. Etmirlər.', 'Bircə sual verirsən: "Nəvənin adı nədir?" Xətt susur. Solmaz xala ikinci yastığı gətirir.', 'Səs sənə də yalan danışmağa başlayır, sonra özü dəstəyi asır. Solmaz xala bacısına zəng edir: "Sən də heç kimə inanma."'] },
  street: { t: 'Adamlar dövrə vurub: üç stəkan, bir top, "tapana iki qat pul". Bir oğlan ikinci yüzlüyü çıxarır.', go: 'Oynadanın üzünə bax', win: 'Oynadan danışanda həmişə sol əlini gizlədir. Bunu ucadan deyirsən. Masa bir dəqiqəyə yoxa çıxır, oğlanın pulu cibində qalır.', hard: 13, pay: [0, 0, 15, 30], at: 'meydan' },
  things: ['üstündə "sol əlinə bax" yazılmış kağız', 'köhnə polis fiti'],
  acts: {
    watch: { n: 'Mağazada kənarda dur, bax', at: 'Mağaza', hard: 15, e: 6, slots: [0, 1], pay: [3, 7, 14, 21] },
    desk: { n: 'Tofiqin yanında şikayətlərə qulaq as', at: 'Polis məntəqəsi', hard: 16, e: 5, slots: [0, 1], pay: [0, 5, 12, 19], npc: 'tofiq' },
    flats: { n: 'Ev axtaranlarla elanlara get', at: 'Şəhər', hard: 17, e: 7, slots: [1], pay: [0, 5, 13, 21] },
    cars: { n: 'Maşın alanın yanında dur', at: 'Maşın bazarı', hard: 28, e: 7, slots: [0, 1], pay: [0, 12, 28, 45], if: L => L.seen.lie },
  },
  jobs: [j1('Mağazada nəzarətçi', { days: 6 }), j2('Sığorta şirkətində yoxlayıcı', {})],
  biz: { n: 'yoxlama büron', cap: 9100, pay: 3680 },
  open: { t: 'Bazarda üç satıcıdan biri yalan danışır, hansı olduğunu bilmirəm. Bir saatlığa gəl, çay məndən.', hard: 23, pay: [0, 25, 50, 80] },
  more: 'Mağaza sahibi tanışımdır, gözü olan adam axtarır. Kamerası var, adamı yoxdur.',
  bad: { who: 'Dayanacaq', at: 'metro_28', t: 'Dünən bir oğlana yol pulu vermisən: "Biletimi oğurlayıblar." Bu gün eyni dayanacaq, eyni oğlan, eyni söz.', opts: [['Yanında otur, qulaq as', { x: 1, k: 1 }, { m: -10, up: 5 }, 'Üçüncü adama danışanda əllərinə baxırsan. İndi görürsən.'], ['Bir də ver', { k: 1 }, { m: -20 }, '"Allah köməyin olsun" deyir. Bunu düz deyir, deyəsən.']] },
  // what a sharp eye adds to a trap, and what a trusting one hears instead
  hint: {
    scam: ['Arxada başqa bir səs də eyni sözləri deyir, başqa adama.', 'Səsi çox qayğıkeşdir.'],
    pyramid: ['Vizit kartının nömrəsi üç yerdə düzəldilib.', 'Kostyumu ütülüdür, saatı bahalıdır. İnanmamaq ayıbdır.'],
    guarantor: ['"Formallıqdır" deyəndə qapıya baxır.', 'Üzü elə açıqdır ki, kağızı oxumaq istəmirsən.'],
    loan: ['Uşağın adını soruşursan. Cavab gecikir.', 'Gözləri dolub.'],
    bag_job: ['"Soruşma" deyəndə özü ətrafa baxır.', 'Adi çantadır, adi işdir.'],
    fake: ['Tikişin altından başqa marka görünür.', 'Qutusu da var, kağızı da.'],
  } });

// ---- two that together open a door which neither opens alone. [first, second, who, what they say, thing to do, where, hard, steady work]
const PAIRS = HY.PAIRS = {};
const pair = (a, b, who, t, n, at, job, x) => { PAIRS[a + '_' + b] = Object.assign({ a, b, who, t, n, at, job }, x); };
pair('mimic', 'kids', 'Tahir', 'Xəstəxanada uşaqlar üçün radio açırlar. Səsi olan var, uşağa danışa bilən var, hər ikisi bir adamda yoxdur.', 'Uşaq radiosunda nağıl danış', 'Uşaq xəstəxanası', 'Uşaq radiosunun aparıcısı');
pair('code', 'chess', 'Böyükağa dayı', 'Nəvəm şahmat proqramı yazır, kompüter hər dəfə ona uduzur. Gəl, ikisinə də başa sal.', 'Şahmat oyunu üçün proqram yaz', 'Şahmat dərnəyi', 'Oyun studiyasında proqramçı');
pair('code', 'num', 'Sevda xanım', 'Müştərilərim hesabı telefonda görmək istəyir. Rəqəmi mən bilirəm, düyməni yox.', 'Dükanlar üçün hesab proqramı yaz', 'Mühasib ofisi', 'Bankda proqramçı');
pair('cook', 'lang', 'Leyla', 'Qonaqlar muzey istəmir, qutab bişirməyi öyrənmək istəyir. Öz dillərində.', 'Turistlərə mətbəx dərsi keç', 'Hostel', 'Turistlər üçün mətbəx məktəbi');
pair('craft', 'lock', 'Eldar', 'Bankın köhnə seyfi ilişib, içi də sınıb. Açmaq azdır, sonra işləməlidir.', 'Köhnə seyfləri dirilt', 'Açar köşkü', 'Bank seyflərinin ustası');
pair('drive', 'way', 'Zaur', 'Təcili yardımda adam axtarırlar. Sürən çoxdur, yolu bilən çoxdur, ikisi bir yerdə yoxdur.', 'Gecə təcili yardım maşınında növbə çək', 'Təcili yardım', 'Təcili yardım sürücüsü', { lic: 1 });
pair('nose', 'cook', 'Zərifə', 'Bir restoran sahibi gizli qonaq axtarır: oturacaq, yeyəcək, axırda düzünü deyəcək.', 'Restoranlarda gizli qonaq ol', 'Restoran', 'Restoranlara menyu quran');
pair('num', 'bargain', 'Nailə', 'Konteyner gəlir, yarısı mənim, yarısı ortağın. Eyni vaxtda həm danışan, həm hesablayan lazımdır.', 'Konteynerin qiymətini kəs', 'Səkkizinci kilometr bazarı', 'Xaricdən mal gətirən şirkətdə alıcı');
pair('animal', 'kids', 'Lamiyə', 'Bir oğlan var, heç kimlə danışmır, itlə danışır. Anası soruşur, hər həftə olar?', 'Uşaqları heyvanlarla görüşdür', 'İt sığınacağı', 'Uşaqlar üçün at mərkəzi');
pair('plant', 'draw', 'Mirzə əmi', 'Bir evin həyəti boşdur. Mən əkə bilirəm, onlar isə əvvəl şəklini istəyir.', 'Həyət bağçasını çək və ək', 'Məhəllə', 'Bağ memarı');
pair('sew', 'draw', 'Qumru xala', 'Bir butik hazır biçim istəmir. Çəkən də, tikən də bir adam olsun, deyir.', 'Öz çəkdiyin köynəkləri tik, sat', 'Atelye', 'Geyim dizayneri');
pair('hair', 'draw', 'Valeh', 'Kino çəkirlər, otuz nəfərə yüz il əvvəlin saçı lazımdır. Şəkildən.', 'Kinoda saç və qrim et', 'Çəkiliş meydançası', 'Kinoda qrim ustası');
pair('write', 'mimic', 'Tahir', 'Radio tamaşası istəyirlər: on dörd rol, bir maaş. Yazan da, oynayan da bir nəfər olsa?', 'Radio tamaşası yaz və oyna', 'Radio', 'Radio tamaşalarının müəllifi');
pair('music', 'dance', 'Zivər müəllimə', 'Toy sahibi deyir: çalan oynamır, oynayan çalmır. Mən də dedim, birini tanıyıram.', 'Toyda həm çal, həm oyna', 'Şadlıq sarayı', 'Şadlıq sarayında proqram aparan');
pair('lie', 'faces', 'Tofiq', 'Böyük konsertə girişdə adam lazımdır: üzü yadda saxlayan, sözə aldanmayan.', 'Böyük konsertdə girişdə dur', 'Kristal zal', 'Aeroportda təhlükəsizlik');
pair('write', 'lang', 'Aqil müəllim', 'Bir kitab var, otuz ildir çevrilməyib. Dili bilən çoxdur, kitab kimi yazan yox.', 'Kitab çevir', 'Kitabxana', 'Kitab tərcüməçisi');
pair('talk', 'write', 'Nadir', 'Qardaşım evlənir, masabəyi lazımdır. Hazır sözləri hamı bilir, öz sözü olan lazımdır.', 'Toyda masabəyi ol', 'Şadlıq sarayı', 'Masabəyi');
pair('trick', 'talk', 'Sabir', 'Əl bir işdir, söz başqa iş. İkisi bir adamda olanda papaq dolur. Meydanı bir axşam sənə verirəm.', 'Meydanda öz tamaşanı ver', 'Fəvvarələr meydanı', 'Şou aparıcısı');
pair('chess', 'kids', 'Böyükağa dayı', 'Bağçanın uşaqları taxtanı görüb, əl çəkmirlər. Qaydanı yox, nağılı danışan lazımdır.', 'Balacalara taxtada nağıl danış', 'Uşaq bağçası', 'Uşaq şahmat məktəbi');
pair('way', 'lang', 'Leyla', 'Dörd turist "heç kimin getmədiyi yer" istəyir. Tapan da, başa salan da lazımdır.', 'Gizli həyətlərə qonaq apar', 'İçərişəhər', 'Öz turlarının bələdçisi');

// ---- HOW A PERSON IS MADE. Four kinds of people; levels are 0 to 100, learn = how fast it grows (1 = as with anyone)
//   top = strong from the start, mid = some of it, sleep = weak today but grows fast once tried, weak = real holes
HY.SHAPE = {
  one:   { w: 2.2, top: [[46, 54]], mid: [[17, 23], [16, 21]], sleep: 1, weak: 4 },                             // one bright thing and many holes
  two:   { w: 3,   top: [[36, 43], [33, 40]], mid: [[19, 25], [16, 22]], sleep: 1, weak: 3 },                    // two that do not go together
  many:  { w: 3,   top: [[33, 38], [27, 33], [25, 31], [24, 29]], mid: [[17, 22]], sleep: 1, weak: 3 },          // a bit of everything
  late:  { w: 1.8, top: [[27, 32]], mid: [[21, 25], [20, 24], [17, 22]], sleep: 3, weak: 2 },                    // nothing shines yet, much is asleep
};
HY.APT = { top: [1.5, 1.4, 1.3, 1.3], mid: 1.2, sleep: 1.9, weak: 0.6 };
// what a skill does by itself, without being asked. Counted from -1 (weak) over 0 (as anyone) to 1
HY.FX = {
  bargain: 0.13,   // share off (or on top of) what is bought and rented
  num: 0.28,       // share of the small daily money that does not leak away
  faces: 0.3,      // how warmly people take the same deed
  way: 0.14,       // foot courier pay; and the way home on the first night
  trick: 0.08,     // the dishwasher's pay: plates that fall
};
})(globalThis);
