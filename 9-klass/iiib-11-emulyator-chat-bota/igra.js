/* ===== «Неон-7»: запуск, экраны, группа и роли, концовка по скрытому счётчику =====
   Код по-фортовски. Общие слова — lib/slova/slova.js. Экран 2 — remont.js, экран 3 — ekran-uchenie.js. */
(function () {
'use strict';
var T = window.TEKST, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;
var S = null;

// novoeSostoyanie: начало смены
function novoeSostoyanie() {
  var s = window.Remont.novoe();
  s.ekran = 'start'; s.sostav = ''; s.nachaloRolej = 0;
  s.uch = window.EkranUchenie.novoe();
  return s;
}

// sohranit: состояние урока в память браузера
function sohranit() {
  Slova.sohranit(T.klyuch, S);
  return S;
}

// shkala: ход смены в шапке
function shkala(id) {
  var d = el('shkala'), nomer = T.ekrany.findIndex((e) => e.id === id);
  d.innerHTML = '';
  T.ekrany.forEach(function (e, i) { d.appendChild(sozdat('span', i < nomer ? 'proshel' : (i === nomer ? 'tek' : ''), String(i + 1))); });
  return d;
}

// roliSejchas: строка ролей на эту минуту; смена через 3 минуты
function roliSejchas() {
  var spisok = T.roli[S.sostav] || [], shag = T.smenaRolejMin * 60000;
  var proshlo = Date.now() - S.nachaloRolej, sdvig = Math.floor(proshlo / shag) % (spisok.length || 1);
  var ostalos = Math.ceil((shag - proshlo % shag) / 1000);
  var tekst = spisok.map((r, i) => '№' + (((i + sdvig) % spisok.length) + 1) + ': ' + r.split(' — ')[0]).join(' · ');
  return { tekst: tekst + ' · смена через ' + Math.floor(ostalos / 60) + ':' + ('0' + ostalos % 60).slice(-2), sdvig: sdvig };
}

// tikRolej: роли в шапке на эту секунду; сменились — мигнуть; отдаёт сдвиг ролей
function tikRolej(poslednij) {
  var u = el('roli'), idut = S.nachaloRolej && S.ekran !== 'start' && S.ekran !== 'final', r = idut ? roliSejchas() : { tekst: '', sdvig: -1 };
  u.textContent = r.tekst;
  if (idut && poslednij >= 0 && r.sdvig !== poslednij) { u.classList.remove('mig'); void u.offsetWidth; u.classList.add('mig'); }
  return r.sdvig;
}

// chasyRolej: каждую секунду — роли в шапке; смена — мигнуть
function chasyRolej() {
  var poslednij = -1;
  var id = setInterval(() => { poslednij = tikRolej(poslednij); }, 1000);
  return id;
}

// koncovka: какая концовка по попаданиям и скрытому счётчику
function koncovka(s) {
  var K = T.schetchik, I = s.uch.itogi[s.uch.itogi.length - 1], n = I ? I.popadanij : 0;
  var itog = n + (s.schet >= K.plyus ? 1 : 0) - (s.schet <= K.minus ? 1 : 0), imya = 'sboj';
  if (itog >= T.porogi.bezuprechno) { imya = 'bezuprechno'; }
  else if (itog >= T.porogi.zhaloby) { imya = 'zhaloby'; }
  return imya;
}

// pokazatFinal: текст концовки и итог смены
function pokazatFinal() {
  var imya = koncovka(S), K = T.koncovki[imya], I = S.uch.itogi[S.uch.itogi.length - 1] || { popadanij: 0, vsego: 5 };
  var gip = ['zapis', 'cena', 'otmena'].filter((v) => S.gipoteza[v]).length;
  el('final-nazvanie').textContent = K.nazvanie;
  el('final-tekst').textContent = K.tekst.replace('{n}', I.popadanij).replace('{vsego}', I.vsego);
  el('final-itog').innerHTML = '';
  ['Баги починены: 3 из 3', 'Гипотез до починки: ' + gip + ' из 3', '★ правил вне схемы: ' + Object.keys(S.skrytye).length + ' из 4', 'Проверки по циклам: ' + S.uch.itogi.map((x) => x.popadanij).join(' → ') + ' из ' + I.vsego]
    .forEach(function (t) { el('final-itog').appendChild(sozdat('li', '', t)); });
  el('ekran-final').querySelector('.kartochka').className = 'kartochka kartochka--final ' + imya;
  return imya;
}

// pokazatEkran: показать экран и заполнить его
function pokazatEkran(id) {
  S.ekran = id;
  Slova.pokazatOdin(T.ekrany.map((e) => 'ekran-' + e.id), 'ekran-' + id);
  shkala(id);
  if (id === 'masterskaya') { window.Remont.vosstanovit(); }
  if (id === 'uchenie') { window.EkranUchenie.pokazat(); }
  if (id === 'final') { pokazatFinal(); }
  sohranit();
  return id;
}

// vybratSostav: пара или тройка — роли на заставке
function vybratSostav(sostav) {
  S.sostav = sostav;
  el('spisok-rolej').innerHTML = '';
  T.roli[sostav].forEach(function (r, i) { el('spisok-rolej').appendChild(sozdat('li', '', '№' + (i + 1) + ': ' + r)); });
  Array.prototype.forEach.call(el('vybor-sostava').children, function (b) { b.classList.toggle('vybrana', b.dataset.s === sostav); });
  el('knopka-nachat').disabled = false;
  sohranit();
  return sostav;
}

// zanovo: новая смена — всё с начала
function zanovo() {
  Slova.zanovo(T.klyuch, novoeSostoyanie);
  location.reload();
  return true;
}

// postroitVse: тексты заставки и выбор состава
function postroitVse() {
  var St = T.start;
  el('start-zagolovok').textContent = St.zagolovok;
  el('start-vvod').textContent = St.vvod;
  el('start-sostav').textContent = St.sostav;
  el('knopka-nachat').textContent = St.knopka;
  [['para', 'Двое'], ['trojka', 'Трое']].forEach(function (p) {
    var b = Slova.knopka(p[1], function () { vybratSostav(p[0]); }, 'knopka'); b.dataset.s = p[0]; el('vybor-sostava').appendChild(b);
  });
  if (S.sostav) { vybratSostav(S.sostav); }
  return S;
}

// privyazatKnopki: начало смены, заново, переходы между экранами
function privyazatKnopki() {
  el('knopka-nachat').addEventListener('click', function () { S.nachaloRolej = Date.now(); pokazatEkran('masterskaya'); });
  el('knopka-zanovo').addEventListener('click', zanovo);
  el('knopka-novaya').addEventListener('click', zanovo);
  window.Remont.podklyuchit(S, sohranit, function () { pokazatEkran('uchenie'); });
  window.EkranUchenie.podklyuchit(S, sohranit, function () { pokazatEkran('final'); });
  chasyRolej();
  return S;
}

// gotovEkran: пройден ли экран (для меню учителя)
function gotovEkran(id) {
  var gotov = { start: !!S.sostav, masterskaya: S.ponyal, uchenie: S.uch.etapyKlik.length === 4 }[id];
  return gotov;
}

// zapolnitMenu: данные по умолчанию для пропущенных экранов
function zapolnitMenu() {
  var z = {
    start: () => { S.sostav = 'para'; S.nachaloRolej = Date.now(); },
    masterskaya: () => window.Remont.pochinitVse(S),
    uchenie: () => window.EkranUchenie.zapolnitVerno(S)
  };
  return z;
}

// menu: скрытое меню учителя (Ctrl+Alt+M) с заполнением пропущенного
function menu() {
  return {
    ekrany: T.ekrany, perejti: pokazatEkran, tekushchij: () => Slova.tekushchijEkran(S),
    gotov: gotovEkran, zapolnit: zapolnitMenu(),
    sluzhebnoe: [{ nazvanie: 'Новая смена', dejstvie: zanovo }]
  };
}

S = Slova.zapustitPrilozhenie({
  klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: (s) => !!s.ekran && !!s.bot && !!s.uch,
  postroit: function (s) { S = s; postroitVse(); }, knopki: privyazatKnopki, menu: menu,
  pokazat: function (s) { pokazatEkran(s.ekran); }
});
})();
