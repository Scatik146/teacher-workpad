/* ===== Графы и сети — общий модуль серии «Графы и деревья», 9 кл. (задание 049) =====
   Один раз для уроков 1–4 и контрольной (решение учителя 04.12 22:41).
   - рисует сеть {uzly, dugi, xy} как в черновиках (puti.py / zadachi1.py): узел — кружок r=19,
     шаг колонки 130, строки 120, отступ 50; числа ставит туда, где их не режет ни одна стрелка
     (проверка — nalozheniya.py, та же геометрия подписи);
   - отметки ученика на экране: число у города, кружок, зачеркнуть город или стрелку, ластик;
   - шаги алгоритма «Сколько путей» (обычный, без X, через X) — для кнопки «Шаг»;
   - шаговик «Шаг / Назад / Сначала» и тренажёр (каждый шаг делает ученик, программа проверяет);
   - калькулятор на 4 действия.
   В Node (без DOM) работают ekran, mestaChisel, shagiPutej, otvet, svg, vychislit — тест test.cjs.
   Подключение и слова — README.md рядом. Код — по-фортовски (ii-komanda pravila/KOD-PO-FORTOVSKI.md).
   Сеть: {uzly:'АБВ…', dugi:['АБ', …], xy:{А:[колонка, строка]}}; исток — первая буква, сток — последняя.
   Состояние рисунка: {chisla:{У:n}, otmecheno:['У'], zacherknuto:['АБ'], vycherknut:['У'], tekushchij:'У'}.
*/
(function (global) {
'use strict';
var KOL = 130, STR = 120, POLE = 50, R = 19, VYSOTA = 340, SHRIFT = 16;
var NAPRAVLENIYA = [0, 180, 225, 315, 135, 45, 270, 90, 22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]
  .map(g => [Math.round(Math.sin(g * Math.PI / 180) * 1e6) / 1e6, -Math.round(Math.cos(g * Math.PI / 180) * 1e6) / 1e6]);
var RADIUSY = [31, 38, 46, 54, 62], DLINA_NAK = 11, POLU_NAK = 5;   // наконечник — треугольник, не marker (учитель 23:26–23:28: «Нет стрелок!»)

/* ---------- геометрия ---------- */
// ekran: координаты городов на рисунке
function ekran(xy) {
  var p = {};
  Object.keys(xy).forEach(u => { p[u] = [POLE + xy[u][0] * KOL, POLE + xy[u][1] * STR]; });
  return p;
}
// shirina: ширина рисунка по самому правому городу
function shirina(p) {
  return Math.max.apply(null, Object.keys(p).map(u => p[u][0])) + POLE;
}
// otrezok: стрелка d = 'АБ' от края кружка до края кружка (как в черновике)
function otrezok(p, d) {
  var a = p[d[0]], b = p[d[1]], dx = b[0] - a[0], dy = b[1] - a[1], r = Math.hypot(dx, dy);
  return [Math.round(a[0] + dx / r * 20), Math.round(a[1] + dy / r * 20),
    Math.round(b[0] - dx / r * 21), Math.round(b[1] - dy / r * 21)];
}
// nakonechnik: три точки треугольника-наконечника у конца отрезка o
function nakonechnik(o) {
  var dx = o[2] - o[0], dy = o[3] - o[1], r = Math.hypot(dx, dy), ux = dx / r, uy = dy / r;
  var bx = o[2] - ux * DLINA_NAK, by = o[3] - uy * DLINA_NAK;
  return [[o[2], o[3]], [bx - uy * POLU_NAK, by + ux * POLU_NAK], [bx + uy * POLU_NAK, by - ux * POLU_NAK]];
}
// kraya: стрелка и стороны наконечника — отрезки, которые число не должно задевать
function kraya(o) {
  var t = nakonechnik(o);
  return [o, [t[0][0], t[0][1], t[1][0], t[1][1]], [t[0][0], t[0][1], t[2][0], t[2][1]], [t[1][0], t[1][1], t[2][0], t[2][1]]];
}
// korobka: рамка подписи — как podpisi() в nalozheniya.py
function korobka(x, y, znakov) {
  var w = 0.62 * SHRIFT * znakov;
  return [x - w / 2, y - SHRIFT * 0.78, x + w / 2, y + SHRIFT * 0.1];
}
// tochkaNaOtrezke: точка отрезка при t от 0 до 1
function tochkaNaOtrezke(s, t) {
  return [s[0] + t * (s[2] - s[0]), s[1] + t * (s[3] - s[1])];
}
// rezhet: отрезок задевает рамку (41 точка, как peresek() в nalozheniya.py, запас 2 px)
function rezhet(s, k) {
  var est = false;
  for (var i = 0; i <= 40 && !est; i++) {
    var q = tochkaNaOtrezke(s, i / 40);
    est = k[0] - 2 <= q[0] && q[0] <= k[2] + 2 && k[1] - 2 <= q[1] && q[1] <= k[3] + 2;
  }
  return est;
}
// nakryvaet: две рамки задевают друг друга
function nakryvaet(k1, k2) {
  return !(k1[2] < k2[0] || k2[2] < k1[0] || k1[3] < k2[1] || k2[3] < k1[1]);
}
// vKruzhke: рамка задевает кружок какого-нибудь города
function vKruzhke(k, p) {
  return Object.keys(p).some(u => Math.hypot(Math.max(k[0], Math.min(p[u][0], k[2])) - p[u][0],
    Math.max(k[1], Math.min(p[u][1], k[3])) - p[u][1]) < R + 3);
}
// kandidat: точка подписи у города c по направлению n на расстоянии rad (y — строка текста)
function kandidat(c, n, rad) {
  return [Math.round(c[0] + n[0] * rad), Math.round(c[1] + n[1] * rad + 6)];
}
// godno: рамка внутри рисунка и никого не задевает
function godno(k, m) {
  return k[0] > 2 && k[1] > 2 && k[2] < m.w - 2 && k[3] < VYSOTA - 2 && !m.otr.some(s => rezhet(s, k)) &&
    !vKruzhke(k, m.p) && !m.zanyato.some(z => nakryvaet(k, z));
}
// mestoUzla: первое годное место для числа (до 3 цифр) у города u; null — места нет
function mestoUzla(u, m) {
  var mesto = null;
  for (var i = 0; i < RADIUSY.length * NAPRAVLENIYA.length && !mesto; i++) {
    var t = kandidat(m.p[u], NAPRAVLENIYA[i % NAPRAVLENIYA.length], RADIUSY[Math.floor(i / NAPRAVLENIYA.length)]);
    if (godno(korobka(t[0], t[1], 3), m)) mesto = t;
  }
  if (mesto) m.zanyato.push(korobka(mesto[0], mesto[1], 3));
  return mesto;
}
// mestaChisel: {У:[x,y]} — где писать число у каждого города; считается один раз на сеть
function mestaChisel(set) {
  var p = ekran(set.xy), m = { p: p, w: shirina(p), zanyato: [], otr: [].concat.apply([], set.dugi.map(d => kraya(otrezok(p, d)))) }, out = {};
  if (!set._mesta) set.uzly.split('').forEach(u => { out[u] = mestoUzla(u, m); });
  if (!set._mesta) Object.defineProperty(set, '_mesta', { value: out, enumerable: false });
  return set._mesta;
}

/* ---------- счёт путей (как puti.py) ---------- */
// istok: первая буква сети
function istok(set) {
  return set.uzly[0];
}
// stok: последняя буква сети
function stok(set) {
  return set.uzly[set.uzly.length - 1];
}
// vhodyashchie: города, из которых стрелки входят в u
function vhodyashchie(dugi, u) {
  return dugi.filter(d => d[1] === u).map(d => d[0]);
}
// iskhodyashchie: города, куда ведут стрелки из u
function iskhodyashchie(dugi, u) {
  return dugi.filter(d => d[0] === u).map(d => d[1]);
}
// bezUzla: стрелки без города x
function bezUzla(dugi, x) {
  return dugi.filter(d => d.indexOf(x) < 0);
}
// sosedi: новые соседи набора s (kuda — vhodyashchie: назад, iskhodyashchie: вперёд)
function sosedi(dugi, s, kuda) {
  var n = [];
  s.forEach(u => kuda(dugi, u).forEach(v => { if (s.indexOf(v) < 0 && n.indexOf(v) < 0) n.push(v); }));
  return n;
}
// sloi: обход от x слоями — [[соседи], [их соседи], …]
function sloi(dugi, x, kuda) {
  var s = [x], out = [], n = sosedi(dugi, s, kuda);
  while (n.length) { out.push(n); s = s.concat(n); n = sosedi(dugi, s, kuda); }
  return out;
}
// ploskij: слои в один список
function ploskij(sl) {
  return [].concat.apply([], sl);
}
// oba: оба конца стрелки в наборе
function oba(d, nabor) {
  return nabor.indexOf(d[0]) >= 0 && nabor.indexOf(d[1]) >= 0;
}
// zacherknutMimo: стрелки, по которым не прошёл обход от x назад и вперёд
function zacherknutMimo(dugi, x) {
  var do_ = [x].concat(ploskij(sloi(dugi, x, vhodyashchie))), po = [x].concat(ploskij(sloi(dugi, x, iskhodyashchie)));
  return dugi.filter(d => !oba(d, do_) && !oba(d, po));
}
// dostizhimye: исток и всё, куда из него дойти
function dostizhimye(dugi, ist) {
  return [ist].concat(ploskij(sloi(dugi, ist, iskhodyashchie)));
}
// gotov: у всех входящих стрелок начало уже с числом
function gotov(dugi, ch, u) {
  return vhodyashchie(dugi, u).every(v => v in ch);
}
// schet: что нужно для счёта по вопросу — буквы, достижимые, рабочие стрелки
function schet(set, vopros) {
  var uz = vopros.vid === 'bez' ? set.uzly.replace(vopros.x, '') : set.uzly, dr = rabochieDugi(set, vopros);
  var dost = dostizhimye(dr, istok(set));
  return { uzly: uz, dost: dost, dugi: dr.filter(q => dost.indexOf(q[0]) >= 0), istok: istok(set) };
}
// gotovKSchetu: город можно считать сейчас
function gotovKSchetu(sc, ch, u) {
  return sc.dost.indexOf(u) >= 0 && !(u in ch) && gotov(sc.dugi, ch, u);
}
// summa: число города — сумма чисел входящих (исток — 1)
function summa(sc, ch, u) {
  return u === sc.istok ? 1 : vhodyashchie(sc.dugi, u).reduce((a, v) => a + ch[v], 0);
}
// sleduyushchij: первый по буквам город, который можно считать; нет — undefined
function sleduyushchij(sc, ch) {
  return sc.uzly.split('').filter(u => gotovKSchetu(sc, ch, u))[0];
}
// poryadokScheta: [{uzel, iz, chislo}] — города в порядке счёта (ДРАКОН-лист drakon-list.md)
function poryadokScheta(sc) {
  var ch = {}, out = [], u = sleduyushchij(sc, ch);
  while (u) { ch[u] = summa(sc, ch, u); out.push({ uzel: u, iz: vhodyashchie(sc.dugi, u), chislo: ch[u] }); u = sleduyushchij(sc, ch); }
  return out;
}
// rabochieDugi: стрелки, по которым считаем: все, без X или только пути через X
function rabochieDugi(set, vopros) {
  var z = vopros.vid === 'cherez' ? zacherknutMimo(set.dugi, vopros.x) : [];
  var d = vopros.vid === 'bez' ? bezUzla(set.dugi, vopros.x) : set.dugi;
  return d.filter(q => z.indexOf(q) < 0);
}
// chislaPutej: {город: число путей} по вопросу
function chislaPutej(set, vopros) {
  var ch = {};
  poryadokScheta(schet(set, vopros)).forEach(z => { ch[z.uzel] = z.chislo; });
  return ch;
}
// otvet: число в стоке по вопросу
function otvet(set, vopros) {
  return chislaPutej(set, vopros)[stok(set)] || 0;
}

/* ---------- шаги алгоритма ---------- */
// pustoe: чистая сеть без отметок
function pustoe() {
  return { chisla: {}, otmecheno: [], zacherknuto: [], vycherknut: [], tekushchij: null };
}
// kopiya: независимая копия состояния
function kopiya(s) {
  return JSON.parse(JSON.stringify(s));
}
// shag: добавить шаг — копия прошлого состояния, изменённая izmenit
function shag(sp, tekst, izmenit, zhdat) {
  var s = kopiya(sp.length ? sp[sp.length - 1].sost : pustoe());
  s.tekushchij = null; izmenit(s); sp.push({ tekst: tekst, sost: s, zhdat: zhdat });
}
// shagiBez: «без X» — вычеркнуть X и его стрелки
function shagiBez(set, x, sp) {
  shag(sp, 'Без города ' + x + ': вычёркиваем ' + x + ' и все его стрелки.', s => {
    s.vycherknut.push(x); s.zacherknuto = set.dugi.filter(d => d.indexOf(x) >= 0);
  }, { prosba: 'Вычеркни город ' + x + ' — щёлкни по нему.', uzly: [x], dugi: [] });
}
// shagSloya: отметить слой соседей
function shagSloya(sp, sl, tekst, prosba) {
  shag(sp, tekst + sl.join(', ') + '.', s => { s.otmecheno = s.otmecheno.concat(sl); }, { prosba: prosba, uzly: sl, dugi: [] });
}
// shagiCherez: «через X» — отметить X, обойти назад и вперёд, зачеркнуть лишние стрелки
function shagiCherez(set, x, sp) {
  shag(sp, 'Обязательно через город ' + x + ': отметь ' + x + '.', s => { s.otmecheno.push(x); s.tekushchij = x; },
    { prosba: 'Отметь город ' + x + ' — щёлкни по нему.', uzly: [x], dugi: [] });
  sloi(set.dugi, x, vhodyashchie).forEach(sl => shagSloya(sp, sl, 'Назад по стрелкам: отмечаем ',
    'Иди от отмеченных городов по стрелкам НАЗАД: отметь соседей, из которых стрелки входят в отмеченные.'));
  sloi(set.dugi, x, iskhodyashchie).forEach(sl => shagSloya(sp, sl, 'Вперёд по стрелкам: отмечаем ',
    'Теперь от ' + x + ' ВПЕРЁД по стрелкам: отметь соседей, куда ведут стрелки из отмеченных после ' + x + '.'));
  var z = zacherknutMimo(set.dugi, x);
  shag(sp, 'Стрелки, по которым не прошли, зачёркиваем: ' + z.length + ' шт.', s => { s.zacherknuto = z.slice(); },
    { prosba: 'Зачеркни стрелки, по которым не прошёл (щёлкай по стрелкам). Их ' + z.length + '.', uzly: [], dugi: z });
}
// podgotovka: шаги до счёта (без X / через X); у обычного — []
function podgotovka(set, vopros) {
  var sp = [{ tekst: '', sost: pustoe() }];
  if (vopros.vid === 'bez') shagiBez(set, vopros.x, sp);
  if (vopros.vid === 'cherez') shagiCherez(set, vopros.x, sp);
  return sp.slice(1);
}
// tekstSchyota: пояснение к числу города («Г: стрелки входят из А, Б → 1 + 2 = 3.»)
function tekstSchyota(z, ch) {
  var slag = z.iz.map(v => ch[v]), skl = slag.length > 1 ? slag.join(' + ') + ' = ' : '';
  var obych = z.uzel + ': стрелки входят из ' + z.iz.join(', ') + ' → ' + skl + z.chislo + '.';
  return z.iz.length ? obych : 'В ' + z.uzel + ' пишем 1: в начало мы попадаем одним способом — стоим там.';
}
// shagiSchyota: шаги счёта: число за числом, в конце — ответ
function shagiSchyota(set, vopros, sp) {
  var ch = {}, sk = stok(set);
  poryadokScheta(schet(set, vopros)).forEach(z => {
    shag(sp, tekstSchyota(z, ch), s => { s.chisla[z.uzel] = z.chislo; s.tekushchij = z.uzel; }); ch[z.uzel] = z.chislo;
  });
  shag(sp, 'Число в стоке ' + sk + ' — ответ: ' + (ch[sk] || 0) + '.', s => { s.tekushchij = sk; });
}
// shagiPutej: [{tekst, sost}] — весь алгоритм по шагам; первый — чистая сеть
function shagiPutej(set, vopros) {
  var sp = [{ tekst: 'Нажимай «Шаг» — алгоритм пойдёт по этой сети.', sost: pustoe() }].concat(podgotovka(set, vopros));
  shagiSchyota(set, vopros, sp);
  return sp;
}

/* ---------- рисунок (строка SVG; одна для экрана, печати и проверки) ---------- */
// esc: текст для SVG
function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}
// est: есть ли x в списке
function est(spisok, x) {
  return (spisok || []).indexOf(x) >= 0;
}
// liniya: тег line по отрезку с добавкой атрибутов
function liniya(o, dobavka) {
  return '<line x1="' + o[0] + '" y1="' + o[1] + '" x2="' + o[2] + '" y2="' + o[3] + '" ' + dobavka + '/>';
}
// treugolnik: наконечник стрелки цветом c
function treugolnik(o, c, z) {
  return '<polygon points="' + nakonechnik(o).map(t => t[0].toFixed(1) + ',' + t[1].toFixed(1)).join(' ') + '" fill="' + c + '"' + (z ? ' opacity="0.55"' : '') + '/>';
}
// strelka: стрелка с наконечником (зачёркнутая — красная пунктирная); udar — широкая невидимая линия для щелчка
function strelka(p, d, s, udar) {
  var o = otrezok(p, d), z = est(s.zacherknuto, d), c = z ? '#c0392b' : '#335';
  var vid = 'stroke="' + c + '" stroke-width="1.6"' + (z ? ' stroke-dasharray="5 4" opacity="0.55"' : '');
  return liniya(o, vid) + treugolnik(o, c, z) + (udar ? liniya(o, 'class="gs-udar" data-d="' + d + '" stroke="transparent" stroke-width="14"') : '');
}
// uzel: город — кружок, буква, кружок-отметка
function uzel(p, u, s) {
  var x = p[u][0], y = p[u][1], v = est(s.vycherknut, u), fon = s.tekushchij === u ? '#fff3b0' : v ? '#eee' : '#fff';
  var otm = est(s.otmecheno, u) ? '<circle cx="' + x + '" cy="' + y + '" r="25" fill="none" stroke="#e67e22" stroke-width="3"/>' : '';
  return otm + '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" data-u="' + u + '" fill="' + fon + '" stroke="' + (v ? '#c0392b' : '#2e9a6b') +
    '" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="18" fill="' + (v ? '#999' : '#000') +
    '" pointer-events="none">' + u + '</text>';
}
// chislo: число у города на его месте
function chislo(m, u, n) {
  var est_ = m[u] && n !== undefined && n !== '';
  return est_ ? '<text x="' + m[u][0] + '" y="' + m[u][1] + '" text-anchor="middle" font-size="' + SHRIFT +
    '" font-weight="bold" fill="#1f5fbf">' + esc(n) + '</text>' : '';
}
// shapkaSvg: начало SVG
function shapkaSvg(w) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + VYSOTA + '" font-family="sans-serif">';
}
// svg: рисунок сети в состоянии s; nastr.udar — линии для щелчков
function svg(set, s, nastr) {
  var sost = s || pustoe(), p = ekran(set.xy), m = mestaChisel(set), uz = set.uzly.split(''), udar = !!(nastr && nastr.udar);
  var o = [shapkaSvg(shirina(p))].concat(set.dugi.map(d => strelka(p, d, sost, udar)), uz.map(u => uzel(p, u, sost)),
    uz.map(u => chislo(m, u, (sost.chisla || {})[u])), ['</svg>']);
  return o.join('\n');
}

