"use strict";
/* Конспект учителя: ход по шагам, слайды и ответы. Ответы не пишутся руками — их считает businy.js
   из тех же данных, что слайды и листы (tekst.js). */

// polozhit: новый элемент с классом и текстом внутрь родителя
function polozhit(kuda, teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  kuda.appendChild(uzel);
  return uzel;
}

// otvetyZadaniya: все ответы задания — строки-счёт и особые строки слайда (окна листа они покрывают)
function otvetyZadaniya(d) {
  var spisok = [];
  (d.stroki || []).forEach(function (s) { spisok = dobavitOtvet(spisok, d, s); });
  return spisok.join(" · ");
}

// dobavitOtvet: ответ строки-счёта или особой строки, если его ещё нет в списке; простой текст не берём
function dobavitOtvet(spisok, d, s) {
  var t = otvetStroki(d, s).tekst;
  if (typeof s === "object" && !s.priznaki && spisok.indexOf(t) < 0) { spisok.push(t); }
  return spisok;
}

// chtoDelaem: кто работает; у задания листа — номер на листе
function chtoDelaem(d) {
  var t = TEKST.KTO[d.kto];
  if (d.kto === "list") { t += " № " + nomerNaListe(d); }
  return t;
}

// strokaHoda: строка таблицы — слайд, кто, задание, ответ
function strokaHoda(t, d, n) {
  var tr = polozhit(t, "tr", "kto-" + d.kto, "");
  polozhit(tr, "td", "nomer", String(n));
  polozhit(tr, "td", "", chtoDelaem(d));
  polozhit(tr, "td", "", d.zagolovok);
  polozhit(tr, "td", "otvet", otvetyZadaniya(d));
  return tr;
}

// shagKonspekta: понятие, что говорю, таблица слайдов шага
function shagKonspekta(kuda, sh) {
  var blok = polozhit(kuda, "section", "shag", "");
  polozhit(blok, "h2", "", "Шаг " + sh.shag + ". " + sh.ponyatie);
  polozhit(blok, "p", "govoryu", "Говорю: " + sh.govoryu);
  var t = polozhit(blok, "table", "hod", "");
  TEKST.SLAJDY.forEach(function (d, i) { if (d.shag === sh.shag) { strokaHoda(t, d, i + 1); } });
  return blok;
}

// metkaUroka: после шага 3 — примерно здесь конец урока 1
function metkaUroka(kuda) {
  var blok = polozhit(kuda, "p", "metka-uroka", "Примерно сюда — урок 1. Листы 1 собрать или проверить на месте, печать Веснина. Урок 2 — раздать лист 2.");
  return blok;
}

// otvetyZvezd: «Для быстрых» — что на обороте и ответ, где он есть
function otvetyZvezd() {
  TEKST.ZVEZDY.forEach(function (z) { polozhit(Slova.el("zvezdy"), "li", "", tekstZvezdy(z)); });
  return TEKST.ZVEZDY.length;
}

// tekstZvezdy: лист, задание и ответ, если он есть
function tekstZvezdy(z) {
  var t = "Лист " + z.list + ": " + z.tekst;
  if (z.chisla) { t += " → " + ni({ chisla: z.chisla }).tekst; }
  return t;
}

// postroitKonspekt: шаги с меткой конца урока 1, звёздочки, печать
function postroitKonspekt() {
  var kuda = Slova.el("hod");
  TEKST.SHAGI.forEach(function (sh) {
    shagKonspekta(kuda, sh);
    if (sh.shag === 3) { metkaUroka(kuda); }
  });
  otvetyZvezd();
  Slova.knopkaPechati("pechat");
  return true;
}

postroitKonspekt();
