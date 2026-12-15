"use strict";
/* Колода урока «Взлом во взломе». Данные — TEKST.SLAJDY (tekst.js); устройство — из 6-klass/iiib-15.
   N — номер слайда. */
var N = 0;

/* Нижний слой: элементы */

// polozhit: новый элемент с классом и текстом внутрь родителя
function polozhit(kuda, teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  kuda.appendChild(uzel);
  return uzel;
}

// polozhitStroki: каждая строка — отдельный абзац
function polozhitStroki(kuda, stroki) {
  stroki.forEach(function (s) { polozhit(kuda, "p", "", s); });
  return kuda;
}

/* Средний слой: виды слайдов */

// replikaSlajda: вступительные слова учителя, дословно
function replikaSlajda(m) {
  polozhitStroki(m, TEKST.replika);
  return m;
}

// rabotaSlajda: время на каждый чат и правила; висит все 31 минуту работы
function rabotaSlajda(m, d) {
  var dva, t, o;
  polozhit(m, "h2", "", d.zagolovok);
  dva = polozhit(m, "div", "dva");
  t = polozhit(dva, "table", "");
  Vremya.raspisanie(TEKST.nachalo, TEKST.etapy).forEach(function (e) {
    var tr = polozhit(t, "tr", "");
    polozhit(tr, "td", "", e.s + "–" + e.po);
    polozhit(tr, "td", "", e.chto);
  });
  o = polozhit(dva, "ol", "pravila");
  TEKST.vhod.pravila.forEach(function (p) { polozhit(o, "li", "", p); });
  return m;
}

// zveno: одно звено цепочки
function zveno(kuda, z) {
  var u = polozhit(kuda, "div", z.vzroslyj ? "zveno" : "zveno rebenok");
  polozhit(u, "b", "", z.rol);
  polozhit(u, "span", "", z.delaet);
  polozhit(u, "span", "gde", z.gde);
  return u;
}

// cepochkaSlajda: эталон карты для сверки
function cepochkaSlajda(m, d) {
  var c = TEKST.sverka.cepochka, cep;
  polozhit(m, "h2", "", d.zagolovok);
  cep = polozhit(m, "div", "cep");
  c.zvenya.forEach(function (z) { zveno(cep, z); });
  polozhit(m, "p", "itogo", "За одним мальчиком — четверо взрослых.");
  polozhit(m, "p", "", c.podpis);
  return m;
}

// rolSlajda: роли в команде — термин, кто в нашей истории, зачем он команде
function rolSlajda(m, d) {
  var c = TEKST.sverka.cepochka, t;
  polozhit(m, "h2", "", d.zagolovok);
  t = polozhit(m, "table", "roli");
  c.zvenya.forEach(function (z) {
    var tr = polozhit(t, "tr", z.vzroslyj ? "" : "rebenok");
    polozhit(tr, "td", "", z.komanda);
    polozhit(tr, "td", "", z.rol);
    polozhit(tr, "td", "", z.zachem);
  });
  polozhit(m, "p", "itogo", c.itog);
  return m;
}

// stopSlajda: два вопроса, ответ — голосом учителя
function stopSlajda(m) {
  polozhitStroki(m, TEKST.stop.voprosy);
  return m;
}

// spravkaSlajda: настоящие факты с источниками
function spravkaSlajda(m, d) {
  polozhit(m, "h2", "", d.zagolovok);
  TEKST.sverka.spravka.fakty.forEach(function (f) {
    var p = polozhit(m, "p", "fakt", f.tekst + " ");
    polozhit(p, "span", "ist", "(" + f.istochnik + ")");
  });
  return m;
}

/* Верхний слой: колода */

var VIDY_SLAJDOV = { replika: replikaSlajda, rabota: rabotaSlajda, cepochka: cepochkaSlajda, roli: rolSlajda, stop: stopSlajda, spravka: spravkaSlajda };

// perejti: показать слайд n
function perejti(n) {
  N = Math.max(0, Math.min(TEKST.SLAJDY.length - 1, Number(n)));
  var d = TEKST.SLAJDY[N], m = Slova.el("slajd");
  m.textContent = "";
  m.className = "slajd vid-" + d.vid;
  VIDY_SLAJDOV[d.vid](m, d);
  Slova.el("nomer").textContent = (N + 1) + " / " + TEKST.SLAJDY.length;
  Slova.el("etap").textContent = d.etap;
  return N;
}

// klavisha: стрелки, пробел, PageUp и PageDown листают колоду
function klavisha(e) {
  var kuda = Slova.napravlenieKlavishi(e);
  if (kuda !== 0) { e.preventDefault(); perejti(N + kuda); }
  return kuda;
}

// vesEkran: слайды на всю доску; браузер не умеет или запретил — остаёмся как есть
function vesEkran() {
  var mozhno = !!document.documentElement.requestFullscreen;
  if (mozhno) { document.documentElement.requestFullscreen().catch(function () {}); }
  return mozhno;
}

// snyatFokus: кнопка не держит фокус — пробел листает слайды, а не нажимает её снова
function snyatFokus() {
  var uzel = document.activeElement;
  if (uzel) { uzel.blur(); }
  return uzel;
}

// nomerSlajda: номер открытого слайда для меню учителя
function nomerSlajda() {
  return String(N);
}

// nachat: кнопки, клавиши, меню учителя, первый слайд
function nachat() {
  Slova.el("vpered").addEventListener("click", function () { perejti(N + 1); });
  Slova.el("nazad").addEventListener("click", function () { perejti(N - 1); });
  Slova.el("ves-ekran").addEventListener("click", vesEkran);
  document.addEventListener("click", snyatFokus);
  document.addEventListener("keydown", klavisha);
  Slova.podklyuchitMenu({ ekrany: Slova.spisokSlajdov(TEKST.SLAJDY), perejti: perejti, tekushchij: nomerSlajda });
  perejti(0);
  return N;
}

nachat();