/* ---------- на экране: отметки ученика ---------- */
var INSTRUMENTY = [['chislo', 'Число'], ['krug', 'Кружок'], ['cherta', 'Зачеркнуть'], ['lastik', 'Ластик']];
var INSTRUMENTY_VOLNY = [['chislo', 'Число'], ['krug', 'Кружок'], ['lastik', 'Ластик']];   // граф и лабиринт волны: стрелок нет
// prochitat: сохранённое состояние или null
function prochitat(k) {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(k)); } catch (e) { s = null; }
  return s;
}
// zapisat: записать состояние; памяти нет — урок идёт дальше
function zapisat(k, s) {
  try { localStorage.setItem(k, JSON.stringify(s)); } catch (e) { s = null; }
}
// pereklyuchit: убрать x из списка или добавить
function pereklyuchit(spisok, x) {
  var i = spisok.indexOf(x);
  if (i >= 0) spisok.splice(i, 1); else spisok.push(x);
}
// ubrat: убрать x из списка, если есть
function ubrat(spisok, x) {
  var i = spisok.indexOf(x);
  if (i >= 0) spisok.splice(i, 1);
}
// steret: ластик — снять с города или стрелки все отметки
function steret(s, u, d) {
  if (u) { delete s.chisla[u]; ubrat(s.otmecheno, u); ubrat(s.vycherknut, u); }
  if (d) ubrat(s.zacherknuto, d);
}
// knopka: кнопка с надписью и классом; щелчок — действие
function knopka(tekst, klass, dejstvie) {
  var b = document.createElement('button');
  b.type = 'button'; b.textContent = tekst; b.className = klass; b.onclick = dejstvie;
  return b;
}
// panel: кнопки инструментов и «Стереть всё»
function panel(v) {
  var p = document.createElement('div');
  p.className = 'gs-panel';
  (v.set.rebra ? INSTRUMENTY_VOLNY : INSTRUMENTY).forEach(t => { var b = knopka(t[1], '', () => { v.instrument = t[0]; obnovitPanel(v); }); b.dataset.i = t[0]; p.appendChild(b); });
  p.appendChild(knopka('Стереть всё', 'gs-steret', () => v.ustanovit(pustoe())));
  return p;
}
// obnovitPanel: подсветить выбранный инструмент
function obnovitPanel(v) {
  if (v.panel) v.panel.querySelectorAll('button[data-i]').forEach(b => b.classList.toggle('gs-vybran', b.dataset.i === v.instrument));
}
// polozhitVvod: поставить поле ввода на место числа города u
function polozhitVvod(v, u, inp) {
  var ris = risovalka(v.set), m = ris.mesto(u), r = v.risunok.querySelector('svg').getBoundingClientRect(), kor = v.risunok.getBoundingClientRect();
  var mas = r.width / ris.w;
  inp.style.left = (r.left - kor.left + (m[0] - ris.x0) * mas - 28) + 'px'; inp.style.top = (r.top - kor.top + (m[1] - ris.x0 - 14) * mas) + 'px';
}
// vvestiChislo: поле ввода числа у города u; Enter — записать, Esc — отмена
function vvestiChislo(v, u) {
  var inp = document.createElement('input'), gotovo = () => zapisatVvod(v, u, inp);
  inp.className = 'gs-vvod'; inp.inputMode = 'numeric'; inp.value = v.sost.chisla[u] || ''; polozhitVvod(v, u, inp);
  inp.onkeydown = e => { if (e.key === 'Enter') gotovo(); if (e.key === 'Escape') inp.remove(); };
  inp.onblur = gotovo; v.risunok.appendChild(inp); inp.focus(); inp.select();
}
// zapisatVvod: число из поля — в состояние (пусто — стереть)
function zapisatVvod(v, u, inp) {
  var t = inp.isConnected && !inp.dataset.gotovo ? inp.value.trim() : null;   // Enter убирает поле — blur второй раз не пишет
  inp.dataset.gotovo = '1';
  if (t) v.sost.chisla[u] = t;
  if (t === '') delete v.sost.chisla[u];
  if (t !== null) { inp.remove(); v.perenarisovat(); }
}
// primenit: инструмент к городу u или стрелке d
function primenit(v, u, d) {
  var s = v.sost, i = v.instrument;
  if (i === 'lastik') steret(s, u, d);
  if (i !== 'lastik' && d) pereklyuchit(s.zacherknuto, d);
  if (i === 'krug' && u) pereklyuchit(s.otmecheno, u);
  if (i === 'cherta' && u) pereklyuchit(s.vycherknut, u);
  if (i === 'chislo' && u) vvestiChislo(v, u); else v.perenarisovat();
}
// shchelchok: щелчок по рисунку — тренажёру (если он есть) или инструменту
function shchelchok(v, e) {
  var u = e.target.getAttribute('data-u'), d = e.target.getAttribute('data-d');
  if ((u || d) && v.perehvat) v.perehvat(u, d);
  else if ((u || d) && v.panel) primenit(v, u, d);
}
// pokazat: сеть (или граф и лабиринт волны) на экране; nastr.instrumenty — отметки ученика, nastr.klyuch — память
function pokazat(el, set, nastr) {
  var n = nastr || {}, v = { set: set, klyuch: n.klyuch, instrument: 'chislo', sost: (n.klyuch && prochitat(n.klyuch)) || pustoe() };
  el.innerHTML = ''; el.classList.add('gs');
  if (n.instrumenty !== false) { v.panel = panel(v); el.appendChild(v.panel); obnovitPanel(v); }
  v.risunok = document.createElement('div'); v.risunok.className = 'gs-risunok'; el.appendChild(v.risunok);
  v.perenarisovat = () => { v.risunok.innerHTML = risovalka(set).svg(set, v.sost, { udar: true }); if (v.klyuch) zapisat(v.klyuch, v.sost); };
  v.ustanovit = s => { v.sost = kopiya(s); v.perenarisovat(); };
  v.risunok.addEventListener('click', e => shchelchok(v, e));
  v.perenarisovat();
  return v;
}

