/* ===== Рецепт рассеянного — приложение ученика =====
   ИИИБ, 2 класс, урок 13 «Работа с ошибками». Код «по-фортовски»: словарь маленьких слов,
   слои снизу вверх. Тексты и данные — tekst.js. ДРАКОН-лист — drakon-list.md рядом.
   Общие слова — lib/slova/slova.js (Slova.el, sozdat, knopka, napisat, zapustitPrilozhenie…).

   Состояние (localStorage):
   S = { ekran: 'pismo1',
         otkryto: { pismo1: true }, stroki: { pismo1: ['…'] }, nomera: { pismo2: [0, 2, 1, …] },
         gotovo: { pismo1: true }, chat: { pismo1: [['shef', '…']] },
         otmen: 0, sterNeTo: 0, otvet: '', otpravleno: false, golos: false,
         podpis: '', otneseno: false, nabl: 0, kopir: false, vyrez: false, teleg: false, pauza: false }
   В памяти страницы (не сохраняется): ISTORIYA — снимки для Ctrl + Z, PROMAHI — промахи набора.
*/
'use strict';

var KLYUCH = 'iiib-13-recept-v1';
var PAUZA_SEKUND = 30;
var S = null;
var ISTORIYA = {};
var PROMAHI = 0;

/* ---------- нижний слой: тексты, сравнение строк ---------- */

// norm: нормальная строка — маленькие буквы, ё как е, тире как дефис, без лишних пробелов и точки в конце
function norm(s) {
  var t = String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[—–]/g, '-');
  t = t.replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ').trim();
  return t.replace(/[.!?]+$/, '');
}

// rasstoyanie: расстояние — сколько букв поменять, чтобы из a вышло b (Левенштейн)
function rasstoyanie(a, b) {
  var stroka = [];
  for (var j = 0; j <= b.length; j++) { stroka.push(j); }
  for (var i = 1; i <= a.length; i++) { stroka = sleduyushchayaStroka(stroka, a[i - 1], b, i); }
  return stroka[b.length];
}

// sleduyushchayaStroka: следующая строка таблицы Левенштейна для буквy bukva
function sleduyushchayaStroka(pred, bukva, b, i) {
  var nov = [i];
  for (var j = 1; j <= b.length; j++) {
    nov.push(Math.min(pred[j] + 1, nov[j - 1] + 1, pred[j - 1] + (bukva === b[j - 1] ? 0 : 1)));
  }
  return nov;
}

// podstavit: подставить значения в шаблон реплики: {n} → 3
function podstavit(shablon, znacheniya) {
  var t = shablon;
  Object.keys(znacheniya).forEach(function (k) { t = t.split('{' + k + '}').join(znacheniya[k]); });
  return t;
}

// peremeshat: перемешать список (верный ответ — не всегда первый)
function peremeshat(spisok) {
  var kopiya = spisok.slice();
  for (var i = kopiya.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = kopiya[i];
    kopiya[i] = kopiya[j]; kopiya[j] = t;
  }
  return kopiya;
}

/* ---------- нижний слой: состояние ---------- */

// novoeSostoyanie: новое состояние — урок с самого начала
function novoeSostoyanie() {
  return { ekran: 'pismo1', otkryto: {}, stroki: {}, nomera: {}, gotovo: {}, chat: {},
    otmen: 0, sterNeTo: 0, otvet: '', otpravleno: false, golos: false,
    podpis: '', otneseno: false, nabl: 0, kopir: false, vyrez: false, teleg: false, pauza: false };
}

// sohranit: сохранить состояние в память браузера
function sohranit() {
  Slova.sohranit(KLYUCH, S);
  return S;
}

// pismo: письмо по id
function pismo(id) {
  var najdeno = TEKST.PISMA[0];
  TEKST.PISMA.forEach(function (p) { if (p.id === id) { najdeno = p; } });
  return najdeno;
}

// idPisem: id всех писем по порядку
function idPisem() {
  var ids = [];
  TEKST.PISMA.forEach(function (p) { ids.push(p.id); });
  return ids;
}

// idEkranovPisem: id экранов писем: e-pismo1, …
function idEkranovPisem() {
  var ids = [];
  idPisem().forEach(function (id) { ids.push('e-' + id); });
  return ids;
}

// vernyeStroki: строки письма в верном порядке и верном виде; nomera — откуда каждая
function vernyeStroki(id) {
  var P = pismo(id), v = { stroki: [], nomera: [] };
  P.stroki.forEach(function (s, k) {
    var i = P.poryadok ? s.mesto : k;
    v.stroki[i] = s.verno; v.nomera[i] = k;
  });
  return v;
}

// nachatStroki: строки письма с ошибками, как прислал рассеянный
function nachatStroki(id) {
  S.stroki[id] = []; S.nomera[id] = [];
  pismo(id).stroki.forEach(function (s, i) { S.stroki[id].push(s.oshibka); S.nomera[id].push(i); });
  return S.stroki[id];
}

/* ---------- средний слой: проверка строк ---------- */

// cel: цель — верный текст самой строки i (где бы она ни стояла)
function cel(id, i) {
  return pismo(id).stroki[S.nomera[id][i]].verno;
}

