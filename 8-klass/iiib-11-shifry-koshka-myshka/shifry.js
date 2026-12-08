/* shifry.js — инструменты шифрования, охота Кошки и коды терминалов.
   Урок ИИИБ 8 кл. №11 «Кошка и мышка». Чистые слова без страницы: их берут приложение ученика (index.html),
   доска учителя (doska.html) и проба (proba.cjs в node).
   Слот (образец): { id:'cezar', k:{ sdvig:3 } }
     cezar    k:{ sdvig:3 }                      — сдвиг на число
     vizhener k:{ slovo:'КОТ' }                  — сдвиг по слову-ключу
     zamena   k:{ alfavit:'grek', slovo:'ШАХТА' } — замена буквы знаком другого алфавита
     tablica  k:{ shirina:4, zapolnit:'kolco', chitat:'stolbcy', stolbcy:'' } — таблица, два ключа (+ третий)
     shum     k:{ shag:2 }                       — после каждых shag букв — лишняя
     haffman  k:{}                               — сжатие кодом Хаффмана, словарь строится по сообщению
     yazyk    k:{}                               — перевод на язык книги бункера (выдуманный)
   Охота (образец входа vremyaVzloma):
     { sloty:[…], dostavka:'zaranee'|'paket'|'terminal'|'zamok', ohota:false,
       ispolzovano:{ cezar:2 }, zapomnila:['cezar'], dlina:27 } */
var ABC = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
var N = ABC.length;
var ALFAVITY = {
  grek: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζθλμξπσφψ'
};
var PAD = '·', PROBEL = '_';
var BUKVY_SHUMA = 'ЖЩЪЭЮФЦШЙЫ';
var SLOGI_S = 'БВГДЗКЛМНПРСТХ', SLOGI_G = 'АОУЫЭИ';
var ZNAKI_PAROLYA = 'abcdefghkmnpqrstuvwxyz23456789';
var LOGINY = ['lis', 'kot', 'sova', 'yozh', 'volk', 'los', 'bobr', 'krot', 'rys', 'gus', 'yak', 'lev'];

/* ---------- нижний слой: буквы ---------- */

// nomerBukvy: место буквы в алфавите (не буква — -1)
function nomerBukvy(b) { return ABC.indexOf(b); }

// poKrugu: остаток по кругу (отрицательный тоже в 0..n-1)
function poKrugu(a, n) { return ((a % n) + n) % n; }

// sdvinut: буква, сдвинутая по кругу алфавита на k (не буква — как есть)
function sdvinut(b, k) {
  var i = nomerBukvy(b), r = b;
  if (i >= 0) { r = ABC[poKrugu(i + k, N)]; }
  return r;
}

// normalizovat: заглавные буквы, лишние знаки убраны, пробелы одиночные
function normalizovat(t) {
  var s = String(t).toUpperCase().replace(/[^А-ЯЁ0-9 ]/g, ' ');
  return s.replace(/ +/g, ' ').trim();
}

// bukvy: строка → массив знаков (греческие и прочие — по одному)
function bukvy(t) { return Array.from(String(t)); }

/* ---------- инструмент 1: сдвиг ---------- */

// cezar: каждая буква сдвинута на k (k < 0 — назад)
function cezar(t, k) {
  var r = '';
  bukvy(t).forEach(function (b) { r = r + sdvinut(b, k); });
  return r;
}

// sdvigiSlova: сдвиги по буквам слова-ключа (А — 0, Б — 1, …)
function sdvigiSlova(slovo) {
  var r = [];
  bukvy(normalizovat(slovo)).forEach(function (b) { if (nomerBukvy(b) >= 0) { r.push(nomerBukvy(b)); } });
  if (r.length === 0) { r = [0]; }
  return r;
}

// vizhener: очередная буква текста сдвинута на очередную букву ключа (znak — 1 или -1)
function vizhener(t, slovo, znak) {
  var sd = sdvigiSlova(slovo), j = 0, r = '';
  bukvy(t).forEach(function (b) {
    var c = b;
    if (nomerBukvy(b) >= 0) { c = sdvinut(b, znak * sd[j % sd.length]); j = j + 1; }
    r = r + c;
  });
  return r;
}

/* ---------- инструмент 2: замена знаками другого алфавита ---------- */

// smeshannyjAlfavit: буквы слова-ключа без повторов, затем остальные буквы по порядку
function smeshannyjAlfavit(slovo) {
  var r = [];
  bukvy(normalizovat(slovo) + ABC).forEach(function (b) {
    if (nomerBukvy(b) >= 0 && r.indexOf(b) < 0) { r.push(b); }
  });
  return r;
}

