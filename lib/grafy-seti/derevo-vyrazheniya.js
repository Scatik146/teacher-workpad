/* ===== Дерево выражения — часть общего модуля lib/grafy-seti (задание 049, урок 4 из 4 + контрольная) =====
   Подключать после grafy-seti.js: добавляет слова в GrafySeti, готовое не меняет.
   Источник способов — ii-komanda komanda/chernoviki/teacher-workpad/9-grafy-derevya/razbory.md, «Экран 4»:
   - полная скобочная запись; номера скобок: внешняя — 0, «(» +1, «)» −1, из нуля в ноль (учитель 04.12 22:27–22:29);
   - рисунок «как на доске»: чем меньше номер — тем крупнее скобка, номер в нижнем индексе, над действием — номер в кружке (22:31–22:34);
   - дерево: корень — действие в скобках 0, слева — левая часть, справа — правая; повторяем в частях до чисел;
   - записи по дереву: функциональная — сверху вниз, имя(левая; правая), add sub mul div; LCR и польская — от нижнего левого листа вверх;
   - стек — стаканом с пружинкой и платформой (22:38).
   Выражение урока — {tokeny, nomera, poryadok, derevo:{z, t, d:[л, п], v}, polsk, funkc, zapis, otvet, stek} (собирает urok4_dannye.py).
   Состояние рисунка — {nomera:{токен: n}, krug:{токен: n}, karta:{путь: токен}, svet:[токены], uzly:[пути], tekushchij, stroki:{polsk, funkc, lcr}};
   путь узла — строка из L и R от корня ('' — корень). В Node (без DOM) работают рисунки и шаги — тест test.cjs.
   Код — по-фортовски (ii-komanda pravila/KOD-PO-FORTOVSKI.md); ДРАКОН-лист — drakon-list-derevo.md. */
