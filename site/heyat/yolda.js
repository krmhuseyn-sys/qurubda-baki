// What is said in the car while the player drives (3D only). Only words and small numbers: change a line here, nothing else has to be touched.
// want: 'fast' = the clock counts, 'soft' = hard braking and hard bends count, '' = just get there. look: which figure stands at the kerb (3d/src/adamlar.js, 0..5).
(function (G) {
const HY = G.HY;
HY.RIDE = {
  stall: ['Mühərrik söndü. Bir də.', 'Yenə söndü. Arxadan siqnal verirlər.', 'Bu dəfə alındı.'],
  crash: ['Zaur gözünü yumur.', '"Heç nə olmayıb" deyir. Olub.', 'Zaur gipsli qolu ilə torpedodan yapışır.', '"Bu, köhnə cızıqdır" deyir. Deyil.'],
  crashOwn: ['Bu cızıq indi sənindir.', 'Sərnişin kəmərini yoxlayır.', 'Arxadan kimsə "ay Allah" deyir.'],
  zaur: { who: 'Zaur', leg: ['"Sağı burax, düz get. Tələsmə, saatı mən saymıram."', '"Buralar rahatdır, bir az gözümü yumuram."'], street: 'Səkkizinci kilometr', give: 'Sükanı Zaura ver' },
  shift: 'Zaurun növbəsi', own: 'Öz maşının', get: 'Sərnişin gözləyir', near: 'Yanında dayan', stop: 'Bəsdir', free: 'Radarlara bax: 60', home: 'Evə qayıt', late: 'gecikirsən', left: 'qalıb', soft: ['Yumşaq gedirsən', 'Bir dəfə silkələndi', 'Arxada nəsə aşdı'],
  pass: [
    { who: 'Qatara çatan', look: 2, want: 'fast', say: '"Qatara on dəqiqə var. Yox, doqquz."', good: '"Üç dəqiqə qalıb. İndi də özüm qaçım."', bad: '"Qatar gedib. Oturun, bir az da burda oturaq."' },
    { who: 'Dolma aparan qadın', look: 4, want: 'soft', say: '"Qazanda dolma var. Əyləci yavaş, qurban olum."', good: '"Dolma yerindədir. Sayılıb, yoxsa birini verərdim."', bad: '"Dolma indi oturacaqdadır. Bir az da sizdə."' },
    { who: 'Danışmaq istəməyən', look: 5, want: '', say: '"Danışmasaq olar? Bütün günü danışmışam."', good: 'Düşəndə əlini çiyninə qoyur, sözsüz.', bad: '"Yaxşısı budur, danışaydıq."' },
    { who: 'Tortla oturan', look: 1, want: 'soft', say: '"Üstündə ad yazılıb. Sürüşsə, ad günü başqasının olacaq."', good: '"Hərflərin hamısı yerindədir. Aytən sağ olsun."', bad: '"Aytən olub Ayt."' },
    { who: 'Kürəkəni taksiçi olan kişi', look: 0, want: '', say: '"Kürəkənim də taksiçidir. Baxım görüm, kim yaxşı sürür."', good: '"Siz yaxşı sürürsünüz. Ona demərəm, inciyər."', bad: '"Yox, kürəkənim yaxşıdır. İlk dəfə deyirəm."' },
    { who: 'Səhnəyə gecikən', look: 1, want: 'fast', say: '"Mən birinci pərdədə ölürəm, amma əvvəl çıxmalıyam."', good: '"Vaxtında öləcəyəm. Sağ olun!"', bad: '"Yəqin yerimə kimsə ölüb artıq. Yaxşı da ölür, yəqin."' },
    { who: 'Akvarium tutan oğlan', look: 3, want: 'soft', say: '"İçində balıq var. O da ilk dəfə taksidədir."', good: '"Balıq hətta yatıb. Balıqlar yatır, bilirdiniz?"', bad: '"Su yarıya düşüb. Balıq indi hər şeyi bilir."' },
    { who: 'Köhnə küçələri tanıyan', look: 0, want: '', say: '"Burda kinoteatr vardı. Siz düz gedin, mən danışım."', good: '"Yetmiş ildə ilk dəfə bu yolu belə rahat getdim."', bad: '"Kinoteatrı elə belə sürücülər dağıtdı."' },
    { who: 'İmtahana gedən', look: 3, want: 'fast', say: '"Vaxtı keçəndən sonra içəri buraxmırlar. Heç nə bilmirəm, amma çatım."', good: '"Çatdıq. İndi əsl problem başlayır."', bad: '"Qapı bağlıdır. Vallah, bir az da sevindim."' },
    { who: 'Dibçəkli nənə', look: 4, want: 'soft', say: '"Bu ətirşahdır, otuz yaşı var. Özünü məndən yaxşı saxlayıb."', good: '"Bir yarpağı da düşməyib. Sizə bir şitil verəcəyəm."', bad: '"Neynək, budayacaqdım onsuz da."' },
  ],
};
})(globalThis);
