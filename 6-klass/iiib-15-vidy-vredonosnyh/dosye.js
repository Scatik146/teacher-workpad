"use strict";
/* Раздатка «Досье»: таблицы и списки из TEKST (tekst.js). Ответов на листе нет. */

// yachejka: ячейка с текстом и классом в строку таблицы
function yachejka(tr, tekst, klass) {
  var td = Slova.sozdat("td", klass, tekst);
  tr.appendChild(td);
  return td;
}

// ryadLista: строка таблицы id из текстов; klassy — классы ячеек по порядку
function ryadLista(id, teksty, klassy) {
  var tr = Slova.sozdat("tr", "");
  teksty.forEach(function (t, i) { yachejka(tr, t, klassy[i]); });
  Slova.el(id).appendChild(tr);
  return tr;
}

// ranshePoBukve: чья буква раньше в алфавите
function ranshePoBukve(a, b) {
  return a.bukva.localeCompare(b.bukva, "ru");
}

// poBukvam: виды по алфавиту букв карточек — порядок не подсказывает ответ
function poBukvam() {
  var spisok = TEKST.vidy.slice().sort(ranshePoBukve);
  return spisok;
}

// punkty: строки списком в элемент id
function punkty(id, stroki, teg) {
  stroki.forEach(function (s) { Slova.el(id).appendChild(Slova.sozdat(teg, "", s)); });
  return stroki.length;
}

// vehaLista: год, имя и пустая строка «зачем»
function vehaLista(v) {
  var d = Slova.sozdat("div", "veha");
  d.appendChild(Slova.sozdat("b", "", v.god));
  d.appendChild(Slova.sozdat("span", "", v.kto));
  d.appendChild(Slova.sozdat("span", "zachem", ""));
  Slova.el("lenta").appendChild(d);
  return d;
}

// postroitDosye: обе стороны листа
function postroitDosye() {
  poBukvam().forEach(function (v) { ryadLista("karty", [v.bukva, v.priznak], ["bukva", ""]); });
  TEKST.vidy.forEach(function (v) { ryadLista("dosye", [v.imya, "", "", "", ""], []); });
  TEKST.istoriya.forEach(vehaLista);
  TEKST.vydumki.forEach(function (v, i) { ryadLista("vydumki", [i + 1, v.utv, "П\u2003В", "П\u2003В"], ["", "", "vybor", "vybor"]); });
  punkty("cheklist", TEKST.cheklist, "li");
  punkty("zvezda", TEKST.zvezda, "p");
  punkty("podskazki", TEKST.podskazki, "li");
  Slova.knopkaPechati("pechat");
  return true;
}

postroitDosye();
