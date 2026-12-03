/* Тренировка ВсОШ, 7 кл.: семь задач, проверка ответов и программ, разборы.
   Тексты — zadachi.js, тесты — testy.js (собраны sobrat_prilozhenie.py из согласованных текстов).
   Образец состояния S:
   {ekran: 'zastavka' | 'z1'…'z7' | 'itog', kod: {'4': '…'}, vvod: {'4': '…'}, otvety: {'1': ['4', '', …]},
    proverok: {'1': 2}, otvetyVerno: {'1': [7, 10]}, progonVerno: {'4': [8, 8]}} */
(function () {
'use strict';

var KLYUCH = 'prog-vsosh-trenirovka-7';
var el = Slova.el, sozdat = Slova.sozdat;
var S = null;

// nachalnoe: пустое состояние новой смены
function nachalnoe() {
  return { ekran: 'zastavka', kod: {}, vvod: {}, otvety: {}, proverok: {}, otvetyVerno: {}, progonVerno: {} };
}

// sohranit: состояние — в память браузера
function sohranit() {
  Slova.sohranit(KLYUCH, S);
}

// nomer: номер открытой задачи (0 — не задача)
function nomer() {
  return S.ekran.charAt(0) === 'z' && S.ekran !== 'zastavka' ? Number(S.ekran.slice(1)) : 0;
}

// zadacha: тексты задачи по номеру
function zadacha(n) {
  return window.ZADACHI[n - 1];
}

// otkrytyj: тест открыт ученику
function otkrytyj(t) {
  return t.vidno;
}

// vidimyeTesty: открытые тесты задачи (у задачи 7 — все)
function vidimyeTesty(n) {
  var testy = window.TESTY[n];
  if (n !== 7) { testy = testy.filter(otkrytyj); }
  return testy;
}

/* ===== Шкала задач ===== */

// sostoyanieZadachi: 'reshena' | 'nachata' | ''
function sostoyanieZadachi(n) {
  var o = S.otvetyVerno[n], p = S.progonVerno[n];
  var itog = '';
  if (S.proverok[n] || S.kod[n]) { itog = 'nachata'; }
  if ((o && o[0] === o[1]) || (p && p[0] === p[1])) { itog = 'reshena'; }
  return itog;
}

// knopkaShkaly: кнопка перехода на экран
function knopkaShkaly(tekst, ekran, klass) {
  var b = Slova.knopka(tekst, function () { perejti(ekran); }, klass);
  if (S.ekran === ekran) { b.classList.add('tek'); }
  return b;
}

// narisovatShkalu: кнопки «Начало», 1…7, «Итог»
function narisovatShkalu() {
  var shkala = el('shkala');
  shkala.textContent = '';
  shkala.append(knopkaShkaly('Начало', 'zastavka', ''));
  for (var n = 1; n <= 7; n++) { shkala.append(knopkaShkaly(String(n), 'z' + n, sostoyanieZadachi(n))); }
  shkala.append(knopkaShkaly('Итог', 'itog', ''));
}

/* ===== Таблица тестов ===== */

// yachejka: ячейка таблицы с текстом
function yachejka(teg, tekst, klass) {
  return sozdat(teg, klass || '', tekst);
}

// poleOtveta: поле ответа на тест i; ввод сохраняется
function poleOtveta(n, i) {
  var pole = document.createElement('input');
  pole.value = (S.otvety[n] || [])[i] || '';
  pole.setAttribute('aria-label', 'Ответ на тест ' + (i + 1));
  pole.addEventListener('input', function () {
    S.otvety[n] = S.otvety[n] || [];
    S.otvety[n][i] = pole.value;
    sohranit();
  });
  return pole;
}

// vVvod: кнопка «в ввод» — ввод теста в поле запуска программы
function vVvod(n, t) {
  return Slova.knopka('в ввод', function () { el('z-vvod').value = t.vvod; S.vvod[n] = t.vvod; sohranit(); }, 'vtor');
}

// stroka: строка таблицы — ячейки по порядку
function stroka(yachejki) {
  var tr = document.createElement('tr');
  yachejki.forEach(function (y) { tr.append(y); });
  return tr;
}

// obernut: ячейка td вокруг элемента
function obernut(uzel, klass) {
  var td = yachejka('td', '', klass);
  td.append(uzel);
  return td;
}

// strokaTesta: тест задачи 1–6 — №, ввод, ответ, «в ввод», итог
function strokaTesta(n, t, i) {
  var itog = yachejka('td', '');
  itog.id = 'itog-' + i;
  return stroka([yachejka('td', String(i + 1)), yachejka('td', t.vvod, 'vvod'), obernut(poleOtveta(n, i)), obernut(vVvod(n, t)), itog]);
}

// strokaVyoder: тест задачи 7 — №, вёдра, налито, X, план, итог
function strokaVyoder(t, i) {
  var itog = yachejka('td', '');
  itog.id = 'itog-' + i;
  return stroka([yachejka('td', String(i + 1)), yachejka('td', t.v.join(', ')), yachejka('td', t.start.join(', ')),
    yachejka('td', String(t.x)), obernut(poleOtveta(7, i), 'plan'), itog]);
}

// zagolovki: строка заголовков из текстов
function zagolovki(nazvaniya) {
  var yachejki = [];
  nazvaniya.forEach(function (t) { yachejki.push(yachejka('th', t)); });
  return stroka(yachejki);
}

// shapkaTablicy: строка заголовков таблицы тестов
function shapkaTablicy(n) {
  var nazvaniya = n === 7 ? ['Тест', 'Вёдра', 'Налито', 'Нужно X', 'План', ''] : ['Тест', 'Входные данные', 'Ответ', '', ''];
  return zagolovki(nazvaniya);
}

// narisovatTesty: таблица открытых тестов задачи
function narisovatTesty(n) {
  var tablica = sozdat('table', 'testy', '');
  tablica.append(shapkaTablicy(n));
  vidimyeTesty(n).forEach(function (t, i) { tablica.append(n === 7 ? strokaVyoder(t, i) : strokaTesta(n, t, i)); });
  el('z-testy').textContent = '';
  el('z-testy').append(tablica);
}

/* ===== Проверка ответов ===== */

// hod: одно переливание «ij» → новое состояние вёдер или null, если ход неверный или пустой
function hod(sost, v, tekst) {
  var i = Number(tekst.charAt(0)) - 1, j = Number(tekst.charAt(1)) - 1;
  var otvet = null;
  if (/^[123][123]$/.test(tekst) && i !== j) {
    var skolko = Math.min(sost[i], v[j] - sost[j]);
    otvet = skolko > 0 ? sost.slice() : null;
    if (otvet) { otvet[i] = otvet[i] - skolko; otvet[j] = otvet[j] + skolko; }
  }
  return otvet;
}

// proveritPlan: план переливаний → {verno, tekst}
function proveritPlan(t, plan) {
  var hody = PythonProgon.slova(plan);
  var sost = t.start.slice(), soobshchenie = '';
  for (var k = 0; k < hody.length && soobshchenie === ''; k++) {
    var nov = hod(sost, t.v, hody[k]);
    if (nov) { sost = nov; } else { soobshchenie = 'Переливание ' + (k + 1) + ' («' + hody[k] + '») не годится: так писать нельзя или оно не переносит ни литра.'; }
  }
  if (soobshchenie === '' && sost.indexOf(t.x) < 0) { soobshchenie = 'В конце вёдра: ' + sost.join(', ') + ' — ' + t.x + ' л не получилось.'; }
  if (soobshchenie === '' && hody.length > t.min) { soobshchenie = 'Получилось за ' + hody.length + ', а можно за ' + t.min + '.'; }
  return { verno: soobshchenie === '', tekst: soobshchenie === '' ? '✓ верно' : soobshchenie };
}

// proveritOdin: ответ на тест i → {verno, tekst}
function proveritOdin(n, t, otvet) {
  var itog = { verno: false, tekst: 'пусто' };
  if (otvet.trim() !== '' && n === 7) { itog = proveritPlan(t, otvet); }
  if (otvet.trim() !== '' && n !== 7) {
    var verno = PythonProgon.sovpalo(otvet, t.otvet);
    itog = { verno: verno, tekst: verno ? '✓ верно' : '✗ неверно' };
  }
  return itog;
}

// pokazatItog: итог в ячейку теста
function pokazatItog(i, itog) {
  var td = el('itog-' + i);
  td.textContent = itog.tekst;
  td.className = itog.verno ? 'ok' : 'ne';
}

// otmetitProverku: проверка была — разбор доступен
function otmetitProverku(n) {
  S.proverok[n] = (S.proverok[n] || 0) + 1;
  obnovitRazbor(n);
}

// proveritOtvety: все ответы задачи — итог по строкам и общий
function proveritOtvety() {
  var n = nomer(), testy = vidimyeTesty(n), vernyh = 0;
  testy.forEach(function (t, i) {
    var itog = proveritOdin(n, t, (S.otvety[n] || [])[i] || '');
    if (itog.verno) { vernyh = vernyh + 1; }
    pokazatItog(i, itog);
  });
  S.otvetyVerno[n] = [vernyh, testy.length];
  el('z-itog-otvetov').textContent = 'Верно ' + vernyh + ' из ' + testy.length + '.';
  otmetitProverku(n);
  sohranit();
  narisovatShkalu();
}

/* ===== Программа ===== */

// napisatVyvod: результат запуска — в окно вывода
function napisatVyvod(rez) {
  var okno = el('z-vyvod');
  okno.textContent = rez.vyvod;
  if (rez.oshibka) { okno.append(sozdat('span', 'oshibka', '\n' + rez.oshibka)); }
  okno.append(sozdat('span', 'tusk', '\n— ' + rez.ms + ' мс —'));
}

// zapustitRuchnoj: запуск кода на вводе из поля
function zapustitRuchnoj() {
  el('z-vyvod').textContent = 'Работает…';
  PythonProgon.zapustit(el('z-kod').value, el('z-vvod').value).then(napisatVyvod);
}

// opisanieTesta: что показать о тесте i в итоге прогона
function opisanieTesta(t, i, rez, verno) {
  var kakoj = t.vidno ? 'открытый тест ' + (i + 1) : 'закрытый тест ' + (i + 1);
  var chto = verno ? '✓ верно' : (rez.oshibka ? '✗ ошибка: ' + rez.oshibka.split('\n').pop() : '✗ неверный ответ');
  return kakoj + ': ' + chto + ' (' + rez.ms + ' мс)';
}

// progonTestov: программа на всех тестах задачи — по строке на тест
function progonTestov() {
  var n = nomer(), testy = window.TESTY[n], spisok = sozdat('ul', '', '');
  el('z-progon-itog').textContent = '';
  el('z-progon-itog').append(spisok);
  el('k-progon').disabled = true;
  PythonProgon.progon(el('z-kod').value, testy, function (i, rez, verno) {
    spisok.append(sozdat('li', verno ? 'ok' : 'ne', opisanieTesta(testy[i], i, rez, verno)));
  }).then(function (vernyh) { zavershitProgon(n, vernyh, testy.length); });
}

// zavershitProgon: итог прогона — запомнить и показать
function zavershitProgon(n, vernyh, vsego) {
  S.progonVerno[n] = [vernyh, vsego];
  el('z-progon-itog').append(sozdat('p', vernyh === vsego ? 'ok' : 'ne', 'Пройдено ' + vernyh + ' из ' + vsego + ' тестов.'));
  el('k-progon').disabled = false;
  otmetitProverku(n);
  sohranit();
  narisovatShkalu();
}

/* ===== Разбор ===== */

// obnovitRazbor: кнопка разбора — доступна после первой проверки
function obnovitRazbor(n) {
  var mozhno = !!S.proverok[n];
  el('k-razbor').disabled = !mozhno;
  el('k-razbor').textContent = mozhno ? 'Показать разбор' : 'Разбор откроется после первой проверки';
}

// pokazatRazbor: текст разбора под программой
function pokazatRazbor() {
  var blok = el('z-razbor');
  blok.innerHTML = '<h3>Разбор</h3>' + zadacha(nomer()).razbor;
  blok.hidden = false;
  blok.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ===== Экраны ===== */

// otkrytZadachu: заполнить экран задачи n
function otkrytZadachu(n) {
  var z = zadacha(n);
  el('z-zagolovok').textContent = 'Задача ' + n + '. ' + z.nazvanie;
  el('z-uslovie').innerHTML = z.uslovie;
  narisovatTesty(n);
  el('z-itog-otvetov').textContent = '';
  el('z-kod').value = S.kod[n] || '';
  el('z-vvod').value = S.vvod[n] !== undefined ? S.vvod[n] : vidimyeTesty(n)[0].vvod || '';
  el('z-vyvod').textContent = '';
  el('z-progon').hidden = z.tip !== 'programma';
  el('z-progon-itog').textContent = '';
  el('z-razbor').hidden = true;
  obnovitRazbor(n);
}

// tablicaItoga: строка на задачу — ответы и прогон
function tablicaItoga() {
  var tablica = sozdat('table', '', '');
  tablica.append(zagolovki(['Задача', 'Ответы на открытые тесты', 'Программа на всех тестах']));
  for (var n = 1; n <= 7; n++) {
    var o = S.otvetyVerno[n], p = S.progonVerno[n];
    tablica.append(stroka([yachejka('td', n + '. ' + zadacha(n).nazvanie), yachejka('td', o ? o[0] + ' из ' + o[1] : '—'),
      yachejka('td', zadacha(n).tip === 'programma' ? (p ? p[0] + ' из ' + p[1] : '—') : '')]));
  }
  el('itog-tablica').textContent = '';
  el('itog-tablica').append(tablica);
}

// pokazat: показать экран из S.ekran
function pokazat() {
  var n = nomer();
  Slova.pokazatOdin(['zastavka', 'zadacha', 'itog'], n ? 'zadacha' : S.ekran);
  if (n) { otkrytZadachu(n); }
  if (S.ekran === 'itog') { tablicaItoga(); }
  narisovatShkalu();
  window.scrollTo(0, 0);
}

// perejti: на экран (zastavka, z1…z7, itog)
function perejti(ekran) {
  S.ekran = ekran;
  sohranit();
  pokazat();
}

/* ===== Кнопки и редактор ===== */

// zapomnitPole: поле редактора — в состояние при каждом вводе
function zapomnitPole(id, chast) {
  el(id).addEventListener('input', function () { S[chast][nomer()] = el(id).value; sohranit(); });
}

// klavishiRedaktora: Tab — 4 пробела, Ctrl+Enter — запуск
function klavishiRedaktora(e) {
  if (e.key === 'Tab') {
    e.preventDefault();
    document.execCommand('insertText', false, '    ');
  }
  if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); zapustitRuchnoj(); }
}

// novayaSmena: всё с начала
function novayaSmena() {
  S = Slova.zanovo(KLYUCH, nachalnoe);
  pokazat();
}

// knopki: обработчики кнопок и полей
function knopki() {
  el('k-start').addEventListener('click', function () { perejti('z1'); });
  el('k-zanovo').addEventListener('click', novayaSmena);
  el('k-zanovo-2').addEventListener('click', novayaSmena);
  el('k-proverit-otvety').addEventListener('click', proveritOtvety);
  el('k-zapusk').addEventListener('click', zapustitRuchnoj);
  el('k-progon').addEventListener('click', progonTestov);
  el('k-razbor').addEventListener('click', pokazatRazbor);
  el('z-kod').addEventListener('keydown', klavishiRedaktora);
  zapomnitPole('z-kod', 'kod');
  zapomnitPole('z-vvod', 'vvod');
}

// razborDostupen: пропущенная через меню задача — разбор открыт
function razborDostupen(n) {
  S.proverok[n] = S.proverok[n] || 1;
}

// tekushchij: открытый экран — для меню
function tekushchij() {
  return S.ekran;
}

// gotov: задача уже проверялась — для меню
function gotov(id) {
  return id.charAt(0) === 'z' && id !== 'zastavka' && !!S.proverok[id.slice(1)];
}

// menu: скрытое меню Ctrl+Alt+M — все экраны
function menu() {
  var ekrany = [{ id: 'zastavka', nazvanie: 'Заставка' }];
  var zapolnit = {};
  for (var n = 1; n <= 7; n++) {
    ekrany.push({ id: 'z' + n, nazvanie: 'Задача ' + n + '. ' + zadacha(n).nazvanie });
    zapolnit['z' + n] = razborDostupen.bind(null, n);
  }
  ekrany.push({ id: 'itog', nazvanie: 'Итог' });
  return { ekrany: ekrany, perejti: perejti, tekushchij: tekushchij, gotov: gotov, zapolnit: zapolnit };
}

// nachat: состояние из памяти — показать экран
function nachat(s) {
  S = s;
  pokazat();
}

Slova.zapustitPrilozhenie({ klyuch: KLYUCH, nachalnoe: nachalnoe, knopki: knopki, menu: menu, pokazat: nachat });
})();
