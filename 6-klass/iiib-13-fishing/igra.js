/* ===== «Кира просит помощи»: новелла в мессенджере, три ключа, три чек-поинта, концовка по счётчику =====
   Код по-фортовски. Общие слова — lib/slova/slova.js; тексты — tekst.js; ДРАКОН-лист — drakon-list-kod.md.
   Состояние S: {ekran, imya, pol 'm'|'zh', tema, scena, shag — сколько реплик сцены показано,
                 lenta [{kto, tekst, vlozhenie?, ssylka?}], chp {1,2,3: null|true(ошибка)|false},
                 klyuchi {1,2,3: true}, ugnan, voprosZadan, master {shag, gotovo}, poryadok {scena: [номера]},
                 sova [{vopros, otvet}], adresa {номер: true}} */
(function () {
'use strict';
var T = window.TEKST, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;
var PORYADOK = ['zavyazka', 'pismo', 'molchanie', 'vozvrat', 'golosovoe', 'razoblachenie', 'k_uchitelyu'];
var SO_SOVOJ = ['chat', 'pochta', 'masterskaya', 'sajt'];
var S = null;
/* доставка реплик: одна за раз; новая сначала досылает старую (nomer — чья очередь) */
var dostavka = { nomer: 0, ostatok: [], posle: null, kazhdaya: null };

/* ===== Нижний слой: состояние, род, ключи ===== */

// novoeSostoyanie: начало смены
function novoeSostoyanie() {
  var s = { ekran: 'vhod', imya: '', pol: 'm', tema: 'svetlaya', scena: 'zavyazka', shag: 0, lenta: [],
    chp: { 1: null, 2: null, 3: null }, klyuchi: {}, ugnan: false, voprosZadan: false,
    master: { shag: 0, gotovo: false }, poryadok: {}, sova: [], adresa: {} };
  return s;
}

// sohranit: состояние урока в память браузера
function sohranit() {
  Slova.sohranit(T.klyuch, S);
  return S;
}

// RODA: метка рода «{м|ж}» в тексте
var RODA = /\{([^|}]*)\|([^}]*)\}/g;

// rod: подставить имя и нужную форму слова «говорил{|а}» по полу игрока
function rod(tekst) {
  var zamena = S.pol === 'zh' ? '$2' : '$1';
  var s = String(tekst).replace(RODA, zamena);
  s = s.replace(/\{imya\}/g, S.imya || 'друг');
  return s;
}

// normalizovat: ответ без пробелов, заглавными, Ё как Е
function normalizovat(tekst) {
  var s = String(tekst || '').replace(/\s+/g, '').toUpperCase().replace(/Ё/g, 'Е');
  return s;
}

// peremeshat: номера 0..n-1 в случайном порядке
function peremeshat(n) {
  var nomera = [];
  for (var i = 0; i < n; i++) { nomera.push(i); }
  for (var j = n - 1; j > 0; j--) {
    var k = Math.floor(Math.random() * (j + 1));
    var t = nomera[j]; nomera[j] = nomera[k]; nomera[k] = t;
  }
  return nomera;
}

// poryadokVariantov: порядок кнопок выбора для места; один раз за смену
function poryadokVariantov(mesto, n) {
  if (!S.poryadok[mesto]) { S.poryadok[mesto] = peremeshat(n); }
  return S.poryadok[mesto];
}

// chisloOshibok: сколько дверей игрок открыл мошеннице
function chisloOshibok() {
  var n = 0;
  [1, 2, 3].forEach(function (i) { if (S.chp[i] === true) { n++; } });
  return n;
}

/* ===== Экраны ===== */

// shkala: ход урока в шапке
function shkala(id) {
  var d = el('shkala'), nomer = Slova.idEkranov(T.ekrany).indexOf(id);
  d.innerHTML = '';
  T.ekrany.forEach(function (e, i) {
    var klass = i < nomer ? 'proshel' : (i === nomer ? 'tek' : '');
    d.appendChild(sozdat('span', klass, String(i + 1)));
  });
  return d;
}

// pokazatSovu: панель Совы — только на рабочих экранах
function pokazatSovu(id) {
  var nuzhna = SO_SOVOJ.indexOf(id) >= 0;
  el('sova').hidden = !nuzhna;
  el('stol').classList.toggle('bez-sovy', !nuzhna);
  return nuzhna;
}

// RISOVATELI: что дорисовать при показе экрана
var RISOVATELI = {
  vhod: function () { narisovatVhod(); },
  chat: function () { narisovatChat(); },
  pochta: function () { narisovatPochtu(); },
  masterskaya: function () { narisovatMasterskuyu(); },
  sajt: function () { narisovatSajt(); },
  final: function () { narisovatFinal(); }
};

// pokazatEkran: открыть экран урока и запомнить его
function pokazatEkran(id) {
  S.ekran = id;
  Slova.pokazatOdin(Slova.idEkranov(T.ekrany), id);
  shkala(id); pokazatSovu(id); pokazatUgon();
  RISOVATELI[id]();
  sohranit();
  return id;
}