// znakZameny: каким знаком пишется буква с местом m в смешанном алфавите
function znakZameny(alfavit, m) {
  var r = '';
  if (alfavit === 'chisla') { r = (m < 9 ? '0' : '') + String(m + 1) + '-'; }
  else { r = bukvy(ALFAVITY.grek)[m]; }
  return r;
}

// tablicaZameny: буква → знак (объект)
function tablicaZameny(k) {
  var sm = smeshannyjAlfavit(k.slovo || ''), r = {};
  bukvy(ABC).forEach(function (b) { r[b] = znakZameny(k.alfavit, sm.indexOf(b)); });
  return r;
}

// zamena: каждая буква заменена знаком
function zamena(t, k) {
  var tz = tablicaZameny(k), r = '';
  bukvy(t).forEach(function (b) { r = r + (tz[b] || b); });
  return r;
}

// razobratChisla: «05-12-» → ['05-','12-'], прочие знаки по одному
function razobratChisla(t) {
  var r = [], i = 0, s = String(t);
  while (i < s.length) {
    if (/[0-9]/.test(s[i]) && /[0-9]/.test(s[i + 1] || '') && s[i + 2] === '-') { r.push(s.slice(i, i + 3)); i = i + 3; }
    else { r.push(s[i]); i = i + 1; }
  }
  return r;
}

// zamenaNazad: знаки → буквы
function zamenaNazad(t, k) {
  var tz = tablicaZameny(k), obr = {}, r = '';
  var znaki = k.alfavit === 'chisla' ? razobratChisla(t) : bukvy(t);
  Object.keys(tz).forEach(function (b) { obr[tz[b]] = b; });
  znaki.forEach(function (z) { r = r + (obr[z] || z); });
  return r;
}

/* ---------- инструмент 3: таблица с двумя ключами ---------- */

// marshrutStroki: клетки по строкам слева направо
function marshrutStroki(h, w) {
  var r = [], i, j;
  for (i = 0; i < h; i++) { for (j = 0; j < w; j++) { r.push([i, j]); } }
  return r;
}

// marshrutStolbcy: клетки по столбцам сверху вниз
function marshrutStolbcy(h, w) {
  var r = [], i, j;
  for (j = 0; j < w; j++) { for (i = 0; i < h; i++) { r.push([i, j]); } }
  return r;
}

// marshrutZmejka: по строкам, каждая вторая строка — справа налево
function marshrutZmejka(h, w) {
  var r = [];
  marshrutStroki(h, w).forEach(function (p) {
    var j = p[1];
    if (p[0] % 2 === 1) { j = w - 1 - p[1]; }
    r.push([p[0], j]);
  });
  return r;
}

// shagKolca: следующая клетка кольца или null, если клетка занята или вне таблицы
function shagKolca(p, d, h, w, byl) {
  var q = [p[0] + d[0], p[1] + d[1]], r = q;
  if (q[0] < 0 || q[0] >= h || q[1] < 0 || q[1] >= w || byl[q[0] + ',' + q[1]]) { r = null; }
  return r;
}

// marshrutKolco: по кольцу по часовой стрелке от левого верхнего угла к середине
function marshrutKolco(h, w) {
  var D = [[0, 1], [1, 0], [0, -1], [-1, 0]], d = 0, p = [0, 0], r = [], byl = {};
  while (r.length < h * w) {
    r.push(p); byl[p[0] + ',' + p[1]] = true;
    var q = shagKolca(p, D[d], h, w, byl);
    if (q === null) { d = (d + 1) % 4; q = shagKolca(p, D[d], h, w, byl); }
    if (q !== null) { p = q; }
  }
  return r;
}

// marshrut: клетки таблицы h×w по имени ключа
function marshrut(imya, h, w) {
  var M = { stroki: marshrutStroki, stolbcy: marshrutStolbcy, zmejka: marshrutZmejka, kolco: marshrutKolco };
  return (M[imya] || marshrutStroki)(h, w);
}

// ranee: какой столбец раньше — буква ключа раньше по алфавиту, при равенстве — левее
function ranee(a, b) {
  var r = a.n - b.n;
  if (r === 0) { r = a.j - b.j; }
  return r;
}