/* ---------- шаговик: «Шаг», «Назад», «Сначала» (просмотр) ---------- */
// pokazatShag: нарисовать шаг o.nomer и подписать его
function pokazatShag(o) {
  var sp = o.spisok;
  o.v.ustanovit(sp[o.nomer].sost);
  o.tekst.textContent = (o.nomer ? 'Шаг ' + o.nomer + ' из ' + (sp.length - 1) + '. ' : '') + sp[o.nomer].tekst;
  o.vpered.disabled = o.nomer >= sp.length - 1; o.nazad.disabled = o.nomer === 0;
}
// perejtiNaShag: сдвинуть номер шага в пределах списка и показать
function perejtiNaShag(o, nomer) {
  o.nomer = Math.max(0, Math.min(o.spisok.length - 1, nomer));
  pokazatShag(o);
}
// shagovik: кнопки над списком шагов; v — сеть из pokazat
function shagovik(elKnopok, elTeksta, spisok, v) {
  var o = { nomer: 0, spisok: spisok, v: v, tekst: elTeksta };
  o.vpered = knopka('Шаг ▶', 'gs-shag', () => perejtiNaShag(o, o.nomer + 1));
  o.nazad = knopka('◀ Назад', 'gs-nazad', () => perejtiNaShag(o, o.nomer - 1));
  o.snachala = knopka('Сначала', 'gs-snachala', () => perejtiNaShag(o, 0));
  elKnopok.innerHTML = ''; [o.nazad, o.vpered, o.snachala].forEach(b => elKnopok.appendChild(b));
  o.pokazat = () => pokazatShag(o); o.doKonca = () => perejtiNaShag(o, spisok.length - 1);
  return o;
}

/* ---------- тренажёр «Сколько путей»: каждый шаг делает ученик ---------- */
// skazat: подсказка тренажёра (kak: gs-da — верно, gs-net — ошибка)
function skazat(t, tekst, kak) {
  t.tekst.textContent = tekst; t.tekst.className = 'gs-trtekst ' + (kak || '');
}
// pered: начало фразы — похвала за прошлый шаг, если есть
function pered(slova) {
  return slova ? slova + ' ' : '';
}
// prosbaDalee: что делать дальше: шаг подготовки, исток или следующий город
function prosbaDalee(t, slova) {
  var z = t.i < t.prep.length ? t.prep[t.i].zhdat : null;
  t.ostalos = z ? { uzly: z.uzly.slice(), dugi: z.dugi.slice() } : null;
  var prosba = z ? z.prosba : !t.ch[t.sc.istok] ? 'Теперь счёт. Начни с истока ' + t.sc.istok + ' — щёлкни по нему.'
    : 'Какой город считаем следующим? Щёлкни по нему.';
  skazat(t, pered(slova) + prosba, slova ? 'gs-da' : '');
}
// nachatTrenazher: сначала — чистая сеть, первая просьба
function nachatTrenazher(t) {
  t.i = 0; t.ch = {}; t.zhdu = null; t.v.ustanovit(pustoe()); t.pole.hidden = true; t.knShag.disabled = false;
  prosbaDalee(t, '');
}
// zavershitPodgotovku: шаг подготовки сделан — правильное состояние и дальше
function zavershitPodgotovku(t) {
  t.v.ustanovit(t.prep[t.i].sost);
  var tekst = t.prep[t.i].tekst;
  t.i++; prosbaDalee(t, 'Верно! ' + tekst);
}
// otmetitPodg: щелчок на подготовке — нужный город или стрелка отмечается, иначе подсказка
function otmetitPodg(t, u, d) {
  var o = t.ostalos, s = t.v.sost, nuzhen = (u && o.uzly.indexOf(u) >= 0) || (d && o.dugi.indexOf(d) >= 0);
  if (nuzhen && u) { ubrat(o.uzly, u); (t.vopros.vid === 'bez' ? s.vycherknut : s.otmecheno).push(u); }
  if (nuzhen && d) { ubrat(o.dugi, d); s.zacherknuto.push(d); }
  if (nuzhen) t.v.perenarisovat(); else skazat(t, 'Не то. ' + t.prep[t.i].zhdat.prosba, 'gs-net');
  if (nuzhen && !o.uzly.length && !o.dugi.length) zavershitPodgotovku(t);
}
// pochemuNe: почему город u сейчас считать нельзя
function pochemuNe(t, u) {
  var net = vhodyashchie(t.sc.dugi, u).filter(v => !(v in t.ch));
  var prichina = t.sc.dost.indexOf(u) < 0 ? 'Город ' + u + ' не на нашем пути — его не считаем.' : u in t.ch ? 'У города ' + u + ' число уже есть.'
    : 'Рано: город считаем, только когда у всех входящих стрелок начало уже с числом. Нет числа у: ' + net.join(', ') + '.';
  return t.ch[t.sc.istok] || u === t.sc.istok ? prichina : 'Счёт начинаем с истока ' + t.sc.istok + '.';
}
// vzyatUzel: ученик выбрал город — спросить число
function vzyatUzel(t, u) {
  t.zhdu = u; t.v.sost.tekushchij = u; t.v.perenarisovat();
  t.vopr.textContent = 'Сколько путей ведёт в ' + u + '? '; t.pole.hidden = false; t.inp.value = ''; t.inp.focus();
  skazat(t, 'Город ' + u + '. Сложи числа городов, из которых в него входят стрелки, и впиши.');
}
// vybratUzel: щелчок на счёте — город годится или объяснить почему нет
function vybratUzel(t, u) {
  var mozhno = u && (t.ch[t.sc.istok] || u === t.sc.istok) && gotovKSchetu(t.sc, t.ch, u);
  if (mozhno) vzyatUzel(t, u);
  else if (u) skazat(t, pochemuNe(t, u), 'gs-net');
}
// zapisatChislo: верное число — на сеть; сток — конец тренажёра
function zapisatChislo(t, u, n, tekst) {
  var sk = t.sc.uzly[t.sc.uzly.length - 1];
  t.ch[u] = n; t.v.sost.chisla[u] = n; t.v.sost.tekushchij = u; t.zhdu = null; t.pole.hidden = true; t.v.perenarisovat();
  t.knShag.disabled = u === sk;
  if (u === sk) skazat(t, tekst + ' Число в стоке ' + sk + ' — ответ: ' + n + '. Впиши его в ответ задачи.', 'gs-da');
  else prosbaDalee(t, tekst);
}
// proveritChislo: число ученика против суммы входящих
function proveritChislo(t) {
  var u = t.zhdu, vvod = t.inp.value.trim(), nado = u ? summa(t.sc, t.ch, u) : null;
  var z = { uzel: u, iz: u ? vhodyashchie(t.sc.dugi, u) : [], chislo: nado };
  if (u && vvod !== '' && Number(vvod) === nado) zapisatChislo(t, u, nado, 'Верно: ' + tekstSchyota(z, t.ch));
  else if (u && vvod !== '') skazat(t, 'Нет, не ' + vvod + '. ' + (u === t.sc.istok ? 'В исток пишем 1.' : 'Сложи числа городов, из которых в ' + u + ' входят стрелки.'), 'gs-net');
}
// sdelatZaMenya: кнопка «Шаг» — сделать текущий шаг за ученика
function sdelatZaMenya(t) {
  var u = t.ostalos ? null : sleduyushchij(t.sc, t.ch);
  if (t.ostalos) zavershitPodgotovku(t);
  else if (u) zapisatChislo(t, u, summa(t.sc, t.ch, u), 'Шаг: ' + tekstSchyota({ uzel: u, iz: vhodyashchie(t.sc.dugi, u), chislo: summa(t.sc, t.ch, u) }, t.ch));
}
// poleChisla: строка «Сколько путей ведёт в …? [ ] Проверить»
function poleChisla(t) {
  t.pole = document.createElement('span'); t.inp = document.createElement('input'); t.vopr = document.createElement('label');
  t.pole.className = 'gs-trvvod'; t.inp.inputMode = 'numeric'; t.inp.size = 5;
  t.inp.onkeydown = e => { if (e.key === 'Enter') proveritChislo(t); };
  [t.vopr, t.inp, knopka('Проверить', 'gs-proverit', () => proveritChislo(t))].forEach(e => t.pole.appendChild(e));
}
// trenazherPutej: тренажёр на сети v по вопросу {vid, x}; «Шаг» делает шаг за ученика
function trenazherPutej(elKnopok, elTeksta, set, vopros, v) {
  var t = { v: v, vopros: vopros, tekst: elTeksta, prep: podgotovka(set, vopros), sc: schet(set, vopros) };
  poleChisla(t);
  t.knShag = knopka('Шаг ▶ (сделать за меня)', 'gs-shag', () => sdelatZaMenya(t));
  elKnopok.innerHTML = ''; [t.knShag, knopka('Сначала', 'gs-snachala', () => nachatTrenazher(t)), t.pole].forEach(b => elKnopok.appendChild(b));
  v.perehvat = (u, d) => { if (t.ostalos) otmetitPodg(t, u, d); else if (!t.knShag.disabled) vybratUzel(t, u); };
  nachatTrenazher(t);
  return { nachat: () => nachatTrenazher(t), shag: () => sdelatZaMenya(t), gotov: () => t.knShag.disabled };
}

/* ---------- волна: граф-решётка и лабиринт (урок 2; геометрия и порядок обхода — как volna.py) ----------
   Граф волны: {vid:'graf'|'labirint', n, rebra:[[k1,k2]], start:'Имя', ch:{Имя:число}}; вершины 0…n²−1 по строкам.
   Имена: граф — буквы А…С, лабиринт — шахматные (столбцы А…Е, ряды 1…6 сверху вниз, учитель 21:43). */
