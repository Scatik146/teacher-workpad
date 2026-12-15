/* «Мороз испортил письмо» — приложение ученика, 3 экрана + заставка + финал ★.
   Говорун проверяет состояние письма, а не порядок щелчков (П-1): порядок шагов свободный.
   Редактор — redaktor.js, тексты — tekst.js, общие слова — lib/slova. Код «по-фортовски». */
'use strict';

var S, R, R_ST, R_IM, AKT;  // состояние урока; редактор письма; редакторы ★; редактор, с которым работает панель
var ID_EKRANOV = Slova.idEkranov(TEKST.EKRANY);
var RABOCHIE = ['e1', 'e2', 'e3', 'e4'];
var ZAGRUZHENO = 1;         // какое письмо сейчас в редакторе: 1 — Деду Морозу, 2 — Снегурочке
var POSLEDNEE = { klyuch: '', gorit: {} };

/* ===== Состояние ===== */

// novoeSostoyanie: урок с самого начала
function novoeSostoyanie() {
  var s = { ekran: 'start', pisma: {}, ramki: {}, sohr: {}, nachalo: 0, bloki2: 0, gotovo: {}, zv: {}, stupenki: '', imya: '' };
  return s;
}

// sohranit: письмо и ★ — в состояние и в память браузера
function sohranit() {
  S.pisma[ZAGRUZHENO] = R.koren.innerHTML; S.stupenki = R_ST.koren.innerHTML; S.imya = R_IM.koren.innerHTML;
  return Slova.sohranit(TEKST.KLYUCH, S);
}

/* ===== Какое письмо и сколько времени ===== */

// PISMO: данные письма, которое сейчас в редакторе
function PISMO() {
  var p = ZAGRUZHENO === 2 ? pismo2() : TEKST.PISMO;
  return p;
}

// pismo2: письмо Снегурочке из стольких блоков, сколько выдано (S.bloki2); номера диктанта — по новым строкам
function pismo2() {
  var P = TEKST.PISMO2, nov = { stroki: [], diktant: {}, fajl: P.fajl };
  P.stroki.forEach(function (s, i) { dobavitStroku(nov, s, P.diktant[i]); });
  return nov;
}

// dobavitStroku: строка s — в письмо nov, если её блок выдан
function dobavitStroku(nov, s, dop) {
  var da = (s.blok || 1) <= (S.bloki2 || TEKST.VREMYA.blokovMax);
  if (da && dop) { nov.diktant[nov.stroki.length] = dop; }
  if (da) { nov.stroki.push(s); }
  return da;
}

// blokov: сколько полных блоков по 5 минут осталось (не больше трёх)
function blokov() {
  var V = TEKST.VREMYA, n = Math.min(V.blokovMax, Math.floor(ostalosMinut() / V.blok));
  return Math.max(0, n);
}

// zagruzitPismo: письмо k — в редактор (прошлое запомнить); из памяти или из данных урока
function zagruzitPismo(k) {
  if (k !== ZAGRUZHENO) {
    S.pisma[ZAGRUZHENO] = R.koren.innerHTML;
    ZAGRUZHENO = k; POSLEDNEE.gorit = {}; window.getSelection().removeAllRanges();
    Redaktor.narisovat(R, PISMO().stroki);
    if (S.pisma[k]) { R.koren.innerHTML = S.pisma[k]; }
  }
  return k;
}

// ostalosMinut: сколько минут работы в приложении осталось по невидимому таймеру
function ostalosMinut() {
  var proshlo = S.nachalo ? (Date.now() - S.nachalo) / 60000 : 0;
  return TEKST.VREMYA.prilozhenie - proshlo;
}

// pismo2Mozhno: письмо Снегурочке — если осталось хотя бы на один блок (или оно уже выдано)
function pismo2Mozhno() {
  var da = !!S.bloki2 || blokov() >= 1;
  return da;
}

// vydatPismo2: при первом открытии письма Снегурочке — запомнить, сколько блоков выдано
function vydatPismo2() {
  if (!S.bloki2) { S.bloki2 = Math.max(1, blokov()); }
  return S.bloki2;
}

// nachatTajmer: таймер — с первого «Открыть письмо» (перезагрузка его не сбрасывает)
function nachatTajmer() {
  if (!S.nachalo) { S.nachalo = Date.now(); }
  return S.nachalo;
}

/* ===== Что видно в письме ===== */

