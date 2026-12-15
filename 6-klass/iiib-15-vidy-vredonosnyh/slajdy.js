"use strict";
/* Колода слайдов урока «Виды вредоносных программ». Данные — TEKST.SLAJDY (tekst.js).
   N — номер слайда; SHAG — кадр сцены атаки (0 стол, 1 лечение, 2 провал, 3 файлы заперты, 4 блокировка);
   SOBRANO — сколько верных слоёв щита уже стоит. */
var N = 0;
var SHAG = 0;
var SOBRANO = 0;
var KADROV = 5;
var PAUZA_MS = 1300;

/* Нижний слой: элементы */

// polozhit: новый элемент с классом и текстом внутрь родителя
function polozhit(kuda, teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  kuda.appendChild(uzel);
  return uzel;
}

// polozhitStroki: каждая строка — отдельный абзац с классом
function polozhitStroki(kuda, stroki, klass) {
  (stroki || []).forEach(function (s) { polozhit(kuda, "p", klass, s); });
  return kuda;
}

// ryad: строка таблицы; yachejki — [{tekst, klass}]
function ryad(tablica, teg, yachejki) {
  var tr = polozhit(tablica, "tr", "");
  yachejki.forEach(function (y) { polozhit(tr, teg, y.klass || "", y.tekst); });
  return tr;
}

// ranshePoUlike: чья улика идёт раньше
function ranshePoUlike(a, b) {
  return a.ulika - b.ulika;
}

// vidyPoUlikam: виды по порядку номеров улик
function vidyPoUlikam() {
  var spisok = TEKST.vidy.slice().sort(ranshePoUlike);
  return spisok;
}

/* Средний слой: виды слайдов; каждое слово кладёт содержимое слайда d в элемент m */

// titul: тема, название дела, курс
function titul(m, d) {
  polozhit(m, "h1", "", d.zagolovok);
  polozhit(m, "p", "pod", TEKST.nazvanie);
  polozhit(m, "p", "tusk", d.pod);
  return m;
}

// strokiSlajda: абзацы и строки, которые учитель открывает щелчком
function strokiSlajda(m, d) {
  polozhitStroki(m, d.stroki, "");
  polozhitStroki(m, d.shchelchki, "shchelchok");
  return m;
}

// spisokUlik: пять улик с номерами
function spisokUlik(kuda) {
  var spisok = polozhit(kuda, "ul", "uliki");
  vidyPoUlikam().forEach(function (v) {
    var li = polozhit(spisok, "li", "");
    polozhit(li, "b", "", v.ulika);
    polozhit(li, "span", "", v.sled);
  });
  return spisok;
}

// ulikiSlajda: пять улик и вопрос классу
function ulikiSlajda(m, d) {
  spisokUlik(m);
  polozhit(m, "p", "vopros", d.vopros);
  return m;
}

// veha: одна веха истории; «зачем» — по щелчку
function veha(kuda, v) {
  var d = polozhit(kuda, "div", "veha");
  polozhit(d, "span", "god", v.god);
  polozhit(d, "span", "kto", v.kto);
  polozhit(d, "span", "", v.chto);
  polozhit(d, "span", "zachem shchelchok", "Зачем: " + v.zachem);
  return d;
}

// istoriyaSlajda: лента вех
function istoriyaSlajda(m) {
  var lenta = polozhit(m, "div", "lenta");
  TEKST.istoriya.forEach(function (v) { veha(lenta, v); });
  return m;
}

// dosyeSlajda: слева улики, справа задание паре, запрос Алисе и напоминание
function dosyeSlajda(m, d) {
  var setka = polozhit(m, "div", "dva");
  spisokUlik(setka);
  var pravo = polozhit(setka, "div", "pravo");
  var ol = polozhit(pravo, "ol", "");
  d.stroki.forEach(function (s) { polozhit(ol, "li", "", s); });
  var zapros = polozhit(pravo, "div", "zapros");
  polozhit(zapros, "b", "", "Запрос Алисе — можно переписать под другой вид");
  polozhit(zapros, "span", "", TEKST.alisa);
  polozhit(pravo, "p", "napominanie", d.napominanie);
  return m;
}

