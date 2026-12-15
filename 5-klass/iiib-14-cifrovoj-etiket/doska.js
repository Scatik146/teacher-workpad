/* Доска урока ИИИБ 5 кл. № 14: живой чат модератора. Учитель пускает сообщения по одному,
   класс решает: признак и действие модератора. Код «по-фортовски», общие слова — lib/slova/.
   Состояние: { pokazano: сколько сообщений на доске, otmetki: { номер: { priznak: true, dejstvie: ключ } },
     zakrep: правило над лентой или '', chekList: [правила], zametka: { n, tekst } или null }. */
'use strict';

var S;
var C = TEKST.CHAT, D = TEKST.DOSKA;

// novoeSostoyanie: чат пуст, отметок нет
function novoeSostoyanie() {
  var s = { pokazano: 0, otmetki: {}, zakrep: '', chekList: [], zametka: null };
  return s;
}

// otmetka: отметки сообщения n (нет — пустые)
function otmetka(n) {
  if (!S.otmetki[n]) { S.otmetki[n] = {}; }
  return S.otmetki[n];
}

// zapomnit: записать состояние и перерисовать
function zapomnit() {
  Slova.sohranit(TEKST.KLYUCH_DOSKI, S);
  pokazat();
  return S;
}

// --- нижний слой: куски ленты ---

// puzyr: пузырь сообщения с текстом и временем
function puzyr(tekst, vremya) {
  var p = Slova.sozdat('div', 'puzyr', tekst);
  if (vremya) { p.append(Slova.sozdat('span', 'vremya', vremya)); }
  return p;
}

// soobshchenie: автор и пузыри (серия — несколько пузырей подряд)
function soobshchenie(kto, teksty, vremya, klass) {
  var blok = Slova.sozdat('div', 'soobshchenie ' + (klass || ''));
  blok.append(Slova.sozdat('div', 'kto', kto));
  teksty.forEach(function (t) { blok.append(puzyr(t, vremya)); });
  return blok;
}

// sistema: серая строка посередине ленты
function sistema(tekst) {
  var s = Slova.sozdat('div', 'sistema', tekst);
  return s;
}

// znachok: цветной значок признака
function znachok(klyuch) {
  var p = TEKST.PRIZNAKI[klyuch];
  var z = Slova.sozdat('span', 'znachok ' + klyuch, p.znak + ' ' + p.nazvanie);
  return z;
}

// podstavit: «{kto}» в строке — ник автора
function podstavit(shablon, kto) {
  var s = shablon.replace('{kto}', kto);
  return s;
}

// --- средний слой: сообщение и что с ним сделал модератор ---

// tekstySoobshcheniya: пузыри сообщения — серия или один текст
function tekstySoobshcheniya(m) {
  var t = m.seriya || [m.tekst];
  return t;
}

// itogDejstviya: что действие модератора оставило в ленте
function itogDejstviya(m, dejstvie) {
  var kuski = [];
  if (dejstvie === 'perepisat') { kuski = [soobshchenie(TEKST.MODERATOR, [m.modrator], '', 'moder'), sistema(podstavit(D.perepisanoSistema, m.kto)), soobshchenie(m.kto, [m.zamena], '')]; }
  if (dejstvie === 'pravilo') { kuski = [sistema(D.zakrepSistema + ': ' + m.pravilo)]; }
  if (dejstvie === 'lichno') { kuski = [sistema(podstavit(D.lichnoSistema, m.kto))]; }
  if (dejstvie === 'ogranichit') { kuski = [sistema(podstavit(D.ogranichitSistema, m.kto))]; }
  if (dejstvie === 'zablokirovat') { kuski = [sistema(podstavit(D.zablokirovatSistema, m.kto)), Slova.knopka(D.razblokirovat, function () { razblokirovat(m); }, 'vtor razblok')]; }
  if (dejstvie === 'ok') { kuski = [Slova.sozdat('span', 'znachok ok', '✓ ' + TEKST.DEJSTVIYA.ok)]; }
  return kuski;
}

// zapretDo: было ли до сообщения n у его автора действие dejstvie (блок, ограничение)
function zapretDo(n, dejstvie) {
  var est = false;
  for (var m = 0; m < n; m += 1) { if (C[m].kto === C[n].kto && otmetka(m).dejstvie === dejstvie) { est = true; } }
  return est;
}

// skryto: почему сообщение n не дошло до чата ('' — дошло)
function skryto(n) {
  var prichina = '';
  if (C[n].vid && zapretDo(n, 'ogranichit')) { prichina = podstavit(D.skrytoOgr, C[n].kto); }
  if (zapretDo(n, 'zablokirovat')) { prichina = podstavit(D.skrytoBlok, C[n].kto); }
  return prichina;
}

