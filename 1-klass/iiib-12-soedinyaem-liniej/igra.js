/* ===== Урок «Соединяем линией» — «Почини робота»: экраны, робот, прогресс, меню =====
   Устройство — как «Водопровод красок» (1-klass/vodoprovod): короткие уровни внутри экранов,
   запас для быстрых (★ рисунок по буквам, ★★ мастер пучков). Говорун ведёт голосом и текстом.
   Каждый экран — объект из provoda.js, puchok.js, mosty.js, bukvy.js. Код по-фортовски. */
window.Igra = (function () {
'use strict';
var T = window.TEKST;
var E = window.Slova.el;
/* Данные. Какой объект играет экран; что идёт после экрана (кнопка «Дальше»). */
var MODULI = { provoda: window.Provoda, puchok: window.Puchok, mosty1: window.Mosty, mosty2: window.Mosty, bukvy: window.Bukvy, master: window.Puchok };
var POSLE = { provoda: 'puchok', puchok: 'mosty1', mosty1: 'mosty2', mosty2: 'ozhil', bukvy: 'master' };
var PAUZA = 2200;
/* S — состояние урока (localStorage): ekran; uroven[ekran] — сколько уровней пройдено; gotovo[ekran]; pravilo — правило открыто. */
var S = null;
var tajmery = { zastryal: null, dalshe: null };

// novoeSostoyanie: состояние в начале урока
function novoeSostoyanie() {
  var s = { ekran: 'zastavka', uroven: { provoda: 0, puchok: 0, mosty1: 0, mosty2: 0, bukvy: 0, master: 0 }, gotovo: {}, pravilo: false };
  return s;
}

// sohranit: записать состояние урока
function sohranit() {
  window.Slova.sohranit(T.klyuch, S);
  return S;
}

// chisloUrovnej: сколько уровней на экране (у мастера — без конца)
function chisloUrovnej(ekran) {
  var n = { provoda: T.provoda.urovni.length, puchok: T.puchok.urovni.length, mosty1: T.mosty1.urovni.length,
    mosty2: T.mosty2.urovni.length, bukvy: T.bukvy.risunki.length }[ekran];
  return n === undefined ? Infinity : n;
}

// opisanieEkrana: строка экрана из TEKST.ekrany
function opisanieEkrana(id) {
  var e = T.ekrany.filter(x => x.id === id)[0];
  return e;
}

// igrovoj: идёт ли на экране игра на поле
function igrovoj(id) {
  var da = id in MODULI;
  return da;
}

// sloi: слои поля — фон, линии, точки, верх
function sloi() {
  var s = { fon: E('sloj-fon'), linii: E('sloj-linii'), tochki: E('sloj-tochki'), verh: E('sloj-verh') };
  return s;
}

// skazat: реплика Говоруна (текст и голос); posle — что сделать, когда договорит
function skazat(tekst, posle) {
  window.Govorun.skazat(tekst, posle);
  return tekst;
}

// postavitRobota: перенести робота в блок id
function postavitRobota(id) {
  var robot = E('robot');
  E(id).appendChild(robot);
  obnovitRobota();
  return robot;
}

// zhiznChasti: насколько ожила часть робота экрана (0…1)
function zhiznChasti(ekran) {
  var z = Math.min(1, S.uroven[ekran] / chisloUrovnej(ekran));
  if (S.gotovo[ekran]) { z = 1; }
  return z;
}

// obnovitRobota: части робота светятся по пройденным уровням
function obnovitRobota() {
  T.ekrany.filter(e => e.chast).forEach(function (e) {
    E('chast-' + e.chast).style.setProperty('--zhizn', zhiznChasti(e.id));
    E('chast-' + e.chast).classList.toggle('chast--zhivaya', zhiznChasti(e.id) >= 1);
  });
  return S;
}

// narisovatShkalu: точки уровней экрана в шапке (без счёта очков и сравнения с другими)
function narisovatShkalu(ekran) {
  var shkala = window.Linii.ochistit(E('shkala'));
  var n = chisloUrovnej(ekran);
  var i;
  for (i = 0; n !== Infinity && i < n; i++) { shkala.appendChild(window.Slova.sozdat('span', i < S.uroven[ekran] ? 'shag shag--est' : 'shag', '')); }
  return shkala;
}

// spryatatKnopki: убрать кнопки перехода
function spryatatKnopki() {
  ['knopka-dalshe', 'knopka-povtor', 'knopka-master'].forEach(id => { E(id).hidden = true; });
  return S;
}

// nachatUroven: поле чистое — экран строит свой уровень
function nachatUroven() {
  var s = sloi();
  Object.keys(s).forEach(k => window.Linii.ochistit(s[k]));
  if (S.uroven[S.ekran] >= chisloUrovnej(S.ekran)) { S.uroven[S.ekran] = 0; }
  MODULI[S.ekran].nachat(S.ekran, S.uroven[S.ekran]);
  narisovatShkalu(S.ekran);
  zapustitZastryal();
  return S.ekran;
}

// zapustitZastryal: через 90 с без успеха — подсказка экрана (П-3 «застрял?»)
function zapustitZastryal() {
  clearTimeout(tajmery.zastryal);
  tajmery.zastryal = setTimeout(() => MODULI[S.ekran].podskazka(), T.zastryalCherez);
  return tajmery.zastryal;
}

// pohvala: случайная похвала Говоруна
function pohvala() {
  var f = T.pohvala[Math.floor(Math.random() * T.pohvala.length)];
  return f;
}

// urovenProjden: уровень решён (fraza — своя похвала, false — молча) — похвала, робот ярче, дальше следующий уровень или конец экрана
function urovenProjden(fraza) {
  clearTimeout(tajmery.zastryal);
  window.Govorun.radost();
  if (fraza !== false) { skazat(fraza || pohvala()); }
  S.uroven[S.ekran] = S.uroven[S.ekran] + 1;
  sohranit(); obnovitRobota(); narisovatShkalu(S.ekran);
  if (S.uroven[S.ekran] >= chisloUrovnej(S.ekran)) { tajmery.dalshe = setTimeout(ekranProjden, PAUZA); }
  else { tajmery.dalshe = setTimeout(nachatUroven, PAUZA); }
  return S.uroven[S.ekran];
}

// ekranProjden: экран пройден — часть робота ожила, кнопки перехода
function ekranProjden() {
  S.gotovo[S.ekran] = true;
  sohranit(); obnovitRobota();
  skazat(T[S.ekran].gotovo);
  E('knopka-dalshe').hidden = !POSLE[S.ekran] || S.ekran === 'bukvy';
  E('knopka-povtor').hidden = S.ekran !== 'provoda';
  E('knopka-master').hidden = S.ekran !== 'bukvy';
  return S.ekran;
}

// pokazatMain: показать один блок main
function pokazatMain(id) {
  ['ekran-zastavka', 'ekran-igra', 'ekran-ozhil'].forEach(m => { E(m).hidden = m !== id; });
  return id;
}

// pokazatEkran: открыть экран урока id
function pokazatEkran(id) {
  clearTimeout(tajmery.zastryal); clearTimeout(tajmery.dalshe);
  if (id !== 'zastavka') { S.ekran = id; }
  sohranit(); spryatatKnopki();
  E('zagolovok').textContent = igrovoj(id) ? opisanieEkrana(id).nazvanie : T.nazvanie;
  if (igrovoj(id)) { pokazatMain('ekran-igra'); postavitRobota('mesto-robota'); nachatUroven(); }
  else if (id === 'ozhil') { otkrytOzhil(); }
  else { pokazatMain('ekran-zastavka'); postavitRobota('mesto-robota-zastavka'); window.Linii.ochistit(E('shkala')); }
  return id;
}

// otkrytOzhil: основной проход пройден — робот ожил и танцует
function otkrytOzhil() {
  pokazatMain('ekran-ozhil');
  postavitRobota('mesto-robota-ozhil');
  window.Linii.ochistit(E('shkala'));
  skazat(T.ozhil.slova);
  return S;
}

// pokazatPravilo: правило урока — в шапке до конца урока
function pokazatPravilo() {
  S.pravilo = true; sohranit();
  E('pravilo').hidden = false;
  return S.pravilo;
}

// praviloOtkryto: открыли ли уже правило на этой смене
function praviloOtkryto() {
  return !!S.pravilo;
}

// poehali: с заставки — на первый экран или туда, где остановились
function poehali() {
  var kuda = S.ekran;
  if (kuda === 'zastavka') { kuda = 'provoda'; }
  pokazatEkran(kuda);
  return kuda;
}

// novayaSmena: начать урок заново (следующая группа)
function novayaSmena() {
  S = window.Slova.zanovo(T.klyuch, novoeSostoyanie);
  window.Provoda.zadatPovtor(false);
  E('pravilo').hidden = true;
  pokazatEkran('zastavka');
  return S;
}

// povtorCvetami: экран 1 ещё раз — другими цветами (для тех, кому нужен повтор)
function povtorCvetami() {
  window.Provoda.zadatPovtor(true);
  S.uroven.provoda = 0;
  pokazatEkran('provoda');
  return S;
}

// privyazatKnopki: кнопки заставки, перехода и звёздочек
function privyazatKnopki() {
  E('knopka-poehali').addEventListener('click', poehali);
  E('knopka-zanovo').addEventListener('click', novayaSmena);
  E('knopka-dalshe').addEventListener('click', () => pokazatEkran(POSLE[S.ekran]));
  E('knopka-povtor').addEventListener('click', povtorCvetami);
  E('knopka-zvezda').addEventListener('click', () => pokazatEkran('bukvy'));
  E('knopka-master').addEventListener('click', () => pokazatEkran('master'));
  window.Linii.podklyuchitMysh(E('pole'), () => MODULI[S.ekran]);
  window.Govorun.podklyuchit();
  return S;
}

// zapolnitEkran: меню учителя перескочило экран — он считается пройденным
function zapolnitEkran(id) {
  S.gotovo[id] = true;
  S.uroven[id] = Math.min(chisloUrovnej(id), 99);
  return id;
}

// nastrojkiMenu: меню Ctrl+Alt+M — экраны урока и «Новая смена»
function nastrojkiMenu() {
  var zapolnit = {};
  T.ekrany.filter(e => e.chast).forEach(e => { zapolnit[e.id] = () => zapolnitEkran(e.id); });
  return {
    ekrany: T.ekrany, perejti: pokazatEkran, tekushchij: () => (E('ekran-zastavka').hidden ? S.ekran : 'zastavka'), gotov: id => !!S.gotovo[id], zapolnit: zapolnit,
    sluzhebnoe: [{ nazvanie: 'Новая смена (всё заново)', dejstvie: novayaSmena }, { nazvanie: 'Экран 1 — другие цвета', dejstvie: povtorCvetami }]
  };
}

// postroit: состояние загружено — правило в шапке, если уже открыто
function postroit(s) {
  S = s;
  E('pravilo-tekst').textContent = T.pravilo + ' ' + T.pravilo2;
  E('pravilo').hidden = !S.pravilo;
  E('govorun-tekst').textContent = T.privet;
  return S;
}

// zapusk: урок готов к работе — заставка (продолжить можно с того же места)
function zapusk() {
  window.Slova.zapustitPrilozhenie({
    klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: s => !!(s && s.uroven),
    postroit: postroit, knopki: privyazatKnopki, menu: nastrojkiMenu,
    pokazat: () => pokazatEkran('zastavka')
  });
  return S;
}

return { zapusk: zapusk, sloi: sloi, skazat: skazat, urovenProjden: urovenProjden, pokazatPravilo: pokazatPravilo,
  praviloOtkryto: praviloOtkryto, ekran: () => S.ekran };
})();
window.Igra.zapusk();