// poryadokStolbcov: порядок столбцов по слову-ключу (буквы по алфавиту; нет слова — как есть)
function poryadokStolbcov(slovo, w) {
  var b = bukvy(normalizovat(slovo || '').replace(/ /g, '')).slice(0, w), pary = [], r = [], j;
  for (j = 0; j < w; j++) { pary.push({ n: b.length === w ? nomerBukvy(b[j]) : j, j: j }); }
  pary.sort(ranee);
  pary.forEach(function (p) { r.push(p.j); });
  return r;
}

// razmerTablicy: строки и столбцы под длину текста
function razmerTablicy(dlina, shirina) {
  var w = Math.max(2, shirina || 4);
  return { h: Math.max(1, Math.ceil(dlina / w)), w: w };
}

// pustayaTablica: h строк по w пустых клеток
function pustayaTablica(h, w) {
  var r = [], i;
  for (i = 0; i < h; i++) { r.push(new Array(w).fill(PAD)); }
  return r;
}

// zapolnitTablicu: знаки по маршруту в таблицу (на сколько хватит)
function zapolnitTablicu(znaki, put, h, w) {
  var t = pustayaTablica(h, w);
  put.forEach(function (p, i) { if (i < znaki.length) { t[p[0]][p[1]] = znaki[i]; } });
  return t;
}

// prochitatTablicu: знаки таблицы по маршруту
function prochitatTablicu(t, put) {
  var r = [];
  put.forEach(function (p) { r.push(t[p[0]][p[1]]); });
  return r;
}

// perestavitStroku: новый j-й знак — старый por[j] (nazad — обратно)
function perestavitStroku(stroka, por, nazad) {
  var nov = stroka.slice();
  por.forEach(function (st, j) {
    if (nazad) { nov[st] = stroka[j]; } else { nov[j] = stroka[st]; }
  });
  return nov;
}

// perestavitStolbcy: переставить столбцы во всех строках
function perestavitStolbcy(t, por, nazad) {
  var r = [];
  t.forEach(function (stroka) { r.push(perestavitStroku(stroka, por, nazad)); });
  return r;
}

// tablicaShifra: таблица шифра по шагам { razmer, zapolnena, perestavlena, vyhod }
function tablicaShifra(t, k) {
  var znaki = bukvy(t.replace(/ /g, PROBEL)), rz = razmerTablicy(znaki.length, k.shirina);
  var zap = zapolnitTablicu(znaki, marshrut(k.zapolnit, rz.h, rz.w), rz.h, rz.w);
  var per = perestavitStolbcy(zap, poryadokStolbcov(k.stolbcy, rz.w), false);
  var vyh = prochitatTablicu(per, marshrut(k.chitat, rz.h, rz.w)).join('');
  return { razmer: rz, zapolnena: zap, perestavlena: per, vyhod: vyh };
}

// tablica: шифр таблицей — заполнить по ключу 1, переставить столбцы по ключу 3, прочитать по ключу 2
function tablica(t, k) { return tablicaShifra(t, k).vyhod; }

// tablicaNazad: записать по ключу 2, вернуть столбцы, прочитать по ключу 1, убрать пустые клетки
function tablicaNazad(t, k) {
  var znaki = bukvy(t), rz = razmerTablicy(znaki.length, k.shirina);
  var zap = zapolnitTablicu(znaki, marshrut(k.chitat, rz.h, rz.w), rz.h, rz.w);
  var vern = perestavitStolbcy(zap, poryadokStolbcov(k.stolbcy, rz.w), true);
  var r = prochitatTablicu(vern, marshrut(k.zapolnit, rz.h, rz.w)).join('');
  return r.split(PAD).join('').split(PROBEL).join(' ');
}

/* ---------- инструмент 4: шум ---------- */

// bukvaShuma: лишняя буква для места i (всегда одна и та же)
function bukvaShuma(i) { return BUKVY_SHUMA[(i * 7 + 3) % BUKVY_SHUMA.length]; }

// shum: после каждых shag знаков — лишняя буква
function shum(t, k) {
  var shag = Math.max(1, k.shag || 2), r = [];
  bukvy(t).forEach(function (b, i) {
    r.push(b);
    if ((i + 1) % shag === 0) { r.push(bukvaShuma(i)); }
  });
  return r.join('');
}

// shumNazad: убрать каждый (shag+1)-й знак
function shumNazad(t, k) {
  var shag = Math.max(1, k.shag || 2), r = '';
  bukvy(t).forEach(function (b, i) { if ((i + 1) % (shag + 1) !== 0) { r = r + b; } });
  return r;
}

