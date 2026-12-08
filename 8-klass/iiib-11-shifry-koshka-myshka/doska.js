/* doska.js — доска учителя: карта бункера, 12 терминалов, взлом касанием, логин и пароль на минуту.
   Коды терминалов — shifry.js (те же слова, что в приложении ученика: одни часы — один код).
   Терминал (образец): { n:7, x:5, y:3, sost:'svoboden'|'vzlom'|'pokaz'|'blok', do:0, login:'', parol:'' }
   Доска (образец D): { terminaly:[…], steny:[[x1,y1,x2,y2],…], kot:{ x:3, y:2 }, konec:0, pauza:0 } */
var KLETKA = 100, STOLBCOV = 16, STROK = 8, OTSTUP = 30;
var VZLOM_S = 2.5, VIDNO_S = 25, BLOK_MIN_S = 20, UROK_MIN = 35;
var POZICII = [[1, 1], [5, 0], [9, 1], [14, 0], [2, 4], [6, 3], [10, 4], [13, 3], [0, 7], [4, 7], [8, 6], [15, 7]];
var FRAZY = ['слушает канал', 'нюхает провода', 'считает частоты букв', 'ждёт мышку у шахты', 'перебирает сдвиги'];
var SVG = 'http://www.w3.org/2000/svg';
var R = 2026;
var D = { terminaly: [], steny: [], kot: { x: 7, y: 4 }, konec: 0, pauza: 0 };

/* ---------- нижний слой ---------- */

// el: элемент по id
function el(id) { return document.getElementById(id); }

// svg: новый элемент SVG с атрибутами
function svg(teg, atributy) {
  var e = document.createElementNS(SVG, teg);
  Object.keys(atributy).forEach(function (k) { e.setAttribute(k, atributy[k]); });
  return e;
}

// tekstSvg: надпись SVG
function tekstSvg(x, y, tekst, klass) {
  var t = svg('text', { x: x, y: y, 'class': klass || '' });
  t.textContent = tekst;
  return t;
}

// sluchajnoe: следующее число 0…n-1 из зерна R (одна и та же карта на каждом запуске)
function sluchajnoe(n) {
  R = Shifry.heshStroki('karta:' + R);
  return R % n;
}

// segodnya: дата 'ГГГГ-ММ-ДД' по часам компьютера
function segodnya() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/* ---------- средний слой: лабиринт ---------- */

// sosedi: непосещённые соседи клетки
function sosedi(x, y, byl) {
  var r = [];
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    var nx = x + d[0], ny = y + d[1];
    if (nx >= 0 && ny >= 0 && nx < STOLBCOV && ny < STROK && !byl[nx + ',' + ny]) { r.push([nx, ny]); }
  });
  return r;
}

// prohody: проходы лабиринта обходом в глубину (ключ 'x,y|x,y')
function prohody() {
  var stek = [[0, 0]], byl = { '0,0': true }, r = {};
  while (stek.length > 0) {
    var p = stek[stek.length - 1], s = sosedi(p[0], p[1], byl);
    if (s.length === 0) { stek.pop(); }
    if (s.length > 0) {
      var q = s[sluchajnoe(s.length)];
      byl[q[0] + ',' + q[1]] = true; r[p.join(',') + '|' + q.join(',')] = true; r[q.join(',') + '|' + p.join(',')] = true; stek.push(q);
    }
  }
  return r;
}

// stenyKletki: стена справа и стена снизу клетки (x, y), если там нет прохода
function stenyKletki(x, y, proh, r) {
  if (x + 1 < STOLBCOV && !proh[x + ',' + y + '|' + (x + 1) + ',' + y]) { r.push([x + 1, y, x + 1, y + 1]); }
  if (y + 1 < STROK && !proh[x + ',' + y + '|' + x + ',' + (y + 1)]) { r.push([x, y + 1, x + 1, y + 1]); }
}

