/* ===== Урок «Бусины» — «Ночная нить»: экраны, хранилище, клавиатура, золотые бусины, меню =====
   Устройство — как «Почини робота» (1-klass/iiib-12-soedinyaem-liniej): экраны по 6 заданий, Говорун ведёт.
   Экран играет модуль из kakaya.js, ryad.js, lovushka.js: {nachat, bukva, ctrl, podskazka, ostanovit}.
   Модуль зовёт Igra.resheno(), когда задание решено. Код по-фортовски. */
window.Igra = (function () {
'use strict';
var T = window.TEKST;
var E = window.Slova.el;
/* Данные. Что идёт после экрана; главные экраны (лампы хранилища); сколько заданий на экране. */
var POSLE = { kakaya: 'odinakovye', odinakovye: 'ryad', ryad: 'lovushka', lovushka: 'zapis', zapis: 'final' };
var GLAVNYE = ['kakaya', 'odinakovye', 'ryad', 'lovushka', 'zapis'];
var ZOLOTAYA_POSLE = 3, PAUZA = 1800;
var ZAPRET_CTRL = ['KeyB', 'KeyS', 'KeyZ', 'KeyI', 'KeyU'];
/* S — состояние урока (localStorage): ekran; uroven[ekran] — сколько заданий решено; gotovo[ekran];
   zvezdy — золотых бусин; zolotaya[ekran] — золотая бусина экрана поймана; uzory — сохранённые записи узоров. */
var S = null;
var tajmery = { zastryal: null, dalshe: null, otdyh: null };
var zolotayaZhdet = false;

// novoeSostoyanie: состояние в начале урока
function novoeSostoyanie() {
  var s = { ekran: 'zastavka', uroven: {}, gotovo: {}, zvezdy: 0, zolotaya: {}, uzory: [] };
  return s;
}

// sohranit: записать состояние урока
function sohranit() {
  window.Slova.sohranit(T.klyuch, S);
  return S;
}

// opisanieEkrana: строка экрана из TEKST.ekrany
function opisanieEkrana(id) {
  var e = T.ekrany.filter(x => x.id === id)[0];
  return e;
}

// modul: объект, который играет экран (или null)
function modul(id) {
  var e = opisanieEkrana(id);
  return e && e.tip ? window[e.tip] : null;
}

// skazat: реплика Говоруна (текст и голос); posle — что сделать, когда договорит
function skazat(tekst, posle) {
  window.Govorun.skazat(tekst, posle);
  return tekst;
}

// pohvala: случайная похвала Говоруна
function pohvala() {
  var f = window.Busy.sluchajnoe(T.pohvala);
  return f;
}

// sloi: слои поля — поле, нить, верх
function sloi() {
  var s = { pole: E('sloj-pole'), nit: E('sloj-nit'), verh: E('sloj-verh') };
  return s;
}

// uroven: сколько заданий экрана решено
function uroven(id) {
  var u = S.uroven[id] || 0;
  return u;
}

// zadanij: сколько заданий на экране (из TEKST)
function zadanij(id) {
  var n = T[id] && T[id].zadaniya ? T[id].zadaniya.length : 0;
  return n;
}

// narisovatShkalu: точки заданий экрана в шапке (без очков и сравнения с другими)
function narisovatShkalu(id) {
  var shkala = window.Busy.ochistit(E('shkala'));
  var i;
  for (i = 0; id !== 'master' && i < zadanij(id); i++) { shkala.appendChild(window.Slova.sozdat('span', i < uroven(id) ? 'shag shag--est' : 'shag', '')); }
  return shkala;
}

// narisovatHranilishche: лампы хранилища — горят за пройденные экраны (П-6)
function narisovatHranilishche() {
  var h = window.Busy.ochistit(E('lampy'));
  GLAVNYE.forEach(id => h.appendChild(window.Slova.sozdat('span', S.gotovo[id] ? 'lampa lampa--gorit' : 'lampa', '')));
  E('zvezdy').textContent = S.zvezdy ? '★ ' + S.zvezdy : '';
  return h;
}

// zapustitZastryal: через 90 с без успеха — подсказка экрана (П-3 «застрял?»)
function zapustitZastryal() {
  clearTimeout(tajmery.zastryal);
  tajmery.zastryal = setTimeout(() => modul(S.ekran).podskazka(), T.zastryalCherez);
  return tajmery.zastryal;
}

// nachatZadanie: поле чистое — модуль строит задание
function nachatZadanie() {
  var s = sloi();
  Object.keys(s).forEach(k => window.Busy.ochistit(s[k]));
  window.Busy.nit(s.nit);
  if (S.ekran !== 'master' && uroven(S.ekran) >= zadanij(S.ekran)) { S.uroven[S.ekran] = 0; }
  modul(S.ekran).nachat(S.ekran, uroven(S.ekran));
  narisovatShkalu(S.ekran);
  zapustitZastryal();
  return S.ekran;
}

// pokazatZolotuyu: после третьего задания главного экрана — золотая бусина ждёт Ctrl+B (П-11); подпись на панели, не голосом
function pokazatZolotuyu() {
  var nado = GLAVNYE.indexOf(S.ekran) >= 0 && uroven(S.ekran) === ZOLOTAYA_POSLE && !S.zolotaya[S.ekran];
  if (nado) { zolotayaZhdet = true; E('zolotaya').hidden = false; E('zolotaya-klavishi').hidden = false; E('zolotaya-podpis').textContent = T.zolotaya.poyavilas; }
  return nado;
}

// pojmatZolotuyu: Ctrl+B — золотая бусина засияла, звёздочка (подпись на панели, Говорун не перебивается)
function pojmatZolotuyu() {
  if (zolotayaZhdet) {
    zolotayaZhdet = false; S.zolotaya[S.ekran] = true; S.zvezdy = S.zvezdy + 1;
    sohranit(); window.Busy.klass(E('zolotaya'), 'zolotaya--zhirnaya', 2500);
    E('zolotaya-podpis').textContent = T.zolotaya.pojmana; E('zolotaya-klavishi').hidden = true;
    setTimeout(() => { E('zolotaya').hidden = true; }, 2500);
    window.Govorun.radost(); narisovatHranilishche();
  }
  return S.zvezdy;
}

// resheno: задание решено (fraza — своя похвала, false — молча): дальше следующее задание или конец экрана
function resheno(fraza) {
  clearTimeout(tajmery.zastryal);
  window.Govorun.radost();
  if (fraza !== false) { skazat(fraza || pohvala()); }
  S.uroven[S.ekran] = uroven(S.ekran) + 1;
  sohranit(); narisovatShkalu(S.ekran);
  if (S.ekran !== 'master' && uroven(S.ekran) >= zadanij(S.ekran)) { tajmery.dalshe = setTimeout(ekranProjden, PAUZA); }
  else { tajmery.dalshe = setTimeout(() => { nachatZadanie(); pokazatZolotuyu(); }, PAUZA); }
  return uroven(S.ekran);
}

// ekranProjden: экран пройден — лампа хранилища, пауза для глаз, кнопка «Дальше»
function ekranProjden() {
  S.gotovo[S.ekran] = true;
  sohranit(); narisovatHranilishche();
  skazat(T[S.ekran].gotovo, () => pokazatOtdyh());
  return S.ekran;
}

// pokazatOtdyh: глаза отдыхают — огоньки гаснут, потом «Дальше» (пауза-взгляд)
function pokazatOtdyh() {
  var ogni = window.Busy.ochistit(E('ogonki'));
  var i;
  E('otdyh').hidden = false; E('knopka-dalshe').hidden = true;
  for (i = 0; i < T.otdyh.sekund; i++) { ogni.appendChild(window.Slova.sozdat('span', 'ogonek', '')); }
  skazat(T.otdyh.slova);
  tajmery.otdyh = setInterval(pogasitOgonek, 1000);
  return ogni;
}

// pogasitOgonek: погасить один огонёк; погасли все — кнопка «Дальше»
function pogasitOgonek() {
  var gorit = E('ogonki').querySelectorAll('.ogonek:not(.ogonek--pogas)');
  if (gorit.length) { gorit[gorit.length - 1].classList.add('ogonek--pogas'); }
  if (gorit.length <= 1) { clearInterval(tajmery.otdyh); E('knopka-dalshe').hidden = false; }
  return gorit.length;
}

// pokazatMain: показать один блок main
function pokazatMain(id) {
  ['ekran-zastavka', 'ekran-igra', 'ekran-final'].forEach(m => { E(m).hidden = m !== id; });
  document.body.classList.toggle('svetlo', id === 'ekran-final');
  return id;
}

// ostanovitVse: таймеры экрана и модуля остановлены, пауза и золотая бусина спрятаны
function ostanovitVse() {
  clearTimeout(tajmery.zastryal); clearTimeout(tajmery.dalshe); clearInterval(tajmery.otdyh);
  GLAVNYE.concat(['master']).forEach(id => modul(id).ostanovit());
  E('otdyh').hidden = true; E('zolotaya').hidden = true; zolotayaZhdet = false;
  return S;
}

// pokazatEkran: открыть экран урока id
function pokazatEkran(id) {
  ostanovitVse();
  if (id !== 'zastavka') { S.ekran = id; }
  sohranit(); narisovatHranilishche();
  E('zagolovok').textContent = modul(id) ? opisanieEkrana(id).nazvanie : T.nazvanie;
  E('legenda').hidden = id !== 'zapis' && id !== 'master';
  if (modul(id)) { pokazatMain('ekran-igra'); nachatZadanie(); }
  else if (id === 'final') { otkrytFinal(); }
  else { pokazatMain('ekran-zastavka'); window.Busy.ochistit(E('shkala')); }
  return id;
}

// otkrytFinal: нить связана — светлый финал, факт, золотые бусины
function otkrytFinal() {
  pokazatMain('ekran-final');
  window.Busy.ochistit(E('shkala'));
  E('final-fakt').textContent = T.final.fakt;
  E('final-zvezdy').textContent = T.final.zvezdy.replace('{n}', S.zvezdy);
  skazat(T.final.slova + ' ' + T.final.fakt);
  return S;
}

// sohranitUzor: запись узора — в хранилище урока (Ctrl+S на экране 5)
function sohranitUzor(zapis) {
  S.uzory.push(zapis);
  sohranit();
  return S.uzory.length;
}

// ctrlKlavisha: Ctrl+B — золотая бусина; Ctrl+S, Ctrl+Z — модулю экрана
function ctrlKlavisha(e) {
  if (ZAPRET_CTRL.indexOf(e.code) >= 0) { e.preventDefault(); }
  if (e.code === 'KeyB') { pojmatZolotuyu(); }
  else if (modul(S.ekran) && !E('ekran-igra').hidden) { modul(S.ekran).ctrl(e.code); }
  return e.code;
}

// klavisha: буква — модулю экрана; Ctrl-сочетание — ctrlKlavisha; Alt (меню учителя) не трогаем
function klavisha(e) {
  var bukva = window.Busy.bukvaKlavishi(e);
  var igraIdet = modul(S.ekran) && !E('ekran-igra').hidden && E('otdyh').hidden;
  if (e.ctrlKey && !e.altKey) { ctrlKlavisha(e); }
  else if (!e.altKey && !e.repeat && bukva && igraIdet) { modul(S.ekran).bukva(bukva); }
  return bukva;
}

// poehali: с заставки — на первый экран или туда, где остановились
function poehali() {
  var kuda = S.ekran;
  if (kuda === 'zastavka') { kuda = 'kakaya'; }
  pokazatEkran(kuda);
  return kuda;
}

// novayaSmena: начать урок заново (следующая группа)
function novayaSmena() {
  S = window.Slova.zanovo(T.klyuch, novoeSostoyanie);
  pokazatEkran('zastavka');
  return S;
}

// privyazatKnopki: кнопки заставки, паузы, финала; клавиатура; Говорун
function privyazatKnopki() {
  E('knopka-poehali').addEventListener('click', poehali);
  E('knopka-zanovo').addEventListener('click', novayaSmena);
  E('knopka-dalshe').addEventListener('click', () => pokazatEkran(POSLE[S.ekran]));
  E('knopka-master').addEventListener('click', () => pokazatEkran('master'));
  document.addEventListener('keydown', klavisha);
  window.Govorun.podklyuchit();
  return S;
}

// zapolnitEkran: меню учителя перескочило экран — он считается пройденным
function zapolnitEkran(id) {
  S.gotovo[id] = true;
  S.uroven[id] = zadanij(id);
  return id;
}

// nastrojkiMenu: меню Ctrl+Alt+M — экраны урока и «Новая смена»
function nastrojkiMenu() {
  var zapolnit = {};
  GLAVNYE.forEach(id => { zapolnit[id] = () => zapolnitEkran(id); });
  return {
    ekrany: T.ekrany, perejti: pokazatEkran, tekushchij: () => (E('ekran-zastavka').hidden ? S.ekran : 'zastavka'), gotov: id => !!S.gotovo[id], zapolnit: zapolnit,
    sluzhebnoe: [{ nazvanie: 'Новая смена (всё заново)', dejstvie: novayaSmena }]
  };
}

// postroit: состояние загружено — Говорун здоровается текстом
function postroit(s) {
  S = s;
  E('govorun-tekst').textContent = T.privet;
  return S;
}

// zapusk: урок готов к работе — заставка (продолжить можно с того же места)
function zapusk() {
  window.Slova.zapustitPrilozhenie({
    klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: s => !!(s && s.uroven && s.uzory),
    postroit: postroit, knopki: privyazatKnopki, menu: nastrojkiMenu,
    pokazat: () => pokazatEkran('zastavka')
  });
  return S;
}

return { zapusk: zapusk, sloi: sloi, skazat: skazat, resheno: resheno, sohranitUzor: sohranitUzor, zapustitZastryal: zapustitZastryal };
})();
window.Igra.zapusk();
