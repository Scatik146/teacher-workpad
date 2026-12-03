/* Раздатка для печати: условия с тестами и пустой графой ответа, затем разборы.
   Данные — тот же tekst.js, что у приложения; особые типы задач — из window.ProgUrokTipy (см. prilozhenie.js). */
(function () {
'use strict';
var el = Slova.el, sozdat = Slova.sozdat;

// stroka: строка таблицы из текстов ячеек; последняя — пустая графа ответа
function stroka(teksty, teg) {
  var tr = document.createElement('tr');
  teksty.forEach(function (t, i) { tr.append(sozdat(teg, i === teksty.length - 1 && teg === 'td' ? 'pusto' : '', t)); });
  return tr;
}

// otkrytyj: тест открыт ученику
function otkrytyj(t) {
  return t.vidno;
}

// vse: любой тест годится (особый тип с vseTesty)
function vse() {
  return true;
}

// yachejkiTesta: тексты строки теста i — обычной или особого типа; последняя графа пустая
function yachejkiTesta(osob, t, i) {
  return [String(i + 1)].concat(osob ? osob.yachejki(t) : [t.vvod], ['']);
}

// tablicaTestov: открытые тесты задачи z
function tablicaTestov(z) {
  var tablica = sozdat('table', 'testy', '');
  var osob = (window.ProgUrokTipy || {})[z.tip] || null;
  tablica.append(stroka(['Тест'].concat(osob ? osob.zagolovki : ['Входные данные'], [osob ? osob.otvet : 'Ответ']), 'th'));
  window.TESTY[z.n].filter(osob && osob.vseTesty ? vse : otkrytyj).forEach(function (t, i) {
    tablica.append(stroka(yachejkiTesta(osob, t, i), 'td'));
  });
  return tablica;
}

// blokZadachi: заголовок и HTML-текст в одном блоке
function blokZadachi(z, html, klass) {
  var blok = sozdat('div', klass, '');
  blok.append(sozdat('h2', '', 'Задача ' + z.n + '. ' + z.nazvanie));
  blok.insertAdjacentHTML('beforeend', html);
  return blok;
}

// postroit: условия и разборы всех задач
function postroit() {
  window.ZADACHI.forEach(function (z) {
    var uslovie = blokZadachi(z, z.uslovie, 'zadacha');
    uslovie.append(tablicaTestov(z));
    el('spisok-uslovij').append(uslovie);
    el('spisok-razborov').append(blokZadachi(z, z.razbor, z.n === 1 ? 'zadacha' : 'zadacha stranica'));
  });
}

// galochka: флажок прячет или показывает свой раздел
function galochka(idFlazhka, idRazdela) {
  el(idFlazhka).addEventListener('change', function () { el(idRazdela).hidden = !el(idFlazhka).checked; });
}

postroit();
galochka('g-usloviya', 'usloviya');
galochka('g-razbory', 'razbory');
Slova.knopkaPechati('k-pechat');
})();
