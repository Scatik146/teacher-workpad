/* ===== «Ночная нить», экран 4: «Ловушка» (как «Ну, погоди!», П-16) =====
   Бусины падают по одной. Наша бусина — нажми букву с бирки, пока падает; выдумку (белая, звёздочка, сердечко) не ловим.
   Упала наша — прилетит ещё раз; поймал выдумку — Говорун говорит почему, выдумка прилетит ещё раз. Код по-фортовски. */
window.Lovushka = (function () {
'use strict';
var T = window.TEKST;
var B = window.Busy;
/* ZAPAS — запасной запуск: если реплику Говоруна перебили и «после реплики» не пришло, волна всё равно пойдёт. */
var KOLONKI = [180, 340, 500, 660, 820], VERH = 40, PADENIE = 330, R = 38, KADR = 40, PAUZA = 900, ZAPAS = 15000;
/* L — волна: zad; ochered — бусины, которые ещё упадут; tek — падающая {b, g, x, start}; nanizano; nomer — номер запуска
   (ответ Говоруна после смены экрана не запускает старую волну). */
var L = { zad: null, ochered: [], tek: null, nanizano: 0, nomer: 0 };
var tajmery = { kadr: null, dalshe: null };

// skazat: реплика Говоруна
function skazat(tekst, posle) {
  window.Igra.skazat(tekst, posle);
  return tekst;
}

// ostanovit: падение и ожидание остановлены
function ostanovit() {
  clearInterval(tajmery.kadr); clearTimeout(tajmery.dalshe);
  L.tek = null; L.nomer = L.nomer + 1;
  return L;
}

// vydumka: бусина, которой у нас не бывает, с буквой и причиной
function vydumka(v, zanyato) {
  var b = B.busina(v.cvet, v.forma, zanyato);
  b.pochemu = v.pochemu;
  return b;
}

// volna: бусины волны вперемешку — наши и выдумки
function volna(zad) {
  var zanyato = [];
  var nashi = B.raznye(zad.busin - zad.vydumok, zanyato);
  var vydumki = B.peremeshat(T.vydumki).slice(0, zad.vydumok).map(v => vydumka(v, zanyato));
  return B.peremeshat(nashi.concat(vydumki));
}

// dalshe: следующая бусина через паузу (если экран не сменился)
function dalshe(ms) {
  var nomer = L.nomer;
  clearTimeout(tajmery.dalshe);
  tajmery.dalshe = setTimeout(() => { if (nomer === L.nomer) { pustit(); } }, ms);
  return nomer;
}

// pustit: следующая бусина падает; бусин нет — волна пройдена
function pustit() {
  var b = L.tek ? null : L.ochered.shift();
  if (L.tek) { b = L.tek.b; }
  else if (b) { L.tek = { b: b, x: B.sluchajnoe(KOLONKI), start: Date.now() }; L.tek.g = B.narisovat(window.Igra.sloi().pole, b, L.tek.x, VERH, R, true); tajmery.kadr = setInterval(kadr, KADR); }
  else { L.tek = null; window.Igra.resheno(); }
  return b;
}

// kadr: бусина опускается; долетела до низа — упала
function kadr() {
  var dolya = L.tek ? (Date.now() - L.tek.start) / (L.zad.sekund * 1000) : 0;
  if (L.tek) { L.tek.g.setAttribute('transform', 'translate(0,' + Math.min(dolya, 1) * PADENIE + ')'); }
  if (L.tek && dolya >= 1) { upala(); }
  return dolya;
}

// ubrat: падающая бусина исчезает
function ubrat() {
  var tek = L.tek;
  clearInterval(tajmery.kadr);
  tek.g.remove(); L.tek = null;
  return tek.b;
}

// upala: долетела — выдумку пропустили верно; нашу не поймали — прилетит ещё раз
function upala() {
  var b = ubrat();
  if (b.pochemu) { skazat(T.lovushka.propustil); }
  else { L.ochered.push(b); skazat(T.lovushka.upala); }
  dalshe(PAUZA * 1.5);
  return b;
}

// pojmal: поймал нашу бусину — на нить
function pojmal() {
  var b = ubrat();
  B.nanizat(window.Igra.sloi().nit, b, L.nanizano);
  L.nanizano = L.nanizano + 1;
  skazat(T.lovushka.pojmal); dalshe(PAUZA);
  return b;
}

// pojmalVydumku: поймал выдумку — почему её не бывает; прилетит ещё раз
function pojmalVydumku() {
  var b = ubrat();
  var nomer = L.nomer;
  L.ochered.push(b);
  skazat(T.lovushka.vydumka.replace('{pochemu}', b.pochemu), () => { if (nomer === L.nomer) { dalshe(PAUZA); } });
  dalshe(ZAPAS);
  return b;
}

// bukva: нажата буква — ловим падающую бусину, если буква её
function bukva(b) {
  var svoya = L.tek && L.tek.b.bukva === b;
  if (svoya && L.tek.b.pochemu) { pojmalVydumku(); }
  else if (svoya) { pojmal(); }
  else if (L.tek) { B.klass(L.tek.g, 'busina--migaet', 400); }
  return svoya;
}

// ctrl: сочетания с Ctrl на этом экране ничего не делают
function ctrl(kod) {
  return kod;
}

// podskazka: застрял — какие бусины у нас бывают
function podskazka() {
  skazat(T.lovushka.podskazka);
  return L.zad;
}

// nachat: волна nomer — Говорун объясняет, потом бусины падают
function nachat(ekran, nomer) {
  var zapusk;
  ostanovit();
  L.zad = T[ekran].zadaniya[nomer]; L.ochered = volna(L.zad); L.nanizano = 0;
  zapusk = L.nomer;
  skazat(nomer === 0 ? T.lovushka.nachalo : T.lovushka.podskazka, () => { if (zapusk === L.nomer) { dalshe(300); } });
  dalshe(ZAPAS);
  return L.zad;
}

return { nachat: nachat, bukva: bukva, ctrl: ctrl, podskazka: podskazka, ostanovit: ostanovit };
})();