/* ---------- инструмент 5: код Хаффмана (сжатие, не шифр) ---------- */

// chastoty: сколько раз встречается каждый знак
function chastoty(t) {
  var r = {};
  bukvy(t).forEach(function (b) { r[b] = (r[b] || 0) + 1; });
  return r;
}

// uzelRaneshe: какой узел брать первым — реже встречается, при равенстве — раньше создан
function uzelRaneshe(a, b) {
  var r = a.ch - b.ch;
  if (r === 0) { r = a.por - b.por; }
  return r;
}

// listyHaffmana: по узлу на каждый знак (знаки по алфавиту)
function listyHaffmana(t) {
  var ch = chastoty(t), uzly = [];
  Object.keys(ch).sort().forEach(function (b, i) { uzly.push({ ch: ch[b], por: i + 1, znaki: [b] }); });
  return uzly;
}

// slitUzly: два самых редких узла → один; кодам первого спереди 0, второго 1
function slitUzly(uzly, slovar, por) {
  uzly.sort(uzelRaneshe);
  var a = uzly.shift(), b = uzly.shift();
  a.znaki.forEach(function (z) { slovar[z] = '0' + slovar[z]; });
  b.znaki.forEach(function (z) { slovar[z] = '1' + slovar[z]; });
  uzly.push({ ch: a.ch + b.ch, por: por, znaki: a.znaki.concat(b.znaki) });
}

// slovarHaffmana: знак → код из 0 и 1 (редкий знак — длинный код)
function slovarHaffmana(t) {
  var uzly = listyHaffmana(t), slovar = {}, por = uzly.length;
  uzly.forEach(function (u) { slovar[u.znaki[0]] = ''; });
  if (uzly.length === 1) { slovar[uzly[0].znaki[0]] = '0'; }
  while (uzly.length > 1) { por = por + 1; slitUzly(uzly, slovar, por); }
  return slovar;
}

// haffman: каждый знак — его код
function haffman(t, slovar) {
  var r = '';
  bukvy(t).forEach(function (b) { r = r + slovar[b]; });
  return r;
}

// haffmanNazad: читать 0 и 1, пока набранное не совпадёт с кодом из словаря
function haffmanNazad(bity, slovar) {
  var obr = {}, r = '', nabor = '';
  Object.keys(slovar).forEach(function (z) { obr[slovar[z]] = z; });
  bukvy(bity).forEach(function (b) {
    nabor = nabor + b;
    if (obr[nabor] !== undefined) { r = r + obr[nabor]; nabor = ''; }
  });
  return r;
}

/* ---------- инструмент 6: язык книги бункера (выдуманный) ---------- */

// heshStroki: число из строки (FNV-1a, 32 бита)
function heshStroki(s) {
  var h = 2166136261, i;
  for (i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; }
  return h;
}

// slovoBunkera: слово выдуманного языка — по слогу на каждые две-три буквы
function slovoBunkera(slovo) {
  var h = heshStroki('бункер:' + slovo), n = Math.max(1, Math.round(slovo.length / 2.5)), r = '', i;
  if (/^[0-9]+$/.test(slovo)) { n = 0; r = slovo; }
  for (i = 0; i < n; i++) {
    r = r + SLOGI_S[h % SLOGI_S.length] + SLOGI_G[(h >>> 4) % SLOGI_G.length];
    h = heshStroki(r + i);
  }
  return r;
}

// yazyk: каждое слово переведено по книге бункера
function yazyk(t) { return t.split(' ').map(slovoBunkera).join(' '); }

// knigaBunkera: словарь «слово бункера → русское» для списка русских слов
function knigaBunkera(slova) {
  var r = {};
  slova.forEach(function (s) { r[slovoBunkera(s)] = s; });
  return r;
}

// yazykNazad: перевод обратно по книге
function yazykNazad(t, kniga) {
  var r = [];
  t.split(' ').forEach(function (s) { r.push(kniga[s] || s); });
  return r.join(' ');
}

// zamenaPoTablice: каждая буква — знаком из готовой таблицы { 'а': '𐍐', … } (анбур); нет в таблице — как есть
function zamenaPoTablice(t, tablica) {
  var r = '';
  bukvy(String(t).toLowerCase()).forEach(function (b) { r = r + (tablica[b] || b); });
  return r;
}

/* ---------- средний слой: набор слотов ---------- */

