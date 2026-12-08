/* prilozhenie.js — приложение ученика, урок ИИИБ 8 кл. №11 «Кошка и мышка».
   Тексты — tekst.js (T); шифры, охота Кошки и коды терминалов — shifry.js (Shifry); общие слова — lib/slova/slova.js.
   Экраны: vhod, u1…u5 (один экран «uzel», меняются данные), final — 7 экранов.
   Состояние S (образец):
   { ekran:'u3', uzel:3, nauchen:{ cezar:true }, sloty:[{ id:'cezar', k:{ sdvig:3 } }],
     sv:{ n:7, login:'lis4', cherez:'ssh' },             // связь: терминал на доске (n = 0 — нет связи)
     klyuch:{ sposob:'terminal', n:5 },                  // как ключи передаются адресату
     ispolzovano:{ cezar:2 }, zapomnila:['cezar'], zasvecheny:{ '7':true }, ohotaDo:0,
     sled:0, podryad:0, projden:{ '1':true }, dosye:[{ fakt:'…', kak:'perehvat' }],
     chasti:{ troe:true, … }, zapiski:[false,false,false], bonus:0, oshibok:0 } */
var S;
var el = Slova.el, sozdat = Slova.sozdat;
var KLYUCH = 'urok-8-iiib-11-koshka';
var EKRANY = [
  { id: 'vhod', nazvanie: 'Вход в бункер' }, { id: 'u1', nazvanie: 'Узел 1 — сдвиг' }, { id: 'u2', nazvanie: 'Узел 2 — ключ в пакете' },
  { id: 'u3', nazvanie: 'Узел 3 — второй терминал' }, { id: 'u4', nazvanie: 'Узел 4 — открытый ключ' },
  { id: 'u5', nazvanie: 'Узел 5 — настоящее сообщение' }, { id: 'final', nazvanie: 'Финал' }
];
var NACHALNYE_KLYUCHI = {
  cezar: { sdvig: 3 }, vizhener: { slovo: 'КОТ' }, zamena: { alfavit: 'grek', slovo: 'ШАХТА' },
  tablica: { shirina: 4, zapolnit: 'kolco', chitat: 'stolbcy', stolbcy: '' }, shum: { shag: 2 }, haffman: {}, yazyk: {}
};
var rezhim = 'komanda', ozhid = null, gonka = null;
var napechatano = { cel: 0, masterskaya: '' };   // что уже набрано на этом экране: не набирать заново при перерисовке

/* ---------- нижний слой: состояние ---------- */

// novoeSostoyanie: состояние новой смены
function novoeSostoyanie() {
  var chasti = {};
  T.realnoe.forEach(function (c) { chasti[c.id] = true; });
  return { ekran: 'vhod', uzel: 1, nauchen: {}, sloty: [], sv: { n: 0, login: '', cherez: '' }, klyuch: { sposob: '', n: 0 },
    ispolzovano: {}, zapomnila: [], zasvecheny: {}, ohotaDo: 0, sled: 0, podryad: 0, projden: {}, dosye: [],
    chasti: chasti, zapiski: [false, false, false], bonus: 0, oshibok: 0 };
}

// sohranit: записать состояние
function sohranit() { Slova.sohranit(KLYUCH, S); }

// uzelDannye: данные текущего узла
function uzelDannye() { return T.uzly[S.uzel - 1]; }

// kopiya: независимая копия данных
function kopiya(o) { return JSON.parse(JSON.stringify(o)); }

// chistyjOtvet: ответ без пробелов, подчёркиваний и точек, заглавными
function chistyjOtvet(s) { return String(s).toUpperCase().replace(/[\s_·.]/g, ''); }

// podstavit: строка с {i} и {n}
function podstavit(shablon, chto) {
  var r = shablon;
  Object.keys(chto).forEach(function (k) { r = r.split('{' + k + '}').join(chto[k]); });
  return r;
}

/* ---------- нижний слой: терминал ---------- */

// vyvesti: строка в терминал — набирается знак за знаком (klass: 'vvod', 'kot-replika', 'zhelt', 'sin', 'err'; srazu — без набора)
function vyvesti(tekst, klass, srazu) {
  var t = el('terminal'), d = sozdat('div', klass || '', tekst);
  if (t) { t.appendChild(d); t.scrollTop = t.scrollHeight; }
  if (t && !srazu) { Pechat.napechatat(d); }
}

// koshkaGovorit: реплика Кошки в терминал
function koshkaGovorit(tekst) { vyvesti(T.kot.imya + ' > ' + tekst, 'kot-replika'); }

// sprosit: перевести строку ввода в режим вопроса (логин, пароль)
function sprosit(novyjRezhim, priglashenie, skryt) {
  rezhim = novyjRezhim;
  el('priglashenie').textContent = priglashenie;
  el('komanda').type = skryt ? 'password' : 'text';
}

// nomerPoIp: номер терминала из адреса 10.13.0.N (1–12; иначе 0)
function nomerPoIp(ip) {
  var m = /^10\.13\.0\.(\d{1,2})$/.exec(String(ip || '').trim()), n = 0;
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12) { n = Number(m[1]); }
  return n;
}

/* ---------- средний слой: сообщение и машинка ---------- */

// ostavlennyeChasti: части настоящего сообщения, которые ученик оставил
function ostavlennyeChasti() {
  var r = [];
  T.realnoe.forEach(function (c) { if (S.chasti[c.id]) { r.push(c); } });
  return r;
}

// soobshchenieUzla: что отправляем на этом узле (на узле 5 — оставленные части)
function soobshchenieUzla() {
  var r = uzelDannye().soobshchenie, chasti = [];
  if (S.uzel === 5) { ostavlennyeChasti().forEach(function (c) { chasti.push(c.tekst); }); r = chasti.join(' '); }
  return r;
}

// slotovDostupno: сколько слотов открыто на узле
function slotovDostupno() { return uzelDannye().slotov; }

// raznyhInstrumentov: сколько разных инструментов в слотах
function raznyhInstrumentov() {
  var r = {};
  S.sloty.forEach(function (s) { r[s.id] = true; });
  return Object.keys(r).length;
}