// klyuchSlajda: улика → вид и выгода по щелчку
function klyuchSlajda(m) {
  var t = polozhit(m, "table", "tablica");
  ryad(t, "th", [{ tekst: "№" }, { tekst: "Улика" }, { tekst: "Кто это" }, { tekst: "Кому выгодно" }]);
  vidyPoUlikam().forEach(function (v) {
    var tr = ryad(t, "td", [{ tekst: v.ulika }, { tekst: v.sled }]);
    polozhit(polozhit(tr, "td", "otvet"), "span", "shchelchok", v.imya + " (" + v.bukva + ")");
    polozhit(polozhit(tr, "td", ""), "span", "shchelchok vmeste", v.vygoda);
  });
  return m;
}

// vydumkiSlajda: утверждения с листа; ответ и почему — по щелчку
function vydumkiSlajda(m) {
  var t = polozhit(m, "table", "tablica");
  TEKST.vydumki.forEach(function (v, i) {
    var tr = ryad(t, "td", [{ tekst: i + 1 }, { tekst: v.utv }]);
    var slovo = v.pravda ? "Правда" : "Выдумка";
    polozhit(polozhit(tr, "td", v.pravda ? "pravda" : "vydumka"), "span", "shchelchok", slovo);
    polozhit(polozhit(tr, "td", ""), "span", "shchelchok vmeste", v.pochemu);
  });
  return m;
}

// dvaSlajda: вводная строка, два случая и вывод по щелчку
function dvaSlajda(m, d) {
  polozhitStroki(m, d.stroki, "");
  var setka = polozhit(m, "div", "dva");
  d.karty.forEach(function (k) {
    var karta = polozhit(setka, "div", "karta shchelchok");
    polozhit(karta, "b", "", k.imya);
    polozhit(karta, "span", "", k.tekst);
  });
  polozhit(m, "p", "vyvod shchelchok", d.vyvod);
  return m;
}

// domSlajda: устройства одной домашней сети; первое защищено, остальные нет
function domSlajda(m, d) {
  var setka = polozhit(m, "div", "dom");
  d.ustrojstva.forEach(function (u, i) {
    var karta = polozhit(setka, "div", "karta " + (i === 0 ? "krepko" : "slabo"));
    polozhit(karta, "div", "znak", u[0]);
    polozhit(karta, "b", "", u[1]);
    polozhit(karta, "span", "", u[2]);
  });
  polozhit(m, "p", "vyvod shchelchok", d.vyvod);
  return m;
}

/* Средний слой: сцена атаки */

// stol: рабочий стол с файлами; zaperto — файлы под замком
function stol(m, fajly, zaperto) {
  var s = polozhit(m, "div", "stol");
  var ikony = polozhit(s, "div", "ikony");
  fajly.forEach(function (f) {
    var i = polozhit(ikony, "div", "ikona");
    polozhit(i, "span", "", zaperto ? "🔒" : f[0]);
    i.appendChild(document.createTextNode(f[1]));
  });
  var polosa = polozhit(s, "div", "polosa");
  polozhit(polosa, "span", "", "Компьютер учителя");
  polozhit(polosa, "span", "", new Date().toTimeString().slice(0, 5));
  return s;
}

// okno: окно антивируса — своё простое оформление, без логотипа
function okno(kuda, proval) {
  var t = TEKST.scena;
  var o = polozhit(kuda, "div", proval ? "okno proval" : "okno");
  polozhit(o, "div", "shapka-okna", proval ? t.proval : t.nachalo);
  var telo = polozhit(o, "div", "telo");
  polozhit(telo, "p", "", proval ? t.prichina : t.hod);
  polozhit(polozhit(telo, "div", "hod"), "i", "");
  return o;
}

