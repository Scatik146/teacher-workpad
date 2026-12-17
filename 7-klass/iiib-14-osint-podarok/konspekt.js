/* ===== Конспект учителя: этапы по минутам и правило переноса — из tekst.js =====
   Код по-фортовски. Общие слова — lib/slova/slova.js; ДРАКОН-лист — drakon-list-kod.md. */
(function () {
'use strict';
var T = window.TEKST, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;

// strokaEtapa: этап {s, po, chto} → строка таблицы «минуты | что происходит»
function strokaEtapa(e) {
  var tr = sozdat('tr');
  tr.appendChild(sozdat('td', 'nowrap', e.s + '–' + e.po + ' мин'));
  tr.appendChild(sozdat('td', '', e.chto));
  return tr;
}

// zapolnitKonspekt: этапы в таблицу, правило переноса — в рамку, кнопка печати
function zapolnitKonspekt() {
  var tablica = el('etapy');
  T.etapy.forEach((e) => tablica.appendChild(strokaEtapa(e)));
  el('perenos').textContent = '«' + T.perenos + '»';
  Slova.knopkaPechati('pechat');
  return tablica;
}

zapolnitKonspekt();
})();