// pokazatUgon: баннер «аккаунт угнан», если игрок попался
function pokazatUgon() {
  var b = el('banner-ugon');
  b.hidden = !S.ugnan;
  b.textContent = rod(T.ugon.banner);
  return S.ugnan;
}

// vklyuchitUgon: мягко включить режим «аккаунт угнан» (П-26)
function vklyuchitUgon() {
  S.ugnan = true;
  pokazatUgon();
  skazatSove(rod(T.ugon.pojman));
  return S.ugnan;
}

/* ===== Вход ===== */

// narisovatVhod: заставка, правила, имя и пол
function narisovatVhod() {
  el('vhod-zagolovok').textContent = T.vhod.zagolovok;
  el('vhod-podzagolovok').textContent = T.vhod.podzagolovok;
  el('vhod-pravila').innerHTML = '';
  T.vhod.pravila.forEach(function (p) { el('vhod-pravila').appendChild(sozdat('li', '', p)); });
  el('vhod-imya-vopros').textContent = T.vhod.imya;
  el('vhod-pol-vopros').textContent = T.vhod.pol;
  el('vhod-imya').value = S.imya;
  otmetitPol();
  return true;
}

// otmetitPol: подсветить выбранный пол
function otmetitPol() {
  el('pol-m').classList.toggle('vybran', S.pol === 'm');
  el('pol-zh').classList.toggle('vybran', S.pol === 'zh');
  return S.pol;
}

// vojtiVChat: принять имя и открыть мессенджер
function vojtiVChat() {
  var imya = el('vhod-imya').value.trim();
  var mozhno = imya.length > 0;
  if (!mozhno) { el('vhod-imya').focus(); }
  if (mozhno) { S.imya = imya; privetSovy(); pokazatEkran('chat'); }
  return mozhno;
}

// novayaSmena: стереть прогресс на этом ноутбуке
function novayaSmena() {
  var tema = S.tema;
  S = Slova.zanovo(T.klyuch, novoeSostoyanie);
  S.tema = tema;
  narisovatSovu();
  pokazatEkran('vhod');
  return S;
}

/* ===== Чат: лента и доставка реплик ===== */

// replikiSceny: реплики сцены; у голосового — начало по тому, вошёл ли игрок на сайт
function replikiSceny(id) {
  var sc = T.sceny[id];
  var nachalo = [];
  var konec = [];
  if (id === 'golosovoe') { nachalo = S.chp[2] === true ? sc.repliki_voshel : sc.repliki_ne_voshel; }
  if (id === 'k_uchitelyu') { konec = S.klyuchi.kod ? sc.repliki_kod_est : sc.repliki_kod_net; }
  return nachalo.concat(sc.repliki, konec);
}

// uzelRepliki: пузырёк одной реплики в ленте
function uzelRepliki(r) {
  var u = sozdat('div', 'repl ' + r.kto, '');
  if (r.kto === 'brat') { u.appendChild(sozdat('span', 'kto', '+7 9•• •••-••-17')); }
  if (r.kto === 'golos') { u.className = 'repl moshennica'; u.appendChild(uzelGolosovogo(r)); }
  else if (r.ssylka) { u.appendChild(Slova.knopka(r.tekst, function () { pokazatEkran(r.ssylka); }, 'ssylka')); }
  else if (r.vlozhenie) { u.appendChild(Slova.knopka(r.tekst, function () { pokazatEkran(r.vlozhenie); }, 'vlozhenie')); }
  else { u.appendChild(document.createTextNode(rod(r.tekst))); }
  return u;
}

// uzelGolosovogo: голосовое — кнопка ▶ (Говорун, голос браузера) и расшифровка
function uzelGolosovogo(r) {
  var u = sozdat('div', 'golosovoe', '');
  var id = 'golos-' + S.lenta.indexOf(r);
  u.appendChild(Slova.knopka('▶ Голосовое 0:09', function () { Slova.napisat(id, rod(r.tekst), { golos: true, pokazat: true }); }));
  var r2 = sozdat('span', 'rasshifrovka', 'Расшифровка появится, когда нажмёшь ▶');
  r2.id = id;
  u.appendChild(r2);
  return u;
}

// dobavitRepliku: реплика в ленту — в состояние и на экран
function dobavitRepliku(r) {
  S.lenta.push(r);
  el('lenta').appendChild(uzelRepliki(r));
  el('lenta').scrollTop = el('lenta').scrollHeight;
  return r;
}

// narisovatLentu: вся лента заново (после перезагрузки страницы)
function narisovatLentu() {
  el('lenta').innerHTML = '';
  S.lenta.forEach(function (r) { el('lenta').appendChild(uzelRepliki(r)); });
  el('lenta').scrollTop = el('lenta').scrollHeight;
  return S.lenta.length;
}

// pauza: сколько ждать перед репликой — по длине, «печатает…»
function pauza(r) {
  var ms = Math.min(2600, 600 + String(r.tekst).length * 22);
  if (r.kto === 'sistema' || r.kto === 'igrok') { ms = 400; }
  return ms;
}