// norm: строка для сравнения — маленькие буквы, ё как е, без лишних пробелов и точки в конце
function norm(s) {
  var t = String(s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  return t;
}

// neProbel: знак виден — не пробел
function neProbel(z) {
  var da = z.ch.trim() !== '';
  return da;
}

// vidimye: знаки строки n без пробелов
function vidimye(r, n) {
  var z = Redaktor.znakiLinii(r, n).filter(neProbel);
  return z;
}

// vseVidimye: видимые знаки всех строк письма
function vseVidimye(r) {
  var spisok = [];
  Redaktor.linii(r).forEach(function (l, n) { spisok = spisok.concat(vidimye(r, n)); });
  return spisok;
}

// skolko: сколько видимых знаков письма подходит под uslovie(d)
function skolko(r, uslovie) {
  var n = 0;
  vseVidimye(r).forEach(function (z) { if (uslovie(z.d)) { n++; } });
  return n;
}

// vSugrobe: знак в сугробе — мельче обычного
function vSugrobe(d) {
  var da = d.r < TEKST.RAZMER_NORMA;
  return da;
}

// voLdu: знак ледяной или белый — не виден, не оттаял
function voLdu(d) {
  var c = String(d.c).toLowerCase(), da = c === TEKST.LED || c === '#ffffff';
  return da;
}

// vseZnaki: все видимые знаки строки n подходят под uslovie(d) (пустая строка — нет)
function vseZnaki(n, uslovie) {
  var z = vidimye(R, n), da = z.length > 0;
  z.forEach(function (x) { if (!uslovie(x.d)) { da = false; } });
  return da;
}

// krupnyj: знак не мельче размера обращения
function krupnyj(d) {
  var da = d.r >= TEKST.RAZMER_ZAGOLOVKA;
  return da;
}

// cvetnoj: знак цветной — не лёд, не белый, не чёрный
function cvetnoj(d) {
  var da = !voLdu(d) && d.c !== '#000000';
  return da;
}

// belyj: знак белый
function belyj(d) {
  var da = String(d.c).toLowerCase() === '#ffffff';
  return da;
}

// zhirnyj: знак полужирный
function zhirnyj(d) {
  var da = d.b;
  return da;
}

// teplyj: знак не в сугробе и не во льду
function teplyj(d) {
  var da = !vSugrobe(d) && !voLdu(d);
  return da;
}

/* ===== Проверки экранов: первая невыполненная — то, что скажет Говорун ===== */

// strokaVerna: текст строки n совпадает с верным (подпись — проверяется отдельно)
function strokaVerna(n) {
  var s = PISMO().stroki[n], da = s.podpis || norm(Redaktor.tekstLinii(R, n)) === norm(s.verno);
  return da;
}

// slovPoMestu: сколько слов строки n совпадает с верными по порядку
function slovPoMestu(n) {
  var est = norm(Redaktor.tekstLinii(R, n)).split(' '), nado = norm(PISMO().stroki[n].verno).split(' '), k = 0;
  while (k < est.length && est[k] === nado[k]) { k++; }
  return k;
}

// nedopechatana: в строке n не хватает слов — набрано верно, но меньше нужного
function nedopechatana(n) {
  var nado = norm(PISMO().stroki[n].verno).split(' ').length, pusto = norm(Redaktor.tekstLinii(R, n)) === '';
  var da = !!PISMO().stroki[n].nabor && (pusto || (slovPoMestu(n) === norm(Redaktor.tekstLinii(R, n)).split(' ').length && slovPoMestu(n) < nado));
  return da;
}

// zamechanieTeksta: слова не в той строке, иначе первая строка с ошибкой → {klyuch, n, m} или null
function zamechanieTeksta() {
  var z = neTaStroka();
  PISMO().stroki.forEach(function (s, n) { if (!z && !strokaVerna(n)) { z = zamechanie(n); } });
  return z;
}

// chuzhieSlova: в строке n напечатано то, что надо было в строку m (диктант строки m), → m или −1
function chuzhieSlova(n) {
  var t = norm(Redaktor.tekstLinii(R, n)), m = -1, d = PISMO().diktant;
  Object.keys(d).forEach(function (k) {
    var slova = norm(d[k]);
    if (Number(k) !== n && slova && t.indexOf(slova) >= 0 && norm(PISMO().stroki[n].verno).indexOf(slova) < 0) { m = Number(k); }
  });
  return m;
}

// neTaStroka: первые слова, напечатанные не в той строке → {klyuch, n — где стоят, m — где их место} или null
function neTaStroka() {
  var z = null;
  PISMO().stroki.forEach(function (s, n) { if (!z && chuzhieSlova(n) >= 0) { z = zamechanieMesta(n, chuzhieSlova(n)); } });
  return z;
}

// zamechanieMesta: слова строки m стоят в строке n
function zamechanieMesta(n, m) {
  var z = { klyuch: 'neTaStroka', n: n, m: m };
  return z;
}

// nachaloStroki: первые два слова верной строки n — чтобы ребёнок узнал строку
function nachaloStroki(n) {
  var s = PISMO().stroki[n], t = s ? s.verno.split(' ').slice(0, 2).join(' ') : '';
  return t;
}

// proverkaTeksta: замечание по тексту → проверка экрана
function proverkaTeksta(z) {
  var p = z ? Object.assign({ ok: false }, z) : { klyuch: 'tekst', ok: true };
  return p;
}

// zamechanie: что не так в строке n — не допечатана или ошибка
function zamechanie(n) {
  var z = { klyuch: nedopechatana(n) ? 'dopechataj' : 'oshibka', n: n };
  return z;
}

// imyaVPodpisi: после «Твой друг» дописано имя (не меньше 2 букв)
function imyaVPodpisi() {
  var n = podpisN(), t = norm(Redaktor.tekstLinii(R, n)), nachalo = norm(PISMO().stroki[n].verno);
  var da = t.indexOf(nachalo) === 0 && t.slice(nachalo.length).replace(/[^а-яa-z]/g, '').length >= 2;
  return da;
}

// imyaZhirnoe: все буквы имени после «Твой друг» — полужирные (саму «Твой друг» можно не трогать)
function imyaZhirnoe() {
  var n = podpisN(), t = Redaktor.tekstLinii(R, n).toLowerCase(), konec = t.indexOf('друг') + 4, bukvy = 0, da = konec >= 4;
  Redaktor.znakiLinii(R, n).forEach(function (z, i) {
    if (i >= konec && bukva(z)) { bukvy++; da = da && z.d.b; }
  });
  return da && bukvy >= 2;
}

// podpisN: номер строки подписи
function podpisN() {
  var n = -1;
  PISMO().stroki.forEach(function (s, i) { if (s.podpis) { n = i; } });
  return n;
}

// nomerStroki: номер первой строки письма с признаком priznak (нет — −1)
function nomerStroki(priznak) {
  var n = -1;
  PISMO().stroki.forEach(function (s, i) { if (n < 0 && s[priznak]) { n = i; } });
  return n;
}

// znakiSlova: знаки слова slovo в строке n (слова нет — пустой список)
function znakiSlova(n, slovo) {
  var t = Redaktor.tekstLinii(R, n).toLowerCase().replace(/ё/g, 'е'), i = t.indexOf(slovo.replace(/ё/g, 'е'));
  var znaki = i < 0 ? [] : Redaktor.znakiLinii(R, n).slice(i, i + slovo.length);
  return znaki;
}

// vseD: в списке есть знаки, и все подходят под uslovie(d)
function vseD(znaki, uslovie) {
  var da = znaki.length > 0;
  znaki.forEach(function (z) { if (!uslovie(z.d)) { da = false; } });
  return da;
}

// podcherknut: знак подчёркнут
function podcherknut(d) {
  var da = d.u;
  return da;
}

// razmerPodzag: знак размера заголовка приписки
function razmerPodzag(d) {
  var da = d.r === TEKST.RAZMER_PODZAGOLOVKA;
  return da;
}

// podarki: строки с подарками [{n, slovo}]; tolkoPripiska — только из приписки
function podarki(tolkoPripiska) {
  var spisok = [];
  PISMO().stroki.forEach(function (s, n) { if (s.podarok && (s.pripiska || !tolkoPripiska)) { spisok.push(gde(n, s.podarok)); } });
  return spisok;
}

// mestoPodarka: проверка «все подарки под uslovie»; первый неготовый — где он, для Говоруна
function mestoPodarka(klyuch, uslovie, tolkoPripiska) {
  var p = { klyuch: klyuch, ok: true };
  podarki(tolkoPripiska).forEach(function (m) { if (p.ok && !vseD(znakiSlova(m.n, m.slovo), uslovie)) { p = negotov(klyuch, m); } });
  return p;
}

// negotov: проверка klyuch не выполнена в месте m = {n, slovo}
function negotov(klyuch, m) {
  var p = { klyuch: klyuch, ok: false, n: m.n, slovo: m.slovo };
  return p;
}

// cvetovPodarkov: сколько разных цветов у подарков приписки
function cvetovPodarkov() {
  var cveta = {};
  podarki(true).forEach(function (m) { znakiSlova(m.n, m.slovo).forEach(function (z) { cveta[z.d.c] = true; }); });
  return Object.keys(cveta).length;
}

// slovoVokrug: слово строки t, в котором стоит знак i
function slovoVokrug(t, i) {
  var a = i, b = i;
  while (a > 0 && /[а-яёa-z]/i.test(t[a - 1])) { a--; }
  while (b < t.length && /[а-яёa-z]/i.test(t[b])) { b++; }
  return t.slice(a, b);
}

// perviyZnak: первый видимый знак под uslovie(d) в строках после обращения → {n, slovo} или null
function perviyZnak(uslovie) {
  var najdeno = null;
  for (var n = 1; n < Redaktor.linii(R).length && !najdeno; n++) { najdeno = znakVStroke(n, uslovie); }
  return najdeno;
}

// gde: строка и слово — для подсказки Говоруна
function gde(n, slovo) {
  var m = { n: n, slovo: slovo };
  return m;
}

// znakVStroke: первый видимый знак строки n под uslovie(d) → {n, slovo} или null
function znakVStroke(n, uslovie) {
  var znaki = Redaktor.znakiLinii(R, n), t = Redaktor.tekstLinii(R, n), najdeno = null;
  znaki.forEach(function (z, i) { if (!najdeno && neProbel(z) && uslovie(z.d)) { najdeno = gde(n, slovoVokrug(t, i)); } });
  return najdeno;
}

// mesto: проверка «нет таких знаков после обращения»; есть — где (строка и слово) для Говоруна
function mesto(klyuch, uslovie) {
  var z = perviyZnak(uslovie), p = { klyuch: klyuch, ok: !z, n: z ? z.n : 0, slovo: z ? z.slovo : '' };
  return p;
}

// proverkiE1: экран 1 — сугробов нет, обращение крупное
function proverkiE1() {
  var spisok = [
    mesto('sugrob', vSugrobe),
    { klyuch: 'zagolovok', ok: vseZnaki(0, krupnyj), n: 0 },
    { klyuch: 'sosulka', ok: nomerStroki('podzagolovok') < 0 || vseZnaki(nomerStroki('podzagolovok'), razmerPodzag), n: nomerStroki('podzagolovok') }
  ];
  return spisok;
}

// proverkiE2: экран 2 — льда нет, обращение цветное, текст без ошибок
function proverkiE2() {
  var tekst = zamechanieTeksta();
  var spisok = [
    { klyuch: 'belyj', ok: skolko(R, belyj) === 0 },
    { klyuch: 'cvetZag', ok: vseZnaki(0, cvetnoj), n: 0 },
    mesto('cvetSlovo', voLdu),
    proverkaTeksta(tekst),
    mestoPodarka('podarkiCvet', cvetnoj, true),
    { klyuch: 'podarkiRaznye', ok: podarki(true).length === 0 || cvetovPodarkov() >= TEKST.CVETOV_PODARKOV }
  ];
  return spisok;
}

// proverkiE3: экран 3 — имя, подпись полужирная, подарок подчёркнут, рамка, сохранено
function proverkiE3() {
  var spisok = [
    { klyuch: 'imya', ok: imyaVPodpisi(), n: podpisN() },
    { klyuch: 'zhirno', ok: imyaZhirnoe(), n: podpisN() },
    { klyuch: 'zhirnoPodzag', ok: nomerStroki('podzagolovok') < 0 || vseZnaki(nomerStroki('podzagolovok'), zhirnyj), n: nomerStroki('podzagolovok') },
    mestoPodarka('podcherkni', podcherknut, false),
    { klyuch: 'ramka', ok: !!S.ramki[ZAGRUZHENO] },
    { klyuch: 'sohrani', ok: S.sohr[ZAGRUZHENO] }
  ];
  return spisok;
}

// proverkiEkrana: проверки экрана вместе с проверками прошлых экранов (письмо не должно испортиться)
function proverkiEkrana(id) {
  var spisok = proverkiE1();
  if (id !== 'e1') { spisok = spisok.concat(proverkiE2()); }
  if (id === 'e3' || id === 'e4') { spisok = spisok.concat(proverkiE3()); }
  return spisok;
}

// pervoeNevypolnennoe: первая невыполненная проверка экрана или null
function pervoeNevypolnennoe(id) {
  var p = null;
  proverkiEkrana(id).forEach(function (x) { if (!p && !x.ok) { p = x; } });
  return p;
}

/* ===== Говорун ===== */

// vydelenSneg: в выделении есть буквы под снегом
function vydelenSneg() {
  var da = false;
  Redaktor.vydelennoe(R).forEach(function (z) { if (neProbel(z) && vSugrobe(z.d)) { da = true; } });
  return da;
}

// vydelenoObrashchenie: выделение начинается в строке обращения
function vydelenoObrashchenie() {
  var da = !Redaktor.pustoe(R.v) && R.v.a.l === 0;
  return da;
}

// rech: что сказать по невыполненной проверке (подсказка зависит от выделения)
function rech(p) {
  var G = TEKST.GOVORUN, t = G[p.klyuch] || '';
  if (p.klyuch === 'sugrob') { t = vydelenSneg() ? G.razmerSneg : G.vydeli; }
  if (p.klyuch === 'zagolovok') { t = vydelenoObrashchenie() ? G.razmerZag : G.vydeliStroku; }
  var gde = p.klyuch === 'neTaStroka' ? p.m : p.n;
  t = podstavit(t, { n: (p.n || 0) + 1, m: (p.m || 0) + 1, slovo: p.slovo || '', slova: PISMO().diktant[gde] || '', nachalo: nachaloStroki(gde) });
  return t;
}

// podstavit: значения в шаблон реплики: {n} → 3
function podstavit(shablon, znacheniya) {
  var t = String(shablon);
  Object.keys(znacheniya).forEach(function (k) { t = t.split('{' + k + '}').join(znacheniya[k]); });
  return t;
}

// skazatOdin: сказать реплику, если она новая (не повторять одно и то же на каждую букву)
function skazatOdin(klyuch, tekst) {
  var novoe = klyuch !== POSLEDNEE.klyuch;
  if (novoe) { POSLEDNEE.klyuch = klyuch; Govorun.skazat(tekst); }
  return novoe;
}

/* ===== Огни у строк и эффекты ===== */

// strokaGotova: строка n в порядке — текст верный, без сугроба и льда (обращение — крупное и цветное)
function strokaGotova(n) {
  var s = PISMO().stroki[n], da = strokaVerna(n) && vseZnaki(n, teplyj);
  if (s.zagolovok) { da = da && vseZnaki(n, krupnyj) && vseZnaki(n, cvetnoj); }
  if (s.podzagolovok) { da = da && vseZnaki(n, razmerPodzag); }
  if (s.pripiska) { da = da && vseD(znakiSlova(n, s.podarok), cvetnoj); }
  if (s.podpis) { da = imyaVPodpisi() && imyaZhirnoe(); }
  return da;
}

// zvon: короткий звон (не дольше 0,4 с); звука нет — тихо
function zvon(chastota) {
  try {
    var ak = zvon.ak || (zvon.ak = new (window.AudioContext || window.webkitAudioContext)());
    var g = ak.createGain(), o = ak.createOscillator();
    o.frequency.value = chastota; g.gain.setValueAtTime(0.15, ak.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ak.currentTime + 0.4);
    o.connect(g); g.connect(ak.destination); o.start(); o.stop(ak.currentTime + 0.4);
  } catch (e) { /* без звука урок идёт */ }
  return chastota;
}

// zazhechOgni: огонёк у готовых строк; новый огонёк — звон
function zazhechOgni() {
  Redaktor.linii(R).forEach(function (l, n) {
    var gorit = strokaGotova(n);
    l.classList.toggle('gorit', gorit);
    if (gorit && !POSLEDNEE.gorit[n]) { zvon(880 + n * 60); }
    POSLEDNEE.gorit[n] = gorit;
  });
  return POSLEDNEE.gorit;
}

// otmetitSpany: сугроб и лёд — классами на span (вид из CSS)
function otmetitSpany(r) {
  r.koren.querySelectorAll('span.z').forEach(function (s) {
    s.classList.toggle('sneg', Number(s.dataset.r) < TEKST.RAZMER_NORMA);
    s.classList.toggle('led', voLdu({ c: s.dataset.c }));
  });
  return r;
}

// ozhivit: после правки вида — выделенные буквы «выросли» или «оттаяли» (вспышка до 1 с)
function ozhivit(byloSneg, byloLed) {
  var klass = '';
  if (skolko(R, vSugrobe) < byloSneg) { klass = 'vyros'; }
  if (skolko(R, voLdu) < byloLed) { klass = 'ottayal'; }
  if (klass) { R.koren.querySelectorAll('span.z').forEach(function (s) { vspyshka(s, klass); }); }
  return klass;
}

// vspyshka: выделенный span вспыхивает классом klass
function vspyshka(s, klass) {
  var da = window.getSelection().containsNode(s, true);
  if (da) { s.classList.add(klass); }
  return da;
}

/* ===== Проверка после каждой правки ===== */

// posle: экран после id; после письма 1 — письмо Снегурочке, если хватает времени, иначе финал
function posle(id) {
  var e = ID_EKRANOV[ID_EKRANOV.indexOf(id) + 1];
  if (id === 'e3' && !pismo2Mozhno()) { e = 'final'; }
  return e;
}

// dalshe: кнопка «Дальше» под письмом, когда экран сделан
function dalshe(id) {
  var mesto = Slova.el('mesto-dalshe'), sleduyushchij = posle(id);
  mesto.textContent = '';
  mesto.appendChild(Slova.knopkaDalshe('Дальше', !!S.gotovo[id], function () { pokazatEkran(sleduyushchij); }));
  return mesto;
}

// pokazatMesto: строка, о которой говорит Говорун, мигает рамкой в самом письме (читать и править — в одном месте)
function pokazatMesto(p) {
  var n = p && typeof p.n === 'number' ? p.n : -1;
  Redaktor.linii(R).forEach(function (l, i) { l.classList.toggle('migaet', i === n); });
  return n;
}

// ekranSdelan: экран сделан впервые — радость и к доске
function ekranSdelan(id) {
  var vpervye = !S.gotovo[id];
  S.gotovo[id] = true;
  if (vpervye) { Govorun.radost(); zvon(1320); }
  skazatOdin(id + 'Gotovo', TEKST.GOVORUN[id + 'Gotovo']);
  return vpervye;
}

// proverit: письмо поменялось — огни, Говорун, «Дальше», память
function proverit() {
  var id = S.ekran, p;
  otmetitSpany(R); zazhechOgni(); razmerVPole();
  if (RABOCHIE.indexOf(id) >= 0) {
    p = pervoeNevypolnennoe(id);
    if (p) { skazatOdin(p.klyuch + rech(p), rech(p)); } else { ekranSdelan(id); }
    pokazatMesto(p);
    dalshe(id);
  }
  sohranit();
  return p;
}

/* ===== Панель Writer: размер, Ж К Ч, цвет ===== */

// razmerVPole: поле размера показывает размер выделенного
function razmerVPole() {
  var pole = Slova.el('razmer');
  if (document.activeElement !== pole) { pole.value = Redaktor.razmerVydelennogo(AKT); }
  return pole.value;
}

// postavitRazmer: число из поля — выделенным буквам
function postavitRazmer() {
  var n = Math.round(Number(String(Slova.el('razmer').value).replace(',', '.'))), da = n >= 2 && n <= 96;
  if (da && Redaktor.pustoe(AKT.v)) { Govorun.skazat(TEKST.GOVORUN.snachalaVydeli); da = false; }
  if (da) { izmenitVidSEffektom(function (d) { d.r = n; }); }
  return da;
}

// izmenitVidSEffektom: поменять вид выделенного и показать, что ожило
function izmenitVidSEffektom(izmenit) {
  var sneg = skolko(R, vSugrobe), led = skolko(R, voLdu);
  Redaktor.vernutVydelenie(AKT);
  var da = Redaktor.izmenitVid(AKT, izmenit);
  if (!da) { Govorun.skazat(TEKST.GOVORUN.snachalaVydeli); }
  if (da) { ozhivit(sneg, led); }
  return da;
}

// postavitCvet: цвет выделенным буквам; белый — Говорун предупредит
function postavitCvet(c) {
  Slova.el('cvet-poloska').style.background = c;
  Slova.el('cvet-poloska').dataset.c = c;
  izmenitVidSEffektom(function (d) { d.c = c; });
  if (c === '#ffffff') { Govorun.skazat(TEKST.GOVORUN.belyj); }
  return c;
}

// narisovatPalitru: клетки цветов; щелчок — цвет и палитра закрывается
function narisovatPalitru() {
  var p = Slova.el('palitra');
  TEKST.PALITRA.forEach(function (x) {
    var k = Slova.knopka('', function () { p.hidden = true; postavitCvet(x.c); }, 'kletka');
    k.style.background = x.c; k.title = x.imya;
    p.appendChild(k);
  });
  return p;
}

// neTerjatVydelenie: щелчок по кнопке панели не снимает выделение в письме
function neTerjatVydelenie(id) {
  Slova.el(id).addEventListener('mousedown', function (e) { e.preventDefault(); });
  return id;
}

// knopkaFormata: кнопка Ж, К или Ч — как Ctrl + B, I, U
function knopkaFormata(id, k) {
  neTerjatVydelenie(id);
  Slova.el(id).addEventListener('click', function () {
    Redaktor.vernutVydelenie(AKT);
    if (Redaktor.pustoe(AKT.v)) { Govorun.skazat(TEKST.GOVORUN.snachalaVydeli); } else { Redaktor.vypolnit(AKT, k); }
  });
  return id;
}

// poleRazmera: размер — Enter, выбор из списка или уход из поля
function poleRazmera() {
  var pole = Slova.el('razmer'), spisok = Slova.el('razmery');
  TEKST.RAZMERY.forEach(function (n) { var o = document.createElement('option'); o.value = n; spisok.appendChild(o); });
  pole.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); postavitRazmer(); } });
  pole.addEventListener('input', function (e) { if (!e.inputType || e.inputType === 'insertReplacementText') { postavitRazmer(); } });
  pole.addEventListener('change', postavitRazmer);
  return pole;
}

