/* ===== Модели урока: регрессия, классификация, кластеризация (одно место для приложения, доски, раздатки) =====
   Код по-фортовски. Данные — window.TEKST (tekst.js). Числа сверены ii-komanda …/2026-12-04-7-iiib-12-zadachi-ml/dannye.py.
   Отметка: {id, v, f, d}; пролёты: {id, t: [минуты]}; диапазоны: {тип: {v: [от, до], f: [..], d: [..]}};
   группировка: {centry: [[v, f]], gruppa: [номер группы для каждой точки], shagov}. */
(function () {
'use strict';
var PRIZNAKI = ['v', 'f', 'd'];

/* ===== Нижний слой: числа ===== */

// okruglit: число до десятых
function okruglit(x) {
  var r = Math.round(x * 10) / 10;
  return r;
}

// srednee: среднее списка чисел
function srednee(spisok) {
  var s = 0;
  spisok.forEach(function (x) { s += x; });
  return s / spisok.length;
}

// rasstoyanie: «по клеткам» на карте признаков: |Δv| + |Δf|
function rasstoyanie(a, b) {
  var r = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  return r;
}

// tochka: отметка → точка карты признаков [v, f]
function tochka(o) {
  var t = [o.v, o.f];
  return t;
}

/* ===== Регрессия: прямая «номер пролёта → время» ===== */

// nomera: список 1, 2, …, k
function nomera(k) {
  var n = [];
  for (var i = 1; i <= k; i++) { n.push(i); }
  return n;
}

// pryamaya: наклон и сдвиг прямой по точкам (n = 1, 2, …), метод наименьших квадратов
function pryamaya(vremena) {
  var n = nomera(vremena.length);
  var mx = srednee(n), my = srednee(vremena), verh = 0, niz = 0;
  vremena.forEach(function (t, i) { verh += (n[i] - mx) * (t - my); niz += (n[i] - mx) * (n[i] - mx); });
  var naklon = verh / niz;
  return { naklon: naklon, sdvig: my - naklon * mx };
}

// prognoz: время следующего пролёта по прошлым (все, кроме контрольного)
function prognoz(prolet) {
  var proshlye = prolet.t.slice(0, -1), p = pryamaya(proshlye);
  var t = p.sdvig + p.naklon * (proshlye.length + 1);
  return { prognoz: okruglit(t), shag: okruglit(p.naklon), pryamaya: p };
}

// oshibkaPrognoza: насколько контрольный пролёт разошёлся с прогнозом, мин
function oshibkaPrognoza(prolet) {
  var fakt = prolet.t[prolet.t.length - 1];
  var o = okruglit(Math.abs(fakt - prognoz(prolet).prognoz));
  return o;
}

// nePoRaspisaniyu: id отметок, у которых ошибка больше порога
function nePoRaspisaniyu(prolety, porog) {
  var spisok = [];
  prolety.forEach(function (p) { if (oshibkaPrognoza(p) > porog) { spisok.push(p.id); } });
  return spisok;
}

/* ===== Классификация: модель — самый похожий пример; проверка оператора — диапазоны трёх признаков ===== */

// rasshirit: диапазон [от, до], расширенный до числа x
function rasshirit(para, x) {
  var r = [Math.min(para[0], x), Math.max(para[1], x)];
  return r;
}

// dobavitPrimer: пример с ответом расширяет диапазоны своего типа
function dobavitPrimer(D, p) {
  if (!D[p.tip]) { D[p.tip] = { v: [p.v, p.v], f: [p.f, p.f], d: [p.d, p.d] }; }
  PRIZNAKI.forEach(function (k) { D[p.tip][k] = rasshirit(D[p.tip][k], p[k]); });
  return D;
}

// obuchitDiapazony: для каждого типа — от какого до какого бывает каждый признак
function obuchitDiapazony(primery) {
  var D = {};
  primery.forEach(function (p) { dobavitPrimer(D, p); });
  return D;
}

// priznakVDiapazone: значение признака лежит в диапазоне типа
function priznakVDiapazone(o, k, diapazon) {
  var da = o[k] >= diapazon[k][0] && o[k] <= diapazon[k][1];
  return da;
}

// tipPodhodit: все три признака отметки попали в диапазоны типа
function tipPodhodit(o, diapazon) {
  var da = true;
  PRIZNAKI.forEach(function (k) { da = da && priznakVDiapazone(o, k, diapazon); });
  return da;
}

// tipPoDiapazonam: тип, у которого подошли все три признака; иначе «неизвестно» (так проверяет оператор)
function tipPoDiapazonam(o, D) {
  var otvet = 'неизвестно';
  Object.keys(D).forEach(function (tip) { if (tipPodhodit(o, D[tip])) { otvet = tip; } });
  return otvet;
}

// pohozhijPrimer: самый похожий пример по скорости и вспышкам и расстояние до него
function pohozhijPrimer(o, primery) {
  var luchshij = primery[0];
  primery.forEach(function (p) { if (rasstoyanie(tochka(o), tochka(p)) < rasstoyanie(tochka(o), tochka(luchshij))) { luchshij = p; } });
  var r = { primer: luchshij, rasst: okruglit(rasstoyanie(tochka(o), tochka(luchshij))) };
  return r;
}

// klassificirovat: модель урока — тип самого похожего примера; дальше порога — «неизвестно»
function klassificirovat(o, primery, porog) {
  var p = pohozhijPrimer(o, primery);
  var otvet = p.rasst <= porog ? p.primer.tip : 'неизвестно';
  return otvet;
}

// otvetVeren: ответ модели подтверждается таблицей диапазонов (проверка оператора)
function otvetVeren(o, tip, D) {
  var da = tipPoDiapazonam(o, D) === tip;
  return da;
}

/* ===== Кластеризация: группы похожих без подписей ===== */

// blizhajshij: номер ближайшего центра к точке
function blizhajshij(t, centry) {
  var luchshij = 0;
  centry.forEach(function (c, k) { if (rasstoyanie(t, c) < rasstoyanie(t, centry[luchshij])) { luchshij = k; } });
  return luchshij;
}

// stolbec: k-е число каждой точки
function stolbec(tochki, k) {
  var s = [];
  tochki.forEach(function (t) { s.push(t[k]); });
  return s;
}

// centrGruppy: середина точек группы k; пустая группа — старый центр
function centrGruppy(tochki, gruppa, k, staryj) {
  var svoi = [], c = staryj;
  tochki.forEach(function (t, i) { if (gruppa[i] === k) { svoi.push(t); } });
  if (svoi.length) { c = [srednee(stolbec(svoi, 0)), srednee(stolbec(svoi, 1))]; }
  return c;
}

// novyeCentry: центр каждой группы — середина её точек
function novyeCentry(tochki, gruppa, centry) {
  var novye = [];
  centry.forEach(function (c, k) { novye.push(centrGruppy(tochki, gruppa, k, c)); });
  return novye;
}

// shagGruppirovki: точки — к ближайшим центрам, центры — в середину групп
function shagGruppirovki(tochki, centry) {
  var gruppa = [];
  tochki.forEach(function (t) { gruppa.push(blizhajshij(t, centry)); });
  var shag = { gruppa: gruppa, centry: novyeCentry(tochki, gruppa, centry) };
  return shag;
}

// sgruppirovat: все шаги, пока группы не перестанут меняться (не больше 10)
function sgruppirovat(tochki, nachalo) {
  var shagi = [], tek = { gruppa: [], centry: nachalo };
  for (var i = 0; i < 10; i++) {
    var sled = shagGruppirovki(tochki, tek.centry);
    if (sled.gruppa.join() === tek.gruppa.join()) { break; }
    shagi.push(sled); tek = sled;
  }
  return shagi;
}

// dalnyayaTochka: самая дальняя от центра точка группы, кроме номера krome
function dalnyayaTochka(tochki, gruppa, centr, k, krome) {
  var max = 0;
  tochki.forEach(function (t, i) { if (gruppa[i] === k && i !== krome) { max = Math.max(max, rasstoyanie(t, centr)); } });
  return okruglit(max);
}

// odinochki: номера точек, которые до своего центра больше чем вдвое дальше, чем любая другая точка группы
function odinochki(tochki, itog) {
  var spisok = [];
  tochki.forEach(function (t, i) {
    var k = itog.gruppa[i], r = rasstoyanie(t, itog.centry[k]);
    if (r > dalnyayaTochka(tochki, itog.gruppa, itog.centry[k], k, i) * 2) { spisok.push(i); }
  });
  return spisok;
}

/* ===== Верхний слой: ответы трёх задач для урока ===== */

// neizvestnye: id отметок, которые модель не отнесла ни к одному типу
function neizvestnye(noch, primery, porog) {
  var spisok = [];
  noch.forEach(function (o) { if (klassificirovat(o, primery, porog) === 'неизвестно') { spisok.push(o.id); } });
  return spisok;
}

// imenaPoNomeram: номера отметок → их id
function imenaPoNomeram(noch, nomeraOtmetok) {
  var spisok = [];
  nomeraOtmetok.forEach(function (i) { spisok.push(noch[i].id); });
  return spisok;
}

// ulikiNochi: какую отметку указывает каждая задача (для доски и проверки)
function ulikiNochi(T) {
  var tochki = T.noch.map(tochka), shagi = sgruppirovat(tochki, T.nachaloGrupp), itog = shagi[shagi.length - 1];
  var u = { 1: nePoRaspisaniyu(T.prolety, T.porogOshibki), 2: neizvestnye(T.noch, T.primery, T.porogPohozhesti), 3: imenaPoNomeram(T.noch, odinochki(tochki, itog)) };
  return u;
}

window.Model = {
  okruglit: okruglit, rasstoyanie: rasstoyanie, tochka: tochka,
  prognoz: prognoz, oshibkaPrognoza: oshibkaPrognoza, nePoRaspisaniyu: nePoRaspisaniyu,
  obuchitDiapazony: obuchitDiapazony, priznakVDiapazone: priznakVDiapazone, tipPodhodit: tipPodhodit, tipPoDiapazonam: tipPoDiapazonam,
  pohozhijPrimer: pohozhijPrimer, klassificirovat: klassificirovat, otvetVeren: otvetVeren,
  shagGruppirovki: shagGruppirovki, sgruppirovat: sgruppirovat, dalnyayaTochka: dalnyayaTochka, odinochki: odinochki,
  ulikiNochi: ulikiNochi
};
})();