// pokazatRepliku: реплика в ленту, отметка kazhdaya, сохранить
function pokazatRepliku(r) {
  dobavitRepliku(r);
  if (dostavka.kazhdaya) { dostavka.kazhdaya(); }
  sohranit();
  return r;
}

// zavershitDostavku: снять очередь и выполнить posle (один раз)
function zavershitDostavku() {
  var posle = dostavka.posle;
  dostavka.posle = null; dostavka.kazhdaya = null; dostavka.ostatok = [];
  el('pechataet').textContent = '';
  if (posle) { posle(); }
  return !!posle;
}

// doslat: прервать идущую доставку — оставшиеся реплики сразу в ленту, затем её posle
function doslat() {
  dostavka.nomer++;
  while (dostavka.ostatok.length) { pokazatRepliku(dostavka.ostatok.shift()); }
  return zavershitDostavku();
}

// dostavitPoOdnoj: показать реплики по одной с паузой (kazhdaya — после каждой), потом posle()
function dostavitPoOdnoj(repliki, posle, kazhdaya) {
  doslat();
  dostavka.ostatok = repliki.slice(); dostavka.posle = posle; dostavka.kazhdaya = kazhdaya || null;
  sleduyushchaya(dostavka.nomer);
  return repliki.length;
}

// sleduyushchaya: следующая реплика очереди nomer через паузу; очередь пуста — завершить
function sleduyushchaya(nomer) {
  var r = dostavka.ostatok[0], svoya = nomer === dostavka.nomer;
  if (svoya && !r) { zavershitDostavku(); }
  if (svoya && r) { el('pechataet').textContent = r.kto !== 'sistema' && r.kto !== 'igrok' ? 'Кира печатает…' : ''; }
  if (svoya && r) { setTimeout(function () { poslePauzy(nomer); }, pauza(r)); }
  return svoya;
}

// poslePauzy: если очередь всё ещё своя — показать реплику и идти дальше
function poslePauzy(nomer) {
  var svoya = nomer === dostavka.nomer && dostavka.ostatok.length > 0;
  if (svoya) { pokazatRepliku(dostavka.ostatok.shift()); sleduyushchaya(nomer); }
  return svoya;
}

// dostavitScenu: оставшиеся реплики текущей сцены, затем кнопки сцены
function dostavitScenu() {
  var vse = replikiSceny(S.scena);
  var ostalos = vse.slice(S.shag);
  el('dejstviya').innerHTML = '';
  dostavitPoOdnoj(ostalos, function () { S.shag = vse.length; sohranit(); narisovatDejstviya(); }, function () { S.shag++; });
  return ostalos.length;
}

// nachatScenu: перейти к сцене чата и начать её доставку
function nachatScenu(id) {
  S.scena = id; S.shag = 0;
  sohranit();
  if (S.ekran === 'chat') { dostavitScenu(); }
  return id;
}

// statusKiry: «в сети» или «не в сети» по последней строке мессенджера
function statusKiry() {
  var status = 'в сети';
  S.lenta.forEach(function (r) { if (r.kto === 'sistema' && r.tekst === 'Кира не в сети') { status = 'не в сети'; } if (r.kto === 'sistema' && r.tekst === 'Кира в сети') { status = 'в сети'; } });
  el('chat-status').textContent = status;
  return status;
}

// narisovatChat: лента, недоставленное и кнопки сцены
function narisovatChat() {
  narisovatLentu();
  statusKiry();
  dostavitScenu();
  return S.scena;
}

/* ===== Чат: кнопки сцены ===== */

// knopkiVybora: варианты ответа (перемешаны) — для чек-поинта
function knopkiVybora(mesto, varianty, vybrat) {
  var d = sozdat('div', 'varianty', '');
  poryadokVariantov(mesto, varianty.length).forEach(function (i) {
    d.appendChild(Slova.knopka(rod(varianty[i].tekst), function () { vybrat(varianty[i]); }, 'vtor'));
  });
  return d;
}

// zapisatVybor: чек-поинт записан, реплика игрока и ответ в ленту
function zapisatVybor(v, posle) {
  S.chp[v.chp] = v.oshibka;
  el('dejstviya').innerHTML = '';
  var repliki = v.otvet[0] && v.otvet[0].kto === 'igrok' ? v.otvet : [{ kto: 'igrok', tekst: v.tekst }].concat(v.otvet);
  dostavitPoOdnoj(repliki, posle);
  return v.oshibka;
}

// kartochkaTetradi: вопрос для вывода в тетрадь
function kartochkaTetradi(nomer) {
  var d = sozdat('div', 'tetrad', T.tetrad[nomer]);
  return d;
}

// knopkaSceny: кнопка сцены — на экран или к следующей сцене
function knopkaSceny(k) {
  var b = Slova.knopka(rod(k.tekst), function () {
    if (k.ekran) { pokazatEkran(k.ekran); }
    if (k.dalee) { nachatScenu(k.dalee); }
  }, 'glav');
  return b;
}

