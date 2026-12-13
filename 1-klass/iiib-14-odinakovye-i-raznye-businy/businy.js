"use strict";
/* Бусины, вещи, мешочки и круги урока: признаки, счёт, ответы, рисунки SVG.
   Одно знание — одно место: ответы слайдов, листов и конспекта считает только этот файл.
   Читают slajdy.js, listy.js, konspekt.js; данные — TEKST (tekst.js), образцы — в его шапке.
   Зона в кругах — "l" (только левый), "p" (только правый), "oba" (пересечение), "vne". */
var SVG_NS = "http://www.w3.org/2000/svg";
var ZONY = ["vne", "l", "p", "oba"];
var MESTA = {
  l: [[335, 270], [260, 210], [260, 330], [335, 150], [335, 390], [215, 270], [400, 410]],
  p: [[665, 270], [740, 210], [740, 330], [665, 150], [665, 390], [785, 270], [600, 410]],
  oba: [[500, 180], [500, 270], [500, 360], [445, 225], [555, 225], [445, 315], [555, 315]],
  vne: [[70, 90], [70, 200], [70, 320], [70, 450], [930, 90], [930, 200], [930, 320], [930, 450]]
};

/* Нижний слой: признаки и счёт */

// busina: разобрать код бусины в {c, f, r}
function busina(kod) {
  var chasti = String(kod).split("-");
  var b = { c: chasti[0], f: chasti[1], r: chasti[2] || "b" };
  return b;
}

// priznakiPredmeta: признаки предмета — у вещи только цвет
function priznakiPredmeta(p) {
  var pr = busina(p);
  if (TEKST.VESHCHI[p]) { pr = { c: TEKST.VESHCHI[p].c }; }
  return pr;
}

// sovpadaet: все названные в условии признаки предмета совпадают
function sovpadaet(pr, u) {
  var da = true;
  ["c", "f", "r"].forEach(function (k) { if (k in u && u[k] !== pr[k]) { da = false; } });
  return da;
}

// podhoditLyuboe: предмет подходит хотя бы под одно условие списка
function podhoditLyuboe(p, spisok) {
  var da = false;
  spisok.forEach(function (x) { if (podhodit(p, x)) { da = true; } });
  return da;
}

// podhodit: предмет подходит под условие (или под любое из ili)
function podhodit(p, u) {
  var da = sovpadaet(priznakiPredmeta(p), u);
  if (u.ili) { da = podhoditLyuboe(p, u.ili); }
  return da;
}

// skolko: сколько предметов подходит под условие
function skolko(predmety, u) {
  var n = 0;
  predmety.forEach(function (p) { if (podhodit(p, u)) { n += 1; } });
  return n;
}

// zona: место предмета в кругах по условиям левого и правого круга
function zona(p, l, pr) {
  var vL = podhodit(p, l);
  var vP = podhodit(p, pr);
  var z = "vne";
  if (vL && vP) { z = "oba"; } else if (vL) { z = "l"; } else if (vP) { z = "p"; }
  return z;
}

// zonyVerno: верные зоны всех бусин слайда
function zonyVerno(d) {
  var z = [];
  d.predmety.forEach(function (p) { z.push(zona(p, d.l, d.p)); });
  return z;
}

// obshchieRyada: признаки, одинаковые у всех предметов ряда (вещи — только цвет)
function obshchieRyada(ryad) {
  var k = [];
  ["c", "f", "r"].forEach(function (n) { if (odinakovyPriznak(ryad, n)) { k.push(n); } });
  return k;
}

// odinakovyPriznak: у всех предметов признак n есть и он один и тот же
function odinakovyPriznak(ryad, n) {
  var pervyj = priznakiPredmeta(ryad[0])[n];
  var da = pervyj !== undefined;
  ryad.forEach(function (p) { if (priznakiPredmeta(p)[n] !== pervyj) { da = false; } });
  return da;
}

// odinakovyVMeshke: у всех бусин мешочка признак k один и тот же — его значение, иначе null
function odinakovyVMeshke(meshok, k) {
  var znach = busina(meshok[0])[k];
  meshok.forEach(function (p) { if (busina(p)[k] !== znach) { znach = null; } });
  return znach;
}

