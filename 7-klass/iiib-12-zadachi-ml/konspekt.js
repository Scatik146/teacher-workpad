/* ===== Конспект учителя: коды, ответы датасета, ход, выводы — из tekst.js и model.js =====
   Код по-фортовски. */
(function () {
'use strict';
var T = window.TEKST, K = T.konspekt, M = window.Model;
var D = M.obuchitDiapazony(T.primery);
var TOCHKI = T.noch.map(M.tochka);
var SHAGI = M.sgruppirovat(TOCHKI, T.nachaloGrupp);
var ITOG = SHAGI[SHAGI.length - 1];

// zapyataya: число с десятичной запятой
function zapyataya(x) {
  var s = String(M.okruglit(x)).replace('.', ',');
  return s;
}

// stroka: строка таблицы из ячеек
function stroka(yachejki) {
  var tr = document.createElement('tr');
  yachejki.forEach(function (t) { var td = document.createElement('td'); td.textContent = String(t); tr.appendChild(td); });
  return tr;
}

// zapolnitTablicu: строки таблицы по id
function zapolnitTablicu(id, stroki) {
  var t = document.getElementById(id);
  stroki.forEach(function (s) { t.appendChild(stroka(s)); });
  return t;
}

// strokaKodov: поход, кто идёт, коды четырёх постов
function strokaKodov(p) {
  var s = [p.nomer + '. ' + p.ulika, p.kto].concat(T.kody[p.nomer]);
  return s;
}

// strokaProleta: прогноз и ошибка по модели
function strokaProleta(p) {
  var r = M.prognoz(p), s = [p.id, p.t.slice(0, 3).join(', '), r.shag, r.prognoz, p.t[3], M.oshibkaPrognoza(p)];
  return s;
}

// strokaDiapazona: что выучила модель про тип
function strokaDiapazona(tip) {
  var s = [tip];
  ['v', 'f', 'd'].forEach(function (k) { s.push(zapyataya(D[tip][k][0]) + ' – ' + zapyataya(D[tip][k][1])); });
  return s;
}

// sostavGruppy: какие истинные типы попали в группу
function sostavGruppy(k) {
  var schet = {}, chasti = [];
  T.noch.forEach(function (o, i) { if (ITOG.gruppa[i] === k) { schet[o.tip] = (schet[o.tip] || 0) + 1; } });
  Object.keys(schet).forEach(function (t) { chasti.push(t + ' ' + schet[t]); });
  return chasti.join(', ');
}

// strokaCentra: центр группы, сколько точек, дальняя другая точка, состав
function strokaCentra(c, k) {
  var podozr = -1, skolko = 0;
  T.noch.forEach(function (o, i) { if (o.id === T.podozrevaemyj) { podozr = i; } });
  ITOG.gruppa.forEach(function (g) { if (g === k) { skolko++; } });
  var s = [T.imenaGrupp[k], zapyataya(c[0]) + '; ' + zapyataya(c[1]), skolko, zapyataya(M.dalnyayaTochka(TOCHKI, ITOG.gruppa, c, k, podozr)), sostavGruppy(k)];
  return s;
}

// zapolnitNoch: 32 отметки — истина, модель, группа; подозрительная выделена
function zapolnitNoch() {
  var t = document.getElementById('noch');
  T.noch.forEach(function (o, i) {
    var tip = M.klassificirovat(o, T.primery, T.porogPohozhesti);
    var tr = stroka([o.id, zapyataya(o.v), o.f, zapyataya(o.d), o.tip, tip, M.otvetVeren(o, tip, D) ? '✓' : '✗ ошибка', T.imenaGrupp[ITOG.gruppa[i]]]);
    if (o.id === T.podozrevaemyj) { tr.className = 'podozr'; }
    t.appendChild(tr);
  });
  return t;
}

// zapolnitIstochniki: список источников со ссылками
function zapolnitIstochniki() {
  var ul = document.getElementById('istochniki');
  T.istochniki.forEach(function (s) { var li = document.createElement('li'); li.textContent = s[0] + ' — ' + s[1]; ul.appendChild(li); });
  return ul;
}

// zapolnitOtvety: коды, пролёты, диапазоны, центры, 32 отметки
function zapolnitOtvety() {
  zapolnitTablicu('kody', T.pohody.map(strokaKodov));
  zapolnitTablicu('prolety', T.prolety.map(strokaProleta));
  zapolnitTablicu('diapazony', T.poryadokTipov.map(strokaDiapazona));
  zapolnitTablicu('centry', ITOG.centry.map(strokaCentra));
  zapolnitNoch();
  return true;
}

// zapusk: все таблицы и печать
function zapusk() {
  var u = M.ulikiNochi(T);
  document.getElementById('otvety-uliki').textContent = 'Все три задачи указывают на одну отметку: регрессия — ' + u[1].join(', ') + '; классификация — ' + u[2].join(', ') + '; кластеризация — ' + u[3].join(', ') + '. Группировка: старт — отметки ' + T.nachaloOtmetki.join(', ') + ', шагов ' + SHAGI.length + '. Модель-классификатор ошибается на ' + T.oshibkiModeli.join(' и ') + ' (ставит «спутник») — это оператор находит проверкой по таблице диапазонов; в группировке обе попадают в группу А.';
  document.getElementById('vremya').textContent = K.primechanie_vremya;
  zapolnitOtvety();
  zapolnitTablicu('hod', K.hod);
  zapolnitTablicu('vyvody', K.vyvody);
  zapolnitTablicu('esli', K.esli);
  zapolnitIstochniki();
  document.getElementById('pechat').addEventListener('click', function () { window.print(); });
  return true;
}

zapusk();
})();