// slovaVerny: слова строки i совпадают с её верным текстом или вариантом takzhe (место не важно)
function slovaVerny(id, i) {
  var s = pismo(id).stroki[S.nomera[id][i]], t = norm(S.stroki[id][i]), da = t === norm(s.verno);
  (s.takzhe || []).forEach(function (v) { if (t === norm(v)) { da = true; } });
  return da;
}

// naMeste: строка i стоит на своём месте
function naMeste(id, i) {
  var s = pismo(id).stroki[S.nomera[id][i]];
  return !pismo(id).poryadok || s.mesto === i;
}

// sostoyanieStroki: 'verno' — всё верно, 'mesto' — слова верны, место нет, 'net' — есть ошибка
function sostoyanieStroki(id, i) {
  var sost = 'net';
  if (slovaVerny(id, i)) { sost = naMeste(id, i) ? 'verno' : 'mesto'; }
  return sost;
}

// skolkoVernyh: сколько строк письма верны целиком
function skolkoVernyh(id) {
  var n = 0;
  S.stroki[id].forEach(function (s, i) { if (sostoyanieStroki(id, i) === 'verno') { n++; } });
  return n;
}

// pervayaOshibka: номер первой неверной строки или -1
function pervayaOshibka(id) {
  var nomer = -1;
  S.stroki[id].forEach(function (s, i) { if (nomer < 0 && sostoyanieStroki(id, i) !== 'verno') { nomer = i; } });
  return nomer;
}

/* ---------- средний слой: Печкин на панели, экранная клавиатура ---------- */

// skazat: Печкин говорит реплику на панели (вслух — если включён 🔊)
function skazat(tekst) {
  return Slova.napisat('rech', tekst, { golos: S.golos, vstryahnut: true });
}

// schet: счёт на панели — верные строки текущего письма
function schet() {
  var id = S.ekran, t = '';
  if (S.otkryto[id]) { t = podstavit(TEKST.UI.schet, { a: skolkoVernyh(id), b: S.stroki[id].length }); }
  Slova.el('schet').textContent = t;
  return t;
}

// klavisha: клавиша экранной клавиатуры
function klavisha(b) {
  var k = Slova.sozdat('span', 'klavisha', b.toUpperCase());
  k.dataset.b = b;
  return k;
}

// narisovatKlaviaturu: экранная клавиатура ЙЦУКЕН — показывает нажатое
function narisovatKlaviaturu() {
  var kl = Slova.el('klaviatura');
  TEKST.RYADY.forEach(function (ryad) {
    var r = Slova.sozdat('div', 'ryad', '');
    ryad.forEach(function (b) { r.append(klavisha(b)); });
    kl.append(r);
  });
  return kl;
}

// zazhech: клавиша на миг становится нажатой
function zazhech(k) {
  k.classList.add('nazhata');
  setTimeout(function () { k.classList.remove('nazhata'); }, 220);
  return k;
}

// podsvetit: подсветить нажатую клавишу на миг
function podsvetit(b) {
  document.querySelectorAll('.klavisha').forEach(function (k) { if (k.dataset.b === b) { zazhech(k); } });
  return b;
}

// mercat: клавиши мемослова мерцают; пустое слово — мерцание гаснет
function mercat(slovo) {
  document.querySelectorAll('.klavisha').forEach(function (k) {
    k.classList.toggle('mercaet', slovo.toLowerCase().indexOf(k.dataset.b) >= 0);
  });
  return slovo;
}

// memoslovo: мемослово, в котором прячется буква
function memoslovo(b) {
  var najdeno = TEKST.MEMOSLOVA[0];
  TEKST.MEMOSLOVA.forEach(function (m) { if (m.slovo.indexOf(b.toUpperCase()) >= 0) { najdeno = m; } });
  return najdeno;
}

// podskazkaBukvy: Печкин подсказывает букву мемословом и мерцанием
function podskazkaBukvy(b) {
  var m = memoslovo(b);
  skazat(podstavit(TEKST.PECHKIN.podskazka, { b: b.toUpperCase(), slovo: m.slovo, ryad: m.ryad }));
  return mercat(m.slovo);
}

/* ---------- средний слой: чат ---------- */

// soobshchenie: реплика в ленте — имя и текст, свой цвет у персонажа
function soobshchenie(kto, tekst) {
  var d = Slova.sozdat('div', 'soobshchenie kto-' + kto, '');
  d.append(Slova.sozdat('b', 'imya', TEKST.KTO[kto] + ': '), document.createTextNode(tekst));
  return d;
}

// vLentu: добавить реплику в ленту письма (и в память)
function vLentu(id, kto, tekst, zapomnit) {
  var l = Slova.el('lenta-' + id);
  l.append(soobshchenie(kto, tekst));
  l.scrollTop = l.scrollHeight;
  if (zapomnit) { S.chat[id] = (S.chat[id] || []).concat([[kto, tekst]]); }
  return l;
}

// repliki: реплики персонажей в ленту одна за другой
function repliki(id, spisok) {
  spisok.forEach(function (r, i) {
    setTimeout(function () { vLentu(id, r[0], r[1], true); sohranit(); }, 600 * i);
  });
  return spisok.length;
}

