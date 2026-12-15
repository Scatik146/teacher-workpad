/* Проба контрольной: ответы данных = ответам модуля lib/grafy-seti; верная работа — без ошибок; подложенная ошибка
   найдена на своём месте; ответ — по попыткам и отметка. Запуск из корня сайта:
   node 9-klass/inf-14-kontrolnaya-grafy-derevya/proba.cjs [--svg папка]   (по-фортовски: маленькие слова) */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var PAPKA = __dirname, KOREN = path.join(__dirname, '..', '..');
var oshibok = 0;

// zagruzit: файл скрипта — в общий глобальный объект
function zagruzit(f) {
  vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
}
// proverit: строка «да/НЕТ: что проверяли»; неудача — в счёт ошибок
function proverit(da, chto) {
  if (!da) oshibok++;
  console.log((da ? 'да  ' : 'НЕТ ') + chto);
}
// vernayaRabota: работа ученика без ошибок по задаче n варианта v
function vernayaRabota(n, v) {
  var G = globalThis.GrafySeti, K = globalThis.Kontrol, z = K.ZADACHI[n].dannye(v), sost = null;
  if (n === 1) sost = { chisla: G.chislaPutej(z, z.vopros) };
  if (n === 2) sost = { chisla: Object.assign({}, z.ch) };
  if (n === 3) sost = { kl: Object.assign({}, K.gotovayaTablica(z)) };
  if (n === 4) sost = K.gotovyeNomera(z);
  return { sost: JSON.parse(JSON.stringify(sost)), otvet: String(K.ZADACHI[n].otvet(z)), polsk: z.polsk };
}
// isportit: испортить одно место работы; [работа, ожидаемое начало места]
function isportit(n, r) {
  var s = r.sost, k = null;
  if (n === 1 || n === 2) { k = Object.keys(s.chisla).slice(-1)[0]; s.chisla[k] = Number(s.chisla[k]) + 1; }
  if (n === 3) { k = Object.keys(s.kl).filter(q => s.kl[q] !== '' && s.kl[q] !== '∞').slice(-1)[0]; s.kl[k] = '999'; }
  if (n === 4) { k = Object.keys(s.krug)[0]; s.krug[k] = 99; }
  return [r, n === 4 ? 'номер 1-го знака' : n === 3 ? 'строка ' + (Number(k.split('-')[0]) + 1) : k];
}
// proverkaZadachi: задача n варианта i: ответ, верная работа, испорченная работа
function proverkaZadachi(v, i, n) {
  var K = globalThis.Kontrol, r = vernayaRabota(n, v), plohaya = isportit(n, vernayaRabota(n, v)), m;
  proverit(K.otvetVeren(n, v, r), 'вариант ' + i + ', задача ' + n + ': верный ответ принят');
  proverit(K.mestoOshibki(n, v, r).gde === 'поле «Ответ»', 'вариант ' + i + ', задача ' + n + ': верная работа — ошибок нет');
  m = K.mestoOshibki(n, v, plohaya[0]).gde;
  proverit(m.indexOf(plohaya[1]) >= 0, 'вариант ' + i + ', задача ' + n + ': ошибка найдена — «' + m + '»');
  proverit(!K.otvetVeren(n, v, Object.assign({}, r, { otvet: String(Number(r.otvet) + 1) })), 'вариант ' + i + ', задача ' + n + ': неверный ответ не принят');
}
// sverkaModulya: ответы данных = счёту модуля
function sverkaModulya(v, i) {
  var G = globalThis.GrafySeti, w = G.volna(v.volna).ch, far = G.samayaDalnyaya(w);
  proverit(G.otvet(v.puti, v.puti.vopros) === v.puti.otvet, 'вариант ' + i + ': пути ' + JSON.stringify(v.puti.vopros) + ' = ' + v.puti.otvet);
  proverit(JSON.stringify(w) === JSON.stringify(v.volna.ch) || Object.keys(w).every(u => w[u] === v.volna.ch[u]), 'вариант ' + i + ': волна модуля = данным');
  proverit(far[0] === v.volna.sunduk && far[1] === v.volna.shagov, 'вариант ' + i + ': сундук ' + v.volna.sunduk + ', ' + v.volna.shagov + ' шагов');
  proverit(G.otvetDejkstry(v.dejkstra, v.dejkstra.vopros) === v.dejkstra.otvet, 'вариант ' + i + ': Дейкстра ' + JSON.stringify(v.dejkstra.vopros) + ' = ' + v.dejkstra.otvet);
}
// proverkaNichej: Дейкстра «обычный»: ученик обвёл второй из равных минимумов — это не ошибка (учитель 05.12 22:06: «равные — любая»)
function proverkaNichej(v, i) {
  var G = globalThis.GrafySeti, K = globalThis.Kontrol, z = v.dejkstra, nich = null, sost;
  if (z.vopros.vid !== 'vse') return;
  G.tablicaSVyborom(z, z.vopros, (r, m) => { if (!nich && m.length > 1) nich = [r, m[1]]; return m[0]; });
  sost = G.tablicaSVyborom(z, z.vopros, (r, m) => nich && r === nich[0] ? nich[1] : m[0]);
  proverit(!nich || K.mestoOshibki(3, v, { sost: sost, otvet: String(z.otvet) }).gde === 'поле «Ответ»',
    'вариант ' + i + ', задача 3: ' + (nich ? 'в строке ' + (nich[0] + 1) + ' обвёл второй из равных (' + nich[1] + ') — ошибки нет' : 'равных минимумов нет'));
}
// risunki: SVG всех рисунков с числами — для nalozheniya.py
function risunki(papka, vv) {
  var G = globalThis.GrafySeti;
  fs.mkdirSync(papka, { recursive: true });
  vv.forEach((v, i) => {
    fs.writeFileSync(path.join(papka, 'k' + (i + 1) + '-puti.svg'), G.svg(v.puti, { chisla: G.chislaPutej(v.puti, v.puti.vopros), otmecheno: [], zacherknuto: [], vycherknut: v.puti.vopros.vid === 'bez' ? [v.puti.vopros.x] : [] }));
    fs.writeFileSync(path.join(papka, 'k' + (i + 1) + '-volna.svg'), G.svgVolny(v.volna, { chisla: v.volna.ch, otmecheno: [] }));
    fs.writeFileSync(path.join(papka, 'k' + (i + 1) + '-dejkstra.svg'), G.svgDejkstry(v.dejkstra, G.pustoeDejkstry(0)));
  });
}
// glavnoe: загрузить, проверить все варианты, отметки, рисунки
function glavnoe() {
  ['lib/grafy-seti/grafy-seti.js', 'lib/grafy-seti/derevo-vyrazheniya.js'].forEach(f => zagruzit(path.join(KOREN, f)));
  globalThis.window = globalThis; zagruzit(path.join(PAPKA, 'dannye.js')); zagruzit(path.join(PAPKA, 'proverka.js'));
  var vv = globalThis.DANNYE_URKA.varianty, K = globalThis.Kontrol, i = process.argv.indexOf('--svg');
  vv.forEach((v, j) => { sverkaModulya(v, j + 1); [1, 2, 3, 4].forEach(n => proverkaZadachi(v, j + 1, n)); proverkaNichej(v, j + 1); });
  proverit([[400, 5], [334, 5], [333, 4], [235, 4], [234, 3], [136, 3], [135, 2], [0, 2]].every(p => K.otmetka(p[0]) === p[1]), 'отметки: 334 → 5, 235 → 4, 136 → 3');
  proverit(K.normSlovo(' СерЁгиНО навсегда') === K.normSlovo('серегинонавсегда'), 'кодовое слово: регистр, ё, пробелы не важны');
  if (i > 0) risunki(process.argv[i + 1], vv);
  console.log(oshibok ? 'ошибок: ' + oshibok : 'всё верно');
  process.exitCode = oshibok ? 1 : 0;
}
glavnoe();
