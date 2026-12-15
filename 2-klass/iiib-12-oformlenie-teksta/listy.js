/* ===== Печатные листы и конспект учителя — урок «Оформление текста» (2 класс) =====
   Код «по-фортовски». Тексты — tekst.js; общие слова — lib/slova/slova.js (Slova.el, Slova.sozdat,
   Slova.knopkaPechati, Slova.narisovatKonspekt). Страница выбирается атрибутом <body data-list="…">:
   list (станции + клавиатура), otkrytka (открытки + заказы гостей), uchitel (конспект учителя).
*/
'use strict';

/* ---------- нижний слой ---------- */

// sozdat: новый элемент с классом и текстом (слово Slova.sozdat)
function sozdat(teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  return uzel;
}

// spisok: список строк в элемент ol или ul
function spisok(teg, klass, stroki) {
  var s = sozdat(teg, klass);
  stroki.forEach(function (t) { s.append(sozdat('li', '', t)); });
  return s;
}

// list: лист A4 с заголовком
function list(klass, zagolovok) {
  var l = sozdat('section', 'list ' + klass);
  if (zagolovok) { l.append(sozdat('h1', '', zagolovok)); }
  return l;
}

// mesto: куда собирать листы страницы (сначала очистить)
function mesto() {
  var m = Slova.el('listy');
  m.textContent = '';
  return m;
}

/* ---------- средний слой: лицо листа — станции ---------- */

// stanciya: станция маршрута — номер, значок, название, дело, квадрат для галочки
function stanciya(st) {
  var s = sozdat('div', 'stanciya' + (st.vedet ? ' vedet' : ''));
  s.append(sozdat('span', 'nomer-st', String(st.nomer)), sozdat('span', 'znachok', st.znachok));
  var tekst = sozdat('div', 'opisanie');
  tekst.append(sozdat('b', '', st.nazvanie), sozdat('span', '', st.delo));
  s.append(tekst, sozdat('span', 'galochka'));
  return s;
}

// tekstNabora: текст для набора — строки как на экране и место для имени латиницей
function tekstNabora() {
  var n = TEKST.NABOR;
  var b = sozdat('div', 'nabor');
  b.append(sozdat('b', 'nabor-zag', n.zagolovok));
  n.stroki.forEach(function (t) { b.append(sozdat('p', 'nabor-stroka', t)); });
  b.append(sozdat('p', 'nabor-stroka imya-lat', '_ _ _ _ _ _  (' + n.imya + ')'));
  return b;
}

// liceLista: лицо — имя, маршрут из станций (после станции 3 — текст для набора), финиш
function liceLista() {
  var l = list('lice', 'Мой маршрут: приглашение');
  l.append(sozdat('p', 'imya-uchenika', 'Имя: ______________________'));
  var put = sozdat('div', 'marshrut');
  TEKST.STANCII.forEach(function (st) { put.append(stanciya(st)); if (st.nomer === 3) { put.append(tekstNabora()); } });
  l.append(put, sozdat('p', 'finish ramka', TEKST.STANCII_FINISH));
  return l;
}

/* ---------- средний слой: оборот листа — клавиатура и быстрые клавиши ---------- */

// nomerMemoslova: номер мемослова, в котором прячется буква (0 — нет)
function nomerMemoslova(b) {
  var nomer = 0;
  TEKST.MEMOSLOVA.forEach(function (m, i) { if (m.slovo.indexOf(b.toUpperCase()) >= 0) { nomer = i + 1; } });
  return nomer;
}

// klavishaKarty: клавиша — латиница красным, кириллица крупно, номер мемослова
function klavishaKarty(b) {
  var nomer = nomerMemoslova(b);
  var k = sozdat('div', 'klavisha memo' + nomer);
  k.append(sozdat('span', 'lat', TEKST.LATINICA[b]), sozdat('span', 'kir', b.toUpperCase()), sozdat('span', 'nomer', String(nomer)));
  return k;
}

// ryadKarty: ряд клавиатуры
function ryadKarty(bukvy, n) {
  var ryad = sozdat('div', 'ryad r' + n);
  bukvy.forEach(function (b) { ryad.append(klavishaKarty(b)); });
  return ryad;
}

// nizhnijRyad: нижний ряд — Win и Пробел
function nizhnijRyad() {
  var ryad = sozdat('div', 'ryad r3');
  ryad.append(sozdat('div', 'klavisha sluzhebnaya', 'Win'), sozdat('div', 'klavisha shirokaya', 'Пробел'));
  return ryad;
}

// legendaMemoslov: номер и мемослово — в две колонки
function legendaMemoslov() {
  var s = sozdat('div', 'memoslova');
  TEKST.MEMOSLOVA.forEach(function (m, i) { s.append(sozdat('b', 'memo' + (i + 1), (i + 1) + ' ' + m.slovo)); });
  return s;
}

// kartaKlaviatury: карта — ряды, нижний ряд, легенда
function kartaKlaviatury() {
  var karta = sozdat('div', 'klaviatura');
  TEKST.RYADY.forEach(function (bukvy, i) { karta.append(ryadKarty(bukvy, i + 1)); });
  karta.append(nizhnijRyad());
  return karta;
}

// oborotLista: оборот — карта клавиатуры, смена языка, конспект быстрых клавиш
function oborotLista() {
  var l = list('oborot', 'Карта клавиатуры');
  l.append(sozdat('p', 'shapka', TEKST.KARTA_PODPIS), kartaKlaviatury(), legendaMemoslov());
  l.append(sozdat('p', 'yazyk ramka', TEKST.YAZYK));
  var kon = sozdat('div', 'kon');
  kon.id = 'kon-klavishi';
  l.append(kon);
  return l;
}