// priznakRazbivki: признак, одинаковый внутри каждого мешочка и разный у мешочков
// delitPoPriznaku: внутри мешочков признак k одинаковый, а у двух мешочков — разный
function delitPoPriznaku(nabor, k) {
  var a = odinakovyVMeshke(nabor[0], k);
  var b = odinakovyVMeshke(nabor[1], k);
  return a !== null && b !== null && a !== b;
}

// priznakRazbivki: признак, по которому разложены два мешочка (нет — null)
function priznakRazbivki(nabor) {
  var najden = null;
  ["r", "f", "c"].forEach(function (k) { if (delitPoPriznaku(nabor, k)) { najden = k; } });
  return najden;
}

// slovoScheta: один, пара или куча
function slovoScheta(n) {
  var i = Math.min(n, 3) - 1;
  return TEKST.SLOVA_SCHETA[Math.max(i, 0)];
}

/* Средний слой: подписи и ответы строк */

// slovoUsloviya: «красные», «круглые», «маленькие» — через запятую
function slovoUsloviya(u) {
  var s = [];
  if (u.c) { s.push(TEKST.CVETA[u.c].mn); }
  if (u.f) { s.push(TEKST.FORMY[u.f].mn); }
  if (u.r) { s.push(TEKST.RAZMERY[u.r].mn); }
  return s.join(", ");
}

// imyaBusiny: «красная круглая» — для ключей конспекта
function imyaBusiny(kod) {
  var b = busina(kod);
  var slova = [TEKST.CVETA[b.c].odna, TEKST.FORMY[b.f].odna];
  if (b.r === "m") { slova.unshift("маленькая"); }
  return slova.join(" ");
}

// chislaKrugov: в левом всего, в правом всего, в обоих, всего бусин — по слайду с кругами
function chislaKrugov(d) {
  var ch = { a: skolko(d.predmety, d.l), b: skolko(d.predmety, d.p), vsego: d.predmety.length };
  ch.oba = 0;
  zonyVerno(d).forEach(function (z) { if (z === "oba") { ch.oba += 1; } });
  return ch;
}

// chislaSlajda: числа для формул — из кругов или из задачи
function chislaSlajda(d) {
  var ch = d.chisla;
  if (!ch) { ch = chislaKrugov(d); }
  return ch;
}

// summa: «Всего: 3 + 3 + 3 = 9»
function summa(d, s) {
  var n = [];
  var itog = 0;
  s.chasti.forEach(function (u) { n.push(skolko(d.predmety, u)); itog += skolko(d.predmety, u); });
  return { tekst: s.tekst + ": " + n.join(" + ") + " = " + itog, otvet: itog };
}

// raznost: «Синих, но не квадратных: 5 − 3 = 2»
function raznost(d, s) {
  var a = skolko(d.predmety, s.vse);
  var b = skolko(d.predmety, s.chast);
  return { tekst: s.tekst + ": " + a + " − " + b + " = " + (a - b), otvet: a - b };
}

// obedinenie: «В объединении: 4 + 4 − 2 = 6»
function obedinenie(d) {
  var ch = chislaSlajda(d);
  var n = ch.a + ch.b - ch.oba;
  return { tekst: "В объединении: " + ch.a + " + " + ch.b + " − " + ch.oba + " = " + n, otvet: n };
}

// ni: «Ни в одном: 7 − 6 = 1» — по кругам, мешочкам таблицы или задаче
function ni(d) {
  var ch = chislaSlajda(d);
  var vnutri = ch.a + ch.b - ch.oba;
  return { tekst: "Ни в одном: " + ch.vsego + " − " + vnutri + " = " + (ch.vsego - vnutri), otvet: ch.vsego - vnutri };
}

// zadacha: «12 − (5 + 6 − 2) = 3»
function zadacha(d) {
  var ch = d.chisla;
  var n = ch.vsego - (ch.a + ch.b - ch.oba);
  return { tekst: "Ни красных, ни круглых: " + ch.vsego + " − (" + ch.a + " + " + ch.b + " − " + ch.oba + ") = " + n, otvet: n };
}

// FORMULY: имя формулы строки → слово, которое её считает
var FORMULY = { summa: summa, raznost: raznost, obedinenie: obedinenie, ni: ni, zadacha: zadacha };

// slajdDlyaNi: для таблицы мешочков «ни в один» считается как в кругах
function slajdDlyaNi(d) {
  var s = d;
  if (d.meshochki && !d.l) { s = { predmety: d.predmety, l: d.meshochki[0], p: d.meshochki[1] }; }
  return s;
}

