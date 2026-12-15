/* ===== Экран 5 ★ «Рисунок по буквам» (решение автора, реплики 5–6) =====
   Точки подписаны буквами по порядку; линию можно протянуть только от последней точки;
   верная линия — один цвет, неверная — другой (красная, остаётся до следующей попытки). Код по-фортовски. */
window.Bukvy = (function () {
'use strict';
var L = window.Linii;
var R_HVATA = 30;
/* B — состояние рисунка: r — рисунок из TEKST; shag — сколько линий готово; uzly — круги точек;
   vedu — линия, которую тянут; spit — уснувшая линия; neverno — красная линия. */
var B = { r: null, shag: 0, uzly: [], vedu: null, spit: null, neverno: null };

// tekushchaya: номер точки, от которой можно вести линию
function tekushchaya() {
  var n = B.r.poryadok[B.shag];
  return n;
}

// sleduyushchaya: номер точки, к которой надо вести линию
function sleduyushchaya() {
  var n = B.r.poryadok[B.shag + 1];
  return n;
}

// otmetitTekushchuyu: мигает точка, от которой ведём
function otmetitTekushchuyu() {
  B.uzly.forEach(u => u.classList.remove('tochka--tek'));
  if (B.shag < B.r.poryadok.length - 1) { B.uzly[tekushchaya()].classList.add('tochka--tek'); }
  return B.shag;
}

// narisovatTochki: точки рисунка с буквами
function narisovatTochki(sloj, r) {
  var bukvy = window.TEKST.bukvy.bukvy;
  B.uzly = r.tochki.map(t => L.kruzhok(sloj, t, 13, 'tochka'));
  r.tochki.forEach(function (t, i) { L.podpis(sloj, { x: t.x + 22, y: t.y - 16 }, bukvy[i], 'bukva'); });
  return B.uzly;
}

// nachat: построить рисунок nomer
function nachat(ekran, nomer) {
  var T = window.TEKST.bukvy;
  var s = window.Igra.sloi();
  B.r = T.risunki[nomer]; B.shag = 0; B.vedu = null; B.spit = null; B.neverno = null;
  narisovatTochki(s.tochki, B.r);
  otmetitTekushchuyu();
  window.Igra.skazat(nomer === 0 ? T.nachalo : T.dalee);
  return B;
}

// nazhal: начать линию от последней точки или продолжить уснувшую
function nazhal(t) {
  var s = window.Igra.sloi();
  var otSna = B.spit && L.rasstoyanie(L.konecLinii(B.spit), t) <= R_HVATA;
  var otTochki = L.rasstoyanie(B.r.tochki[tekushchaya()], t) <= R_HVATA;
  B.neverno = L.ubrat(B.neverno);
  if (otSna || otTochki) { B.spit = L.ubrat(B.spit); B.vedu = L.liniya(s.linii, B.r.tochki[tekushchaya()], t, 'vedu'); }
  else if (L.blizhajshaya(B.r.tochki, t, R_HVATA) >= 0) { window.Igra.skazat(window.TEKST.bukvy.neOtTuda); }
  return !!B.vedu;
}

// vedet: линия тянется за мышью
function vedet(t) {
  if (B.vedu) { L.dotyanut(B.vedu, t); }
  return t;
}

// otpustil: отпустили — на нужную букву, на другую или в пустоту
function otpustil(t) {
  var kuda = B.vedu ? L.blizhajshaya(B.r.tochki, t, R_HVATA) : -1;
  if (B.vedu && kuda >= 0 && kuda !== tekushchaya()) { postavit(kuda); }
  else if (B.vedu) { L.pokrasit(B.vedu, 'spit'); B.spit = L.dotyanut(B.vedu, t); window.Igra.skazat(window.TEKST.spit); }
  B.vedu = null;
  return t;
}

// postavit: линия до точки kuda — верная (зелёная) или неверная (красная)
function postavit(kuda) {
  L.dotyanut(B.vedu, B.r.tochki[kuda]);
  if (kuda === sleduyushchaya()) { L.pokrasit(B.vedu, 'verno'); B.shag = B.shag + 1; otmetitTekushchuyu(); }
  else { L.pokrasit(B.vedu, 'neverno'); B.neverno = B.vedu; window.Igra.skazat(window.TEKST.bukvy.chuzhaya); }
  if (B.shag === B.r.poryadok.length - 1) { risunokGotov(); }
  return kuda;
}

// risunokGotov: рисунок замкнулся — заливка и имя рисунка
function risunokGotov() {
  var tochki = B.r.poryadok.map(n => B.r.tochki[n].x + ',' + B.r.tochki[n].y).join(' ');
  L.svg('polygon', { points: tochki, 'class': 'risunok' }, window.Igra.sloi().fon);
  window.Igra.urovenProjden(window.TEKST.bukvy.poluchilos.replace('{imya}', B.r.imya));
  return tochki;
}

// tychok: ткнули — линии нет
function tychok(t) {
  if (B.vedu) { B.vedu = L.ubrat(B.vedu); }
  window.Igra.skazat(window.TEKST.tychok);
  return t;
}

// podskazka: застрял — мигает следующая буква
function podskazka() {
  var n = sleduyushchaya();
  if (n !== undefined) { B.uzly[n].classList.add('migaet'); }
  window.Igra.skazat(window.TEKST.bukvy.zastryal);
  return n;
}

return { nachat: nachat, nazhal: nazhal, vedet: vedet, otpustil: otpustil, tychok: tychok, podskazka: podskazka };
})();