// panel: вся панель форматирования
function panel() {
  poleRazmera();
  knopkaFormata('k-zh', 'b'); knopkaFormata('k-k', 'i'); knopkaFormata('k-ch', 'u');
  narisovatPalitru();
  ['k-cvet', 'k-cvet-strelka', 'palitra'].forEach(neTerjatVydelenie);
  Slova.el('k-cvet').addEventListener('click', function () { postavitCvet(Slova.el('cvet-poloska').dataset.c || '#c9211e'); });
  Slova.el('k-cvet-strelka').addEventListener('click', function () { Slova.el('palitra').hidden = !Slova.el('palitra').hidden; });
  return true;
}

/* ===== Рамка и сохранение ===== */

// vybratRamku: рамка письма
function vybratRamku(id) {
  S.ramki[ZAGRUZHENO] = id;
  TEKST.RAMKI.forEach(function (x) { Slova.el('list').classList.toggle('ramka-' + x.id, x.id === id); });
  document.querySelectorAll('.k-ramka').forEach(function (k) { k.classList.toggle('vybrana', k.dataset.id === id); });
  proverit();
  return id;
}

// knopkiRamok: кнопка на каждую рамку
function knopkiRamok() {
  var mesto = Slova.el('ramki-spisok');
  TEKST.RAMKI.forEach(function (x) {
    var k = Slova.knopka(x.nazvanie, function () { vybratRamku(x.id); }, 'tihaya k-ramka');
    k.dataset.id = x.id;
    mesto.appendChild(k);
  });
  return mesto;
}