var BUKVY = 'АБВГДЕЖЗИКЛМНПРС', STOLBCY = 'АБВГДЕЖЗ', KLETKA = 90, OTSTUP = 50;
// imyaVershiny: имя вершины номер k
function imyaVershiny(g, k) {
  return g.vid === 'graf' ? BUKVY[k] : STOLBCY[k % g.n] + (Math.floor(k / g.n) + 1);
}
// imena: имена всех вершин по номерам
function imena(g) {
  var o = [];
  for (var k = 0; k < g.n * g.n; k++) o.push(imyaVershiny(g, k));
  return o;
}
// nomerVershiny: номер вершины по имени
function nomerVershiny(g, u) {
  return imena(g).indexOf(u);
}
// sosediReshyotki: соседи клетки k по сетке — вверх, вниз, влево, вправо (порядок volna.py)
function sosediReshyotki(n, k) {
  var r = Math.floor(k / n), c = k % n;
  return [[k - n, r > 0], [k + n, r < n - 1], [k - 1, c > 0], [k + 1, c < n - 1]].filter(q => q[1]).map(q => q[0]);
}
// prohod: между k и s есть ребро (в лабиринте — проход без стены)
function prohod(g, k, s) {
  return g.rebra.some(e => (e[0] === k && e[1] === s) || (e[0] === s && e[1] === k));
}
// sosediVolny: имена соседей u по рёбрам
function sosediVolny(g, u) {
  var k = nomerVershiny(g, u);
  return sosediReshyotki(g.n, k).filter(s => prohod(g, k, s)).map(s => imyaVershiny(g, s));
}
// frontVolny: вершины без числа, соседние по ребру с вершинами с числом shag, — им пишем shag+1
function frontVolny(g, ch, shag) {
  var o = [];
  Object.keys(ch).filter(u => ch[u] === shag).forEach(u =>
    sosediVolny(g, u).forEach(s => { if (!(s in ch) && o.indexOf(s) < 0) o.push(s); }));
  return o;
}
// volna: {ch, volny} — числа волны и списки волн от старта
function volna(g) {
  var ch = {}, volny = [[g.start]], shag_ = 0, f;
  ch[g.start] = 0; f = frontVolny(g, ch, 0);
  while (f.length) { shag_++; f.forEach(u => { ch[u] = shag_; }); volny.push(f); f = frontVolny(g, ch, shag_); }
  return { ch: ch, volny: volny };
}
// samayaDalnyaya: [имя, число] — вершина с наибольшим числом
function samayaDalnyaya(ch) {
  return Object.keys(ch).reduce((a, u) => ch[u] > a[1] ? [u, ch[u]] : a, [null, -1]);
}
// slovoShag: 1 шаг, 2 шага, 8 шагов
function slovoShag(m) {
  var d = m % 10, s = m % 100;
  return d === 1 && s !== 11 ? 'шаг' : d >= 2 && d <= 4 && (s < 10 || s >= 20) ? 'шага' : 'шагов';
}
// slovaVolny: слова для графа или лабиринта (учитель 21:44: «На графе: вершина/ребро»)
function slovaVolny(g) {
  return g.vid === 'graf' ? { vershin: 'вершин', vershinu: 'вершину', cherez: 'по ребру', net: 'ребра между ними нет', po: 'по этому графу' }
    : { vershin: 'комнат', vershinu: 'комнату', cherez: 'через проход', net: 'между ними стена', po: 'по этому лабиринту' };
}
// tekstVolny: «Соседям комнат с числом 2 через проход, где числа нет, пишем 3: …»
function tekstVolny(g, s, f) {
  var sl = slovaVolny(g);
  return 'Соседям ' + sl.vershin + ' с числом ' + (s - 1) + ' ' + sl.cherez + ', где числа нет, пишем ' + s + ': ' + f.join(', ') +
    '. Новые числа есть — шаг = ' + s + '.';
}
// tekstKonca: «Новых чисел нет — конец.» + сундук в лабиринте
function tekstKonca(g, ch) {
  var d = samayaDalnyaya(ch);
  return 'Новых чисел нет — конец.' + (g.vid === 'labirint' ? ' Сундук — комната с наибольшим числом: ' + d[0] + ', ' + d[1] + ' ' + slovoShag(d[1]) + '.' : '');
}
// shagiVolny: [{tekst, sost}] — волна по шагам (одна волна — один шаг); первый — чистый рисунок
function shagiVolny(g) {
  var w = volna(g), sp = [{ tekst: 'Нажимай «Шаг» — волна пойдёт ' + slovaVolny(g).po + '.', sost: pustoe() }];
  shag(sp, 'В старт ' + g.start + ' пишем 0. шаг = 0.', s => { s.chisla[g.start] = 0; s.tekushchij = g.start; });
  w.volny.slice(1).forEach((f, i) => shag(sp, tekstVolny(g, i + 1, f), s => { f.forEach(u => { s.chisla[u] = i + 1; }); s.otmecheno = f.slice(); }));
  shag(sp, tekstKonca(g, w.ch), s => { s.otmecheno = []; s.tekushchij = g.vid === 'labirint' ? samayaDalnyaya(w.ch)[0] : null; });
  return sp;
}

/* рисунок волны (строка SVG) */
// xyVolny: центр вершины k
function xyVolny(k, n) {
  return [OTSTUP + (k % n) * KLETKA, OTSTUP + Math.floor(k / n) * KLETKA];
}
// shirinaVolny: сторона рисунка без полей подписей
function shirinaVolny(n) {
  return OTSTUP * 2 + KLETKA * (n - 1);
}
// ramka: пол и внешняя стена лабиринта
function ramka(n) {
  var a = OTSTUP - KLETKA / 2;
  return '<rect x="' + a + '" y="' + a + '" width="' + n * KLETKA + '" height="' + n * KLETKA + '" fill="#fbfaf5" stroke="#222" stroke-width="5"/>';
}
// kletkaUdar: невидимая клетка для щелчка по комнате или вершине
function kletkaUdar(g, k) {
  var p = xyVolny(k, g.n), h = KLETKA / 2;
  return '<rect x="' + (p[0] - h) + '" y="' + (p[1] - h) + '" width="' + KLETKA + '" height="' + KLETKA + '" fill="transparent" data-u="' + imyaVershiny(g, k) + '"/>';
}
// stena: стена справа (vpravo) или снизу от комнаты k, если прохода нет
function stena(g, k, vpravo) {
  var p = xyVolny(k, g.n), h = KLETKA / 2, s = vpravo ? k + 1 : k + g.n;
  var o = vpravo ? [p[0] + h, p[1] - h, p[0] + h, p[1] + h] : [p[0] - h, p[1] + h, p[0] + h, p[1] + h];
  return prohod(g, k, s) ? '' : liniya(o, 'class="gs-nenapr" stroke="#222" stroke-width="5" stroke-linecap="square" pointer-events="none"');
}
// steny: все внутренние стены лабиринта
function steny(g) {
  var o = [];
  for (var k = 0; k < g.n * g.n; k++) {
    if (k % g.n < g.n - 1) o.push(stena(g, k, true));
    if (Math.floor(k / g.n) < g.n - 1) o.push(stena(g, k, false));
  }
  return o.filter(x => x);
}
// rebroVolny: ребро графа (в лабиринте — пунктир прохода); стрелок нет — класс gs-nenapr
function rebroVolny(g, e) {
  var a = xyVolny(e[0], g.n), b = xyVolny(e[1], g.n), lab = g.vid === 'labirint';
  return liniya([a[0], a[1], b[0], b[1]], 'class="gs-nenapr" stroke="#7a8" stroke-width="' + (lab ? 2 : 3) + '"' + (lab ? ' stroke-dasharray="5 4"' : '') + ' pointer-events="none"');
}
// tekstV: подпись в точке x, y
function tekstV(x, y, razmer, dobavka, t) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + razmer + '" ' + dobavka + ' pointer-events="none">' + esc(t) + '</text>';
}
// vershinaVolny: кружок вершины или комнаты; внутри — число (или буква графа), у графа с числом — буква сбоку
function vershinaVolny(g, k, s) {
  var u = imyaVershiny(g, k), p = xyVolny(k, g.n), lab = g.vid === 'labirint', r = lab ? 16 : 20, n = (s.chisla || {})[u];
  var est_ = n !== undefined && n !== '', tek = s.tekushchij === u;
  var otm = est(s.otmecheno, u) ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r + 6) + '" fill="none" stroke="#e67e22" stroke-width="3"/>' : '';
  var krug = '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" data-u="' + u + '" fill="' + (u === g.start ? '#ffe08a' : tek ? '#fff3b0' : '#fff') +
    '" stroke="' + (tek ? '#e67e22' : '#2e9a6b') + '" stroke-width="' + (tek ? 4 : 2.5) + '"/>';
  var vnutri = est_ ? tekstV(p[0], p[1] + 6, 17, 'font-weight="bold" fill="#1f5fbf"', n) : lab ? '' : tekstV(p[0], p[1] + 6, 17, 'fill="#000"', u);
  var sboku = est_ && !lab ? tekstV(p[0] - 24, p[1] - 20, 13, 'fill="#555"', u) : '';
  return otm + krug + vnutri + sboku;
}
// podpisiShahmat: столбцы А… сверху и ряды 1… слева (как volna.py)
function podpisiShahmat(n) {
  var o = [];
  for (var i = 0; i < n; i++) {
    o.push(tekstV(OTSTUP + i * KLETKA, OTSTUP - KLETKA / 2 - 8, 16, 'fill="#555"', STOLBCY[i]));
    o.push(tekstV(OTSTUP - KLETKA / 2 - 14, OTSTUP + i * KLETKA + 6, 16, 'fill="#555"', String(i + 1)));
  }
  return o;
}
// svgVolny: рисунок графа или лабиринта в состоянии s; nastr.udar — клетки для щелчков
function svgVolny(g, s, nastr) {
  var sost = s || pustoe(), lab = g.vid === 'labirint', p = poleVolny(g), w = shirinaVolny(g.n) + p, nomera = [];
  for (var k = 0; k < g.n * g.n; k++) nomera.push(k);
  var o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-p) + ' ' + (-p) + ' ' + w + ' ' + w + '" font-family="sans-serif">']
    .concat(lab ? [ramka(g.n)] : [], nastr && nastr.udar ? nomera.map(k => kletkaUdar(g, k)) : [], lab ? steny(g) : [],
      g.rebra.map(e => rebroVolny(g, e)), nomera.map(k => vershinaVolny(g, k, sost)), lab ? podpisiShahmat(g.n) : [], ['</svg>']);
  return o.join('\n');
}
// poleVolny: поле рисунка слева и сверху — в лабиринте шире, чтобы буквы столбцов не срезались (учитель 05.12 00:26: «Не вмещается»)
function poleVolny(g) {
  return g.vid === 'labirint' ? 26 : 12;
}
// mestoVolny: где стоит число в вершине u — центр кружка, строка текста
function mestoVolny(g, u) {
  var p = xyVolny(nomerVershiny(g, u), g.n);
  return [p[0], p[1] + 6];
}
// risovalka: чем рисовать и где число: сеть урока 1 или граф/лабиринт волны
function risovalka(set) {
  return set.rebra ? { svg: svgVolny, x0: -poleVolny(set), w: shirinaVolny(set.n) + poleVolny(set), mesto: u => mestoVolny(set, u) }
    : { svg: svg, x0: 0, w: shirina(ekran(set.xy)), mesto: u => mestaChisel(set)[u] };
}

