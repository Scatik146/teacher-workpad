/* Раздатка для печати: условия с тестами и пустой графой ответа, затем разборы.
   Данные — те же zadachi.js и testy.js, что у приложения. */
(function () {
'use strict';
var el = Slova.el, sozdat = Slova.sozdat;

// stroka: строка таблицы из текстов ячеек; последняя — пустая графа ответа
function stroka(teksty, teg) {
  var tr = document.createElement('tr');
  teksty.forEach(function (t, i) { tr.append(sozdat(teg, i === teksty.length - 1 && teg === 'td' ? 'pusto' : '', t)); });
  return tr;
}

// vse: любой тест годится (задача 7)
function vse() {
  return true;
}

// otkrytyj: тест открыт ученику
function otkrytyj(t) {
  return t.vidno;
}

// tablicaTestov: открытые тесты задачи n
function tablicaTestov(n) {
  var tablica = sozdat('table', 'testy', '');
  var sem = n === 7;
  tablica.append(stroka(sem ? ['Тест', 'Вёдра', 'Налито', 'Нужно X', 'План'] : ['Тест', 'Входные данные', 'Ответ'], 'th'));
  window.TESTY[n].filter(sem ? vse : otkrytyj).forEach(function (t, i) {
    tablica.append(stroka(sem ? [String(i + 1), t.v.join(', '), t.start.join(', '), String(t.x), ''] : [String(i + 1), t.vvod, ''], 'td'));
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
    uslovie.append(tablicaTestov(z.n));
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
