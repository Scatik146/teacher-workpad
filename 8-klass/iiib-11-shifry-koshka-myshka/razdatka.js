/* razdatka.js — заполняет раздатку A4 «Памятка мышки» из tekst.js и shifry.js; рисует ДРАКОН-схему шифра Цезаря. */

// el: элемент по id
function el(id) { return document.getElementById(id); }

// stroka: строка таблицы из ячеек (teg — 'td' или 'th')
function stroka(yachejki, teg) {
  var tr = document.createElement('tr');
  yachejki.forEach(function (t) { var c = document.createElement(teg || 'td'); c.textContent = t; tr.appendChild(c); });
  return tr;
}

// zapolnitKomandy: команды терминала из справки
function zapolnitKomandy() {
  T.help.forEach(function (s) { var p = s.split('—'); el('komandy').appendChild(stroka([p[0].trim(), (p[1] || '').trim()])); });
}

// zapolnitInstrumenty: инструменты, как работают и как вскрываются
function zapolnitInstrumenty() {
  Object.keys(T.instrumenty).forEach(function (id) {
    var i = T.instrumenty[id];
    el('instrumenty').appendChild(stroka([i.imya, i.korotko, i.kakVskryt]));
  });
}

// zapolnitKrug: буквы алфавита и их номера (А = 0)
function zapolnitKrug() {
  var bukvy = Shifry.ABC.split(''), nomera = [];
  bukvy.forEach(function (b, i) { nomera.push(String(i)); });
  el('krug').appendChild(stroka(bukvy)); el('krug').appendChild(stroka(nomera));
}

// zapolnitSetku: пустая таблица 4 × 8 для черновика
function zapolnitSetku() {
  var i;
  for (i = 0; i < 4; i++) { el('setka').appendChild(stroka(['', '', '', '', '', '', '', ''])); }
}

// zapustit: заполнить обе страницы
function zapustit() {
  el('meta').textContent = T.urok + ' · ' + T.nazvanie;
  zapolnitKomandy(); zapolnitInstrumenty(); zapolnitKrug(); zapolnitSetku();
  DrakonShema.pokazat(el('shema'), T.shemaCezar, { vysota: 520 });
  el('pechat').addEventListener('click', function () { window.print(); });
}

zapustit();