// otvetStroki: текст и число строки-счёта; простая строка — сам текст, число null
function otvetStroki(d, s) {
  var o = { tekst: String(s), otvet: null };
  if (s.schet) { o = { tekst: s.schet + ": " + skolko(d.predmety, s.gde), otvet: skolko(d.predmety, s.gde) }; }
  if (s.formula) { o = FORMULY[s.formula](slajdDlyaNi(d), s); }
  if (s.slova) { o = { tekst: "Это " + slovoScheta(skolko(d.predmety, s.gde)), otvet: slovoScheta(skolko(d.predmety, s.gde)) }; }
  if (otvetOsobyj(d, s) !== null) { o = { tekst: otvetOsobyj(d, s), otvet: null }; }
  return o;
}

// imenaPriznakov: «цвет, форма»; все три — «одинаковые (=)»
function imenaPriznakov(k) {
  var imena = [];
  k.forEach(function (n) { imena.push(TEKST.PRIZNAKI[n]); });
  var t = imena.join(", ");
  if (k.length === 3) { t = "одинаковые (=)"; }
  return t;
}

// poNomeram: «1 — …; 2 — …» по списку и слову-ответу
function poNomeram(spisok, slovo) {
  var chasti = [];
  spisok.forEach(function (x, i) { chasti.push((i + 1) + " — " + slovo(x)); });
  return chasti.join("; ");
}

// imyaRazbivki: признак, по которому разложен набор
function imyaRazbivki(nabor) {
  var k = priznakRazbivki(nabor);
  return TEKST.PRIZNAKI[k];
}

// zonyNomerami: «в пересечении: № 1, 5; в левом круге: № 3» — по верным зонам; imena — как назвать зоны
function zonyNomerami(d, imena) {
  var z = zonyVerno(slajdDlyaNi(d));
  var chasti = [];
  ["oba", "l", "p", "vne"].forEach(function (imya) { chasti = dobavitZonu(chasti, z, imya, imena); });
  return chasti.join("; ");
}

// dobavitZonu: номера предметов зоны imya одной частью ответа (зона пустая — ничего)
function dobavitZonu(chasti, z, imya, imena) {
  var nomera = [];
  z.forEach(function (x, i) { if (x === imya) { nomera.push(i + 1); } });
  if (nomera.length > 0) { chasti.push(imena[imya] + ": № " + nomera.join(", ")); }
  return chasti;
}

// tekstOshibok: «синяя квадратная — её место в левом круге»
function tekstOshibok(d) {
  var t = [];
  oshibkiKrugov(d).forEach(function (o) { t.push(imyaBusiny(d.predmety[o.i]) + " — её место " + IMENA_ZON[o.verno]); });
  return "Ошибки: " + t.join("; ");
}

// OSOBYE: особая строка ответа → слово, которое пишет её текст
var OSOBYE = {
  priznaki: function () { return "Признаки: цвет, форма, размер"; },
  otvetVybora: function (d) { return poNomeram(d.ryady, function (r) { return imenaPriznakov(obshchieRyada(r)); }); },
  otvetPar: function (d) { return poNomeram(d.pary, function (r) { return imenaPriznakov(obshchieRyada(r)); }); },
  otvetNaborov: function (d) { return poNomeram(d.nabory, imyaRazbivki); },
  otvetTablicy: function (d) { return zonyNomerami(d, IMENA_MESHKOV); }
};

// otvetOsobyj: текст особой строки (значки, ряды, пары, наборы, таблица, зоны); не особая — null
function otvetOsobyj(d, s) {
  var t = null;
  Object.keys(OSOBYE).forEach(function (k) { if (s[k]) { t = OSOBYE[k](d); } });
  if (s.zona === "oshibki") { t = tekstOshibok(d); }
  if (s.zona === "spisok") { t = zonyNomerami(d, IMENA_ZON); }
  return t;
}

// oshibkiKrugov: бусины, которые стоят не на своём месте, — номера и верные зоны
function oshibkiKrugov(d) {
  var verno = zonyVerno(d);
  var spisok = [];
  d.start.forEach(function (z, i) { spisok = dobavitOshibku(spisok, z, verno[i], i); });
  return spisok;
}

// dobavitOshibku: зона z не совпала с верной — записать номер и верную зону
function dobavitOshibku(spisok, z, verno, i) {
  if (z !== verno) { spisok.push({ i: i, verno: verno }); }
  return spisok;
}

