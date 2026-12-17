/* ===== «Курс молодого бойца OSINT»: терминал начала 70-х, 6 экранов, досье пары =====
   Код по-фортовски. Общие слова — lib/slova/slova.js; тексты — tekst.js; ДРАКОН-лист — drakon-list-kod.md.
   Экран = section#id: .telo (строится при показе), .otklik (ответы терминала — данные, не оценки), .dalshe-mesto.
   Состояние S: {ekran, para, nachalo {id экрана: время входа, мс}, soob {id: {klass, tekst}}, strannoe — сколько раз,
     e1 {prochitano, soglasie, shum, glaz}, plan {poryadok [номера шагов], sobrano [номера], prinyat},
     gipotezy [{g, priznak, instr} × 3], e3 {otvety {номер ситуации: знак}, zapros}, smena — показана ли,
     nahodki [{gip — номер гипотезы, chto, gde, uver 1–3, priznaki [строки], tyozka}],
     verdikty [id вердикта × 3], profil, probel, e6 {prochitano, podarok, dokaz [номер, номер], sohraneno}} */
(function () {
'use strict';
var T = window.TEKST, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;
var S = null;
/* Темп печати, мс: шаг по буквам, пауза перед вводом (не меньше 3 с — решение сверки) */
var TEMP = { bukvy: 3, shag: 25, pauza: 3000 };
var pechat = { tajmer: null, uzel: null, ves: '', posle: null };
/* Оператор в запросе: кавычки, минус, site:, плюс, восклицательный знак — по справке Яндекса */
var OPERATOR = /"[^"]+"|(^|\s)-\S|site:\S|(^|\s)\+\S|(^|\s)!\S/;

/* ===== Нижний слой: данные ===== */

// podstavit: шаблон «… {imya} …» → строка с данными
function podstavit(shablon, dannye) {
  var stroka = shablon;
  Object.keys(dannye || {}).forEach(function (k) { stroka = stroka.split('{' + k + '}').join(String(dannye[k])); });
  return stroka;
}

// peremeshat: номера 0..n−1 в случайном порядке
function peremeshat(n) {
  var spisok = [];
  for (var i = 0; i < n; i++) { spisok.splice(Math.floor(Math.random() * (i + 1)), 0, i); }
  return spisok;
}

// pustyeGipotezy: три пустые гипотезы
function pustyeGipotezy() {
  var g = [0, 1, 2].map(() => ({ g: '', priznak: '', instr: '' }));
  return g;
}

// novoeSostoyanie: начало смены
function novoeSostoyanie() {
  var s = { ekran: 'vhod', para: '', nachalo: {}, soob: {}, strannoe: 0, smena: false, nahodki: [], profil: '', probel: '' };
  s.e1 = { prochitano: false, soglasie: '', shum: '', glaz: '' };
  s.plan = { poryadok: peremeshat(T.e2.shagi.length), sobrano: [], prinyat: false };
  s.gipotezy = pustyeGipotezy();
  s.e3 = { otvety: {}, zapros: '' };
  s.verdikty = ['', '', ''];
  s.e6 = { prochitano: false, podarok: '', dokaz: ['', ''], sohraneno: false };
  return s;
}

// sohranit: состояние в память браузера
function sohranit() {
  Slova.sohranit(T.klyuch, S);
  return S;
}

// zapolneno: в строке есть хотя бы 3 знака, кроме пробелов
function zapolneno(stroka) {
  var da = String(stroka || '').trim().length >= 3;
  return da;
}

// domen: сайт из ссылки (без www); не ссылка — сама строка
function domen(ssylka) {
  var d = String(ssylka || '').trim().toLowerCase();
  d = d.replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').split('/')[0];
  return d;
}

/* ===== Нижний слой: экран и печать ===== */

// chast: часть экрана id (.telo, .otklik, .dalshe-mesto)
function chast(id, klass) {
  var uzel = el(id).querySelector('.' + klass);
  return uzel;
}

// stroka: строка терминала
function stroka(tekst, klass) {
  var uzel = sozdat('div', 'stroka ' + (klass || ''), tekst);
  return uzel;
}

// polozhit: новый элемент сразу внутрь родителя
function polozhit(roditel, uzel) {
  roditel.appendChild(uzel);
  return uzel;
}

// ostanovitPechat: бросить недопечатанное (уход с экрана)
function ostanovitPechat() {
  clearInterval(pechat.tajmer);
  pechat.tajmer = null;
  return pechat;
}

// dopechatat: текст целиком, пауза перед вводом, потом posle
function dopechatat() {
  var posle = pechat.posle;
  ostanovitPechat();
  pechat.uzel.textContent = pechat.ves;
  pechat.posle = null;
  if (posle) { setTimeout(posle, TEMP.pauza); }
  return posle;
}

// shagPechati: ещё несколько букв; кончились — допечатать
function shagPechati() {
  var n = pechat.uzel.textContent.length + TEMP.bukvy;
  pechat.uzel.textContent = pechat.ves.slice(0, n);
  if (n >= pechat.ves.length) { dopechatat(); }
  return n;
}

// pechatat: строки появляются по буквам (щелчок — сразу целиком); prochitano — сразу, без паузы
function pechatat(uzel, stroki, prochitano, posle) {
  ostanovitPechat();
  pechat.uzel = uzel; pechat.ves = stroki.join('\n'); pechat.posle = posle;
  uzel.textContent = '';
  uzel.addEventListener('click', function () { if (pechat.tajmer && pechat.uzel === uzel) { dopechatat(); } });
  if (prochitano) { uzel.textContent = pechat.ves; pechat.posle = null; posle(); }
  if (!prochitano) { pechat.tajmer = setInterval(shagPechati, TEMP.shag); }
  return uzel;
}

/* ===== Средний слой: поля ввода ===== */

// pole: подпись и поле; ввод пишет в состояние (zapisat) и обновляет ответы терминала
function pole(podpis, znachenie, zapisat, primer) {
  var blok = sozdat('label', 'pole');
  var vvod = sozdat('input');
  polozhit(blok, sozdat('span', 'podpis', podpis));
  vvod.value = znachenie || ''; vvod.placeholder = primer || ''; vvod.spellcheck = false;
  vvod.addEventListener('input', function () { zapisat(vvod.value); sohranit(); obnovit(); });
  polozhit(blok, vvod);
  return blok;
}

// vybor: выпадающий список [{znachenie, tekst}]; выбор пишет в состояние
function vybor(podpis, varianty, znachenie, zapisat) {
  var blok = sozdat('label', 'pole');
  var spisok = sozdat('select');
  polozhit(blok, sozdat('span', 'podpis', podpis));
  varianty.forEach(function (v) { var o = polozhit(spisok, sozdat('option', '', v.tekst)); o.value = v.znachenie; });
  spisok.value = znachenie;
  spisok.addEventListener('change', function () { zapisat(spisok.value); sohranit(); obnovit(); });
  polozhit(blok, spisok);
  return blok;
}

// skazat: ответ терминала на действие пары — первой строкой в .otklik открытого экрана
function skazat(tekst, klass) {
  S.soob[S.ekran] = { tekst: tekst, klass: klass || '' };
  sohranit();
  obnovit();
  return tekst;
}

/* ===== Средний слой: проверки экранов (только данные пары) ===== */

// shumVeren: число от 0 до 10
function shumVeren() {
  var n = String(S.e1.shum).trim();
  var da = /^\d{1,2}$/.test(n) && Number(n) <= 10;
  return da;
}

// soglasieDa: пара ввела «да»
function soglasieDa() {
  var da = S.e1.soglasie.trim().toUpperCase() === 'ДА';
  return da;
}

// gipotezyGotovy: у всех трёх гипотез заполнены три поля
function gipotezyGotovy() {
  var da = S.gipotezy.every((g) => zapolneno(g.g) && zapolneno(g.priznak) && zapolneno(g.instr));
  return da;
}

// situaciiReshenyVse: все ситуации экрана 3 решены верно
function situaciiReshenyVse() {
  var da = T.e3.situacii.every((s, i) => S.e3.otvety[i] === s.verno);
  return da;
}

// estOperator: в запросе есть оператор из справки
function estOperator(zapros) {
  var da = OPERATOR.test(String(zapros || ''));
  return da;
}

// istochniki: разные сайты находок гипотезы g без пометки «тёзка?»
function istochniki(g) {
  var sajty = [];
  S.nahodki.forEach(function (n) { if (n.gip === g && !n.tyozka && !n.pusto && sajty.indexOf(domen(n.gde)) < 0) { sajty.push(domen(n.gde)); } });
  return sajty.length;
}

// nahodkiGipotezy: сколько записей у гипотезы g — находок (pusto = false) или пустых следов (pusto = true)
function nahodkiGipotezy(g, pusto) {
  var n = S.nahodki.filter((h) => h.gip === g && !!h.pusto === pusto).length;
  return n;
}

// GOTOVO: можно ли дальше с экрана
var GOTOVO = {
  vhod: () => !!S.para,
  e1: () => soglasieDa() && shumVeren() && zapolneno(S.e1.glaz),
  e2: () => S.plan.prinyat && gipotezyGotovy(),
  e3: () => situaciiReshenyVse() && estOperator(S.e3.zapros),
  e4: () => S.nahodki.length >= T.e4.min,
  e5: () => S.verdikty.every(Boolean) && zapolneno(S.profil) && zapolneno(S.probel),
  e6: () => S.e6.sohraneno
};

/* ===== Средний слой: ответы терминала по экранам ===== */

// otvet: строка ответа терминала {tekst, klass}
function otvet(tekst, klass) {
  var o = { tekst: tekst, klass: klass };
  return o;
}

// otklikE1: штамп допуска и шум пробного запроса
function otklikE1() {
  var stroki = [];
  if (soglasieDa()) { stroki.push(otvet('[ ' + T.e1.shtamp + ' ]', 'shtamp')); }
  if (shumVeren()) { stroki.push(otvet(podstavit(T.e1.shum, { n: Number(S.e1.shum) }), 'dannye')); }
  return stroki;
}

// otklikE3: запрос без оператора
function otklikE3() {
  var stroki = [];
  if (zapolneno(S.e3.zapros) && !estOperator(S.e3.zapros)) { stroki.push(otvet(T.e3.bezOperatora, 'otkaz')); }
  if (estOperator(S.e3.zapros)) { stroki.push(otvet(T.e3.zapisan, 'dannye')); }
  return stroki;
}

// OTKLIK: ответы терминала, которые зависят от введённого
var OTKLIK = { e1: otklikE1, e3: otklikE3 };

// obnovit: ответы терминала и кнопка «дальше» открытого экрана
function obnovit() {
  var id = S.ekran, mesto = chast(id, 'otklik'), knopka = chast(id, 'dalshe-mesto').querySelector('button');
  var stroki = (OTKLIK[id] ? OTKLIK[id]() : []).slice();
  if (S.soob[id]) { stroki.unshift(S.soob[id]); }
  mesto.textContent = '';
  stroki.forEach(function (s) { polozhit(mesto, stroka(s.tekst, s.klass)); });
  if (knopka) { knopka.disabled = !GOTOVO[id](); }
  return id;
}

/* ===== Верхний слой: экраны ===== */

// dalshe: кнопка перехода на следующий экран
function dalshe(id, tekst) {
  var ids = Slova.idEkranov(T.ekrany), sled = ids[ids.indexOf(id) + 1];
  var mesto = chast(id, 'dalshe-mesto');
  mesto.textContent = '';
  if (sled) { polozhit(mesto, Slova.knopkaDalshe('▶ ' + tekst, GOTOVO[id](), function () { pokazatEkran(sled); })); }
  return sled;
}

// postroitVhod: заставка — номер пары, начать или продолжить, новая смена
function postroitVhod(telo) {
  polozhit(telo, sozdat('h1', '', T.vhod.zagolovok));
  T.vhod.stroki.forEach(function (s) { polozhit(telo, stroka('> ' + s)); });
  polozhit(telo, vybor(T.vhod.vopros, [{ znachenie: '', tekst: '—' }].concat(T.vhod.pary.map((p) => ({ znachenie: p, tekst: p }))),
    S.para, function (v) { S.para = v; }));
  if (S.nahodki.length || S.e1.prochitano) { polozhit(telo, Slova.knopka(T.vhod.zanovo, novayaSmena, 'tiho')); }
  dalshe('vhod', S.e1.prochitano ? T.vhod.prodolzhit : T.vhod.start);
  return telo;
}

// postroitE1: брифинг и правила печатаются, потом — согласие и пробный запрос
function postroitE1(telo) {
  var brif = polozhit(telo, sozdat('pre', 'brif'));
  var stroki = T.e1.brifing.concat(['', 'ПРАВИЛА КУРСА:'], T.e1.pravila.map((p, i) => (i + 1) + '. ' + p));
  var vvod = polozhit(telo, sozdat('div', 'vvod'));
  vvod.hidden = true;
  polozhit(vvod, pole(T.e1.soglasie, S.e1.soglasie, function (v) { S.e1.soglasie = v; }, 'ДА'));
  polozhit(vvod, stroka(T.e1.proba, 'zadanie'));
  polozhit(vvod, pole(T.e1.sprosShum, S.e1.shum, function (v) { S.e1.shum = v; }, '0–10'));
  polozhit(vvod, pole(T.e1.sprosGlaz, S.e1.glaz, function (v) { S.e1.glaz = v; }));
  pechatat(brif, stroki, S.e1.prochitano, function () { vvod.hidden = false; S.e1.prochitano = true; sohranit(); });
  dalshe('e1', T.e1.dalshe);
  return telo;
}

// vzyatShag: на место m — шаг n; тот — встаёт и терминал называет его; рано — объясняет почему, собранное остаётся
function vzyatShag(n) {
  var m = S.plan.sobrano.length, verno = n === m;
  if (verno) { S.plan.sobrano.push(n); }
  S.plan.prinyat = S.plan.sobrano.length === T.e2.shagi.length;
  if (verno && !S.plan.prinyat) { skazat(podstavit(T.e2.verno, { m: m + 1, tekst: T.e2.shagi[n].tekst }), 'dannye'); }
  if (S.plan.prinyat) { skazat(T.e2.plan_prinyat, 'dannye'); }
  if (!verno) { skazat(podstavit(T.e2.rano, { pochemu: T.e2.shagi[n].rano }), 'otkaz'); }
  pokazatEkran('e2');
  return verno;
}

// spisokPlana: собранные шаги нумерованным списком; план целиком — и правило нуля
function spisokPlana(roditel) {
  var spisok = polozhit(roditel, sozdat('ol', 'plan'));
  S.plan.sobrano.forEach((n) => polozhit(spisok, sozdat('li', '', T.e2.shagi[n].tekst)));
  if (S.plan.prinyat) { polozhit(roditel, stroka(T.e2.nol, 'zadanie')); }
  return spisok;
}

// postroitPlan: вступление, собранное, вопрос места и оставшиеся шаги кнопками
function postroitPlan(telo) {
  T.e2.vvod.forEach((s) => polozhit(telo, stroka('> ' + s)));
  spisokPlana(telo);
  var m = S.plan.sobrano.length;
  if (!S.plan.prinyat) { polozhit(telo, stroka(podstavit(T.e2.mesto, { m: m + 1, vopros: T.e2.shagi[m].vopros }), 'zadanie')); }
  var ostalos = polozhit(telo, sozdat('div', 'shagi'));
  S.plan.poryadok.filter((n) => S.plan.sobrano.indexOf(n) < 0).forEach((n) => polozhit(ostalos, knopkaShaga(n)));
  return telo;
}

// knopkaShaga: кнопка шага плана n
function knopkaShaga(n) {
  var b = Slova.knopka(T.e2.shagi[n].tekst, function () { vzyatShag(n); }, 'shag');
  return b;
}

// pokazatPlan: план курса в окне — с любого экрана после экрана 2
function pokazatPlan() {
  var stroki = S.plan.prinyat ? T.e2.shagi.map((s, i) => (i + 1) + '. ' + s.tekst).concat(['', T.e2.nol]) : [T.e2.vvod[0]];
  el('okno-tekst').textContent = stroki.join('\n');
  el('okno').hidden = false;
  return stroki;
}

// postroitGipotezy: три строки «гипотеза → признак → инструмент»
function postroitGipotezy(telo) {
  polozhit(telo, stroka(T.e2.zagolovokGip, 'zadanie'));
  S.gipotezy.forEach((g, i) => ryadGipotezy(telo, g, i));
  return telo;
}

// polePolya: поле гипотезы g по описанию p {id, podpis, primer}
function polePolya(g, p) {
  var blok = pole(p.podpis, g[p.id], function (v) { g[p.id] = v; }, p.primer);
  return blok;
}

// ryadGipotezy: гипотеза i — три поля
function ryadGipotezy(telo, g, i) {
  var ryad = polozhit(telo, sozdat('fieldset', 'gipoteza'));
  polozhit(ryad, sozdat('legend', '', 'H' + (i + 1)));
  T.e2.polya.forEach((p) => polozhit(ryad, polePolya(g, p)));
  return ryad;
}

// postroitE2: план, после его принятия — гипотезы
function postroitE2(telo) {
  postroitPlan(telo);
  if (S.plan.prinyat) { postroitGipotezy(telo); }
  dalshe('e2', T.e2.dalshe);
  return telo;
}

// otvetitSituacii: выбор оператора к ситуации i
function otvetitSituacii(i, znak) {
  var op = T.e3.operatory.filter((o) => o.znak === znak)[0];
  var verno = znak === T.e3.situacii[i].verno;
  if (verno) { S.e3.otvety[i] = znak; }
  skazat(verno ? T.e3.verno : podstavit(T.e3.neverno, { chto: op.chto }), verno ? 'dannye' : 'otkaz');
  pokazatEkran('e3');
  return verno;
}

// postroitSituaciyu: ситуация и кнопки операторов в случайном порядке; решена — только ответ
function postroitSituaciyu(roditel, s, i) {
  var blok = polozhit(roditel, sozdat('div', 'situaciya'));
  polozhit(blok, stroka((i + 1) + '. ' + s.tekst));
  if (S.e3.otvety[i]) { polozhit(blok, stroka('→ ' + S.e3.otvety[i], 'dannye')); }
  if (!S.e3.otvety[i]) { peremeshat(T.e3.operatory.length).forEach((n) => polozhit(blok, knopkaZnaka(i, T.e3.operatory[n].znak))); }
  return blok;
}

// knopkaZnaka: кнопка оператора z к ситуации i
function knopkaZnaka(i, z) {
  var b = Slova.knopka(z, function () { otvetitSituacii(i, z); }, 'znak');
  return b;
}

// postroitE3: справка операторов, ситуации, запрос пары
function postroitE3(telo) {
  polozhit(telo, stroka(T.e3.zagolovok, 'zadanie'));
  var tablica = polozhit(telo, sozdat('table', 'operatory'));
  T.e3.operatory.forEach(function (o) { var r = polozhit(tablica, sozdat('tr')); polozhit(r, sozdat('th', '', o.znak)); polozhit(r, sozdat('td', '', o.chto)); polozhit(r, sozdat('td', 'primer', o.primer)); });
  polozhit(telo, stroka(T.e3.zagolovokSit, 'zadanie'));
  T.e3.situacii.forEach(function (s, i) { postroitSituaciyu(telo, s, i); });
  polozhit(telo, pole(T.e3.zadanie, S.e3.zapros, function (v) { S.e3.zapros = v; }));
  dalshe('e3', T.e3.dalshe);
  return telo;
}

// chernovik: поля новой записи карточки (живёт до «внести»)
var chernovik = { gip: '0', chto: '', gde: '', uver: '2', priznaki: [], da: '' };

// proveritZapis: причина отказа или '' — запись годится; pusto — пустой след: нужен только запрос и «ДА»
function proveritZapis(z, pusto) {
  var prichina = '';
  if (z.da.trim().toUpperCase() !== 'ДА') { prichina = T.e4.nuzhnoDa; }
  if (!zapolneno(z.gde)) { prichina = pusto ? T.e4.nuzhenZapros : T.e4.nuzhnaSsylka; }
  if (!pusto && !zapolneno(z.chto)) { prichina = T.e4.nuzhnoChto; }
  return prichina;
}

// otvetNaZapis: что сказать о внесённой записи
function otvetNaZapis(zapis) {
  var o = otvet(podstavit(T.e4.vnesena, { n: S.nahodki.length }), 'dannye');
  if (zapis.tyozka) { o = otvet(T.e4.tyozka, 'otkaz'); }
  if (zapis.pusto) { o = otvet(podstavit(T.e4.pustoVneseno, { n: S.nahodki.length }), 'zadanie'); }
  return o;
}

// zapisIzChernovika: черновик → запись карточки; без признаков — «тёзка?»; pusto — пустой след
function zapisIzChernovika(pusto) {
  var z = { gip: Number(chernovik.gip), chto: chernovik.chto.trim(), gde: chernovik.gde.trim(), uver: Number(chernovik.uver), priznaki: chernovik.priznaki.slice(), tyozka: !pusto && !chernovik.priznaki.length, pusto: !!pusto };
  if (pusto) { z.chto = T.e4.pustoChto; z.uver = 0; z.priznaki = []; }
  return z;
}

// vnestiZapis: черновик → карточка (pusto — «ничего не нашли» по запросу из поля «где»)
function vnestiZapis(pusto) {
  var prichina = proveritZapis(chernovik, pusto === true);
  var zapis = zapisIzChernovika(pusto === true);
  if (!prichina) { S.nahodki.push(zapis); chernovik = { gip: chernovik.gip, chto: '', gde: '', uver: '2', priznaki: [], da: '' }; }
  if (prichina) { skazat(prichina, 'otkaz'); }
  if (!prichina) { skazat(otvetNaZapis(zapis).tekst, otvetNaZapis(zapis).klass); }
  pokazatEkran('e4');
  return prichina;
}

// galochkiPriznakov: город, профессия, школа — флажки черновика
function galochkiPriznakov(roditel) {
  var blok = polozhit(roditel, sozdat('div', 'priznaki'));
  polozhit(blok, sozdat('span', 'podpis', T.e4.priznakiZag));
  T.e4.priznaki.forEach(function (p) {
    var metka = polozhit(blok, sozdat('label', 'galochka')), g = polozhit(metka, sozdat('input'));
    g.type = 'checkbox'; g.checked = chernovik.priznaki.indexOf(p) >= 0;
    g.addEventListener('change', function () { chernovik.priznaki = chernovik.priznaki.filter((x) => x !== p).concat(g.checked ? [p] : []); });
    polozhit(metka, document.createTextNode(' ' + p));
  });
  return blok;
}

// formaZapisi: поля новой записи карточки
function formaZapisi(roditel) {
  var forma = polozhit(roditel, sozdat('fieldset', 'forma'));
  var gip = S.gipotezy.map((g, i) => ({ znachenie: String(i), tekst: 'H' + (i + 1) + ': ' + g.g }));
  var uver = T.e4.uverennost.map((u, i) => ({ znachenie: String(i + 1), tekst: u }));
  polozhit(forma, vybor(T.e4.polya.gip, gip, chernovik.gip, function (v) { chernovik.gip = v; }));
  polozhit(forma, pole(T.e4.polya.chto, chernovik.chto, function (v) { chernovik.chto = v; }));
  polozhit(forma, pole(T.e4.polya.gde, chernovik.gde, function (v) { chernovik.gde = v; }, 'https://…'));
  polozhit(forma, vybor(T.e4.polya.uver, uver, chernovik.uver, function (v) { chernovik.uver = v; }));
  galochkiPriznakov(forma);
  polozhit(forma, pole(T.e4.podtv, chernovik.da, function (v) { chernovik.da = v; }, 'ДА'));
  polozhit(forma, Slova.knopka(T.e4.dobavit, function () { vnestiZapis(false); }, 'glav'));
  polozhit(forma, stroka(T.e4.pustoPodpis, 'tusk'));
  polozhit(forma, Slova.knopka(T.e4.pusto, function () { vnestiZapis(true); }, 'tiho'));
  return forma;
}

// strokaNahodki: запись карточки одной строкой
function strokaNahodki(n, i) {
  var tekst = '#' + (i + 1) + ' H' + (n.gip + 1) + ' · ' + n.chto + ' · ' + n.gde;
  if (!n.pusto) { tekst += ' · ' + n.uver + '/3' + (n.tyozka ? ' · ТЁЗКА?' : ' · ' + n.priznaki.join(', ')); }
  return tekst;
}

// postroitKartochku: записи карточки и показ «как видит машина»
function postroitKartochku(telo) {
  var spisok = polozhit(telo, sozdat('div', 'kartochka'));
  S.nahodki.forEach(function (n, i) { polozhit(spisok, stroka(strokaNahodki(n, i), n.tyozka ? 'otkaz' : '')); });
  var json = polozhit(telo, sozdat('pre', 'json'));
  json.hidden = true;
  json.textContent = T.e4.mashinaPodpis + '\n' + JSON.stringify(S.nahodki, null, 1);
  polozhit(telo, Slova.knopka(T.e4.mashina, function () { json.hidden = !json.hidden; }, 'tiho'));
  return spisok;
}

// postroitE4: смена ролей (один раз), форма записи, карточка
function postroitE4(telo) {
  if (!S.smena) { S.smena = true; sohranit(); }
  polozhit(telo, stroka(T.smena, 'smena'));
  polozhit(telo, stroka(podstavit(T.e4.zagolovok, { n: T.e4.min }), 'zadanie'));
  formaZapisi(telo);
  postroitKartochku(telo);
  dalshe('e4', T.e4.dalshe);
  return telo;
}

// vynestiVerdikt: вердикт по гипотезе g; «подтверждаем» — только при двух источниках
function vynestiVerdikt(g, id) {
  var s = istochniki(g), otkaz = id === 'da' && s < 2;
  if (!otkaz) { S.verdikty[g] = id; }
  skazat(otkaz ? podstavit(T.e5.otkaz, { s: s }) : T.e5.prinyat, otkaz ? 'otkaz' : 'dannye');
  pokazatEkran('e5');
  return !otkaz;
}

// postroitVerdikt: гипотеза, данные по ней, три вердикта
function postroitVerdikt(telo, g, i) {
  var blok = polozhit(telo, sozdat('div', 'verdikt'));
  polozhit(blok, stroka('H' + (i + 1) + ': ' + g.g, 'zadanie'));
  polozhit(blok, stroka(podstavit(T.e5.dannye, { n: nahodkiGipotezy(i, false), p: nahodkiGipotezy(i, true), s: istochniki(i) }), 'dannye'));
  T.e5.verdikty.forEach(function (v) { polozhit(blok, Slova.knopka(v.tekst, function () { vynestiVerdikt(i, v.id); }, S.verdikty[i] === v.id ? 'znak vybran' : 'znak')); });
  return blok;
}

// postroitE5: вердикты по трём гипотезам, профиль и пробел
function postroitE5(telo) {
  polozhit(telo, stroka(T.e5.zagolovok, 'zadanie'));
  S.gipotezy.forEach(function (g, i) { postroitVerdikt(telo, g, i); });
  polozhit(telo, pole(T.e5.profil, S.profil, function (v) { S.profil = v; }, 'ОБЪЕКТ — ЧЕЛОВЕК, КОТОРЫЙ …'));
  polozhit(telo, pole(T.e5.probel, S.probel, function (v) { S.probel = v; }));
  dalshe('e5', T.e5.dalshe);
  return telo;
}

// nazvanieVerdikta: id вердикта → слово
function nazvanieVerdikta(id) {
  var v = T.e5.verdikty.filter((x) => x.id === id)[0];
  return v ? v.tekst : '—';
}

// strokiDosye: досье пары строками (печать и файл)
function strokiDosye() {
  var stroki = [podstavit(T.e6.shapka, { para: S.para || '?' }), ''];
  S.gipotezy.forEach(function (g, i) { stroki.push('H' + (i + 1) + ': ' + g.g + ' — ' + nazvanieVerdikta(S.verdikty[i])); });
  stroki.push('');
  S.nahodki.forEach(function (n, i) { stroki.push(strokaNahodki(n, i)); });
  stroki.push('', 'ПРОФИЛЬ: ' + S.profil, 'ПРОБЕЛ: ' + S.probel);
  return stroki;
}

// dokazatelstvaRazny: выбраны два разных доказательства
function dokazatelstvaRazny() {
  var d = S.e6.dokaz;
  var da = d[0] !== '' && d[1] !== '' && d[0] !== d[1];
  return da;
}

// strokaDokaza: доказательство k (номер находки n) строкой файла
function strokaDokaza(n, k) {
  var nahodka = S.nahodki[n];
  var tekst = podstavit(T.e6.dokaz, { n: k + 1 }) + ' ' + (nahodka ? strokaNahodki(nahodka, Number(n)) : '');
  return tekst;
}

// skachat: текст файлом с именем imya
function skachat(stroki, imya) {
  var a = sozdat('a');
  a.href = URL.createObjectURL(new Blob([stroki.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
  a.download = imya;
  a.click();
  return imya;
}

// sohranitFajlom: досье, подарок и доказательства — текстовым файлом на компьютер
function sohranitFajlom() {
  var ok = zapolneno(S.e6.podarok) && dokazatelstvaRazny();
  var stroki = strokiDosye().concat(['', T.e6.podarok + ' ' + S.e6.podarok], S.e6.dokaz.map(strokaDokaza));
  if (ok) { skachat(stroki, podstavit(T.e6.imyaFajla, { para: S.para || '0' })); S.e6.sohraneno = true; }
  skazat(ok ? T.e6.zakryto : T.e6.nuzhnyDva, ok ? 'shtamp' : 'otkaz');
  pokazatEkran('e6');
  return ok;
}

// formaPodarka: подарок, два доказательства, сохранить; после сохранения — финал и ★
function formaPodarka(roditel) {
  var forma = polozhit(roditel, sozdat('fieldset', 'forma'));
  var varianty = [{ znachenie: '', tekst: '—' }].concat(S.nahodki.map((n, i) => ({ znachenie: String(i), tekst: strokaNahodki(n, i) })));
  polozhit(forma, pole(T.e6.podarok, S.e6.podarok, function (v) { S.e6.podarok = v; }));
  [0, 1].forEach(function (k) { polozhit(forma, vybor(podstavit(T.e6.dokaz, { n: k + 1 }), varianty, S.e6.dokaz[k], function (v) { S.e6.dokaz[k] = v; })); });
  polozhit(forma, Slova.knopka(T.e6.sohranit, sohranitFajlom, 'glav'));
  if (S.e6.sohraneno) { polozhit(roditel, stroka(T.e6.final, 'zadanie')); polozhit(roditel, stroka(T.e6.zvezda, 'zvezda')); }
  return forma;
}

// postroitE6: досье печатается, потом — подарок
function postroitE6(telo) {
  var dosye = polozhit(telo, sozdat('pre', 'brif dosye'));
  var nizh = polozhit(telo, sozdat('div', 'vvod'));
  nizh.hidden = true;
  formaPodarka(nizh);
  pechatat(dosye, strokiDosye(), S.e6.prochitano, function () { nizh.hidden = false; S.e6.prochitano = true; sohranit(); });
  dalshe('e6', '');
  return telo;
}

// STROIT: построить экран по id
var STROIT = { vhod: postroitVhod, e1: postroitE1, e2: postroitE2, e3: postroitE3, e4: postroitE4, e5: postroitE5, e6: postroitE6 };

/* ===== Верхний слой: строка состояния ===== */

// vremyaStrokoj: секунды → «м:сс» (перебор — «+м:сс»)
function vremyaStrokoj(sek) {
  var s = Math.abs(Math.round(sek));
  var tekst = (sek < 0 ? '+' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  return tekst;
}

// obnovitStatus: пара, экран, время на экран, роли, счёт «странного»
function obnovitStatus() {
  var n = Slova.idEkranov(T.ekrany).indexOf(S.ekran), ostalos = T.minutNaEkran * 60 - (Date.now() - (S.nachalo[S.ekran] || Date.now())) / 1000;
  el('st-para').textContent = T.status.para + ' ' + (S.para || '—');
  el('st-ekran').textContent = T.status.ekran + ' ' + n + '/6';
  el('st-vremya').textContent = n > 0 ? T.status.vremya + ' ' + vremyaStrokoj(ostalos) : '';
  el('st-vremya').classList.toggle('perebor', ostalos < 0);
  el('st-roli').textContent = S.smena ? T.roli.pomenyalis : T.roli.operator + ' ⌨ · ' + T.roli.shturman + ' ✎';
  el('st-strannoe').textContent = T.strannoe.knopka + (S.strannoe ? ' (' + S.strannoe + ')' : '');
  return ostalos;
}

// otmetitStrannoe: пара нашла странное — счёт и окно с правилом
function otmetitStrannoe() {
  S.strannoe += 1;
  sohranit();
  el('okno-tekst').textContent = T.strannoe.soobshchenie;
  el('okno').hidden = false;
  obnovitStatus();
  return S.strannoe;
}

/* ===== Верхний слой: урок ===== */

// pokazatEkran: открыть экран id — построить заново, отметить время входа, сохранить
function pokazatEkran(id) {
  ostanovitPechat();
  if (S.ekran !== id) { S.soob[id] = null; }
  S.ekran = id;
  if (!S.nachalo[id]) { S.nachalo[id] = Date.now(); }
  Slova.pokazatOdin(Slova.idEkranov(T.ekrany), id);
  chast(id, 'telo').textContent = '';
  STROIT[id](chast(id, 'telo'));
  obnovit(); obnovitStatus(); sohranit();
  window.scrollTo(0, 0);
  return id;
}

// novayaSmena: следующая пара — всё с начала
function novayaSmena() {
  S = Slova.zanovo(T.klyuch, novoeSostoyanie);
  chernovik = { gip: '0', chto: '', gde: '', uver: '2', priznaki: [], da: '' };
  pokazatEkran('vhod');
  return S;
}

// ZAPOLNIT: данные по умолчанию для экранов, пропущенных через меню Ctrl+Alt+M
var ZAPOLNIT = {
  vhod: function () { S.para = S.para || '1'; },
  e1: function () { S.e1 = { prochitano: true, soglasie: 'ДА', shum: '2', glaz: 'МНОГО ТЁЗОК' }; },
  e2: function () { S.plan.sobrano = T.e2.shagi.map((s, i) => i); S.plan.prinyat = true; S.gipotezy = [0, 1, 2].map((i) => ({ g: 'ГИПОТЕЗА ' + (i + 1), priznak: 'ПИШЕТ ОБ ЭТОМ', instr: 'ЗАПРОС + "…"' })); },
  e3: function () { T.e3.situacii.forEach(function (s, i) { S.e3.otvety[i] = s.verno; }); S.e3.zapros = '"ИМЯ ФАМИЛИЯ" учитель'; },
  e4: function () { S.smena = true; S.nahodki = [{ gip: 0, chto: 'ПРИМЕР 1', gde: 'https://a.example/1', uver: 2, priznaki: ['ГОРОД'], tyozka: false }, { gip: 0, chto: 'ПРИМЕР 2', gde: 'https://b.example/2', uver: 3, priznaki: ['ПРОФЕССИЯ'], tyozka: false }]; },
  e5: function () { S.verdikty = ['da', 'malo', 'malo']; S.profil = 'ОБЪЕКТ — ЧЕЛОВЕК, КОТОРЫЙ …'; S.probel = 'НЕ ЗНАЕМ …'; }
};

// knopkiStranicy: «странное», закрыть окно, часы на экран
function knopkiStranicy() {
  el('st-strannoe').addEventListener('click', otmetitStrannoe);
  el('st-plan').textContent = T.e2.planKnopka;
  el('st-plan').addEventListener('click', pokazatPlan);
  el('okno-zakryt').addEventListener('click', function () { el('okno').hidden = true; });
  setInterval(obnovitStatus, 1000);
  return S;
}

S = Slova.zapustitPrilozhenie({
  klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: (s) => !!s.ekran && !!s.plan && s.plan.sobrano.every((n, i) => n === i),
  knopki: knopkiStranicy,
  menu: function () { return { ekrany: T.ekrany, perejti: pokazatEkran, tekushchij: () => Slova.tekushchijEkran(S), gotov: (id) => GOTOVO[id](), zapolnit: ZAPOLNIT }; },
  pokazat: function (s) { S = s; pokazatEkran(s.ekran); }
});
})();
