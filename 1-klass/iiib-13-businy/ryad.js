/* ===== «Ночная нить», экраны 3 и 5 и ★ мастер: «Продолжи ряд» и «Узор-запись» =====
   ryad — продолжи ряд буквами палитры (П-8: ошибся — посмотри на ряд заново, обвожу повтор);
   nanizhi — слово с пропусками: вставленная буква становится бусиной цвета своего мемослова; Ctrl+Z — отменить;
   zapishi — узор-слово: бусины видны, вставить пропущенные буквы в клетки, Ctrl+Z — стереть, Ctrl+S — сохранить в хранилище.
   Мастер (для быстрых, П-11) — ряды и записи без конца, задания придумывает программа. Код по-фортовски. */
window.Ryad = (function () {
'use strict';
var T = window.TEKST;
var B = window.Busy;
var SHAG = 82, R = 34, Y_RYAD = 150, Y_PALITRA = 340;
/* Q — задание: zad; tip ('ryad' | 'nanizhi' | 'zapishi'); shag — сколько уже сделано; oshibok;
   palitra [{b, g}]; sloty — пустые места ряда; slovo — буквы слова; mesta — номера пропусков; gotovo — слово вписано, ждём Ctrl+S. */
var Q = { zad: null, tip: '', shag: 0, oshibok: 0, palitra: [], sloty: [], slovo: [], mesta: [], uzly: [], sdelano: [], gotovo: false };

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
function vidyPalitry(obrazec, lishnih) {
  var svoi = bezPovtorov(obrazec);
  var chuzhie = B.peremeshat(B.vseVidy().filter(v => svoi.every(s => s.join('/') !== v.join('/')))).slice(0, lishnih);
  return B.peremeshat(svoi.concat(chuzhie));
}

// postavitPalitru: палитра внизу — бусины с бирками; щелчок — выбор
function postavitPalitru(vidy) {
  var zanyato = [];
  var shag = Math.min(130, 860 / Math.max(1, vidy.length - 1));
  Q.palitra = vidy.map((v, i) => ({ b: B.busina(v[0], v[1], zanyato), x: 500 - (vidy.length - 1) * shag / 2 + i * shag }));
  Q.palitra.forEach(p => { p.g = B.narisovat(sloj(), p.b, p.x, Y_PALITRA, R, true); p.g.addEventListener('click', () => vybratRyad(p)); });
  return Q.palitra;
}

// nachatRyad: задание «продолжи ряд» — видно pokazano бусин, dobavit пустых мест
function nachatRyad(zad) {
  var n = zad.pokazano + zad.dobavit;
  var i;
  for (i = 0; i < zad.pokazano; i++) { B.narisovat(sloj(), vidBusiny(zad.obrazec[i % zad.obrazec.length]), xMesta(i, n), Y_RYAD, R, false); }
  for (i = zad.pokazano; i < n; i++) { Q.sloty.push(B.svg('circle', { 'class': 'slot', cx: xMesta(i, n), cy: Y_RYAD, r: R }, sloj())); }
  postavitPalitru(vidyPalitry(zad.obrazec, zad.lishnih || T.ryad.lishnih));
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

// businaBukvy: бусина буквы — цвет её мемослова, круглая
function businaBukvy(b) {
  var busina = { cvet: B.gruppaBukvy(b), forma: 'krug', bukva: b };
  return busina;
}

// nachatSlovo: слово задания — буквы, пропуски, Говорун называет слово
function nachatSlovo(zad) {
  Q.slovo = zad.slovo.toLowerCase().split('');
  Q.mesta = zad.propuski.slice();
  skazat(T.zapis[zad.tip].replace('{slovo}', zad.slovo));
  return Q.slovo;
}

// nachatNanizhi: слово с пропусками сверху; бусины его букв — в ряд, на месте пропуска — пустое место
function nachatNanizhi(zad) {
  var n = nachatSlovo(zad).length;
  Q.uzly = Q.slovo.map((b, i) => B.svg('text', { 'class': 'zapis-bukva', x: xMesta(i, n), y: 110 }, sloj()));
  Q.uzly.forEach((u, i) => { u.textContent = Q.mesta.indexOf(i) >= 0 ? '_' : Q.slovo[i].toUpperCase(); });
  Q.slovo.forEach((b, i) => { if (Q.mesta.indexOf(i) < 0) { B.narisovat(sloj(), businaBukvy(b), xMesta(i, n), 290, 32, false); } });
  Q.mesta.forEach(i => B.svg('circle', { 'class': 'slot', cx: xMesta(i, n), cy: 290, r: 32 }, sloj()));
  otmetitTekushchuyu();
  return Q.mesta;
}

// otmetitTekushchuyu: подсветить пропуск, который заполнять дальше
function otmetitTekushchuyu() {
  var imya = Q.tip === 'nanizhi' ? 'zapis-bukva--tek' : 'kletka--tek';
  Q.uzly.forEach((u, i) => u.classList.toggle(imya, i === Q.mesta[Q.shag]));
  return Q.shag;
}

// nuzhnaBukva: какую букву вставить в текущий пропуск
function nuzhnaBukva() {
  var b = Q.slovo[Q.mesta[Q.shag]];
  return b;
}

// bukvaNanizhi: вставил букву в пропуск — она встаёт в слово и становится бусиной
function bukvaNanizhi(b) {
  var verno = b === nuzhnaBukva();
  var i = Q.mesta[Q.shag];
  if (verno) { Q.uzly[i].textContent = b.toUpperCase(); Q.uzly[i].classList.add('zapis-bukva--est'); Q.sdelano.push(B.klass(B.narisovat(sloj(), businaBukvy(b), xMesta(i, Q.slovo.length), 290, 32, false), 'busina--nanizana', 600)); Q.shag = Q.shag + 1; otmetitTekushchuyu(); }
  else { B.klass(Q.uzly[i], 'busina--net', 500); skazat(T.zapis.neverno.replace('{slovo}', Q.slovo.join('').toUpperCase())); }
  if (verno && Q.shag === Q.mesta.length) { window.Igra.resheno(); }
  return verno;
}

// nachatZapishi: бусины узора-слова видны все; под ними клетки — буквы слова, пропуски пустые
function nachatZapishi(zad) {
  var n = nachatSlovo(zad).length;
  Q.slovo.forEach((b, i) => B.narisovat(sloj(), businaBukvy(b), xMesta(i, n), 150, R, false));
  Q.uzly = Q.slovo.map((b, i) => kletka(xMesta(i, n)));
  Q.uzly.forEach((k, i) => { if (Q.mesta.indexOf(i) < 0) { k.querySelector('text').textContent = Q.slovo[i].toUpperCase(); k.classList.add('kletka--dano'); } });
  otmetitTekushchuyu();
  return Q.uzly;
}

// kletka: клетка для буквы под бусиной узора
function kletka(x) {
  var g = B.svg('g', { 'class': 'kletka' }, sloj());
  B.svg('rect', { x: x - 30, y: 205, width: 60, height: 62, rx: 10 }, g);
  B.svg('text', { 'class': 'kletka-bukva', x: x, y: 251 }, g);
  return g;
}

// bukvaZapishi: вставил букву в клетку-пропуск; все пропуски заполнены — сохранить Ctrl+S
function bukvaZapishi(b) {
  var verno = !Q.gotovo && b === nuzhnaBukva();
  if (verno) { Q.uzly[Q.mesta[Q.shag]].querySelector('text').textContent = b.toUpperCase(); Q.shag = Q.shag + 1; otmetitTekushchuyu(); }
  else if (!Q.gotovo) { B.klass(Q.uzly[Q.mesta[Q.shag]], 'busina--net', 500); skazat(T.zapis.neverno.replace('{slovo}', Q.slovo.join('').toUpperCase())); }
  if (verno && Q.shag === Q.mesta.length) { Q.gotovo = true; skazat(T.zapis.sohrani); }
  return verno;
}

// otmenit: Ctrl+Z — убрать последнюю вставленную букву (и её бусину)
function otmenit() {
  var mozhno = Q.shag > 0 && (Q.tip === 'nanizhi' || Q.tip === 'zapishi');
  var i = mozhno ? Q.mesta[Q.shag - 1] : -1;
  if (mozhno) { Q.shag = Q.shag - 1; Q.gotovo = false; skazat(T.zapis.otmena); }
  if (mozhno && Q.tip === 'nanizhi') { Q.sdelano.pop().remove(); Q.uzly[i].textContent = '_'; Q.uzly[i].classList.remove('zapis-bukva--est'); }
  if (mozhno && Q.tip === 'zapishi') { Q.uzly[i].querySelector('text').textContent = ''; }
  otmetitTekushchuyu();
  return mozhno;
}

// sohranitUzor: Ctrl+S — записанное слово-узор уходит в хранилище, задание решено
function sohranitUzor() {
  var mozhno = Q.tip === 'zapishi' && Q.gotovo;
  if (mozhno) { Q.gotovo = false; window.Igra.sohranitUzor(Q.slovo.join('').toUpperCase()); window.Igra.resheno(T.zapis.sohraneno); }
  return mozhno;
}

// obrazecMastera: образец ряда из 2–3 видов, первые два разные
function obrazecMastera(dlina) {
  var vidy = B.peremeshat(B.vseVidy()).slice(0, dlina > 2 ? 3 : 2);
  var o = [vidy[0], vidy[1]];
  while (o.length < dlina) { o.push(B.sluchajnoe(vidy)); }
  return o;
}

// slovoMastera: случайное слово мастера — пропущено до половины букв (первая тоже может)
function slovoMastera(tip) {
  var slovo = B.sluchajnoe(T.zapis.slovaMastera);
  var mesta = slovo.split('').map((b, i) => i);
  var propuski = B.peremeshat(mesta).slice(0, Math.max(2, Math.floor(slovo.length / 2))).sort((a, b) => a - b);
  return { tip: tip, slovo: slovo, propuski: propuski };
}

// zadanieMastera: задание мастера nomer — ряд, слово-бусины, ряд, слово-узор…
function zadanieMastera(nomer) {
  var dlina = 2 + Math.floor(Math.random() * 3);
  var z = slovoMastera(nomer % 4 === 1 ? 'nanizhi' : 'zapishi');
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
  else if (Q.tip === 'nanizhi' && Q.shag < Q.mesta.length) { bukvaNanizhi(b); }
  else if (Q.tip === 'zapishi' && Q.shag < Q.mesta.length) { bukvaZapishi(b); }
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
  Q = { zad: zad, tip: zad.tip || 'ryad', shag: 0, oshibok: 0, palitra: [], sloty: [], slovo: [], mesta: [], uzly: [], sdelano: [], gotovo: false };
  postroitLegendu();
  ({ ryad: nachatRyad, nanizhi: nachatNanizhi, zapishi: nachatZapishi })[Q.tip](zad);
  return zad;
}

return { nachat: nachat, bukva: bukva, ctrl: ctrl, podskazka: podskazka, ostanovit: ostanovit };
})();
