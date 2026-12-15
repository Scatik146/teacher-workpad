"use strict";
/* Конспект учителя: ключи собираются из тех же текстов, что слайды и лист. */

// ryadKlyucha: строка таблицы ключа для одного вида
function ryadKlyucha(v) {
  var tr = Slova.sozdat("tr", "");
  [v.imya, v.bukva, v.ulika, v.vygoda, v.priznak].forEach(function (t) { tr.appendChild(Slova.sozdat("td", "", t)); });
  Slova.el("klyuch").appendChild(tr);
  return tr;
}

// punkt: пункт списка id
function punkt(id, tekst) {
  var li = Slova.sozdat("li", "", tekst);
  Slova.el(id).appendChild(li);
  return li;
}

// slovoVehi: год и слово для листа
function slovoVehi(v) {
  return v.god + " — " + v.zachem;
}

// sloi: верные или ложные слои щита
function sloi(vernye) {
  var spisok = [];
  TEKST.shchit.forEach(function (s) { if (s.veren === vernye) { spisok.push(s); } });
  return spisok;
}

// imyaSloya: название слоя
function imyaSloya(s) {
  return s.imya;
}

// postroitKonspekt: все ключи, слова истории, печать
function postroitKonspekt() {
  TEKST.vidy.forEach(ryadKlyucha);
  Slova.el("istoriya").textContent = TEKST.istoriya.map(slovoVehi).join(", ");
  TEKST.vydumki.forEach(function (v) { punkt("vydumki", v.utv + " — " + (v.pravda ? "правда. " : "выдумка. ") + v.pochemu); });
  sloi(true).forEach(function (s) { punkt("shchit", s.imya + ". " + s.otvet); });
  Slova.el("lozhnye").textContent = sloi(false).map(imyaSloya).join("; ");
  Slova.knopkaPechati("pechat");
  return true;
}

postroitKonspekt();