// tutNeShoditsya: Печкин показывает первую неверную строку и мигает ею
function tutNeShoditsya(id) {
  var n = pervayaOshibka(id), sost = n >= 0 ? sostoyanieStroki(id, n) : 'verno';
  if (n < 0) { skazat(TEKST.PECHKIN.tutVse); }
  if (n >= 0) { skazat(podstavit(sost === 'mesto' ? TEKST.PECHKIN.tutMesto : TEKST.PECHKIN.tut, { n: n + 1 })); }
  if (n >= 0) { migat(id, n); }
  return n;
}

// migat: строка редактора мигает, чтобы её нашли глазами
function migat(id, n) {
  var stroka = document.querySelectorAll('#redaktor-' + id + ' .stroka')[n];
  if (stroka) { stroka.classList.remove('mig'); void stroka.offsetWidth; stroka.classList.add('mig'); }
  return stroka;
}

// vybratOtvet: ответ — строка или случайный из списка
function vybratOtvet(otvet) {
  var t = otvet;
  if (Array.isArray(otvet)) { t = otvet[Math.floor(Math.random() * otvet.length)]; }
  return t;
}

// otvetit: персонаж отвечает в ленте; Печкин — ещё и на панели
function otvetit(id, kto, otvet) {
  var t = vybratOtvet(otvet);
  if (kto === 'pechkin') { skazat(t); }
  setTimeout(function () { vLentu(id, kto, t, true); sohranit(); }, 400);
  return t;
}

// otvetKnopki: ответ на кнопку быстрой реплики; «Тут не сходится?» — Печкин ищет строку
function otvetKnopki(id, k) {
  vLentu(id, 'ya', k.tekst, true);
  if (k.otvet === 'tut') { tutNeShoditsya(id); }
  if (k.otvet !== 'tut') { otvetit(id, k.kto, k.otvet); }
  return sohranit();
}

// nachinaetsya: какое-то слово вопроса начинается с ключа
function nachinaetsya(slova, klyuch) {
  var est = false, kl = norm(klyuch);
  slova.forEach(function (s) { if (s && s.indexOf(kl) === 0) { est = true; } });
  return est;
}

// estKlyuch: в вопросе есть хоть один ключ записи k
function estKlyuch(k, slova) {
  var est = false;
  k.slova.forEach(function (kl) { if (nachinaetsya(slova, kl)) { est = true; } });
  return est;
}

// najtiKlyuch: ответ на свой вопрос по слову-ключу или null
function najtiKlyuch(vopros) {
  var slova = norm(vopros).replace(/[^а-яa-z0-9 ]/g, ' ').split(' '), najdeno = null;
  TEKST.KLYUCHI.forEach(function (k) { if (!najdeno && estKlyuch(k, slova)) { najdeno = k; } });
  return najdeno;
}

// sprosit: свой вопрос — в ленту; ответ по ключу, нет ключа — Печкин переспрашивает
function sprosit(id, vopros) {
  var v = String(vopros || '').trim(), k = najtiKlyuch(v);
  if (v) { vLentu(id, 'ya', v, true); }
  if (v && k) { otvetit(id, k.kto, k.otvet); }
  if (v && !k) { skazat(TEKST.PECHKIN.nePonyal); }
  return sohranit();
}

/* ---------- средний слой: редактор, отмена Ctrl + Z ---------- */

// snimok: снимок строк и порядка — для отмены
function snimok(id) {
  ISTORIYA[id] = ISTORIYA[id] || [];
  ISTORIYA[id].push({ stroki: S.stroki[id].slice(), nomera: S.nomera[id].slice() });
  return ISTORIYA[id].length;
}

// otmenit: Ctrl + Z — вернуть последний снимок (своя отмена, не браузерная)
function otmenit(id) {
  var s = (ISTORIYA[id] || []).pop();
  if (s) { s.izmenena = izmenennayaStroka(S.stroki[id], s.stroki); }
  if (s) { S.stroki[id] = s.stroki; S.nomera[id] = s.nomera; S.otmen++; skazat(TEKST.PECHKIN.otmena); }
  if (s) { narisovatRedaktor(id); fokusStroki(id, s.izmenena); proveritPismo(id); }
  return !!s;
}

// izmenennayaStroka: номер первой строки, которая отличается в двух снимках (нет — 0)
function izmenennayaStroka(a, b) {
  var n = -1;
  a.forEach(function (t, i) { if (n < 0 && t !== b[i]) { n = i; } });
  return Math.max(n, 0);
}

// fokusStroki: курсор — в конец строки n, чтобы править дальше
function fokusStroki(id, n) {
  var pole = document.querySelectorAll('#redaktor-' + id + ' .stroka-pole')[n];
  if (pole) { pole.focus(); pole.setSelectionRange(pole.value.length, pole.value.length); }
  return pole;
}

// otmetitStroku: цвет строки по её состоянию
function otmetitStroku(id, i, uzel) {
  var sost = sostoyanieStroki(id, i);
  uzel.classList.toggle('verno', sost === 'verno');
  uzel.classList.toggle('ne-mesto', sost === 'mesto');
  return sost;
}