// primenit: один инструмент к тексту (slovar — для Хаффмана)
function primenit(slot, t, slovar) {
  var k = slot.k || {}, r = t;
  if (slot.id === 'cezar') { r = cezar(t, k.sdvig || 0); }
  if (slot.id === 'vizhener') { r = vizhener(t, k.slovo || '', 1); }
  if (slot.id === 'zamena') { r = zamena(t, k); }
  if (slot.id === 'tablica') { r = tablica(t, k); }
  if (slot.id === 'shum') { r = shum(t, k); }
  if (slot.id === 'haffman') { r = haffman(t, slovar); }
  if (slot.id === 'yazyk') { r = yazyk(t); }
  return r;
}

// bukvennyj: инструмент работает с буквами (после Хаффмана букв нет)
function bukvennyj(id) { return ['cezar', 'vizhener', 'zamena', 'yazyk'].indexOf(id) >= 0; }

// zashifrovat: применить слоты по порядку → { sloi:[{id, vyhod, propushchen}], itog, slovar }
function zashifrovat(t, sloty) {
  var tek = normalizovat(t), sloi = [], bity = false, slovar = null;
  sloty.forEach(function (slot) {
    var propushchen = bity && bukvennyj(slot.id);
    if (slot.id === 'haffman' && !bity) { slovar = slovarHaffmana(tek); }
    if (!propushchen) { tek = primenit(slot, tek, slovar); }
    if (slot.id === 'haffman') { bity = true; }
    sloi.push({ id: slot.id, vyhod: tek, propushchen: propushchen });
  });
  return { sloi: sloi, itog: tek, slovar: slovar };
}

// otkatit: снять один инструмент (знают ключи)
function otkatit(slot, t, slovar, kniga) {
  var k = slot.k || {}, r = t;
  if (slot.id === 'cezar') { r = cezar(t, -(k.sdvig || 0)); }
  if (slot.id === 'vizhener') { r = vizhener(t, k.slovo || '', -1); }
  if (slot.id === 'zamena') { r = zamenaNazad(t, k); }
  if (slot.id === 'tablica') { r = tablicaNazad(t, k); }
  if (slot.id === 'shum') { r = shumNazad(t, k); }
  if (slot.id === 'haffman') { r = haffmanNazad(t, slovar); }
  if (slot.id === 'yazyk') { r = yazykNazad(t, kniga); }
  return r;
}

// rasshifrovat: снять слоты с конца (так читает адресат, у которого есть все ключи)
function rasshifrovat(t, sloty, slovar, kniga) {
  var tek = t, i;
  for (i = sloty.length - 1; i >= 0; i--) { tek = otkatit(sloty[i], tek, slovar, kniga); }
  return tek;
}

// otvetZadaniya: верный ответ задания мастерской (считает shifry.js)
function otvetZadaniya(z) {
  var r = z.vhod;
  if (z.tip === 'shifr') { r = zashifrovat(z.vhod, z.sloty).itog; }
  if (z.slovar) { r = haffman(z.vhod, slovarHaffmana(z.slovar)); }
  return r;
}

/* ---------- охота Кошки: сколько секунд она снимает каждый слой ---------- */

var BAZA = { cezar: 5, vizhener: 13, zamena: 15, tablica: 12, shum: 4, haffman: 24, yazyk: 26 };
var CHASTOTNYE = ['vizhener', 'zamena', 'yazyk'];

// mnozhitelDostavki: как ключи доступны Кошке (в пакете — читает их вместе с сообщением)
function mnozhitelDostavki(dostavka, ohota) {
  var r = 1;
  if (dostavka === 'paket') { r = 0.12; }
  if (dostavka === 'terminal' && ohota) { r = 0.35; }
  return r;
}

// mnozhitelDliny: длинный текст — больше материала, ломать быстрее (частотные — сильнее всех)
function mnozhitelDliny(id, dlina) {
  var d = 26 / Math.max(1, dlina), r = Math.min(1.3, Math.max(0.5, Math.sqrt(d)));
  if (CHASTOTNYE.indexOf(id) >= 0) { r = Math.min(1.8, Math.max(0.4, d)); }
  return r;
}

// mnozhitelOpyta: Кошка учится — каждый прошлый пакет с этим инструментом ускоряет её
function mnozhitelOpyta(id, ispolzovano, zapomnila) {
  var r = Math.max(0.35, Math.pow(0.7, (ispolzovano && ispolzovano[id]) || 0));
  if (zapomnila && zapomnila.indexOf(id) >= 0) { r = 0.15; }
  return r;
}

