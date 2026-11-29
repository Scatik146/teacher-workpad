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
// cikly: попадания по циклам при разметке nabor0 и верной доразметке
function cikly(nabor0) {
  let nabor = nabor0.slice();
  const itog = [];
  T.cikly.forEach((c) => { itog.push(Uchenie.proverit(Uchenie.obuchit(nabor), c.frazy).popadanij); nabor = nabor.concat(c.frazy); });
  return [itog.join(' → '), nabor];
}
const [verno, polnyj] = cikly(T.nabor);
sravnit('циклы обучения', verno, '3 → 3 → 4');
sravnit('после циклов — позвать человека', Uchenie.ugadat(Uchenie.obuchit(polnyj), T.kontrolnayaFraza.tekst).metka, 'позвать человека');
const plohoj = T.nabor.map((f, i) => i === 1 ? { tekst: f.tekst, metka: 'записаться' } : f);
sravnit('контрпример: метка неверна', cikly(plohoj)[0].split(' → ')[0], '2');
sravnit('без ярлыка «позвать человека» бот хочет записать', Uchenie.ugadat(Uchenie.obuchit(T.nabor.concat(T.cikly[0].frazy, T.cikly[1].frazy)), 'Я не хочу общаться с ботом! Позовите человека').metka, 'записаться');
sravnit('9 сочетаний прайса', T.prajs.flat().length, T.mastera.length * T.uslugi.length);
process.exitCode = oshibok ? 1 : 0;
