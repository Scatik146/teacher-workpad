/* ===== Журнал оператора (раздатка А4): тексты из tekst.js, диапазоны — из model.js =====
   Код по-фортовски. */
(function () {
'use strict';
var T = window.TEKST, Z = T.zhurnal, M = window.Model;

// stroka: строка таблицы; первая ячейка — слева
function stroka(yachejki) {
  var tr = document.createElement('tr');
  yachejki.forEach(function (t, i) { var td = document.createElement('td'); td.textContent = String(t); if (i === 0) { td.className = 'lev'; } tr.appendChild(td); });
  return tr;
}

// zapyataya: число с десятичной запятой
function zapyataya(x) {
  var s = String(x).replace('.', ',');
  return s;
}

// diapazon: «от – до»
function diapazon(para) {
  var s = zapyataya(para[0]) + ' – ' + zapyataya(para[1]);
  return s;
}

// tekst: текст в элемент по id
function tekst(id, t) {
  document.getElementById(id).textContent = t;
  return t;
}

// zapolnitDiapazony: таблица диапазонов, которую выучит модель
function zapolnitDiapazony() {
  var D = M.obuchitDiapazony(T.primery), t = document.getElementById('diapazony');
  T.poryadokTipov.forEach(function (tip) { t.appendChild(stroka([tip, diapazon(D[tip].v), diapazon(D[tip].f), diapazon(D[tip].d)])); });
  return t;
}

// zapusk: заголовки, правила, таблицы, печать
function zapusk() {
  tekst('zagolovok', Z.zagolovok);
  ['z1', 'z1pravilo', 'z2', 'z2pravilo', 'z3', 'z3pravilo', 'promt', 'donesenie', 'pometka'].forEach(function (k) { tekst(k, Z[k]); });
  Z.vidy.forEach(function (v) { document.getElementById('vidy').appendChild(stroka(v)); });
  Z.fakty.forEach(function (f) { var tr = stroka(f); tr.lastChild.className = 'istochnik'; document.getElementById('fakty').appendChild(tr); });
  zapolnitDiapazony();
  document.getElementById('pechat').addEventListener('click', function () { window.print(); });
  return true;
}

zapusk();
})();
