// Тест общего модуля графов (задание 049). Запуск из корня сайта:
//   node lib/grafy-seti/test.cjs [dannye.js урока …] [--svg папка]
// Без данных — встроенная маленькая сеть из puti.py; dannye.js урока волны (graf4, labirint6) — проверка волны; урока Дейкстры (primer.ves) — таблица учителя. С --svg — рисунки всех ответов для nalozheniya.py.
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
const volnovye = [];   // уроки волны (урок 2): {graf4, labirint6, zadachi}
const dejkstrovye = [];   // уроки Дейкстры (урок 3): {primer, zadachi} с ценами рёбер ves
args.forEach(f => { delete globalThis.DANNYE_URKA; require(path.resolve(f));
  const d = globalThis.DANNYE_URKA;
  if (d.graf4) volnovye.push([f, [d.graf4, d.labirint6].concat(d.zadachi)]);
  else if (d.primer.ves) dejkstrovye.push([f, [d.primer].concat(d.zadachi)]); else nabory.push([f, [d.primer].concat(d.zadachi)]); });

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
// volna: числа волны модуля = числам json черновика; последний шаг — те же числа; сундук и шагов — как в json
let volnRisunkov = 0;
volnovye.forEach(([imya, grafy]) => grafy.forEach((g, n) => {
  const w = G.volna(g), sh = G.shagiVolny(g), konec = sh[sh.length - 1].sost.chisla, d = G.samayaDalnyaya(w.ch);
  proverit(JSON.stringify(Object.keys(g.ch).sort().map(u => [u, g.ch[u]])) === JSON.stringify(Object.keys(w.ch).sort().map(u => [u, w.ch[u]])), imya + ' #' + n + ': волна ≠ json');
  proverit(Object.keys(g.ch).every(u => konec[u] === g.ch[u]), imya + ' #' + n + ': последний шаг ≠ json');
  proverit(Object.keys(w.ch).length === g.n * g.n, imya + ' #' + n + ': не все комнаты достижимы');
  if (g.sunduk) proverit(d[0] === g.sunduk && d[1] === g.shagov, `${imya} #${n}: сундук ${d} ≠ ${g.sunduk} ${g.shagov}`);
  if (g.sunduk) proverit(sh[sh.length - 1].tekst.indexOf(g.sunduk + ', ' + g.shagov + ' ') >= 0, `${imya} #${n}: последний шаг «${sh[sh.length - 1].tekst}»`);
  if (papkaSvg) { fs.mkdirSync(papkaSvg, { recursive: true });
    [['pusto', null], ['otvet', sh[sh.length - 1].sost]].concat(sh.slice(1, -1).map((x, i) => ['shag' + (i + 1), x.sost])).forEach(([k, st]) => {
      fs.writeFileSync(path.join(papkaSvg, `volna-${n}-${k}.svg`), G.svgVolny(g, st, { udar: true })); volnRisunkov++; });
  }
}));
// razbory.md, Экран 2: волны графа 4×4 «0 Е; 1 БКД; 2 АПИЛ; 3 НРМ; 4 ЗС; 5 ГЖ; 6 В»
volnovye.forEach(([imya, grafy]) => proverit(G.volna(grafy[0]).volny.map(v => v.join('')).join(' ') === 'Е БКД АПИЛ НРМ ЗС ГЖ В', imya + ': волны графа 4×4 ≠ razbory.md'));
// Дейкстра: ответ способом учителя = json (обычный, без X, через X); последний шаг называет ответ; у каждой цены есть место;
// в шапке обведены те же вершины, что обведены в строках (учитель 05.12 00:31); у стрелки — треугольник
let dejkRisunkov = 0;
dejkstrovye.forEach(([imya, grafy]) => grafy.forEach((g, n) => {
  const o = g.otvety, m = G.mestaVesov(g);
  Object.keys(g.ves).forEach(d => proverit(m[d], imya + ' #' + n + ': нет места для цены ' + d));
  [['vse', { vid: 'vse' }, o.vse], ['bez', { vid: 'bez', x: o.bez[0] }, o.bez[1]], ['cherez', { vid: 'cherez', x: o.cherez[0] }, o.cherez[1]]].forEach(([k, q, nado]) => {
    const sh = G.shagiDejkstry(g, q), konec = sh[sh.length - 1];
    proverit(G.otvetDejkstry(g, q) === nado, `${imya} #${n} ${k}: ${G.otvetDejkstry(g, q)} ≠ ${nado}`);
    proverit(konec.tekst.indexOf('ответ: ' + nado + '.') >= 0, `${imya} #${n} ${k}: последний шаг «${konec.tekst}»`);
    const vObv = konec.sost.obv.map(x => x.split('-')[1]);
    proverit(vObv.every(u => konec.sost.shapka.indexOf(u) >= 0) && konec.sost.shapka.every(u => vObv.indexOf(u) >= 0), `${imya} #${n} ${k}: шапка ≠ обведённым`);
    proverit((G.tablicaDejkstry(g, konec.sost).match(/gs-krug/g) || []).length === konec.sost.obv.length + konec.sost.shapka.length, `${imya} #${n} ${k}: кружков не столько`);
    if (papkaSvg) { fs.mkdirSync(papkaSvg, { recursive: true });
      fs.writeFileSync(path.join(papkaSvg, `dejkstra-${dejkstrovye.findIndex(x => x[0] === imya)}-${n}-${k}.svg`), G.svgDejkstry(g, konec.sost)); dejkRisunkov++; }
  });
  const r = G.svgDejkstry(g);
  proverit((r.match(/<polygon /g) || []).length === (g.napravlen ? Object.keys(g.ves).length : 0), imya + ' #' + n + ': треугольников не столько, сколько стрелок');
}));
[['oo', '∞'], ['оо', '∞'], ['беск', '∞'], ['07', '7'], ['8', '8']].forEach(([s, nado]) => proverit(G.normBesk(s) === nado, 'normBesk ' + s));
[[1, 'шаг'], [3, 'шага'], [8, 'шагов'], [11, 'шагов'], [22, 'шага']].forEach(([m, nado]) => proverit(G.slovoShag(m) === nado, 'slovoShag ' + m));
[['12+3×4', 24], ['165-132', 33], ['10÷4', 2.5], ['7÷0', null], ['3+', null], ['1+1+1', 3], ['2*3/6', 1]]
  .forEach(([s, nado]) => proverit(G.vychislit(s) === nado, 'калькулятор ' + s + ' → ' + G.vychislit(s)));
console.log('наборов', nabory.length, '| рисунков', svgVsego, '| уроков волны', volnovye.length, '| рисунков волны', volnRisunkov, '| уроков Дейкстры', dejkstrovye.length, '| рисунков Дейкстры', dejkRisunkov, '| ошибок', oshibok);
process.exit(oshibok ? 1 : 0);
