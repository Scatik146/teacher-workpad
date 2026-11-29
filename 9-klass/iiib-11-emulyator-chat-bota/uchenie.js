/* ===== Бот, который учится: основы слов, обучение по меткам, угадывание =====
   Код по-фортовски. Тот же счёт, что ii-komanda …/2026-11-30-9kl-emulyator-chat-bota/schet.py
   (циклы обучения: 3 → 3 → 4 из 5). Работает и в Node. */
(function (global) {
'use strict';
var T = global.TEKST;

// dannoe: слово — имя, услуга или день (бот его не считает)
function dannoe(s) {
  return T.dannyeNachala.some((n) => s.indexOf(n) === 0);
}

// osnovy: основы слов фразы (первые буквы), без коротких, служебных и слов-данных
function osnovy(fraza) {
  var slova = String(fraza).toLowerCase().replace(/ё/g, 'е').match(/[а-я]+/g) || [];
  var vse = slova.filter((s) => s.length > 2 && T.stopSlova.indexOf(s) < 0 && !dannoe(s))
    .map((s) => s.slice(0, T.dlinaOsnovy));
  return vse;
}

// dobavit: основы фразы в список метки (без повторов)
function dobavit(spisok, fraza) {
  osnovy(fraza).forEach((o) => { if (spisok.indexOf(o) < 0) { spisok.push(o); } });
  return spisok;
}

// obuchit: модель — для каждой метки набора список основ её фраз (без повторов)
function obuchit(nabor) {
  var model = {};
  nabor.forEach((f) => { model[f.metka] = model[f.metka] || []; dobavit(model[f.metka], f.tekst); });
  return model;
}

// schet: сколько разных основ фразы есть у каждой метки
function schet(model, fraza) {
  var svoi = osnovy(fraza).filter((o, i, a) => a.indexOf(o) === i), s = {};
  Object.keys(model).forEach((m) => { s[m] = svoi.filter((o) => model[m].indexOf(o) >= 0).length; });
  return s;
}

// ugadat: метка с наибольшим счётом; ничья или ноль — '' (бот не уверен)
function ugadat(model, fraza) {
  var s = schet(model, fraza), metki = Object.keys(s), luchshee = Math.max.apply(null, metki.map((m) => s[m]).concat(0));
  var pobediteli = metki.filter((m) => s[m] === luchshee);
  var otvet = luchshee > 0 && pobediteli.length === 1 ? pobediteli[0] : '';
  return { metka: otvet, schet: s };
}

// strokaProverki: одна проверочная фраза — что сказал бот и верно ли
function strokaProverki(model, f) {
  var u = ugadat(model, f.tekst);
  var stroka = { tekst: f.tekst, nado: f.metka, metka: u.metka, schet: u.schet, verno: u.metka === f.metka };
  return stroka;
}

// proverit: угадывание на проверочных фразах цикла; {popadanij, vsego, stroki}
function proverit(model, frazy) {
  var stroki = frazy.map((f) => strokaProverki(model, f));
  var itog = { popadanij: stroki.filter((s) => s.verno).length, vsego: stroki.length, stroki: stroki };
  return itog;
}

global.Uchenie = { osnovy: osnovy, obuchit: obuchit, ugadat: ugadat, proverit: proverit };
})(typeof window !== 'undefined' ? window : globalThis);