// DEJSTVIYA: что показать под лентой, когда сцена доставлена
var DEJSTVIYA = {
  zavyazka: function (d) { d.appendChild(knopkiVybora('zavyazka', T.sceny.zavyazka.vybor, vybratVZavyazke)); },
  pismo: function (d) { d.appendChild(knopkaSceny(T.sceny.pismo.knopka)); },
  molchanie: function (d) { d.appendChild(kartochkaTetradi(1)); d.appendChild(knopkaSceny(T.sceny.molchanie.knopka)); },
  vozvrat: function (d) { dejstviyaVozvrata(d); },
  golosovoe: function (d) { dejstviyaGolosovogo(d); },
  razoblachenie: function (d) { d.appendChild(knopkaSceny(T.sceny.razoblachenie.knopka)); },
  k_uchitelyu: function (d) { dejstviyaFinala(d); }
};

// narisovatDejstviya: кнопки текущей сцены
function narisovatDejstviya() {
  var d = el('dejstviya');
  d.innerHTML = '';
  el('pechataet').textContent = '';
  statusKiry();
  DEJSTVIYA[S.scena](d);
  return S.scena;
}

// dejstviyaFinala: код от учителя (если ещё не был у учителя) и дорога в финал
function dejstviyaFinala(d) {
  var kod = !!S.klyuchi.kod;
  if (!kod) { d.appendChild(zamok('kod', 'Код от учителя', function () { pokazatEkran('final'); })); }
  if (kod) { d.appendChild(Slova.knopka('Финал', function () { pokazatEkran('final'); }, 'glav')); }
  return kod;
}

// vybratVZavyazke: чек-поинт 1 — тайна от взрослых
function vybratVZavyazke(v) {
  zapisatVybor(v, function () { nachatScenu(T.sceny.zavyazka.dalee); });
  if (v.oshibka) { skazatSove('Заметь: Кира просит тайну от взрослых. Пока взрослые не знают, помочь некому — этим и пользуются мошенники.'); }
  return v.oshibka;
}

// dejstviyaVozvrata: вопрос для проверки (один раз) и ссылка
function dejstviyaVozvrata(d) {
  var sc = T.sceny.vozvrat;
  if (!S.voprosZadan) {
    d.appendChild(Slova.knopka(sc.vopros.tekst, function () {
      S.voprosZadan = true; el('dejstviya').innerHTML = '';
      dostavitPoOdnoj(sc.vopros.otvet, narisovatDejstviya);
    }, 'vtor'));
  }
  d.appendChild(knopkaSceny(sc.knopka));
  return S.voprosZadan;
}

// dejstviyaGolosovogo: чек-поинт 3 и ключ 3; оба есть — вывод 3 и «дальше»
function dejstviyaGolosovogo(d) {
  var sc = T.sceny.golosovoe;
  if (S.chp[3] === null) { d.appendChild(knopkiVybora('golosovoe', sc.vybor, vybratGolosovoe)); }
  if (!S.klyuchi[3]) { d.appendChild(zamok(3, 'Проверка голоса: ключ 3 из Справочника (раздел 3)', narisovatDejstviya)); }
  var zhdemUchitelya = S.chp[3] === false && !S.klyuchi.kod;
  if (zhdemUchitelya) { d.appendChild(sozdat('div', 'tetrad', sc.k_uchitelyu)); d.appendChild(zamok('kod', 'Код от учителя', narisovatDejstviya)); }
  if (S.chp[3] !== null && S.klyuchi[3] && !zhdemUchitelya) { d.appendChild(kartochkaTetradi(3)); d.appendChild(knopkaSceny({ tekst: 'Записал{|а} вывод 3 — дальше', dalee: sc.dalee })); }
  return S.chp[3];
}

// vybratGolosovoe: чек-поинт 3 — скриншот или другой канал
function vybratGolosovoe(v) {
  zapisatVybor(v, narisovatDejstviya);
  if (v.oshibka && !S.ugnan) { vklyuchitUgon(); }
  return v.oshibka;
}

/* ===== Замок: ввод ключа ===== */

// klyuchVeren: ключ (или код учителя) совпал
function klyuchVeren(nomer, vvod) {
  var nuzhno = nomer === 'kod' ? T.kodUchitelya : T.klyuchi[nomer];
  var veren = normalizovat(vvod) === normalizovat(nuzhno);
  return veren;
}

// zamok: поле ключа; верный ключ — отметить и выполнить otkryto()
function zamok(nomer, nadpis, otkryto) {
  var d = sozdat('form', 'zamok', '');
  var pole = sozdat('input', '', '');
  var otvet = sozdat('span', 'otvet', '');
  d.appendChild(sozdat('b', '', '🔑 ' + nadpis));
  d.appendChild(pole);
  d.appendChild(sozdat('button', 'glav', 'Проверить'));
  d.appendChild(otvet);
  d.addEventListener('submit', function (e) { e.preventDefault(); proveritZamok(nomer, pole, otvet, otkryto); });
  return d;
}

