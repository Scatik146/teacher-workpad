/* Тест слов lib/slova/slova.js без браузера: node lib/slova/test.cjs
   Строки «пример:» и «контрпример:» — те же, что в drakon-list.md. Код по-фортовски. */
'use strict';
var fs = require('fs');
var path = require('path');

// pereklyuchitKlass: classList.toggle у поддельного элемента
function pereklyuchitKlass(k, da) {
  this.vladelec.klassy[k] = !!da;
}

// estKlass: classList.contains у поддельного элемента
function estKlass(k) {
  var da = !!this.vladelec.klassy[k];
  return da;
}

// slushat: addEventListener у поддельного элемента
function slushat(sob, f) {
  this.slushateli[sob] = f;
}

// vlozhit: appendChild у поддельного элемента
function vlozhit(rebenok) {
  this.deti.push(rebenok);
  return rebenok;
}

// vstryahnutUzel: animate у поддельного элемента — запомнить, что встряхнули
function vstryahnutUzel(kadry, vremya) {
  this.vstryahnut += 1;
  return { kadry: kadry, vremya: vremya };
}

// uzel: поддельный элемент страницы — только то, что трогают слова
function uzel(teg) {
  var u = { tagName: teg, className: '', textContent: '', hidden: false, disabled: false, slushateli: {}, klassy: {}, deti: [], vstryahnut: 0 };
  u.animate = vstryahnutUzel;
  u.classList = { vladelec: u, toggle: pereklyuchitKlass, contains: estKlass };
  u.addEventListener = slushat;
  u.appendChild = vlozhit;
  return u;
}

/* Данные среды: элементы по id и память браузера. */
var SREDA = { po: {}, d: {}, slomana: false, poryadok: [] };

// vzyat: localStorage.getItem; сломанная память бросает ошибку
function vzyat(k) {
  if (SREDA.slomana) { throw new Error('нет памяти'); }
  var v = k in SREDA.d ? SREDA.d[k] : null;
  return v;
}

// polozhit: localStorage.setItem; сломанная память бросает ошибку
function polozhit(k, v) {
  if (SREDA.slomana) { throw new Error('нет памяти'); }
  SREDA.d[k] = String(v);
  return v;
}

// najti: document.getElementById по данным среды
function najti(id) {
  var u = SREDA.po[id] || null;
  return u;
}

// sreda: окно с документом из элементов по id; загружает slova.js заново
function sreda(ids, slomana) {
  SREDA.po = {}; SREDA.d = {}; SREDA.slomana = !!slomana;
  ids.forEach(function (id) { SREDA.po[id] = uzel('div'); });
  global.window = global;
  global.document = { getElementById: najti, createElement: uzel };
  global.localStorage = { getItem: vzyat, setItem: polozhit };
  delete global.MenuEkranov; delete global.Konspekt; delete global.speechSynthesis;
  eval(fs.readFileSync(path.join(__dirname, 'slova.js'), 'utf8'));
  return SREDA.po;
}

var proshlo = 0;
var vsego = 0;

// proverit: одна строка теста — «пример» должен дать true, «контрпример» — false
function proverit(vid, opisanie, poluchilos) {
  var verno = vid === 'пример' ? poluchilos === true : poluchilos === false;
  vsego += 1;
  if (verno) { proshlo += 1; }
  console.log((verno ? '✓ ' : '✗ ') + vid + ': ' + opisanie);
  return verno;
}

// nachalnoe: новое состояние урока для тестов
function nachalnoe() {
  var s = { ekran: 'start', ochki: 0, novoePole: 'да' };
  return s;
}

// testSozdat: текст 0 ставится (было расхождение копий 23.11)
function testSozdat() {
  sreda([]);
  proverit('пример', "sozdat('b', 'k', 0) → текст '0'", String(Slova.sozdat('b', 'k', 0).textContent) === '0');
  proverit('контрпример', "sozdat('b') → текст 'undefined'", Slova.sozdat('b').textContent === 'undefined');
}

