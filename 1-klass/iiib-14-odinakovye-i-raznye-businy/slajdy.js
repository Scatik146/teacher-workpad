"use strict";
/* Колода слайдов урока «Одинаковые и разные бусины»: одно задание — один слайд, плюс слайд «счёт на фалангах».
   Данные — TEKST.SLAJDY (tekst.js), счёт и рисунки — businy.js.
   N — номер слайда; GDE — где сейчас предметы слайда: номер мешочка (−1 — куча) или зона кругов. */
var N = 0;
var GDE = [];

/* Нижний слой: элементы */

// polozhit: новый элемент с классом и текстом внутрь родителя
function polozhit(kuda, teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  kuda.appendChild(uzel);
  return uzel;
}

// zapolnit: список из n одинаковых значений z
function zapolnit(n, z) {
  var spisok = [];
  while (spisok.length < n) { spisok.push(z); }
  return spisok;
}

// obvesti: щелчок по предмету или значку — обвести или снять обводку
function obvesti(uzel) {
  uzel.classList.toggle("obveden");
  return uzel;
}

// predmetDlyaShchelchka: рисунок предмета, щелчок — обвести; nomer — подпись под ним
function predmetDlyaShchelchka(p, nomer) {
  var uzel = risunokPredmeta(p);
  if (nomer) { polozhit(uzel, "span", "nomer", String(nomer)); }
  uzel.addEventListener("click", function () { obvesti(uzel); });
  return uzel;
}

// ryadPredmetov: предметы в ряд; nomera — подписать номера
function ryadPredmetov(kuda, predmety, nomera) {
  var ryad = polozhit(kuda, "div", "ryad", "");
  predmety.forEach(function (p, i) { ryad.appendChild(predmetDlyaShchelchka(p, nomera ? i + 1 : 0)); });
  return ryad;
}

// znachkiDlyaShchelchka: значки признаков; щелчок — обвести; ravno — ещё и «=»
function znachkiDlyaShchelchka(kuda, ravno) {
  var ryad = polozhit(kuda, "div", "znachki", "");
  if (ravno) { ryad.appendChild(Slova.sozdat("span", "ravno", "=")); }
  ["c", "f", "r"].forEach(function (k) { ryad.appendChild(znachok(k)); });
  Array.prototype.forEach.call(ryad.children, function (z) { z.addEventListener("click", function () { obvesti(z); }); });
  return ryad;
}

/* Средний слой: строки, которые учитель открывает щелчком */

// strokaSlajda: одна скрытая строка; у строки «признаки» — ещё три значка
function strokaSlajda(kuda, d, s) {
  var p = polozhit(kuda, "p", "shchelchok", otvetStroki(d, s).tekst);
  if (s.priznaki) { ["c", "f", "r"].forEach(function (k) { p.appendChild(znachok(k)); }); }
  return p;
}

// strokiSlajda: все строки слайда — по щелчку «вперёд»
function strokiSlajda(m, d) {
  var blok = polozhit(m, "div", "stroki", "");
  (d.stroki || []).forEach(function (s) { strokaSlajda(blok, d, s); });
  return blok;
}

// metka: кто работает; у задания листа — номер на листе
function metka(d) {
  var t = TEKST.KTO[d.kto];
  if (d.kto === "list") { t += ", задание " + nomerNaListe(d); }
  return t;
}

/* Виды слайдов */

// otmetitSlajd: предметы, которые можно обвести щелчком
function otmetitSlajd(m, d) {
  ryadPredmetov(m, d.predmety, d.kto === "list");
  return m;
}

// vyborSlajd: ряды предметов, у каждого — три значка признаков
function vyborSlajd(m, d) {
  d.ryady.forEach(function (r) {
    var stroka = polozhit(m, "div", "vybor", "");
    ryadPredmetov(stroka, r, false);
    znachkiDlyaShchelchka(stroka, false);
  });
  return m;
}

// paryJSlajd: пары бусин, у каждой — «=» и три значка
function paryJSlajd(m, d) {
  var setka = polozhit(m, "div", "pary", "");
  d.pary.forEach(function (para) {
    var blok = polozhit(setka, "div", "para", "");
    ryadPredmetov(blok, para, false);
    znachkiDlyaShchelchka(blok, true);
  });
  return m;
}

// rukaSlajd: ладонь с номерами фаланг
function rukaSlajd(m) {
  var blok = polozhit(m, "div", "ruka-blok", "");
  blok.appendChild(ruka());
  return m;
}