// proveritZamok: сверить ключ и сказать, что вышло
function proveritZamok(nomer, pole, otvet, otkryto) {
  var veren = klyuchVeren(nomer, pole.value);
  otvet.className = veren ? 'otvet otkryt' : 'otvet ne-to';
  otvet.textContent = veren ? 'Ключ подошёл!' : 'Не подходит. Проверь буквы в рамках по порядку вопросов.';
  if (veren) { S.klyuchi[nomer] = true; sohranit(); otkryto(); }
  return veren;
}

/* ===== Письмо (ключ 1) ===== */

// narisovatPismo: скриншот письма; после ключа — отметки признаков
function narisovatPismo() {
  var p = T.pismo, d = el('pismo'), otm = !!S.klyuchi[1];
  d.innerHTML = '';
  var zag = sozdat('div', 'zag', '');
  zag.appendChild(sozdat('div', '', 'От кого: ' + p.ot + ' '));
  zag.appendChild(sozdat('span', otm ? 'otmetka' : '', '<' + p.adres + '>'));
  zag.appendChild(sozdat('div', '', 'Тема: ' + p.tema));
  d.appendChild(zag);
  p.tekst.forEach(function (t, i) { d.appendChild(sozdat('p', otm && i === 1 ? 'otmetka' : '', t)); });
  d.appendChild(sozdat('span', 'knopka-pisma' + (otm ? ' otmetka' : ''), p.knopka));
  return otm;
}

// narisovatPochtu: письмо и проверка рядом
function narisovatPochtu() {
  var d = el('pochta-proverka');
  narisovatPismo();
  d.innerHTML = '';
  if (!S.klyuchi[1]) { d.appendChild(zamok(1, 'Проверка письма: ключ 1 из Справочника (раздел 1)', narisovatPochtu)); }
  if (S.klyuchi[1]) { razborPisma(d); }
  return !!S.klyuchi[1];
}

// razborPisma: признаки письма, вывод 1, дорога в мастерскую или в чат
function razborPisma(d) {
  var spisok = sozdat('ul', 'priznaki', '');
  T.pismo.priznaki.forEach(function (p) { spisok.appendChild(sozdat('li', '', p.tekst)); });
  d.appendChild(sozdat('h3', '', 'Что выдаёт письмо'));
  d.appendChild(spisok);
  d.appendChild(kartochkaTetradi(1));
  if (!S.master.gotovo) { d.appendChild(sozdat('p', '', T.pismo.vyvod)); d.appendChild(Slova.knopka('В мастерскую мошенника', function () { pokazatEkran('masterskaya'); }, 'glav')); }
  if (S.master.gotovo) { d.appendChild(knopkaVChat('molchanie')); }
  return spisok;
}

// knopkaVChat: вернуться в чат; если сцена ещё не начата — начать её
function knopkaVChat(scena) {
  var b = Slova.knopka('Вернуться в чат с Кирой', function () {
    if (PORYADOK.indexOf(S.scena) < PORYADOK.indexOf(scena)) { S.scena = scena; S.shag = 0; }
    pokazatEkran('chat');
  }, 'glav');
  return b;
}

/* ===== Мастерская мошенника ===== */

// narisovatMasterskuyu: рамка, диалог по шагам, вопрос
function narisovatMasterskuyu() {
  var m = T.masterskaya, d = el('master-dialog'), dej = el('master-dejstviya');
  el('master-ramka').textContent = m.ramka;
  d.innerHTML = ''; dej.innerHTML = '';
  m.dialog.slice(0, S.master.shag).forEach(function (r) { d.appendChild(sozdat('div', 'repl ' + (r.kto === 'ii' ? 'ii' : 'moshennica'), r.tekst)); });
  if (S.master.shag < m.dialog.length) { dej.appendChild(Slova.knopkaDalshe('Дальше', true, shagMasterskoj)); }
  if (S.master.shag >= m.dialog.length) { voprosMasterskoj(dej); }
  return S.master.shag;
}

// shagMasterskoj: показать следующую реплику диалога
function shagMasterskoj() {
  S.master.shag++;
  narisovatMasterskuyu();
  sohranit();
  return S.master.shag;
}

// voprosMasterskoj: что сделала мошенница; верно — вывод и в чат
function voprosMasterskoj(dej) {
  var m = T.masterskaya, otvet = sozdat('p', '', '');
  dej.appendChild(sozdat('h3', '', m.vopros));
  dej.appendChild(knopkiVybora('masterskaya', m.varianty, function (v) {
    otvet.className = v.verno ? 'otkryt' : 'ne-to';
    otvet.textContent = v.verno ? m.verno : m.neverno;
    if (v.verno && !S.master.gotovo) { S.master.gotovo = true; sohranit(); dej.appendChild(knopkaVChat('molchanie')); }
  }));
  dej.appendChild(otvet);
  return otvet;
}

/* ===== Сайт (ключ 2, чек-поинт 2) ===== */

// narisovatSajt: поддельная страница, проверка адреса, итог
function narisovatSajt() {
  var t = T.sajt;
  el('sajt-adres').textContent = t.adres;
  el('sajt-zagolovok').textContent = t.zagolovok;
  el('sajt-tekst').textContent = t.tekst;
  narisovatQR(el('sajt-qr'));
  el('sajt-vojti').textContent = t.knopka;
  el('sajt-nazad').textContent = t.knopkaNazad;
  knopkiSajta();
  narisovatProverkuSajta();
  return t.adres;
}

