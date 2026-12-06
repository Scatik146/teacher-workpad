/* Страница учителя: ход урока, виды ошибок, эталон, приёмка — из tekst.js. Код «по-фортовски». */
'use strict';

// spisok: пункты списка в элемент id
function spisok(id, punkty) {
  var u = Slova.el(id);
  punkty.forEach(function (t) { u.append(Slova.sozdat('li', '', t)); });
  return u;
}

// strokaHoda: строка таблицы хода урока
function strokaHoda(e) {
  var tr = Slova.sozdat('tr', e.kto === 'приложение' ? 'u-prilozhenie' : '', '');
  tr.append(Slova.sozdat('td', '', e.min), Slova.sozdat('td', '', e.kto), Slova.sozdat('td', '', e.chto));
  return tr;
}

// etalon: верные строки писем 1 и 2 — по порядку
function etalon() {
  var p1 = [], p2 = [];
  TEKST.PISMA[0].stroki.forEach(function (s) { p1.push(s.verno); });
  TEKST.PISMA[1].stroki.forEach(function (s) { p2[s.mesto] = s.verno; });
  return p1.concat(p2);
}

// pokazatStranicu: всё на страницу
function pokazatStranicu() {
  var U = TEKST.UCHITEL, itogo = 0;
  Slova.el('u-tema').textContent = U.tema;
  Slova.el('u-kurs').textContent = U.kurs;
  U.hod.forEach(function (e) { Slova.el('u-hod').append(strokaHoda(e)); itogo += e.min; });
  Slova.el('u-itogo').textContent = 'Итого: ' + itogo + ' мин.';
  Slova.el('u-zapas').textContent = U.zapas;
  spisok('u-vidy', U.vidy); spisok('u-etalon', etalon()); spisok('u-priemka', U.priemka);
  return itogo;
}

pokazatStranicu();
