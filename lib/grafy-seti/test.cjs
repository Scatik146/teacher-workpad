// Тест общего модуля графов (задание 049). Запуск из корня сайта:
//   node lib/grafy-seti/test.cjs [dannye.js урока …] [--svg папка]
// Без данных — встроенная маленькая сеть из puti.py. С --svg — рисунки всех ответов для nalozheniya.py.
'use strict';
const fs = require('fs'), path = require('path');
globalThis.window = globalThis;
require('./grafy-seti.js');
const G = globalThis.GrafySeti;
let oshibok = 0;
// proverit: условие не выполнено — счёт ошибок и строка «ОШИБКА»
function proverit(uslovie, tekst) { if (!uslovie) { oshibok++; console.log('ОШИБКА:', tekst); } }

const args = process.argv.slice(2), iSvg = args.indexOf('--svg');
const papkaSvg = iSvg >= 0 ? args.splice(iSvg, 2)[1] : null;
const MALAYA = { uzly: 'АБВГДЕЖ', dugi: ['АБ','АВ','АГ','БВ','БД','ВД','ВЕ','ГВ','ГЕ','ДЕ','ДЖ','ЕЖ'],
  xy: { А:[0,1], Б:[1,0], В:[1,1], Г:[1,2], Д:[2,0], Е:[2,2], Ж:[3,1] } };
const nabory = [['малая', [MALAYA]]];
args.forEach(f => { delete globalThis.DANNYE_URKA; require(path.resolve(f));
  const d = globalThis.DANNYE_URKA; nabory.push([f, [d.primer].concat(d.zadachi)]); });

// puti.py на малой сети (вывод его __main__): обычный 12, без В 3, через Д 8
proverit(G.otvet(MALAYA, { vid: 'vse' }) === 12, 'малая: все');
proverit(G.otvet(MALAYA, { vid: 'bez', x: 'В' }) === 3, 'малая: без В');
proverit(G.otvet(MALAYA, { vid: 'cherez', x: 'Д' }) === 8, 'малая: через Д');

let svgVsego = 0;
nabory.forEach(([imya, seti]) => seti.forEach((set, n) => {
  const m = G.mestaChisel(set);
  set.uzly.split('').forEach(u => proverit(m[u], imya + ' #' + n + ': нет места для числа у ' + u));
  if (!set.otvety) return;
  const vo = [['vse', { vid: 'vse' }, set.otvety.vse], ['bez', { vid: 'bez', x: set.otvety.bez[0] }, set.otvety.bez[1]],
              ['cherez', { vid: 'cherez', x: set.otvety.cherez[0] }, set.otvety.cherez[1]]];
  vo.forEach(([k, q, nado]) => {
    proverit(G.otvet(set, q) === nado, `${imya} #${n} ${k}: ${G.otvet(set, q)} ≠ ${nado}`);
    const sh = G.shagiPutej(set, q), konec = sh[sh.length - 1];
    proverit(konec.tekst.indexOf('ответ: ' + nado + '.') >= 0, `${imya} #${n} ${k}: последний шаг «${konec.tekst}»`);
    if (papkaSvg) { fs.mkdirSync(papkaSvg, { recursive: true });
      fs.writeFileSync(path.join(papkaSvg, `set${nabory.findIndex(x => x[0] === imya)}-${n}-${k}.svg`), G.svg(set, konec.sost)); svgVsego++; }
  });
}));
// nakonechnikiNeRezhut: в рисунке каждого ответа у каждой стрелки треугольник, числа его не задевают (проверка — nalozheniya.py по линиям)
nabory.forEach(([imya, seti]) => seti.forEach((set, n) => {
  const r = G.svg(set, G.shagiPutej(set, { vid: 'vse' }).slice(-1)[0].sost);
  proverit((r.match(/<polygon /g) || []).length === set.dugi.length, imya + ' #' + n + ': треугольников не столько, сколько стрелок');
}));
if (nabory.length > 1) {
  const p = nabory[1][1][0], z = G.zacherknutMimo(p.dugi, p.otvety.cherez[0]);
  proverit(z.length === 13, 'пример: зачёркнуто ' + z.length + ', в razbory.md 13');
}
[['12+3×4', 24], ['165-132', 33], ['10÷4', 2.5], ['7÷0', null], ['3+', null], ['1+1+1', 3], ['2*3/6', 1]]
  .forEach(([s, nado]) => proverit(G.vychislit(s) === nado, 'калькулятор ' + s + ' → ' + G.vychislit(s)));
console.log('наборов', nabory.length, '| рисунков', svgVsego, '| ошибок', oshibok);
process.exit(oshibok ? 1 : 0);