// steny: стены между клетками без прохода, плюс внешняя рамка
function steny(proh) {
  var r = [], x, y;
  for (y = 0; y < STROK; y++) { for (x = 0; x < STOLBCOV; x++) { stenyKletki(x, y, proh, r); } }
  r.push([0, 0, STOLBCOV, 0], [0, STROK, STOLBCOV, STROK], [0, 0, 0, STROK], [STOLBCOV, 0, STOLBCOV, STROK]);
  return r;
}

/* ---------- средний слой: терминал ---------- */

// novyjTerminal: терминал номер n в клетке (x, y)
function novyjTerminal(p, i) { return { n: i + 1, x: p[0], y: p[1], sost: 'svoboden', do: 0, login: '', parol: '' }; }

// vzlomat: касание — начать взлом свободного терминала
function vzlomat(t) {
  if (t.sost === 'svoboden') {
    t.sost = 'vzlom'; t.do = Date.now() + VZLOM_S * 1000;
    el('kot-stroka').textContent = 'КОШКА: терминал ' + t.n + ' взломан. Мышка, я тебя слышу.';
  }
  narisovat();
}

// pokazatKod: взлом кончился — логин и пароль текущей минуты
function pokazatKod(t) {
  var w = Shifry.oknoVremeni(Date.now());
  t.sost = 'pokaz'; t.login = Shifry.loginTerminala(t.n, w); t.parol = Shifry.parolTerminala(t.n, w);
  t.do = Date.now() + VIDNO_S * 1000; t.okno = w;
}

// zablokirovat: код спрятан; терминал закрыт до новой минуты (новый пароль)
function zablokirovat(t) {
  t.sost = 'blok';
  t.do = Math.max(Date.now() + BLOK_MIN_S * 1000, (t.okno + 2) * Shifry.OKNO * 1000);
}

// shagTerminala: смена состояния по времени
function shagTerminala(t) {
  var pora = Date.now() >= t.do;
  if (pora && t.sost === 'blok') { t.sost = 'svoboden'; }
  if (pora && t.sost === 'pokaz') { zablokirovat(t); }
  if (pora && t.sost === 'vzlom') { pokazatKod(t); }
}

/* ---------- верхний слой: рисунок ---------- */

// centr: координаты центра клетки
function centr(x, y) { return { x: x * KLETKA + KLETKA / 2, y: OTSTUP + y * KLETKA + KLETKA / 2 }; }

// risovatSteny: стены лабиринта
function risovatSteny(g) {
  D.steny.forEach(function (s) {
    g.appendChild(svg('line', { x1: s[0] * KLETKA, y1: OTSTUP + s[1] * KLETKA, x2: s[2] * KLETKA, y2: OTSTUP + s[3] * KLETKA, 'class': 'stena' }));
  });
}

// nadpisTerminala: номер, «…» при взломе, секунды при блокировке
function nadpisTerminala(t) {
  var r = String(t.n);
  if (t.sost === 'vzlom') { r = '▓▓▓'; }
  if (t.sost === 'blok') { r = Math.ceil((t.do - Date.now()) / 1000) + ' с'; }
  return r;
}

// risovatTerminal: квадрат терминала, касание — взлом
function risovatTerminal(g, t) {
  var c = centr(t.x, t.y), gr = svg('g', { 'class': 'term ' + t.sost });
  gr.appendChild(svg('rect', { x: c.x - 38, y: c.y - 34, width: 76, height: 68 }));
  gr.appendChild(tekstSvg(c.x, c.y, nadpisTerminala(t)));
  gr.addEventListener('pointerdown', function () { vzlomat(t); });
  g.appendChild(gr);
}