// kvadratQR: закрашена ли клетка учебного QR-кода (углы — «глазки», остальное — узор)
function kvadratQR(x, y) {
  var ugol = (x < 7 || x > 13) && y < 7 || x < 7 && y > 13;
  var glazok = ugol && (Math.max(Math.abs(x % 14 - 3), Math.abs(y % 14 - 3)) !== 2);
  var uzor = !ugol && (x * 7 + y * 13 + x * y) % 3 === 0;
  return glazok || uzor;
}

// strokaQR: закрашенные клетки одной строки QR-кода (SVG)
function strokaQR(y) {
  var kletki = '';
  for (var x = 0; x < 21; x++) { if (kvadratQR(x, y)) { kletki += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; } }
  return kletki;
}

// narisovatQR: учебный QR-код (не читается — только картинка)
function narisovatQR(svg) {
  var kletki = '';
  for (var y = 0; y < 21; y++) { kletki += strokaQR(y); }
  svg.innerHTML = kletki;
  return svg;
}

// telefonIgroka: что показал телефон после ловушки — вход чужого устройства (и больше)
function telefonIgroka(stroki) {
  var d = sozdat('div', 'telefon', '');
  stroki.forEach(function (s, i) { d.appendChild(sozdat(i === 0 ? 'b' : 'p', '', s)); });
  return d;
}

// ishodSajta: что выбрал игрок на сайте — qr, nazad (кнопка страницы) или zakryt (✕ вкладки)
function ishodSajta() {
  var kak = S.sajtKak || (S.chp[2] ? 'qr' : 'zakryt');
  return T.sajt.ishody[kak];
}

// knopkiSajta: после выбора кнопки страницы выключены
function knopkiSajta() {
  var vybrano = S.chp[2] !== null;
  el('sajt-vojti').disabled = vybrano;
  el('sajt-nazad').disabled = vybrano;
  return vybrano;
}

// narisovatProverkuSajta: замок ключа 2 или разбор адреса; итог выбора
function narisovatProverkuSajta() {
  var d = el('sajt-proverka'), it = el('sajt-itog');
  d.innerHTML = ''; it.innerHTML = '';
  if (!S.klyuchi[2]) { d.appendChild(zamok(2, 'Проверка адреса: ключ 2 из Справочника (раздел 2)', narisovatProverkuSajta)); }
  if (S.klyuchi[2]) { d.appendChild(sozdat('h3', '', 'Разбор адреса')); T.sajt.razbor.forEach(function (s) { d.appendChild(sozdat('p', '', s)); }); }
  var ishod = S.chp[2] === null ? null : ishodSajta();
  if (ishod && ishod.telefon) { it.appendChild(telefonIgroka(ishod.telefon)); }
  if (ishod) { it.appendChild(sozdat('p', S.chp[2] ? 'ne-to' : 'otkryt', rod(ishod.otvet))); }
  if (S.chp[2] !== null && !S.klyuchi[2]) { it.appendChild(sozdat('p', '', 'Чтобы вернуться в чат, введи ключ 2.')); }
  if (S.chp[2] !== null && S.klyuchi[2]) { it.appendChild(kartochkaTetradi(2)); it.appendChild(knopkaVChat('golosovoe')); }
  return S.chp[2];
}

// vybratNaSajte: чек-поинт 2 — QR, кнопка страницы «вернуться» (обе — ловушки) или ✕ вкладки
function vybratNaSajte(kak) {
  var mozhno = S.chp[2] === null, oshibka = kak !== 'zakryt';
  if (mozhno) { S.chp[2] = oshibka; S.sajtKak = kak; knopkiSajta(); }
  if (mozhno && oshibka) { vklyuchitUgon(); }
  if (mozhno) { sohranit(); narisovatProverkuSajta(); }
  return mozhno;
}

/* ===== Финал ===== */

// itogiChekpointov: строки итога — чек-поинты с ✓ и ✗
function itogiChekpointov() {
  var ul = sozdat('ul', 'itogi', '');
  T.chekpointy.forEach(function (c) {
    var oshibka = S.chp[c.nomer] === true;
    ul.appendChild(sozdat('li', oshibka ? 'ne-to' : 'otkryt', (oshibka ? '✗ ' : '✓ ') + c.nazvanie + ': ' + rod(oshibka ? c.oshibka : c.verno)));
  });
  return ul;
}

// tekstKoncovki: концовка по угону и счётчику (П-6)
function tekstKoncovki() {
  var f = T.final;
  var t = S.ugnan ? f.ugnan : f.cel + ' ' + (S.chp[1] === true ? f.tajna : f.vse_verno);
  return rod(t);
}

