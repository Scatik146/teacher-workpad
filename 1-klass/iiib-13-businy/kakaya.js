/* ===== «Ночная нить», экраны 1–2: «Какая это бусина?» и «Найди одинаковые» =====
   Задания (TEKST.kakaya, TEKST.odinakovye): migaet — повтори мигание буквами (как «Саймон»); opisanie — найди по описанию;
   para, troe — найди одинаковые (цвет и форма); tretya — сделай третью такую же: перетащи краску или нажми её букву.
   Выбор — буква с бирки или щелчок мышью. Код по-фортовски. */
window.Kakaya = (function () {
'use strict';
var T = window.TEKST;
var B = window.Busy;
/* POVTOR — через сколько без верного нажатия оставшиеся бусины «повтори мигание» мигают ещё раз (учитель 06.12 21:10). */
var R = 40, MIG = 650, POVTOR = 6000;
/* K — задание: zad; busy [{b, g, vzyata}]; cel — номера нужных бусин по порядку; nomer — сколько найдено;
   zhdat — идёт показ (нажатия не считаем); povtor — часы повторного мигания; nanizano — бусин на нити; kraski [{b, g}], seraya — для tretya. */
var K = { zad: null, busy: [], cel: [], nomer: 0, zhdat: false, nanizano: 0, kraski: [], seraya: null, obrazec: null };
var tajmery = [];

// skazat: реплика Говоруна
function skazat(tekst, posle) {
  window.Igra.skazat(tekst, posle);
  return tekst;
}

// pozzhe: действие через ms (таймер запомнен, чтобы остановить)
function pozzhe(dejstvie, ms) {
  tajmery.push(setTimeout(dejstvie, ms));
  return tajmery.length;
}

// ostanovit: остановить показ и таймеры экрана
function ostanovit() {
  tajmery.forEach(t => clearTimeout(t));
  tajmery = []; clearTimeout(K.povtor);
  return K;
}

// mig: сколько длится одно мигание в задании (мс)
function mig() {
  var ms = K.zad && K.zad.mig ? K.zad.mig : MIG;
  return ms;
}

// postavitPole: бусины на поле, щелчок — выбор; на большом поле бусины мельче
function postavitPole(busy) {
  var mesta = B.pozicii(busy.length);
  var r = busy.length > 10 ? 33 : R;
  K.busy = busy.map((b, i) => ({ b: b, g: B.narisovat(window.Igra.sloi().pole, b, mesta[i].x, mesta[i].y, r, true), vzyata: false }));
  K.busy.forEach((x, i) => x.g.addEventListener('click', () => vybrat(i)));
  return K.busy;
}

// nanizat: найденная бусина уходит на нить
function nanizat(i) {
  K.busy[i].vzyata = true;
  K.busy[i].g.classList.add('busina--vzyata');
  B.nanizat(window.Igra.sloi().nit, K.busy[i].b, K.nanizano);
  K.nanizano = K.nanizano + 1;
  return K.nanizano;
}

// nomerPoBukve: номер бусины с этой буквой (ещё не взятой) или -1
function nomerPoBukve(bukva) {
  var n = -1;
  K.busy.forEach((x, i) => { if (n < 0 && !x.vzyata && x.b.bukva === bukva) { n = i; } });
  return n;
}

// sluchajnyeNomera: n разных номеров бусин поля
function sluchajnyeNomera(n) {
  var vse = K.busy.map((x, i) => i);
  return B.peremeshat(vse).slice(0, n);
}

// migatPoOcheredi: мигнуть бусинами cel по очереди, потом ждать нажатий
function migatPoOcheredi() {
  K.zhdat = true; K.nomer = 0;
  K.cel.forEach((n, i) => pozzhe(() => B.klass(K.busy[n].g, 'busina--migaet', mig() - 100), 900 + i * mig()));
  pozzhe(() => { K.zhdat = false; zhdatPovtor(); }, 900 + K.cel.length * mig());
  return K.cel;
}

// zhdatPovtor: заново завести часы повторного мигания
function zhdatPovtor() {
  clearTimeout(K.povtor);
  K.povtor = setTimeout(migatOstavshiesya, POVTOR);
  return K.povtor;
}

// migatOstavshiesya: давно нет верного нажатия — ещё не нажатые бусины мигают ещё раз (нажимать можно и во время мигания)
function migatOstavshiesya() {
  var ostalis = K.zad && K.zad.tip === 'migaet' ? K.cel.slice(K.nomer) : [];
  ostalis.forEach((n, i) => pozzhe(() => B.klass(K.busy[n].g, 'busina--migaet', mig() - 100), i * mig()));
  if (ostalis.length) { pozzhe(zhdatPovtor, ostalis.length * mig()); }
  return ostalis;
}

// nachatMigaet: задание «повтори мигание»
function nachatMigaet(zad) {
  postavitPole(B.raznye(zad.pole, [], zad.pohozhie));
  K.cel = sluchajnyeNomera(zad.dlina);
  skazat(T.kakaya.migaet, migatPoOcheredi);
  return K.cel;
}

// skazatOpisanie: Говорун называет следующую бусину по описанию
function skazatOpisanie() {
  var b = K.busy[K.cel[K.nomer]].b;
  skazat(T.kakaya.opisanie.replace('{opisanie}', B.opisanie(b)));
  return b;
}

// nachatOpisanie: задание «найди по описанию»
function nachatOpisanie(zad) {
  postavitPole(B.raznye(zad.pole, [], zad.pohozhie));
  K.cel = sluchajnyeNomera(zad.skolko);
  skazatOpisanie();
  return K.cel;
}

// vidSZapasomBukv: вид бусины, у мемослова которого хватит букв на skolko одинаковых и 2 другие формы того же цвета
function vidSZapasomBukv(skolko) {
  var v = B.sluchajnoe(B.vseVidy().filter(x => B.cvetGruppy(x[0]).slovo.length >= skolko + 2));
  return v;
}

// nachatOdinakovye: задание «найди одинаковые» — skolko бусин одного вида среди разных
function nachatOdinakovye(zad) {
  var zanyato = [];
  var vid = vidSZapasomBukv(zad.skolko);
  var odin = [0, 1, 2].slice(0, zad.skolko).map(() => B.busina(vid[0], vid[1], zanyato));
  var vidy = zad.pohozhie ? B.vidyPohozhie(zad.pole, [vid[0]]) : B.peremeshat(B.vseVidy());
  var drugie = vidy.filter(v => v[0] !== vid[0] || v[1] !== vid[1]).slice(0, zad.pole - zad.skolko);
  postavitPole(B.peremeshat(odin.concat(drugie.map(v => B.busina(v[0], v[1], zanyato)))));
  K.cel = K.busy.map((x, i) => i).filter(i => B.odinakovye(K.busy[i].b, odin[0]));
  skazat(zad.tip === 'para' ? T.odinakovye.para : T.odinakovye.troe);
  return K.cel;
}

// tochkaSvg: где указатель на поле (координаты viewBox)
function tochkaSvg(e) {
  var pole = window.Slova.el('pole');
  var t = pole.createSVGPoint();
  t.x = e.clientX; t.y = e.clientY;
  return t.matrixTransform(pole.getScreenCTM().inverse());
}

// nachatTyanut: взял краску мышью — за указателем летит капля её цвета
function nachatTyanut(e, kraska) {
  var t = tochkaSvg(e);
  e.preventDefault();
  K.tyanu = { cvet: kraska.b.cvet, ten: B.svg('circle', { 'class': 'kaplya', cx: t.x, cy: t.y, r: 26 }, window.Igra.sloi().verh) };
  K.tyanu.ten.style.fill = B.cvetZalivki(kraska.b.cvet);
  return K.tyanu;
}

// tyanut: капля едет за указателем
function tyanut(e) {
  var t = K.tyanu ? tochkaSvg(e) : null;
  if (t) { K.tyanu.ten.setAttribute('cx', t.x); K.tyanu.ten.setAttribute('cy', t.y); }
  return t;
}

// otpustit: отпустил каплю — над серой бусиной она красит, иначе пропадает
function otpustit(e) {
  var t = K.tyanu ? tochkaSvg(e) : null;
  if (t) { K.tyanu.ten.remove(); }
  if (t && K.seraya && Math.hypot(t.x - K.seraya.x, t.y - K.seraya.y) < 80) { pokrasit(K.tyanu.cvet); }
  K.tyanu = null;
  return t;
}

// podklyuchitMysh: перетаскивание краски по полю (один раз за урок)
function podklyuchitMysh() {
  var pole = window.Slova.el('pole');
  if (!pole.dataset.kraski) { pole.addEventListener('pointermove', tyanut); pole.addEventListener('pointerup', otpustit); }
  pole.dataset.kraski = 'da';
  return pole;
}

// kraska: краска цвета c на месте i внизу поля, с биркой
function kraska(c, i, zanyato) {
  var b = B.busina(c.id, 'krug', zanyato);
  var k = { b: b, g: B.narisovat(window.Igra.sloi().pole, b, 130 + i * 123, 330, 30, true) };
  return k;
}

// postavitKraski: семь красок внизу поля — по одной на мемослово
function postavitKraski(zanyato) {
  K.kraski = T.cveta.map((c, i) => kraska(c, i, zanyato));
  K.kraski.forEach(k => { k.g.classList.add('kraska'); k.g.addEventListener('pointerdown', e => nachatTyanut(e, k)); });
  return K.kraski;
}

// nachatTretya: задание «сделай третью такую же» — две бусины и серая той же формы
function nachatTretya() {
  var sloj = window.Igra.sloi().pole;
  var vid = B.sluchajnoe(B.vseVidy());
  K.obrazec = { cvet: vid[0], forma: vid[1] };
  B.narisovat(sloj, K.obrazec, 300, 150, 52, false); B.narisovat(sloj, K.obrazec, 470, 150, 52, false);
  K.seraya = { x: 640, y: 150, g: B.narisovat(sloj, { cvet: 'seryj', forma: vid[1] }, 640, 150, 52, false) };
  K.seraya.g.classList.add('busina--seraya');
  postavitKraski([]); podklyuchitMysh();
  skazat(T.odinakovye.tretya);
  return K.obrazec;
}

// pokrasit: краска на серой бусине — верный цвет решает задание
function pokrasit(cvet) {
  var verno = cvet === K.obrazec.cvet;
  if (verno) { K.seraya.g.classList.remove('busina--seraya'); K.seraya.g.querySelector('.busina-telo').style.fill = B.cvetZalivki(cvet); K.seraya = null; window.Igra.resheno(); }
  else { B.klass(K.seraya.g, 'busina--net', 500); skazat(T.odinakovye.nevernoKraska); }
  return verno;
}

// oshibkaMigaet: не та бусина в «повтори мигание» — нить пустая, мигание ещё раз
function oshibkaMigaet() {
  K.busy.forEach(x => { x.vzyata = false; x.g.classList.remove('busina--vzyata'); });
  B.ochistit(window.Igra.sloi().nit); B.nit(window.Igra.sloi().nit);
  K.nanizano = 0; K.zhdat = true; clearTimeout(K.povtor);
  skazat(T.kakaya.migaetNeverno, migatPoOcheredi);
  return K.cel;
}

// vybratPoPoryadku: migaet, opisanie — нужна бусина cel[nomer]
function vybratPoPoryadku(i) {
  var verno = i === K.cel[K.nomer];
  if (verno) { nanizat(i); K.nomer = K.nomer + 1; }
  if (verno && K.nomer >= K.cel.length) { clearTimeout(K.povtor); window.Igra.resheno(); }
  else if (verno && K.zad.tip === 'opisanie') { skazatOpisanie(); }
  else if (verno) { zhdatPovtor(); }
  else if (!verno) { B.klass(K.busy[i].g, 'busina--net', 500); if (K.zad.tip === 'migaet') { oshibkaMigaet(); } else { skazat(T.kakaya.neverno); } }
  return verno;
}

// vybratOdinakovye: para, troe — годится любая из одинаковых
function vybratOdinakovye(i) {
  var verno = K.cel.indexOf(i) >= 0;
  if (verno) { nanizat(i); K.nomer = K.nomer + 1; }
  else { B.klass(K.busy[i].g, 'busina--net', 500); skazat(T.odinakovye.neverno); }
  if (verno && K.nomer >= K.cel.length) { window.Igra.resheno(); }
  return verno;
}

// vybrat: выбрал бусину i (буквой или мышью)
function vybrat(i) {
  var mozhno = !K.zhdat && K.busy[i] && !K.busy[i].vzyata && K.nomer < K.cel.length;
  if (mozhno && (K.zad.tip === 'para' || K.zad.tip === 'troe')) { vybratOdinakovye(i); }
  else if (mozhno) { vybratPoPoryadku(i); }
  return mozhno;
}

// bukva: нажата буква — бусина с этой биркой (или краска в tretya)
function bukva(b) {
  var kraska = K.kraski.filter(k => k.b.bukva === b)[0];
  if (K.zad.tip === 'tretya' && kraska && K.seraya) { pokrasit(kraska.b.cvet); }
  else if (K.zad.tip !== 'tretya' && nomerPoBukve(b) >= 0) { vybrat(nomerPoBukve(b)); }
  return b;
}

// ctrl: сочетания с Ctrl на этих экранах ничего не делают
function ctrl(kod) {
  return kod;
}

// podskazka: застрял — подсказка экрана; в «повтори мигание» — оставшиеся мигают ещё раз
function podskazka() {
  skazat(T[K.ekran].podskazka, K.zad.tip === 'migaet' ? migatOstavshiesya : null);
  return K.ekran;
}

// nachat: задание nomer экрана ekran
function nachat(ekran, nomer) {
  ostanovit();
  K = { ekran: ekran, zad: T[ekran].zadaniya[nomer], busy: [], cel: [], nomer: 0, zhdat: false, nanizano: 0, kraski: [], seraya: null, obrazec: null, tyanu: null, povtor: null };
  ({ migaet: nachatMigaet, opisanie: nachatOpisanie, para: nachatOdinakovye, troe: nachatOdinakovye, tretya: nachatTretya })[K.zad.tip](K.zad);
  return K.zad;
}

return { nachat: nachat, bukva: bukva, ctrl: ctrl, podskazka: podskazka, ostanovit: ostanovit };
})();