/* тренажёр волны: каждый шаг делает ученик, программа проверяет; «Шаг» — сделать за него */
// poleSProverkoj: строка «вопрос [ ] Проверить»; Enter и кнопка — proverit
function poleSProverkoj(t, proverit) {
  t.pole = document.createElement('span'); t.inp = document.createElement('input'); t.vopr = document.createElement('label');
  t.pole.className = 'gs-trvvod'; t.inp.inputMode = 'numeric'; t.inp.size = 5;
  t.inp.onkeydown = e => { if (e.key === 'Enter') proverit(); };
  [t.vopr, t.inp, knopka('Проверить', 'gs-proverit', proverit)].forEach(e => t.pole.appendChild(e));
}
// sChislom: имена вершин с числом n
function sChislom(ch, n) {
  return Object.keys(ch).filter(u => ch[u] === n);
}
// prosbaVolny: что делать дальше по фазе тренажёра
function prosbaVolny(t, slova) {
  var sl = slovaVolny(t.g), lab = t.g.vid === 'labirint';
  t.v.sost.otmecheno = t.faza === 'volna' ? sChislom(t.ch, t.shag) : []; t.v.perenarisovat();
  var prosba = t.faza === 'start' ? 'Начни со старта ' + t.g.start + ': щёлкни по нему и впиши 0.'
    : t.faza === 'volna' ? 'шаг = ' + t.shag + '. Щёлкни ' + sl.vershinu + ' без числа — соседа ' + sl.vershin + ' с числом ' + t.shag + ' (обведены) ' + sl.cherez +
      ' — и впиши число. Осталось таких: ' + t.f.length + '.'
    : 'Новых чисел нет — конец. ' + (lab ? 'Где сундук? Щёлкни комнату с наибольшим числом.' : 'Щёлкни вершину с наибольшим числом.');
  skazat(t, pered(slova) + prosba, slova ? 'gs-da' : '');
}
// nachatVolnu: сначала — чистый рисунок, просьба начать со старта
function nachatVolnu(t) {
  t.ch = {}; t.faza = 'start'; t.shag = 0; t.f = []; t.zhdu = null; t.v.ustanovit(pustoe()); t.pole.hidden = true; t.knShag.disabled = false;
  prosbaVolny(t, '');
}
// pochemuNeVolna: почему в вершину u сейчас число не пишем
function pochemuNeVolna(t, u) {
  var g = t.g, sl = slovaVolny(g), k = nomerVershiny(g, u);
  var ryadom = sosediReshyotki(g.n, k).filter(s => t.ch[imyaVershiny(g, s)] === t.shag);
  return u in t.ch ? 'У ' + u + ' число уже есть: в вершину с числом второй раз не заходим.'
    : ryadom.length ? 'Рядом с ' + u + ' есть ' + sl.vershinu.replace(/у$/, 'а') + ' с числом ' + t.shag + ', но ' + sl.net + '.'
    : 'Рано: у ' + u + ' нет соседа с числом ' + t.shag + ' ' + sl.cherez + '.';
}
// vzyatVolna: ученик выбрал вершину — спросить число
function vzyatVolna(t, u) {
  t.zhdu = u; t.v.sost.tekushchij = u; t.v.perenarisovat();
  t.vopr.textContent = 'Какое число в ' + u + '? '; t.pole.hidden = false; t.inp.value = ''; t.inp.focus();
  skazat(t, u + '. ' + (t.faza === 'start' ? 'Старт: какое число пишем?' : 'Соседям ' + slovaVolny(t.g).vershin + ' с числом ' + t.shag + ' — какое число?'));
}
// konecVolny: найдена вершина с наибольшим числом — конец тренажёра
function konecVolny(t, u, nachalo) {
  var lab = t.g.vid === 'labirint';
  t.faza = 'konec'; t.knShag.disabled = true; t.v.sost.tekushchij = u; t.v.perenarisovat();
  skazat(t, nachalo + (lab ? 'Сундук — ' : 'Самая дальняя вершина — ') + u + ', до ' + (lab ? 'него ' : 'неё ') + t.ch[u] + ' ' + slovoShag(t.ch[u]) + '. Впиши ответы задачи.', 'gs-da');
}
// vybratVolna: щелчок по вершине — годится или объяснить почему нет
function vybratVolna(t, u) {
  var max = samayaDalnyaya(t.ch)[1];
  if (t.faza === 'start') { if (u === t.g.start) vzyatVolna(t, u); else skazat(t, 'Начинаем со старта ' + t.g.start + '.', 'gs-net'); }
  else if (t.faza === 'volna') { if (t.f.indexOf(u) >= 0) vzyatVolna(t, u); else skazat(t, pochemuNeVolna(t, u), 'gs-net'); }
  else if (t.ch[u] === max) konecVolny(t, u, 'Верно! ');
  else skazat(t, 'В ' + u + ' число ' + t.ch[u] + ', а есть больше.', 'gs-net');
}
// dalshePoVolne: вершина записана — волна готова? новые числа? иначе — конец
function dalshePoVolne(t, slova) {
  var novye = t.f.length ? null : frontVolny(t.g, t.ch, t.shag + 1);
  if (novye && novye.length) { t.shag++; t.f = novye; slova += ' Волна ' + t.shag + ' готова. Новые числа есть — шаг = ' + t.shag + '.'; }
  if (novye && !novye.length) t.faza = 'sunduk';
  prosbaVolny(t, slova);
}
// zapisatVolnu: верное число — на рисунок и дальше
function zapisatVolnu(t, u, n, slova) {
  t.ch[u] = n; t.v.sost.chisla[u] = n; t.v.sost.tekushchij = u; t.zhdu = null; t.pole.hidden = true;
  if (t.faza === 'start') { t.faza = 'volna'; t.shag = 0; t.f = frontVolny(t.g, t.ch, 0); } else ubrat(t.f, u);
  dalshePoVolne(t, slova);
}
// proveritVolnu: число ученика против нужного (старт — 0, волна — шаг+1)
function proveritVolnu(t) {
  var u = t.zhdu, vvod = t.inp.value.trim(), nado = t.faza === 'start' ? 0 : t.shag + 1;
  var pochemu = t.faza === 'start' ? 'В старт пишем 0.' : 'Соседям ' + slovaVolny(t.g).vershin + ' с числом ' + t.shag + ' пишем ' + nado + '.';
  if (u && vvod !== '' && Number(vvod) === nado) zapisatVolnu(t, u, nado, 'Верно: в ' + u + ' — ' + nado + '.');
  else if (u && vvod !== '') skazat(t, 'Нет, не ' + vvod + '. ' + pochemu, 'gs-net');
}
// zaMenyaVolna: кнопка «Шаг» — сделать текущий шаг за ученика
function zaMenyaVolna(t) {
  var u = t.faza === 'start' ? t.g.start : t.faza === 'volna' ? t.f[0] : samayaDalnyaya(t.ch)[0];
  var n = t.faza === 'start' ? 0 : t.shag + 1;
  if (t.faza === 'sunduk') konecVolny(t, u, 'Шаг: ');
  else zapisatVolnu(t, u, n, 'Шаг: в ' + u + ' пишем ' + n + '.');
}
// trenazherVolny: тренажёр волны на рисунке v (из pokazat); «Шаг» делает шаг за ученика
function trenazherVolny(elKnopok, elTeksta, g, v) {
  var t = { g: g, v: v, tekst: elTeksta };
  poleSProverkoj(t, () => proveritVolnu(t));
  t.knShag = knopka('Шаг ▶ (сделать за меня)', 'gs-shag', () => zaMenyaVolna(t));
  elKnopok.innerHTML = ''; [t.knShag, knopka('Сначала', 'gs-snachala', () => nachatVolnu(t)), t.pole].forEach(b => elKnopok.appendChild(b));
  v.perehvat = u => { if (u && !t.knShag.disabled) vybratVolna(t, u); };
  nachatVolnu(t);
  return { nachat: () => nachatVolnu(t), shag: () => zaMenyaVolna(t), gotov: () => t.knShag.disabled, ch: () => t.ch };
}

/* ---------- Дейкстра (урок 3): граф с ценами рёбер и таблица учителя ----------
   Граф: {uzly:'АБВГДЕЖЗ', xy:{У:[колонка, строка]}, ves:{'АБ':6}, napravlen, start, cel, vid:'shema'|'tablica'|'oba'};
   ненаправленное ребро записано один раз. Способ учителя — razbory.md, «Экран 3» (04.12 21:51–22:09); минимум строки
   обводим вместе с вершиной в шапке (учитель 05.12 00:31). Геометрия рисунка — как dejkstra.py черновика.
   Таблица (состояние): {kl:{'строка-У':'текст'}, obv:['строка-У'], shapka:['У'], zacherknut:['У'], strok, aktivnaya, vybrana, tekushchij}. */
var DK_KOL = 130, DK_STR = 110, DK_POLE = 50, DK_R = 20, DK_W = 750, DK_H = 320, BESK = '∞', DK_STROK_LISTA = 10;
var MESTA_VESA = [0.5, 0.4, 0.6, 0.33, 0.67, 0.27, 0.73, 0.45, 0.55];   // доли ребра, где пробуем цену (как в dejkstra.py)
var INSTRUMENTY_DT = [['chislo', 'Число'], ['krug', 'Кружок'], ['cherta', 'Зачеркнуть столбец'], ['lastik', 'Ластик']];
// xyDejkstry: центр вершины u (как ekran() в dejkstra.py)
function xyDejkstry(g, u) {
  return [DK_POLE + g.xy[u][0] * DK_KOL, DK_POLE + g.xy[u][1] * DK_STR];
}
// cena: цена ребра из a в b; ребра нет — undefined (ненаправленное — в обе стороны)
function cena(g, a, b) {
  var w = g.ves[a + b];
  return w !== undefined || g.napravlen ? w : g.ves[b + a];
}
// otrezokDejkstry: ребро d от края кружка до края (21 и 22 px, как в dejkstra.py)
function otrezokDejkstry(g, d) {
  var a = xyDejkstry(g, d[0]), b = xyDejkstry(g, d[1]), dx = b[0] - a[0], dy = b[1] - a[1], r = Math.hypot(dx, dy);
  return [Math.round(a[0] + dx / r * 21), Math.round(a[1] + dy / r * 21), Math.round(b[0] - dx / r * 22), Math.round(b[1] - dy / r * 22)];
}
// kraiRebra: отрезки ребра d, которые цена не задевает: линия, у стрелки — и стороны наконечника
function kraiRebra(g, d) {
  var o = otrezokDejkstry(g, d);
  return g.napravlen ? kraya(o) : [o];
}
// ramkaVesa: рамка цены 20×20 на отрезке o в доле t
function ramkaVesa(o, t) {
  var q = tochkaNaOtrezke(o, t), x = Math.round(q[0]), y = Math.round(q[1]);
  return [x - 10, y - 11, x + 10, y + 9];
}
// kruzhokRamkoj: вершина с кружком-отметкой как квадрат (не накрываем ценой)
function kruzhokRamkoj(c) {
  return [c[0] - 28, c[1] - 28, c[0] + 28, c[1] + 28];
}
// godnoDlyaVesa: рамка не задевает чужих рёбер, своего наконечника, вершин и других цен
function godnoDlyaVesa(k, d, m) {
  return !m.kraya.some(e => e.o.slice(e.d === d ? 1 : 0).some(s => rezhet(s, k))) && !m.zanyato.some(z => nakryvaet(k, z));
}
// mestoVesa: первое годное место цены ребра d; null — места нет
function mestoVesa(g, d, m) {
  var o = otrezokDejkstry(g, d), k = null;
  for (var i = 0; i < MESTA_VESA.length && !k; i++) k = godnoDlyaVesa(ramkaVesa(o, MESTA_VESA[i]), d, m) ? ramkaVesa(o, MESTA_VESA[i]) : null;
  if (k) m.zanyato.push(k);
  return k;
}
// mestaVesov: {ребро: рамка цены}; считается один раз на граф
function mestaVesov(g) {
  var rebra = Object.keys(g.ves), out = {};
  var m = { kraya: rebra.map(d => ({ d: d, o: kraiRebra(g, d) })), zanyato: g.uzly.split('').map(u => kruzhokRamkoj(xyDejkstry(g, u))) };
  if (!g._vesa) rebra.forEach(d => { out[d] = mestoVesa(g, d, m); });
  if (!g._vesa) Object.defineProperty(g, '_vesa', { value: out, enumerable: false });
  return g._vesa;
}
// pustoeDejkstry: чистая таблица на strok строк
function pustoeDejkstry(strok) {
  return { kl: {}, obv: [], shapka: [], zacherknut: [], strok: strok || 0, aktivnaya: null, vybrana: null, tekushchij: null };
}
// rebroDejkstry: стрелка с наконечником или линия без направления (gs-nenapr); ребро зачёркнутой вершины — бледное
function rebroDejkstry(g, d, s) {
  var o = otrezokDejkstry(g, d), z = s.zacherknut.some(x => d.indexOf(x) >= 0), c = z ? '#c0392b' : '#335';
  var vid = 'stroke="' + c + '" stroke-width="1.8"' + (z ? ' stroke-dasharray="5 4" opacity="0.55"' : '');
  return g.napravlen ? liniya(o, vid) + treugolnik(o, c, z) : liniya(o, 'class="gs-nenapr" ' + vid);
}
// cenaRebra: цена в рамке на её месте k
function cenaRebra(k, w) {
  return '<rect x="' + k[0] + '" y="' + k[1] + '" width="20" height="20" rx="4" fill="#fff" stroke="#c96"/>' +
    '<text x="' + (k[0] + 10) + '" y="' + (k[1] + 16) + '" text-anchor="middle" font-size="14" fill="#a40">' + w + '</text>';
}
// vershinaDejkstry: вершина; обведённая в шапке — с оранжевым кружком, текущая — жёлтая, зачёркнутая — серая
function vershinaDejkstry(g, u, s) {
  var c = xyDejkstry(g, u), obv = est(s.shapka, u), z = est(s.zacherknut, u);
  var fon = s.tekushchij === u ? '#fff3b0' : z ? '#eee' : obv ? '#e3f5ea' : '#fff';
  var kolco = obv ? '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="26" fill="none" stroke="#e67e22" stroke-width="3"/>' : '';
  return kolco + '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + DK_R + '" fill="' + fon + '" stroke="' + (z ? '#c0392b' : '#2e9a6b') +
    '" stroke-width="2.5"/><text x="' + c[0] + '" y="' + (c[1] + 6) + '" text-anchor="middle" font-size="18" fill="' + (z ? '#999' : '#000') + '">' + u + '</text>';
}
// svgDejkstry: рисунок графа с ценами; s — таблица (обведённые и зачёркнутые вершины видны и на графе)
function svgDejkstry(g, s) {
  var sost = s || pustoeDejkstry(), m = mestaVesov(g), rebra = Object.keys(g.ves);
  return ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + DK_W + ' ' + DK_H + '" font-family="sans-serif">']
    .concat(rebra.map(d => rebroDejkstry(g, d, sost)), rebra.map(d => cenaRebra(m[d], g.ves[d])), g.uzly.split('').map(u => vershinaDejkstry(g, u, sost)), ['</svg>']).join('\n');
}
// matricaVesov: таблица цен рёбер, как в ОГЭ: строка — откуда, столбец — куда
function matricaVesov(g) {
  var uz = g.uzly.split(''), sh = '<tr><th></th>' + uz.map(u => '<th>' + u + '</th>').join('') + '</tr>';
  var str = uz.map(a => '<tr><th>' + a + '</th>' + uz.map(b => '<td>' + (cena(g, a, b) === undefined ? '' : cena(g, a, b)) + '</td>').join('') + '</tr>');
  return '<table class="gs-matr">' + sh + str.join('') + '</table>';
}
// klKletki: ключ клетки «строка-вершина»
function klKletki(r, u) {
  return r + '-' + u;
}
// vKruzhke2: текст в кружке-обводке
function vKruzhke2(t) {
  return '<span class="gs-krug">' + esc(t) + '</span>';
}
// kletkaTablicy: клетка таблицы Дейкстры; обведённое число — в кружке
function kletkaTablicy(s, r, u) {
  var k = klKletki(r, u), t = s.kl[k] || '', klass = (est(s.zacherknut, u) ? 'gs-zach ' : '') + (s.vybrana === k ? 'gs-vybrana' : '');
  return '<td data-k="' + k + '" class="' + klass.trim() + '">' + (est(s.obv, k) && t ? vKruzhke2(t) : esc(t)) + '</td>';
}
// shapkaTablicy: шапка — вершины; закреплённая вершина — в кружке (учитель 05.12 00:31)
function shapkaTablicy(g, s) {
  return '<tr>' + g.uzly.split('').map(u => '<th data-sh="' + u + '" class="' + (est(s.zacherknut, u) ? 'gs-zach' : '') + '">' +
    (est(s.shapka, u) ? vKruzhke2(u) : u) + '</th>').join('') + '</tr>';
}
// tablicaDejkstry: таблица учителя: шапка — вершины, строки — шаги счёта
function tablicaDejkstry(g, s) {
  var sost = s || pustoeDejkstry(), str = [];
  for (var r = 0; r < sost.strok; r++)
    str.push('<tr' + (r === sost.aktivnaya ? ' class="gs-aktiv"' : '') + '>' + g.uzly.split('').map(u => kletkaTablicy(sost, r, u)).join('') + '</tr>');
  return '<table class="gs-dt">' + shapkaTablicy(g, sost) + str.join('') + '</table>';
}