// risovatKartochku: адрес, логин, пароль — крупно рядом с терминалом
function risovatKartochku(g, t) {
  var c = centr(t.x, t.y), w = 330, h = 170;
  var x = Math.min(1600 - w - 6, Math.max(6, c.x - w / 2)), y = t.y < 2 ? c.y + 44 : c.y - h - 44;
  var gr = svg('g', { 'class': 'kartochka' });
  gr.appendChild(svg('rect', { x: x, y: y, width: w, height: h }));
  gr.appendChild(tekstSvg(x + 16, y + 34, Shifry.ipTerminala(t.n), 'mel'));
  gr.appendChild(tekstSvg(x + 16, y + 76, 'логин:  ' + t.login));
  gr.appendChild(tekstSvg(x + 16, y + 118, 'пароль: ' + t.parol, 'zhelt'));
  gr.appendChild(tekstSvg(x + 16, y + 154, 'видно ещё ' + Math.ceil((t.do - Date.now()) / 1000) + ' с', 'mel'));
  g.appendChild(gr);
}

// risovatKota: глаза Кошки
function risovatKota(g) {
  var c = centr(D.kot.x, D.kot.y), gr = svg('g', { 'class': 'kot-glaza' });
  gr.appendChild(svg('circle', { cx: c.x - 12, cy: c.y, r: 7 }));
  gr.appendChild(svg('circle', { cx: c.x + 12, cy: c.y, r: 7 }));
  g.appendChild(gr);
}

// narisovat: вся карта заново (карточки — поверх всего)
function narisovat() {
  var k = el('karta');
  k.textContent = '';
  risovatSteny(k); risovatKota(k);
  D.terminaly.forEach(function (t) { risovatTerminal(k, t); });
  D.terminaly.forEach(function (t) { if (t.sost === 'pokaz') { risovatKartochku(k, t); } });
}

/* ---------- верхний слой: таймер урока и Кошка ---------- */

// formatMinut: мс → 'ММ:СС'
function formatMinut(ms) {
  var s = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

// pokazatTajmer: сколько осталось работать в приложении
function pokazatTajmer() {
  var ost = UROK_MIN * 60000;
  if (D.konec && !D.pauza) { ost = D.konec - Date.now(); }
  if (D.pauza) { ost = D.pauza; }
  el('tajmer').textContent = formatMinut(ost);
}

// startUroka: 35 минут пошли
function startUroka() { D.konec = Date.now() + UROK_MIN * 60000; D.pauza = 0; }

// pauzaUroka: остановить или продолжить таймер
function pauzaUroka() {
  if (D.pauza) { D.konec = Date.now() + D.pauza; D.pauza = 0; }
  else if (D.konec) { D.pauza = D.konec - Date.now(); }
}

// pokazatAvariyu: аварийный вход на случай, если часы ноутбука сильно расходятся с доской
function pokazatAvariyu() {
  var a = el('avariya');
  a.hidden = !a.hidden;
  a.textContent = 'Аварийный вход (сегодня): логин admin, пароль ' + Shifry.kodDnya(segodnya()) + '. Подходит к любому терминалу.';
}

// shagKota: Кошка бродит по лабиринту и бормочет
function shagKota() {
  D.kot = { x: sluchajnoe(STOLBCOV), y: sluchajnoe(STROK) };
  if (el('kot-stroka').textContent.indexOf('взломан') < 0 || sluchajnoe(3) === 0) { el('kot-stroka').textContent = 'КОШКА: ' + FRAZY[sluchajnoe(FRAZY.length)]; }
}

// takt: раз в четверть секунды — состояния терминалов, таймер, рисунок
function takt() {
  D.terminaly.forEach(shagTerminala);
  pokazatTajmer(); narisovat();
}

// zapustit: построить карту, кнопки, часы
function zapustit() {
  D.steny = steny(prohody());
  R = Date.now() % 1000;
  D.terminaly = POZICII.map(novyjTerminal);
  el('b-start').addEventListener('click', startUroka);
  el('b-pauza').addEventListener('click', pauzaUroka);
  el('b-avariya').addEventListener('click', pokazatAvariyu);
  setInterval(takt, 250);
  setInterval(shagKota, 3000);
  takt();
}

zapustit();