// narisovatFinal: итоги, концовка, мама Киры, главный вывод, ★
function narisovatFinal() {
  var d = el('final-telo');
  d.innerHTML = '';
  d.appendChild(sozdat('p', '', 'Дверей, которые ты открыл' + rod('{|а}') + ' мошеннице: ' + chisloOshibok() + ' из 3.'));
  d.appendChild(itogiChekpointov());
  d.appendChild(sozdat('p', '', tekstKoncovki()));
  d.appendChild(sozdat('div', 'mama', rod(T.final.mama)));
  d.appendChild(detektor());
  d.appendChild(kartochkaTetradi(4));
  d.appendChild(zvezdy());
  return d;
}

// detektor: пять случаев «подделка / похоже на настоящее / проверю другим каналом»
function detektor() {
  var t = T.detektor, d = sozdat('div', 'detektor', '');
  if (!S.detektor) { S.detektor = {}; }
  d.appendChild(sozdat('h3', '', t.zagolovok));
  d.appendChild(sozdat('p', '', t.vopros));
  t.sluchai.forEach(function (c, i) { d.appendChild(sluchajDetektora(c, i)); });
  d.appendChild(sozdat('p', 'itog-detektora', itogDetektora()));
  return d;
}

// sluchajDetektora: один случай — текст, три кнопки, после выбора — почему
function sluchajDetektora(c, i) {
  var u = sozdat('div', 'sluchaj', '');
  u.appendChild(sozdat('p', '', c.tekst));
  var knopki = sozdat('div', 'varianty-ryad', '');
  T.detektor.varianty.forEach(function (v, j) { knopki.appendChild(Slova.knopka(v, function () { vybratVDetektore(i, j); }, S.detektor[i] === j ? 'vtor vybran' : 'vtor')); });
  u.appendChild(knopki);
  if (S.detektor[i] !== undefined) { u.appendChild(sozdat('p', S.detektor[i] === c.verno ? 'otkryt' : 'ne-to', (S.detektor[i] === c.verno ? '✓ ' : '✗ ') + c.pochemu)); }
  return u;
}

// vybratVDetektore: запомнить выбор и перерисовать финал (выбор можно поменять)
function vybratVDetektore(i, j) {
  S.detektor[i] = j;
  sohranit();
  narisovatFinal();
  return j;
}

// itogDetektora: сколько случаев решено верно
function itogDetektora() {
  var n = 0;
  T.detektor.sluchai.forEach(function (c, i) { if (S.detektor[i] === c.verno) { n++; } });
  return T.detektor.itog.replace('{n}', String(n));
}

// zvezdy: ★ для быстрых — адреса «настоящий или нет» и вопрос в тетрадь (П-11)
function zvezdy() {
  var z = T.final.zvezdy, d = sozdat('div', 'zvezdy', ''), spisok = sozdat('div', 'adresa', '');
  d.appendChild(sozdat('h3', '', z.zagolovok));
  d.appendChild(sozdat('p', '', z.adresa_vopros));
  poryadokVariantov('adresa', z.adresa.length).forEach(function (i) { spisok.appendChild(knopkaAdresa(z.adresa[i], i)); });
  d.appendChild(spisok);
  d.appendChild(sozdat('div', 'tetrad', z.tetrad));
  return d;
}

// knopkaAdresa: адрес; нажали — показать, настоящий ли и почему
function knopkaAdresa(a, i) {
  var b = Slova.knopka(a.tekst, function () { S.adresa[i] = true; sohranit(); otkrytAdres(b, a); }, '');
  if (S.adresa[i]) { otkrytAdres(b, a); }
  return b;
}

// otkrytAdres: отметка «настоящий / подделка» на кнопке адреса
function otkrytAdres(b, a) {
  b.className = a.nastoyashchij ? 'da' : 'net';
  b.textContent = a.tekst + (a.nastoyashchij ? '  — настоящий' : '  — подделка') + (a.pochemu ? ': ' + a.pochemu : '');
  return a.nastoyashchij;
}

/* ===== Сова: эмулятор ИИ-помощника ===== */

// podskazkaSejchas: что делать сейчас — по экрану или сцене
function podskazkaSejchas() {
  var p = T.sova.podskazki;
  var t = S.ekran === 'chat' ? p[S.scena] : p[S.ekran];
  return rod(t || p.zavyazka);
}

// estSlovo: есть ли в вопросе хоть одно слово из списка
function estSlovo(vopros, slova) {
  var est = false;
  slova.forEach(function (s) { if (vopros.indexOf(s) >= 0) { est = true; } });
  return est;
}

// otvetSovy: ответ по словам вопроса; не поняла — честно сказать
function otvetSovy(vopros) {
  var v = String(vopros).toLowerCase(), najden = null;
  T.sova.otvety.forEach(function (o) {
    if (!najden && estSlovo(v, o.slova)) { najden = o.otvet; }
  });
  var otvet = najden === 'PODSKAZKA' ? podskazkaSejchas() : (najden || T.sova.neponyala);
  return otvet;
}

// skazatSove: строка Совы в панель (без вопроса)
function skazatSove(tekst) {
  S.sova.push({ vopros: '', otvet: tekst });
  narisovatSovu(); sohranit();
  return tekst;
}

