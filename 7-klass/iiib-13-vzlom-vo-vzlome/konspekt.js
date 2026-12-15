"use strict";
/* Конспект учителя: время, реплика и ключи собираются из тех же текстов, что приложение и слайды. */

/* Что делает учитель на каждом этапе: слайд и слова, по порядку TEKST.etapy */
var DELA = [
  { slajd: "1 → 2", delo: "Читаю реплику, называю правила, раздаю листы. Дальше молчу." },
  { slajd: "2", delo: "Хожу между островами. Смотрю, открыт ли чат у всех." },
  { slajd: "2", delo: "Смотрю на листы: вписан ли КотБорис. Подсказываю только про технику." },
  { slajd: "2", delo: "После чата 2 пары меняются ролями. Проверяю, что поменялись." },
  { slajd: "2", delo: "Слежу за временем: в 14:04 все переходят к сверке." },
  { slajd: "3", delo: "Слайд 3 открываю в середине этапа, когда пары назвали своё число." },
  { slajd: "4 → 5", delo: "Прошу отложить ноутбуки. Роли в команде (слайд 4), затем стоп-вопрос (слайд 5) и мой рассказ, вместе делаем выводы." }
];

// ryad: строка таблицы id из текстов ячеек
function ryad(id, yachejki) {
  var tr = Slova.sozdat("tr", "");
  yachejki.forEach(function (t) { tr.appendChild(Slova.sozdat("td", "", t)); });
  Slova.el(id).appendChild(tr);
  return tr;
}

// hodUroka: этапы с часами и делом учителя
function hodUroka() {
  var etapy = Vremya.raspisanie(TEKST.nachalo, TEKST.etapy);
  etapy.forEach(function (e, i) {
    var tr = ryad("hod", [e.s + "–" + e.po, e.chto + ", " + e.minut + " мин", DELA[i].slajd, DELA[i].delo]);
    tr.firstChild.className = "nowrap";
  });
  return etapy.length;
}

// vernyeRepliki: реплики, которые доказывают улику
function vernyeRepliki(c, u) {
  var spisok = [];
  c.repliki.forEach(function (r) { if (r.ulika === u.id) { spisok.push("«" + r.tekst + "»"); } });
  return (u.skolko < spisok.length ? "Подойдёт " + u.skolko + " из " + spisok.length + ": " : "") + spisok.join(" ");
}

// klyuchUlik: вопросы и ответы по всем чатам
function klyuchUlik() {
  TEKST.chaty.forEach(function (c, n) {
    c.uliki.forEach(function (u) { ryad("uliki", [String(n + 1), u.vopros, vernyeRepliki(c, u)]); });
  });
  return TEKST.chaty.length;
}

// postroitKonspekt: ход, реплика, три ключа, печать
function postroitKonspekt() {
  hodUroka();
  TEKST.replika.forEach(function (s) { Slova.el("replika").appendChild(Slova.sozdat("p", "", s)); });
  klyuchUlik();
  TEKST.sverka.polpravda.pary.forEach(function (p) { ryad("polpravda", [p.chto, p.metka, p.otvet]); });
  TEKST.sverka.priemy.pary.forEach(function (p) { ryad("priemy", [p.chto, p.metka, p.otvet]); });
  TEKST.sverka.esli.varianty.forEach(function (v) { var li = Slova.sozdat("li", "", v.kak + ". " + v.chto + " Защита: " + v.zashchita); Slova.el("esli").appendChild(li); });
  TEKST.sverka.cepochka.zvenya.forEach(function (z) { ryad("cepochka", [z.rol + " — " + z.komanda, z.delaet, z.gde]); });
  Slova.knopkaPechati("pechat");
  return true;
}

postroitKonspekt();