(function (global) {
'use strict';
var G = global.GrafySeti;
var ZNAKI = ['+', '−', '×', ':'], IMENA = { '+': 'add', '−': 'sub', '×': 'mul', ':': 'div' };
var R_UZLA = 19, STUPEN = 80, ZAZOR = 22, LINIYA = 72, PUSTO = '□';
var CVETA = ['#555', '#06c', '#2e9a6b', '#c60', '#a0a', '#b00', '#088'];
var INSTRUMENTY = [['nomer', 'Номер скобки'], ['krug', 'Номер действия'], ['derevo', 'В дерево'], ['lastik', 'Ластик']];

/* ---------- запись: скобки, знаки, части ---------- */
// znak: токен — знак действия
function znak(t) {
  return ZNAKI.indexOf(t) >= 0;
}
// skobka: токен — скобка
function skobka(t) {
  return t === '(' || t === ')';
}
// esc: текст для SVG и HTML (внутри тега; кавычки можно)
function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// para: номер закрывающей скобки для открывающей i
function para(z, i) {
  var g = 0, j = i;
  for (; j < z.tokeny.length; j++) { g += z.tokeny[j] === '(' ? 1 : z.tokeny[j] === ')' ? -1 : 0; if (g === 0) break; }
  return j;
}
// otkrytaya: открывающая скобка, внутри которой стоит токен i (ближайшая незакрытая слева)
function otkrytaya(z, i) {
  var stopka = [];
  z.tokeny.slice(0, i).forEach((t, k) => { if (t === '(') stopka.push(k); if (t === ')') stopka.pop(); });
  return stopka[stopka.length - 1];
}
// uroven: номер скобок, в которых стоит действие i
function uroven(z, i) {
  return z.nomera[otkrytaya(z, i)];
}
// chast: токены части, которую считает действие i (от его открывающей до закрывающей)
function chast(z, i) {
  var a = otkrytaya(z, i), b = para(z, a), o = [];
  for (var k = a; k <= b; k++) o.push(k);
  return o;
}
// tekstChasti: часть записью без пробелов
function tekstChasti(z, i) {
  return chast(z, i).map(k => z.tokeny[k]).join('');
}
// skobkiPoPoryadku: номера токенов-скобок слева направо
function skobkiPoPoryadku(z) {
  return z.tokeny.map((t, i) => i).filter(i => skobka(z.tokeny[i]));
}
// dejstviyaPoPoryadku: номера токенов-знаков в порядке выполнения (номер в кружке 1, 2, …)
function dejstviyaPoPoryadku(z) {
  return Object.keys(z.poryadok).sort((a, b) => z.poryadok[a] - z.poryadok[b]).map(Number);
}

/* ---------- дерево ответа: пути и обходы ---------- */
// uzelPoPuti: узел дерева по пути из L и R
function uzelPoPuti(d, put) {
  return put.split('').reduce((u, c) => u && u.d ? u.d[c === 'L' ? 0 : 1] : null, d);
}
// obhod: пути всех узлов — 'do' (узел, левая, правая: сверху вниз) или 'posle' (левая, правая, узел: снизу вверх)
function obhod(d, kak, put) {
  var p = put || '', deti = d.d ? obhod(d.d[0], kak, p + 'L').concat(obhod(d.d[1], kak, p + 'R')) : [];
  return kak === 'do' ? [p].concat(deti) : deti.concat([p]);
}
// putiDejstvij: пути узлов-знаков в обходе kak
function putiDejstvij(z, kak) {
  return obhod(z.derevo, kak).filter(p => uzelPoPuti(z.derevo, p).d);
}
// polnayaKarta: {путь: токен} всего дерева ответа
function polnayaKarta(z) {
  var o = {};
  obhod(z.derevo, 'do').forEach(p => { o[p] = uzelPoPuti(z.derevo, p).z; });
  return o;
}
// putPoTokenu: путь узла с токеном i в дереве ответа
function putPoTokenu(z, i) {
  return obhod(z.derevo, 'do').filter(p => uzelPoPuti(z.derevo, p).z === i)[0];
}
// znachenie: значение узла (число листа или v)
function znachenie(u) {
  return u.d ? u.v : Number(u.t);
}
// polskayaUzla: польская запись поддерева
function polskayaUzla(u) {
  return u.d ? polskayaUzla(u.d[0]) + ' ' + polskayaUzla(u.d[1]) + ' ' + u.t : u.t;
}
// lcrUzla: LCR поддерева — каждое действие в скобках
function lcrUzla(u) {
  return u.d ? '(' + lcrUzla(u.d[0]) + ' ' + u.t + ' ' + lcrUzla(u.d[1]) + ')' : u.t;
}
// funkcUzla: функциональная запись поддерева; gotovo — пути раскрытых узлов (нераскрытый знак — □)
function funkcUzla(u, put, gotovo) {
  var raskryt = !u.d || !gotovo || gotovo.indexOf(put) >= 0;
  var o = !u.d ? u.t : IMENA[u.t] + '(' + funkcUzla(u.d[0], put + 'L', gotovo) + '; ' + funkcUzla(u.d[1], put + 'R', gotovo) + ')';
  return raskryt ? o : PUSTO;
}

/* ---------- рисунок записи «как на доске» ---------- */
// razmerSkobki: размер скобки по номеру (меньше номер — крупнее); без номера — средняя
function razmerSkobki(n) {
  return n === undefined || n === null ? 30 : Math.max(22, 52 - 6 * n);
}
// cvetSkobki: цвет скобки по номеру
function cvetSkobki(n) {
  return n === undefined || n === null ? '#555' : CVETA[n % CVETA.length];
}
// risSkobki: скобка и номер в нижнем индексе (+N у открывающей, −N у закрывающей)
function risSkobki(x, t, n) {
  var fs = razmerSkobki(n), base = LINIYA + 0.3 * fs, c = cvetSkobki(n);
  var o = '<text x="' + x + '" y="' + Math.round(base) + '" font-size="' + fs + '" fill="' + c + '">' + t + '</text>';
  if (n !== undefined && n !== null) o += '<text x="' + Math.round(x + 0.36 * fs) + '" y="' + Math.round(base + 0.22 * fs + 6) + '" font-size="13" font-weight="bold" fill="' + c + '">' + (t === '(' ? '+' : '−') + n + '</text>';
  return o;
}
// risZnaka: знак действия и номер в кружке над ним
function risZnaka(x, t, k) {
  var cx = x + 12, o = '';
  if (k) o += '<circle cx="' + cx + '" cy="22" r="12" fill="#fff" stroke="#a40" stroke-width="2"/><text x="' + cx + '" y="27" text-anchor="middle" font-size="14" fill="#a40">' + k + '</text>';
  return o + '<text x="' + cx + '" y="' + (LINIYA + 8) + '" text-anchor="middle" font-size="24">' + t + '</text>';
}
// shirinaTokena: место токена в строке
function shirinaTokena(t, n) {
  return skobka(t) ? 0.36 * razmerSkobki(n) + 20 : znak(t) ? 26 : 14 * t.length + 6;
}
// tokenNaDoske: один токен: фон (щелчок, подсветка), скобка с номером, знак с кружком или число
function tokenNaDoske(m, t, i, s) {
  var w = shirinaTokena(t, s.nomera[i]), fon = s.svet.indexOf(i) >= 0 ? '#fff3b0' : s.vybran === i ? '#dbe8ff' : '#fff';
  m.o.push('<rect x="' + Math.round(m.x - 2) + '" y="34" width="' + Math.round(w + 2) + '" height="64" rx="6" fill="' + fon + '" data-t="' + i + '" class="gs-tok"/>');
  m.o.push(skobka(t) ? risSkobki(Math.round(m.x), t, s.nomera[i]) : znak(t) ? risZnaka(Math.round(m.x), t, s.krug[i]) : '<text x="' + Math.round(m.x + 2) + '" y="' + (LINIYA + 8) + '" font-size="24">' + t + '</text>');
  m.x += w;
}
// svgZapisi: запись выражения в состоянии s
function svgZapisi(z, s) {
  var m = { x: 12, o: [] };
  z.tokeny.forEach((t, i) => tokenNaDoske(m, t, i, s));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + Math.round(m.x + 12) + ' 120" class="gs-zapis" font-family="sans-serif">' + m.o.join('') + '</svg>';
}

/* ---------- рисунок дерева (двоичное — по порядку LCR, у функции — над серединой детей) ---------- */
// derevoIzKarty: узлы для рисунка по карте {путь: токен}; пустое место — кружок пунктиром
function derevoIzKarty(z, karta, put) {
  var i = karta[put], t = i === undefined ? null : z.tokeny[i];
  var u = t === null ? { pusto: true, put: put } : { t: t, put: put };
  if (t !== null && znak(t)) u.d = [derevoIzKarty(z, karta, put + 'L'), derevoIzKarty(z, karta, put + 'R')];
  return u;
}
// derevoFormuly: узлы формулы {t, d} с путями (дети — по номерам 0, 1, 2)
function derevoFormuly(f, put) {
  var u = { t: f.t, put: put || '' };
  if (f.d) u.d = f.d.map((c, k) => derevoFormuly(c, u.put + k));
  return u;
}
// kruglyj: узел рисуется кружком (подпись до 2 знаков), иначе — рамкой
function kruglyj(u) {
  return u.pusto || u.t.length <= 2;
}
// shirinaUzla: ширина узла по подписи
function shirinaUzla(u) {
  return kruglyj(u) ? 2 * R_UZLA : 9 * u.t.length + 22;
}
// razmestit: x и y узлов; m.x — курсор слева направо, m.gl — глубина
function razmestit(u, gl, m) {
  var w = shirinaUzla(u), d = u.d || [], dvoich = d.length === 2;
  if (dvoich) razmestit(d[0], gl + 1, m);
  if (!dvoich) d.forEach(c => razmestit(c, gl + 1, m));
  u.x = d.length && !dvoich ? (d[0].x + d[d.length - 1].x) / 2 : m.x + w / 2;
  if (!d.length || dvoich) m.x += w + ZAZOR;
  if (dvoich) razmestit(d[1], gl + 1, m);
  u.y = 30 + gl * STUPEN; u.w = w; m.gl = Math.max(m.gl, gl);
  return u;
}
// vseUzly: список узлов дерева
function vseUzly(u) {
  return [u].concat((u.d || []).reduce((a, c) => a.concat(vseUzly(c)), []));
}
// vetka: линия от узла к ребёнку
function vetka(a, c) {
  return '<line x1="' + Math.round(a.x) + '" y1="' + a.y + '" x2="' + Math.round(c.x) + '" y2="' + c.y + '" stroke="#335" stroke-width="1.8" class="gs-nenapr"/>';   // ветка без направления — не стрелка (proba-strelki.py)
}
// formaUzla: кружок или рамка узла; svet — подсветка, tek — рамка текущего
function formaUzla(u, svet, tek) {
  var fill = svet ? '#fff3b0' : u.pusto ? '#fff' : u.d ? '#e8f3ff' : '#fff', st = tek ? '#e67e22' : u.pusto ? '#9aa8ba' : u.d ? '#06c' : '#2e9a6b';
  var dop = ' fill="' + fill + '" stroke="' + st + '" stroke-width="' + (tek ? 4 : 2.5) + '"' + (u.pusto ? ' stroke-dasharray="5 4"' : '') + ' data-p="' + u.put + '" class="gs-uz"/>';
  var x = Math.round(u.x);
  return kruglyj(u) ? '<circle cx="' + x + '" cy="' + u.y + '" r="' + R_UZLA + '"' + dop : '<rect x="' + Math.round(u.x - u.w / 2) + '" y="' + (u.y - 15) + '" width="' + u.w + '" height="30" rx="8"' + dop;
}
// risUzla: узел с подписью
function risUzla(u, n) {
  var o = formaUzla(u, n.uzly && n.uzly.indexOf(u.put) >= 0, n.tekushchij === u.put);
  if (!u.pusto) o += '<text x="' + Math.round(u.x) + '" y="' + (u.y + 6) + '" text-anchor="middle" font-size="' + (kruglyj(u) ? 17 : 15) + '">' + esc(u.t) + '</text>';
  return o;
}
// svgUzlov: рисунок готового набора узлов (корень — первый)
function svgUzlov(koren, n) {
  var m = { x: 20, gl: 0 }, uz = vseUzly(razmestit(koren, 0, m));
  var linii = uz.filter(a => a.d).map(a => a.d.map(c => vetka(a, c)).join('')).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + Math.round(Math.max(m.x, 60)) + ' ' + (64 + m.gl * STUPEN) + '" class="gs-derevo" font-family="sans-serif">' + linii + uz.map(a => risUzla(a, n || {})).join('') + '</svg>';
}
// svgDereva: дерево выражения z в состоянии s (по карте; пустые места — пунктиром)
function svgDereva(z, s) {
  return svgUzlov(derevoIzKarty(z, s.karta, ''), s);
}
// svgFormuly: дерево формулы таблицы (у функции веток столько, сколько данных)
function svgFormuly(f, n) {
  return svgUzlov(derevoFormuly(f), n);
}

/* ---------- стек: стакан с пружинкой и платформой (как stek.py) ---------- */
// pruzhina: пружина под платформой
function pruzhina(x0, niz, pr) {
  var t = [];
  for (var k = 0; k < 9; k++) t.push((x0 + (k % 2 ? 14 : 56)) + ',' + Math.round(niz - k * pr / 8));
  return '<polyline points="' + t.join(' ') + '" fill="none" stroke="#888" stroke-width="2"/>';
}
// chisloVStakane: число в стопке (верхнее — жёлтое)
function chisloVStakane(x0, y, v, verh) {
  return '<rect x="' + (x0 + 7) + '" y="' + Math.round(y) + '" width="56" height="20" rx="9" fill="' + (verh ? '#ffe08a' : '#e8f3ff') + '" stroke="#06c" stroke-width="1.5"/>' +
    '<text x="' + (x0 + 35) + '" y="' + Math.round(y + 15) + '" text-anchor="middle" font-size="14">' + v + '</text>';
}
// svgStakana: стакан со стопкой st; vmest — сколько чисел помещается
function svgStakana(st, vmest) {
  var x0 = 20, y0 = 12, niz = y0 + Math.max(150, 22 * vmest + 40), pr = Math.max(14, 70 - 11 * st.length), plat = niz - pr;
  var o = [pruzhina(x0, niz, pr), '<rect x="' + (x0 + 4) + '" y="' + Math.round(plat - 6) + '" width="62" height="6" fill="#777"/>'];
  st.forEach((v, k) => o.push(chisloVStakane(x0, plat - 6 - (k + 1) * 22, v, k === st.length - 1)));
  o.push('<path d="M' + x0 + ',' + y0 + ' L' + x0 + ',' + niz + ' L' + (x0 + 70) + ',' + niz + ' L' + (x0 + 70) + ',' + y0 + '" fill="none" stroke="#335" stroke-width="2.5"/>');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 ' + (niz + 10) + '" class="gs-stakan" font-family="sans-serif">' + o.join('') + '</svg>';
}
// glubinaSteka: сколько чисел бывает в стакане сразу
function glubinaSteka(z) {
  return Math.max.apply(null, z.stek.map(s => s.stek.length));
}

/* ---------- состояние и шаги примера ---------- */
// pustoeDereva: чистая запись и пустое дерево
function pustoeDereva() {
  return { nomera: {}, krug: {}, karta: {}, svet: [], uzly: [], tekushchij: null, vybran: null, stroki: {} };
}
// kopiya: независимая копия состояния
function kopiya(s) {
  return JSON.parse(JSON.stringify(s));
}
// dobavit: шаг — копия прошлого состояния, изменённая izmenit
function dobavit(sp, tekst, izmenit) {
  var s = kopiya(sp[sp.length - 1].sost);
  s.svet = []; s.uzly = []; s.tekushchij = null; izmenit(s); sp.push({ tekst: tekst, sost: s });
}
// tekstSkobki: пояснение к номеру скобки i
function tekstSkobki(z, i) {
  var n = z.nomera[i];
  return z.tokeny[i] === '(' ? '«(» — открывающая: ' + (n === 0 ? 'внешняя скобка — 0.' : (n - 1) + ' + 1 = ' + n + '.') + ' Пишем +' + n + '.'
    : '«)» закрывает скобку ' + n + ': пишем −' + n + (n ? '; дальше счёт идёт от ' + (n - 1) + '.' : '. Из нуля пришли в ноль — скобки расставлены верно.');
}
// tekstDejstviya: пояснение к номеру действия i
function tekstDejstviya(z, i) {
  var u = uzelPoPuti(z.derevo, putPoTokenu(z, i));
  return 'Действие ' + z.poryadok[i] + ': ' + znachenie(u.d[0]) + ' ' + u.t + ' ' + znachenie(u.d[1]) + ' = ' + u.v + ' (скобки ' + uroven(z, i) + '). Больший номер скобок — раньше, при равном — слева направо.';
}
// shagiSkobok: номера скобок слева направо, потом номера действий по порядку
function shagiSkobok(z) {
  var sp = [{ tekst: 'Запись полная скобочная: каждое действие в своих скобках, всё выражение — во внешних. Нумеруем скобки: внешняя — 0, «(» +1, «)» −1.', sost: pustoeDereva() }];
  skobkiPoPoryadku(z).forEach(i => dobavit(sp, tekstSkobki(z, i), s => { s.nomera[i] = z.nomera[i]; s.svet = [i]; }));
  dejstviyaPoPoryadku(z).forEach(i => dobavit(sp, tekstDejstviya(z, i), s => { s.krug[i] = z.poryadok[i]; s.svet = chast(z, i); }));
  dobavit(sp, 'Последнее действие — ' + z.tokeny[z.derevo.z] + ' в скобках 0, ответ: ' + z.otvet + '. Это действие — корень дерева.', s => { s.svet = [z.derevo.z]; });
  return sp;
}
// opisVetki: что стоит в ветке — число или часть
function opisVetki(z, u) {
  return u.d ? 'часть ' + tekstChasti(z, u.z) : 'число ' + u.t;
}
// postavitUzel: в карту — узел-знак по пути p и его дети-числа
function postavitUzel(z, karta, p) {
  var u = uzelPoPuti(z.derevo, p);
  karta[p] = u.z;
  u.d.forEach((c, k) => { if (!c.d) karta[p + (k ? 'R' : 'L')] = c.z; });
}
// tekstUzla: пояснение к узлу-знаку по пути p
function tekstUzla(z, p) {
  var u = uzelPoPuti(z.derevo, p), n = uroven(z, u.z);
  return (p ? 'Часть ' + tekstChasti(z, u.z) + ': последнее действие — ' + u.t + ' (скобки ' + n + ').' : 'Корень — действие в скобках 0: ' + u.t + '.') +
    ' Слева — ' + opisVetki(z, u.d[0]) + ', справа — ' + opisVetki(z, u.d[1]) + '.';
}
// shagiDereva: строим дерево сверху вниз: корень, потом части до чисел
function shagiDereva(z) {
  var s0 = pustoeDereva(), sp;
  skobkiPoPoryadku(z).forEach(i => { s0.nomera[i] = z.nomera[i]; });
  sp = [{ tekst: 'Строим дерево. 1) Скобки пронумерованы. 2) Корень — действие в скобках 0; слева — левая часть, справа — правая. 3) Повторяем в частях до чисел.', sost: s0 }];
  putiDejstvij(z, 'do').forEach(p => dobavit(sp, tekstUzla(z, p), s => { postavitUzel(z, s.karta, p); s.tekushchij = p; s.svet = chast(z, uzelPoPuti(z.derevo, p).z); }));
  dobavit(sp, 'Дерево готово: в листьях — числа, в остальных узлах — знаки действий.', () => null);
  return sp;
}
// shagiZapisej: по дереву — польская и LCR (от нижнего левого листа вверх), функциональная (сверху вниз)
function shagiZapisej(z) {
  var sp = [{ tekst: 'Восстанавливаем записи по дереву.', sost: Object.assign(pustoeDereva(), { karta: polnayaKarta(z) }) }], gotovo = [];
  putiDejstvij(z, 'posle').forEach(p => dobavit(sp, 'Польская — от нижнего левого листа вверх: левая, правая, знак. Узел ' + uzelPoPuti(z.derevo, p).t + ': ' + polskayaUzla(uzelPoPuti(z.derevo, p)) + '.',
    s => { s.stroki.polsk = obhod(z.derevo, 'posle').slice(0, obhod(z.derevo, 'posle').indexOf(p) + 1).map(q => uzelPoPuti(z.derevo, q).t).join(' '); s.tekushchij = p; }));
  putiDejstvij(z, 'do').forEach(p => { gotovo = gotovo.concat([p]); var g = gotovo.slice(); dobavit(sp, 'Функциональная — сверху вниз: имя(левая; правая). Узел ' + uzelPoPuti(z.derevo, p).t + ' → ' + IMENA[uzelPoPuti(z.derevo, p).t] + '(…; …).',
    s => { s.stroki.funkc = funkcUzla(z.derevo, '', g); s.tekushchij = p; }); });
  putiDejstvij(z, 'posle').forEach(p => dobavit(sp, 'LCR — от нижнего левого листа вверх: (левая знак правая), каждое действие в скобках. Узел ' + uzelPoPuti(z.derevo, p).t + ': ' + lcrUzla(uzelPoPuti(z.derevo, p)) + '.',
    s => { s.stroki.lcr = lcrUzla(uzelPoPuti(z.derevo, p)); s.tekushchij = p; }));
  dobavit(sp, 'Готово. LCR совпала с исходной записью — значит, дерево построено верно.', () => null);
  return sp;
}
// shagiSteka: счёт по польской записи стаканом — [{tekst, sost:{i}}]
function shagiSteka(z) {
  var sp = [{ tekst: 'Польская запись: ' + z.polsk + '. Читаем слева направо: число — кладём в стакан, знак — снимаем два верхних, считаем, результат кладём обратно.', sost: { i: -1 } }];
  z.stek.forEach((s, i) => sp.push({ tekst: (znak(s.tok) ? 'Знак ' + s.tok + ': снимаем два верхних (первым — правое), ' + s.podp + ', кладём результат.' : 'Число ' + s.tok + ' — кладём сверху.') +
    (i === z.stek.length - 1 ? ' В стакане одно число — ответ: ' + s.stek[0] + '.' : ''), sost: { i: i } }));
  return sp;
}

/* ---------- на экране ---------- */
// sozdat: новый элемент с классом
function sozdat(teg, klass, tekst) {
  var e = document.createElement(teg);
  if (klass) e.className = klass;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}
// knopka: кнопка с надписью; щелчок — действие
function knopka(tekst, klass, dejstvie) {
  var b = sozdat('button', klass, tekst);
  b.type = 'button'; b.onclick = dejstvie;
  return b;
}
// prochitat: сохранённое состояние или null
function prochitat(k) {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(k)); } catch (e) { s = null; }
  return s;
}
// zapisat: записать состояние; памяти нет — урок идёт дальше
function zapisat(k, s) {
  try { localStorage.setItem(k, JSON.stringify(s)); } catch (e) { k = null; }
}
// stroki: три записи под деревом (что уже написано)
function stroki(s) {
  return [['polsk', 'Польская'], ['funkc', 'Функциональная'], ['lcr', 'LCR']].filter(p => s.stroki[p[0]])
    .map(p => '<div class="gs-dv-str"><b>' + p[1] + ':</b> ' + esc(s.stroki[p[0]]) + '</div>').join('');
}
// perenarisovat: запись, дерево и строки в состоянии v.sost
function perenarisovat(v) {
  v.zapis.innerHTML = svgZapisi(v.z, v.sost); v.derevo.innerHTML = svgDereva(v.z, v.sost); v.stroki.innerHTML = stroki(v.sost);
  if (v.klyuch) zapisat(v.klyuch, v.sost);
}
// shchelchokDereva: щелчок по токену записи ('t') или узлу дерева ('p') — тренажёру или инструменту
function shchelchokDereva(v, e) {
  var t = e.target.getAttribute('data-t'), p = e.target.getAttribute('data-p');
  var chto = t !== null ? ['t', Number(t)] : p !== null ? ['p', p] : null;
  if (chto && v.perehvat) v.perehvat(chto[0], chto[1]);
  else if (chto && v.panel) primenitDerevo(v, chto[0], chto[1]);
}
// pokazatDerevo: запись «как на доске», дерево и строки записей; nastr.instrumenty — отметки ученика, nastr.klyuch — память
function pokazatDerevo(el, z, nastr) {
  var n = nastr || {}, v = { z: z, klyuch: n.klyuch, instrument: 'nomer', sost: (n.klyuch && prochitat(n.klyuch)) || pustoeDereva() };
  el.innerHTML = ''; el.classList.add('gs', 'gs-dv');
  if (n.instrumenty) { v.panel = panelDereva(v); el.appendChild(v.panel); }
  ['zapis', 'derevo', 'stroki'].forEach(k => { v[k] = sozdat('div', 'gs-dv-' + k); el.appendChild(v[k]); });
  v.perenarisovat = () => perenarisovat(v); v.ustanovit = s => { v.sost = kopiya(s); v.perenarisovat(); };
  el.addEventListener('click', e => shchelchokDereva(v, e));
  v.perenarisovat();
  return v;
}
// pokazatStek: стакан и польская запись; ustanovit({i}) — показать шаг i (−1 — пустой стакан)
function pokazatStek(el, z) {
  var v = { z: z, ris: sozdat('div', 'gs-st-ris'), str: sozdat('div', 'gs-st-str') };
  el.innerHTML = ''; el.classList.add('gs', 'gs-st'); el.appendChild(v.str); el.appendChild(v.ris);
  v.ustanovit = s => { v.ris.innerHTML = svgStakana(s.i < 0 ? [] : z.stek[s.i].stek, glubinaSteka(z)); v.str.innerHTML = polskayaSUkazatelem(z, s.i); };
  v.ustanovit({ i: -1 });
  return v;
}
// polskayaSUkazatelem: польская запись, прочитанный токен выделен
function polskayaSUkazatelem(z, i) {
  return z.polsk.split(' ').map((t, k) => '<span class="' + (k === i ? 'gs-st-tek' : k < i ? 'gs-st-bylo' : '') + '">' + esc(t) + '</span>').join(' ');
}

