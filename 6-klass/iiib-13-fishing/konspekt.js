/* ===== Конспект учителя: таблицы из tekst.js =====
   Код по-фортовски. */
(function () {
'use strict';
var T = window.TEKST, K = T.konspekt;

// stroka: строка таблицы из двух ячеек
function stroka(para) {
  var tr = document.createElement('tr');
  para.forEach(function (t) { var td = document.createElement('td'); td.textContent = t; tr.appendChild(td); });
  return tr;
}

// zapolnitTablicu: строки таблицы по id
function zapolnitTablicu(id, stroki) {
  var t = document.getElementById(id);
  stroki.forEach(function (s) { t.appendChild(stroka(s)); });
  return t;
}

// strokaVyvoda: вопрос в тетрадь (без «Вывод N.») и ожидаемый ответ
function strokaVyvoda(v, i) {
  var vopros = T.tetrad[i + 1].replace(/^[^.]*\.\s*/, '');
  return [v[0] + ': ' + vopros, v[1]];
}

// zapusk: ключи, ход, выводы, «если», печать
function zapusk() {
  document.getElementById('klyuchi').textContent = 'Ключ 1 — ' + T.klyuchi[1] + ' · Ключ 2 — ' + T.klyuchi[2] + ' · Ключ 3 — ' + T.klyuchi[3] + ' · Код учителя — ' + T.kodUchitelya;
  document.getElementById('vremya').textContent = K.primechanie_vremya;
  zapolnitTablicu('hod', K.hod);
  zapolnitTablicu('vyvody', K.vyvody.map(strokaVyvoda));
  zapolnitTablicu('esli', K.esli);
  document.getElementById('pechat').addEventListener('click', function () { window.print(); });
  return true;
}

zapusk();
})();