// IMENA_ZON: как сказать зону детям
var IMENA_ZON = { l: "в левом круге", p: "в правом круге", oba: "в пересечении", vne: "вне кругов" };
var IMENA_MESHKOV = { l: "только в первый", p: "только во второй", oba: "в оба мешочка", vne: "ни в один" };

/* Нижний слой: рисунки */

// svg: новый элемент SVG с атрибутами
function svg(teg, atr) {
  var uzel = document.createElementNS(SVG_NS, teg);
  Object.keys(atr || {}).forEach(function (k) { uzel.setAttribute(k, atr[k]); });
  return uzel;
}

// figura: форма бусины в квадрате −50…50; m — масштаб размера
function figura(f, m) {
  var r = 44 * m;
  var uzel = svg("circle", { cx: 0, cy: 0, r: r });
  if (f === "kvadrat") { uzel = svg("rect", { x: -r * 0.9, y: -r * 0.9, width: r * 1.8, height: r * 1.8, rx: r * 0.18 }); }
  if (f === "treug") { uzel = svg("polygon", { points: "0," + (-r) + " " + (r * 1.05) + "," + (r * 0.8) + " " + (-r * 1.05) + "," + (r * 0.8) }); }
  return uzel;
}

// risunokBusiny: SVG бусины — фигура цвета и дырочка для нитки
function risunokBusiny(kod) {
  var b = busina(kod);
  var m = 1;
  if (b.r === "m") { m = 0.58; }
  var kartinka = svg("svg", { viewBox: "-50 -50 100 100", "class": "busina", "aria-label": imyaBusiny(kod) });
  var f = figura(b.f, m);
  f.setAttribute("fill", TEKST.CVETA[b.c].hex);
  kartinka.appendChild(f);
  var niz = 0;
  if (b.f === "treug") { niz = 8 * m; }
  kartinka.appendChild(svg("circle", { cx: 0, cy: niz, r: 7 * m, "class": "dyrka" }));
  return kartinka;
}

// risunokVeshchi: вещь — эмодзи
function risunokVeshchi(v) {
  var uzel = Slova.sozdat("span", "veshch", v.e);
  uzel.title = v.imya;
  return uzel;
}

// risunokPredmeta: бусина или вещь в обёртке-кнопке для щелчка
function risunokPredmeta(p) {
  var obertka = Slova.sozdat("span", "predmet", "");
  if (TEKST.VESHCHI[p]) { obertka.appendChild(risunokVeshchi(TEKST.VESHCHI[p])); }
  else { obertka.appendChild(risunokBusiny(p)); }
  return obertka;
}

// znachok: значок признака — цвет (четыре точки), форма (три фигуры), размер (большой и маленький круг)
function znachok(k) {
  var kartinka = svg("svg", { viewBox: "0 0 120 60", "class": "znachok znachok-" + k, "aria-label": TEKST.PRIZNAKI[k] });
  var risunki = {
    c: [["circle", { cx: 22, cy: 30, r: 13, fill: "#e2403c" }], ["circle", { cx: 48, cy: 30, r: 13, fill: "#2f6fe0" }], ["circle", { cx: 74, cy: 30, r: 13, fill: "#f4c20d" }], ["circle", { cx: 100, cy: 30, r: 13, fill: "#2fa24a" }]],
    f: [["circle", { cx: 22, cy: 30, r: 15 }], ["rect", { x: 46, y: 15, width: 30, height: 30 }], ["polygon", { points: "100,13 118,46 82,46" }]],
    r: [["circle", { cx: 38, cy: 30, r: 24 }], ["circle", { cx: 92, cy: 38, r: 12 }]]
  };
  risunki[k].forEach(function (r) { kartinka.appendChild(svg(r[0], r[1])); });
  return kartinka;
}

// podpisMnozhestva: подпись мешочка или круга — слово множества
function podpisMnozhestva(u) {
  var uzel = Slova.sozdat("span", "podpis", slovoUsloviya(u));
  return uzel;
}