/* счёт способом учителя: d — {g, bez, x, faza:'do-x'|'do-celi', zn, fiks, r, sost} */
// nachatSchet: начало счёта по вопросу {vid:'vse'|'bez'|'cherez', x}
function nachatSchet(g, vopros) {
  var x = vopros.vid === 'cherez' ? vopros.x : null;
  return { g: g, bez: vopros.vid === 'bez' ? vopros.x : null, x: x, faza: x ? 'do-x' : 'do-celi', zn: {}, fiks: [], r: -1, sost: pustoeDejkstry() };
}
// poslednyaya: последняя обведённая вершина
function poslednyaya(d) {
  return d.fiks[d.fiks.length - 1];
}
// otkrytye: вершины, чьи столбцы ещё заполняем (не обведены, не зачёркнуты)
function otkrytye(d) {
  return d.g.uzly.split('').filter(v => d.fiks.indexOf(v) < 0 && v !== d.bez);
}
// znachenie: число вершины v или ∞
function znachenie(d, v) {
  return v in d.zn ? String(d.zn[v]) : BESK;
}
// kletka: записать текст в клетку строки r
function kletka(d, r, v, t) {
  d.sost.kl[klKletki(r, v)] = String(t);
}
// novayaStroka: следующая строка таблицы
function novayaStroka(d) {
  d.r++; d.sost.strok = d.r + 1;
}
// strokaStarta: первая строка — под стартом 0, под остальными ∞
function strokaStarta(d) {
  d.r = 0; d.sost.strok = 1; d.zn[d.g.start] = 0;
  otkrytye(d).forEach(v => kletka(d, 0, v, znachenie(d, v)));
}
// zakrepit: обвести число вершины v в текущей строке и v в шапке
function zakrepit(d, v) {
  d.fiks.push(v); d.sost.obv.push(klKletki(d.r, v)); d.sost.tekushchij = v;
  if (!est(d.sost.shapka, v)) d.sost.shapka.push(v);
}
// razborKletki: что пишем под v в новой строке: «накопленная + цена ребра», если меньше; иначе сносим
function razborKletki(d, v) {
  var u = poslednyaya(d), w = cena(d.g, u, v), s = w === undefined ? null : d.zn[u] + w;
  var luchshe = s !== null && (!(v in d.zn) || s < d.zn[v]);
  return { v: v, u: u, w: w, a: d.zn[u], s: s, bylo: znachenie(d, v), luchshe: luchshe, pishem: luchshe ? String(s) : znachenie(d, v) };
}
// vpisat: число разбора k — в клетку и в счёт
function vpisat(d, k) {
  if (k.luchshe) d.zn[k.v] = k.s;
  kletka(d, d.r, k.v, k.pishem);
}
// kandidaty: вершины строки, из которых выбираем минимум (через X: в цель раньше X не идём, учитель 21:57)
function kandidaty(d) {
  return otkrytye(d).filter(v => v in d.zn && !(d.faza === 'do-x' && v === d.g.cel));
}
// minimalnye: вершины с наименьшим числом строки (равные — любая, учитель 22:06)
function minimalnye(d) {
  var k = kandidaty(d), m = Math.min.apply(null, k.map(v => d.zn[v]));
  return k.filter(v => d.zn[v] === m);
}
// gotovo: обведена цель (через X — после X)
function gotovo(d) {
  return d.faza === 'do-celi' && poslednyaya(d) === d.g.cel;
}
// cherezX: дошли до X — обведённые закрыты (через них прошли, учитель 22:09), остальные снова ∞, от X дальше
function cherezX(d) {
  var z = {};
  d.fiks.forEach(v => { z[v] = d.zn[v]; }); d.zn = z; d.faza = 'do-celi'; novayaStroka(d);
  otkrytye(d).forEach(v => kletka(d, d.r, v, BESK)); kletka(d, d.r, d.x, d.zn[d.x]); d.sost.obv.push(klKletki(d.r, d.x)); d.sost.tekushchij = d.x;
}
// tekstKletki: «Б: 4 + 1 = 5, меньше 6 — пишем 5» / «… не меньше — сносим» / «ребра нет — сносим»
function tekstKletki(k) {
  return k.nachalo ? k.tekst : k.w === undefined ? k.v + ': ребра из ' + k.u + ' нет — сносим ' + k.bylo
    : k.v + ': ' + k.a + ' + ' + k.w + ' = ' + k.s + (k.luchshe ? ', меньше ' + k.bylo + ' — пишем ' + k.s : ', не меньше ' + k.bylo + ' — сносим ' + k.bylo);
}
// tekstStroki: разбор новой строки от вершины u
function tekstStroki(d, kk) {
  var u = poslednyaya(d), est_ = kk.filter(k => k.w !== undefined), net = kk.filter(k => k.w === undefined);
  return ('Считаем от ' + u + ' (' + d.zn[u] + '): ' + est_.map(tekstKletki).join('; ') + (est_.length ? '. ' : '') +
    (net.length ? 'Нет ребра из ' + u + ' — сносим: ' + net.map(k => k.v + ' ' + k.bylo).join(', ') + '.' : '')).trim();
}
// tekstMinimuma: обводим минимум v строки; равные, «в цель раньше X не идём», ответ
function tekstMinimuma(d, m, v) {
  var n = d.zn[v], cel = d.g.cel;
  var rovno = m.length > 1 ? ' Равные минимумы (' + m.join(', ') + ') — берём любой, возьмём ' + v + '.' : '';
  var rano = d.faza === 'do-x' && cel in d.zn && d.zn[cel] <= n ? ' В ' + cel + ' раньше ' + d.x + ' не идём.' : '';
  var konec = v === cel && d.faza === 'do-celi' ? ' ' + cel + ' обведена — ответ: ' + n + '.' : v === d.x && d.faza === 'do-x' ? ' Дошли до ' + d.x + '.' : '';
  return 'Минимум в строке — ' + n + ' (' + v + '): обводим ' + n + ' и ' + v + ' в шапке.' + rovno + rano + konec;
}
// tekstCherezX: что делаем, дойдя до X
function tekstCherezX(d) {
  return 'Через ' + d.x + ': обведённые ' + d.fiks.filter(v => v !== d.x).join(', ') + ' закрыты — через них мы уже прошли. Новая строка: под ' + d.x +
    ' снова ' + d.zn[d.x] + ' (обводим), под остальными — ∞; от ' + d.x + ' считаем до ' + d.g.cel + '.';
}
// vstuplenie: первый шаг — шапка таблицы
function vstuplenie(d) {
  return 'Выписываем вершины в шапку таблицы. Ищем кратчайший путь из ' + d.g.start + ' в ' + d.g.cel +
    (d.x ? ' через ' + d.x + ': сначала считаем до ' + d.x + ', в ' + d.g.cel + ' раньше ' + d.x + ' не идём.' : d.bez ? ' без ' + d.bez + '.' : '.');
}
// strokaOtPoslednej: новая строка от последней обведённой вершины; текст разбора
function strokaOtPoslednej(d) {
  var kk;
  novayaStroka(d); kk = otkrytye(d).map(v => razborKletki(d, v)); kk.forEach(k => vpisat(d, k)); d.sost.tekushchij = poslednyaya(d);
  return tekstStroki(d, kk);
}
// obvestiMinimum: обвести минимум строки (первый из равных); минимума нет — тупик
function obvestiMinimum(d) {
  var m = minimalnye(d), v = m.length && d.vybor ? d.vybor(d.r, m) : m[0], t = m.length ? tekstMinimuma(d, m, v) : 'Минимума нет — пути нет.';
  if (m.length) zakrepit(d, v); else d.tupik = true;
  return t;
}
// shagSchyota: дошли до X — новая строка от X; иначе — строка от последней обведённой и её минимум
function shagSchyota(d, zapis) {
  var x = d.faza === 'do-x' && poslednyaya(d) === d.x, t = x ? tekstCherezX(d) : '';
  if (x) { cherezX(d); zapis(d, t); } else { zapis(d, strokaOtPoslednej(d)); zapis(d, obvestiMinimum(d)); }
}
// prognat: весь счёт; zapis(d, текст) — после каждого шага; vybor(строка, равные) — какой из равных минимумов обвести (нет — первый)
function prognat(g, vopros, zapis, vybor) {
  var d = nachatSchet(g, vopros);
  d.vybor = vybor || null;
  zapis(d, vstuplenie(d));
  if (d.bez) { d.sost.zacherknut.push(d.bez); zapis(d, 'Без ' + d.bez + ': зачёркиваем столбец ' + d.bez + ' — в ' + d.bez + ' не заходим.'); }
  strokaStarta(d); zakrepit(d, g.start); zapis(d, 'Под стартом ' + g.start + ' пишем 0 и обводим 0 и ' + g.start + ' в шапке; под остальными — ∞.');
  while (!gotovo(d) && !d.tupik) shagSchyota(d, zapis);
  return d;
}
// shagiDejkstry: шаги для shagovik — строка и обводка минимума отдельными шагами
function shagiDejkstry(g, vopros) {
  var sp = [];
  prognat(g, vopros, (d, t) => sp.push({ tekst: t, sost: kopiya(d.sost) }));
  return sp;
}
// tablicaSVyborom: таблица учителя в конце счёта, равные минимумы — по vybor(строка, равные) (контрольная: как обвёл ученик)
function tablicaSVyborom(g, vopros, vybor) {
  return prognat(g, vopros, () => null, vybor).sost;
}
// otvetDejkstry: длина кратчайшего пути способом учителя; пути нет — null
function otvetDejkstry(g, vopros) {
  var d = prognat(g, vopros, () => null);
  return d.tupik ? null : d.zn[g.cel];
}

