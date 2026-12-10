"use strict";
/* Листы на бумаге из tekst.js: «Карта цепочки» (karta.html) и запасной путь — те же 4 чата (zapas.html). */

// polozhit: новый элемент с классом и текстом внутрь родителя
function polozhit(kuda, teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  kuda.appendChild(uzel);
  return uzel;
}

// shapkaLista: заголовок и место для имён
function shapkaLista(kuda, zagolovok) {
  var sh = polozhit(kuda, "div", "shapka");
  polozhit(sh, "h1", "", zagolovok);
  polozhit(sh, "span", "tusk", "Пара: ________________________________");
  return sh;
}

// strokaPisat: подпись и черта, на которой пишут
function strokaPisat(kuda, tekst) {
  var s = polozhit(kuda, "div", "stroka");
  polozhit(s, "h2", "", tekst);
  polozhit(s, "span", "cherta");
  return s;
}

// tablicaLic: пустая таблица «кого нашли»
function tablicaLic(kuda) {
  var t = polozhit(kuda, "table", ""), tr = polozhit(t, "tr", "");
  TEKST.list.stolbcy.forEach(function (s) { polozhit(tr, "th", "", s); });
  for (var i = 0; i < TEKST.list.strok; i++) {
    var pustaya = polozhit(t, "tr", "");
    TEKST.list.stolbcy.forEach(function () { polozhit(pustaya, "td", ""); });
  }
  return t;
}

// poleCepochki: место для рисунка, в центре — Платон
function poleCepochki(kuda) {
  var pole = polozhit(kuda, "div", "pole"), p = polozhit(pole, "div", "platon");
  polozhit(p, "b", "", TEKST.imena.platon + ", 13 лет");
  polozhit(p, "span", "", "Чего боялся:");
  return pole;
}

// narisovatKartu: лист «Карта цепочки»
function narisovatKartu(d) {
  var l = TEKST.list;
  shapkaLista(d, l.zagolovok);
  polozhit(d, "h2", "", l.kto);
  tablicaLic(d);
  polozhit(d, "h2", "", l.pole);
  poleCepochki(d);
  strokaPisat(d, l.schet);
  strokaPisat(d, l.priemy);
  polozhit(d, "div", "cherta");
  strokaPisat(d, l.esli);
  polozhit(d, "div", "cherta");
  return d;
}

// replikaNaBumage: номер, кто и что написал
function replikaNaBumage(kuda, r, i) {
  var p = polozhit(kuda, "p", r.kto === "sistema" ? "sistema" : "");
  polozhit(p, "span", "nomer", String(i + 1));
  if (r.kto !== "sistema") { polozhit(p, "b", "", TEKST.imena[r.kto] + ": "); }
  p.appendChild(document.createTextNode(r.tekst));
  return p;
}

// metkiVpered: ответы-метки списком, если они разные (приёмы), иначе ничего
function metkiVpered(kuda, pary) {
  var metki = [];
  pary.forEach(function (p) { metki.push(p.metka); });
  metki.sort();
  var raznye = new Set(metki).size === metki.length;
  if (raznye) { polozhit(kuda, "p", "tusk", "Выбирайте из: " + metki.join(", ") + "."); }
  return raznye;
}

// sverkaNaBumage: задание сверки — фразы, под каждой черта для ответа
function sverkaNaBumage(kuda, imya) {
  var t = TEKST.sverka[imya];
  polozhit(kuda, "h2", "", t.zagolovok);
  polozhit(kuda, "p", "", t.vopros);
  metkiVpered(kuda, t.pary);
  t.pary.forEach(function (p) { polozhit(kuda, "p", "", p.chto); polozhit(kuda, "div", "cherta"); });
  return kuda;
}

// posleChata: концовка чата — после вопросов
function posleChata(kuda, c) {
  var d = polozhit(kuda, "div", "repliki");
  c.posle.forEach(function (r, i) { replikaNaBumage(d, r, c.repliki.length + i); });
  return d;
}

// chatNaBumage: чат на отдельной странице, вопросы улик внизу
function chatNaBumage(kuda, c, n) {
  var l = polozhit(kuda, "section", n ? "list novaya" : "list"), repliki, v;
  shapkaLista(l, TEKST.ekrany[n + 1].nazvanie);
  repliki = polozhit(l, "div", "repliki");
  c.repliki.forEach(function (r, i) { replikaNaBumage(repliki, r, i); });
  v = polozhit(l, "div", "voprosy");
  c.uliki.forEach(function (u) { polozhit(v, "p", "", "🔍 " + u.vopros + " Номер реплики: ______"); });
  polozhit(v, "p", "", "✍ " + c.list);
  if (c.posleNaBumage) { posleChata(l, c); }
  (c.sverkaNaBumage || []).forEach(function (imya) { sverkaNaBumage(l, imya); });
  return l;
}

// narisovatZapas: все чаты подряд
function narisovatZapas(d) {
  TEKST.chaty.forEach(function (c, n) { chatNaBumage(d, c, n); });
  return d;
}

// postroitListy: что есть на странице, то и рисуем
function postroitListy() {
  if (Slova.el("karta")) { narisovatKartu(Slova.el("karta")); }
  if (Slova.el("zapas")) { narisovatZapas(Slova.el("zapas")); }
  Slova.knopkaPechati("pechat");
  return true;
}

postroitListy();