// knopkaDejstviya: кнопка действия модератора под последним сообщением
function knopkaDejstviya(n, klyuch) {
  var k = Slova.knopka(TEKST.DEJSTVIYA[klyuch], function () { vybrat(n, klyuch); }, 'dejstvie ' + klyuch);
  return k;
}

// pult: «Признак?» и четыре действия
function pult(n) {
  var p = Slova.sozdat('div', 'pult');
  p.append(Slova.knopka(D.priznak, function () { pokazatPriznak(n); }, 'vtor'));
  Object.keys(TEKST.DEJSTVIYA).forEach(function (k) { p.append(knopkaDejstviya(n, k)); });
  return p;
}

// otmetkiSoobshcheniya: значок признака, итог действия, пульт и заметка под сообщением n
function otmetkiSoobshcheniya(n) {
  var m = C[n], o = otmetka(n), kuski = [];
  if (o.priznak && m.pomeha) { kuski.push(znachok(m.pomeha)); }
  if (o.dejstvie) { kuski = kuski.concat(itogDejstviya(m, o.dejstvie)); }
  if (!o.dejstvie && n === S.pokazano - 1) { kuski.push(pult(n)); }
  if (S.zametka && S.zametka.n === n) { kuski.push(Slova.sozdat('div', 'zametka', S.zametka.tekst)); }
  return kuski;
}

// --- действия учителя ---

// pokazatPriznak: признак сообщения n; у ловушки признака нет
function pokazatPriznak(n) {
  var m = C[n];
  if (m.pomeha) { otmetka(n).priznak = true; S.zametka = null; }
  if (!m.pomeha) { S.zametka = { n: n, tekst: D.lovushka }; }
  return zapomnit();
}

// nuzhnaZametka: какая заметка нужна, если действие не к месту (иначе '')
function nuzhnaZametka(m, klyuch) {
  var z = '';
  if (!m.pomeha && klyuch !== 'ok') { z = D.lovushka; }
  if (m.pomeha && klyuch === 'ok') { z = D.podumat; }
  return z;
}

// zakrepit: правило — над лентой и в чек-листе (без повторов)
function zakrepit(pravilo) {
  S.zakrep = pravilo;
  if (S.chekList.indexOf(pravilo) < 0) { S.chekList.push(pravilo); }
  return S;
}

// vybrat: действие модератора по сообщению n; не к месту — заметка, действие не ставится
function vybrat(n, klyuch) {
  var m = C[n], z = nuzhnaZametka(m, klyuch);
  S.zametka = z ? { n: n, tekst: z } : null;
  if (!z) { otmetka(n).dejstvie = klyuch; }
  if (!z && klyuch === 'pravilo') { zakrepit(m.pravilo); }
  if (!z && m.pomeha) { otmetka(n).priznak = true; }
  return zapomnit();
}

// razblokirovat: снять блокировку автора сообщения m — его сообщения снова в чате
function razblokirovat(m) {
  var n = C.indexOf(m);
  delete otmetka(n).dejstvie;
  S.zametka = null;
  return zapomnit();
}

// dalshe: следующее сообщение на доску
function dalshe() {
  if (S.pokazano < C.length) { S.pokazano += 1; S.zametka = null; }
  return zapomnit();
}

// vpisatPravilo: правило класса из поля — в чек-лист
function vpisatPravilo(e) {
  var pole = Slova.el('d-pravilo'), t = pole.value.trim();
  e.preventDefault();
  if (t && S.chekList.indexOf(t) < 0) { S.chekList.push(t); }
  pole.value = '';
  return zapomnit();
}

// --- верхний слой: показать всё ---

// kuskiSoobshcheniya: сообщение n с отметками; не дошло (блок, ограничение) — только серая строка
function kuskiSoobshcheniya(n) {
  var m = C[n], prichina = skryto(n), kuski = [sistema(prichina)];
  if (!prichina) { kuski = [samoSoobshchenie(n)].concat(otmetkiSoobshcheniya(n)); }
  return kuski;
}

// samoSoobshchenie: пузыри сообщения n; удалено модератором — серая строка
function samoSoobshchenie(n) {
  var m = C[n], kusok = sistema(podstavit(D.udalitSistema, m.kto));
  if (otmetka(n).dejstvie !== 'udalit') { kusok = soobshchenie(m.kto, tekstySoobshcheniya(m), (m.noch ? '🌙 ' : '') + m.vremya, m.noch ? 'noch' : ''); }
  return kusok;
}

// pokazatLentu: сообщения 0..pokazano-1 с отметками; лента прокручена вниз
function pokazatLentu() {
  var lenta = Slova.el('d-lenta');
  lenta.textContent = '';
  for (var n = 0; n < S.pokazano; n += 1) {
    kuskiSoobshcheniya(n).forEach(function (k) { lenta.append(k); });
  }
  if (S.pokazano === C.length) { lenta.append(sistema(D.konec)); }
  lenta.scrollTop = lenta.scrollHeight;
  return lenta;
}