/* на экране: рисунок (схема или таблица цен) и таблица Дейкстры; отметки ученика */
// normBesk: «oo», «оо», «беск…», «inf» — ∞; число без лишних нулей
function normBesk(t) {
  var s = String(t).trim();
  return /^(∞|oo|оо|б|беск\S*|inf\S*)$/i.test(s) ? BESK : /^\d+$/.test(s) ? String(Number(s)) : s;
}
// panelDejkstry: инструменты таблицы, «∞» в поле клетки и «Стереть всё»
function panelDejkstry(v) {
  var p = element('div', 'gs-panel'), b8 = knopka('∞', 'gs-besk', () => vstavitBesk(v));
  INSTRUMENTY_DT.forEach(t => { var b = knopka(t[1], '', () => { v.instrument = t[0]; obnovitPanel(v); }); b.dataset.i = t[0]; p.appendChild(b); });
  b8.onmousedown = e => e.preventDefault(); b8.title = 'Вписать ∞ в клетку'; p.appendChild(b8);
  p.appendChild(knopka('Стереть всё', 'gs-steret', () => v.ustanovit(pustoeDejkstry(v.sost.strok))));
  return p;
}
// vstavitBesk: ∞ в открытое поле клетки
function vstavitBesk(v) {
  var i = v.tablica.querySelector('input');
  if (i) { i.value = BESK; i.focus(); }
}
// steretDejkstry: ластик — клетка или вершина шапки без отметок
function steretDejkstry(s, k, u) {
  if (k) { delete s.kl[k]; ubrat(s.obv, k); }
  if (u) { ubrat(s.shapka, u); ubrat(s.zacherknut, u); }
}
// zapisatVKletku: текст поля — в клетку k (пусто — стереть); второй раз не пишет
function zapisatVKletku(v, k, inp) {
  var t = inp.dataset.gotovo ? null : normBesk(inp.value);
  inp.dataset.gotovo = '1';
  if (t) v.sost.kl[k] = t;
  if (t === '') { delete v.sost.kl[k]; ubrat(v.sost.obv, k); }
  if (t !== null) v.perenarisovat();
}
// vvestiVKletku: поле ввода прямо в клетке; Enter — записать, Esc — отмена
function vvestiVKletku(v, k, td) {
  var inp = element('input', 'gs-dt-vvod');
  inp.value = v.sost.kl[k] || ''; inp.setAttribute('aria-label', 'Число в клетке');
  inp.onkeydown = e => { if (e.key === 'Enter') zapisatVKletku(v, k, inp); if (e.key === 'Escape') { inp.dataset.gotovo = '1'; v.perenarisovat(); } };
  inp.onblur = () => zapisatVKletku(v, k, inp); td.innerHTML = ''; td.appendChild(inp); inp.focus(); inp.select();
}
// primenitDejkstry: инструмент к клетке k или вершине шапки u
function primenitDejkstry(v, k, u, td) {
  var s = v.sost, i = v.instrument;
  if (i === 'lastik') steretDejkstry(s, k, u);
  if (i === 'krug' && k && s.kl[k]) pereklyuchit(s.obv, k);
  if (i === 'krug' && u) pereklyuchit(s.shapka, u);
  if (i === 'cherta' && u) pereklyuchit(s.zacherknut, u);
  if (i === 'chislo' && k) vvestiVKletku(v, k, td); else v.perenarisovat();
}
// shchelchokDejkstry: щелчок по таблице — тренажёру (если он есть) или инструменту
function shchelchokDejkstry(v, e) {
  var td = e.target.tagName === 'INPUT' ? null : e.target.closest('[data-k],[data-sh]');
  var k = td && td.getAttribute('data-k'), u = td && td.getAttribute('data-sh');
  if (td && v.perehvat) v.perehvat(k, u);
  else if (td && v.panel) primenitDejkstry(v, k, u, td);
}
// narisovatDejkstru: рисунок и таблица вида v заново; есть ключ — запомнить отметки
function narisovatDejkstru(v) {
  v.risunok.innerHTML = v.ris === 'tablica' ? matricaVesov(v.g) : svgDejkstry(v.g, v.sost); v.tablica.innerHTML = tablicaDejkstry(v.g, v.sost);
  if (v.klyuch) zapisat(v.klyuch, v.sost);
}
// pokazatDejkstru: рисунок (nastr.ris: 'shema' | 'tablica') и таблица Дейкстры; nastr.instrumenty — отметки, nastr.klyuch — память
function pokazatDejkstru(el, g, nastr) {
  var n = nastr || {}, ob = element('div', 'gs-dk');
  var v = { g: g, klyuch: n.klyuch, instrument: 'chislo', ris: n.ris || (g.vid === 'tablica' ? 'tablica' : 'shema') };
  v.sost = (n.klyuch && prochitat(n.klyuch)) || pustoeDejkstry(n.strok);
  el.innerHTML = ''; el.classList.add('gs');
  if (n.instrumenty) { v.panel = panelDejkstry(v); el.appendChild(v.panel); obnovitPanel(v); }
  v.risunok = element('div', 'gs-dk-ris ' + (v.ris === 'tablica' ? 'gs-dk-matr' : 'gs-dk-shema')); v.tablica = element('div', 'gs-dk-tab');
  ob.appendChild(v.risunok); ob.appendChild(v.tablica); el.appendChild(ob);
  v.perenarisovat = () => narisovatDejkstru(v);
  v.ustanovit = s => { v.sost = kopiya(s); v.perenarisovat(); };
  v.tablica.addEventListener('click', e => shchelchokDejkstry(v, e));
  v.perenarisovat();
  return v;
}

/* тренажёр таблицы: каждую клетку пишет и минимум обводит ученик, программа проверяет; «Шаг» — сделать за него */
// pokazatSchet: таблица счёта на экране, новая строка выделена
function pokazatSchet(t) {
  t.d.sost.aktivnaya = t.d.r; t.v.ustanovit(t.d.sost);
}
// gotovitStartovuyu: первая строка ждёт: под стартом 0, под остальными ∞
function gotovitStartovuyu(t) {
  var d = t.d;
  d.r = 0; d.sost.strok = 1; d.zn[d.g.start] = 0; t.nado = {};
  otkrytye(d).forEach(v => { t.nado[v] = { v: v, pishem: znachenie(d, v), nachalo: true, tekst: 'под ' + v + ' — ' + znachenie(d, v) }; });
}
// gotovitStroku: новая строка от последней обведённой — разбор каждой клетки ждёт ученика
function gotovitStroku(t) {
  novayaStroka(t.d); t.nado = {}; t.d.sost.tekushchij = poslednyaya(t.d);
  otkrytye(t.d).forEach(v => { t.nado[v] = razborKletki(t.d, v); });
}
// prosbaDejkstry: что делать дальше по фазе тренажёра
function prosbaDejkstry(t, slova) {
  var d = t.d, u = poslednyaya(d), cherez = d.x && d.r === 0 ? ' Через ' + d.x + ': сначала считаем до ' + d.x + '.' : '';
  var prosba = t.faza === 'zach' ? 'Без ' + d.bez + ': зачеркни столбец ' + d.bez + ' — щёлкни по букве ' + d.bez + ' в шапке.'
    : t.faza === 'obvesti' ? 'Строка готова. Найди в ней минимум и щёлкни по нему — обведём число и вершину в шапке.'
    : d.r === 0 ? 'Первая строка: под стартом ' + d.g.start + ' — 0, под остальными — ∞. Щёлкни по клетке и впиши.' + cherez
    : 'Считаем от ' + u + ' (' + d.zn[u] + '). Щёлкни по клетке новой строки и впиши число. Осталось клеток: ' + Object.keys(t.nado).length + '.';
  skazat(t, pered(slova) + prosba, slova ? 'gs-da' : '');
}
// nachatDejkstru: сначала — пустая таблица
function nachatDejkstru(t) {
  t.d = nachatSchet(t.g, t.vopros); t.zhdu = null; t.pole.hidden = true; t.knShag.disabled = false;
  t.faza = t.d.bez ? 'zach' : 'stroka';
  if (!t.d.bez) gotovitStartovuyu(t);
  pokazatSchet(t); prosbaDejkstry(t, '');
}
// zacherknutX: без X — ученик зачёркивает столбец X
function zacherknutX(t, u, slova) {
  var d = t.d;
  if (u === d.bez) { d.sost.zacherknut.push(u); gotovitStartovuyu(t); t.faza = 'stroka'; pokazatSchet(t); prosbaDejkstry(t, slova + 'столбец ' + u + ' зачёркнут.'); }
  else skazat(t, 'Зачёркиваем столбец ' + d.bez + ' — щёлкни по букве ' + d.bez + ' в шапке.', 'gs-net');
}
// pochemuNeKletka: почему в эту клетку сейчас не пишем; можно — null
function pochemuNeKletka(t, r, v, u) {
  var d = t.d;
  return u ? 'Вершину в шапке обведём вместе с минимумом строки. Сейчас заполняем строку.' : r !== d.r ? 'Пишем только в новую строку — она выделена.'
    : d.fiks.indexOf(v) >= 0 ? v + ' уже обведена — её столбец больше не заполняем.' : v === d.bez ? 'Столбец ' + v + ' зачёркнут — без ' + v + '.'
    : !(v in t.nado) ? 'Здесь уже написано: ' + d.sost.kl[klKletki(r, v)] + '.' : null;
}
// vzyatKletku: ученик выбрал клетку — спросить число
function vzyatKletku(t, v) {
  var d = t.d, u = poslednyaya(d);
  t.zhdu = v; d.sost.vybrana = klKletki(d.r, v); pokazatSchet(t);
  t.vopr.textContent = 'Что пишем под ' + v + '? '; t.knSnesti.hidden = d.r === 0; t.pole.hidden = false; t.inp.value = ''; t.inp.focus();
  skazat(t, d.r === 0 ? 'Первая строка: под стартом — 0, под остальными — ∞.'
    : 'Под ' + v + ': если есть ребро из ' + u + ' в ' + v + ', считаем ' + d.zn[u] + ' + цена ребра; пишем, только если меньше числа выше, иначе сносим.');
}
// vybratKletku: щелчок на заполнении строки — клетка годится или объяснить почему нет
function vybratKletku(t, k, u) {
  var r = k ? Number(k.split('-')[0]) : t.d.r, v = k ? k.split('-')[1] : u, pochemu = pochemuNeKletka(t, r, v, u);
  if (pochemu) skazat(t, pochemu, 'gs-net'); else vzyatKletku(t, v);
}
// podskazkaKletki: подсказка после неверного числа
function podskazkaKletki(k) {
  return k.nachalo ? 'Под стартом — 0, под остальными — ∞.' : k.w === undefined ? 'Из ' + k.u + ' в ' + k.v + ' ребра нет — сносим число выше.'
    : 'Из ' + k.u + ' в ' + k.v + ' ребро ценой ' + k.w + ': ' + k.a + ' + ' + k.w + ' = ' + k.s + '. Сравни с числом выше — ' + k.bylo + '.';
}
// zapisatKletku: верное число — в таблицу; строка готова — обводим минимум
function zapisatKletku(t, k, slova) {
  if (k.nachalo) kletka(t.d, t.d.r, k.v, k.pishem); else vpisat(t.d, k);
  delete t.nado[k.v]; t.zhdu = null; t.d.sost.vybrana = null; t.pole.hidden = true;
  if (!Object.keys(t.nado).length) t.faza = 'obvesti';
  pokazatSchet(t); prosbaDejkstry(t, slova);
}
// proveritKletku: число ученика против разбора клетки
function proveritKletku(t) {
  var k = t.zhdu && t.nado[t.zhdu], vvod = normBesk(t.inp.value);
  if (k && vvod === k.pishem) zapisatKletku(t, k, 'Верно: ' + tekstKletki(k) + '.');
  else if (k && vvod !== '') skazat(t, 'Нет, не ' + vvod + '. ' + podskazkaKletki(k), 'gs-net');
}
// dalsheDejkstra: после обводки — через X новая строка от X, затем следующая строка счёта
function dalsheDejkstra(t, slova) {
  var d = t.d, x = d.faza === 'do-x' && poslednyaya(d) === d.x, s = slova + (x ? ' ' + tekstCherezX(d) : '');
  if (x) cherezX(d);
  gotovitStroku(t); t.faza = 'stroka'; pokazatSchet(t); prosbaDejkstry(t, s);
}
// obvesti: обвести минимум v (число и вершину в шапке); цель обведена — конец
function obvesti(t, v, slova) {
  var d = t.d, tekst = slova + tekstMinimuma(d, minimalnye(d), v);
  zakrepit(d, v);
  if (gotovo(d)) { t.faza = 'konec'; t.knShag.disabled = true; pokazatSchet(t); skazat(t, tekst + ' Впиши его в ответ задачи.', 'gs-da'); }
  else dalsheDejkstra(t, tekst);
}
// pochemuNeMin: почему эта клетка не минимум
function pochemuNeMin(d, r, v) {
  return r !== d.r ? 'Минимум ищем в новой строке — она выделена.' : d.fiks.indexOf(v) >= 0 ? v + ' уже обведена.' : v === d.bez ? 'Столбец ' + v + ' зачёркнут.'
    : d.faza === 'do-x' && v === d.g.cel ? 'В ' + v + ' раньше ' + d.x + ' не идём — бери минимум среди остальных.'
    : !(v in d.zn) ? 'Под ' + v + ' ∞ — это не минимум.' : 'Под ' + v + ' ' + d.zn[v] + ', а в строке есть меньше.';
}
// obvestiKletku: щелчок на обводке — минимум (клетка или буква в шапке) или объяснить
function obvestiKletku(t, k, u) {
  var r = k ? Number(k.split('-')[0]) : t.d.r, v = k ? k.split('-')[1] : u;
  if (r === t.d.r && minimalnye(t.d).indexOf(v) >= 0) obvesti(t, v, 'Верно! ');
  else skazat(t, pochemuNeMin(t.d, r, v), 'gs-net');
}
// zaMenyaDejkstra: кнопка «Шаг» — зачеркнуть столбец, вписать клетку или обвести минимум за ученика
function zaMenyaDejkstra(t) {
  var v = t.faza === 'stroka' ? Object.keys(t.nado)[0] : null;
  if (t.faza === 'zach') zacherknutX(t, t.d.bez, 'Шаг: ');
  else if (v) zapisatKletku(t, t.nado[v], 'Шаг: ' + tekstKletki(t.nado[v]) + '.');
  else if (t.faza === 'obvesti') obvesti(t, minimalnye(t.d)[0], 'Шаг: ');
}
// knopkiVvoda: «∞» и «Снести ↓» в строке ввода тренажёра
function knopkiVvoda(t) {
  t.knSnesti = knopka('Снести ↓', '', () => { t.inp.value = t.zhdu ? znachenie(t.d, t.zhdu) : ''; proveritKletku(t); });
  t.pole.insertBefore(knopka('∞', 'gs-besk', () => { t.inp.value = BESK; t.inp.focus(); }), t.inp.nextSibling);
  t.pole.insertBefore(t.knSnesti, t.inp.nextSibling.nextSibling);
}
// trenazherDejkstry: тренажёр таблицы на виде v (из pokazatDejkstru) по вопросу {vid, x}
function trenazherDejkstry(elKnopok, elTeksta, g, vopros, v) {
  var t = { g: g, vopros: vopros, v: v, tekst: elTeksta };
  poleSProverkoj(t, () => proveritKletku(t)); knopkiVvoda(t);
  t.knShag = knopka('Шаг ▶ (сделать за меня)', 'gs-shag', () => zaMenyaDejkstra(t));
  elKnopok.innerHTML = ''; [t.knShag, knopka('Сначала', 'gs-snachala', () => nachatDejkstru(t)), t.pole].forEach(b => elKnopok.appendChild(b));
  v.perehvat = (k, u) => { if (t.faza === 'zach') zacherknutX(t, u, 'Верно: '); else if (t.faza === 'stroka') vybratKletku(t, k, u); else if (t.faza === 'obvesti') obvestiKletku(t, k, u); };
  nachatDejkstru(t);
  return { nachat: () => nachatDejkstru(t), shag: () => zaMenyaDejkstra(t), gotov: () => t.faza === 'konec', otvet: () => t.d.zn[g.cel] };
}