/* ---------- инструменты ученика (задачи 2–4): всё сам, программа не проверяет ---------- */
// panelDereva: кнопки инструментов, поле номера скобки, «Стереть всё»
function panelDereva(v) {
  var p = sozdat('div', 'gs-panel');
  INSTRUMENTY.forEach(t => { var b = knopka(t[1], '', () => { v.instrument = t[0]; v.sost.vybran = null; obnovitPanelDereva(v); v.perenarisovat(); }); b.dataset.i = t[0]; p.appendChild(b); });
  v.vvod = sozdat('input', 'gs-dv-vvod'); v.vvod.inputMode = 'numeric'; v.vvod.placeholder = '№'; v.vvod.setAttribute('aria-label', 'Номер скобки');
  v.vvod.onkeydown = e => { if (e.key === 'Enter') zapisatNomer(v); };
  p.appendChild(v.vvod); p.appendChild(knopka('Стереть всё', 'gs-steret', () => v.ustanovit(pustoeDereva())));
  setTimeout(() => obnovitPanelDereva(v));
  return p;
}
// obnovitPanelDereva: подсветить инструмент; поле номера — только у «Номер скобки»
function obnovitPanelDereva(v) {
  v.panel.querySelectorAll('button[data-i]').forEach(b => b.classList.toggle('gs-vybran', b.dataset.i === v.instrument));
  v.vvod.hidden = v.instrument !== 'nomer';
}
// zapisatNomer: номер из поля — выбранной скобке, дальше выбрана следующая скобка
function zapisatNomer(v) {
  var i = v.sost.vybran, t = v.vvod.value.trim().replace(/^[+−-]/, ''), sk = skobkiPoPoryadku(v.z);
  if (i === null || i === undefined) i = null;
  if (i !== null && t === '') delete v.sost.nomera[i]; else if (i !== null) v.sost.nomera[i] = Number(t);
  v.sost.vybran = sk[sk.indexOf(i) + 1] === undefined ? null : sk[sk.indexOf(i) + 1]; v.vvod.value = ''; v.perenarisovat(); v.vvod.focus();
}
// sledKrug: следующий номер действия — на 1 больше самого большого
function sledKrug(s) {
  return Object.keys(s.krug).reduce((m, k) => Math.max(m, s.krug[k]), 0) + 1;
}
// steretVetku: убрать узел по пути p и всё под ним
function steretVetku(karta, p) {
  Object.keys(karta).filter(q => q.indexOf(p) === 0).forEach(q => { delete karta[q]; });
}
// vDerevo: «В дерево» — щелчок по числу или знаку берёт его, щелчок по пустому месту ставит
function vDerevo(v, chto, x) {
  var s = v.sost, t = chto === 't' ? v.z.tokeny[x] : null;
  if (t !== null && !skobka(t)) s.vybran = x;
  if (chto === 'p' && s.vybran !== null && s.karta[x] === undefined) { s.karta[x] = s.vybran; s.vybran = null; }
}
// lastikDereva: ластик — номер скобки, номер действия или ветка дерева
function lastikDereva(v, chto, x) {
  if (chto === 't') { delete v.sost.nomera[x]; delete v.sost.krug[x]; }
  if (chto === 'p') steretVetku(v.sost.karta, x);
}
// primenitDerevo: инструмент к токену записи или узлу дерева
function primenitDerevo(v, chto, x) {
  var s = v.sost, i = v.instrument, t = chto === 't' ? v.z.tokeny[x] : '';
  if (i === 'nomer' && skobka(t)) { s.vybran = x; v.vvod.value = s.nomera[x] === undefined ? '' : s.nomera[x]; }
  if (i === 'krug' && znak(t)) s.krug[x] = s.krug[x] ? undefined : sledKrug(s);
  if (i === 'derevo') vDerevo(v, chto, x);
  if (i === 'lastik') lastikDereva(v, chto, x);
  v.perenarisovat();
  if (i === 'nomer' && skobka(t)) v.vvod.focus();
}