// sekundySloya: секунды на один слой
function sekundySloya(slot, vhod, uzheBylo) {
  var baza = BAZA[slot.id] || 5;
  if (slot.id === 'tablica' && slot.k && poryadokStolbcov(slot.k.stolbcy, slot.k.shirina || 4).join() !== poryadokStolbcov('', slot.k.shirina || 4).join()) { baza = baza + 5; }
  if (slot.id === 'tablica' && slot.k && slot.k.zapolnit === slot.k.chitat) { baza = 1; }
  if (slot.id === 'haffman' && vhod.dostavka === 'paket') { baza = 2; }
  var s = baza * mnozhitelDliny(slot.id, vhod.dlina) * mnozhitelOpyta(slot.id, vhod.ispolzovano, vhod.zapomnila);
  if (uzheBylo) { s = s * 0.4; }
  return Math.round(s * mnozhitelDostavki(vhod.dostavka, vhod.ohota) * 10) / 10;
}

// vremyaVzloma: слои снимаются с последнего → { sloi:[{id, sekund}], vsego }
function vremyaVzloma(vhod) {
  var sloi = [], vsego = 0, bylo = {}, i;
  for (i = vhod.sloty.length - 1; i >= 0; i--) {
    var slot = vhod.sloty[i], s = sekundySloya(slot, vhod, bylo[slot.id]);
    bylo[slot.id] = true; vsego = vsego + s; sloi.push({ id: slot.id, sekund: s });
  }
  return { sloi: sloi, vsego: Math.round(vsego * 10) / 10 };
}

/* ---------- коды терминалов (общие для доски и ноутбуков; постоянные — учитель 08.12) ---------- */

var RUS = 'йцукенгшщзхъфывапролджэячсмитьбю"';
var LAT = 'qwertyuiop[]asdfghjkl;\'zxcvbnm,.@';

// loginTerminala: постоянный логин терминала n (учитель 08.12: узлы не меняют логин и пароль)
function loginTerminala(n) {
  var h = heshStroki('login:' + n);
  return LOGINY[h % LOGINY.length] + String(1 + (h >>> 8) % 9);
}

// parolTerminala: постоянный пароль из 4 знаков терминала n
function parolTerminala(n) {
  var h = heshStroki('parol:' + n), r = '', i;
  for (i = 0; i < 4; i++) { r = r + ZNAKI_PAROLYA[h % ZNAKI_PAROLYA.length]; h = heshStroki(r + h); }
  return r;
}

// ipTerminala: адрес терминала n
function ipTerminala(n) { return '10.13.0.' + n; }

// latinicej: набранное в русской раскладке → те же клавиши латиницей, строчными («дшы4» → «lis4»)
function latinicej(s) {
  var r = '';
  Array.from(String(s).toLowerCase()).forEach(function (b) {
    var i = RUS.indexOf(b);
    r = r + (i >= 0 ? LAT[i] : b);
  });
  return r;
}

// proveritVhod: подходят ли логин и пароль терминала n (раскладка и заглавные не важны)
function proveritVhod(n, login, parol) {
  return latinicej(login).trim() === loginTerminala(n) && latinicej(parol).trim() === parolTerminala(n);
}

var Shifry = {
  ABC: ABC, PAD: PAD, PROBEL: PROBEL, BAZA: BAZA,
  normalizovat: normalizovat, cezar: cezar, vizhener: vizhener, zamena: zamena, zamenaNazad: zamenaNazad,
  tablicaZameny: tablicaZameny, zamenaPoTablice: zamenaPoTablice, tablica: tablica, tablicaShifra: tablicaShifra, tablicaNazad: tablicaNazad,
  marshrut: marshrut, poryadokStolbcov: poryadokStolbcov, shum: shum, shumNazad: shumNazad,
  slovarHaffmana: slovarHaffmana, haffman: haffman, haffmanNazad: haffmanNazad,
  slovoBunkera: slovoBunkera, yazyk: yazyk, knigaBunkera: knigaBunkera, yazykNazad: yazykNazad,
  zashifrovat: zashifrovat, rasshifrovat: rasshifrovat, otvetZadaniya: otvetZadaniya, vremyaVzloma: vremyaVzloma, bukvennyj: bukvennyj,
  heshStroki: heshStroki, loginTerminala: loginTerminala, parolTerminala: parolTerminala,
  ipTerminala: ipTerminala, latinicej: latinicej, proveritVhod: proveritVhod
};


if (typeof module !== 'undefined') { module.exports = Shifry; }