/* ---------- калькулятор на 4 действия ---------- */
// tokeny: «12+3×4» → ['12', '+', '3', '×', '4']; знаки приводятся к + − × ÷
function tokeny(stroka) {
  return String(stroka).replace(/\s/g, '').replace(/\*/g, '×').replace(/\//g, '÷').replace(/−/g, '-')
    .match(/\d+(?:[.,]\d+)?|[-+×÷]/g) || [];
}
// razobrat: токены → {chisla, znaki}; порядок «число знак число …» нарушен — null
function razobrat(tok) {
  var ok = tok.length % 2 === 1 && tok.every((q, i) => (i % 2 === 0) === /\d/.test(q));
  var chisla = tok.filter((q, i) => i % 2 === 0).map(q => Number(q.replace(',', '.')));
  return ok ? { chisla: chisla, znaki: tok.filter((q, i) => i % 2 === 1) } : null;
}
// umnozhitDelit: сначала × и ÷; деление на 0 — null
function umnozhitDelit(r) {
  var j = 0;
  while (r && j < r.znaki.length) {
    var z = r.znaki[j], a = r.chisla[j], b = r.chisla[j + 1];
    if (z === '÷' && b === 0) r = null;
    else if (z === '×' || z === '÷') { r.chisla.splice(j, 2, z === '×' ? a * b : a / b); r.znaki.splice(j, 1); } else j++;
  }
  return r;
}
// slozhitVychest: потом + и − слева направо
function slozhitVychest(r) {
  return r.znaki.reduce((a, z, k) => z === '+' ? a + r.chisla[k + 1] : a - r.chisla[k + 1], r.chisla[0]);
}
// vychislit: «12+3×4» → 24; ошибка — null. Без eval.
function vychislit(stroka) {
  var r = umnozhitDelit(razobrat(tokeny(stroka)));
  return r ? Math.round(slozhitVychest(r) * 1e6) / 1e6 : null;
}
var KLAVISHI = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', 'C', '=', '+'];
// nazhat: клавиша калькулятора
function nazhat(ekr, k) {
  if (ekr.value === 'Ошибка') ekr.value = '';
  if (k === 'C') ekr.value = '';
  else if (k === '=') poschitat(ekr);
  else ekr.value += k;
}
// poschitat: значение строки калькулятора
function poschitat(ekr) {
  var r = vychislit(ekr.value);
  ekr.value = r === null ? 'Ошибка' : String(r).replace('.', ',');
}
// kalkulyator: экран и 16 клавиш в элементе el
function kalkulyator(el) {
  var ekr = document.createElement('input'), setka = document.createElement('div');
  ekr.className = 'gs-kekran'; ekr.inputMode = 'decimal'; ekr.setAttribute('aria-label', 'Калькулятор'); setka.className = 'gs-kklav';
  KLAVISHI.forEach(k => setka.appendChild(knopka(k, k === '=' ? 'gs-kravno' : '', () => nazhat(ekr, k))));
  ekr.onkeydown = e => { if (e.key === 'Enter') poschitat(ekr); };
  el.innerHTML = ''; el.classList.add('gs-kalk'); el.appendChild(ekr); el.appendChild(setka);
  return { ekran: ekr, poschitat: () => poschitat(ekr) };
}

/* ---------- экран урока: вкладки, строки ответов, колонка ответов, итог (уроки 1–2 серии, учитель 05.12 00:38: «да») ----------
   S урока — {otvety:{ключ:текст}, verno:{ключ:true|false}}; sohranit — записать S. Классы — как в urok.css уроков. */
// element: новый элемент с классом и текстом
function element(teg, klass, tekst) {
  var e = document.createElement(teg);
  if (klass) e.className = klass;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}
// vydelitVkladku: подсветить выбранную вкладку
function vydelitVkladku(knopki, i) {
  knopki.forEach((b, j) => b.classList.toggle('vybrana', i === j));
}
// vkladki: кнопки-вкладки; щелчок — vybrat(номер); сразу открыта первая
function vkladki(roditel, imena, vybrat) {
  var knopki = imena.map((imya, i) => knopka(imya, '', () => { vydelitVkladku(knopki, i); vybrat(i); }));
  roditel.innerHTML = '';
  knopki.forEach(b => roditel.appendChild(b));
  knopki[0].click();
}
// otmetkaOtveta: «✓ верно», «✗ неверно» или пусто — надпись и цвет
function otmetkaOtveta(S, znak, klyuch) {
  var v = S.verno[klyuch];
  znak.textContent = v === undefined ? '' : v ? '✓ верно' : '✗ неверно';
  znak.className = 'znak ' + (v === undefined ? '' : v ? 'da' : 'net');
}
// strokaOtveta: вопрос, поле, «Проверить», отметка; verno(текст) — верен ли ответ; chislo — цифровая клавиатура
function strokaOtveta(S, klyuch, tekst, verno, sohranit, chislo) {
  var li = element('li', 'vopros'), inp = element('input'), znak = element('span', 'znak'), str = element('div', 'vvod');
  var proverit = () => { S.otvety[klyuch] = inp.value.trim(); S.verno[klyuch] = verno(inp.value.trim()); otmetkaOtveta(S, znak, klyuch); sohranit(); };
  inp.inputMode = chislo ? 'numeric' : 'text'; inp.value = S.otvety[klyuch] || ''; inp.setAttribute('aria-label', tekst);
  inp.onkeydown = e => { if (e.key === 'Enter') proverit(); };
  [inp, knopka('Проверить', '', proverit), znak].forEach(e => str.appendChild(e));
  li.appendChild(element('span', 'vtekst', tekst)); li.appendChild(str); otmetkaOtveta(S, znak, klyuch);
  return li;
}
// kolonkaOtvetov: «Ответы» — строки ответов, ниже «Калькулятор» на 4 действия
function kolonkaOtvetov(stroki) {
  var p = element('div', 'prav'), ol = element('ol', 'voprosy'), k = element('div');
  stroki.forEach(li => ol.appendChild(li));
  [element('h3', '', 'Ответы'), ol, element('h3', '', 'Калькулятор'), k].forEach(e => p.appendChild(e)); kalkulyator(k);
  return p;
}
// yachejkaItoga: ✓, ✗ или — по ответу ученика
function yachejkaItoga(S, k) {
  return element('td', S.verno[k] ? 'da' : 'net', S.verno[k] ? '✓' : S.otvety[k] ? '✗' : '—');
}
// itogUroka: таблица «задача × вопрос» и «Верных ответов: N из M»; voprosy — [{k, imya}], ключ ответа — «номер-k»
function itogUroka(tab, tekst, S, zadach, voprosy) {
  var sh = element('tr'), klyuchi = [];
  tab.innerHTML = '';
  ['Задача'].concat(voprosy.map(q => q.imya)).forEach(t => sh.appendChild(element('th', '', t))); tab.appendChild(sh);
  for (var i = 1; i <= zadach; i++) {
    var tr = element('tr'); tr.appendChild(element('td', '', String(i)));
    voprosy.forEach(q => { klyuchi.push(i + '-' + q.k); tr.appendChild(yachejkaItoga(S, i + '-' + q.k)); }); tab.appendChild(tr);
  }
  tekst.textContent = 'Верных ответов: ' + klyuchi.filter(k => S.verno[k]).length + ' из ' + klyuchi.length + '.';
}

global.GrafySeti = {
  ekran: ekran, mestaChisel: mestaChisel, otrezok: otrezok, svg: svg, pustoe: pustoe,
  shagiPutej: shagiPutej, podgotovka: podgotovka, otvet: otvet, chislaPutej: chislaPutej,
  zacherknutMimo: zacherknutMimo, bezUzla: bezUzla,
  pokazat: pokazat, shagovik: shagovik, trenazherPutej: trenazherPutej, kalkulyator: kalkulyator, vychislit: vychislit,
  imyaVershiny: imyaVershiny, imena: imena, sosediVolny: sosediVolny, frontVolny: frontVolny, volna: volna,
  samayaDalnyaya: samayaDalnyaya, shagiVolny: shagiVolny, svgVolny: svgVolny, trenazherVolny: trenazherVolny, slovoShag: slovoShag,
  vkladki: vkladki, strokaOtveta: strokaOtveta, kolonkaOtvetov: kolonkaOtvetov, itogUroka: itogUroka,
  cena: cena, mestaVesov: mestaVesov, svgDejkstry: svgDejkstry, matricaVesov: matricaVesov, tablicaDejkstry: tablicaDejkstry,
  pustoeDejkstry: pustoeDejkstry, shagiDejkstry: shagiDejkstry, tablicaSVyborom: tablicaSVyborom, otvetDejkstry: otvetDejkstry, normBesk: normBesk,
  pokazatDejkstru: pokazatDejkstru, trenazherDejkstry: trenazherDejkstry, STROK_LISTA: DK_STROK_LISTA, esc: esc
};
})(typeof window !== 'undefined' ? window : globalThis);
