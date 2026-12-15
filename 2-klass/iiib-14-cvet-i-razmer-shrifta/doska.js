/* Доска: замёрзшая ёлка, 24 элемента (8 детей × 3 экрана). Ребёнок закончил экран — подходит и одним
   нажатием размораживает любой ледяной элемент. Без сервера: состояние — в памяти браузера компьютера учителя.
   Код «по-фортовски»; тексты и координаты — tekst.js (TEKST.DOSKA, TEKST.ELKA). */
'use strict';

var S;
var SVG = 'http://www.w3.org/2000/svg';

// novoeSostoyanie: ёлка вся во льду, снежинок нет
function novoeSostoyanie() {
  var s = { ekran: 'elka', teplye: [], snezhinki: {} };
  return s;
}

// svg: новый элемент SVG с атрибутами
function svg(teg, atributy) {
  var u = document.createElementNS(SVG, teg);
  Object.keys(atributy).forEach(function (k) { u.setAttribute(k, atributy[k]); });
  return u;
}

// formaShara: шарик с бликом
function formaShara(e) {
  var g = svg('g', {});
  g.appendChild(svg('circle', { class: 'telo', cx: e.x, cy: e.y, r: 24 }));
  g.appendChild(svg('circle', { class: 'blik', cx: e.x - 8, cy: e.y - 8, r: 5 }));
  return g;
}

// formaOgonka: лампочка гирлянды
function formaOgonka(e) {
  var g = svg('g', {});
  g.appendChild(svg('ellipse', { class: 'telo', cx: e.x, cy: e.y, rx: 12, ry: 18 }));
  return g;
}

// formaPodarka: коробка с лентой
function formaPodarka(e) {
  var g = svg('g', {});
  g.appendChild(svg('rect', { class: 'telo', x: e.x - 30, y: e.y - 30, width: 60, height: 52, rx: 4 }));
  g.appendChild(svg('rect', { class: 'blik', x: e.x - 4, y: e.y - 30, width: 8, height: 52 }));
  return g;
}

// element: элемент ёлки i с зоной нажатия больше самого элемента
function element(e, i) {
  var FORMY = { shar: formaShara, ogonek: formaOgonka, podarok: formaPodarka };
  var g = svg('g', { class: 'element ' + e.vid, 'data-i': i });
  g.appendChild(svg('circle', { class: 'zona', cx: e.x, cy: e.y, r: 38 }));
  g.appendChild(FORMY[e.vid](e));
  g.addEventListener('pointerdown', function () { razmorozit(i); });
  return g;
}

// teplyj: элемент i уже разморожен
function teplyj(i) {
  var da = S.teplye.indexOf(i) >= 0;
  return da;
}

// pokrasit: тёплый элемент — своим цветом, ледяной — льдом
function pokrasit(i) {
  var g = document.querySelector('.element[data-i="' + i + '"]'), da = teplyj(i);
  g.classList.toggle('teplyj', da);
  g.querySelector('.telo').style.fill = da ? TEKST.ELKA[i].c : '';
  return da;
}

// zvon: короткий звон (до 0,6 с); звука нет — тихо
function zvon(chastota) {
  try {
    var ak = zvon.ak || (zvon.ak = new (window.AudioContext || window.webkitAudioContext)());
    var g = ak.createGain(), o = ak.createOscillator();
    o.frequency.value = chastota; g.gain.setValueAtTime(0.2, ak.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ak.currentTime + 0.6);
    o.connect(g); g.connect(ak.destination); o.start(); o.stop(ak.currentTime + 0.6);
  } catch (e) { /* без звука */ }
  return chastota;
}

// razmorozit: нажатие — ледяной элемент оттаивает; тёплый — ничего
function razmorozit(i) {
  var mozhno = !teplyj(i);
  if (mozhno) {
    S.teplye.push(i);
    pokrasit(i);
    var g = document.querySelector('.element[data-i="' + i + '"]');
    g.classList.remove('ottayal'); void g.getBBox(); g.classList.add('ottayal');
    zvon(660 + S.teplye.length * 20);
    pokazatSchet();
    Slova.sohranit(TEKST.KLYUCH_DOSKI, S);
  }
  return mozhno;
}

// pokazatSchet: счёт и ожившая ёлка
function pokazatSchet() {
  var D = TEKST.DOSKA, n = TEKST.ELKA.length, k = S.teplye.length, vse = k >= n;
  Slova.el('d-schet').textContent = D.schet.replace('{k}', k).replace('{n}', n);
  Slova.el('elka').classList.toggle('zhivaya', vse);
  Slova.el('d-vse').hidden = !vse;
  return k;
}

// snezhinka: кнопка рефлексии; нажатие — счёт +1
function snezhinka(sn) {
  var k = Slova.knopka('', function () { S.snezhinki[sn.id] = (S.snezhinki[sn.id] || 0) + 1; schetSnezhinki(sn.id); Slova.sohranit(TEKST.KLYUCH_DOSKI, S); }, 'snezhinka');
  var znak = Slova.sozdat('span', 'snezhinka-znak', '❄');
  znak.style.color = sn.cvet;
  k.append(znak, Slova.sozdat('span', '', sn.imya), Slova.sozdat('span', 'snezhinka-schet', ''));
  k.id = 'sn-' + sn.id;
  return k;
}

// schetSnezhinki: число на кнопке снежинки
function schetSnezhinki(id) {
  var n = S.snezhinki[id] || 0;
  Slova.el('sn-' + id).querySelector('.snezhinka-schet').textContent = n || '';
  return n;
}

// postroit: ёлка, надписи, снежинки
function postroit(s) {
  S = s;
  var D = TEKST.DOSKA, mesto = Slova.el('elementy');
  TEKST.ELKA.forEach(function (e, i) { mesto.appendChild(element(e, i)); });
  Slova.el('d-zagolovok').textContent = D.zagolovok; Slova.el('d-podskazka').textContent = D.podskazka;
  Slova.el('d-vse').textContent = D.vse; Slova.el('d-refleksiya').textContent = D.refleksiya;
  D.snezhinki.forEach(function (sn) { Slova.el('snezhinki').appendChild(snezhinka(sn)); });
  return S;
}

// pokazat: всё по состоянию
function pokazat() {
  TEKST.ELKA.forEach(function (e, i) { pokrasit(i); });
  TEKST.DOSKA.snezhinki.forEach(function (sn) { schetSnezhinki(sn.id); });
  pokazatSchet();
  return S;
}

// zamorozit: ёлка снова во льду — для следующего урока
function zamorozit() {
  S = Slova.zanovo(TEKST.KLYUCH_DOSKI, novoeSostoyanie);
  pokazat();
  return S;
}

// tekushchij: на доске один экран
function tekushchij() {
  var id = 'elka';
  return id;
}

// menu: меню Ctrl+Alt+M — один экран и служебное «заморозить заново»
function menu() {
  var m = { ekrany: [{ id: 'elka', nazvanie: 'Ёлка' }], perejti: pokazat, tekushchij: tekushchij,
    sluzhebnoe: [{ nazvanie: TEKST.DOSKA.zanovo, dejstvie: zamorozit }] };
  return m;
}

S = Slova.zapustitPrilozhenie({
  klyuch: TEKST.KLYUCH_DOSKI, nachalnoe: novoeSostoyanie, goditsya: function (s) { return Array.isArray(s.teplye); },
  postroit: postroit, menu: menu, pokazat: pokazat
});