// najdennyePriznaki: признаки, которые класс уже назвал (по порядку ключей)
function najdennyePriznaki() {
  var est = {};
  Object.keys(S.otmetki).forEach(function (n) { if (S.otmetki[n].priznak && C[n].pomeha) { est[C[n].pomeha] = true; } });
  var spisok = [];
  Object.keys(TEKST.PRIZNAKI).forEach(function (k) { if (est[k]) { spisok.push(k); } });
  return spisok;
}

// pokazatBok: признаки и чек-лист справа
function pokazatBok() {
  var u = Slova.el('d-priznaki'), ch = Slova.el('d-chek');
  u.textContent = ''; ch.textContent = '';
  najdennyePriznaki().forEach(function (k) { var li = Slova.sozdat('li', ''); li.append(znachok(k), ' ' + TEKST.PRIZNAKI[k].poyasnenie); u.append(li); });
  S.chekList.forEach(function (t) { ch.append(Slova.sozdat('li', '', t)); });
  return u;
}

// pokazat: лента, закреп, счёт, бок
function pokazat() {
  var z = Slova.el('d-zakrep');
  pokazatLentu(); pokazatBok();
  z.hidden = !S.zakrep; z.textContent = '📌 ' + S.zakrep;
  Slova.el('d-schet').textContent = S.pokazano + ' из ' + C.length;
  Slova.el('d-dalshe').disabled = S.pokazano >= C.length;
  return S;
}

// klyuchSamoproverki: окно с ключом части 2 листа
function klyuchSamoproverki(otkryt) {
  var spisok = Slova.el('d-okno-spisok');
  spisok.textContent = '';
  TEKST.LIST.samoproverka.repliki.forEach(function (r) { spisok.append(Slova.sozdat('li', '', r.kto + ': «' + r.tekst + '» — ' + r.klyuch)); });
  Slova.el('d-okno').hidden = !otkryt;
  return otkryt;
}

// klavisha: →, пробел, PageDown — следующее сообщение (не в поле ввода)
function klavisha(e) {
  var vPole = e.target && e.target.tagName === 'INPUT';
  if (!vPole && Slova.napravlenieKlavishi(e) === 1) { e.preventDefault(); dalshe(); }
  return vPole;
}

// postroit: состояние — в общее S; надписи и неизменные списки
function postroit(s) {
  S = s;
  Slova.el('d-nazvanie').textContent = TEKST.CHAT_NAZVANIE;
  ['dalshe', 'klyuch', 'vpisat', 'zakryt'].forEach(function (k) { Slova.el('d-' + k).textContent = D[k]; });
  Slova.el('d-shagi-z').textContent = D.shagi; Slova.el('d-priznaki-z').textContent = D.priznaki; Slova.el('d-chek-z').textContent = D.chekList;
  Slova.el('d-okno-z').textContent = D.klyuch; Slova.el('d-pravilo').placeholder = D.vpisatPodskazka;
  TEKST.SHAGI.forEach(function (t) { Slova.el('d-shagi').append(Slova.sozdat('li', '', t)); });
  Slova.el('d-lestnica-z').textContent = D.lestnica;
  TEKST.LESTNICA.forEach(function (t) { Slova.el('d-lestnica').append(Slova.sozdat('li', '', t)); });
  return S;
}

// knopki: кнопки, форма, клавиши
function knopki() {
  Slova.el('d-dalshe').addEventListener('click', dalshe);
  Slova.el('d-klyuch').addEventListener('click', function () { klyuchSamoproverki(true); });
  Slova.el('d-zakryt').addEventListener('click', function () { klyuchSamoproverki(false); });
  Slova.el('d-forma').addEventListener('submit', vpisatPravilo);
  document.addEventListener('keydown', klavisha);
  return S;
}

// zanovo: чат с начала — для следующего класса
function zanovo() {
  S = Slova.zanovo(TEKST.KLYUCH_DOSKI, novoeSostoyanie);
  pokazat();
  return S;
}

// tekushchij: на доске один экран
function tekushchij() {
  var id = 'chat';
  return id;
}

// menu: меню Ctrl+Alt+M — один экран и «начать чат заново»
function menu() {
  var m = { ekrany: [{ id: 'chat', nazvanie: TEKST.CHAT_NAZVANIE }], perejti: pokazat, tekushchij: tekushchij,
    sluzhebnoe: [{ nazvanie: D.zanovo, dejstvie: zanovo }] };
  return m;
}

S = Slova.zapustitPrilozhenie({
  klyuch: TEKST.KLYUCH_DOSKI, nachalnoe: novoeSostoyanie, goditsya: function (s) { return Array.isArray(s.chekList); },
  postroit: postroit, knopki: knopki, menu: menu, pokazat: pokazat
});
