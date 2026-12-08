/* pechat.js — текст не появляется блоком, а набирается, как на терминале: мигающий курсор, затем знак за знаком.
   Скорость — около 60 знаков в секунду (учитель 09.12 00:54: «Снизь в половину» — было 120). Урок ИИИБ 8 кл. №11; кандидат в lib/, когда понадобится второму уроку.
   Очередь (образец элементов):
     { uzel: <текстовый узел>, tekst:'Узел 1…', i:0 }   — набрать строку
     { pauza: 1200, mesto: <элемент>, nachalo: 0 }       — мигающий курсор до начала
     { posle: function () { … } }                        — сделать, когда всё перед этим допечатано
     { enter: true, mesto: <элемент>, podskazka: <элемент> } — курсор мигает, ждём Enter (учитель 09.12 00:55) */
var PECHAT = { ochered: [], tajmer: 0, kursor: null, znakov: 1, takt: 16 };

// kursorPechati: мигающий курсор █ (один на страницу)
function kursorPechati() {
  if (!PECHAT.kursor) {
    PECHAT.kursor = document.createElement('span');
    PECHAT.kursor.className = 'kursor'; PECHAT.kursor.textContent = '█';
  }
  return PECHAT.kursor;
}

// tekstovyeUzly: непустые текстовые узлы внутри элемента, по порядку чтения
function tekstovyeUzly(kont) {
  var r = [], w = document.createTreeWalker(kont, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { if (w.currentNode.nodeValue.length > 0) { r.push(w.currentNode); } }
  return r;
}

// prokrutitTerminal: строка в терминале — держать низ терминала на виду
function prokrutitTerminal(uzel) {
  var t = uzel.parentNode && uzel.parentNode.closest ? uzel.parentNode.closest('#terminal') : null;
  if (t) { t.scrollTop = t.scrollHeight; }
}

// shagTeksta: ещё несколько знаков строки; курсор — за ними; строка кончилась — убрать из очереди
function shagTeksta(z) {
  z.i = Math.min(z.tekst.length, z.i + PECHAT.znakov);
  z.uzel.nodeValue = z.tekst.slice(0, z.i);
  if (z.uzel.parentNode) { z.uzel.parentNode.insertBefore(kursorPechati(), z.uzel.nextSibling); }
  prokrutitTerminal(z.uzel);
  if (z.i >= z.tekst.length) { PECHAT.ochered.shift(); }
}

// shagPauzy: курсор мигает на месте, пока не выйдет пауза
function shagPauzy(z) {
  if (!z.nachalo) { z.nachalo = Date.now(); z.mesto.appendChild(kursorPechati()); }
  if (Date.now() - z.nachalo >= z.pauza) { PECHAT.ochered.shift(); }
}

// shagEnter: курсор мигает на месте и видна подсказка, пока не нажат Enter
function shagEnter(z) {
  if (!z.pokazano) { z.pokazano = true; z.mesto.appendChild(kursorPechati()); z.podskazka.hidden = false; }
  if (z.nazhato) { z.podskazka.hidden = true; PECHAT.ochered.shift(); }
}

// nazhatEnter: Enter (или щелчок по подсказке) — отпустить ожидание в начале очереди
function nazhatEnter() {
  var z = PECHAT.ochered[0];
  if (z && z.enter) { z.nazhato = true; }
}

// zhdatEnter: в очередь — ожидание Enter
function zhdatEnter(mesto, podskazka) {
  PECHAT.ochered.push({ enter: true, mesto: mesto, podskazka: podskazka, pokazano: false, nazhato: false });
  podskazka.onclick = nazhatEnter;
  if (!PECHAT.tajmer) { PECHAT.tajmer = setInterval(taktPechati, PECHAT.takt); }
}

// ostanovitPechat: очередь пуста — таймер стоп, курсор убрать
function ostanovitPechat() {
  clearInterval(PECHAT.tajmer); PECHAT.tajmer = 0;
  if (PECHAT.kursor && PECHAT.kursor.parentNode) { PECHAT.kursor.parentNode.removeChild(PECHAT.kursor); }
}

// taktPechati: один такт — первый элемент очереди
function taktPechati() {
  var z = PECHAT.ochered[0];
  if (!z) { ostanovitPechat(); }
  else if (z.enter) { shagEnter(z); }
  else if (z.pauza !== undefined) { shagPauzy(z); }
  else if (z.posle) { PECHAT.ochered.shift(); z.posle(); }
  else { shagTeksta(z); }
}

// napechatat: спрятать тексты элемента и набрать их по очереди; pauza (мс) — сначала мигающий курсор; posle — по окончании
function napechatat(kont, posle, pauza) {
  if (pauza) { PECHAT.ochered.push({ pauza: pauza, mesto: kont, nachalo: 0 }); }
  tekstovyeUzly(kont).forEach(function (u) { PECHAT.ochered.push({ uzel: u, tekst: u.nodeValue, i: 0 }); u.nodeValue = ''; });
  if (posle) { PECHAT.ochered.push({ posle: posle }); }
  if (!PECHAT.tajmer) { PECHAT.tajmer = setInterval(taktPechati, PECHAT.takt); }
}

// dopechatat: всё из очереди — сразу целиком (смена экрана)
function dopechatat() {
  var ochered = PECHAT.ochered;
  PECHAT.ochered = [];
  ochered.forEach(function (z) {
    if (z.uzel) { z.uzel.nodeValue = z.tekst; }
    if (z.enter) { z.podskazka.hidden = true; }
    if (z.posle) { z.posle(); }
  });
  ostanovitPechat();
}

var Pechat = { napechatat: napechatat, dopechatat: dopechatat, zhdatEnter: zhdatEnter, nazhatEnter: nazhatEnter };

document.addEventListener('keydown', function (e) { if (e.key === 'Enter') { nazhatEnter(); } });
