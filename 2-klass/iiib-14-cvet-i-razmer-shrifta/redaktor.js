/* Редактор-эмулятор Writer: строки письма, выделение, размер, цвет, Ж К Ч, своя отмена Ctrl + Z.
   Код «по-фортовски». Модель строки — список знаков {ch, d}, d = {r, c, b, u, i}
   (размер в пунктах, цвет, полужирный, подчёркнутый, курсив). DOM строки собирается из отрезков
   одинакового вида: <p class="stroka"><span class="z" data-r data-c …>текст</span>…</p>.
   Перенос строки, вставка и правка через границу строк закрыты: письмо всегда из тех же строк. */
'use strict';
window.Redaktor = (function () {

var MASSHTAB = 1.25;           // пункт → px на экране
var GLUBINA_OTMENY = 60;

/* ===== Вид знака ===== */

// vidPoUmolchaniyu: вид обычного знака письма
function vidPoUmolchaniyu() {
  var d = { r: TEKST.OBYCHNYJ.r, c: TEKST.OBYCHNYJ.c, b: false, u: false, i: false };
  return d;
}

// vidKuska: вид куска из данных письма {t, r, c}
function vidKuska(k) {
  var d = vidPoUmolchaniyu();
  if (k.r) { d.r = k.r; }
  if (k.c) { d.c = k.c; }
  return d;
}

// vidSpana: вид из атрибутов span.z
function vidSpana(s) {
  var d = { r: Number(s.dataset.r), c: s.dataset.c, b: s.dataset.b === '1', u: s.dataset.u === '1', i: s.dataset.i === '1' };
  return d;
}

// odinVid: два вида одинаковы
function odinVid(a, b) {
  var da = a.r === b.r && a.c === b.c && a.b === b.b && a.u === b.u && a.i === b.i;
  return da;
}

// span: span.z с текстом и видом d (атрибуты и стиль)
function span(tekst, d) {
  var s = document.createElement('span');
  s.className = 'z';
  s.dataset.r = d.r; s.dataset.c = d.c; s.dataset.b = d.b ? '1' : '0'; s.dataset.u = d.u ? '1' : '0'; s.dataset.i = d.i ? '1' : '0';
  s.style.fontSize = (d.r * MASSHTAB) + 'px'; s.style.color = d.c;
  s.style.fontWeight = d.b ? '700' : '400'; s.style.fontStyle = d.i ? 'italic' : 'normal';
  s.style.textDecoration = d.u ? 'underline' : 'none';
  s.textContent = tekst;
  return s;
}

/* ===== Строка как список знаков ===== */

// spanZnaka: ближайший span.z над текстовым узлом в строке (нет — null)
function spanZnaka(uzel, liniya) {
  var p = uzel.parentNode;
  while (p && p !== liniya && !(p.classList && p.classList.contains('z'))) { p = p.parentNode; }
  if (p === liniya) { p = null; }
  return p;
}

// tekstovye: текстовые узлы внутри элемента по порядку
function tekstovye(el) {
  var spisok = [], hod = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), u = hod.nextNode();
  while (u) { spisok.push(u); u = hod.nextNode(); }
  return spisok;
}

// simvoly: знаки строки с видом; узел без span.z берёт вид предыдущего знака
function simvoly(liniya) {
  var spisok = [], pred = vidPoUmolchaniyu();
  tekstovye(liniya).forEach(function (u) {
    var s = spanZnaka(u, liniya), d = s ? vidSpana(s) : pred;
    spisok = spisok.concat(znakiTeksta(u.data, d));
    pred = d;
  });
  return spisok;
}

// znakiTeksta: каждый знак текста — с видом d
function znakiTeksta(tekst, d) {
  var spisok = [];
  for (var k = 0; k < tekst.length; k++) { spisok.push({ ch: tekst[k], d: d }); }
  return spisok;
}

// otrezki: подряд идущие знаки одного вида — в отрезки {t, d}
function otrezki(znaki) {
  var spisok = [];
  znaki.forEach(function (z) { dobavitVOtrezok(spisok, z); });
  return spisok;
}

// dobavitVOtrezok: знак того же вида — в последний отрезок, другого — новый отрезок
function dobavitVOtrezok(spisok, z) {
  var posl = spisok[spisok.length - 1];
  if (posl && odinVid(posl.d, z.d)) { posl.t += z.ch; } else { spisok.push({ t: z.ch, d: z.d }); }
  return spisok;
}

// postroitLiniyu: строка заново из знаков
function postroitLiniyu(liniya, znaki) {
  liniya.textContent = '';
  otrezki(znaki).forEach(function (o) { liniya.appendChild(span(o.t, o.d)); });
  return liniya;
}

// chistaya: строка уже собрана как надо — только span.z с одним текстом
function chistaya(liniya) {
  var da = true;
  Array.prototype.forEach.call(liniya.childNodes, function (u) {
    if (!(u.nodeType === 1 && u.classList.contains('z') && u.childNodes.length === 1 && u.firstChild.nodeType === 3)) { da = false; }
  });
  return da;
}

// linii: все строки редактора
function linii(r) {
  var spisok = Array.prototype.slice.call(r.koren.querySelectorAll('p.stroka'));
  return spisok;
}

// tekstLinii: текст строки n
function tekstLinii(r, n) {
  var t = linii(r)[n].textContent;
  return t;
}

// znakiLinii: знаки строки n
function znakiLinii(r, n) {
  var z = simvoly(linii(r)[n]);
  return z;
}

/* ===== Место в тексте: {l, n} — строка и номер знака ===== */

// liniyaUzla: строка, в которой лежит узел (нет — null)
function liniyaUzla(r, uzel) {
  var p = uzel;
  while (p && p !== r.koren && !(p.classList && p.classList.contains('stroka'))) { p = p.parentNode; }
  if (p === r.koren) { p = null; }
  return p;
}

// mestoTochki: узел и смещение браузера → {l, n}
function mestoTochki(r, uzel, smeshchenie) {
  var liniya = liniyaUzla(r, uzel), m = null;
  if (liniya) {
    var d = document.createRange();
    d.setStart(liniya, 0); d.setEnd(uzel, smeshchenie);
    m = { l: linii(r).indexOf(liniya), n: d.toString().length };
  }
  return m;
}

// tochkaMesta: {l, n} → узел и смещение браузера
function tochkaMesta(r, m) {
  var liniya = linii(r)[m.l], ostalos = m.n, t = { uzel: liniya, sm: 0 }, najdeno = false;
  tekstovye(liniya).forEach(function (u) {
    if (!najdeno && ostalos <= u.data.length) { t = tochka(u, ostalos); najdeno = true; }
    if (!najdeno) { ostalos -= u.data.length; }
  });
  return t;
}

// tochka: узел и смещение
function tochka(uzel, sm) {
  var t = { uzel: uzel, sm: sm };
  return t;
}

// prochitatVydelenie: выделение браузера внутри редактора → {a, b} или null
function prochitatVydelenie(r) {
  var sel = window.getSelection(), v = null;
  if (sel.rangeCount && r.koren.contains(sel.anchorNode) && r.koren.contains(sel.focusNode)) { v = vydelenieDiapazona(r, sel.getRangeAt(0)); }
  return v;
}

// vydelenieDiapazona: диапазон браузера → {a, b} или null
function vydelenieDiapazona(r, rg) {
  var a = mestoTochki(r, rg.startContainer, rg.startOffset), b = mestoTochki(r, rg.endContainer, rg.endOffset), v = null;
  if (a && b) { v = { a: a, b: b }; }
  return v;
}

// postavitVydelenie: выделить {a, b} в браузере
function postavitVydelenie(r, v) {
  var ta = tochkaMesta(r, v.a), tb = tochkaMesta(r, v.b), rg = document.createRange(), sel = window.getSelection();
  rg.setStart(ta.uzel, ta.sm); rg.setEnd(tb.uzel, tb.sm);
  sel.removeAllRanges(); sel.addRange(rg);
  return v;
}

// pustoe: выделение пустое (просто курсор)
function pustoe(v) {
  var da = !v || (v.a.l === v.b.l && v.a.n === v.b.n);
  return da;
}

/* ===== Правка вида выделенного ===== */

// kuskiVydeleniya: по строкам — какие знаки выделены: [{l, s, e}]
function kuskiVydeleniya(r, v) {
  var spisok = [];
  for (var l = v.a.l; l <= v.b.l; l++) {
    var s = l === v.a.l ? v.a.n : 0, e = l === v.b.l ? v.b.n : tekstLinii(r, l).length;
    if (e > s) { spisok.push(kusok(l, s, e)); }
  }
  return spisok;
}

// kusok: выделенные знаки строки l — с s до e
function kusok(l, s, e) {
  var k = { l: l, s: s, e: e };
  return k;
}

// vydelennoe: выделенные знаки редактора (ничего не выделено — пустой список)
function vydelennoe(r) {
  var z = pustoe(r.v) ? [] : vydelennyeZnaki(r, r.v);
  return z;
}

// vydelennyeZnaki: все выделенные знаки
function vydelennyeZnaki(r, v) {
  var spisok = [];
  kuskiVydeleniya(r, v).forEach(function (k) { spisok = spisok.concat(znakiLinii(r, k.l).slice(k.s, k.e)); });
  return spisok;
}

// novyjZnak: тот же знак с изменённой копией вида
function novyjZnak(z, izmenit) {
  var d = Object.assign({}, z.d);
  izmenit(d);
  return { ch: z.ch, d: d };
}

// izmenitKusok: поменять вид знаков куска k и собрать его строку заново
function izmenitKusok(r, k, izmenit) {
  var znaki = znakiLinii(r, k.l);
  for (var i = k.s; i < k.e; i++) { znaki[i] = novyjZnak(znaki[i], izmenit); }
  postroitLiniyu(linii(r)[k.l], znaki);
  return znaki;
}

// izmenitVid: каждому выделенному знаку — izmenit(d) меняет копию его вида; выделение остаётся
function izmenitVid(r, izmenit) {
  var v = r.v, da = !pustoe(v);
  if (da) {
    zapomnit(r);
    kuskiVydeleniya(r, v).forEach(function (k) { izmenitKusok(r, k, izmenit); });
    r.koren.focus();
    postavitVydelenie(r, v);
    r.izmenenie('vid');
  }
  return da;
}

// neProbel: знак виден — не пробел
function neProbel(z) {
  var da = z.ch.trim() !== '';
  return da;
}

// vseS: у всех выделенных видимых знаков признак priznak включён
function vseS(r, priznak) {
  var znaki = vydelennyeZnaki(r, r.v).filter(neProbel), da = znaki.length > 0;
  znaki.forEach(function (z) { if (!z.d[priznak]) { da = false; } });
  return da;
}

// pereklyuchit: Ж, К, Ч — все уже с признаком → снять, иначе поставить (как в Writer)
function pereklyuchit(r, priznak) {
  var stavim = !vseS(r, priznak);
  var sdelano = izmenitVid(r, function (d) { d[priznak] = stavim; });
  return sdelano;
}

// shag: следующий размер в списке поля (kuda 1 — больше, −1 — меньше); край списка — остаётся краем
function shag(razmer, kuda) {
  var spisok = TEKST.RAZMERY, novyj = kuda > 0 ? spisok[spisok.length - 1] : spisok[0];
  spisok.forEach(function (x) {
    if (kuda > 0 && x > razmer && x < novyj) { novyj = x; }
    if (kuda < 0 && x < razmer && x > novyj) { novyj = x; }
  });
  if ((kuda > 0 && razmer >= novyj) || (kuda < 0 && razmer <= novyj)) { novyj = razmer; }
  return novyj;
}

// razmerVydelennogo: размер первого выделенного знака (курсор — знака перед ним) или ''
function razmerVydelennogo(r) {
  var v = r.v, razmer = '';
  if (v) {
    var znaki = znakiLinii(r, v.a.l), i = pustoe(v) ? v.a.n - 1 : v.a.n;
    if (znaki[Math.max(i, 0)]) { razmer = znaki[Math.max(i, 0)].d.r; }
  }
  return razmer;
}

/* ===== Отмена Ctrl + Z — своя: снимки письма ===== */

// zapomnit: снимок письма перед правкой
function zapomnit(r) {
  r.istoriya.push(r.koren.innerHTML);
  if (r.istoriya.length > GLUBINA_OTMENY) { r.istoriya.shift(); }
  return r.istoriya.length;
}

// izmenennayaLiniya: первая строка, которая отличается от снимка (нет — 0)
function izmenennayaLiniya(r, byloHtml) {
  var vremya = document.createElement('div'), n = 0;
  vremya.innerHTML = byloHtml;
  var bylo = vremya.querySelectorAll('p.stroka'), sejchas = linii(r);
  for (var i = bylo.length - 1; i >= 0; i--) { if (!sejchas[i] || bylo[i].innerHTML !== sejchas[i].innerHTML) { n = i; } }
  return n;
}

// otmenit: вернуть последний снимок; курсор — в конец изменённой строки
function otmenit(r) {
  var bylo = r.istoriya.pop(), da = bylo !== undefined;
  if (da) {
    var n = izmenennayaLiniya(r, bylo);
    r.koren.innerHTML = bylo;
    var konec = { l: n, n: tekstLinii(r, n).length };
    r.v = { a: konec, b: konec };
    postavitVydelenie(r, r.v);
    r.izmenenie('otmena');
  }
  return da;
}

/* ===== Клавиши и ввод ===== */

// naKraeLinii: курсор в начале строки (kraj 'nachalo') или в конце ('konec')
function naKraeLinii(r, kraj) {
  var v = prochitatVydelenie(r), da = false;
  if (v && pustoe(v)) { da = kraj === 'nachalo' ? v.a.n === 0 : v.a.n === tekstLinii(r, v.a.l).length; }
  return da;
}

// cherezLinii: выделение захватывает больше одной строки
function cherezLinii(r) {
  var v = prochitatVydelenie(r), da = !!(v && v.a.l !== v.b.l);
  return da;
}

// komandaKlavishi: что делает сочетание с Ctrl (по физической клавише — работает и в русской раскладке)
function komandaKlavishi(e) {
  var KOMANDY = { KeyB: 'b', KeyI: 'i', KeyU: 'u', BracketRight: 'bolshe', BracketLeft: 'menshe', KeyZ: 'otmena', KeyY: 'nichego' };
  var k = (e.ctrlKey || e.metaKey) && !e.altKey ? (KOMANDY[e.code] || '') : '';
  return k;
}

// vypolnit: выполнить команду клавиши
function vypolnit(r, k) {
  r.v = prochitatVydelenie(r) || r.v;
  if (k === 'b' || k === 'i' || k === 'u') { pereklyuchit(r, k); }
  if (k === 'bolshe') { izmenitVid(r, function (d) { d.r = shag(d.r, 1); }); }
  if (k === 'menshe') { izmenitVid(r, function (d) { d.r = shag(d.r, -1); }); }
  if (k === 'otmena') { otmenit(r); }
  r.klavisha(k);
  return k;
}

// zakrytaKlavisha: Enter, Backspace в начале строки, Delete в конце — закрыты
function zakrytaKlavisha(r, e) {
  var da = e.key === 'Enter' || (e.key === 'Backspace' && naKraeLinii(r, 'nachalo')) || (e.key === 'Delete' && naKraeLinii(r, 'konec'));
  return da;
}

// naKlavishu: нажата клавиша в редакторе
function naKlavishu(r, e) {
  var k = komandaKlavishi(e);
  if (k) { e.preventDefault(); vypolnit(r, k); }
  if (!k && zakrytaKlavisha(r, e)) { e.preventDefault(); }
  return k;
}

// zakrytyjVvod: ввод, который не пускаем (вставка, браузерное оформление и отмена, правка через строки)
function zakrytyjVvod(r, e) {
  var t = e.inputType || '';
  var da = t.indexOf('format') === 0 || t.indexOf('history') === 0 || t === 'insertFromPaste' || t === 'insertFromDrop' ||
    t === 'insertParagraph' || t === 'insertLineBreak' || cherezLinii(r);
  return da;
}

// pered: перед вводом — закрыть запретное или снять снимок
function pered(r, e) {
  var zakryt = zakrytyjVvod(r, e);
  if (zakryt) { e.preventDefault(); }
  if (zakryt && (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop')) { r.vstavka(); }
  if (!zakryt) { zapomnit(r); }
  return zakryt;
}

// posleVvoda: после ввода — собрать строки заново (курсор на месте) и сообщить уроку
function posleVvoda(r) {
  var v = prochitatVydelenie(r);
  linii(r).forEach(function (liniya) { if (!chistaya(liniya)) { postroitLiniyu(liniya, simvoly(liniya)); } });
  if (v) { postavitVydelenie(r, v); r.v = v; }
  r.izmenenie('vvod');
  return v;
}

/* ===== Сборка ===== */

// narisovat: строки письма из данных [{kuski}]
function narisovat(r, stroki) {
  r.koren.textContent = '';
  stroki.forEach(function (s, n) {
    var p = document.createElement('p');
    p.className = 'stroka'; p.dataset.n = n;
    s.kuski.forEach(function (k) { p.appendChild(span(k.t, vidKuska(k))); });
    r.koren.appendChild(p);
  });
  r.istoriya = []; r.v = null;
  return r;
}

// zapomnitVydelenie: при каждом движении выделения внутри редактора — запомнить его
function zapomnitVydelenie(r) {
  var v = prochitatVydelenie(r);
  if (v) { r.v = v; r.dvizhenie(); }
  return v;
}

// podklyuchit: редактор на элементе koren; nastrojki — {izmenenie, vstavka, klavisha, dvizhenie}
function podklyuchit(koren, nastrojki) {
  var nichego = function () {};
  var r = { koren: koren, v: null, istoriya: [], izmenenie: nastrojki.izmenenie || nichego,
    vstavka: nastrojki.vstavka || nichego, klavisha: nastrojki.klavisha || nichego, dvizhenie: nastrojki.dvizhenie || nichego };
  koren.addEventListener('keydown', function (e) { naKlavishu(r, e); });
  koren.addEventListener('beforeinput', function (e) { pered(r, e); });
  koren.addEventListener('input', function () { posleVvoda(r); });
  koren.addEventListener('paste', function (e) { e.preventDefault(); r.vstavka(); });
  koren.addEventListener('drop', function (e) { e.preventDefault(); });
  document.addEventListener('selectionchange', function () { zapomnitVydelenie(r); });
  return r;
}

// vernutVydelenie: вернуть запомненное выделение (после щелчка по полю размера или палитре)
function vernutVydelenie(r) {
  if (r.v) { r.koren.focus(); postavitVydelenie(r, r.v); }
  return r.v;
}

return {
  podklyuchit: podklyuchit, narisovat: narisovat, linii: linii, tekstLinii: tekstLinii, znakiLinii: znakiLinii,
  izmenitVid: izmenitVid, vydelennoe: vydelennoe, pereklyuchit: pereklyuchit, razmerVydelennogo: razmerVydelennogo, vernutVydelenie: vernutVydelenie,
  vypolnit: vypolnit, pustoe: pustoe, zapomnit: zapomnit, postroitLiniyu: postroitLiniyu, MASSHTAB: MASSHTAB
};
})();
