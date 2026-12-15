"use strict";
/* Два листа ученика (А4 книжная, с двух сторон): лист 1 — шаги 1–3 (урок 1), лист 2 — шаги 4–6 (урок 2).
   Задания листа — те же слайды с kto: "list" (tekst.js), номера — по порядку (businy.js, nomerNaListe).
   Лицевая сторона — первые задания листа и место для печати; оборот — остальные и «Для быстрых» (П-11). */
var NA_LICE = { 1: 4, 2: 3 };

/* Нижний слой: элементы */

// polozhit: новый элемент с классом и текстом внутрь родителя
function polozhit(kuda, teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  kuda.appendChild(uzel);
  return uzel;
}

// kletka: пустая клетка под число
function kletka(kuda) {
  var uzel = polozhit(kuda, "span", "kletka", "");
  return uzel;
}

// formaKletok: «□ + □ − □ = □» по образцу, где «□» — клетка
function formaKletok(kuda, obrazec) {
  obrazec.split(" ").forEach(function (chast) {
    if (chast === "□") { kletka(kuda); } else { polozhit(kuda, "span", "znak", chast); }
  });
  return kuda;
}

// ryadRisunkov: предметы в ряд; nomera — подписать номера
function ryadRisunkov(kuda, predmety, nomera) {
  var ryad = polozhit(kuda, "div", "ryad", "");
  predmety.forEach(function (p, i) { ryad.appendChild(predmetSNomerom(p, nomera, i + 1)); });
  return ryad;
}

// predmetSNomerom: рисунок предмета; nomera — с номером
function predmetSNomerom(p, nomera, n) {
  var uzel = risunokPredmeta(p);
  if (nomera) { polozhit(uzel, "span", "nomer", String(n)); }
  return uzel;
}

// znachkiPriznakov: значки цвета, формы, размера; ravno — ещё «=»
function znachkiPriznakov(kuda, ravno) {
  var ryad = polozhit(kuda, "div", "znachki", "");
  if (ravno) { polozhit(ryad, "span", "ravno", "="); }
  ["c", "f", "r"].forEach(function (k) { ryad.appendChild(znachok(k)); });
  return ryad;
}

/* Средний слой: окна для ответа */

// OBRAZCY: формула окна → клетки на листе
var OBRAZCY = { summa: "□", raznost: "□ − □ = □", obedinenie: "□ + □ − □ = □", ni: "□", zadacha: "□" };

// PODPISI: подпись окна-формулы, если своей нет
var PODPISI = { obedinenie: "В объединении:", ni: "Ни в один:", zadacha: "Ответ:" };

// okno: подпись и клетки — счёт, формула или слово «один, пара, куча»
function okno(kuda, s) {
  var stroka = polozhit(kuda, "div", "okno", "");
  if (s.schet) { polozhit(stroka, "span", "", s.schet); kletka(stroka); }
  if (s.formula) { polozhit(stroka, "span", "", s.tekst || PODPISI[s.formula]); formaKletok(stroka, OBRAZCY[s.formula]); }
  if (s.slova) { TEKST.SLOVA_SCHETA.forEach(function (w) { polozhit(stroka, "span", "slovo", w); }); }
  return stroka;
}

// okna: все окна задания в одну строку с переносом
function okna(kuda, d) {
  var blok = polozhit(kuda, "div", "okna", "");
  (d.okna || []).forEach(function (s) { okno(blok, s); });
  return blok;
}

/* Средний слой: виды заданий на листе */

// otmetitList: ряд предметов
function otmetitList(kuda, d) {
  ryadRisunkov(kuda, d.predmety, false);
  return kuda;
}

// vyborList: ряды, у каждого — значки признаков
function vyborList(kuda, d) {
  d.ryady.forEach(function (r) {
    var stroka = polozhit(kuda, "div", "vybor", "");
    ryadRisunkov(stroka, r, false);
    znachkiPriznakov(stroka, false);
  });
  return kuda;
}

// paryList: пары, у каждой — «=» и значки
function paryList(kuda, d) {
  var setka = polozhit(kuda, "div", "pary", "");
  d.pary.forEach(function (para) {
    var blok = polozhit(setka, "div", "para", "");
    ryadRisunkov(blok, para, false);
    znachkiPriznakov(blok, true);
  });
  return kuda;
}

// razlozhenoList: наборы из двух мешочков и значки
function razlozhenoList(kuda, d) {
  d.nabory.forEach(function (nabor) {
    var stroka = polozhit(kuda, "div", "nabor", "");
    nabor.forEach(function (meshok) { meshokSBusinami(stroka, meshok); });
    znachkiPriznakov(stroka, false);
  });
  return kuda;
}

// meshokSBusinami: мешочек без подписи
function meshokSBusinami(kuda, predmety) {
  var meshok = polozhit(kuda, "div", "meshok", "");
  ryadRisunkov(meshok, predmety, false);
  return meshok;
}