// sterNeTo: стёр не то — расстояние до цели выросло при стирании
function sterNeTo(id, i, bylo, tip) {
  var stalo = rasstoyanie(norm(S.stroki[id][i]), norm(cel(id, i)));
  var huzhe = /^delete/.test(tip) && stalo > rasstoyanie(norm(bylo), norm(cel(id, i)));
  if (huzhe) { S.sterNeTo++; skazat(S.sterNeTo < 3 ? TEKST.PECHKIN.sterNeTo : TEKST.PECHKIN.sterNeToEshche); }
  return huzhe;
}

// shutkaStroki: шутка Печкина на этот вариант строки или ''
function shutkaStroki(id, i, tekst) {
  var najdeno = '';
  (pismo(id).stroki[S.nomera[id][i]].shutki || []).forEach(function (sh) { if (norm(sh.tekst) === norm(tekst)) { najdeno = sh.otvet; } });
  return najdeno;
}

// rechVernoj: строка стала верной — шутка Печкина в чате, иначе «позеленела» или «и так верная»
function rechVernoj(id, i, tekst) {
  var shutka = shutkaStroki(id, i, tekst), bezOshibki = pismo(id).stroki[S.nomera[id][i]].oshibka === tekst;
  if (shutka) { otvetit(id, 'pechkin', shutka); }
  if (!shutka) { skazat(bezOshibki ? TEKST.PECHKIN.netOshibki : TEKST.PECHKIN.zelenaya); }
  return shutka;
}

// vvod: ученик поменял строку i — запомнить, отметить, проверить письмо
function vvod(id, i, pole, uzel, e) {
  var bylo = S.stroki[id][i];
  S.stroki[id][i] = pole.value;
  var sterNe = sterNeTo(id, i, bylo, e.inputType || '');
  var sost = otmetitStroku(id, i, uzel);
  if (!sterNe && sost === 'verno') { rechVernoj(id, i, pole.value); }
  if (!sterNe && sost === 'mesto') { skazat(TEKST.PECHKIN.neMesto); }
  return proveritPismo(id);
}

// sdvinut: стрелка ▲ ▼ — строка i меняется местами с соседней
function sdvinut(id, i, kuda) {
  var j = i + kuda, st = S.stroki[id], nm = S.nomera[id];
  if (j >= 0 && j < st.length) {
    snimok(id);
    var t = st[i]; st[i] = st[j]; st[j] = t;
    t = nm[i]; nm[i] = nm[j]; nm[j] = t;
    narisovatRedaktor(id); proveritPismo(id);
  }
  return j;
}

// strelki: кнопки ▲ ▼ у строки (только в письме с порядком)
function strelki(id, i) {
  var b = Slova.sozdat('span', 'strelki', '');
  b.append(Slova.knopka('▲', function () { sdvinut(id, i, -1); }, 'strelka'),
    Slova.knopka('▼', function () { sdvinut(id, i, 1); }, 'strelka'));
  return b;
}

// stroka: строка редактора — номер, поле, стрелки
function stroka(id, i) {
  var uzel = Slova.sozdat('div', 'stroka', ''), pole = Slova.sozdat('input', 'stroka-pole', '');
  pole.type = 'text'; pole.value = S.stroki[id][i]; pole.spellcheck = false; pole.autocomplete = 'off';
  pole.addEventListener('beforeinput', function () { snimok(id); });
  pole.addEventListener('input', function (e) { vvod(id, i, pole, uzel, e); });
  uzel.append(Slova.sozdat('span', 'nomer', String(i + 1)), pole);
  if (pismo(id).poryadok) { uzel.append(strelki(id, i)); }
  otmetitStroku(id, i, uzel);
  return uzel;
}

// narisovatRedaktor: все строки письма заново
function narisovatRedaktor(id) {
  var r = Slova.el('redaktor-' + id);
  r.textContent = '';
  S.stroki[id].forEach(function (s, i) { r.append(stroka(id, i)); });
  return r;
}

/* ---------- средний слой: готовность письма ---------- */

// vseVerno: все строки письма верны
function vseVerno(id) {
  return skolkoVernyh(id) === S.stroki[id].length;
}

// proveritPismo: письмо исправлено? В письме 1 нужна хотя бы одна отмена Ctrl + Z руками
function proveritPismo(id) {
  var gotovo = vseVerno(id) && (id !== 'pismo1' || S.otmen > 0);
  if (vseVerno(id) && !gotovo) { skazat(TEKST.PECHKIN.nuzhnaOtmena); }
  if (gotovo && !S.gotovo[id]) { pismoIspravleno(id); }
  schet(); sohranit();
  return gotovo;
}

// pismoIspravleno: письмо исправлено — благодарность, «Дальше» или ответ рассеянному
function pismoIspravleno(id) {
  S.gotovo[id] = true;
  if (id === 'pismo3') { repliki(id, [['rasseyannyj', pismo(id).vopros]]); }
  if (id !== 'pismo3' && id !== 'pismo4') { repliki(id, pismo(id).gotovo); }
  skazat(rechPosle(id));
  pokazatKonec(id);
  return id;
}

// rechPosle: что говорит Печкин, когда письмо исправлено
function rechPosle(id) {
  var r = { pismo3: TEKST.PECHKIN.vopros, pismo4: TEKST.PECHKIN.podpis };
  return r[id] || TEKST.PECHKIN.pismoGotovo;
}