// stranicaPisma: письмо в рамке — отдельная HTML-страница (стиль рамки — из moroz.css при скачивании не нужен)
function stranicaPisma() {
  var ramka = getComputedStyle(Slova.el('list'));
  var html = '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Письмо Деду Морозу</title></head>' +
    '<body style="margin:0;padding:24px;background:#fff"><div style="max-width:800px;margin:0 auto;padding:48px;border:' +
    ramka.borderTopWidth + ' ' + ramka.borderTopStyle + ' ' + ramka.borderTopColor + ';border-radius:18px;background:' + ramka.backgroundColor +
    ';font-family:\'Liberation Serif\',\'Times New Roman\',serif">' + R.koren.innerHTML + '</div></body></html>';
  return html;
}

// skachatHtml: скачать письмо в рамке файлом .html
function skachatHtml() {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([stranicaPisma()], { type: 'text/html' }));
  a.download = PISMO().fajl;
  document.body.appendChild(a); a.click(); a.remove();
  return sohranenoPismo();
}

// pechatPdf: окно печати — письмо в рамке на A4 (там же «Сохранить как PDF»)
function pechatPdf() {
  var mesto = Slova.el('pechat');
  mesto.textContent = '';
  mesto.appendChild(Slova.el('list').cloneNode(true));
  window.print();
  return sohranenoPismo();
}

