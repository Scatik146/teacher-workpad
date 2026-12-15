/* ===== Справочник киберсыщика: лист А4 из tekst.js =====
   Код по-фортовски. #prostoj — вариант для ученика, которому трудно: первая буква каждого ответа вписана. */
(function () {
'use strict';
var T = window.TEKST, SP = T.spravochnik;
var PROSTOJ = location.hash === '#prostoj';

// sozdat: новый элемент с классом и текстом
function sozdat(teg, klass, tekst) {
  var u = document.createElement(teg);
  if (klass) { u.className = klass; }
  if (tekst !== undefined) { u.textContent = tekst; }
  return u;
}

// kletki: клетки ответа; рамка с номером — буква ключа; в простом варианте первая буква вписана
function kletki(otvet, ramka, nomer) {
  var d = sozdat('span', 'kletki');
  for (var i = 0; i < otvet.length; i++) {
    var k = sozdat('span', i + 1 === ramka ? 'rama' : '', PROSTOJ && i === 0 ? otvet[0] : '');
    if (i + 1 === ramka) { k.setAttribute('data-n', String(nomer)); }
    d.appendChild(k);
  }
  return d;
}

// shapka: заголовок и строка для имени
function shapka() {
  var d = sozdat('div', 'shapka');
  d.appendChild(sozdat('h1', '', SP.zagolovok));
  d.appendChild(sozdat('span', 'fio', 'Имя ____________________  6 класс'));
  return d;
}

// tablicaAdresov: настоящие адреса Кубограда
function tablicaAdresov() {
  var t = sozdat('table', 'adresa');
  SP.adresa.forEach(function (s) {
    var tr = sozdat('tr');
    tr.appendChild(sozdat('td', '', s[0])); tr.appendChild(sozdat('td', '', s[1]));
    t.appendChild(tr);
  });
  return t;
}

// voprosy: пропуски раздела с клетками
function voprosy(r) {
  var ol = sozdat('ol', 'voprosy');
  r.voprosy.forEach(function (v, i) {
    var li = sozdat('li', '', v.tekst);
    li.appendChild(kletki(v.otvet, v.ramka, i + 1));
    ol.appendChild(li);
  });
  return ol;
}

// strokaKlyucha: пустые клетки ключа раздела
function strokaKlyucha(r) {
  var d = sozdat('div', 'klyuch', 'Ключ ' + r.nomer + ' для приложения:');
  d.appendChild(kletki(T.klyuchi[r.nomer].replace(/./g, ' '), 0, 0));
  return d;
}

// razdel: текст раздела, пропуски и ключ
function razdel(r) {
  var d = sozdat('section', 'razdel');
  d.appendChild(sozdat('h2', '', r.nomer + '. ' + r.nazvanie));
  r.abzacy.forEach(function (a) { d.appendChild(sozdat('p', '', a)); });
  if (r.voprosy.length) { d.appendChild(sozdat('p', '', 'Впиши слова из текста. Буквы в рамках по порядку — ключ.')); d.appendChild(voprosy(r)); d.appendChild(strokaKlyucha(r)); }
  return d;
}

// finalnyjBlok: к учителю — отметка чек-поинта 3 и код
function finalnyjBlok() {
  var d = sozdat('div', 'final');
  d.appendChild(sozdat('b', '', SP.final));
  var s1 = sozdat('div', 'stroka'); s1.appendChild(sozdat('span', '', 'Код:')); s1.appendChild(sozdat('span', 'linia'));
  var s2 = sozdat('div', 'stroka'); s2.appendChild(sozdat('span', 'galochka')); s2.appendChild(sozdat('span', '', SP.otmetka));
  d.appendChild(s1); d.appendChild(s2);
  return d;
}

// sobratList: весь Справочник
function sobratList() {
  var list = document.getElementById('list');
  list.appendChild(shapka());
  SP.vvedenie.forEach(function (a) { list.appendChild(sozdat('p', '', a)); });
  list.appendChild(sozdat('b', '', 'Настоящие адреса игры «Кубоград» (игра выдуманная — для урока):'));
  list.appendChild(tablicaAdresov());
  SP.razdely.forEach(function (r) { list.appendChild(razdel(r)); });
  list.appendChild(finalnyjBlok());
  list.appendChild(sozdat('p', 'podval', 'Источники: Positive Technologies «Искусственный интеллект в кибератаках»; «Лаборатория Касперского»; «Известия», «Как детей и родителей обманывают дипфейками». ИИ и информационная безопасность, 6 класс, урок 13.'));
  return list;
}

// zapusk: лист, подпись варианта, кнопка печати
function zapusk() {
  sobratList();
  document.getElementById('vid').textContent = PROSTOJ ? 'Вариант с подсказкой: первые буквы вписаны' : 'Обычный вариант · с подсказкой: razdatka.html#prostoj';
  document.getElementById('pechat').addEventListener('click', function () { window.print(); });
  return PROSTOJ;
}

zapusk();
})();
