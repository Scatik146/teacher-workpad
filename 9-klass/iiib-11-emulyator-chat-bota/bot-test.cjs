/* bot-test.cjs: тест бота и обучения — node bot-test.cjs (код выхода 1 — ошибка). Код по-фортовски. */
'use strict';
global.window = globalThis;
require(__dirname + '/tekst.js');
const T = globalThis.TEKST;
require(__dirname + '/bot.js');
require(__dirname + '/uchenie.js');
const { Bot, Uchenie } = globalThis;
let oshibok = 0;

// sravnit: пример — ожидаемое совпало с полученным
function sravnit(imya, poluchil, nado) {
  const ok = poluchil === nado;
  if (!ok) { oshibok += 1; }
  console.log((ok ? 'пример ok ' : 'ОШИБКА   ') + imya + ' → ' + poluchil + (ok ? '' : '  (надо: ' + nado + ')'));
  return ok;
}

// otvet: ответ бота с заданными вариантами веток
function otvet(vetki, fraza) {
  const B = Bot.novyjBot();
  Object.assign(B.vetki, vetki);
  return Bot.otvetit(B, fraza).otvet;
}

const F = T.frazy.map(f => f.tekst);
sravnit('баг 1: занятое время', otvet({}, F[0]), 'Вы записаны: Анна, стрижка, вторник 14:00.');
sravnit('починка 1', otvet({ zapis: 'verno' }, F[0]), 'Это время у мастера Анна занято, выберите другое.');
sravnit('баг 2: стрижка у Лены', otvet({}, F[2]), 'Стрижка у мастера Лена: 2500 ₽.');
sravnit('починка 2', otvet({ cena: 'verno' }, F[2]), 'Стрижка у мастера Лена: 700 ₽.');
sravnit('баг 2: маникюр у Анны', otvet({}, F[3]), 'Маникюр у мастера Анна: 700 ₽.');
sravnit('баг 3: молчит', otvet({}, F[4]), '');
sravnit('починка 3', otvet({ otmena: 'verno' }, F[4]), 'Запись отменена: Лена, среда 12:00.');
sravnit('ломающая фраза', otvet({ zapis: 'verno', cena: 'verno', otmena: 'verno' }, T.masterskaya.lomayushchaya), T.otvety.obrazec);
sravnit('контрпример: не понял', otvet({}, 'Привет, как дела?'), T.otvety.neponyal);
sravnit('★ кто лучше', otvet({}, 'Кто лучше делает окрашивание?'), 'Лучше всех окрашивание делает Олег.');
sravnit('★ свободно', otvet({}, 'Свободно ли у Олега в пятницу в 18:00?'), 'Нет, у мастера Олег пятница 18:00 занято.');
const m5 = Uchenie.obuchit(T.nabor), m10 = Uchenie.obuchit(T.nabor.concat(T.naborZvezda));
sravnit('обучение на 5', Uchenie.proverit(m5).popadanij, 3);
sravnit('обучение на 10', Uchenie.proverit(m10).popadanij, 4);
const plohoj = T.nabor.map((f, i) => i === 1 ? { tekst: f.tekst, metka: 'записаться' } : f);
sravnit('контрпример: метка неверна', Uchenie.proverit(Uchenie.obuchit(plohoj)).popadanij, 2);
sravnit('9 сочетаний прайса', T.prajs.flat().length, T.mastera.length * T.uslugi.length);
process.exitCode = oshibok ? 1 : 0;