// gruppaPoPriznaku: предметы, разложенные по признаку k, — мешочки с подписями
function gruppaPoPriznaku(kuda, predmety, k) {
  var stolbec = polozhit(kuda, "div", "razbivka", "");
  polozhit(stolbec, "h3", "", "По признаку «" + TEKST.PRIZNAKI[k] + "»");
  var znacheniya = [];
  predmety.forEach(function (p) { if (znacheniya.indexOf(busina(p)[k]) < 0) { znacheniya.push(busina(p)[k]); } });
  znacheniya.forEach(function (z) { meshokSPredmetami(stolbec, odnoUslovie(k, z), predmety); });
  return stolbec;
}

// odnoUslovie: условие из одного признака
function odnoUslovie(k, z) {
  var u = {};
  u[k] = z;
  return u;
}

// meshokSPredmetami: мешочек с подписью и всеми предметами, которые подходят под условие
function meshokSPredmetami(kuda, u, predmety) {
  var meshok = polozhit(kuda, "div", "meshok", "");
  meshok.appendChild(podpisMnozhestva(u));
  var vnutri = polozhit(meshok, "div", "vnutri", "");
  predmety.forEach(function (p) { if (podhodit(p, u)) { vnutri.appendChild(risunokPredmeta(p)); } });
  return meshok;
}

// gruppySlajd: одни и те же бусины, разложенные по двум признакам
function gruppySlajd(m, d) {
  var ryad = polozhit(m, "div", "razbivki", "");
  d.razbivki.forEach(function (k) { gruppaPoPriznaku(ryad, d.predmety, k); });
  return m;
}

// razlozhenoSlajd: готовые наборы из двух мешочков и значки, по какому признаку
function razlozhenoSlajd(m, d) {
  d.nabory.forEach(function (nabor) {
    var stroka = polozhit(m, "div", "nabor", "");
    nabor.forEach(function (meshok) { meshokGotovyj(stroka, meshok); });
    znachkiDlyaShchelchka(stroka, false);
  });
  return m;
}

// meshokGotovyj: мешочек без подписи с данными бусинами
function meshokGotovyj(kuda, predmety) {
  var meshok = polozhit(kuda, "div", "meshok", "");
  var vnutri = polozhit(meshok, "div", "vnutri", "");
  predmety.forEach(function (p) { vnutri.appendChild(risunokPredmeta(p)); });
  return meshok;
}

// tablicaSlajd: таблица «бусина — мешочек 1 — мешочек 2»; щелчок по клетке ставит галочку
function tablicaSlajd(m, d) {
  var t = polozhit(m, "table", "tablica", "");
  var shapka = polozhit(t, "tr", "", "");
  polozhit(shapka, "th", "", "");
  d.meshochki.forEach(function (u, i) { polozhit(shapka, "th", "", "Мешочек " + (i + 1) + ": " + slovoUsloviya(u)); });
  d.predmety.forEach(function (p, i) { strokaTablicy(t, p, i); });
  return m;
}

// strokaTablicy: бусина с номером и две клетки для галочки
function strokaTablicy(t, p, i) {
  var tr = polozhit(t, "tr", "", "");
  var td = polozhit(tr, "td", "", "");
  td.appendChild(predmetDlyaShchelchka(p, i + 1));
  [0, 1].forEach(function () {
    var kletka = polozhit(tr, "td", "galka", "");
    kletka.addEventListener("click", function () { kletka.textContent = kletka.textContent ? "" : "✓"; });
  });
  return tr;
}

// zadachaSlajd: текст задачи и пустые круги «красные» и «круглые»
function zadachaSlajd(m, d) {
  polozhit(m, "p", "zadacha", d.tekst);
  m.appendChild(krugi({ predmety: [], l: { c: "k" }, p: { f: "krug" } }, [], null));
  return m;
}

/* Средний слой: мешочки и круги, которые меняются щелчком */

// sleduyushchijMeshok: куча → мешочек 1 → … → куча
function sleduyushchijMeshok(i) {
  var n = TEKST.SLAJDY[N].meshochki.length;
  GDE[i] = GDE[i] + 1;
  if (GDE[i] >= n) { GDE[i] = -1; }
  narisovatMeshochki();
  return GDE[i];
}

// narisovatMeshochki: куча и мешочки по GDE; щелчок по бусине — в следующий мешочек
function narisovatMeshochki() {
  var d = TEKST.SLAJDY[N];
  var pole = Slova.el("pole");
  pole.textContent = "";
  var kucha = polozhit(pole, "div", "kucha", "");
  var mesta = [];
  d.meshochki.forEach(function (u) { mesta.push(meshokPustoj(pole, u)); });
  mesta.push(kucha);
  d.predmety.forEach(function (p, i) { polozhitVMeshok(mestoBusiny(mesta, GDE[i]), p, i); });
  return pole;
}

// mestoBusiny: мешочек номер g; −1 — куча (она последняя в списке мест)
function mestoBusiny(mesta, g) {
  var mesto = mesta[g];
  if (g < 0) { mesto = mesta[mesta.length - 1]; }
  return mesto;
}