// sohranenoPismo: письмо сохранено (HTML или PDF)
function sohranenoPismo() {
  S.sohr[ZAGRUZHENO] = true;
  proverit();
  return true;
}

/* ===== ★ для быстрых ===== */

// dobavitVSlovo: видимый знак — в последнее слово, пробел — начать новое слово
function dobavitVSlovo(slova, z) {
  if (neProbel(z)) { slova[slova.length - 1].push(z); } else { slova.push([]); }
  return slova;
}

// nePustoe: в слове есть знаки
function nePustoe(slovo) {
  var da = slovo.length > 0;
  return da;
}

// slovaZnakov: знаки строки → слова (списки знаков)
function slovaZnakov(znaki) {
  var slova = [[]];
  znaki.forEach(function (z) { dobavitVSlovo(slova, z); });
  return slova.filter(nePustoe);
}

// vseRazmera: все знаки слова — размера r
function vseRazmera(slovo, r) {
  var da = true;
  slovo.forEach(function (z) { if (z.d.r !== r) { da = false; } });
  return da;
}

// stupenkiGotovy: четыре слова — размеры 14, 20, 28, 40 по порядку
function stupenkiGotovy() {
  var razmery = TEKST.ZVEZDY.stupenki.razmery, slova = slovaZnakov(Redaktor.znakiLinii(R_ST, 0)), da = slova.length === razmery.length;
  slova.forEach(function (s, i) { if (!vseRazmera(s, razmery[i])) { da = false; } });
  return da;
}

