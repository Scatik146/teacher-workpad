/* ===== «Ночная нить», экраны 3 и 5 и ★ мастер: «Продолжи ряд» и «Узор-запись» =====
   ryad — продолжи ряд буквами палитры (П-8: ошибся — посмотри на ряд заново, обвожу повтор);
   nanizhi — набери запись, каждая буква — бусина цвета своего мемослова; Ctrl+Z — отменить бусину;
   zapishi — запиши узор буквами (буква из мемослова цвета), Ctrl+Z — стереть букву, Ctrl+S — сохранить в хранилище.
   Мастер (для быстрых, П-11) — ряды и записи без конца, задания придумывает программа. Код по-фортовски. */
window.Ryad = (function () {
'use strict';
var T = window.TEKST;
var B = window.Busy;
var SHAG = 82, R = 34, Y_RYAD = 150, Y_PALITRA = 340;
/* Q — задание: zad; tip ('ryad' | 'nanizhi' | 'zapishi'); shag — сколько уже сделано; oshibok;
   palitra [{b, g}]; sloty — пустые места ряда; bukvy — что набрано; gotovo — узор записан, ждём Ctrl+S. */
var Q = { zad: null, tip: '', shag: 0, oshibok: 0, palitra: [], sloty: [], bukvy: [], uzly: [], gotovo: false };

// skazat: реплика Говоруна
function skazat(tekst, posle) {
  window.Igra.skazat(tekst, posle);
  return tekst;
}

// sloj: слой поля
function sloj() {
  var s = window.Igra.sloi().pole;
  return s;
}

// ostanovit: у этих экранов таймеров нет
function ostanovit() {
  return Q;
}

// xMesta: x места i в ряду из n мест (ряд по центру поля)
function xMesta(i, n) {
  var x = 500 - (n - 1) * SHAG / 2 + i * SHAG;
  return x;
}

// bezPovtorov: виды бусин без повторов
function bezPovtorov(vidy) {
  var klyuchi = vidy.map(v => v.join('/'));
  return vidy.filter((v, i) => klyuchi.indexOf(v.join('/')) === i);
}

// vidyPalitry: виды образца и lishnih чужих, вперемешку
function vidyPalitry(obrazec) {
  var svoi = bezPovtorov(obrazec);
  var chuzhie = B.peremeshat(B.vseVidy().filter(v => svoi.every(s => s.join('/') !== v.join('/')))).slice(0, T.ryad.lishnih);
  return B.peremeshat(svoi.concat(chuzhie));
}

// postavitPalitru: палитра внизу — бусины с бирками; щелчок — выбор
function postavitPalitru(vidy) {
  var zanyato = [];
  Q.palitra = vidy.map((v, i) => ({ b: B.busina(v[0], v[1], zanyato), x: 500 - (vidy.length - 1) * 65 + i * 130 }));
  Q.palitra.forEach(p => { p.g = B.narisovat(sloj(), p.b, p.x, Y_PALITRA, R, true); p.g.addEventListener('click', () => vybratRyad(p)); });
  return Q.palitra;
}

// nachatRyad: задание «продолжи ряд» — видно pokazano бусин, dobavit пустых мест
function nachatRyad(zad) {
  var n = zad.pokazano + zad.dobavit;
  var i;
  for (i = 0; i < zad.pokazano; i++) { B.narisovat(sloj(), vidBusiny(zad.obrazec[i % zad.obrazec.length]), xMesta(i, n), Y_RYAD, R, false); }
  for (i = zad.pokazano; i < n; i++) { Q.sloty.push(B.svg('circle', { 'class': 'slot', cx: xMesta(i, n), cy: Y_RYAD, r: R }, sloj())); }
  postavitPalitru(vidyPalitry(zad.obrazec));
  skazat(T.ryad.nachalo);
  return Q.sloty;
}

// vidBusiny: [cvet, forma] → бусина без буквы
function vidBusiny(v) {
  var b = { cvet: v[0], forma: v[1], bukva: '' };
  return b;
}

// obvestiPovtor: обвести первый повтор ряда (вторая ошибка, П-8)
function obvestiPovtor() {
  var n = Q.zad.pokazano + Q.zad.dobavit;
  var dlina = Q.zad.obrazec.length;
  B.svg('rect', { 'class': 'povtor', x: xMesta(0, n) - R - 8, y: Y_RYAD - R - 10, width: (dlina - 1) * SHAG + 2 * R + 16, height: 2 * R + 20, rx: 16 }, window.Igra.sloi().verh);
  return dlina;
}

// oshibkaRyada: не та бусина — посмотри на ряд заново; со второй ошибки обвожу повтор
function oshibkaRyada(p) {
  Q.oshibok = Q.oshibok + 1;
  B.klass(p.g, 'busina--net', 500);
  if (Q.oshibok === 2) { obvestiPovtor(); }
  skazat(Q.oshibok >= 2 ? T.ryad.nevernoSnova : T.ryad.neverno);
  return Q.oshibok;
}

// vybratRyad: выбрал бусину палитры — подходит, если она следующая в ряду
function vybratRyad(p) {
  var nuzhna = Q.zad.obrazec[(Q.zad.pokazano + Q.shag) % Q.zad.obrazec.length];
  var verno = Q.shag < Q.sloty.length && B.odinakovye(p.b, vidBusiny(nuzhna));
  if (verno) { B.klass(B.narisovat(sloj(), p.b, Number(Q.sloty[Q.shag].getAttribute('cx')), Y_RYAD, R, false), 'busina--nanizana', 600); Q.shag = Q.shag + 1; }
  else if (Q.shag < Q.sloty.length) { oshibkaRyada(p); }
  if (verno && Q.shag === Q.sloty.length) { window.Igra.resheno(); }
  return verno;
}

// nachatNanizhi: задание «набери запись» — буквы записи сверху, бусины появляются в ряд
function nachatNanizhi(zad) {
  var n = zad.zapis.length;
  Q.bukvy = zad.zapis.toLowerCase().split('').filter(b => b !== ' ');
  var mesta = zad.zapis.split('').map((b, i) => (b === ' ' ? -1 : i)).filter(i => i >= 0);
  Q.uzly = mesta.map(i => B.svg('text', { 'class': 'zapis-bukva', x: 500 - (n - 1) * 32 + i * 64, y: 110 }, sloj()));
  Q.uzly.forEach((u, i) => { u.textContent = Q.bukvy[i].toUpperCase(); });
  Q.uzly[0].classList.add('zapis-bukva--tek');
  skazat(T.zapis.nanizhi);
  return Q.bukvy;
}

// otmetitTekushchuyu: подсветить букву записи, которую набирать дальше
function otmetitTekushchuyu() {
  Q.uzly.forEach((u, i) => { u.classList.toggle('zapis-bukva--tek', i === Q.shag); u.classList.toggle('zapis-bukva--est', i < Q.shag); });
  return Q.shag;
}

// bukvaNanizhi: набрал букву записи — бусина её цвета в ряд
function bukvaNanizhi(b) {
  var verno = b === Q.bukvy[Q.shag];
  var busina = { cvet: B.gruppaBukvy(b), forma: 'krug', bukva: b };
  if (verno) { Q.sdelano.push(B.narisovat(sloj(), busina, xMesta(Q.shag, Q.bukvy.length), 290, 32, false)); B.klass(Q.sdelano[Q.shag], 'busina--nanizana', 600); Q.shag = Q.shag + 1; otmetitTekushchuyu(); }
  else { B.klass(Q.uzly[Q.shag], 'busina--net', 500); skazat(T.zapis.neverno); }
  if (verno && Q.shag === Q.bukvy.length) { window.Igra.resheno(); }
  return verno;
}

// nachatZapishi: задание «запиши узор» — бусины узора и пустые клетки для букв
function nachatZapishi(zad) {
  var n = zad.uzor.length;
  zad.uzor.forEach((c, i) => B.narisovat(sloj(), { cvet: c, forma: 'krug', bukva: '' }, xMesta(i, n), 150, R, false));
  Q.uzly = zad.uzor.map((c, i) => kletka(xMesta(i, n)));
  skazat(T.zapis.zapishi);
  return Q.uzly;
}

// kletka: пустая клетка для буквы под бусиной узора
function kletka(x) {
  var g = B.svg('g', { 'class': 'kletka' }, sloj());
  B.svg('rect', { x: x - 30, y: 205, width: 60, height: 62, rx: 10 }, g);
  B.svg('text', { 'class': 'kletka-bukva', x: x, y: 251 }, g);
  return g;
}

// bukvaZapishi: набрал букву — годится буква из мемослова цвета бусины
function bukvaZapishi(b) {
  var verno = !Q.gotovo && B.gruppaBukvy(b) === Q.zad.uzor[Q.shag];
  if (verno) { Q.uzly[Q.shag].querySelector('text').textContent = b.toUpperCase(); Q.bukvy.push(b); Q.shag = Q.shag + 1; }
  else if (!Q.gotovo) { B.klass(Q.uzly[Q.shag], 'busina--net', 500); skazat(T.zapis.nevernoCvet); }
  if (verno && Q.shag === Q.zad.uzor.length) { Q.gotovo = true; skazat(T.zapis.sohrani); }
  return verno;
}

// otmenit: Ctrl+Z — убрать последнюю бусину или букву
function otmenit() {
  var mozhno = Q.shag > 0 && (Q.tip === 'nanizhi' || Q.tip === 'zapishi');
  if (mozhno) { Q.shag = Q.shag - 1; Q.gotovo = false; skazat(T.zapis.otmena); }
  if (mozhno && Q.tip === 'nanizhi') { Q.sdelano.pop().remove(); otmetitTekushchuyu(); }
  if (mozhno && Q.tip === 'zapishi') { Q.bukvy.pop(); Q.uzly[Q.shag].querySelector('text').textContent = ''; }
  return mozhno;
}

// sohranitUzor: Ctrl+S — записанный узор уходит в хранилище, задание решено
function sohranitUzor() {
  var mozhno = Q.tip === 'zapishi' && Q.gotovo;
  if (mozhno) { Q.gotovo = false; window.Igra.sohranitUzor(Q.bukvy.join('').toUpperCase()); window.Igra.resheno(T.zapis.sohraneno); }
  return mozhno;
}

// obrazecMastera: образец ряда из 2–3 видов, первые два разные
function obrazecMastera(dlina) {
  var vidy = B.peremeshat(B.vseVidy()).slice(0, dlina > 2 ? 3 : 2);
  var o = [vidy[0], vidy[1]];
  while (o.length < dlina) { o.push(B.sluchajnoe(vidy)); }
  return o;
}

// uzorMastera: узор из 7 бусин — повтор из 3 бусин 2–3 цветов
function uzorMastera() {
  var cveta = B.peremeshat(T.cveta.map(c => c.id)).slice(0, 3);
  var povtor = [cveta[0], cveta[1], B.sluchajnoe(cveta)];
  return [0, 1, 2, 3, 4, 5, 6].map(i => povtor[i % 3]);
}

// zadanieMastera: задание мастера nomer — чётное: ряд, нечётное: запиши узор
function zadanieMastera(nomer) {
  var dlina = 2 + Math.floor(Math.random() * 3);
  var z = { tip: 'zapishi', uzor: uzorMastera() };
  if (nomer % 2 === 0) { z = { tip: 'ryad', obrazec: obrazecMastera(dlina), pokazano: dlina * 2, dobavit: Math.min(dlina + 1, 12 - dlina * 2) }; }
  return z;
}

// postroitLegendu: справа — какой цвет какому мемослову (один раз)
function postroitLegendu() {
  var spisok = window.Slova.el('legenda-spisok');
  if (!spisok.firstChild) { T.cveta.forEach(c => { var s = window.Slova.sozdat('li', 'legenda-stroka', c.slovo); s.style.setProperty('--cvet', c.cvet); spisok.appendChild(s); }); }
  return spisok;
}

// bukva: нажата буква — по типу задания
function bukva(b) {
  var p = Q.palitra.filter(x => x.b.bukva === b)[0];
  if (Q.tip === 'ryad' && p) { vybratRyad(p); }
  else if (Q.tip === 'nanizhi' && Q.shag < Q.bukvy.length) { bukvaNanizhi(b); }
  else if (Q.tip === 'zapishi' && Q.shag <= Q.zad.uzor.length) { bukvaZapishi(b); }
  return b;
}

// ctrl: Ctrl+Z — отменить, Ctrl+S — сохранить узор
function ctrl(kod) {
  if (kod === 'KeyZ') { otmenit(); }
  if (kod === 'KeyS') { sohranitUzor(); }
  return kod;
}

// podskazka: застрял — подсказка экрана
function podskazka() {
  skazat(Q.tip === 'ryad' ? T.ryad.podskazka : T.zapis.podskazka);
  return Q.tip;
}

// nachat: задание nomer экрана ekran (у мастера задание придумывает программа)
function nachat(ekran, nomer) {
  var zad = ekran === 'master' ? zadanieMastera(nomer) : T[ekran].zadaniya[nomer];
  Q = { zad: zad, tip: zad.tip || 'ryad', shag: 0, oshibok: 0, palitra: [], sloty: [], bukvy: [], uzly: [], sdelano: [], gotovo: false };
  postroitLegendu();
  ({ ryad: nachatRyad, nanizhi: nachatNanizhi, zapishi: nachatZapishi })[Q.tip](zad);
  return zad;
}

return { nachat: nachat, bukva: bukva, ctrl: ctrl, podskazka: podskazka, ostanovit: ostanovit };
})();
