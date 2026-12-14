/* Конспект учителя ИИИБ 5 кл. № 14: ход урока, чат с ключом, ключ листа, советы, приёмка — из tekst.js. Код «по-фортовски». */
'use strict';

// spisok: пункты списка в элемент id
function spisok(id, punkty) {
  var u = Slova.el(id);
  punkty.forEach(function (t) { u.append(Slova.sozdat('li', '', t)); });
  return u;
}

// stroka: строка таблицы из ячеек
function stroka(yachejki, klass) {
  var tr = Slova.sozdat('tr', klass || '', '');
  yachejki.forEach(function (t) { tr.append(Slova.sozdat('td', '', t)); });
  return tr;
}

// tekstRepliki: текст реплики; серия — через пробел
function tekstRepliki(m) {
  var t = m.seriya ? m.seriya.join(' ') : m.tekst;
  return t;
}

// strokaChata: сообщение чата — признак, совет, замена; ловушка — «помехи нет»
function strokaChata(m, n) {
  var p = m.pomeha ? TEKST.PRIZNAKI[m.pomeha].nazvanie : 'ловушка: помехи нет';
  var d = m.pomeha ? TEKST.DEJSTVIYA[m.luchshe] + '; правило: ' + m.pravilo : TEKST.DEJSTVIYA.ok;
  var tr = stroka([n + 1, m.kto, m.vremya + ' ' + tekstRepliki(m), p, d, m.zamena || '—'], m.pomeha ? '' : 'u-prilozhenie');
  return tr;
}

// klyuchLista: ключ частей 1 и 2 листа
function klyuchLista() {
  var t = Slova.el('u-klyuch'), L = TEKST.LIST;
  L.karta.repliki.forEach(function (r) { t.append(stroka(['1 карточка', r.kto + ': ' + tekstRepliki(r), r.klyuch])); });
  L.samoproverka.repliki.forEach(function (r) { t.append(stroka(['2 самопроверка', r.kto + ': ' + tekstRepliki(r), r.klyuch])); });
  return t;
}

// pokazatStranicu: всё на страницу; итог минут — счётом
function pokazatStranicu() {
  var U = TEKST.UCHITEL, itogo = 0;
  Slova.el('u-tema').textContent = TEKST.TEMA; Slova.el('u-kurs').textContent = TEKST.KURS;
  U.hod.forEach(function (e, i) { Slova.el('u-hod').append(stroka([i + 1, e.min, e.kto, e.chto], e.kto === 'лист' ? 'u-prilozhenie' : '')); itogo += e.min; });
  Slova.el('u-itogo').textContent = 'Итого: ' + itogo + ' мин.';
  Slova.el('u-zapas').textContent = U.zapas;
  TEKST.CHAT.forEach(function (m, n) { Slova.el('u-chat').append(strokaChata(m, n)); });
  klyuchLista(); spisok('u-sovety', U.sovety); spisok('u-priemka', U.priemka);
  return itogo;
}

pokazatStranicu();
