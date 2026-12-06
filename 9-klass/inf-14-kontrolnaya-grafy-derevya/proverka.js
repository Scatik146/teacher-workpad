/* Контрольная «Графы и деревья», 9 кл. (задание 049, урок 5): верен ли ответ и где первая ошибка в работе ученика.
   Решения учителя 07.12: 3 попытки; после второй неудачи — место первой ошибки; работа на рисунке + ответ.
   Место — первая клетка по ходу алгоритма, где число ученика не то: пути — по порядку счёта, волна — по номерам волн,
   Дейкстра — по строкам таблицы слева направо, дерево — скобки, затем действия, затем польская запись.
   Правильная работа — слова модуля lib/grafy-seti (chislaPutej, volna из данных, shagiDejkstry, shagiSkobok). Код — по-фортовски.
   Место — {gde, nado, est}: где, что должно быть, что написал ученик. */
(function (global) {
'use strict';
var G = global.GrafySeti;

/* ---------- нижний слой ---------- */
// tekst: число или запись ученика строкой без лишних пробелов ('' — пусто)
function tekst(t) {
  return t === undefined || t === null ? '' : String(t).trim();
}
// mesto: одно место проверки
function mesto(gde, nado, est) {
  return { gde: gde, nado: String(nado), est: est };
}
// pervoeNeTo: первое место, где написано не то; ошибок нет — null
function pervoeNeTo(mesta) {
  var neTo = mesta.filter(m => m.est !== m.nado);
  return neTo.length ? neTo[0] : null;
}
// chisloRavno: ответ ученика — то же число
function chisloRavno(otvet, nado) {
  return tekst(otvet) !== '' && Number(tekst(otvet)) === Number(nado);
}

/* ---------- задача 1: пути «без X» ---------- */
// mestaPutej: числа у городов по порядку счёта; 0 — можно не писать
function mestaPutej(z, sost) {
  var ch = G.chislaPutej(z, z.vopros);
  return Object.keys(ch).map(u => mesto('число у города ' + u, ch[u], tekst(sost.chisla[u]) || (ch[u] === 0 ? '0' : '')));
}

/* ---------- задача 2: волна в лабиринте ---------- */
// poVolnam: комнаты по номеру волны, в волне — по имени
function poVolnam(ch) {
  return Object.keys(ch).sort((a, b) => ch[a] - ch[b] || (a < b ? -1 : 1));
}
// mestaVolny: число в каждой комнате
function mestaVolny(g, sost) {
  return poVolnam(g.ch).map(u => mesto('число в комнате ' + u, g.ch[u], tekst(sost.chisla[u])));
}

/* ---------- задача 3: Дейкстра «через X» ---------- */
// kakObvel: из равных минимумов строки r — тот, что обвёл ученик (не обвёл — первый); учитель 05.12 22:06: «равные — любая»
function kakObvel(sost) {
  return (r, ravnye) => ravnye.filter(v => (sost.obv || []).indexOf(r + '-' + v) >= 0).concat(ravnye)[0];
}
// gotovayaTablica: клетки таблицы учителя в конце счёта {«строка-вершина»: текст}; равные минимумы — как у ученика
function gotovayaTablica(g, sost) {
  return G.tablicaSVyborom(g, g.vopros, kakObvel(sost || {})).kl;
}
// poKletkam: ключи клеток по строкам, в строке — по шапке
function poKletkam(g, kl) {
  var r = k => Number(k.split('-')[0]), u = k => g.uzly.indexOf(k.split('-')[1]);
  return Object.keys(kl).filter(k => kl[k] !== '').sort((a, b) => r(a) - r(b) || u(a) - u(b));
}
// mestaDejkstry: каждая заполненная клетка таблицы учителя
function mestaDejkstry(g, sost) {
  var kl = gotovayaTablica(g, sost);
  return poKletkam(g, kl).map(k => mesto('строка ' + (Number(k.split('-')[0]) + 1) + ', столбец ' + k.split('-')[1],
    G.normBesk(kl[k]), G.normBesk(tekst(sost.kl[k]))));
}

/* ---------- задача 4: дерево выражения ---------- */
// gotovyeNomera: номера скобок и действий в конце разметки
function gotovyeNomera(z) {
  var sp = G.shagiSkobok(z);
  return sp[sp.length - 1].sost;
}
// mestaSkobok: номер каждой скобки, слева направо
function mestaSkobok(z, sost, nado) {
  var skobki = Object.keys(nado.nomera).map(Number).sort((a, b) => a - b);
  return skobki.map((i, n) => mesto('номер ' + (n + 1) + '-й скобки слева «' + z.tokeny[i] + '»', nado.nomera[i], tekst(sost.nomera[i])));
}
// mestaDejstvij: номер каждого действия, слева направо
function mestaDejstvij(z, sost, nado) {
  var znaki = Object.keys(nado.krug).map(Number).sort((a, b) => a - b);
  return znaki.map((i, n) => mesto('номер ' + (n + 1) + '-го знака действия слева «' + z.tokeny[i] + '»', nado.krug[i], tekst(sost.krug[i])));
}
// mestaZapisi: польская запись по элементам
function mestaZapisi(z, polsk) {
  var nado = G.normZapis(z.polsk).split(' '), est = tekst(polsk) ? G.normZapis(polsk).split(' ') : [];
  return nado.map((t, k) => mesto('польская запись, ' + (k + 1) + '-й элемент', t, est[k] || ''))
    .concat(est.length > nado.length ? [mesto('польская запись: лишние элементы в конце', '', est.slice(nado.length).join(' '))] : []);
}
// mestaDereva: скобки, затем действия, затем польская запись
function mestaDereva(z, sost, polsk) {
  var nado = gotovyeNomera(z);
  return mestaSkobok(z, sost, nado).concat(mestaDejstvij(z, sost, nado), mestaZapisi(z, polsk));
}

/* ---------- верхний слой: задача варианта ---------- */
// ZADACHI: по номеру задачи — данные варианта, места работы, верный ответ
var ZADACHI = {
  1: { dannye: v => v.puti, mesta: (z, r) => mestaPutej(z, r.sost), otvet: z => z.otvet },
  2: { dannye: v => v.volna, mesta: (z, r) => mestaVolny(z, r.sost), otvet: z => z.shagov },
  3: { dannye: v => v.dejkstra, mesta: (z, r) => mestaDejkstry(z, r.sost), otvet: z => z.otvet },
  4: { dannye: v => v.derevo, mesta: (z, r) => mestaDereva(z, r.sost, r.polsk), otvet: z => z.otvet }
};
// otvetVeren: задача решена — ответ верен (в задаче 4 — и значение, и польская запись)
function otvetVeren(n, variant, rabota) {
  var z = ZADACHI[n].dannye(variant), chislo = chisloRavno(rabota.otvet, ZADACHI[n].otvet(z));
  return n === 4 ? chislo && G.ravnyZapisi(tekst(rabota.polsk), z.polsk) : chislo;
}
// mestoOshibki: первое место, где в работе не то; работа без ошибок — ответ в поле «Ответ»
function mestoOshibki(n, variant, rabota) {
  var z = ZADACHI[n].dannye(variant), m = pervoeNeTo(ZADACHI[n].mesta(z, rabota));
  return m || mesto('поле «Ответ»', ZADACHI[n].otvet(z), tekst(rabota.otvet));
}
// BALLY: процент за задачу по номеру удачной попытки (решение учителя 07.12: −33 % за неудачу)
var BALLY = [100, 67, 34];
// POROGI: [от скольких процентов из 400, отметка] (решение учителя 07.12: «3» ≥ 136, «4» ≥ 235, «5» ≥ 334)
var POROGI = [[334, 5], [235, 4], [136, 3], [0, 2]];
// otmetka: отметка по сумме процентов из 400
function otmetka(summa) {
  return POROGI.filter(p => summa >= p[0])[0][1];
}
// normSlovo: слово без пробелов, строчными, ё как е
function normSlovo(s) {
  return tekst(s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '');
}

global.Kontrol = { otvetVeren: otvetVeren, mestoOshibki: mestoOshibki, BALLY: BALLY, otmetka: otmetka, normSlovo: normSlovo,
  gotovayaTablica: gotovayaTablica, gotovyeNomera: gotovyeNomera, ZADACHI: ZADACHI };
})(typeof window !== 'undefined' ? window : globalThis);