// blokirovka: красный экран на всю доску
function blokirovka(kuda) {
  var b = polozhit(kuda, "div", "blokirovka");
  polozhit(b, "div", "zamok", "🔒");
  polozhit(b, "h1", "", TEKST.scena.blok);
  polozhit(b, "p", "", TEKST.scena.blokTekst);
  return b;
}

// scena: кадр атаки по номеру SHAG
function scena(m) {
  m.textContent = "";
  var s = stol(m, TEKST.scena.fajly, SHAG >= 3);
  if (SHAG === 1) { okno(s, false); }
  if (SHAG === 2 || SHAG === 3) { okno(s, true); }
  if (SHAG === 4) { blokirovka(s); }
  return s;
}

/* Средний слой: щит */

// veren: верный ли слой
function veren(sloj) {
  return sloj.veren;
}

// vernyhSloev: сколько слоёв щита верные
function vernyhSloev() {
  var n = TEKST.shchit.filter(veren).length;
  return n;
}

// shchitSlajda: слои кнопками, счёт и ответ на последний выбор
function shchitSlajda(m, d) {
  SOBRANO = 0;
  polozhit(m, "p", "podskazka", d.podskazka);
  var sloi = polozhit(m, "div", "sloi");
  TEKST.shchit.forEach(function (s) {
    var b = Slova.knopka(s.imya, function () { postavitSloj(b, s); }, "sloj");
    sloi.appendChild(b);
  });
  polozhit(m, "p", "otvet-shchita", "Щит пуст. С чего начнём?").id = "otvet";
  polozhit(m, "p", "schet", "Слоёв: 0 из " + vernyhSloev()).id = "schet";
  return m;
}

// postavitSloj: выбранный слой — верный встаёт в щит, ложный объясняет ошибку
function postavitSloj(knopka, sloj) {
  knopka.disabled = true;
  knopka.classList.add(sloj.veren ? "verno" : "mimo");
  SOBRANO += sloj.veren ? 1 : 0;
  Slova.el("otvet").textContent = sloj.otvet;
  Slova.el("schet").textContent = "Слоёв: " + SOBRANO + " из " + vernyhSloev();
  if (SOBRANO === vernyhSloev()) { setTimeout(ozhivit, 2 * PAUZA_MS); }
  return SOBRANO;
}

// strokaPozzhe: строка восстановления номер i — в свою очередь
function strokaPozzhe(spisok, tekst, i) {
  setTimeout(polozhit, i * PAUZA_MS, spisok, "p", "", "✔ " + tekst);
  return i;
}

// ozhivit: щит собран — три строки по очереди, затем рабочий стол; ушли со слайда — ничего
function ozhivit() {
  var m = Slova.el("slajd");
  var nado = TEKST.SLAJDY[N].vid === "shchit";
  if (nado) {
    m.textContent = "";
    document.body.classList.add("bez-paneli");
    var spisok = polozhit(polozhit(m, "div", "blokirovka"), "div", "ozhivaet");
    TEKST.ozhivanie.forEach(function (s, i) { strokaPozzhe(spisok, s, i); });
    setTimeout(zhivojStol, TEKST.ozhivanie.length * PAUZA_MS);
  }
  return nado;
}

// zhivojStol: рабочий стол снова открыт, файлы на месте, симуляция завершена
function zhivojStol() {
  var nado = TEKST.SLAJDY[N].vid === "shchit";
  if (nado) {
    var m = Slova.el("slajd");
    m.textContent = "";
    polozhit(stol(m, TEKST.scena.fajly.slice(0, -1), false), "p", "itog", TEKST.konecSimulyacii);
  }
  return nado;
}

/* Верхний слой: колода */

var VIDY_SLAJDOV = { titul: titul, stroki: strokiSlajda, uliki: ulikiSlajda, istoriya: istoriyaSlajda, dosye: dosyeSlajda,
  klyuch: klyuchSlajda, vydumki: vydumkiSlajda, dva: dvaSlajda, dom: domSlajda, shchit: shchitSlajda, scena: scena };