// ruka: левая ладонь, как её видит хозяин: большой палец слева, мизинец справа; фаланги 1–12
function ruka() {
  var kartinka = svg("svg", { viewBox: "0 0 420 470", "class": "ruka", "aria-label": "Ладонь: 12 фаланг" });
  kartinka.appendChild(svg("rect", { x: 60, y: 250, width: 300, height: 200, rx: 70, "class": "ladon" }));
  kartinka.appendChild(svg("rect", { x: 20, y: 260, width: 70, height: 160, rx: 35, transform: "rotate(35 55 340)", "class": "bolshoj" }));
  [0, 1, 2, 3].forEach(function (palec) { palecRuki(kartinka, palec); });
  return kartinka;
}

// palecRuki: палец номер 0 (мизинец, справа) … 3 (указательный) — номера фаланг сверху вниз
function palecRuki(kartinka, palec) {
  var x = 70 + (3 - palec) * 72;
  var dlina = [150, 180, 195, 180][palec];
  [0, 1, 2].forEach(function (f) {
    var y = 270 - (f + 1) * dlina / 3;
    kartinka.appendChild(svg("rect", { x: x, y: y, width: 62, height: dlina / 3 - 4, rx: 18, "class": "falanga" }));
    var t = svg("text", { x: x + 31, y: y + dlina / 6 + 10, "class": "nomer-falangi" });
    t.textContent = String(palec * 3 + 3 - f);
    kartinka.appendChild(t);
  });
  return x;
}

/* Средний слой: круги */

// mestoVKrugah: координаты (в процентах) j-го предмета зоны z
function mestoVKrugah(z, j) {
  var spisok = MESTA[z];
  var t = spisok[j % spisok.length];
  return { left: t[0] / 10 + "%", top: t[1] / 5.4 + "%" };
}

// fonKrugov: SVG двух кругов; obedinenie — круги закрашены
function fonKrugov(obed) {
  var kartinka = svg("svg", { viewBox: "0 0 1000 540", "class": "fon-krugov", preserveAspectRatio: "none" });
  kartinka.classList.toggle("obedinenie", !!obed);
  kartinka.appendChild(svg("circle", { cx: 390, cy: 270, r: 200, "class": "krug krug-l" }));
  kartinka.appendChild(svg("circle", { cx: 610, cy: 270, r: 200, "class": "krug krug-p" }));
  return kartinka;
}

// podpisKruga: над кругом — слово множества или три значка признаков, если подписи спрятаны
function podpisKruga(u, storona, bez) {
  var uzel = Slova.sozdat("div", "podpis-kruga podpis-" + storona, "");
  if (bez) { ["c", "f", "r"].forEach(function (k) { uzel.appendChild(znachok(k)); }); }
  else { uzel.appendChild(podpisMnozhestva(u)); }
  return uzel;
}

// krugi: круги с подписями и бусинами по зонам; gde — зоны предметов; pri — что делать при щелчке
function krugi(d, gde, pri) {
  var pole = Slova.sozdat("div", "krugi", "");
  pole.appendChild(fonKrugov(d.obedinenie));
  pole.appendChild(podpisKruga(d.l, "l", d.bezPodpisej));
  pole.appendChild(podpisKruga(d.p, "p", d.bezPodpisej));
  var schet = { vne: 0, l: 0, p: 0, oba: 0 };
  d.predmety.forEach(function (p, i) { pole.appendChild(predmetVKrugah(p, i, gde[i], schet, pri)); });
  return pole;
}

// predmetVKrugah: предмет на своём месте в зоне; щелчок — pri(i)
function predmetVKrugah(p, i, z, schet, pri) {
  var uzel = risunokPredmeta(p);
  var m = mestoVKrugah(z, schet[z]);
  schet[z] += 1;
  uzel.style.left = m.left;
  uzel.style.top = m.top;
  if (pri) { uzel.addEventListener("click", function () { pri(i, uzel); }); }
  return uzel;
}

/* Средний слой: задания листа */

// zadaniyaLista: слайды-задания листа по порядку; номер на листе — место в списке + 1
function zadaniyaLista() {
  var z = [];
  TEKST.SLAJDY.forEach(function (d) { if (d.kto === "list") { z.push(d); } });
  return z;
}

// nomerNaListe: номер задания на листе (не задание листа — 0)
function nomerNaListe(d) {
  var n = zadaniyaLista().indexOf(d) + 1;
  return n;
}

// urokShaga: шаги 1–3 — урок 1 и лист 1, шаги 4–6 — урок 2 и лист 2
function urokShaga(shag) {
  var n = 1;
  if (shag > 3) { n = 2; }
  return n;
}
