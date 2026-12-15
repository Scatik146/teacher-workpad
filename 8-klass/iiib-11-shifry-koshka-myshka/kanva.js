/* kanva.js — заполняет конспект учителя из tekst.js; все ответы считает shifry.js (пересчёт программой). */
var CHTO_SLUCHITSYA = [
  'Совет штаба: Виженера не светить. Сдвиг Цезаря проходит (Кошке нужно 4,9 с, доставка 4 с), но «дочитаю потом» — в досье; Виженер тоже прошёл бы. Вход — telnet: Кошка читает пароль.',
  'Перехват всегда: ключи в пакете. Узел засчитан — урок «так нельзя».',
  'Нужен второй терминал: key ssh … на другой номер. Три разных инструмента обычно проходят.',
  'key public — ключи зашифрованы открытым ключом адресата. Хаффман или шум помогают.',
  'Настоящее сообщение: ≥ 3 разных инструментов, ключи не в пакете. Длинное вскрывается, сокращённое до нужного проходит.'
];
var IMENA_DOSTAVKI = { zaranee: 'условлен заранее', paket: 'в том же пакете', terminal: 'через другой терминал', zamok: 'открытый ключ', vybor: 'терминал или открытый ключ' };

// el: элемент по id
function el(id) { return document.getElementById(id); }

// stroka: строка таблицы из ячеек
function stroka(yachejki) {
  var tr = document.createElement('tr');
  yachejki.forEach(function (t) { var c = document.createElement('td'); c.textContent = t; tr.appendChild(c); });
  return tr;
}

// punkt: пункт списка
function punkt(tekst) {
  var li = document.createElement('li');
  li.textContent = tekst;
  return li;
}

// imenaInstrumentov: имена инструментов через запятую
function imenaInstrumentov(spisok) {
  var r = [];
  spisok.forEach(function (id) { r.push(T.instrumenty[id].imya); });
  return r.join(', ');
}

// zapolnitUzly: таблица узлов
function zapolnitUzly() {
  T.uzly.forEach(function (u, i) {
    el('uzly').appendChild(stroka([String(u.nomer), String(u.slotov), imenaInstrumentov(u.novye), IMENA_DOSTAVKI[u.dostavka], u.D + ' с', CHTO_SLUCHITSYA[i]]));
  });
}

// zapolnitBazu: секунды Кошки на слой
function zapolnitBazu() {
  var r = [];
  Object.keys(Shifry.BAZA).forEach(function (id) { r.push(T.instrumenty[id].imya + ' — ' + Shifry.BAZA[id]); });
  el('baza').textContent = r.join('; ');
}

// zapolnitKoncovki: концовки и пороги следов
function zapolnitKoncovki() {
  var ot = 0;
  T.koncovki.forEach(function (k) {
    el('koncovki').appendChild(stroka([k.do >= 99 ? ot + ' и больше' : ot + '–' + k.do, k.imya, k.tekst])); ot = k.do + 1;
  });
}

// zapolnitOtvety: ответы мастерской и записок Кошки
function zapolnitOtvety() {
  Object.keys(T.instrumenty).forEach(function (id) {
    var z = T.instrumenty[id].zadanie;
    el('otvety').appendChild(stroka(['Мастерская, ' + T.instrumenty[id].imya + ': ' + z.vopros, Shifry.otvetZadaniya(z)]));
  });
  T.zapiski.forEach(function (z) {
    el('otvety').appendChild(stroka([z.vopros + ' Шифровка: ' + Shifry.zashifrovat(z.vhod, z.sloty).itog, z.vhod]));
  });
}

// otvetDz: ответ домашнего задания (анбур — по таблице урока 2 кл.; шум — любая лишняя буква, показан один ответ)
function otvetDz(z) {
  var r = '';
  if (z.anbur) { r = Shifry.zamenaPoTablice(z.vhod, TEKST.ALFAVITY.anbur.znaki); }
  if (z.sloty && z.id !== 'haffman') { r = Shifry.zashifrovat(z.vhod, z.sloty).itog; }
  if (z.lyuboj) { r = 'например ' + r + ' — проверка: вычеркнуть каждую третью букву'; }
  if (z.id === 'haffman') { r = JSON.stringify(Shifry.slovarHaffmana(z.vhod)).replace(/["{}]/g, '').replace(/:/g, ' = ') + ' → ' + Shifry.haffman(z.vhod, Shifry.slovarHaffmana(z.vhod)); }
  return r;
}

// otvetVarianta: ответ варианта финала (анбур — сначала знаки, потом таблица)
function otvetVarianta(v) {
  var r = Shifry.zashifrovat(T.final.soobshchenie, v.sloty).itog;
  if (v.anbur) { r = Shifry.tablica(Shifry.zamenaPoTablice(T.final.soobshchenie, TEKST.ALFAVITY.anbur.znaki), v.sloty[0].k); }
  return r;
}

// zapolnitOtvetyDz: ответы справочника — задания и финал
function zapolnitOtvetyDz() {
  T.dz.forEach(function (z) { el('otvety-dz').appendChild(stroka([z.zadanie, z.vhod, otvetDz(z)])); });
  T.final.varianty.forEach(function (v) { el('otvety-dz').appendChild(stroka(['Финал, вариант ' + v.nomer + ': ' + v.shagi, T.final.soobshchenie, otvetVarianta(v)])); });
  el('otvety-dz').classList.add('anbur');
}

// zapustit: заполнить конспект
function zapustit() {
  zapolnitUzly(); zapolnitBazu(); zapolnitKoncovki(); zapolnitOtvety(); zapolnitOtvetyDz();
  T.vyvod.forEach(function (v) { el('vyvod').appendChild(punkt(v)); });
  T.istochniki.forEach(function (v) { el('istochniki').appendChild(punkt(v)); });
}

zapustit();