// testPamyat: сохранить → загрузить; новое поле из начального сохраняется; плохое не берётся
function testPamyat() {
  sreda([]);
  Slova.sohranit('k', { ekran: 'shag2', ochki: 5 });
  var s = Slova.zagruzit('k', nachalnoe);
  proverit('пример', 'сохранили shag2 → загрузили shag2, новое поле на месте', s.ekran === 'shag2' && s.novoePole === 'да');
  var t = Slova.zagruzit('k', nachalnoe, function (b) { return b.ekran === 'start'; });
  proverit('контрпример', 'сохранённое не годится → загружено оно же', t.ekran === 'shag2');
  localStorage.setItem('k', '{испорчено');
  proverit('пример', 'испорченная запись → начальное состояние', Slova.zagruzit('k', nachalnoe).ekran === 'start');
  sreda([], true);
  proverit('пример', 'памяти нет → sohranit не падает, zagruzit даёт начальное', Slova.sohranit('k', {}) === false && Slova.zagruzit('k', nachalnoe).ekran === 'start');
}

// testEkrany: показан ровно один экран — и через hidden, и через класс
function testEkrany() {
  var po = sreda(['a', 'b', 'c']);
  Slova.pokazatOdin(['a', 'b', 'c'], 'b');
  proverit('пример', 'pokazatOdin(b) → видно только b', !po.b.hidden && po.a.hidden && po.c.hidden);
  Slova.pokazatOdin(['a', 'b', 'c'], 'c', 'vidno');
  proverit('контрпример', "pokazatOdin(c, 'vidno') → у b остался класс vidno", po.b.classList.contains('vidno'));
  proverit('пример', 'tekushchijEkran({ekran:c}) → c', Slova.tekushchijEkran({ ekran: 'c' }) === 'c');
}

// testMenuIPechat: без модулей ничего не падает; с модулем меню подключается
function testMenuIPechat() {
  var po = sreda(['pechat']);
  proverit('контрпример', 'меню без модуля → подключено', Slova.podklyuchitMenu({}));
  proverit('пример', 'кнопка печати найдена и привязана', Slova.knopkaPechati('pechat') && typeof po.pechat.slushateli.click === 'function');
  proverit('контрпример', 'конспект без библиотеки → нарисован', Slova.narisovatKonspekt('pechat', 'тема: X', 1, 600));
  var dano = null;
  global.MenuEkranov = { podklyuchit: function (n) { dano = n; } };
  proverit('пример', 'меню с модулем → настройки переданы', Slova.podklyuchitMenu({ ekrany: [] }) && dano !== null);
}

// zapomnit: место шаблона отметилось в порядке вызова
function zapomnit(chto) {
  SREDA.poryadok.push(chto);
  return chto;
}

// menuShablona: место «меню» — отметиться и отдать пустые настройки
function menuShablona() {
  zapomnit('menu');
  var nastrojki = {};
  return nastrojki;
}

// mestaShablona: пять мест урока для теста шаблона
function mestaShablona() {
  var n = { klyuch: 'urok', nachalnoe: nachalnoe };
  n.postroit = function () { zapomnit('postroit'); };
  n.knopki = function () { zapomnit('knopki'); };
  n.menu = menuShablona;
  n.pokazat = function (s) { zapomnit('pokazat:' + s.ekran); };
  return n;
}

// testShablon: шаблон вызывает пять мест по порядку и возвращает состояние
function testShablon() {
  sreda([]);
  SREDA.poryadok = [];
  var S = Slova.zapustitPrilozhenie(mestaShablona());
  proverit('пример', 'порядок: postroit → knopki → menu → pokazat:start', SREDA.poryadok.join(' → ') === 'postroit → knopki → menu → pokazat:start' && S.ekran === 'start');
}

/* Скелет 29.11 (сверка копий — ii-komanda komanda/chernoviki/teacher-workpad/razbor-29-11/sverka-skeleta.md). */

