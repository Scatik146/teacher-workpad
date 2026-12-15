/* ===== Экран 1 «Провода по цвету»: соединить клеммы одного цвета =====
   Открытие (сверка, строка 3): тычок провода не даёт, Говорун подсказывает по лестнице (П-2);
   правило формулируют дети (пауза, чтобы успели сказать), потом его говорит Говорун; на экран не выводим
   (учитель 29.11 18:48). Код по-фортовски. */
window.Provoda = (function () {
'use strict';
var L = window.Linii;
/* Данные. Клемма — {x, y, cvet, storona: 'l' | 'p', svyazana, uzel}. */
var X_LEVO = 170, X_PRAVO = 830, R_KLEMMY = 24, R_HVATA = 36;
/* P — состояние уровня: klemmy; vedu — {ot, l}; spyat[nomer] — уснувший провод; neverno[nomer] — красный провод; tychkov; otkryto — правило уже открыли. */
var P = { klemmy: [], vedu: null, spyat: {}, neverno: {}, tychkov: 0, otkryto: false, povtor: false, tajmer: null };

// ryadY: высота i-й клеммы из n по столбцу
function ryadY(i, n) {
  var shag = 130;
  if (n > 1) { shag = Math.min(130, 400 / (n - 1)); }
  return 280 + (i - (n - 1) / 2) * shag;
}

// poryadokPravyh: номера рядов правого столбца вперемешку (при n > 1 — не как слева)
function poryadokPravyh(n) {
  var ryady = [];
  var i;
  for (i = 0; i < n; i++) { ryady.push(i); }
  if (n > 1) { while (ryady.join() === String(ryady.slice().sort())) { ryady = L.peremeshat(ryady); } }
  return ryady;
}

// sdelatKlemmy: клеммы уровня — пара на каждый цвет
function sdelatKlemmy(cveta) {
  var n = cveta.length;
  var pravye = poryadokPravyh(n);
  var klemmy = [];
  cveta.forEach(function (c, i) {
    klemmy.push({ x: X_LEVO, y: ryadY(i, n), cvet: c, storona: 'l', svyazana: false });
    klemmy.push({ x: X_PRAVO, y: ryadY(pravye[i], n), cvet: c, storona: 'p', svyazana: false });
  });
  return klemmy;
}

// narisovatPanel: ночная панель робота — две колодки клемм
function narisovatPanel(sloj) {
  L.svg('rect', { x: X_LEVO - 60, y: 40, width: 120, height: 480, rx: 18, 'class': 'kolodka' }, sloj);
  L.svg('rect', { x: X_PRAVO - 60, y: 40, width: 120, height: 480, rx: 18, 'class': 'kolodka' }, sloj);
  L.podpis(sloj, { x: 500, y: 40 }, 'панель робота', 'podpis-tusklo');
  return sloj;
}

// narisovatKlemmu: клемма своего цвета
function narisovatKlemmu(sloj, k) {
  k.uzel = L.kruzhok(sloj, k, R_KLEMMY, 'klemma');
  k.uzel.style.fill = window.TEKST.cveta[k.cvet];
  return k;
}

// nachat: построить уровень nomer экрана 1
function nachat(ekran, nomer) {
  var T = window.TEKST.provoda;
  var s = window.Igra.sloi();
  var cveta = (P.povtor ? T.povtor : T.urovni)[nomer];
  P.klemmy = sdelatKlemmy(cveta); P.vedu = null; P.spyat = {}; P.neverno = {}; P.otkryto = window.Igra.praviloOtkryto();
  clearTimeout(P.tajmer);
  narisovatPanel(s.fon);
  P.klemmy.forEach(function (k) { narisovatKlemmu(s.tochki, k); });
  window.Igra.skazat(nomer === 0 ? T.nachalo.replace('{cvet}', window.TEKST.imenaCvetov[cveta[0]]) : T.dalee);
  return P;
}

// klemmaPod: номер свободной клеммы под точкой t; нет — -1
function klemmaPod(t) {
  var svobodnye = P.klemmy.map(k => (k.svyazana ? null : k));
  var nomer = L.blizhajshaya(svobodnye, t, R_HVATA);
  return nomer;
}

// konchikPod: номер клеммы, чей уснувший провод кончается под t; нет — -1
function konchikPod(t) {
  var konchiki = P.klemmy.map((k, i) => (P.spyat[i] ? L.konecLinii(P.spyat[i]) : null));
  var nomer = L.blizhajshaya(konchiki, t, R_HVATA);
  return nomer;
}

// nazhal: начать провод от клеммы или продолжить уснувший
function nazhal(t) {
  var ot = konchikPod(t);
  if (ot < 0) { ot = klemmaPod(t); }
  if (ot >= 0) {
    P.spyat[ot] = L.ubrat(P.spyat[ot]); P.neverno[ot] = L.ubrat(P.neverno[ot]);
    P.vedu = { ot: ot, l: L.liniya(window.Igra.sloi().linii, P.klemmy[ot], t, 'vedu') };
    P.vedu.l.style.stroke = window.TEKST.cveta[P.klemmy[ot].cvet];
  }
  return ot;
}

// vedet: провод тянется за мышью
function vedet(t) {
  if (P.vedu) { L.dotyanut(P.vedu.l, t); }
  return t;
}

// usnut: провод отпустили в пустоте — уснул, тень осталась
function usnut(t) {
  L.pokrasit(P.vedu.l, 'spit');
  P.vedu.l.style.stroke = '';
  P.spyat[P.vedu.ot] = L.dotyanut(P.vedu.l, t);
  window.Igra.skazat(window.TEKST.spit);
  return t;
}

// podklyuchit: провод встал на клемму kuda — свой цвет или чужой
function podklyuchit(kuda) {
  var ot = P.klemmy[P.vedu.ot];
  var k = P.klemmy[kuda];
  L.dotyanut(P.vedu.l, k);
  if (k.cvet === ot.cvet && k.storona !== ot.storona) { provodVstal(ot, k); }
  else { provodChuzhoj(); }
  return kuda;
}

// provodVstal: верный провод — клеммы связаны, провод своего цвета
function provodVstal(ot, k) {
  ot.svyazana = true; k.svyazana = true;
  L.pokrasit(P.vedu.l, 'verno');
  ot.uzel.classList.add('klemma--svyazana'); k.uzel.classList.add('klemma--svyazana');
  if (!P.otkryto) { otkrytPravilo(P.klemmy.every(x => x.svyazana)); }
  else if (P.klemmy.every(x => x.svyazana)) { window.Igra.urovenProjden(); }
  return k;
}

// provodChuzhoj: цвета разные — провод красный и остаётся, пока не поведут заново
function provodChuzhoj() {
  L.pokrasit(P.vedu.l, 'neverno');
  P.vedu.l.style.stroke = '';
  P.neverno[P.vedu.ot] = P.vedu.l;
  window.Igra.skazat(window.TEKST.provoda.chuzhoj);
  return P.vedu.ot;
}

/* Переход после правила — своими часами, а не концом речи Говоруна: любая другая реплика (тычок, ошибка)
   отменяет ожидание конца речи, и урок вставал (учитель 29.11 19:05). */

// otkrytPravilo: первый провод — дети говорят, как сделали (пауза pauzaSkazat); потом Говорун подтверждает; vse — уровень решён
function otkrytPravilo(vse) {
  var T = window.TEKST.provoda;
  P.otkryto = true;
  window.Igra.skazat(T.pervyj);
  P.tajmer = setTimeout(() => praviloVsluh(vse), T.pauzaSkazat);
  return P;
}

// praviloVsluh: Говорун говорит правило вслух; через pauzaPravila — уровень пройден
function praviloVsluh(vse) {
  window.Igra.pokazatPravilo();
  window.Igra.skazat(window.TEKST.provoda.otkrytie);
  if (vse) { P.tajmer = setTimeout(pervyjProjden, window.TEKST.provoda.pauzaPravila); }
  return vse;
}

// pervyjProjden: первый уровень пройден — если учитель за это время не увёл на другой экран
function pervyjProjden() {
  var zdes = window.Igra.ekran() === 'provoda';
  if (zdes) { window.Igra.urovenProjden(false); }
  return zdes;
}

// otpustil: отпустили — на клемму или в пустоту
function otpustil(t) {
  var kuda = klemmaPod(t);
  if (P.vedu && kuda >= 0 && kuda !== P.vedu.ot) { podklyuchit(kuda); }
  else if (P.vedu) { usnut(t); }
  P.vedu = null;
  return t;
}

// tychok: ткнули без движения — провода нет, подсказка по лестнице
function tychok(t) {
  var T = window.TEKST.provoda;
  if (P.vedu) { P.vedu.l = L.ubrat(P.vedu.l); P.vedu = null; }
  window.Igra.skazat(T.tychki[Math.min(P.tychkov, T.tychki.length - 1)]);
  P.tychkov = P.tychkov + 1;
  return t;
}

// podskazka: застрял — мигают обе клеммы первой несвязанной пары
function podskazka() {
  var k = P.klemmy.filter(x => !x.svyazana);
  var para = k.filter(x => x.cvet === k[0].cvet);
  para.forEach(function (x) { x.uzel.classList.add('migaet'); });
  window.Igra.skazat(window.TEKST.provoda.zastryal);
  return para.length;
}

// zadatPovtor: следующий проход экрана 1 — другими цветами (для тех, кому нужен повтор)
function zadatPovtor(da) {
  P.povtor = !!da;
  return P.povtor;
}

return { nachat: nachat, nazhal: nazhal, vedet: vedet, otpustil: otpustil, tychok: tychok, podskazka: podskazka, zadatPovtor: zadatPovtor };
})();