// oshibkaSlotov: что не так в машинке ('' — всё в порядке)
function oshibkaSlotov() {
  var r = '', byli = false;
  if (S.sloty.length === 0) { r = 'Машинка пуста: положи инструмент в слот.'; }
  S.sloty.forEach(function (s) {
    if (byli && Shifry.bukvennyj(s.id)) { r = 'После Хаффмана букв нет — поставь Хаффмана последним.'; }
    if (s.id === 'haffman') { byli = true; }
  });
  return r;
}

// polozhit: инструмент в первый свободный слот (нет места — сказать)
function polozhit(id) {
  var mesto = S.sloty.length < slotovDostupno();
  if (mesto) { S.sloty.push({ id: id, k: kopiya(NACHALNYE_KLYUCHI[id]) }); }
  if (mesto && S.ispolzovano[id]) { koshkaGovorit(podstavit(T.kot.povtor, { i: T.instrumenty[id].imya })); }
  if (mesto && id === 'vizhener' && uzelDannye().sovet) { vyvesti(uzelDannye().sovet, 'zhelt'); }
  if (!mesto) { vyvesti('Слотов нет: чтобы взять новый инструмент, выброси один (✕).', 'err'); }
  sohranit(); pokazatMashinku();
  return mesto;
}

// vybrosit: убрать инструмент из слота i
function vybrosit(i) { S.sloty.splice(i, 1); sohranit(); pokazatMashinku(); }

// sdvinutSlot: поменять слот i с соседом (shag = -1 или 1)
function sdvinutSlot(i, shag) {
  var j = i + shag;
  if (j >= 0 && j < S.sloty.length) { var t = S.sloty[i]; S.sloty[i] = S.sloty[j]; S.sloty[j] = t; }
  sohranit(); pokazatMashinku();
}

/* ---------- средний слой: виды машинки ---------- */

// poleKlyucha: поле ввода ключа слота (izmenit(znachenie) — записать)
function poleKlyucha(nadpis, znachenie, varianty, izmenit) {
  var l = sozdat('label', '', nadpis + ' ');
  var p = sozdat(varianty ? 'select' : 'input', '', '');
  if (varianty) { varianty.forEach(function (v) { var o = sozdat('option', '', v[1]); o.value = v[0]; p.appendChild(o); }); }
  p.value = znachenie;
  if (!varianty) { p.size = 8; }
  p.addEventListener('change', function () { izmenit(p.value); sohranit(); pokazatProsmotr(); });
  l.appendChild(p);
  return l;
}

// imenaVarianty: [id, подпись] для списка ключей
function imenaVarianty(spisok) {
  var r = [];
  spisok.forEach(function (v) { r.push([v, T.imenaKlyuchej[v]]); });
  return r;
}

// polyaKlyuchej: поля ключей для одного слота
function polyaKlyuchej(slot) {
  var b = sozdat('div', 'klyuchi', ''), k = slot.k;
  if (slot.id === 'cezar') { b.appendChild(poleKlyucha('сдвиг', k.sdvig, null, function (v) { k.sdvig = Number(v) || 0; })); }
  if (slot.id === 'vizhener') { b.appendChild(poleKlyucha('слово-ключ', k.slovo, null, function (v) { k.slovo = v.toUpperCase(); })); }
  if (slot.id === 'zamena') {
    b.appendChild(poleKlyucha('знаки', k.alfavit, imenaVarianty(['grek', 'chisla']), function (v) { k.alfavit = v; }));
    b.appendChild(poleKlyucha('слово-ключ', k.slovo, null, function (v) { k.slovo = v.toUpperCase(); }));
  }
  if (slot.id === 'tablica') { polyaTablicy(b, k); }
  if (slot.id === 'shum') { b.appendChild(poleKlyucha('шаг', String(k.shag), [['1', '1'], ['2', '2'], ['3', '3']], function (v) { k.shag = Number(v); })); }
  return b;
}

// polyaTablicy: три ключа таблицы и ширина
function polyaTablicy(b, k) {
  b.appendChild(poleKlyucha('столбцов', String(k.shirina), [['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']], function (v) { k.shirina = Number(v); }));
  b.appendChild(poleKlyucha('ключ 1: пишем', k.zapolnit, imenaVarianty(['stroki', 'zmejka', 'kolco']), function (v) { k.zapolnit = v; }));
  b.appendChild(poleKlyucha('ключ 2: читаем', k.chitat, imenaVarianty(['stolbcy', 'stroki', 'zmejka', 'kolco']), function (v) { k.chitat = v; }));
  b.appendChild(poleKlyucha('ключ 3: слово для столбцов', k.stolbcy, null, function (v) { k.stolbcy = v.toUpperCase(); }));
}

// kartochkaSlota: слот с инструментом, ключами и кнопками
function kartochkaSlota(slot, i) {
  var d = sozdat('div', 'slot', '');
  var r = sozdat('div', 'ryad', '');
  r.appendChild(sozdat('b', 'zhelt', (i + 1) + '. ' + T.instrumenty[slot.id].imya));
  r.appendChild(Slova.knopka('↑', function () { sdvinutSlot(i, -1); }));
  r.appendChild(Slova.knopka('↓', function () { sdvinutSlot(i, 1); }));
  r.appendChild(Slova.knopka('✕', function () { vybrosit(i); }));
  d.appendChild(r); d.appendChild(polyaKlyuchej(slot));
  return d;
}

// knopkaInstrumenta: кнопка «+ инструмент» или ничего, если он не выучен
function knopkaInstrumenta(p, id) {
  if (S.nauchen[id]) { p.appendChild(Slova.knopka('+ ' + T.instrumenty[id].imya, function () { polozhit(id); })); }
}

// pokazatPaletu: кнопки выученных инструментов
function pokazatPaletu() {
  var p = el('u-paleta');
  p.textContent = 'Инструменты: ';
  Object.keys(T.instrumenty).forEach(function (id) { knopkaInstrumenta(p, id); });
}