// bukva: знак — буква
function bukva(z) {
  var da = /[а-яёa-z]/i.test(z.ch);
  return da;
}

// imyaRaznocvetnoe: в имени не меньше 2 букв и не меньше 3 цветов, без белого и льда
function imyaRaznocvetnoe() {
  var bukvy = Redaktor.znakiLinii(R_IM, 0).filter(bukva), cveta = {}, led = false;
  bukvy.forEach(function (z) { cveta[z.d.c] = true; if (voLdu(z.d)) { led = true; } });
  var da = bukvy.length >= 2 && Object.keys(cveta).length >= TEKST.ZVEZDY.imya.cvetov && !led;
  return da;
}

// proveritZvezdy: ★ решены — звёзды горят
function proveritZvezdy() {
  S.zv.stupenki = stupenkiGotovy(); S.zv.imya = imyaRaznocvetnoe();
  Slova.el('zv1-itog').textContent = S.zv.stupenki ? TEKST.ZVEZDY.gotovo : '';
  Slova.el('zv2-itog').textContent = S.zv.imya ? TEKST.ZVEZDY.gotovo : '';
  sohranit();
  return S.zv;
}

/* ===== Заполнение пропущенных экранов (меню Ctrl+Alt+M) ===== */

// peredelatLiniyu: строка n — izmenit(d, i) меняет копию вида каждого знака
function peredelatLiniyu(n, izmenit) {
  var znaki = Redaktor.znakiLinii(R, n);
  for (var i = 0; i < znaki.length; i++) {
    var d = Object.assign({}, znaki[i].d);
    izmenit(d, i);
    znaki[i] = { ch: znaki[i].ch, d: d };
  }
  Redaktor.postroitLiniyu(Redaktor.linii(R)[n], znaki);
  return n;
}

// zapolnitRazmer: сугробы — в обычный размер, обращение — 28, сосулька — 20 (письмо в редакторе)
function zapolnitRazmer() {
  Redaktor.linii(R).forEach(function (l, n) {
    peredelatLiniyu(n, function (d) { d.r = PISMO().stroki[n].podzagolovok ? TEKST.RAZMER_PODZAGOLOVKA : Math.max(d.r, n === 0 ? TEKST.RAZMER_ZAGOLOVKA : TEKST.RAZMER_NORMA); });
  });
  return ZAGRUZHENO;
}

// zapolnitE1: экран 1 письма Деду Морозу — для меню
function zapolnitE1() {
  zagruzitPismo(1);
  zapolnitRazmer();
  S.gotovo.e1 = true;
  return true;
}

// vidStroki: вид исправленной строки n — обращение крупное красное, остальное обычное
function vidStroki(n) {
  var d = { r: n === 0 ? TEKST.RAZMER_ZAGOLOVKA : TEKST.RAZMER_NORMA, c: n === 0 ? '#c9211e' : '#000000', b: false, u: false, i: false };
  if (PISMO().stroki[n].podzagolovok) { d.r = TEKST.RAZMER_PODZAGOLOVKA; }
  return d;
}

// znakiTeksta: каждый знак текста — с видом d
function znakiTeksta(tekst, d) {
  var spisok = [];
  for (var k = 0; k < tekst.length; k++) { spisok.push({ ch: tekst[k], d: d }); }
  return spisok;
}

// pokrasitSlovo: слово m = {n, slovo} — цветом c (для заполнения через меню)
function pokrasitSlovo(m, c) {
  var i = Redaktor.tekstLinii(R, m.n).indexOf(m.slovo);
  peredelatLiniyu(m.n, function (d, j) { if (j >= i && j < i + m.slovo.length) { d.c = c; } });
  return i;
}

