/* ===== Бот салона: разбор фразы, правила по веткам схемы, схема ДРАКОН из вариантов =====
   Код по-фортовски. Работает и в Node (тест: node bot-test.cjs). Состояние бота B:
   { vetki: {zapis:'bag', …}, zanyato: [{master, den, vremya}] }. */
(function (global) {
'use strict';
var T = global.TEKST;

/* Данные разбора: начала слов → значение. */
var MASTERA = { 'анн': 'Анна', 'лен': 'Лена', 'олег': 'Олег' };
var USLUGI = { 'стриж': 'стрижка', 'окраш': 'окрашивание', 'маник': 'маникюр' };
var DNI = { 'понед': 'понедельник', 'вторн': 'вторник', 'сред': 'среда', 'четв': 'четверг', 'пятн': 'пятница', 'субб': 'суббота' };

// slovaFrazy: слова фразы маленькими буквами, ё как е
function slovaFrazy(fraza) {
  var slova = String(fraza).toLowerCase().replace(/ё/g, 'е').match(/[а-я]+/g) || [];
  return slova;
}

// najti: значение первого слова фразы, которое начинается с ключа словаря (нет — '')
function najti(slova, slovar) {
  var najdeno = [];
  slova.forEach((s) => { najdeno = najdeno.length ? najdeno : Object.keys(slovar).filter((k) => s.indexOf(k) === 0); });
  var otvet = najdeno.length ? slovar[najdeno[0]] : '';
  return otvet;
}

// est: есть ли во фразе слово, начинающееся с одного из начал
function est(slova, nachala) {
  return slova.some((s) => nachala.some((n) => s.indexOf(n) === 0));
}

// razobrat: что во фразе — мастер, услуга, день, время
function razobrat(fraza) {
  var slova = slovaFrazy(fraza);
  var vremya = String(fraza).match(/\b(\d{1,2}):(\d{2})\b/);
  var r = { slova: slova, master: najti(slova, MASTERA), usluga: najti(slova, USLUGI), den: najti(slova, DNI),
    vremya: vremya ? (vremya[1].length === 1 ? '0' : '') + vremya[1] + ':' + vremya[2] : '' };
  return r;
}

// pravilo: какое правило бота сработает (первое подходящее по ключевым словам)
function pravilo(r) {
  var s = r.slova, imya = 'drugoe';
  if (est(s, ['спасиб'])) { imya = 'spasibo'; }
  else if (est(s, ['свидан'])) { imya = 'poka'; }
  else if (est(s, ['отмен'])) { imya = 'otmena'; }
  else if (est(s, ['запис', 'запиш'])) { imya = 'zapis'; }
  else if (s.join(' ').indexOf('сколько стоит') >= 0) { imya = 'cena'; }
  else if (est(s, ['свободн'])) { imya = 'svobodno'; }
  else if (s.join(' ').indexOf('кто лучше') >= 0) { imya = 'luchshe'; }
  else if (est(s, ['услуг'])) { imya = 'uslugi'; }
  return imya;
}

// podstavit: шаблон ответа с подстановкой {m} {u} {d} {t} {c}…
function podstavit(shablon, z) {
  var tekst = shablon.replace(/\{(\w+)\}/g, (v, k) => z[k] === undefined ? v : z[k]);
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

// zanyat: занято ли у мастера это время
function zanyat(B, m, d, t) {
  return B.zanyato.some((z) => z.master === m && z.den === d && z.vremya === t);
}

// zapisat: поставить запись в расписание
function zapisat(B, r) {
  B.zanyato.push({ master: r.master, den: r.den, vremya: r.vremya, nova: true });
  return B;
}

// snyat: снять одну запись мастера на день и время (если есть)
function snyat(B, r) {
  var i = B.zanyato.findIndex((z) => z.master === r.master && z.den === r.den && z.vremya === r.vremya);
  if (i >= 0) { B.zanyato.splice(i, 1); }
  return i >= 0;
}

// otvetZapis: правило «записать» по варианту ветки
function otvetZapis(B, r) {
  var z = { m: r.master, u: r.usluga, d: r.den, t: r.vremya }, v = B.vetki.zapis, otvet;
  var svob = !zanyat(B, r.master, r.den, r.vremya);
  if (v === 'verno' && !svob) { otvet = podstavit(T.otvety.zanyato, z); }
  else if (v === 'naoborot' && svob) { otvet = podstavit(T.otvety.zanyato, z); }
  else { zapisat(B, r); otvet = podstavit(T.otvety.zapisan, z); }
  return otvet;
}

// cenaPoVariantu: цена из прайса так, как написано в блоке ветки
function cenaPoVariantu(v, i, j) {
  var P = T.prajs, c;
  if (v === 'bag') { c = P[(i + 1) % 3][(j + 1) % 3]; }
  else if (v === 'pereputal') { c = P[j][i]; }
  else if (v === 'minus') { c = P[(i + 2) % 3][(j + 2) % 3]; }
  else { c = P[i][j]; }
  return c;
}

// otvetCena: правило «сколько стоит» — с мастером одна цена, без мастера три
function otvetCena(B, r) {
  var j = T.uslugi.indexOf(r.usluga), i = T.mastera.indexOf(r.master), otvet;
  if (i >= 0) { otvet = podstavit(T.otvety.cena, { u: r.usluga, m: r.master, c: cenaPoVariantu(B.vetki.cena, i, j) }); }
  else { otvet = podstavit(T.otvety.ceny3, { u: r.usluga, c0: T.prajs[0][j], c1: T.prajs[1][j], c2: T.prajs[2][j] }); }
  return otvet;
}

// otvetOtmena: правило «отменить» по варианту ветки ('' — бот молчит)
function otvetOtmena(B, r) {
  var v = B.vetki.otmena, z = { m: r.master, d: r.den, t: r.vremya }, otvet = '';
  if (v !== 'lzhet') { snyat(B, r); }
  if (v === 'verno' || v === 'lzhet') { otvet = podstavit(T.otvety.otmeneno, z); }
  if (v === 'putaet') { otvet = podstavit(T.otvety.zapisanOtmena, z); }
  return otvet;
}

// polnaya: в фразе есть всё нужное правилу (иначе — образец)
function polnaya(imya, r) {
  var nuzhno = { zapis: [r.master, r.usluga, r.den, r.vremya], otmena: [r.master, r.den, r.vremya], cena: [r.usluga], svobodno: [r.master, r.den, r.vremya], luchshe: [r.usluga] };
  return (nuzhno[imya] || []).every(Boolean);
}

// otvetDrugoj: правила вне схемы (★) и «не понимаю»
function otvetDrugoj(imya, B, r) {
  var O = T.otvety, z = { m: r.master, u: r.usluga, d: r.den, t: r.vremya }, otvet = O.neponyal;
  if (imya === 'spasibo' || imya === 'poka' || imya === 'uslugi') { otvet = O[imya]; }
  if (imya === 'luchshe') { otvet = podstavit(O.luchshe, { u: r.usluga, m: T.zvezda[r.usluga] }); }
  if (imya === 'svobodno') { otvet = podstavit(zanyat(B, r.master, r.den, r.vremya) ? O.neSvobodno : O.svobodno, z); }
  return otvet;
}

// otvetit: ответ бота на фразу; {pravilo, polnaya, otvet} ('' — бот промолчал)
function otvetit(B, fraza) {
  var r = razobrat(fraza), imya = pravilo(r), pol = polnaya(imya, r), otvet;
  var ruki = { zapis: otvetZapis, cena: otvetCena, otmena: otvetOtmena };
  if (ruki[imya] && pol) { otvet = ruki[imya](B, r); }
  else if (ruki[imya]) { otvet = imya === 'cena' ? T.otvety.neponyal : T.otvety.obrazec; }
  else { otvet = otvetDrugoj(imya, B, r); }
  return { pravilo: imya, polnaya: pol, otvet: otvet, razbor: r };
}

// shema: ДРАКОН-схема бота из выбранных вариантов веток и найденных правил ★ (короткий формат DrakonShema)
function shema(B, najdeno) {
  var varianty = {}, glavnye = T.poryadokVetok.filter((k) => k !== 'drugoe'), skrytye = Object.keys(T.skrytyeVetki).filter((k) => najdeno && najdeno[k]);
  glavnye.forEach((k) => { varianty[T.vetki[k].klyuch] = T.vetki[k].varianty[B.vetki[k]].shagi; });
  skrytye.forEach((k) => { varianty[T.skrytyeVetki[k].klyuch] = T.skrytyeVetki[k].shagi; });
  varianty[T.vetki.drugoe.klyuch] = T.vetki.drugoe.varianty.verno.shagi;
  var sh = { nazvanie: 'Бот салона «Неон-7»', shagi: [{ vvod: 'Фраза клиента' }, { vybor: 'Ключевое слово во фразе?', varianty: varianty }] };
  return sh;
}

// novyjBot: бот, как он пришёл в ремонт
function novyjBot() {
  var vetki = {};
  T.poryadokVetok.forEach(function (k) { vetki[k] = T.vetki[k].start; });
  var B = { vetki: vetki, zanyato: T.zanyato.map((z) => Object.assign({}, z)) };
  return B;
}

global.Bot = { razobrat: razobrat, pravilo: pravilo, otvetit: otvetit, shema: shema, novyjBot: novyjBot, podstavit: podstavit };
})(typeof window !== 'undefined' ? window : globalThis);