/* ---------- тренажёр (задача 1): каждый шаг делает ученик, программа проверяет и объясняет ---------- */
// dejstviyaTrenazhera: что ждём от ученика по порядку — номера скобок, номера действий, дерево, польская, функциональная
function dejstviyaTrenazhera(z) {
  var o = skobkiPoPoryadku(z).map(i => ({ vid: 'nomer', nado: i, otvet: z.nomera[i] }));
  o = o.concat(dejstviyaPoPoryadku(z).map(i => ({ vid: 'krug', nado: i })));
  o = o.concat(putiDejstvij(z, 'do').map(p => ({ vid: 'derevo', nado: uzelPoPuti(z.derevo, p).z, put: p })));
  o = o.concat(obhod(z.derevo, 'posle').map(p => ({ vid: 'polsk', nado: p })));
  return o.concat(obhod(z.derevo, 'do').map(p => ({ vid: 'funkc', nado: p })));
}
// prosba: что сделать на шаге d
function prosba(z, d) {
  var u = d.put !== undefined ? uzelPoPuti(z.derevo, d.put) : null;
  var o = { nomer: 'Какой номер у выделенной скобки? Впиши число и нажми «Проверить».', krug: 'Какое действие выполняется следующим? Щёлкни по его знаку.',
    derevo: u && (d.put ? 'Выделена часть ' + tekstChasti(z, u.z) + '. Какое действие в ней последнее? Щёлкни по знаку.' : 'Какое действие — корень дерева? Щёлкни по знаку.'),
    polsk: 'Польская: от нижнего левого листа вверх — левая, правая, знак. Щёлкни по следующему узлу дерева.',
    funkc: 'Функциональная: сверху вниз — имя(левая; правая). Щёлкни по следующему узлу дерева.' };
  return o[d.vid];
}
// pochemuNomer: объяснение ошибки в номере скобки
function pochemuNomer(z, d) {
  var n = d.otvet;
  return z.tokeny[d.nado] === '(' ? (n === 0 ? 'Это внешняя скобка — у неё 0.' : 'Перед ней открыта скобка ' + (n - 1) + '; открывающая: +1 → ' + n + '.')
    : 'Закрывающая получает номер своей пары — той «(», которую она закрывает.';
}
// pochemuKrug: объяснение ошибки в порядке действий
function pochemuKrug(z, d, x) {
  return !znak(z.tokeny[x]) ? 'Щёлкни по знаку действия.' : z.poryadok[x] < z.poryadok[d.nado] ? 'Это действие уже пронумеровано.'
    : uroven(z, x) < uroven(z, d.nado) ? 'У этого знака скобки ' + uroven(z, x) + ', а есть действие в скобках ' + uroven(z, d.nado) + ' — больший номер раньше.'
    : 'Номера скобок равны — тогда слева направо.';
}
// pochemuDerevo: объяснение ошибки в корне части
function pochemuDerevo(z, d, x) {
  var ch = chast(z, d.nado);
  return !znak(z.tokeny[x]) ? 'Щёлкни по знаку действия.' : ch.indexOf(x) < 0 ? 'Этот знак не из выделенной части.'
    : 'У этого знака скобки ' + uroven(z, x) + '; последнее действие части — в самых внешних её скобках (' + uroven(z, d.nado) + ').';
}
// pochemuObhod: объяснение ошибки в обходе дерева
function pochemuObhod(d) {
  return d.vid === 'polsk' ? 'Не тот узел. Польская: сначала левая ветка до самого низа, потом правая, потом знак над ними.'
    : 'Не тот узел. Функциональная: сначала знак, потом его левая ветка целиком, потом правая.';
}
// sdelat: шаг d — в состояние тренажёра
function sdelat(t, d) {
  var s = t.v.sost, z = t.z;
  if (d.vid === 'nomer') s.nomera[d.nado] = d.otvet;
  if (d.vid === 'krug') s.krug[d.nado] = z.poryadok[d.nado];
  if (d.vid === 'derevo') postavitUzel(z, s.karta, d.put);
  if (d.vid === 'polsk') { t.polsk.push(d.nado); s.stroki.polsk = t.polsk.map(q => uzelPoPuti(z.derevo, q).t).join(' '); }
  if (d.vid === 'funkc') { t.funkc.push(d.nado); s.stroki.funkc = funkcUzla(z.derevo, '', t.funkc.filter(q => uzelPoPuti(z.derevo, q).d)); }
}
// poryadokPrav: шаг сделан — дальше или конец
function poryadokPrav(t, pohvala) {
  t.i++;
  if (t.i >= t.sp.length) zavershit(t); else prosit(t, pohvala);
}
// prosit: подсветить нужное и сказать, что делать
function prosit(t, pohvala) {
  var d = t.sp[t.i], s = t.v.sost;
  s.svet = d.vid === 'nomer' ? [d.nado] : d.vid === 'derevo' ? chast(t.z, d.nado) : [];
  s.uzly = d.vid === 'polsk' ? t.polsk.slice() : d.vid === 'funkc' ? t.funkc.slice() : [];
  s.tekushchij = d.vid === 'derevo' ? null : s.tekushchij; t.pole.hidden = d.vid !== 'nomer'; t.v.perenarisovat();
  skazatDerevo(t, (pohvala ? pohvala + ' ' : '') + prosba(t.z, d), pohvala ? 'gs-da' : '');
  if (d.vid === 'nomer') { t.vvod.value = ''; t.vvod.focus(); }
}
// zavershit: всё сделано — итог тренажёра
function zavershit(t) {
  t.v.sost.svet = []; t.pole.hidden = true; t.knShag.disabled = true; t.v.perenarisovat();
  skazatDerevo(t, 'Готово! Дерево и записи построены. Посчитай значение (по польской — стаканом или по дереву снизу вверх) и впиши три ответа справа.', 'gs-da');
}
// skazatDerevo: подсказка тренажёра (gs-da — верно, gs-net — ошибка)
function skazatDerevo(t, tekst, kak) {
  t.tekst.textContent = tekst; t.tekst.className = 'gs-trtekst ' + (kak || '');
}
// proveritOtvet: ответ ученика на шаге — верно: дальше; неверно: объяснение
function proveritOtvet(t, chto, x) {
  var d = t.sp[t.i], z = t.z;
  var verno = d.vid === 'nomer' ? Number(String(x).replace(/^[+−-]/, '')) === d.otvet : (d.vid === 'polsk' || d.vid === 'funkc') ? chto === 'p' && x === d.nado : chto === 't' && x === d.nado;
  var pochemu = d.vid === 'nomer' ? pochemuNomer(z, d) : d.vid === 'krug' ? pochemuKrug(z, d, x) : d.vid === 'derevo' ? pochemuDerevo(z, d, x) : pochemuObhod(d);
  if (verno) { sdelat(t, d); poryadokPrav(t, 'Верно.'); } else skazatDerevo(t, 'Не так. ' + pochemu + ' ' + prosba(z, d), 'gs-net');
}
// zaMenya: «Шаг» — сделать нужный шаг за ученика
function zaMenya(t) {
  if (t.i < t.sp.length) { sdelat(t, t.sp[t.i]); poryadokPrav(t, 'Сделано за тебя.'); }
}
// nachatDerevo: сначала — чистая запись, первая просьба
function nachatDerevo(t) {
  t.i = 0; t.polsk = []; t.funkc = []; t.knShag.disabled = false; t.v.ustanovit(pustoeDereva());
  prosit(t, '');
}
// trenazherDereva: тренажёр: ученик нумерует скобки и действия, строит дерево, обходит его для польской и функциональной
function trenazherDereva(elKnopok, elTeksta, z, v) {
  var t = { z: z, v: v, tekst: elTeksta, sp: dejstviyaTrenazhera(z), pole: sozdat('span', 'gs-trvvod'), vvod: sozdat('input') };
  t.knShag = knopka('Шаг ▶', 'gs-shag', () => zaMenya(t)); t.vvod.inputMode = 'numeric'; t.vvod.setAttribute('aria-label', 'Номер скобки');
  t.vvod.onkeydown = e => { if (e.key === 'Enter') proveritOtvet(t, 'n', t.vvod.value); };
  [t.vvod, knopka('Проверить', 'gs-proverit', () => proveritOtvet(t, 'n', t.vvod.value))].forEach(e => t.pole.appendChild(e));
  elKnopok.innerHTML = ''; [knopka('Сначала', 'gs-snachala', () => nachatDerevo(t)), t.knShag, t.pole].forEach(e => elKnopok.appendChild(e));
  v.perehvat = (chto, x) => { if (t.i < t.sp.length && t.sp[t.i].vid !== 'nomer') proveritOtvet(t, chto, x); };
  nachatDerevo(t);
  return { nachat: () => nachatDerevo(t), shag: () => zaMenya(t), gotov: () => t.i >= t.sp.length };
}