// pokazatKonec: показать то, что открывается после исправления письма
function pokazatKonec(id) {
  var gotovo = !!S.gotovo[id], dalshe = gotovo && id !== 'pismo4' && (id !== 'pismo3' || S.otpravleno);
  Slova.el('dalshe-' + id).hidden = !dalshe;
  if (id === 'pismo2') { Slova.el('nabl-' + id).hidden = !gotovo; }
  if (id === 'pismo3') { Slova.el('otvet-blok').hidden = !gotovo; }
  if (id === 'pismo4') { Slova.el('podpis-blok').hidden = !gotovo; }
  return gotovo;
}

/* ---------- средний слой: ответ рассеянному (письмо 3) — набор без вставки ---------- */

// bukvaVerna: буква на месте i ответа верна
function bukvaVerna(nabrano, i) {
  return norm(nabrano[i]) === norm(TEKST.PISMA[2].otvet[i]) || nabrano[i] === TEKST.PISMA[2].otvet[i];
}

// vernoeNachalo: сколько первых букв набрано верно
function vernoeNachalo(nabrano) {
  var n = 0;
  while (n < nabrano.length && bukvaVerna(nabrano, n)) { n++; }
  return n;
}

// nabor: ученик набирает ответ — промахи, подсказка мемословом, кнопка «Отправить»
function nabor(pole) {
  var t = pole.value, n = vernoeNachalo(t), nuzhna = TEKST.PISMA[2].otvet[n] || '';
  if (n < t.length) { PROMAHI++; }
  if (n === t.length) { PROMAHI = 0; mercat(''); }
  if (PROMAHI >= 2 && /[а-яё]/i.test(nuzhna)) { podskazkaBukvy(nuzhna); }
  S.otvet = t;
  var gotov = norm(t) === norm(TEKST.PISMA[2].otvet);
  if (gotov && Slova.el('k-otpravit').hidden) { skazat(TEKST.PECHKIN.nabrano); }
  Slova.el('k-otpravit').hidden = !gotov;
  return sohranit();
}

// zapretVstavki: вставку и перетаскивание в поле ответа — нельзя, Печкин следит
function zapretVstavki(pole) {
  ['paste', 'drop'].forEach(function (sob) {
    pole.addEventListener(sob, function (e) { e.preventDefault(); skazat(TEKST.PECHKIN.vstavka); });
  });
  return pole;
}

// otpravit: ответ уходит рассеянному — дальше конверт
function otpravit() {
  S.otpravleno = true;
  vLentu('pismo3', 'ya', S.otvet, true);
  repliki('pismo3', TEKST.PISMA[2].gotovo);
  Slova.el('k-otpravit').hidden = true;
  skazat(TEKST.PECHKIN.otpravleno);
  pokazatKonec('pismo3');
  return sohranit();
}

/* ---------- средний слой: подпись на конверте (экран 4) ---------- */

// podpisVerna: подпись — хотя бы две русские буквы
function podpisVerna(t) {
  return /[а-яё].*[а-яё]/i.test(t);
}

// podpisat: ученик пишет имя — кнопка «Отдать Печкину»
function podpisat(pole) {
  var da = podpisVerna(pole.value), k = Slova.el('k-otdat');
  if (da && k.hidden) { skazat(TEKST.PECHKIN.podpisDa); }
  S.podpis = pole.value;
  k.hidden = !da;
  return sohranit();
}

// otdat: конверт — Печкину; благодарности и финал
function otdat() {
  S.otneseno = true;
  Slova.el('k-otdat').hidden = true;
  repliki('pismo4', pismo('pismo4').gotovo);
  setTimeout(pokazatFinal, 2000);
  return sohranit();
}

// blokPodpisi: подпись именем без вставки (только конверт)
function blokPodpisi() {
  var b = Slova.sozdat('div', 'otvet-blok', ''), pole = Slova.sozdat('input', 'otvet-pole', '');
  b.id = 'podpis-blok'; b.hidden = true; pole.id = 'podpis-pole'; pole.autocomplete = 'off'; pole.spellcheck = false;
  pole.addEventListener('input', function () { podpisat(pole); });
  zapretVstavki(pole);
  var k = Slova.knopka(TEKST.UI.otdat, otdat, 'glav'); k.id = 'k-otdat'; k.hidden = true;
  b.append(Slova.sozdat('p', 'obrazec', pismo('pismo4').podpis), pole, k);
  return b;
}

/* ---------- верхний слой: экран письма ---------- */

// konvert: конверт до открытия письма
function konvert(P) {
  var k = Slova.sozdat('div', 'konvert', '');
  k.id = 'konvert-' + P.id;
  k.append(Slova.sozdat('span', 'konvert-znak', '✉'), Slova.sozdat('p', 'konvert-tekst', P.konvert),
    Slova.knopka(TEKST.UI.otkryt, function () { otkrytPismo(P.id); }, 'glav'));
  if (P.id === 'pismo1') { k.append(Slova.knopka(TEKST.UI.novaya, novayaSmena, 'tihaya')); }
  return k;
}