// meshokPustoj: мешочек с подписью; бусины кладутся в его .vnutri
function meshokPustoj(kuda, u) {
  var meshok = polozhit(kuda, "div", "meshok", "");
  meshok.appendChild(podpisMnozhestva(u));
  var vnutri = polozhit(meshok, "div", "vnutri", "");
  return vnutri;
}

// polozhitVMeshok: бусина в кучу или мешочек; щелчок — дальше
function polozhitVMeshok(kuda, p, i) {
  var uzel = risunokPredmeta(p);
  uzel.addEventListener("click", function () { sleduyushchijMeshok(i); });
  kuda.appendChild(uzel);
  return uzel;
}

// meshochkiSlajd: поле, все бусины в куче
function meshochkiSlajd(m, d) {
  polozhit(m, "div", "pole-meshochkov", "").id = "pole";
  GDE = zapolnit(d.predmety.length, -1);
  narisovatMeshochki();
  return m;
}

// sleduyushchayaZona: вне → левый → правый → пересечение → вне
function sleduyushchayaZona(i) {
  GDE[i] = ZONY[(ZONY.indexOf(GDE[i]) + 1) % ZONY.length];
  narisovatKrugi();
  return GDE[i];
}

// narisovatKrugi: круги по GDE; щелчок — обвести (otmechat) или передвинуть; лист — без щелчков
function narisovatKrugi() {
  var d = TEKST.SLAJDY[N];
  var pole = Slova.el("pole");
  var pri = sleduyushchayaZona;
  if (d.otmechat) { pri = function (i, uzel) { obvesti(uzel); }; }
  if (d.kto === "list") { pri = null; }
  pole.textContent = "";
  pole.appendChild(krugi(d, GDE, pri));
  return pole;
}

// nachaloKrugov: где бусины в начале — все вне, все на месте или как разложил Говорун
function nachaloKrugov(d) {
  var gde = d.start;
  if (d.start === "vne") { gde = zapolnit(d.predmety.length, "vne"); }
  if (d.start === "verno") { gde = zonyVerno(d); }
  return gde.slice();
}

// krugiSlajd: поле кругов; у листа «соедини линией» — бусины с номерами внизу
function krugiSlajd(m, d) {
  polozhit(m, "div", "pole-krugov", "").id = "pole";
  GDE = nachaloKrugov(d);
  narisovatKrugi();
  if (d.nizom) { ryadPredmetov(m, d.predmety, true); }
  return m;
}

// VIDY_SLAJDOV: вид слайда → слово, которое его строит
var VIDY_SLAJDOV = {
  otmetit: otmetitSlajd, vybor: vyborSlajd, pary: paryJSlajd, ruka: rukaSlajd, gruppy: gruppySlajd,
  razlozheno: razlozhenoSlajd, tablica: tablicaSlajd, zadacha: zadachaSlajd, meshochki: meshochkiSlajd, krugi: krugiSlajd
};

/* Верхний слой: колода */

// etapSlajda: «Урок 1 · шаг 2 · задание 2.3»
function etapSlajda(d) {
  var t = "Урок " + urokShaga(d.shag) + " · шаг " + d.shag;
  if (d.zadanie) { t += " · задание " + d.zadanie; }
  return t;
}

// perejti: показать слайд n с начала
function perejti(n) {
  N = Math.max(0, Math.min(TEKST.SLAJDY.length - 1, Number(n)));
  var d = TEKST.SLAJDY[N];
  var m = Slova.el("slajd");
  m.textContent = "";
  m.className = "slajd vid-" + d.vid + " shag-" + d.shag;
  polozhit(m, "div", "metka kto-" + d.kto, metka(d));
  polozhit(m, "h2", "", d.zagolovok);
  VIDY_SLAJDOV[d.vid](polozhit(m, "div", "glavnoe", ""), d);
  strokiSlajda(m, d);
  Slova.el("nomer").textContent = (N + 1) + " / " + TEKST.SLAJDY.length;
  Slova.el("etap").textContent = etapSlajda(d);
  return N;
}

// otkryt: показать следующую скрытую строку
function otkryt() {
  var s = document.querySelectorAll("#slajd .shchelchok:not(.vidno)");
  if (s.length > 0) { s[0].classList.add("vidno"); }
  return s.length > 0;
}

// vpered: скрытая строка или следующий слайд
function vpered() {
  var sdelano = otkryt();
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
  document.addEventListener("click", snyatFokus);
  document.addEventListener("keydown", klavisha);
  Slova.podklyuchitMenu({ ekrany: Slova.spisokSlajdov(TEKST.SLAJDY), perejti: perejti, tekushchij: nomerSlajda });
  perejti(0);
  return N;
}

nachat();