// perejti: показать слайд n с начала
function perejti(n) {
  N = Math.max(0, Math.min(TEKST.SLAJDY.length - 1, Number(n)));
  SHAG = 0;
  var d = TEKST.SLAJDY[N];
  var m = Slova.el("slajd");
  m.textContent = "";
  m.className = "slajd vid-" + d.vid;
  document.body.classList.toggle("bez-paneli", d.vid === "scena");
  if (d.vid !== "titul") { polozhit(m, "h2", "", d.zagolovok); }
  VIDY_SLAJDOV[d.vid](m, d);
  Slova.el("nomer").textContent = (N + 1) + " / " + TEKST.SLAJDY.length;
  Slova.el("etap").textContent = d.etap;
  return N;
}

// otkryt: показать следующую скрытую строку; соседка с классом vmeste открывается с ней
function otkryt() {
  var s = document.querySelectorAll("#slajd .shchelchok:not(.vidno)");
  if (s.length > 0) { s[0].classList.add("vidno"); }
  if (s.length > 1 && s[1].classList.contains("vmeste")) { s[1].classList.add("vidno"); }
  return s.length > 0;
}

// sleduyushchijKadr: следующий кадр сцены атаки; кадры кончились или это не сцена — false
function sleduyushchijKadr() {
  var est = TEKST.SLAJDY[N].vid === "scena" && SHAG < KADROV - 1;
  if (est) { SHAG += 1; scena(Slova.el("slajd")); }
  return est;
}

// vpered: кадр сцены, скрытая строка или следующий слайд
function vpered() {
  var sdelano = sleduyushchijKadr() || otkryt();
  if (!sdelano && N < TEKST.SLAJDY.length - 1) { perejti(N + 1); }
  return N;
}

// nazad: предыдущий слайд
function nazad() {
  var n = perejti(N - 1);
  return n;
}

// klavisha: стрелки, пробел, PageUp и PageDown листают колоду
function klavisha(e) {
  var kuda = Slova.napravlenieKlavishi(e);
  if (kuda !== 0) { e.preventDefault(); }
  if (kuda > 0) { vpered(); }
  if (kuda < 0) { nazad(); }
  return kuda;
}

// shchelchokPoStolu: касание доски на сцене — следующий кадр; на «ожившем» столе — следующий слайд
function shchelchokPoStolu(e) {
  var nado = !!e.target.closest(".stol");
  if (nado) { vpered(); }
  return nado;
}

// vesEkran: слайды на всю доску; браузер не умеет или запретил — остаёмся как есть
function vesEkran() {
  var mozhno = !!document.documentElement.requestFullscreen;
  if (mozhno) { document.documentElement.requestFullscreen().catch(function () {}); }
  return mozhno;
}

// nomerSlajda: номер открытого слайда для меню учителя
function nomerSlajda() {
  return String(N);
}

// snyatFokus: кнопка не держит фокус — пробел листает слайды, а не нажимает её снова
function snyatFokus() {
  var uzel = document.activeElement;
  if (uzel) { uzel.blur(); }
  return uzel;
}

// nachat: кнопки, клавиши, меню учителя, первый слайд
function nachat() {
  Slova.el("vpered").addEventListener("click", vpered);
  Slova.el("nazad").addEventListener("click", nazad);
  Slova.el("ves-ekran").addEventListener("click", vesEkran);
  Slova.el("slajd").addEventListener("click", shchelchokPoStolu);
  document.addEventListener("click", snyatFokus);
  document.addEventListener("keydown", klavisha);
  Slova.podklyuchitMenu({ ekrany: Slova.spisokSlajdov(TEKST.SLAJDY), perejti: perejti, tekushchij: nomerSlajda });
  perejti(0);
  return N;
}

nachat();