// blokChata: лента, быстрые реплики, свой вопрос
function blokChata(P) {
  var c = Slova.sozdat('div', 'chat', ''), knopki = Slova.sozdat('div', 'bystrye', '');
  var forma = Slova.sozdat('form', 'svoj', ''), pole = Slova.sozdat('input', 'svoj-pole', '');
  pole.placeholder = TEKST.UI.svoj; pole.autocomplete = 'off';
  forma.append(pole, Slova.sozdat('button', 'glav malaya', TEKST.UI.sprosit));
  forma.addEventListener('submit', function (e) { e.preventDefault(); sprosit(P.id, pole.value); pole.value = ''; });
  P.knopki.forEach(function (k) { knopki.append(Slova.knopka(k.tekst, function () { otvetKnopki(P.id, k); }, 'bystraya kto-' + k.kto)); });
  var lenta = Slova.sozdat('div', 'lenta', ''); lenta.id = 'lenta-' + P.id;
  c.append(Slova.sozdat('h3', '', TEKST.UI.lenta), lenta, knopki, forma);
  return c;
}

// blokOtveta: ответ рассеянному набором (только письмо 3)
function blokOtveta() {
  var b = Slova.sozdat('div', 'otvet-blok', ''), pole = Slova.sozdat('input', 'otvet-pole', '');
  b.id = 'otvet-blok'; b.hidden = true; pole.id = 'otvet-pole'; pole.autocomplete = 'off'; pole.spellcheck = false;
  pole.addEventListener('input', function () { nabor(pole); });
  zapretVstavki(pole);
  var k = Slova.knopka(TEKST.UI.otpravit, otpravit, 'glav'); k.id = 'k-otpravit'; k.hidden = true;
  b.append(Slova.sozdat('p', 'obrazec', TEKST.UI.obrazec + ' ' + TEKST.PISMA[2].otvet), pole, k);
  return b;
}

// knopkiKonca: «Дальше» и ★ наблюдение — скрыты, пока письмо не исправлено
function knopkiKonca(P) {
  var b = Slova.sozdat('div', 'konec', '');
  var d = Slova.knopka(TEKST.UI.dalshe, function () { dalshe(P.id); }, 'glav'); d.id = 'dalshe-' + P.id; d.hidden = true;
  b.append(d);
  if (P.id === 'pismo2') {
    var n = Slova.knopka(TEKST.UI.nablyudenie, otkrytNablyudenie, 'tihaya zvezda'); n.id = 'nabl-' + P.id; n.hidden = true;
    b.append(n);
  }
  return b;
}

// rabota: рабочая часть письма — редактор слева, чат справа
function rabota(P) {
  var r = Slova.sozdat('div', 'rabota', ''), levo = Slova.sozdat('div', 'levo', '');
  r.id = 'rabota-' + P.id; r.hidden = true;
  var red = Slova.sozdat('div', 'redaktor', ''); red.id = 'redaktor-' + P.id;
  levo.append(Slova.sozdat('h2', '', P.zagolovok), red);
  if (P.id === 'pismo3') { levo.append(blokOtveta()); }
  if (P.id === 'pismo4') { levo.append(blokPodpisi()); }
  levo.append(knopkiKonca(P));
  r.append(levo, blokChata(P));
  return r;
}

// ekranPisma: экран письма — конверт и рабочая часть
function ekranPisma(P) {
  var e = Slova.sozdat('section', 'ekran', '');
  e.id = 'e-' + P.id; e.hidden = true;
  e.append(konvert(P), rabota(P));
  return e;
}

// otkrytPismo: открыть письмо — строки, лента, первые реплики
function otkrytPismo(id) {
  S.otkryto[id] = true;
  nachatStroki(id);
  pokazatPismo(id);
  repliki(id, pismo(id).nachalo);
  skazat({ pismo1: TEKST.PECHKIN.otkryto, pismo2: TEKST.PECHKIN.pismo2, pismo3: TEKST.PECHKIN.pismo3, pismo4: TEKST.PECHKIN.pismo4 }[id]);
  return sohranit();
}

// pokazatPismo: конверт или рабочая часть — по состоянию; лента — из памяти
function pokazatPismo(id) {
  var otkryto = !!S.otkryto[id];
  Slova.el('konvert-' + id).hidden = otkryto;
  Slova.el('rabota-' + id).hidden = !otkryto;
  Slova.el('lenta-' + id).textContent = '';
  (S.chat[id] || []).forEach(function (r) { vLentu(id, r[0], r[1], false); });
  if (otkryto) { narisovatRedaktor(id); pokazatKonec(id); }
  return otkryto;
}

// pokazatEkran: показать письмо id
function pokazatEkran(id) {
  S.ekran = id;
  Slova.pokazatOdin(idEkranovPisem(), 'e-' + id);
  pokazatPismo(id);
  if (id === 'pismo3') { Slova.el('otvet-pole').value = S.otvet; nabor(Slova.el('otvet-pole')); }
  if (id === 'pismo3' && S.otpravleno) { Slova.el('k-otpravit').hidden = true; }
  if (id === 'pismo4') { Slova.el('podpis-pole').value = S.podpis; Slova.el('k-otdat').hidden = S.otneseno || !podpisVerna(S.podpis); }
  schet();
  return sohranit();
}

