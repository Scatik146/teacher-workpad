/* Страница учителя: ход урока, письмо, советы, приёмка — из tekst.js. Код «по-фортовски». */
'use strict';

// spisok: пункты списка в элемент id
function spisok(id, punkty) {
  var u = Slova.el(id);
  punkty.forEach(function (t) { u.append(Slova.sozdat('li', '', t)); });
  return u;
}

// stroka: строка таблицы из ячеек
function stroka(yachejki, klass) {
  var tr = Slova.sozdat('tr', klass || '', '');
  yachejki.forEach(function (t) { tr.append(Slova.sozdat('td', '', t)); });
  return tr;
}

// estKusok: в строке есть кусок в сугробе (priznak 'r') или во льду ('c')
function estKusok(s, priznak) {
  var da = false;
  s.kuski.forEach(function (k) { if ((priznak === 'r' && k.r && k.r < TEKST.RAZMER_NORMA) || (priznak === 'c' && k.c === TEKST.LED)) { da = true; } });
  return da;
}

// chtoIsporcheno: что испорчено в строке письма — текст, сугроб, лёд
function chtoIsporcheno(s) {
  var bylo = '', chto = [];
  s.kuski.forEach(function (k) { bylo += k.t; });
  if (estKusok(s, 'r')) { chto.push('сугроб (размер 6–8)'); }
  if (estKusok(s, 'c')) { chto.push('лёд (белёсый цвет)'); }
  if (s.nabor) { chto.push('допечатать ' + s.nabor + ' сл.'); }
  if (!s.nabor && !s.podpis && bylo.trim() !== s.verno) { chto.push('ошибка: «' + bylo.trim() + '»'); }
  if (s.zagolovok) { chto.push('размер ' + TEKST.RAZMER_ZAGOLOVKA + ', цветное'); }
  if (s.podpis) { chto.push('+ имя; имя полужирное (Ctrl + B)'); }
  if (s.podzagolovok) { chto.push('сосулька: размер ' + TEKST.SOSULKA + ' → ' + TEKST.RAZMER_PODZAGOLOVKA + '; полужирная (Ctrl + B)'); }
  if (s.pripiska) { chto.push('подарок «' + s.podarok + '» — цветной, подарки — не меньше ' + TEKST.CVETOV_PODARKOV + ' цветов'); }
  if (s.podarok) { chto.push('«' + s.podarok + '» — подчеркнуть (Ctrl + U)'); }
  if (s.blok) { chto.push('блок ' + s.blok); }
  return chto.join('; ');
}

// pokazatStranicu: всё на страницу; итог минут — счётом
function pokazatStranicu() {
  var U = TEKST.UCHITEL, itogo = 0;
  Slova.el('u-tema').textContent = TEKST.TEMA; Slova.el('u-kurs').textContent = TEKST.KURS;
  U.hod.forEach(function (e, i) { Slova.el('u-hod').append(stroka([i + 1, e.min, e.kto, e.chto], e.kto === 'приложение' ? 'u-prilozhenie' : '')); itogo += e.min; });
  Slova.el('u-itogo').textContent = 'Итого: ' + itogo + ' мин.';
  Slova.el('u-zapas').textContent = U.zapas;
  TEKST.PISMO.stroki.forEach(function (s, n) { Slova.el('u-pismo').append(stroka([n + 1, s.verno, chtoIsporcheno(s)])); });
  TEKST.PISMO2.stroki.forEach(function (s, n) { Slova.el('u-pismo2').append(stroka([n + 1, s.verno, chtoIsporcheno(s)])); });
  Slova.el('u-pismo2-kogda').textContent = U.pismo2;
  spisok('u-sovety', U.sovety); spisok('u-priemka', U.priemka);
  return itogo;
}

pokazatStranicu();