// pokazatSloty: открытые и закрытые слоты
function pokazatSloty() {
  var b = el('u-sloty'), i;
  b.textContent = '';
  S.sloty.forEach(function (s, j) { b.appendChild(kartochkaSlota(s, j)); });
  for (i = S.sloty.length; i < 4; i++) {
    var zakryt = i >= slotovDostupno();
    b.appendChild(sozdat('div', 'slot' + (zakryt ? ' zakryt' : ''), (i + 1) + '. ' + (zakryt ? 'слот закрыт' : 'пусто')));
  }
}

// klyuchSlota: ключ одного слота словами («сдвиг 3», «слово КОТ», …); slovar — словарь Хаффмана этого сообщения
function klyuchSlota(slot, slovar) {
  var k = slot.k || {}, r = '';
  if (slot.id === 'cezar') { r = 'сдвиг ' + k.sdvig; }
  if (slot.id === 'vizhener') { r = 'слово-ключ ' + k.slovo; }
  if (slot.id === 'zamena') { r = T.imenaKlyuchej[k.alfavit] + ', слово-ключ ' + k.slovo; }
  if (slot.id === 'tablica') { r = 'таблица ' + k.shirina + ' столбца, пишем ' + T.imenaKlyuchej[k.zapolnit] + ', читаем ' + T.imenaKlyuchej[k.chitat] + (k.stolbcy ? ', столбцы по слову ' + k.stolbcy : ''); }
  if (slot.id === 'shum') { r = 'шум, шаг ' + k.shag; }
  if (slot.id === 'haffman') { r = 'словарь Хаффмана ' + JSON.stringify(slovar || {}).replace(/["{}]/g, '').replace(/:/g, '='); }
  if (slot.id === 'yazyk') { r = 'книга бункера'; }
  return r;
}

// klyuchiPaketa: все ключи машинки одной строкой
function klyuchiPaketa(z) {
  var r = [];
  S.sloty.forEach(function (slot) { r.push(klyuchSlota(slot, z.slovar)); });
  return r.join('; ');
}

// strokaKlyuchej: что происходит с ключами при этом способе доставки
function strokaKlyuchej(z) {
  var d = dostavkaUzla(), r = 'Ключи: способ не выбран — команда key.';
  if (S.sloty.length === 0) { r = ''; }
  else if (d === 'zaranee') { r = 'Ключи не передаются: вы с адресатом договорились заранее (' + klyuchiPaketa(z) + ').'; }
  else if (d === 'paket') { r = 'В том же пакете уйдут ключи: ' + klyuchiPaketa(z); }
  else if (d === 'terminal') { r = 'Ключи уйдут по второму каналу, через терминал ' + S.klyuch.n + ': ' + klyuchiPaketa(z); }
  else if (d === 'zamok') { r = 'Ключи уйдут зашифрованными открытым ключом адресата 7F-3A-C1-09 — прочитать их нельзя.'; }
  return r;
}

// pokazatProsmotr: сообщение → после каждого слоя → что уйдёт в канал
function pokazatProsmotr() {
  var b = el('u-prosmotr'), z = Shifry.zashifrovat(soobshchenieUzla(), S.sloty);
  b.textContent = '';
  b.appendChild(sozdat('div', '', 'Сообщение: ' + Shifry.normalizovat(soobshchenieUzla())));
  z.sloi.forEach(function (s, i) {
    var tekst = (i + 1) + '. ' + T.instrumenty[s.id].imya + ': ' + (s.propushchen ? 'пропущен — после Хаффмана букв нет' : s.vyhod);
    b.appendChild(sozdat('div', 'sloj', tekst));
  });
  b.appendChild(sozdat('div', 'itog', 'В канал уйдёт: ' + z.itog));
  if (strokaKlyuchej(z)) { b.appendChild(sozdat('div', dostavkaUzla() === 'paket' ? 'kot-replika' : 'sin', strokaKlyuchej(z))); }
  var o = oshibkaSlotov();
  if (o) { b.appendChild(sozdat('div', 'err', o)); }
}

// pokazatMashinku: палитра, слоты, просмотр, статус
function pokazatMashinku() { pokazatPaletu(); pokazatSloty(); pokazatProsmotr(); pokazatStatus(); }

/* ---------- средний слой: узел 5 — что оставить в сообщении ---------- */

// pokazatChasti: галочки частей настоящего сообщения
function pokazatChasti() {
  var b = el('u-chasti');
  b.hidden = S.uzel !== 5; b.textContent = '';
  if (S.uzel === 5) {
    b.appendChild(sozdat('h2', '', 'Что оставить в сообщении?'));
    var d = sozdat('div', 'chasti', '');
    T.realnoe.forEach(function (c) { d.appendChild(galochkaChasti(c)); });
    b.appendChild(d);
    b.appendChild(sozdat('div', 'tusk', 'Длинный текст — больше материала для Кошки. Без отмеченных * своих не найдёшь.'));
  }
}

// galochkaChasti: одна часть сообщения (нужные — без снятия)
function galochkaChasti(c) {
  var l = sozdat('label', '', ''), g = sozdat('input', '', '');
  g.type = 'checkbox'; g.checked = !!S.chasti[c.id]; g.disabled = c.nuzhno;
  g.addEventListener('change', function () { S.chasti[c.id] = g.checked; sohranit(); pokazatProsmotr(); });
  l.appendChild(g); l.appendChild(document.createTextNode(' ' + c.tekst + (c.nuzhno ? ' *' : '')));
  return l;
}

/* ---------- средний слой: мастерская (каждый новый инструмент — сначала один) ---------- */

// novyjInstrument: первый невыученный инструмент узла ('' — все выучены)
function novyjInstrument() {
  var r = '';
  uzelDannye().novye.forEach(function (id) { if (!r && !S.nauchen[id]) { r = id; } });
  return r;
}

// tablicaHtml: таблица знаков (массив строк) → <table>
function tablicaHtml(t) {
  var tab = sozdat('table', 'tbl', '');
  t.forEach(function (stroka) {
    var tr = sozdat('tr', '', '');
    stroka.forEach(function (z) { tr.appendChild(sozdat('td', '', z)); });
    tab.appendChild(tr);
  });
  return tab;
}

// slovarHtml: пары «что → чем» в одну таблицу
function slovarHtml(pary) {
  var tab = sozdat('table', 'slovar', ''), tr1 = sozdat('tr', '', ''), tr2 = sozdat('tr', '', '');
  pary.forEach(function (p) { tr1.appendChild(sozdat('td', '', p[0])); tr2.appendChild(sozdat('td', 'zhelt', p[1])); });
  tab.appendChild(tr1); tab.appendChild(tr2);
  return tab;
}

// knigaPary: пары «слово — слово книги бункера»
function knigaPary(slova) {
  var r = [];
  slova.forEach(function (s) { r.push([s, Shifry.slovoBunkera(s)]); });
  return r;
}

// primerTablicy: пример таблицы «по кольцу → по столбцам»
function primerTablicy(b) {
  var ts = Shifry.tablicaShifra('ШИФРОВАТЬ', { shirina: 3, zapolnit: 'stroki', chitat: 'stolbcy', stolbcy: '' });
  b.appendChild(sozdat('div', 'tusk', 'Таблица примера (пишем по строкам) — читай её по столбцам: ' + ts.vyhod));
  b.appendChild(tablicaHtml(ts.zapolnena));
}

// primerZadaniya: что показать к заданию (таблица, словарь, книга, шифровка)
function primerZadaniya(id, z) {
  var b = sozdat('div', '', '');
  if (id === 'tablica') { primerTablicy(b); }
  if (id === 'zamena') { b.appendChild(slovarHtml(Object.entries(Shifry.tablicaZameny(z.sloty[0].k)))); }
  if (id === 'haffman') { b.appendChild(slovarHtml(Object.entries(Shifry.slovarHaffmana(z.slovar)))); }
  if (id === 'yazyk') { b.appendChild(slovarHtml(knigaPary(z.kniga))); }
  if (z.tip === 'rasshifr') { b.appendChild(sozdat('div', 'itog', 'Шифровка: ' + Shifry.zashifrovat(z.vhod, z.sloty).itog)); }
  return b;
}

// spisokShagov: шаги «как шифровать» нумерованным списком
function spisokShagov(shagi) {
  var ol = sozdat('ol', '', '');
  shagi.forEach(function (s) { ol.appendChild(sozdat('li', '', s)); });
  return ol;
}

// pokazatMasterskuyu: карточка нового инструмента с заданием; работа закрыта, пока не решено
function pokazatMasterskuyu() {
  var id = novyjInstrument(), b = el('u-masterskaya');
  b.hidden = !id; el('u-rabota').hidden = !!id; b.textContent = '';
  if (id) {
    var ins = T.instrumenty[id], z = ins.zadanie;
    b.appendChild(sozdat('h2', '', 'Новый инструмент: ' + ins.imya));
    b.appendChild(spisokShagov(ins.ob));
    b.appendChild(sozdat('p', 'sin', ins.primer));
    b.appendChild(sozdat('p', 'kot-replika', 'Как Кошка его вскрывает: ' + ins.kakVskryt));
    b.appendChild(sozdat('p', 'zhelt', z.vopros));
    b.appendChild(primerZadaniya(id, z));
    b.appendChild(poleOtveta(Shifry.otvetZadaniya(z), function () { S.nauchen[id] = true; S.oshibok = 0; sohranit(); pokazatUzel(); }));
  }
  if (id && id !== napechatano.masterskaya) { napechatano.masterskaya = id; Pechat.napechatat(b); }
}

// poleOtveta: поле, кнопка «Проверить», отклик; верно — gotovo()
function poleOtveta(vernyj, gotovo) {
  var d = sozdat('div', 'ryad', ''), p = sozdat('input', 'otvet', ''), o = sozdat('span', '', '');
  var b = Slova.knopka('Проверить', function () {
    var da = chistyjOtvet(p.value) === chistyjOtvet(vernyj);
    if (!da) { S.oshibok = S.oshibok + 1; o.className = 'err'; o.textContent = podskazkaOtveta(vernyj); }
    if (da) { gotovo(); }
  }, 'glav');
  p.addEventListener('keydown', function (e) { if (e.key === 'Enter') { b.click(); } });
  d.appendChild(p); d.appendChild(b); d.appendChild(o);
  return d;
}

// podskazkaOtveta: после двух ошибок — первые буквы ответа
function podskazkaOtveta(vernyj) {
  var r = 'Не то. Проверь ещё раз.';
  if (S.oshibok >= 2) { r = 'Не то. Начало ответа: ' + chistyjOtvet(vernyj).slice(0, Math.min(S.oshibok - 1, 4)) + '…'; }
  return r;
}

/* ---------- средний слой: команды терминала ---------- */

// komandaTelnet: подключиться без защиты (только узел 1)
function komandaTelnet(chasti) {
  var n = nomerPoIp(chasti[1]);
  if (S.uzel > 1) { vyvesti('telnet отключён: пароль по нему идёт открытым текстом. Используй ssh логин@10.13.0.N', 'err'); }
  if (S.uzel === 1 && !n) { vyvesti('Адрес терминала: 10.13.0.N (N — номер на доске).', 'err'); }
  if (S.uzel === 1 && n) { ozhid = { n: n, cherez: 'telnet', cel: 'sv' }; vyvesti('Trying ' + Shifry.ipTerminala(n) + '... Connected.'); sprosit('login', 'login:', false); }
}

// razobratSsh: 'lis4@10.13.0.7' → { login, n } (n = 0 — адрес неверный)
function razobratSsh(s) {
  var p = String(s || '').split('@');
  return { login: (p[0] || '').trim().toLowerCase(), n: p.length === 2 ? nomerPoIp(p[1]) : 0 };
}

// nachatSsh: спросить пароль для ssh (cel — 'sv' связь или 'klyuch' второй канал)
function nachatSsh(arg, cel) {
  var a = razobratSsh(arg);
  if (!a.n || !a.login) { vyvesti('Формат: ssh логин@10.13.0.N', 'err'); }
  if (a.n && a.login) {
    ozhid = { n: a.n, login: a.login, cherez: 'ssh', cel: cel };
    vyvesti('ssh: соединение с ' + Shifry.ipTerminala(a.n) + ' ... ключ сервера принят.');
    sprosit('parol', a.login + '@' + Shifry.ipTerminala(a.n) + ' password:', true);
  }
}

// komandaKey: как ключи передаются адресату
function komandaKey(chasti) {
  var sp = chasti[1], u = S.uzel;
  if (u <= 2) { vyvesti(u === 1 ? 'Ключ условлен заранее — команда не нужна.' : 'На этом узле ключи передаются в пакете — так задано.', 'tusk'); }
  if (u >= 3 && sp === 'ssh') { nachatSsh(chasti[2], 'klyuch'); }
  if (u >= 4 && sp === 'public') { S.klyuch = { sposob: 'zamok', n: 0 }; vyvesti('Открытый ключ адресата: 7F-3A-C1-09. Твои ключи зашифрованы им — расшифровать их может только закрытый ключ адресата.', 'sin'); }
  if (u === 5 && sp === 'paket') { S.klyuch = { sposob: 'paket', n: 0 }; vyvesti('Ключи положены в пакет.', 'tusk'); }
  if (u >= 3 && ['ssh', 'public', 'paket'].indexOf(sp) < 0) { vyvesti(u === 3 ? 'key ssh логин@10.13.0.M — другой терминал' : 'key public' + (u === 5 ? '  или  key ssh логин@10.13.0.M' : ''), 'err'); }
  sohranit(); pokazatStatus(); pokazatProsmotr();
}

// komandaStatus: задача узла
function komandaStatus() {
  vyvesti('Узел ' + S.uzel + '. ' + uzelDannye().cel, 'zhelt');
  vyvesti('Подсказка: ' + uzelDannye().vhodPodskazka, 'tusk');
}

// komandaExit: отключиться
function komandaExit() { S.sv = { n: 0, login: '', cherez: '' }; vyvesti('Connection closed.'); sohranit(); pokazatStatus(); }

// komandaHelp: справка по командам
function komandaHelp() { T.help.forEach(function (s) { vyvesti(s, 'tusk'); }); }

// komandaSsh: ssh логин@адрес — связь
function komandaSsh(c) { nachatSsh(c[1], 'sv'); }

// komandaWhoami: кто я
function komandaWhoami() { vyvesti('мышка'); }

// komandaClear: очистить экран
function komandaClear() { el('terminal').textContent = ''; }

// vypolnit: разобрать и выполнить команду
function vypolnit(stroka) {
  var ch = stroka.trim().split(/\s+/), k = (ch[0] || '').toLowerCase();
  var M = { help: komandaHelp, telnet: komandaTelnet, ssh: komandaSsh, key: komandaKey, send: otpravit,
    status: komandaStatus, exit: komandaExit, whoami: komandaWhoami, clear: komandaClear };
  if (k && M[k]) { M[k](ch); }
  if (k && !M[k]) { vyvesti('команда не найдена: ' + k + '. Введи help', 'err'); }
}

// prinyatParol: проверить пароль терминала и открыть связь или второй канал
function prinyatParol(parol) {
  var o = ozhid, da = Shifry.proveritVhod(o.n, o.login, parol);
  if (!da) { vyvesti('Access denied. Логин и пароль — латиницей, как на доске у терминала ' + o.n + '. Попробуй снова: ' + (o.cherez === 'ssh' ? 'ssh логин@' + Shifry.ipTerminala(o.n) : 'telnet ' + Shifry.ipTerminala(o.n)), 'err'); }
  if (da && o.cel === 'klyuch' && o.n === S.sv.n) { vyvesti('Это тот же терминал. Второй канал — через другой терминал.', 'err'); da = false; }
  if (da && o.cel === 'klyuch') { S.klyuch = { sposob: 'terminal', n: o.n }; vyvesti('Второй канал открыт: ключи передаются через ' + Shifry.ipTerminala(o.n) + '.', 'sin'); }
  if (da && o.cel === 'sv') { otkrytSvyaz(o); }
  sprosit('komanda', '>', false); ozhid = null; sohranit(); pokazatStatus(); pokazatProsmotr();
}

// otkrytSvyaz: связь с терминалом открыта
function otkrytSvyaz(o) {
  S.sv = { n: o.n, login: o.login, cherez: o.cherez };
  vyvesti('Добро пожаловать, ' + o.login + '. Терминал ' + o.n + '. Сеанс открыт.', 'sin');
  if (o.cherez === 'telnet') { koshkaGovorit(T.kot.telnet); }
  if (S.zasvecheny[o.n]) { vyvesti('Внимание: этот терминал засвечен.', 'err'); }
}

// vvodStroki: Enter в строке терминала
function vvodStroki() {
  var p = el('komanda'), s = Shifry.latinicej(p.value), r = rezhim;
  p.value = '';
  vyvesti(el('priglashenie').textContent + ' ' + (r === 'parol' ? '*****' : s), 'vvod', true);
  if (r === 'komanda') { vypolnit(s); }
  if (r === 'login') { ozhid.login = s.trim(); sprosit('parol', 'password:', true); }
  if (r === 'parol') { prinyatParol(s); }
}

/* ---------- верхний слой: отправка и охота ---------- */

// dostavkaUzla: способ доставки ключей для расчёта охоты
function dostavkaUzla() {
  var d = uzelDannye().dostavka;
  if (d === 'terminal' || d === 'zamok' || d === 'vybor') { d = S.klyuch.sposob; }
  return d;
}

// mozhnoOtpravit: '' — можно; иначе — почему нельзя
function mozhnoOtpravit() {
  var r = oshibkaSlotov(), d = uzelDannye().dostavka, sp = S.klyuch.sposob;
  if (!S.sv.n) { r = 'Нет связи: подключись к терминалу (' + uzelDannye().vhodPodskazka + ').'; }
  if (!r && d === 'terminal' && sp !== 'terminal') { r = 'Ключи ещё не в пути: key ssh логин@10.13.0.M — другой терминал.'; }
  if (!r && d === 'zamok' && sp !== 'zamok') { r = 'Ключи ещё не зашифрованы открытым ключом адресата: key public'; }
  if (!r && d === 'vybor' && sp !== 'terminal' && sp !== 'zamok') { r = 'Штаб: настоящее сообщение — только с ключами не в пакете (key ssh … или key public).'; }
  if (!r && d === 'vybor' && raznyhInstrumentov() < 3) { r = 'Штаб: настоящее сообщение — не меньше трёх разных инструментов.'; }
  if (!r && gonka) { r = 'Пакет уже в пути.'; }
  return r;
}

// zapomnitInstrument: на засвеченном терминале Кошка запоминает самый сильный инструмент
function zapomnitInstrument() {
  var luchshij = '';
  S.sloty.forEach(function (s) { if (!luchshij || Shifry.BAZA[s.id] > Shifry.BAZA[luchshij]) { luchshij = s.id; } });
  if (luchshij && S.zapomnila.indexOf(luchshij) < 0) { S.zapomnila.push(luchshij); }
  S.sled = S.sled + 1;
  koshkaGovorit(podstavit(T.kot.zapomnila, { i: T.instrumenty[luchshij].imya }));
}

// raschetOhoty: секунды Кошки по слоям для текущей машинки
function raschetOhoty() {
  var ohota = Date.now() < S.ohotaDo;
  return Shifry.vremyaVzloma({ sloty: S.sloty, dostavka: dostavkaUzla(), ohota: ohota && dostavkaUzla() === 'terminal',
    ispolzovano: S.ispolzovano, zapomnila: S.zapomnila, dlina: Shifry.normalizovat(soobshchenieUzla()).length });
}

// otpravit: команда send — начать гонку пакета и Кошки
function otpravit() {
  var nelzya = mozhnoOtpravit();
  if (nelzya) { vyvesti(nelzya, 'err'); }
  if (!nelzya) {
    if (S.zasvecheny[S.sv.n]) { zapomnitInstrument(); }
    var ohota = raschetOhoty();
    gonka = { start: Date.now(), D: uzelDannye().D, ohota: ohota, sloj: 0, proshlo: 0, ohotaShla: Date.now() < S.ohotaDo };
    var z = Shifry.zashifrovat(soobshchenieUzla(), S.sloty);
    vyvesti('Пакет ушёл в канал: ' + z.itog.slice(0, 80) + (z.itog.length > 80 ? '…' : ''), 'zhelt');
    if (dostavkaUzla() === 'paket') { vyvesti('+ в пакете ключи: ' + klyuchiPaketa(z), 'zhelt'); }
    if (dostavkaUzla() === 'paket') { koshkaGovorit(T.kot.paket); }
    if (gonka.ohotaShla && dostavkaUzla() === 'terminal') { koshkaGovorit(T.kot.ohota); }
    gonka.tajmer = setInterval(shagGonki, 250);
  }
}

// shagGonki: полосы доставки и Кошки; реплика на каждый снятый слой; конец — доставка или перехват
function shagGonki() {
  var t = (Date.now() - gonka.start) / 1000, o = gonka.ohota;
  while (gonka.sloj < o.sloi.length && t >= gonka.proshlo + o.sloi[gonka.sloj].sekund) {
    gonka.proshlo = gonka.proshlo + o.sloi[gonka.sloj].sekund;
    koshkaGovorit(T.instrumenty[o.sloi[gonka.sloj].id].kot); gonka.sloj = gonka.sloj + 1;
  }
  pokazatGonku(t);
  if (o.vsego < gonka.D && t >= o.vsego) { zavershitGonku(false); }
  else if (t >= gonka.D) { zavershitGonku(true); }
}

// pokazatGonku: две полосы — пакет и Кошка
function pokazatGonku(t) {
  var b = el('u-gonka');
  b.hidden = false; b.textContent = '';
  b.appendChild(sozdat('div', '', 'Пакет: ' + Math.min(100, Math.round(100 * t / gonka.D)) + ' %'));
  b.appendChild(polosa('', t / gonka.D));
  b.appendChild(sozdat('div', 'kot-replika', 'Кошка: слоёв снято ' + gonka.sloj + ' из ' + gonka.ohota.sloi.length));
  b.appendChild(polosa('kot', t / Math.max(0.1, gonka.ohota.vsego)));
}

// polosa: полоса прогресса (dolya 0…1)
function polosa(klass, dolya) {
  var d = sozdat('div', 'polosa ' + klass, ''), i = sozdat('i', '', '');
  i.style.width = Math.round(100 * Math.min(1, Math.max(0, dolya))) + '%';
  d.appendChild(i);
  return d;
}

// faktyPaketa: что Кошка узнаёт, прочитав этот пакет
function faktyPaketa() {
  var r = [uzelDannye().fakt];
  if (S.uzel === 5) { r = []; ostavlennyeChasti().forEach(function (c) { r.push(c.fakt); }); }
  return r;
}

// estVDosye: такой факт уже в досье?
function estVDosye(f) {
  var r = false;
  S.dosye.forEach(function (d) { if (d.fakt === f) { r = true; } });
  return r;
}

// dobavitFakt: факт в досье, если его там нет
function dobavitFakt(f, kak) {
  if (f && !estVDosye(f)) { S.dosye.push({ fakt: f, kak: kak }); }
}

// vDosye: добавить факты в досье Кошки (без повторов)
function vDosye(fakty, kak) { fakty.forEach(function (f) { dobavitFakt(f, kak); }); }

// uchestOpyt: Кошка видела эти инструменты ещё раз
function uchestOpyt() {
  var byli = {};
  S.sloty.forEach(function (s) { byli[s.id] = true; });
  Object.keys(byli).forEach(function (id) { S.ispolzovano[id] = (S.ispolzovano[id] || 0) + 1; });
}

// zavershitGonku: доставка (dostavlen) или перехват
function zavershitGonku(dostavlen) {
  clearInterval(gonka.tajmer);
  var o = gonka.ohota, D = gonka.D;
  gonka = null; uchestOpyt();
  if (dostavlen) { dostavka(o, D); } else { perehvat(); }
  sohranit(); pokazatUzel();
}

// dostavka: пакет дошёл; Кошка может дочитать его позже
function dostavka(o, D) {
  S.projden[S.uzel] = true; S.podryad = 0;
  if (o.vsego < 3 * D) { koshkaGovorit(T.kot.pozzhe); vDosye(faktyPaketa(), 'pozzhe'); } else { koshkaGovorit(T.kot.dostavleno); }
  if (S.uzel === 5) { S.sled = S.sled + T.realnoe.filter(function (c) { return !c.nuzhno && S.chasti[c.id]; }).length; }
  vyvesti('ДОСТАВЛЕНО. Узел ' + S.uzel + ' пройден.', 'sin');
}

// perehvat: Кошка вскрыла пакет; терминал засвечен, связь оборвана, Кошка идёт по следу
function perehvat() {
  koshkaGovorit(podstavit(T.kot.perehvat, { n: S.sv.n }));
  vDosye(faktyPaketa(), 'perehvat');
  S.zasvecheny[S.sv.n] = true;
  if (S.uzel === 2) { S.projden[2] = true; vyvesti('Урок узла: ключ в том же пакете — не защита.', 'zhelt'); }
  if (S.uzel !== 2) { S.sled = S.sled + 1; S.podryad = S.podryad + 1; S.ohotaDo = Date.now() + T.sledOhoty * 1000; }
  if (S.podryad >= 2) { vyvesti(T.kot.podskazka, 'zhelt'); }
  S.sv = { n: 0, login: '', cherez: '' }; S.klyuch = { sposob: '', n: 0 };
  vyvesti('Связь оборвана. Нужен новый вход: терминал на доске.', 'err');
}

/* ---------- верхний слой: экраны ---------- */

// pokazatStatus: строка состояния сверху
function pokazatStatus() {
  var ohota = S.ohotaDo - Date.now();
  el('st-uzel').textContent = S.ekran === 'vhod' ? 'вход' : (S.ekran === 'final' ? 'финал' : 'узел ' + S.uzel + ' из 5');
  el('st-sloty').textContent = S.ekran.charAt(0) === 'u' ? S.sloty.length + ' / ' + slotovDostupno() : '—';
  el('st-svyaz').textContent = S.sv.n ? Shifry.ipTerminala(S.sv.n) + ' (' + S.sv.cherez + ')' : 'нет';
  el('st-kot').textContent = ohota > 0 ? T.kot.ohotaStatus + ' · ' + Math.ceil(ohota / 1000) + ' с' : T.kot.spit;
}

// pechatVhoda: курсор ждёт Enter; заголовок и загрузка построчно; сюжет — абзац за абзацем, каждый по Enter; потом кнопки
function pechatVhoda(knopki) {
  var enter = el('v-enter');
  Pechat.zhdatEnter(el('v-nazvanie'), enter);
  Pechat.napechatat(el('v-nazvanie'));
  Array.from(el('v-zagruzka').children).forEach(function (stroka) { Pechat.napechatat(stroka, null, 400); });
  Array.from(el('v-syuzhet').children).forEach(function (abzac) { Pechat.zhdatEnter(abzac, enter); Pechat.napechatat(abzac); });
  Pechat.napechatat(knopki, function () { knopki.hidden = false; });
}

// pokazatVhod: заставка, загрузка терминала, сюжет
function pokazatVhod() {
  el('v-nazvanie').textContent = T.nazvanie.toUpperCase() + ' · ' + T.podzagolovok;
  el('v-zagruzka').textContent = '';
  T.zagruzka.forEach(function (s) { el('v-zagruzka').appendChild(sozdat('div', '', s)); });
  el('v-syuzhet').textContent = '';
  T.syuzhet.forEach(function (p) { el('v-syuzhet').appendChild(sozdat('p', '', p)); });
  var k = el('v-knopki');
  k.textContent = ''; k.hidden = true;
  k.appendChild(Slova.knopka('Войти в бункер', function () { perejti('u1'); }, 'glav'));
  k.appendChild(Slova.knopka('Новая смена / начать заново', novayaSmena));
  pechatVhoda(k);
}

// pokazatCel: задача узла; на узле 1 сначала — что такое ключ
function pokazatCel(u) {
  var c = el('u-cel');
  c.textContent = '';
  if (u.klyuch) { c.appendChild(sozdat('h2', '', 'Что такое ключ')); c.appendChild(spisokShagov(u.klyuch)); c.appendChild(sozdat('h2', '', 'Задача узла')); }
  c.appendChild(sozdat('p', '', u.cel + ' ' + (u.soobshchenie ? 'Тестовый пакет: «' + u.soobshchenie + '».' : '')));
}

// pokazatUzel: экран узла — задача, мастерская, терминал и машинка, кнопка дальше
function pokazatUzel() {
  var u = uzelDannye();
  el('u-zagolovok').textContent = 'Узел ' + u.nomer + ' из 5 · слотов: ' + u.slotov + ' · доставка за ' + u.D + ' с';
  pokazatCel(u);
  if (napechatano.cel !== S.uzel) { napechatano.cel = S.uzel; Pechat.napechatat(el('u-cel')); }
  pokazatMasterskuyu(); pokazatChasti(); pokazatMashinku();
  var d = el('u-dalshe');
  d.textContent = '';
  if (S.projden[S.uzel]) { d.appendChild(Slova.knopka(S.uzel === 5 ? 'К финалу' : 'Дальше: узел ' + (S.uzel + 1), sleduyushchij, 'glav')); }
}

// sleduyushchij: следующий узел или финал
function sleduyushchij() {
  S.klyuch = { sposob: '', n: 0 };
  if (S.sloty.length > T.uzly[Math.min(4, S.uzel)].slotov) { S.sloty = S.sloty.slice(0, T.uzly[Math.min(4, S.uzel)].slotov); }
  perejti(S.uzel === 5 ? 'final' : 'u' + (S.uzel + 1));
}

// koncovka: концовка по скрытому счётчику следов
function koncovka() {
  var r = T.koncovki[T.koncovki.length - 1];
  T.koncovki.slice().reverse().forEach(function (k) { if (S.sled <= k.do) { r = k; } });
  return r;
}

// pokazatFinal: концовка, досье Кошки, записки для самопроверки
function pokazatFinal() {
  var k = koncovka(), f = el('f-koncovka'), d = el('f-dosye');
  f.textContent = ''; f.appendChild(sozdat('h2', '', k.imya)); f.appendChild(sozdat('p', '', k.tekst));
  d.textContent = ''; d.appendChild(sozdat('h2', 'kot-replika', T.dosye));
  var ul = sozdat('ul', '', '');
  S.dosye.forEach(function (x) { ul.appendChild(sozdat('li', '', x.fakt + (x.kak === 'pozzhe' ? ' (дочитала после доставки)' : ' (перехват)'))); });
  if (S.dosye.length === 0) { ul.appendChild(sozdat('li', '', 'ничего')); }
  d.appendChild(ul);
  d.appendChild(sozdat('p', 'zhelt', 'Что из этого было лишним в пакетах? Обсудим с учителем.'));
  Pechat.napechatat(f, null, 800); Pechat.napechatat(d);
  pokazatZapiski();
  el('f-knopki').textContent = '';
  el('f-knopki').appendChild(Slova.knopka('Новая смена / начать заново', novayaSmena));
}

// pokazatZapiski: записки Кошки по очереди, после трёх — бесконечные бонусные
function pokazatZapiski() {
  var b = el('f-zapiski'), i = S.zapiski.indexOf(false);
  b.textContent = ''; b.appendChild(sozdat('h2', '', 'Кошка оставила записки. Расшифруй.'));
  S.zapiski.forEach(function (r, j) { if (r) { b.appendChild(sozdat('div', 'ok', '✓ ' + T.zapiski[j].vopros + ' — ' + T.zapiski[j].vhod)); } });
  var z = i >= 0 ? T.zapiski[i] : bonusZapiska();
  b.appendChild(sozdat('p', 'zhelt', z.vopros));
  b.appendChild(sozdat('div', 'itog', Shifry.zashifrovat(z.vhod, z.sloty).itog));
  b.appendChild(poleOtveta(z.vhod, function () { zapiskaReshena(i); }));
}

// bonusZapiska: следующая бонусная записка (сдвиг меняется)
function bonusZapiska() {
  var k = 2 + (S.bonus * 5) % 29, slovo = T.bonus.slova[S.bonus % T.bonus.slova.length];
  var slot = { id: 'cezar', k: { sdvig: k } };
  return { vopros: podstavit(T.bonus.vopros, { k: k }) + ' Решено бонусных: ' + S.bonus + '.', vhod: slovo, sloty: [slot] };
}

// zapiskaReshena: отметить записку (i < 0 — бонусная)
function zapiskaReshena(i) {
  if (i >= 0) { S.zapiski[i] = true; } else { S.bonus = S.bonus + 1; }
  S.oshibok = 0; sohranit(); pokazatZapiski();
}

// pokazatEkran: показать экран id
function pokazatEkran(id) {
  var vid = id.charAt(0) === 'u' ? 'uzel' : id;
  ['vhod', 'uzel', 'final'].forEach(function (e) { el(e).hidden = e !== vid; });
  if (vid === 'vhod') { pokazatVhod(); }
  if (vid === 'uzel') { pokazatUzel(); }
  if (vid === 'final') { pokazatFinal(); }
  pokazatStatus();
}

// perejti: перейти на экран и запомнить (недопечатанное прошлого экрана — сразу целиком)
function perejti(id) {
  Pechat.dopechatat(); napechatano = { cel: 0, masterskaya: '' };
  S.ekran = id;
  if (id.charAt(0) === 'u') { S.uzel = Number(id.slice(1)); }
  sohranit(); pokazatEkran(id);
  if (id.charAt(0) === 'u') { el('terminal').textContent = ''; komandaStatus(); }
}

// novayaSmena: начать заново для следующего ученика
function novayaSmena() { Pechat.dopechatat(); napechatano = { cel: 0, masterskaya: '' }; S = Slova.zanovo(KLYUCH, novoeSostoyanie); rezhim = 'komanda'; pokazatEkran(S.ekran); }

/* ---------- запуск ---------- */

// zapolnitUzel: для меню — узел k пройден, его инструменты выучены
function zapolnitUzel(k) {
  return function () { T.uzly[k - 1].novye.forEach(function (id) { S.nauchen[id] = true; }); S.projden[k] = true; };
}

// voitiPoEnter: на заставке, когда всё допечатано, Enter — войти в бункер
function voitiPoEnter(e) {
  if (e.key === 'Enter' && S.ekran === 'vhod' && !el('v-knopki').hidden) { perejti('u1'); }
}

// privyazatKnopki: Enter в терминале, таймер строки состояния (s — загруженное состояние)
function privyazatKnopki(s) {
  S = s;
  el('komanda').addEventListener('keydown', function (e) { if (e.key === 'Enter') { vvodStroki(); } });
  document.addEventListener('keyup', voitiPoEnter);
  setInterval(pokazatStatus, 1000);
}

// tekushchijEkran: открытый экран (для меню)
function tekushchijEkran() { return S.ekran; }

// ekranGotov: узел пройден (для меню)
function ekranGotov(id) { return id.charAt(0) === 'u' && !!S.projden[Number(id.slice(1))]; }

// nastrojkiMenu: меню Ctrl+Alt+M с заполнением пропущенных узлов
function nastrojkiMenu() {
  var zap = {};
  [1, 2, 3, 4, 5].forEach(function (k) { zap['u' + k] = zapolnitUzel(k); });
  return { ekrany: EKRANY, perejti: perejti, tekushchij: tekushchijEkran, gotov: ekranGotov, zapolnit: zap };
}

S = Slova.zapustitPrilozhenie({
  klyuch: KLYUCH, nachalnoe: novoeSostoyanie, goditsya: function (s) { return !!(s && s.ekran && s.nauchen); },
  knopki: privyazatKnopki, menu: nastrojkiMenu, pokazat: function (s) { pokazatEkran(s.ekran); }
});