// sprositSovu: вопрос ученика и ответ Совы
function sprositSovu(vopros) {
  var mozhno = String(vopros).trim().length > 0;
  if (mozhno) { S.sova.push({ vopros: vopros, otvet: otvetSovy(vopros) }); narisovatSovu(); sohranit(); }
  return mozhno;
}

// privetSovy: первое слово Совы, если панель пуста
function privetSovy() {
  if (S.sova.length === 0) { S.sova.push({ vopros: '', otvet: rod(T.sova.privet) }); }
  narisovatSovu();
  return S.sova.length;
}

// narisovatSovu: лента вопросов и ответов, готовые вопросы
function narisovatSovu() {
  var l = el('sova-lenta'), g = el('sova-gotovye');
  l.innerHTML = ''; g.innerHTML = '';
  S.sova.forEach(function (z) {
    if (z.vopros) { l.appendChild(sozdat('div', 'vopros', z.vopros)); }
    l.appendChild(sozdat('div', 'otvet', z.otvet));
  });
  T.sova.gotovye.forEach(function (v) { g.appendChild(Slova.knopka(v, function () { sprositSovu(v); })); });
  l.scrollTop = l.scrollHeight;
  return S.sova.length;
}

/* ===== Меню Ctrl+Alt+M: перейти к экрану, заполнив пропущенное ===== */

// DOGONIT: что заполнить по умолчанию, чтобы экран имел смысл
var DOGONIT = {
  vhod: function () {},
  chat: function () {},
  pochta: function () { prokrutitDo('pismo'); },
  masterskaya: function () { prokrutitDo('pismo'); S.klyuchi[1] = true; },
  sajt: function () { prokrutitDo('vozvrat'); },
  final: function () { prokrutitDo('k_uchitelyu'); S.klyuchi.kod = true; }
};

// UMOLCHANIE: верный ход сцены, когда её пропустили через меню
var UMOLCHANIE = {
  zavyazka: function () { S.chp[1] = false; },
  pismo: function () { S.klyuchi[1] = true; S.master = { shag: T.masterskaya.dialog.length, gotovo: true }; },
  vozvrat: function () { S.klyuchi[2] = true; S.chp[2] = false; },
  golosovoe: function () { S.klyuchi[3] = true; S.chp[3] = false; }
};

// prokrutitDo: сразу показать все сцены до cel с верными ходами
function prokrutitDo(cel) {
  if (!S.imya) { S.imya = 'Игрок'; privetSovy(); }
  while (PORYADOK.indexOf(S.scena) < PORYADOK.indexOf(cel)) {
    replikiSceny(S.scena).slice(S.shag).forEach(function (r) { S.lenta.push(r); });
    if (UMOLCHANIE[S.scena]) { UMOLCHANIE[S.scena](); }
    S.scena = PORYADOK[PORYADOK.indexOf(S.scena) + 1]; S.shag = 0;
  }
  return S.scena;
}

// perejtiIzMenu: учительский переход на экран
function perejtiIzMenu(id) {
  DOGONIT[id]();
  pokazatEkran(id);
  return id;
}

/* ===== Верхний слой: тема, кнопки, запуск ===== */

// primenitTemu: светлая или тёмная тема (П-25)
function primenitTemu() {
  var temnaya = S.tema === 'temnaya';
  document.body.classList.toggle('temnaya', temnaya);
  el('knopka-temy').textContent = temnaya ? '☀ Светлая тема' : '🌙 Тёмная тема';
  return temnaya;
}

// postroitVse: то, что не меняется за урок
function postroitVse() {
  primenitTemu();
  narisovatSovu();
  return true;
}

// privyazatKnopki: кнопки входа, сайта, темы, Совы
function privyazatKnopki() {
  el('pol-m').addEventListener('click', function () { S.pol = 'm'; otmetitPol(); sohranit(); });
  el('pol-zh').addEventListener('click', function () { S.pol = 'zh'; otmetitPol(); sohranit(); });
  el('vhod-start').addEventListener('click', vojtiVChat);
  el('vhod-zanovo').addEventListener('click', novayaSmena);
  el('sajt-vojti').addEventListener('click', function () { vybratNaSajte('qr'); });
  el('sajt-nazad').addEventListener('click', function () { vybratNaSajte('nazad'); });
  el('sajt-zakryt').addEventListener('click', function () { vybratNaSajte('zakryt'); });
  el('knopka-temy').addEventListener('click', function () { S.tema = S.tema === 'temnaya' ? 'svetlaya' : 'temnaya'; primenitTemu(); sohranit(); });
  el('sova-forma').addEventListener('submit', function (e) { e.preventDefault(); sprositSovu(el('sova-vopros').value); el('sova-vopros').value = ''; });
  return true;
}

S = Slova.zapustitPrilozhenie({
  klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: function (s) { return !!s.ekran && !!s.chp; },
  postroit: function (s) { S = s; postroitVse(); }, knopki: privyazatKnopki,
  menu: function () { return { ekrany: T.ekrany, perejti: perejtiIzMenu, tekushchij: function () { return Slova.tekushchijEkran(S); } }; },
  pokazat: function (s) { pokazatEkran(s.ekran); }
});
})();