/* ---------- ответы ученика: сравнение записей ---------- */
// normZapis: запись для сравнения — знаки как на доске, «,» как «;», пробелы по одному, маленькие буквы
function normZapis(s) {
  return String(s).toLowerCase().replace(/[*xх·]/g, '×').replace(/[/÷]/g, ':').replace(/[-–—]/g, '−').replace(/,/g, ';')
    .replace(/([+−×:;()])/g, ' $1 ').replace(/\s+/g, ' ').trim();
}
// ravnyZapisi: ответ ученика совпадает с записью (пробелы и вид знаков не важны)
function ravnyZapisi(otvet, nado) {
  return normZapis(otvet) === normZapis(nado);
}

Object.assign(G, {
  svgZapisi: svgZapisi, svgDereva: svgDereva, svgFormuly: svgFormuly, svgStakana: svgStakana, polnayaKarta: polnayaKarta,
  pustoeDereva: pustoeDereva, shagiSkobok: shagiSkobok, shagiDereva: shagiDereva, shagiZapisej: shagiZapisej, shagiSteka: shagiSteka,
  obhod: obhod, uzelPoPuti: uzelPoPuti, polskayaUzla: polskayaUzla, funkcUzla: funkcUzla, lcrUzla: lcrUzla, glubinaSteka: glubinaSteka,
  dejstviyaTrenazhera: dejstviyaTrenazhera, pokazatDerevo: pokazatDerevo, pokazatStek: pokazatStek, trenazherDereva: trenazherDereva,
  normZapis: normZapis, ravnyZapisi: ravnyZapisi
});
})(typeof window !== 'undefined' ? window : globalThis);
