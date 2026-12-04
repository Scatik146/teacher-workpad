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
  INSTRUMENTY.forEach(t => { var b = knopka(t[1], '', () => { v.instrument = t[0]; obnovitPanel(v); }); b.dataset.i = t[0]; p.appendChild(b); });
  p.appendChild(knopka('Стереть всё', 'gs-steret', () => v.ustanovit(pustoe())));
  return p;
}
// obnovitPanel: подсветить выбранный инструмент
function obnovitPanel(v) {
  if (v.panel) v.panel.querySelectorAll('button[data-i]').forEach(b => b.classList.toggle('gs-vybran', b.dataset.i === v.instrument));
}
// polozhitVvod: поставить поле ввода на место числа города u
function polozhitVvod(v, u, inp) {
  var m = mestaChisel(v.set)[u], r = v.risunok.querySelector('svg').getBoundingClientRect(), kor = v.risunok.getBoundingClientRect();
  var mas = r.width / shirina(ekran(v.set.xy));
  inp.style.left = (r.left - kor.left + m[0] * mas - 28) + 'px'; inp.style.top = (r.top - kor.top + (m[1] - 14) * mas) + 'px';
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
  var t = inp.isConnected ? inp.value.trim() : null;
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
// pokazat: сеть на экране; nastr.instrumenty — отметки ученика, nastr.klyuch — память
function pokazat(el, set, nastr) {
  var n = nastr || {}, v = { set: set, klyuch: n.klyuch, instrument: 'chislo', sost: (n.klyuch && prochitat(n.klyuch)) || pustoe() };
  el.innerHTML = ''; el.classList.add('gs');
  if (n.instrumenty !== false) { v.panel = panel(v); el.appendChild(v.panel); obnovitPanel(v); }
  v.risunok = document.createElement('div'); v.risunok.className = 'gs-risunok'; el.appendChild(v.risunok);
  v.perenarisovat = () => { v.risunok.innerHTML = svg(set, v.sost, { udar: true }); if (v.klyuch) zapisat(v.klyuch, v.sost); };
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

global.GrafySeti = {
  ekran: ekran, mestaChisel: mestaChisel, otrezok: otrezok, svg: svg, pustoe: pustoe,
  shagiPutej: shagiPutej, podgotovka: podgotovka, otvet: otvet, chislaPutej: chislaPutej,
  zacherknutMimo: zacherknutMimo, bezUzla: bezUzla,
  pokazat: pokazat, shagovik: shagovik, trenazherPutej: trenazherPutej, kalkulyator: kalkulyator, vychislit: vychislit
};
})(typeof window !== 'undefined' ? window : globalThis);