// testKnopka: элемент — кнопка с надписью, классом и действием по щелчку
function testKnopka() {
  sreda([]);
  var bylo = 0;
  var b = Slova.knopka('Дальше', function () { bylo += 1; }, 'glav');
  b.slushateli.click();
  proverit('пример', "knopka('Дальше', f, 'glav') → button.glav, щелчок вызывает f", b.tagName === 'button' && b.className === 'glav' && b.textContent === 'Дальше' && bylo === 1);
  proverit('контрпример', 'knopka без класса → класс undefined', Slova.knopka('X', function () {}).className === 'undefined');
}

// testZanovo: прогресс — новое состояние записано в память и отдано уроку
function testZanovo() {
  sreda([]);
  Slova.sohranit('k', { ekran: 'final', ochki: 9 });
  var s = Slova.zanovo('k', nachalnoe);
  proverit('пример', 'было final → zanovo даёт start, в памяти тоже start', s.ekran === 'start' && Slova.prochitat('k').ekran === 'start');
  sreda([], true);
  proverit('контрпример', 'памяти нет → zanovo падает', Slova.zanovo('k', nachalnoe).ekran !== 'start');
}

// testEkranySkeleta: экраны — id из списка экранов и кнопка «Дальше»
function testEkranySkeleta() {
  sreda([]);
  var ids = Slova.idEkranov([{ id: 'a', nazvanie: 'А' }, { id: 'b', nazvanie: 'Б' }]);
  proverit('пример', 'idEkranov([{id:a},{id:b}]) → a,b', ids.join(',') === 'a,b');
  var kuda = '';
  var d = Slova.knopkaDalshe('Дальше →', false, function () { kuda = 'e2'; });
  var b = d.deti[0];
  b.slushateli.click();
  proverit('пример', 'knopkaDalshe(нельзя) → div.dalshe, в нём button.glav выключена', d.className === 'dalshe' && b.className === 'glav' && b.disabled === true && kuda === 'e2');
  proverit('контрпример', 'knopkaDalshe(можно) → кнопка выключена', Slova.knopkaDalshe('Д', true, function () {}).deti[0].disabled === true);
}

// testKlavishi: меню и клавиши — куда листать по клавише; список слайдов для меню
function testKlavishi() {
  sreda([]);
  var vpered = Slova.napravlenieKlavishi({ key: 'ArrowRight' }) + Slova.napravlenieKlavishi({ key: ' ' }) + Slova.napravlenieKlavishi({ key: 'PageDown' });
  proverit('пример', 'ArrowRight, пробел, PageDown → +1 каждая', vpered === 3);
  proverit('пример', 'ArrowLeft → −1, PageUp → −1', Slova.napravlenieKlavishi({ key: 'ArrowLeft' }) === -1 && Slova.napravlenieKlavishi({ key: 'PageUp' }) === -1);
  proverit('контрпример', 'буква a → листает', Slova.napravlenieKlavishi({ key: 'a' }) !== 0);
  var m = Slova.spisokSlajdov([{ zagolovok: 'Начало' }, { zagolovok: 'Конец' }]);
  proverit('пример', "spisokSlajdov → {id:'1', nazvanie:'2. Конец'}", m.length === 2 && m[1].id === '1' && m[1].nazvanie === '2. Конец');
}

// testNapisat: голос — реплика текстом в элемент по id; элемента нет — урок не падает
function testNapisat() {
  var po = sreda(['rech']);
  proverit('пример', "napisat('rech', 'Привет') → текст в строке", Slova.napisat('rech', 'Привет') && po.rech.textContent === 'Привет');
  proverit('контрпример', 'napisat в несуществующий id → записано', Slova.napisat('net', 'X'));
}

/* Поддельный голос браузера: что сказано — в SKAZANO. */
var SKAZANO = [];

// skazatFrazu: speechSynthesis.speak у поддельного голоса
function skazatFrazu(fraza) {
  SKAZANO.push(fraza.text);
}