/* ---------- средний слой: открытка и заказы гостей ---------- */

// otkrytka: открытка-заготовка A5 — флажки, заголовок, окно для вклейки, «Кому»
function otkrytka() {
  var o = sozdat('div', 'otkrytka');
  o.append(sozdat('div', 'flazhki'), sozdat('p', 'prazdnik', TEKST.OTKRYTKA.zagolovok));
  o.append(sozdat('div', 'okno', TEKST.OTKRYTKA.okno), sozdat('p', 'komu', TEKST.OTKRYTKA.komu + ' ____________________'));
  o.append(sozdat('span', 'shar shar1'), sozdat('span', 'shar shar2'), sozdat('span', 'shar shar3'));
  return o;
}

// listOtkrytok: лист A4 — две открытки и линия реза
function listOtkrytok() {
  var l = list('otkrytki');
  l.append(otkrytka(), sozdat('div', 'rez', '✂'), otkrytka());
  return l;
}

// kartochkaZakaza: заказ гостя — кто, что любит, что сделать
function kartochkaZakaza(z) {
  var k = sozdat('div', 'zakaz');
  k.append(sozdat('b', '', z.gost), sozdat('p', 'hochu', '«' + z.zakaz + '»'), sozdat('p', 'delo', TEKST.ZAKAZ_DELO));
  return k;
}

// listZakazov: лист A4 — 8 карточек заказов гостей
function listZakazov() {
  var l = list('zakazy', 'Заказ гостя');
  var setka = sozdat('div', 'setka-zakazov');
  TEKST.ZAKAZY.forEach(function (z) { setka.append(kartochkaZakaza(z)); });
  l.append(setka);
  return l;
}

/* ---------- средний слой: конспект учителя ---------- */

// strokaEtapa: строка таблицы этапов — №, этап, минуты, что делаю, что говорю
function strokaEtapa(e) {
  var tr = sozdat('tr');
  tr.append(sozdat('td', 'min', String(e.nomer)), sozdat('td', '', e.nazvanie), sozdat('td', 'min', e.min + ' мин'));
  tr.append(sozdat('td', '', e.delo), sozdat('td', 'replika', e.govoryu));
  return tr;
}

// tablicaEtapov: таблица этапов с итогом минут
function tablicaEtapov() {
  var t = sozdat('table', 'etapy');
  var shapka = sozdat('tr');
  ['№', 'Этап', 'Мин', 'Что делаю', 'Что говорю'].forEach(function (s) { shapka.append(sozdat('th', '', s)); });
  t.append(shapka);
  TEKST.ETAPY.forEach(function (e) { t.append(strokaEtapa(e)); });
  return t;
}

// summaMinut: сумма минут всех этапов
function summaMinut() {
  var s = 0;
  TEKST.ETAPY.forEach(function (e) { s = s + e.min; });
  return s;
}

// razdel: заголовок раздела и список
function razdel(zagolovok, stroki, teg) {
  var r = sozdat('div', 'razdel');
  r.append(sozdat('h2', '', zagolovok), spisok(teg || 'ul', '', stroki));
  return r;
}

// listUchitelya: конспект — шапка, этапы, заранее, жёстко, план Б, резерв
function listUchitelya() {
  var u = TEKST.UROK;
  var l = list('uchitel', u.tema + ' — конспект учителя');
  l.append(sozdat('p', 'shapka', u.kurs + ' · ' + u.klass + ' · ' + u.data + ' · до: «' + u['do'] + '», после: «' + u.posle + '»'));
  l.append(tablicaEtapov(), sozdat('p', 'itog', 'Итого: ' + summaMinut() + ' мин.'));
  l.append(razdel('Заранее (знак «?» — проверить на школьном ноутбуке)', TEKST.ZARANEE));
  l.append(razdel('Жёстко', TEKST.ZHESTKO), razdel('План Б — что резать, по порядку', TEKST.PLAN_B, 'ol'));
  l.append(razdel('Резерв для быстрых', TEKST.REZERV));
  return l;
}

/* ---------- верхний слой ---------- */

// sobratList: двусторонний лист — лицо и оборот, на обороте конспект быстрых клавиш
function sobratList() {
  mesto().append(liceLista(), oborotLista());
  Slova.narisovatKonspekt('kon-klavishi', TEKST.KONSPEKT_KLAVISHI, 2, 520);
}

// sobratOtkrytki: открытки или заказы — по нажатой кнопке панели
function sobratOtkrytki(chto) {
  var m = mesto();
  if (chto !== 'zakazy') { m.append(listOtkrytok()); }
  if (chto !== 'otkrytki') { m.append(listZakazov()); }
}

// nazhatVybor: нажатая кнопка панели — отметить и собрать её листы
function nazhatVybor(k) {
  document.querySelectorAll('.vybor').forEach(function (d) { d.setAttribute('aria-pressed', String(d === k)); });
  sobratOtkrytki(k.dataset.chto);
}

// vyborListov: кнопки панели «что печатать» на странице открыток
function vyborListov() {
  document.querySelectorAll('.vybor').forEach(function (k) { k.addEventListener('click', function () { nazhatVybor(k); }); });
}

// start: старт — собрать нужную страницу
function start() {
  var vid = document.body.dataset.list;
  Slova.knopkaPechati('k-pechat');
  if (vid === 'list') { sobratList(); }
  if (vid === 'otkrytka') { vyborListov(); sobratOtkrytki('vse'); }
  if (vid === 'uchitel') { mesto().append(listUchitelya()); }
}

start();