// dalshe: следующее письмо; после письма 1 — микропауза
function dalshe(id) {
  var sled = idPisem()[idPisem().indexOf(id) + 1];
  if (id === 'pismo1' && !S.pauza) { mikropauza(sled); }
  if (id !== 'pismo1' || S.pauza) { pokazatEkran(sled); skazat(TEKST.PECHKIN.privet); }
  return sled;
}

/* ---------- верхний слой: слои поверх экрана ---------- */

// tikPauzy: тик паузы — секунды и кнопка в конце
function tikPauzy(ostalos, sled) {
  Slova.el('pauza-vremya').textContent = ostalos > 0 ? ostalos + ' с' : '';
  Slova.el('k-pauza-dalshe').hidden = ostalos > 0;
  if (ostalos > 0) { setTimeout(function () { tikPauzy(ostalos - 1, sled); }, 1000); }
  return ostalos;
}

// mikropauza: глаза отдыхают 30 секунд, потом — письмо 2
function mikropauza(sled) {
  Slova.el('sloj-pauza').hidden = false;
  Slova.el('pauza-tekst').textContent = TEKST.UI.pauza;
  Slova.el('k-pauza-dalshe').textContent = TEKST.UI.pauzaDalshe;
  skazat(TEKST.PECHKIN.pauza);
  tikPauzy(PAUZA_SEKUND, sled);
  Slova.el('k-pauza-dalshe').onclick = function () {
    S.pauza = true; Slova.el('sloj-pauza').hidden = true; pokazatEkran(sled); skazat(TEKST.PECHKIN.privet);
  };
  return sled;
}

// voprosNablyudeniya: ★ следующий вопрос Печкина; вопросы кончились — слой закрыт
function voprosNablyudeniya() {
  var q = TEKST.NABLYUDENIE[S.nabl], v = Slova.el('nabl-varianty');
  v.textContent = '';
  if (!q) { Slova.el('sloj-nablyudenie').hidden = true; skazat(TEKST.PECHKIN.bonusDa); }
  if (q) { Slova.el('nabl-vopros').textContent = q.vopros; }
  if (q) { knopkiVariantov(q, v); }
  return q;
}

// knopkiVariantov: ★ варианты ответа вперемешку
function knopkiVariantov(q, v) {
  peremeshat(q.varianty).forEach(function (t) {
    v.append(Slova.knopka(t, function () { otvetNablyudeniya(t === q.varianty[0]); }, 'variant'));
  });
  return v;
}

// otvetNablyudeniya: верно — следующий вопрос, нет — Печкин просит перечитать
function otvetNablyudeniya(verno) {
  skazat(verno ? TEKST.PECHKIN.nablyudenieDa : TEKST.PECHKIN.nablyudenieNet);
  if (verno) { S.nabl++; sohranit(); setTimeout(voprosNablyudeniya, 700); }
  return verno;
}

// otkrytNablyudenie: ★ тайное наблюдение Печкина
function otkrytNablyudenie() {
  S.nabl = S.nabl >= TEKST.NABLYUDENIE.length ? 0 : S.nabl;
  Slova.el('sloj-nablyudenie').hidden = false;
  skazat(TEKST.PECHKIN.nablyudenie);
  return voprosNablyudeniya();
}

// bonusKopir: ★ три «Оладьи» в поле — Ctrl + C, Ctrl + V
function bonusKopir(pole) {
  var tri = (norm(pole.value).match(/оладьи/g) || []).length >= 3;
  if (tri && !S.kopir) { S.kopir = true; skazat(TEKST.PECHKIN.bonusDa); pole.classList.add('verno'); sohranit(); }
  return tri;
}

// bonusVyrez: ★ «Оладьи готовы» — Ctrl + X, Ctrl + V
function bonusVyrez(pole) {
  var da = norm(pole.value) === 'оладьи готовы';
  if (da && !S.vyrez) { S.vyrez = true; skazat(TEKST.PECHKIN.bonusDa); pole.classList.add('verno'); sohranit(); }
  return da;
}

// bonusTeleg: ★ телеграмма — пробелы расставлены верно
function bonusTeleg(pole) {
  var da = norm(pole.value) === norm(TEKST.TELEGRAMMA.verno);
  if (da && !S.teleg) { S.teleg = true; skazat(TEKST.TELEGRAMMA.da); pole.classList.add('verno'); sohranit(); }
  return da;
}

// pokazatFinal: финал — тон по скрытому счётчику и полочка для быстрых
function pokazatFinal() {
  Slova.el('sloj-final').hidden = false;
  Slova.el('final-tekst').textContent = TEKST.PECHKIN.final;
  Slova.el('final-ton').textContent = S.sterNeTo < 3 ? TEKST.PECHKIN.tonMalo : TEKST.PECHKIN.tonMnogo;
  skazat(TEKST.PECHKIN.kopirovat);
  return sohranit();
}

// podpisiFinala: подписи и поля полочки
function podpisiFinala() {
  Slova.el('polochka-zagolovok').textContent = TEKST.UI.polochka;
  Slova.el('kopir-zadanie').textContent = TEKST.UI.kopirovatZadanie;
  Slova.el('vyrez-zadanie').textContent = TEKST.UI.vyrezatZadanie;
  Slova.el('kopir-pole').value = TEKST.UI.kopirovatNachalo;
  Slova.el('vyrez-pole').value = TEKST.UI.vyrezatNachalo;
  Slova.el('teleg-zagolovok').textContent = TEKST.TELEGRAMMA.knopka;
  Slova.el('teleg-zadanie').textContent = TEKST.TELEGRAMMA.zadanie;
  Slova.el('teleg-pole').value = TEKST.TELEGRAMMA.nachalo;
  Slova.el('k-novaya-final').textContent = TEKST.UI.novaya;
  return true;
}