// podcherknutSlovo: слово m = {n, slovo} — подчеркнуть (для заполнения через меню)
function podcherknutSlovo(m) {
  var i = Redaktor.tekstLinii(R, m.n).indexOf(m.slovo);
  peredelatLiniyu(m.n, function (d, j) { if (j >= i && j < i + m.slovo.length) { d.u = true; } });
  return i;
}

// zapolnitTekst: строки — верный текст, лёд — чёрный, обращение — красное, подарки — разными цветами
function zapolnitTekst() {
  PISMO().stroki.forEach(function (s, n) {
    var tekst = s.podpis ? Redaktor.tekstLinii(R, n) : s.verno;
    Redaktor.postroitLiniyu(Redaktor.linii(R)[n], znakiTeksta(tekst, vidStroki(n)));
  });
  podarki(true).forEach(function (m, k) { pokrasitSlovo(m, TEKST.PALITRA[k + 1].c); });
  return ZAGRUZHENO;
}

// zapolnitE2: экран 2 письма Деду Морозу — для меню
function zapolnitE2() {
  zagruzitPismo(1);
  zapolnitTekst();
  S.gotovo.e2 = true;
  return true;
}

// zapolnitPodpis: имя полужирное, «Мои подарки» полужирные, подарки подчёркнуты, рамка, сохранено
function zapolnitPodpis() {
  var n = podpisN(), z = nomerStroki('podzagolovok');
  if (!imyaVPodpisi()) { Redaktor.linii(R)[n].appendChild(document.createTextNode('Маша')); }
  peredelatLiniyu(n, function (d) { d.b = true; });
  if (z >= 0) { peredelatLiniyu(z, function (d) { d.b = true; }); }
  podarki(false).forEach(podcherknutSlovo);
  S.ramki[ZAGRUZHENO] = S.ramki[ZAGRUZHENO] || 'elki'; S.sohr[ZAGRUZHENO] = true;
  return ZAGRUZHENO;
}

// zapolnitE3: экран 3 письма Деду Морозу — для меню
function zapolnitE3() {
  zagruzitPismo(1);
  zapolnitPodpis();
  S.gotovo.e3 = true;
  return true;
}

// zapolnitE4: письмо Снегурочке — экраны 1–3 разом, для меню
function zapolnitE4() {
  zagruzitPismo(2);
  zapolnitRazmer(); zapolnitTekst(); zapolnitPodpis();
  S.gotovo.e4 = true;
  return true;
}

/* ===== Снежинки и салюты (дополнительное задание: ловить мышкой) ===== */

// sluchajno: случайное число от a до b
function sluchajno(a, b) {
  var x = a + Math.random() * (b - a);
  return x;
}

// tochkaSalyuta: одна искра салюта, летит под углом ugol
function tochkaSalyuta(ugol, cvet) {
  var t = Slova.sozdat('span', 'iskra', '');
  t.style.setProperty('--dx', Math.round(Math.cos(ugol) * 70) + 'px');
  t.style.setProperty('--dy', Math.round(Math.sin(ugol) * 70) + 'px');
  t.style.background = cvet;
  return t;
}

// salyut: салют в точке x, y — искры разлетаются меньше чем за секунду
function salyut(x, y) {
  var S_ = TEKST.SNEZHINKI, s = Slova.sozdat('div', 'salyut', '');
  s.style.left = x + 'px'; s.style.top = y + 'px';
  for (var i = 0; i < 12; i++) { s.appendChild(tochkaSalyuta(i * Math.PI / 6, S_.cveta[i % S_.cveta.length])); }
  document.body.appendChild(s);
  setTimeout(function () { s.remove(); }, S_.salyut * 1000 + 100);
  zvon(1500);
  return s;
}

// pojmat: снежинку поймали — вместо неё салют (выделение в письме не сбивается)
function pojmat(sn, e) {
  e.preventDefault();
  salyut(e.clientX, e.clientY);
  sn.remove();
  return true;
}

// snezhinka: снежинка падает сверху в случайном месте и исчезает внизу
function snezhinka() {
  var sn = Slova.sozdat('span', 'padaet', '❄');
  sn.style.left = Math.round(sluchajno(5, 90)) + 'vw';
  sn.style.animationDuration = TEKST.SNEZHINKI.padenie + 's';
  sn.addEventListener('pointerdown', function (e) { pojmat(sn, e); });
  sn.addEventListener('animationend', function () { sn.remove(); });
  document.body.appendChild(sn);
  return sn;
}

// snegopad: время от времени — снежинка, когда ребёнок в работе (не на заставке)
function snegopad() {
  var c = TEKST.SNEZHINKI.cherez;
  if (S.ekran !== 'start') { snezhinka(); }
  setTimeout(snegopad, sluchajno(c[0], c[1]) * 1000);
  return true;
}

/* ===== Экраны ===== */

// pokazatEkran: заставка, рабочий экран (одно письмо на три экрана) или финал
function pokazatEkran(id) {
  S.ekran = id;
  var rabochij = RABOCHIE.indexOf(id) >= 0;
  if (id === 'e4') { vydatPismo2(); }
  if (rabochij) { zagruzitPismo(id === 'e4' ? 2 : 1); }
  Slova.pokazatOdin(['start', 'rabota', 'final'], rabochij ? 'rabota' : id);
  if (rabochij) { Slova.el('zadanie').textContent = TEKST.ZADANIE[id]; Slova.el('ramki').hidden = id !== 'e3' && id !== 'e4'; vybratRamkuTiho(); }
  if (id === 'start') { Govorun.skazat(TEKST.GOVORUN.start); }
  if (id === 'final') { Govorun.skazat(TEKST.GOVORUN.zvezdy); proveritZvezdy(); }
  panelNaEkran(id);
  POSLEDNEE.klyuch = '';
  proverit();
  return id;
}

