/* Прогон программы ученика в Skulpt: запуск с готовым вводом, понятные ошибки, проверка на тестах.
   Образец теста: {vvod: '10 6 4 2 1', otvet: '4', vidno: true}
   Образец результата запуска: {vyvod: '4\n', oshibka: '', ms: 12} */
(function () {
'use strict';

var PREDEL_MS = 10000;   // дольше — считаем «слишком долго»

// stroki: ввод теста → список строк, которые по очереди отдаст input()
function stroki(tekst) {
  return String(tekst).replace(/\r/g, '').split('\n');
}

// sleduyushchaya: следующая строка ввода (кончились — пустая)
function sleduyushchaya(ch) {
  var s = ch.nomer < ch.spisok.length ? ch.spisok[ch.nomer] : '';
  ch.nomer = ch.nomer + 1;
  return s;
}

// chitatel: функция для input() — отдаёт строки по одной
function chitatel(spisok) {
  return sleduyushchaya.bind(null, { spisok: spisok, nomer: 0 });
}

// modul: файл стандартной библиотеки Skulpt
function modul(imya) {
  if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[imya] === undefined) { throw new Error('Нет модуля: ' + imya); }
  return Sk.builtinFiles.files[imya];
}

// nastroit: Skulpt — вывод в список, ввод из теста, предел времени
function nastroit(kuski, vvod) {
  Sk.configure({ output: function (t) { kuski.push(t); }, read: modul, inputfun: chitatel(stroki(vvod)),
    inputfunTakesPrompt: true, __future__: Sk.python3, execLimit: PREDEL_MS, yieldLimit: 100 });
}

// ponyatnayaOshibka: текст ошибки Skulpt → строка для ученика
function ponyatnayaOshibka(e) {
  var t = String(e);
  var otvet = t;
  if (t.indexOf('range object is too big') >= 0) { otvet = t + '\nСлишком много шагов: такой range не помещается. На олимпиаде это и есть «не уложилась во время».'; }
  if (t.indexOf('TimeLimitError') >= 0) { otvet = 'Дольше ' + PREDEL_MS / 1000 + ' секунд — программа делает слишком много шагов.'; }
  return otvet;
}

// bezOshibki: программа закончилась без ошибки
function bezOshibki() {
  return '';
}

// rezultat: что программа вывела, ошибка и время
function rezultat(kuski, nachalo, oshibka) {
  return { vyvod: kuski.join(''), oshibka: oshibka, ms: Date.now() - nachalo };
}

// zapustit: выполнить код с вводом → Promise результата
function zapustit(kod, vvod) {
  var kuski = [];
  var nachalo = Date.now();
  nastroit(kuski, vvod);
  return Sk.misceval.asyncToPromise(Sk.importMainWithBody.bind(Sk, '<stdin>', false, kod, true))
    .then(bezOshibki, ponyatnayaOshibka).then(rezultat.bind(null, kuski, nachalo));
}

// nePusto: непустая строка
function nePusto(s) {
  return s !== '';
}

// slova: текст → слова через пробелы и переводы строк
function slova(tekst) {
  return String(tekst).trim().split(/\s+/).filter(nePusto);
}

// sovpalo: вывод совпал с ответом (лишние пробелы и пустые строки не важны)
function sovpalo(vyvod, otvet) {
  return slova(vyvod).join(' ') === slova(otvet).join(' ');
}

// образец прогона: {kod, testy, posle(i, rez, verno), i: 0, vernyh: 0}

// uchest: итог теста — в прогон, сообщить, перейти к следующему
function uchest(pr, rez) {
  var t = pr.testy[pr.i];
  var verno = rez.oshibka === '' && sovpalo(rez.vyvod, t.otvet);
  if (verno) { pr.vernyh = pr.vernyh + 1; }
  pr.posle(pr.i, rez, verno);
  pr.i = pr.i + 1;
}

// sleduyushchijTest: запустить очередной тест; тестов нет — Promise числа верных
function sleduyushchijTest(pr) {
  var obeshchanie = Promise.resolve(pr.vernyh);
  if (pr.i < pr.testy.length) {
    obeshchanie = zapustit(pr.kod, pr.testy[pr.i].vvod).then(uchest.bind(null, pr)).then(sleduyushchijTest.bind(null, pr));
  }
  return obeshchanie;
}

// progon: прогнать код на тестах по очереди → Promise числа верных
function progon(kod, testy, posle) {
  return sleduyushchijTest({ kod: kod, testy: testy, posle: posle, i: 0, vernyh: 0 });
}

window.PythonProgon = { zapustit: zapustit, progon: progon, sovpalo: sovpalo, slova: slova };
})();
