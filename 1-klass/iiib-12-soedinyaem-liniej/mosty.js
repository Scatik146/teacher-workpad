/* ===== Экраны 3–4 «Мосты»: от столбика к столбику через реку, робот едет домой =====
   Экран 3 — с магнитом (линия притягивается к столбику), экран 4 — без магнита, есть сломанные столбики.
   Мост — только на соседний берег и не длиннее dlina. Код по-фортовски. */
window.Mosty = (function () {
'use strict';
var L = window.Linii;
/* Данные. R_HVATA — как близко нажать к столбику; SKOROST — единиц поля в секунду у робота. */
var R_HVATA = 26, SKOROST = 260;
/* M — состояние уровня: u — уровень из TEKST; bereg[i] — берег столбика i (0 — где робот);
   mosty — пары [i, j]; vedu — {ot, l}; spyat[i] — уснувший мост от столбика i; neverno — красная линия; edet — робот в пути. */
var M = { u: null, bereg: [], mosty: [], vedu: null, spyat: {}, neverno: null, edet: false, robot: null };

// beregX: номер берега для точки x (сколько рек левее)
function beregX(x, reki) {
  var b = 0;
  reki.forEach(function (r) { if (x > r[1]) { b = b + 1; } });
  return b;
}

// slomannyj: сломан ли столбик i
function slomannyj(i) {
  var da = (M.u.slomany || []).indexOf(i) >= 0;
  return da;
}

// narisovatReki: земля и реки
function narisovatReki(sloj, u) {
  L.svg('rect', { x: 0, y: 0, width: 1000, height: 560, rx: 20, 'class': 'zemlya' }, sloj);
  u.reki.forEach(function (r) {
    L.svg('rect', { x: r[0], y: 0, width: r[1] - r[0], height: 560, 'class': 'reka' }, sloj);
    L.svg('path', { d: 'M' + (r[0] + 20) + ',90 q15,-12 30,0 t30,0 M' + (r[0] + 30) + ',300 q15,-12 30,0 t30,0', 'class': 'volna' }, sloj);
  });
  return sloj;
}

// narisovatStolby: столбики; сломанные — с крестом
function narisovatStolby(sloj, u) {
  u.stolby.forEach(function (s, i) {
    L.kruzhok(sloj, s, 15, slomannyj(i) ? 'stolb stolb--sloman' : 'stolb');
    if (slomannyj(i)) { L.podpis(sloj, nizhe(s, 7), '✕', 'krest'); }
  });
  return sloj;
}

// nizhe: точка на dy ниже (для надписей по центру точки)
function nizhe(t, dy) {
  var n = { x: t.x, y: t.y + dy };
  return n;
}

// narisovatDom: дом робота у финиша и робот на старте
function narisovatDom(s, u) {
  L.podpis(s.tochki, { x: u.finish.x, y: u.finish.y + 18 }, '🏠', 'dom');
  M.robot = L.podpis(s.verh, { x: u.start.x, y: u.start.y + 18 }, '🤖', 'robotik');
  return M.robot;
}

// nachat: построить уровень мостов (экран mosty1 или mosty2)
function nachat(ekran, nomer) {
  var T = window.TEKST[ekran];
  var s = window.Igra.sloi();
  M.u = T.urovni[nomer]; M.mosty = []; M.vedu = null; M.spyat = {}; M.neverno = null; M.edet = false;
  M.bereg = M.u.stolby.map(st => beregX(st.x, M.u.reki));
  narisovatReki(s.fon, M.u);
  narisovatStolby(s.tochki, M.u);
  narisovatDom(s, M.u);
  window.Igra.skazat(nomer === 0 ? T.nachalo : T.dalee);
  return M;
}

// stolbPod: номер столбика под t (radius — как далеко ловить); нет — -1
function stolbPod(t, radius) {
  var nomer = L.blizhajshaya(M.u.stolby, t, radius);
  return nomer;
}

// konchikPod: номер столбика, от которого уснувший мост кончается под t; нет — -1
function konchikPod(t) {
  var konchiki = M.u.stolby.map((s, i) => (M.spyat[i] ? L.konecLinii(M.spyat[i]) : null));
  var nomer = L.blizhajshaya(konchiki, t, R_HVATA + 6);
  return nomer;
}

// nazhal: начать мост от столбика или продолжить уснувший
function nazhal(t) {
  var ot = M.edet ? -1 : konchikPod(t);
  if (ot < 0 && !M.edet) { ot = stolbPod(t, R_HVATA); }
  M.neverno = L.ubrat(M.neverno);
  if (ot >= 0 && slomannyj(ot)) { window.Igra.skazat(window.TEKST.mostSoobshcheniya.slomannyj); ot = -1; }
  if (ot >= 0) {
    M.spyat[ot] = L.ubrat(M.spyat[ot]);
    M.vedu = { ot: ot, l: L.liniya(window.Igra.sloi().linii, M.u.stolby[ot], t, 'vedu') };
  }
  return ot;
}

// magnit: куда тянуть конец моста — к годному столбику рядом (экран 3) или прямо в мышь
function magnit(t) {
  var kuda = t;
  var i = M.u.magnit ? stolbPod(t, M.u.magnit) : -1;
  if (i >= 0 && !oshibkaMosta(M.vedu.ot, i)) { kuda = M.u.stolby[i]; }
  return kuda;
}

// vedet: мост тянется за мышью (с магнитом — прилипает к столбику)
function vedet(t) {
  if (M.vedu) { L.dotyanut(M.vedu.l, magnit(t)); }
  return t;
}

// oshibkaMosta: что не так с мостом i → j (пустая строка — всё так)
function oshibkaMosta(i, j) {
  var S = window.TEKST.mostSoobshcheniya;
  var raznica = Math.abs(M.bereg[i] - M.bereg[j]);
  var oshibka = '';
  if (slomannyj(j)) { oshibka = S.slomannyj; }
  else if (raznica === 0) { oshibka = S.totZhe; }
  else if (raznica > 1) { oshibka = S.dvaReki; }
  else if (L.rasstoyanie(M.u.stolby[i], M.u.stolby[j]) > M.u.dlina) { oshibka = S.dlinnyj; }
  return oshibka;
}

// otpustil: отпустили — на столбик (мост или ошибка) или в пустоту (мост уснул)
function otpustil(t) {
  var radius = M.u.magnit || R_HVATA;
  var kuda = M.vedu ? stolbPod(t, radius) : -1;
  if (M.vedu && kuda >= 0 && kuda !== M.vedu.ot) { postavit(kuda); }
  else if (M.vedu) { usnut(t); }
  M.vedu = null;
  return t;
}

// postavit: мост до столбика kuda — встал (зелёный) или ошибка (красный, остаётся до следующей попытки)
function postavit(kuda) {
  var oshibka = oshibkaMosta(M.vedu.ot, kuda);
  L.dotyanut(M.vedu.l, M.u.stolby[kuda]);
  if (oshibka) { L.pokrasit(M.vedu.l, 'neverno'); M.neverno = M.vedu.l; window.Igra.skazat(oshibka); }
  else { L.pokrasit(M.vedu.l, 'most'); M.mosty.push([M.vedu.ot, kuda]); proveritDorogu(); }
  return kuda;
}

// usnut: мост отпустили над водой или землёй — уснул тенью
function usnut(t) {
  L.pokrasit(M.vedu.l, 'spit');
  M.spyat[M.vedu.ot] = L.dotyanut(M.vedu.l, t);
  window.Igra.skazat(window.TEKST.spit);
  return t;
}

// sosedi: узлы, куда можно пройти из узла a (по земле своего берега и по мостам); узлы — номера столбиков, 's' и 'f'
function sosedi(a, posledniy) {
  var bereg = { s: 0, f: posledniy };
  var b = a in bereg ? bereg[a] : M.bereg[a];
  var spisok = M.u.stolby.map((s, i) => i).filter(i => !slomannyj(i) && M.bereg[i] === b && i !== a);
  M.mosty.forEach(function (m) { if (m[0] === a) { spisok.push(m[1]); } if (m[1] === a) { spisok.push(m[0]); } });
  if (b === 0 && a !== 's') { spisok.push('s'); }
  if (b === posledniy && a !== 'f') { spisok.push('f'); }
  return spisok;
}

// najtiPut: путь узлов от старта до дома (поиск в ширину); пути нет — null
function najtiPut() {
  var posledniy = M.u.reki.length;
  var otkuda = { s: null };
  var ochered = ['s'];
  while (ochered.length && !('f' in otkuda)) {
    sosedi(ochered[0], posledniy).filter(b => !(b in otkuda)).forEach(b => { otkuda[b] = ochered[0]; ochered.push(b); });
    ochered.shift();
  }
  return 'f' in otkuda ? sobratPut(otkuda) : null;
}

// sobratPut: точки пути от старта до дома по записям «откуда пришли»
function sobratPut(otkuda) {
  var tochki = [];
  var a = 'f';
  var mesto = { s: M.u.start, f: M.u.finish };
  while (a !== null) { tochki.unshift(a in mesto ? mesto[a] : M.u.stolby[a]); a = otkuda[a]; }
  return tochki;
}

// proveritDorogu: дорога до дома есть — робот едет
function proveritDorogu() {
  var put = najtiPut();
  if (put) { M.edet = true; window.Igra.skazat(window.TEKST.mostSoobshcheniya.edet); ehat(put, 0, 0); }
  return !!put;
}

// ehat: робот едет по пути от точки i; doshel — доля отрезка; приехал — уровень пройден
function ehat(put, i, doshel) {
  var a = put[i];
  var b = put[i + 1];
  var dolya = Math.min(1, doshel + SKOROST / 60 / Math.max(1, L.rasstoyanie(a, b)));
  M.robot.setAttribute('x', a.x + (b.x - a.x) * dolya);
  M.robot.setAttribute('y', a.y + (b.y - a.y) * dolya + 18);
  if (dolya < 1) { requestAnimationFrame(() => ehat(put, i, dolya)); }
  else if (i + 2 < put.length) { requestAnimationFrame(() => ehat(put, i + 1, 0)); }
  else { window.Igra.urovenProjden(); }
  return dolya;
}

// tychok: ткнули — моста нет
function tychok(t) {
  if (M.vedu) { M.vedu.l = L.ubrat(M.vedu.l); M.vedu = null; }
  window.Igra.skazat(window.TEKST.tychok);
  return t;
}

// podskazka: застрял — мигают столбики берега робота
function podskazka() {
  var stolby = window.Igra.sloi().tochki.querySelectorAll('.stolb');
  M.bereg.forEach(function (b, i) { if (b === 0 && !slomannyj(i)) { stolby[i].classList.add('migaet'); } });
  window.Igra.skazat(window.TEKST[window.Igra.ekran()].zastryal);
  return stolby.length;
}

return { nachat: nachat, nazhal: nazhal, vedet: vedet, otpustil: otpustil, tychok: tychok, podskazka: podskazka };
})();