// Fraza: поддельный SpeechSynthesisUtterance
function Fraza(tekst) {
  this.text = tekst;
}

var GOLOSA = [];

// datGolosa: speechSynthesis.getVoices у поддельного голоса
function datGolosa() {
  return GOLOSA;
}

// golosBrauzera: поставить поддельный голос; yazyk — язык единственного голоса, нет — голосов нет
function golosBrauzera(yazyk) {
  GOLOSA = yazyk ? [{ lang: yazyk }] : [];
  SKAZANO = [];
  global.speechSynthesis = { getVoices: datGolosa, speak: skazatFrazu, cancel: function () {} };
  global.SpeechSynthesisUtterance = Fraza;
  return GOLOSA;
}

// testNapisatGolos: napisat с флажками kak — показать, голос, встряхнуть (решение учителя 29.11)
function testNapisatGolos() {
  var po = sreda(['rech']);
  golosBrauzera('ru-RU');
  Slova.napisat('rech', 'Найди красный квадрат', { golos: true, vstryahnut: true });
  proverit('пример', 'golos и vstryahnut, русский голос есть → текст на экране, сказан, встряхнут', po.rech.textContent === 'Найди красный квадрат' && SKAZANO[0] === 'Найди красный квадрат' && po.rech.vstryahnut === 1);
  po.rech.textContent = 'было';
  Slova.napisat('rech', 'Послушай', { pokazat: false, golos: true });
  proverit('пример', 'pokazat:false, golos → сказан, в поле прежний текст', SKAZANO[1] === 'Послушай' && po.rech.textContent === 'было');
}

// testNapisatBezGolosa: napisat — голоса нет, старый вызов, всё выключено
function testNapisatBezGolosa() {
  var po = sreda(['rech']);
  golosBrauzera('en-US');
  Slova.napisat('rech', 'Послушай', { pokazat: false, golos: true });
  proverit('пример', 'pokazat:false, golos, русского голоса нет → текст на экран, не сказан', po.rech.textContent === 'Послушай' && SKAZANO.length === 0);
  golosBrauzera('ru-RU');
  Slova.napisat('rech', 'Верно: 5 из 6');
  proverit('контрпример', 'старый вызов без kak → сказан или встряхнут', SKAZANO.length > 0 || po.rech.vstryahnut > 1);
  proverit('контрпример', 'pokazat:false, golos:false → что-то сделано', Slova.napisat('rech', 'X', { pokazat: false, golos: false }));
}

var ZAPROSOV = 0;

// schitatZaprosy: getVoices, который считает запросы списка голосов
function schitatZaprosy() {
  ZAPROSOV = ZAPROSOV + 1;
  return [];
}

// testGolosaZaranee: slova.js при загрузке сам просит список голосов (Яндекс Браузер 29.11: первый вызов — пусто)
function testGolosaZaranee() {
  sreda(['rech']);
  ZAPROSOV = 0;
  global.speechSynthesis = { getVoices: schitatZaprosy, speak: skazatFrazu, cancel: function () {} };
  eval(fs.readFileSync(path.join(__dirname, 'slova.js'), 'utf8'));
  proverit('пример', 'загрузка slova.js → список голосов запрошен один раз', ZAPROSOV === 1);
  proverit('контрпример', 'загрузка без speechSynthesis → ошибка', !sreda(['rech']).rech);
}

// zapustitTesty: все тесты, код выхода 1 — есть провал
function zapustitTesty() {
  testSozdat(); testPamyat(); testEkrany(); testMenuIPechat(); testShablon();
  testKnopka(); testZanovo(); testEkranySkeleta(); testKlavishi(); testNapisat(); testNapisatGolos(); testNapisatBezGolosa();
  testGolosaZaranee();
  console.log('итог: ' + proshlo + ' из ' + vsego);
  process.exitCode = proshlo === vsego ? 0 : 1;
  return proshlo === vsego;
}

zapustitTesty();