/* ---------- верхний слой: клавиши, голос, новая смена ---------- */

// nazhatie: клавиша — подсветка, латиница, Ctrl + Z в редакторе
function nazhatie(e) {
  var b = String(e.key || '').toLowerCase(), vRedaktore = !!(e.target.closest && e.target.closest('.redaktor'));
  if (/^[а-яё]$/.test(b)) { podsvetit(b); }
  if (!e.ctrlKey && !e.altKey && /^[a-z]$/.test(b) && e.target.tagName === 'INPUT') { skazat(TEKST.PECHKIN.latinica); }
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyZ' && vRedaktore) { e.preventDefault(); otmenit(S.ekran); }
  return b;
}

// pereklyuchitGolos: 🔊 — Печкин говорит вслух или молчит (по умолчанию молчит)
function pereklyuchitGolos() {
  S.golos = !S.golos;
  var k = Slova.el('k-golos');
  k.textContent = S.golos ? '🔊' : '🔇'; k.setAttribute('aria-pressed', String(S.golos));
  skazat(S.golos ? TEKST.PECHKIN.golosVkl : TEKST.PECHKIN.golosVykl);
  return sohranit();
}

// novayaSmena: всё с начала для следующей пары
function novayaSmena() {
  S = Slova.zanovo(KLYUCH, novoeSostoyanie);
  ISTORIYA = {}; PROMAHI = 0;
  ['sloj-final', 'sloj-pauza', 'sloj-nablyudenie'].forEach(function (id) { Slova.el(id).hidden = true; });
  podpisiFinala();
  pokazatEkran('pismo1');
  return skazat(TEKST.PECHKIN.privet);
}

/* ---------- верхний слой: запуск ---------- */

// zapolnitPismo: письмо p — открыто и исправлено
function zapolnitPismo(p) {
  var v = vernyeStroki(p);
  S.otkryto[p] = true; S.gotovo[p] = true;
  S.stroki[p] = v.stroki; S.nomera[p] = v.nomera;
  if (p === 'pismo3') { S.otpravleno = true; S.otvet = TEKST.PISMA[2].otvet; }
  return p;
}

// zapolnitDo: меню Ctrl+Alt+M — письма до id считаются исправленными
function zapolnitDo(id) {
  idPisem().slice(0, idPisem().indexOf(id)).forEach(zapolnitPismo);
  S.otmen = Math.max(S.otmen, 1); S.pauza = true;
  return sohranit();
}

// postroitVse: экраны писем, клавиатура, подписи
function postroitVse() {
  var m = Slova.el('ekrany');
  TEKST.PISMA.forEach(function (P) { m.append(ekranPisma(P)); });
  narisovatKlaviaturu();
  podpisiFinala();
  return m;
}

// privyazatKnopki: клавиши, голос, поля полочки, новая смена в финале
function privyazatKnopki() {
  document.addEventListener('keydown', nazhatie);
  Slova.el('k-golos').addEventListener('click', pereklyuchitGolos);
  Slova.el('k-golos').textContent = S.golos ? '🔊' : '🔇';
  Slova.el('k-nabl-zakryt').addEventListener('click', function () { Slova.el('sloj-nablyudenie').hidden = true; });
  Slova.el('kopir-pole').addEventListener('input', function (e) { bonusKopir(e.target); });
  Slova.el('vyrez-pole').addEventListener('input', function (e) { bonusVyrez(e.target); });
  Slova.el('teleg-pole').addEventListener('input', function (e) { bonusTeleg(e.target); });
  Slova.el('k-novaya-final').addEventListener('click', novayaSmena);
  return true;
}

// menu: меню Ctrl+Alt+M — письма с заполнением пропущенных
function menu() {
  var m = { ekrany: [], perejti: pokazatEkran, tekushchij: tekushchij, zapolnit: {} };
  TEKST.PISMA.forEach(function (P) {
    m.ekrany.push({ id: P.id, nazvanie: P.zagolovok });
    m.zapolnit[P.id] = zapolnitDo.bind(null, P.id);
  });
  return m;
}

// tekushchij: открытое письмо — для меню
function tekushchij() {
  return S.ekran;
}

// goditsya: сохранённое состояние подходит этому уроку
function goditsya(s) {
  return !!s.ekran && !!s.stroki;
}

// nachat: запуск урока
function nachat() {
  S = Slova.zapustitPrilozhenie({
    klyuch: KLYUCH, nachalnoe: novoeSostoyanie, goditsya: goditsya,
    postroit: postroitVse, knopki: function (s) { S = s; privyazatKnopki(); }, menu: menu,
    pokazat: function (s) { S = s; pokazatEkran(s.ekran); skazat(S.otneseno ? TEKST.PECHKIN.final : TEKST.PECHKIN.privet); }
  });
  if (S.otneseno) { pokazatFinal(); }
  return S;
}

nachat();
