/* ===== Экран 2 «Запутанный пучок» и ★★ «Мастер пучков» =====
   Мигает лампа — найти её провод: нажать на конец и вести вдоль провода до другого конца.
   Можно начать с любого конца (с лампы — назад к началу). Отошёл от провода — сорвался:
   провод уснул, след остаётся, нажатие на кончик следа продолжает (ответ учителя В2). Код по-фортовски. */
window.Puchok = (function () {
'use strict';
var L = window.Linii;
/* Данные. Провод — {tochki: [{x,y}], levyj, pravyj (номер лампы), uzel, gotov}. */
var X_LEVO = 120, X_PRAVO = 880, SHAG = 6, VPERED = 14, R_HVATA = 32;
/* H — состояние уровня: provoda; cel — номер мигающей лампy; lampy — круги ламп; dopusk;
   vedu — {provod, napr (1 — слева направо, −1 — справа налево), projdeno, sled, konchik}; spyat[provod] — уснувший след. */
var H = { provoda: [], cel: 0, lampy: [], dopusk: 24, vedu: null, spyat: {} };

// ryadY: высота i-го конца из n
function ryadY(i, n) {
  var y = 280 + (i - (n - 1) / 2) * Math.min(110, 420 / Math.max(1, n - 1));
  return y;
}

// sluchajno: случайное число от a до b
function sluchajno(a, b) {
  var c = a + Math.random() * (b - a);
  return c;
}

/* Плетение (тугой пучок и мастер, учитель 29.11 18:48): провода не сливаются в кучу — в каждом столбце у провода
   своё место (места разные), между столбцами провода перекрещиваются зигзагом; на некоторых местах — петля. */
var R_PETLI = 26;

// mestoY: высота места k из n в столбце
function mestoY(k, n) {
  var y = 70 + k * 420 / Math.max(1, n - 1);
  return y;
}

// stolbecX: x столбца c из vsego (1…vsego)
function stolbecX(c, vsego) {
  var x = X_LEVO + 70 + c * (X_PRAVO - X_LEVO - 140) / (vsego + 1);
  return x;
}

// raskladka: для каждого столбца — места проводов вперемешку; petli — где петля («провод:столбец»)
function raskladka(u) {
  var r = { mesta: [], petli: {} };
  var c, k;
  for (c = 1; c <= u.stolbcov; c++) { r.mesta[c] = L.peremeshat(Array.from({ length: u.n }, (x, i) => i)); }
  for (k = 0; k < u.petel; k++) { r.petli[Math.floor(Math.random() * u.n) + ':' + (2 + Math.floor(Math.random() * (u.stolbcov - 2)))] = true; }
  return r;
}

// petlya: точки петли на месте t (вверх или вниз — куда есть место)
function petlya(t) {
  var z = t.y > 150 ? -1 : 1;
  var p = [t, { x: t.x + R_PETLI, y: t.y + z * R_PETLI }, { x: t.x, y: t.y + z * 2 * R_PETLI }, { x: t.x - R_PETLI, y: t.y + z * R_PETLI }, { x: t.x + 8, y: t.y }];
  return p;
}

// tochkiPleteniya: опорные точки провода i: вилка → места по столбцам (с петлями) → лампа
function tochkiPleteniya(i, yL, yP, u, r) {
  var t = [{ x: X_LEVO, y: yL }, { x: X_LEVO + 50, y: yL }];
  var c, m;
  for (c = 1; c <= u.stolbcov; c++) {
    m = { x: stolbecX(c, u.stolbcov), y: mestoY(r.mesta[c][i], u.n) };
    t = t.concat(r.petli[i + ':' + c] ? petlya(m) : [m]);
  }
  return t.concat([{ x: X_PRAVO - 50, y: yP }, { x: X_PRAVO, y: yP }]);
}

// gladkijPut: плавный путь через точки (кривая Катмулла — Рома, отрезки Безье)
function gladkijPut(t) {
  var d = 'M' + t[0].x + ',' + t[0].y;
  var i, a, b;
  for (i = 0; i < t.length - 1; i++) {
    a = t[Math.max(0, i - 1)]; b = t[Math.min(t.length - 1, i + 2)];
    d += ' C' + (t[i].x + (t[i + 1].x - a.x) / 6) + ',' + (t[i].y + (t[i + 1].y - a.y) / 6) + ' ' + (t[i + 1].x - (b.x - t[i].x) / 6) + ',' + (t[i + 1].y - (b.y - t[i].y) / 6) + ' ' + t[i + 1].x + ',' + t[i + 1].y;
  }
  return d;
}

// putZaputannyj: путь провода с изгибом; zaputat — насколько гнуть (0…1)
function putZaputannyj(yL, yP, zaputat) {
  var sx = 500 + sluchajno(-90, 90) * zaputat;
  var sy = (yL + yP) / 2 + (sluchajno(70, 490) - (yL + yP) / 2) * zaputat;
  var d = 'M' + X_LEVO + ',' + yL + ' C300,' + yL + ' ' + (sx - 160) + ',' + sy + ' ' + sx + ',' + sy +
    ' S700,' + yP + ' ' + X_PRAVO + ',' + yP;
  return d;
}

// tochkiPuti: точки вдоль пути через SHAG единиц
function tochkiPuti(put) {
  var dlina = put.getTotalLength();
  var tochki = [];
  var s, p;
  for (s = 0; s <= dlina; s += SHAG) { p = put.getPointAtLength(s); tochki.push({ x: p.x, y: p.y }); }
  return tochki;
}

// sdelatProvod: провод i из n — от левого конца к лампе pravyj
function sdelatProvod(sloj, u, i, pravyj) {
  var yL = ryadY(i, u.n);
  var yP = ryadY(pravyj, u.n);
  var d = u.pletenie ? gladkijPut(tochkiPleteniya(i, yL, yP, u, H.raskladka)) : putZaputannyj(yL, yP, u.zaputat);
  var put = L.svg('path', { d: d, 'class': 'provod' }, sloj);
  return { tochki: tochkiPuti(put), levyj: i, pravyj: pravyj, uzel: put, gotov: false };
}

// narisovatKoncy: вилки слева и лампы справа; мигает лампа cel
function narisovatKoncy(sloj, n) {
  var i;
  H.lampy = [];
  for (i = 0; i < n; i++) {
    L.kruzhok(sloj, { x: X_LEVO, y: ryadY(i, n) }, 14, 'vilka');
    H.lampy.push(L.kruzhok(sloj, { x: X_PRAVO, y: ryadY(i, n) }, 22, 'lampa'));
  }
  H.lampy[H.cel].classList.add('lampa--cel');
  return H.lampy;
}

// vperemeshku: к какой лампе идёт каждый провод — не все прямо (при n > 1)
function vperemeshku(n) {
  var ryady = Array.from({ length: n }, (x, i) => i);
  while (n > 1 && ryady.every((r, i) => r === i)) { ryady = L.peremeshat(ryady); }
  return ryady;
}

// nachat: построить уровень пучка (экран 2) или пучок мастера
function nachat(ekran, nomer) {
  var T = window.TEKST;
  var u = ekran === 'master' ? T.master.uroven : T.puchok.urovni[nomer];
  var s = window.Igra.sloi();
  var pravye = vperemeshku(u.n);
  H.dopusk = u.dopusk; H.vedu = null; H.spyat = {}; H.cel = Math.floor(Math.random() * u.n);
  H.raskladka = u.pletenie ? raskladka(u) : null;
  H.provoda = pravye.map((p, i) => sdelatProvod(s.fon, u, i, p));
  narisovatKoncy(s.tochki, u.n);
  window.Igra.skazat(frazaNachala(ekran, nomer, u));
  return H;
}

// frazaNachala: что сказать в начале уровня
function frazaNachala(ekran, nomer, u) {
  var T = window.TEKST;
  var f = T.puchok.dalee;
  if (ekran === 'master') { f = T.master.nachalo; }
  else if (nomer === 0) { f = T.puchok.nachalo; }
  else if (u.pletenie) { f = T.puchok.tugoj; }
  return f;
}

// konecPod: {provod, napr} — конец свободного провода под точкой t; нет — null
function konecPod(t) {
  var levye = H.provoda.map(p => (p.gotov ? null : p.tochki[0]));
  var pravye = H.provoda.map(p => (p.gotov ? null : p.tochki[p.tochki.length - 1]));
  var l = L.blizhajshaya(levye, t, R_HVATA);
  var p = L.blizhajshaya(pravye, t, R_HVATA);
  var najden = null;
  if (l >= 0) { najden = { provod: l, napr: 1 }; }
  if (p >= 0) { najden = { provod: p, napr: -1 }; }
  return najden;
}

// tochkaSleda: точка провода, до которой дошёл след (с учётом направления)
function tochkaSleda(v, projdeno) {
  var tochki = H.provoda[v.provod].tochki;
  var i = projdeno;
  if (v.napr < 0) { i = tochki.length - 1 - projdeno; }
  return tochki[i];
}

// sonPod: уснувший след, чей кончик под t; нет — null
function sonPod(t) {
  var najden = null;
  Object.keys(H.spyat).forEach(function (k) {
    if (H.spyat[k] && L.rasstoyanie(tochkaSleda(H.spyat[k], H.spyat[k].projdeno), t) <= R_HVATA) { najden = H.spyat[k]; }
  });
  return najden;
}

// nazhal: продолжить уснувший след или начать новый с конца провода
function nazhal(t) {
  var v = sonPod(t);
  if (v) { H.spyat[v.provod] = null; v.sled.setAttribute('class', 'sled'); }
  if (!v) { v = konecPod(t); }
  if (v && !v.sled) { ubratSon(v.provod); v.projdeno = 0; v.sled = L.svg('polyline', { 'class': 'sled' }, window.Igra.sloi().linii); }
  H.vedu = v;
  if (v) { narisovatSled(v); }
  return v;
}

// ubratSon: стереть старый уснувший след провода
function ubratSon(provod) {
  var v = H.spyat[provod];
  if (v) { L.ubrat(v.sled); L.ubrat(v.konchik); }
  H.spyat[provod] = null;
  return provod;
}

// narisovatSled: след от начала до места, куда дошли
function narisovatSled(v) {
  var tochki = [];
  var i;
  for (i = 0; i <= v.projdeno; i++) { tochki.push(tochkaSleda(v, i).x + ',' + tochkaSleda(v, i).y); }
  v.sled.setAttribute('points', tochki.join(' '));
  v.konchik = L.ubrat(v.konchik);
  return v;
}

// blizhePoProvodu: {nomer, d} — ближайшая к t точка провода чуть впереди следа
function blizhePoProvodu(v, t) {
  var vsego = H.provoda[v.provod].tochki.length;
  var luchshee = { nomer: v.projdeno, d: L.rasstoyanie(tochkaSleda(v, v.projdeno), t) };
  var i, d;
  for (i = v.projdeno; i < Math.min(vsego, v.projdeno + VPERED); i++) {
    d = L.rasstoyanie(tochkaSleda(v, i), t);
    if (d < luchshee.d) { luchshee.nomer = i; luchshee.d = d; }
  }
  return luchshee;
}

// vedet: след идёт за мышью, пока мышь у провода; отошёл далеко — сорвался
function vedet(t) {
  var v = H.vedu;
  var b = v ? blizhePoProvodu(v, t) : null;
  if (b && b.d <= H.dopusk) { v.projdeno = Math.max(v.projdeno, b.nomer); narisovatSled(v); }
  if (b && b.d > H.dopusk * 1.8) { usnut(v); }
  if (H.vedu && H.vedu.projdeno >= H.provoda[v.provod].tochki.length - 1) { doveli(v); }
  return t;
}

// usnut: след уснул — остаётся тенью, на кончике светящаяся точка
function usnut(v) {
  v.sled.setAttribute('class', 'sled sled--spit');
  v.konchik = L.kruzhok(window.Igra.sloi().linii, tochkaSleda(v, v.projdeno), 12, 'konchik');
  H.spyat[v.provod] = v;
  H.vedu = null;
  window.Igra.skazat(window.TEKST.spit);
  return v;
}

// doveli: провод пройден до конца — та ли лампа
function doveli(v) {
  var p = H.provoda[v.provod];
  p.gotov = true;
  H.vedu = null;
  if (p.pravyj === H.cel) { lampaZagorelas(v, p); }
  else { v.sled.setAttribute('class', 'sled sled--neverno'); window.Igra.skazat(window.TEKST.puchok.chuzhoj); }
  return p;
}

// lampaZagorelas: нашли провод мигающей лампы — след зелёный, лампа горит
function lampaZagorelas(v, p) {
  v.sled.setAttribute('class', 'sled sled--verno');
  H.lampy[H.cel].classList.add('lampa--gorit');
  window.Igra.urovenProjden();
  return p;
}

// otpustil: отпустили до конца провода — след уснул
function otpustil(t) {
  if (H.vedu) { usnut(H.vedu); }
  return t;
}

// tychok: ткнули — следа нет; пустой след убрать
function tychok(t) {
  var v = H.vedu;
  if (v && v.projdeno === 0) { L.ubrat(v.sled); }
  if (v && v.projdeno > 0) { usnut(v); }
  H.vedu = null;
  window.Igra.skazat(window.TEKST.tychok);
  return t;
}

// podskazka: застрял — мигает и вилка нужного провода
function podskazka() {
  var p = H.provoda.filter(x => x.pravyj === H.cel)[0];
  var vilki = window.Igra.sloi().tochki.querySelectorAll('.vilka');
  vilki[p.levyj].classList.add('migaet');
  window.Igra.skazat(window.TEKST.puchok.zastryal);
  return p.levyj;
}

return { nachat: nachat, nazhal: nazhal, vedet: vedet, otpustil: otpustil, tychok: tychok, podskazka: podskazka };
})();