// tablicaList: две половины таблицы рядом — «бусина, мешочек 1, мешочек 2»
function tablicaList(kuda, d) {
  var ryad = polozhit(kuda, "div", "dve-tablicy", "");
  var polovina = Math.ceil(d.predmety.length / 2);
  [0, polovina].forEach(function (s) { polovinaTablicy(ryad, d, s, polovina); });
  return kuda;
}

// polovinaTablicy: строки с s по s + n − 1
function polovinaTablicy(kuda, d, s, n) {
  var t = polozhit(kuda, "table", "tablica", "");
  var shapka = polozhit(t, "tr", "", "");
  polozhit(shapka, "th", "", "");
  d.meshochki.forEach(function (u, i) { polozhit(shapka, "th", "", (i + 1) + ": " + slovoUsloviya(u)); });
  d.predmety.slice(s, s + n).forEach(function (p, i) { strokaTablicy(t, p, s + i + 1); });
  return t;
}

// strokaTablicy: бусина с номером и две пустые клетки
function strokaTablicy(t, p, n) {
  var tr = polozhit(t, "tr", "", "");
  polozhit(tr, "td", "", "").appendChild(predmetSNomerom(p, true, n));
  polozhit(tr, "td", "pusto", "");
  polozhit(tr, "td", "pusto", "");
  return tr;
}

// krugiList: круги с бусинами на месте; «соедини линией» — пустые круги и бусины с номерами внизу
function krugiList(kuda, d) {
  var gde = zonyVerno(d);
  var pokaz = d;
  if (d.nizom) { pokaz = { predmety: [], l: d.l, p: d.p }; }
  polozhit(kuda, "div", "mesto-krugov", "").appendChild(krugi(pokaz, gde, null));
  if (d.nizom) { ryadRisunkov(kuda, d.predmety, true); }
  return kuda;
}

// zadachaList: текст задачи и пустые круги «красные» и «круглые» — рисовать точками
function zadachaList(kuda, d) {
  polozhit(kuda, "p", "zadacha", d.tekst);
  polozhit(kuda, "div", "mesto-krugov malo", "").appendChild(krugi({ predmety: [], l: { c: "k" }, p: { f: "krug" } }, [], null));
  return kuda;
}

// VIDY_LISTA: вид задания → слово, которое рисует его на листе
var VIDY_LISTA = {
  otmetit: otmetitList, vybor: vyborList, pary: paryList, razlozheno: razlozhenoList,
  tablica: tablicaList, krugi: krugiList, zadacha: zadachaList
};

/* Верхний слой: листы */

// zadanieNaListe: номер в кружке, задание, рисунок, окна
function zadanieNaListe(kuda, d) {
  var blok = polozhit(kuda, "section", "zadanie vid-" + d.vid, "");
  var shapka = polozhit(blok, "div", "shapka-zadaniya", "");
  polozhit(shapka, "span", "nomer-zadaniya", String(nomerNaListe(d)));
  polozhit(shapka, "h2", "", d.zagolovok);
  VIDY_LISTA[d.vid](blok, d);
  okna(blok, d);
  return blok;
}

// storona: новая страница листа; lico — с местом для имени и печати
function storona(n, lico) {
  var str = polozhit(Slova.el("listy"), "article", "storona", "");
  var shapka = polozhit(str, "header", "shapka", "");
  var zagolovok = "Лист " + n + ", оборот";
  if (lico) { zagolovok = "Лист " + n + ". " + TEKST.tema; }
  polozhit(shapka, "h1", "", zagolovok);
  if (lico) { polozhit(shapka, "span", "imya", "Имя: ____________________"); polozhit(shapka, "span", "pechat", "Печать"); }
  return str;
}

// zvezdy: «Для быстрых» — задания со звёздочкой листа n
function zvezdy(kuda, n) {
  var blok = polozhit(kuda, "section", "zvezdy", "");
  polozhit(blok, "h2", "", "★ Для быстрых");
  TEKST.ZVEZDY.forEach(function (z) { if (z.list === n) { zvezda(blok, z); } });
  return blok;
}

// zvezda: одно задание со звёздочкой и место для рисунка или ответа
function zvezda(kuda, z) {
  var blok = polozhit(kuda, "div", "zvezda", "");
  polozhit(blok, "p", "", "★ " + z.tekst);
  if (z.chisla) { formaKletok(polozhit(blok, "div", "okno", "Ответ:"), "□"); }
  else { polozhit(blok, "div", "risovat", ""); }
  return blok;
}

// list: лицо и оборот листа n
function list(n) {
  var storony = [storona(n, true), storona(n, false)];
  var i = 0;
  zadaniyaLista().forEach(function (d) {
    if (urokShaga(d.shag) === n) { zadanieNaListe(storony[Number(i >= NA_LICE[n])], d); i += 1; }
  });
  zvezdy(storony[1], n);
  return i;
}

// postroitListy: оба листа и кнопка печати
function postroitListy() {
  list(1);
  list(2);
  Slova.knopkaPechati("pechat");
  return true;
}

postroitListy();