// vybratRamkuTiho: показать выбранную раньше рамку (без проверки)
function vybratRamkuTiho() {
  TEKST.RAMKI.forEach(function (x) { Slova.el('list').classList.toggle('ramka-' + x.id, x.id === S.ramki[ZAGRUZHENO]); });
  document.querySelectorAll('.k-ramka').forEach(function (k) { k.classList.toggle('vybrana', k.dataset.id === S.ramki[ZAGRUZHENO]); });
  return S.ramki[ZAGRUZHENO];
}

// netVstavki: вставка закрыта — Говорун говорит почему
function netVstavki() {
  Govorun.skazat(TEKST.GOVORUN.vstavka);
  return false;
}

// otmenaSkazat: после Ctrl + Z — Говорун называет сочетание
function otmenaSkazat(k) {
  if (k === 'otmena') { Govorun.skazat(TEKST.GOVORUN.otmena); }
  return k;
}

// dvizheniePisma: выделение в письме сдвинулось — размер в поле и подсказка Говоруна
function dvizheniePisma() {
  razmerVPole();
  proverit();
  return true;
}

// redaktor: редактор на элементе id; izmenenie — после правки, dvizhenie — после сдвига выделения
function redaktor(id, izmenenie, dvizhenie) {
  var r = Redaktor.podklyuchit(Slova.el(id), { izmenenie: izmenenie, vstavka: netVstavki, klavisha: otmenaSkazat, dvizhenie: dvizhenie || razmerVPole });
  r.koren.addEventListener('focusin', function () { AKT = r; });
  return r;
}

// panelNaEkran: панель Writer — над письмом или над заданиями ★ на финале
function panelNaEkran(id) {
  var panel = document.querySelector('.panel-writer'), mesto = id === 'final' ? Slova.el('final') : document.querySelector('.okno-writer');
  mesto.insertBefore(panel, mesto.firstChild);
  AKT = id === 'final' ? R_ST : R;
  return panel;
}

// postroitVse: три редактора; письмо и ★ — из памяти или с начала
function postroitVse(s) {
  S = s;
  R = redaktor('pismo', proverit, dvizheniePisma);
  AKT = R;
  R_ST = redaktor('pismo-stupenki', proveritZvezdy);
  R_IM = redaktor('pismo-imya', proveritZvezdy);
  napolnit();
  panel(); knopkiRamok();
  return R;
}

// napolnit: письмо и ★ — из памяти или из данных урока
function napolnit() {
  ZAGRUZHENO = S.ekran === 'e4' ? 2 : 1;
  Redaktor.narisovat(R, PISMO().stroki);
  Redaktor.narisovat(R_ST, [{ kuski: [{ t: TEKST.ZVEZDY.stupenki.slova.join(' ') }] }]);
  Redaktor.narisovat(R_IM, [{ kuski: [{ t: '' }] }]);
  if (S.pisma[ZAGRUZHENO]) { R.koren.innerHTML = S.pisma[ZAGRUZHENO]; }
  if (S.stupenki) { R_ST.koren.innerHTML = S.stupenki; }
  if (S.imya) { R_IM.koren.innerHTML = S.imya; }
  return R;
}

// novayaSmena: всё с начала для следующего ученика
function novayaSmena() {
  S = Slova.zanovo(TEKST.KLYUCH, novoeSostoyanie);
  POSLEDNEE.gorit = {}; ZAGRUZHENO = 1;
  napolnit();
  pokazatEkran('start');
  return S;
}

// teksty: надписи заставки, финала и ★
function teksty() {
  var Z = TEKST.ZASTAVKA, ZV = TEKST.ZVEZDY;
  Slova.el('z-zagolovok').textContent = Z.zagolovok; Slova.el('z-tekst').textContent = Z.tekst;
  Slova.el('k-otkryt').textContent = Z.knopka; Slova.el('k-zanovo').textContent = Z.zanovo;
  Slova.el('f-tekst').textContent = TEKST.FINAL.tekst; Slova.el('k-zanovo-final').textContent = TEKST.FINAL.zanovo;
  Slova.el('zv1-zagolovok').textContent = ZV.stupenki.zagolovok; Slova.el('zv1-zadanie').textContent = ZV.stupenki.zadanie;
  Slova.el('zv2-zagolovok').textContent = ZV.imya.zagolovok; Slova.el('zv2-zadanie').textContent = ZV.imya.zadanie;
  return true;
}

// privyazatKnopki: кнопки заставки, рамки, сохранения, финала
function privyazatKnopki() {
  teksty();
  Govorun.podklyuchit();
  Slova.el('k-otkryt').addEventListener('click', function () { nachatTajmer(); pokazatEkran('e1'); });
  Slova.el('k-zanovo').addEventListener('click', novayaSmena);
  Slova.el('k-zanovo-final').addEventListener('click', novayaSmena);
  Slova.el('k-html').addEventListener('click', skachatHtml);
  Slova.el('k-pdf').addEventListener('click', pechatPdf);
  setTimeout(snegopad, TEKST.SNEZHINKI.cherez[0] * 1000);
  return true;
}

// tekushchij: открытый экран — для меню
function tekushchij() {
  var id = Slova.tekushchijEkran(S);
  return id;
}

// gotov: экран пройден — для меню (заставку заполнять не нужно)
function gotov(id) {
  var da = id === 'start' || !!S.gotovo[id];
  return da;
}

// menu: меню Ctrl+Alt+M — экраны и заполнение пропущенных
function menu() {
  var m = { ekrany: TEKST.EKRANY, perejti: pokazatEkran, tekushchij: tekushchij, gotov: gotov,
    zapolnit: { e1: zapolnitE1, e2: zapolnitE2, e3: zapolnitE3, e4: zapolnitE4 },
    sluzhebnoe: [{ nazvanie: 'Новая смена', dejstvie: novayaSmena }] };
  return m;
}

S = Slova.zapustitPrilozhenie({
  klyuch: TEKST.KLYUCH, nachalnoe: novoeSostoyanie, goditsya: function (s) { return !!s.ekran; },
  postroit: postroitVse, knopki: privyazatKnopki, menu: menu,
  pokazat: function (s) { pokazatEkran(s.ekran); }
});
