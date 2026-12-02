/* ===== ДРАКОН-лист ученика: дракон-схема и конспект ДРАКОН-ГРАФ из tekst.js =====
   Код по-фортовски. */
(function () {
'use strict';
var D = window.TEKST.drakonList;

// narisovatShemu: дракон-схема «Пришла просьба» (просмотр)
function narisovatShemu() {
  var el = document.getElementById('shema');
  var est = !!window.DrakonShema;
  if (est) { window.DrakonShema.pokazat(el, D.shema, { vysota: 500 }); }
  return est;
}

// narisovatKonspekt: конспект ДРАКОН-ГРАФ, чёрно-белый для печати
function narisovatKonspekt() {
  var el = document.getElementById('konspekt');
  var est = !!window.Konspekt;
  if (est) { window.Konspekt.draw(el, D.konspekt, { class: 6, width: 680, theme: 'bw' }); }
  return est;
}

// zapusk: заголовок, обе схемы, печать
function zapusk() {
  document.getElementById('zagolovok').textContent = D.zagolovok;
  narisovatShemu();
  narisovatKonspekt();
  document.getElementById('pechat').addEventListener('click', function () { window.print(); });
  return true;
}

zapusk();
})();
