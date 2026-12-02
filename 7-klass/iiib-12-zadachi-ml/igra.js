/* ===== «Ночная смена»: три задачи ML на одном датасете, ручная проверка, 4 похода к доске, ассистент смены =====
   Код по-фортовски. Общие слова — lib/slova/slova.js; модели — model.js; карта неба — karta.js; тексты и данные — tekst.js;
   ДРАКОН-лист — drakon-list-kod.md.
   Состояние S: {ekran, post 1–4 | 0, povtor [вид|''], povtorOk,
                 reg {obuchena, kontrol, vybor, ok, ruchnaya [шаг, прогноз, ошибка], ruchnayaOk},
                 kl {obuchena, razobrana, ruchnaya {id отметки: 'v' верно | 'o' ошибка}, ruchnayaOk},
                 kn {shag — сколько шагов группировки показано, ruchnaya [3 числа], chislaOk, vybor, ruchnayaOk},
                 kody {1–4: true}, zaprosy, tochnost — скрытый счётчик точности запросов, grubost — грубых запросов, astra [{vopros, otvet}]} */
(function () {
'use strict';
var T = window.TEKST, M = window.Model, K = window.Karta, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;
var S = null;
var D = M.obuchitDiapazony(T.primery);
var TOCHKI = T.noch.map(M.tochka);
var SHAGI = M.sgruppirovat(TOCHKI, T.nachaloGrupp);
var PODOZR = T.noch.filter(function (o) { return o.id === T.podozrevaemyj; })[0];

/* ===== Нижний слой: состояние, ввод, мелочи ===== */

// novoeSostoyanie: начало смены
function novoeSostoyanie() {
  var s = { ekran: 'vhod', post: 0, povtor: ['', '', ''], povtorOk: false,
    reg: { obuchena: false, kontrol: false, vybor: '', ok: false, ruchnaya: ['', '', ''], ruchnayaOk: false },
    kl: { obuchena: false, razobrana: false, ruchnaya: null, ruchnayaOk: false },
    kn: { shag: 0, ruchnaya: ['', '', ''], chislaOk: false, vybor: '', ruchnayaOk: false },
    kody: {}, zaprosy: 0, tochnost: 0, grubost: 0, astra: [] };
  s.kl.ruchnaya = {};
  return s;
}

// sohranit: состояние смены в память браузера
function sohranit() {
  Slova.sohranit(T.klyuch, S);
  return S;
}

// normalizovat: строка без пробелов, заглавными, Ё как Е
function normalizovat(tekst) {
  var s = String(tekst || '').replace(/\s+/g, '').toUpperCase().replace(/Ё/g, 'Е');
  return s;
}

// chisloIz: число из ввода (запятая как точка); не число — NaN
function chisloIz(tekst) {
  var s = String(tekst || '').replace(',', '.').trim();
  return s === '' ? NaN : Number(s);
}

// blizko: число из ввода не дальше допуска от верного
function blizko(vvod, verno, dopusk) {
  var x = chisloIz(vvod);
  return !isNaN(x) && Math.abs(x - verno) <= dopusk;
}

// zapyataya: число с десятичной запятой
function zapyataya(x) {
  var s = String(M.okruglit(x)).replace('.', ',');
  return s;
}

// soobshchenie: строка консоли с оттенком ok | ploho | vnimanie
function soobshchenie(tekst, ottenok) {
  var d = sozdat('div', 'soobshchenie ' + (ottenok || ''), tekst);
  return d;
}

// ochistit: убрать содержимое блока по id и отдать блок
function ochistit(id) {
  var b = el(id);
  b.innerHTML = '';
  return b;
}

// sdvinut: список, сдвинутый по кругу на n (порядок вариантов не прыгает при перерисовке)
function sdvinut(spisok, n) {
  var a = spisok.slice(n).concat(spisok.slice(0, n));
  return a;
}

// SDVIG_POVTORA: сдвиг вариантов для каждого случая разминки — верный ответ на разных местах
var SDVIG_POVTORA = [1, 0, 2];

// klassTipa: класс CSS по типу отметки
function klassTipa(tip) {
  var k = T.tipy[tip] ? T.tipy[tip].klass : '';
  return k;
}

/* ===== Средний слой: экраны, шкала, поход к доске ===== */

// shkala: номера шагов смены в шапке
function shkala(id) {
  var d = ochistit('shkala'), nomer = Slova.idEkranov(T.ekrany).indexOf(id);
  T.ekrany.forEach(function (e, i) {
    var s = sozdat('span', i < nomer ? 'proshel' : (i === nomer ? 'tek' : ''), String(i + 1));
    s.title = e.nazvanie;
    d.appendChild(s);
  });
  return d;
}

// RISOVATI: чем рисовать каждый экран
var RISOVATI = {
  vhod: function () { narisovatVhod(); },
  brifing: function () { narisovatBrifing(); },
  regressiya: function () { narisovatRegressiyu(); },
  klassifikaciya: function () { narisovatKlassifikaciyu(); },
  klasterizaciya: function () { narisovatKlasterizaciyu(); },
  final: function () { narisovatFinal(); }
};

// pokazatEkran: открыть экран, перерисовать его, шкала и ассистент
function pokazatEkran(id) {
  S.ekran = id;
  Slova.pokazatOdin(Slova.idEkranov(T.ekrany), id);
  el('astra').hidden = id === 'vhod';
  el('stol').classList.toggle('bez-astry', id === 'vhod');
  el('post-shapka').textContent = S.post ? 'ПОСТ ' + S.post : '';
  shkala(id);
  RISOVATI[id]();
  sohranit();
  return id;
}

// knopkaDalshe: кнопка перехода на экран
function knopkaDalshe(tekst, mozhno, kuda) {
  var d = Slova.knopkaDalshe(tekst, mozhno, function () { pokazatEkran(kuda); });
  return d;
}

// kodVeren: введён код этого поста для похода nomer
function kodVeren(nomer, vvod) {
  var da = normalizovat(vvod) === normalizovat(T.kody[nomer][S.post - 1]);
  return da;
}

// blokPohoda: поход к доске: кто идёт, что нажать, ввод кода; код верен — открыть дальше
function blokPohoda(id, nomer, tekstDalshe, kuda) {
  var b = ochistit(id), p = T.pohody[nomer - 1];
  var d = sozdat('div', 'pohod');
  d.appendChild(sozdat('p', '', 'Поход к доске № ' + nomer + ' · идёт ' + p.kto + '. Выбери на доске пост ' + S.post + ', «' + p.ulika + '», и ' + p.chto + '.'));
  if (!S.kody[nomer]) { d.appendChild(vvodKoda(nomer, function () { RISOVATI[S.ekran](); })); }
  if (S.kody[nomer]) { d.appendChild(soobshchenie(nomer < 4 ? 'Код доски принят. Следующий поход — ' + T.pohody[nomer].kto + '.' : 'Код доски принят: кандидат отмечен.', 'ok')); }
  b.appendChild(d);
  if (S.kody[nomer] && kuda) { b.appendChild(knopkaDalshe(tekstDalshe, true, kuda)); }
  return b;
}

// vvodKoda: поле «код с доски» и кнопка проверки
function vvodKoda(nomer, posle) {
  var r = sozdat('div', 'ryad dalshe'), pole = sozdat('input', 'kod'), itog = sozdat('div', '');
  pole.placeholder = 'код с доски';
  r.appendChild(pole);
  r.appendChild(Slova.knopka('Открыть', function () {
    if (kodVeren(nomer, pole.value)) { S.kody[nomer] = true; sohranit(); posle(); }
    else { itog.innerHTML = ''; itog.appendChild(soobshchenie('Код не подходит. Проверь номер поста на доске и буквы.', 'ploho')); }
  }, 'vtor'));
  r.appendChild(itog);
  return r;
}

/* ===== Экран 1. Вход ===== */

// narisovatVhod: тексты, правила, кнопки постов
function narisovatVhod() {
  var V = T.vhod, posty = ochistit('vhod-posty');
  el('vhod-zagolovok').textContent = V.zagolovok;
  el('vhod-tekst').textContent = V.tekst;
  ochistit('vhod-pravila');
  V.pravila.forEach(function (p) { el('vhod-pravila').appendChild(sozdat('li', '', p)); });
  el('vhod-post-nadpis').textContent = V.post;
  [1, 2, 3, 4].forEach(function (n) {
    posty.appendChild(Slova.knopka('Пост ' + n, function () { S.post = n; sohranit(); narisovatVhod(); }, 'vtor' + (S.post === n ? ' vybran' : '')));
  });
  el('vhod-start').disabled = !S.post;
  return posty;
}

// novayaSmena: стереть прогресс на этом ноутбуке
function novayaSmena() {
  S = Slova.zanovo(T.klyuch, novoeSostoyanie);
  el('astra-lenta').innerHTML = '';
  privetAstry();
  pokazatEkran('vhod');
  return S;
}

/* ===== Экран 2. Брифинг ===== */

// narisovatBrifing: карта неба, разминка, три задачи
function narisovatBrifing() {
  var B = T.brifing;
  el('brifing-zagolovok').textContent = B.zagolovok;
  el('brifing-vvod').textContent = B.vvod;
  K.narisovatNebo(el('brifing-nebo'), T.noch, { podpisi: true });
  el('povtor-zagolovok').textContent = B.povtorZagolovok;
  narisovatPovtor();
  narisovatZadachiSmeny();
  return true;
}

// knopkaVida: кнопка «вид обучения» для случая i
function knopkaVida(i, v) {
  var b = Slova.knopka(v, function () { S.povtor[i] = v; proveritPovtor(); }, 'vtor' + (S.povtor[i] === v ? ' vybran' : ''));
  return b;
}

// sluchajPovtora: текст случая и три кнопки
function sluchajPovtora(p, i) {
  var b = sozdat('div', 'blok'), r = sozdat('div', 'ryad');
  b.appendChild(sozdat('p', '', p.tekst));
  sdvinut(T.brifing.vidy, SDVIG_POVTORA[i]).forEach(function (v) { r.appendChild(knopkaVida(i, v)); });
  b.appendChild(r);
  return b;
}

// narisovatPovtor: три случая — выбрать вид обучения
function narisovatPovtor() {
  var d = ochistit('povtor');
  T.brifing.povtor.forEach(function (p, i) { d.appendChild(sluchajPovtora(p, i)); });
  return d;
}

// proveritPovtor: все три выбора верны — открыть задачи
function proveritPovtor() {
  var vybrano = true;
  S.povtorOk = true;
  T.brifing.povtor.forEach(function (p, i) { vybrano = vybrano && !!S.povtor[i]; S.povtorOk = S.povtorOk && S.povtor[i] === p.otvet; });
  sohranit();
  narisovatPovtor();
  var itog = ochistit('povtor-itog');
  if (vybrano) { itog.appendChild(soobshchenie(S.povtorOk ? T.brifing.povtorVerno : T.brifing.povtorNeverno, S.povtorOk ? 'ok' : 'ploho')); }
  narisovatZadachiSmeny();
  return S.povtorOk;
}

// narisovatZadachiSmeny: карточки трёх задач и переход (после разминки)
function narisovatZadachiSmeny() {
  var d = ochistit('zadachi-smeny');
  if (S.povtorOk) {
    d.appendChild(sozdat('h3', '', 'Задачи смены'));
    T.brifing.zadachi.forEach(function (z) {
      var b = sozdat('div', 'blok');
      b.appendChild(sozdat('b', '', z.nazvanie));
      b.appendChild(sozdat('p', '', z.chto));
      b.appendChild(sozdat('p', 'tusk', z.vid));
      d.appendChild(b);
    });
    d.appendChild(knopkaDalshe(T.brifing.dalshe, true, 'regressiya'));
  }
  return d;
}

/* ===== Экран 3. Регрессия ===== */

// GRAF: размеры графика пролётов
var GRAF = { x0: 46, y0: 230, shirina: 350, vysota: 210, maxT: 360, nomera: 4 };

// tochkaGrafika: номер пролёта и минута → координаты на графике
function tochkaGrafika(n, t) {
  var p = { x: GRAF.x0 + (n - 0.5) * GRAF.shirina / GRAF.nomera, y: GRAF.y0 - t * GRAF.vysota / GRAF.maxT };
  return p;
}

// osiProletov: оси графика пролётов с подписями
function osiProletov(svg) {
  svg.appendChild(K.svgEl('line', { x1: GRAF.x0, y1: GRAF.y0, x2: GRAF.x0 + GRAF.shirina, y2: GRAF.y0, 'class': 'os' }));
  svg.appendChild(K.svgEl('line', { x1: GRAF.x0, y1: GRAF.y0, x2: GRAF.x0, y2: GRAF.y0 - GRAF.vysota, 'class': 'os' }));
  [0, 120, 240, 360].forEach(function (t) { svg.appendChild(K.tekstSvg(6, tochkaGrafika(1, t).y + 4, t + ' мин', 'os-tekst')); });
  [1, 2, 3, 4].forEach(function (n) { svg.appendChild(K.tekstSvg(tochkaGrafika(n, 0).x - 22, GRAF.y0 + 18, n + '-й пролёт', 'os-tekst')); });
  return svg;
}

// liniyaPrognoza: прямая модели от 1-го до 4-го пролёта
function liniyaPrognoza(svg, prolet, k) {
  var p = M.prognoz(prolet).pryamaya, a = tochkaGrafika(1, p.sdvig + p.naklon), b = tochkaGrafika(4, p.sdvig + p.naklon * 4);
  svg.appendChild(K.svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'class': 'liniya-prognoza gr' + k }));
  return svg;
}

// tochkiProleta: точки пролётов отметки (контрольный — когда пришёл)
function tochkiProleta(svg, prolet, k) {
  var skolko = S.reg.kontrol ? prolet.t.length : prolet.t.length - 1;
  prolet.t.slice(0, skolko).forEach(function (t, i) {
    var p = tochkaGrafika(i + 1, t);
    svg.appendChild(K.svgEl('circle', { cx: p.x + (k - 1.5) * 6, cy: p.y, r: 4, 'class': 'tochka gr' + k }));
  });
  return svg;
}

// legendaProletov: цвет и номер каждой отметки над графиком
function legendaProletov(svg) {
  T.prolety.forEach(function (p, k) {
    svg.appendChild(K.svgEl('circle', { cx: 70 + k * 88, cy: 10, r: 5, 'class': 'tochka gr' + k }));
    svg.appendChild(K.tekstSvg(79 + k * 88, 14, p.id, 'os-tekst'));
  });
  return svg;
}

// narisovatGrafikProletov: оси, легенда, точки, прямые
function narisovatGrafikProletov() {
  var svg = K.ochistit(el('reg-grafik'));
  osiProletov(svg);
  legendaProletov(svg);
  T.prolety.forEach(function (p, k) {
    if (S.reg.obuchena) { liniyaPrognoza(svg, p, k); }
    tochkiProleta(svg, p, k);
  });
  return svg;
}

// strokaProleta: строка таблицы: пролёты, прогноз, факт, ошибка
function strokaProleta(p) {
  var tr = sozdat('tr', ''), progn = M.prognoz(p).prognoz, osh = M.oshibkaPrognoza(p);
  var yachejki = [p.id, p.t[0], p.t[1], p.t[2], S.reg.obuchena ? progn : '—', S.reg.kontrol ? p.t[3] : '—', S.reg.kontrol ? osh : '—'];
  yachejki.forEach(function (y, i) {
    var td = sozdat('td', i === 6 && S.reg.kontrol ? (osh > T.porogOshibki ? 'trevoga' : 'ok') : '', String(y));
    tr.appendChild(td);
  });
  return tr;
}

// narisovatTablicuProletov: шапка и строки четырёх отметок
function narisovatTablicuProletov() {
  var t = ochistit('reg-tablica'), sh = sozdat('tr', '');
  ['отметка', '1-й', '2-й', '3-й', 'прогноз 4-го', 'факт 4-го', 'ошибка'].forEach(function (z) { sh.appendChild(sozdat('th', '', z)); });
  t.appendChild(sh);
  T.prolety.forEach(function (p) { t.appendChild(strokaProleta(p)); });
  return t;
}

// knopkiRegressii: «обучить», потом «пришёл 4-й пролёт»
function knopkiRegressii() {
  var d = ochistit('reg-knopki'), R = T.regressiya;
  var b1 = Slova.knopka(R.knopkaObuchit, function () { S.reg.obuchena = true; sohranit(); narisovatRegressiyu(); }, 'glav');
  var b2 = Slova.knopka(R.knopkaKontrol, function () { S.reg.kontrol = true; sohranit(); narisovatRegressiyu(); }, 'glav');
  b1.disabled = S.reg.obuchena;
  b2.disabled = !S.reg.obuchena || S.reg.kontrol;
  d.appendChild(b1);
  d.appendChild(b2);
  return d;
}

// knopkaOtmetkiReg: кнопка-ответ «эта отметка не по расписанию»
function knopkaOtmetkiReg(id, verno) {
  var b = Slova.knopka(id, function () { S.reg.vybor = id; S.reg.ok = id === verno; sohranit(); narisovatRegressiyu(); }, 'vtor' + (S.reg.vybor === id ? ' vybran' : ''));
  return b;
}

// voprosRegressii: какая отметка не по расписанию
function voprosRegressii() {
  var d = ochistit('reg-vopros'), R = T.regressiya, verno = M.nePoRaspisaniyu(T.prolety, T.porogOshibki)[0], r = sozdat('div', 'ryad');
  if (S.reg.kontrol) {
    d.appendChild(sozdat('h3', '', R.vopros));
    T.prolety.forEach(function (p) { r.appendChild(knopkaOtmetkiReg(p.id, verno)); });
    d.appendChild(r);
    if (S.reg.vybor) { d.appendChild(soobshchenie(S.reg.ok ? R.verno : R.neverno, S.reg.ok ? 'ok' : 'ploho')); }
  }
  return d;
}

// ruchnayaRegressii: шаг, прогноз, ошибка руками для найденной отметки
function ruchnayaRegressii() {
  var d = ochistit('reg-ruchnaya'), R = T.regressiya, V = T.ruchnaya.regressiya;
  if (S.reg.ok) {
    d.appendChild(sozdat('h3', '', R.ruchnayaZagolovok + ': ' + T.podozrevaemyj));
    d.appendChild(sozdat('p', '', R.ruchnaya));
    d.appendChild(poliaChisel(R.polya, S.reg.ruchnaya, function () {
      S.reg.ruchnayaOk = blizko(S.reg.ruchnaya[0], V.shag, 0.5) && blizko(S.reg.ruchnaya[1], V.prognoz, 0.5) && blizko(S.reg.ruchnaya[2], V.oshibka, 0.5);
      sohranit();
      narisovatRegressiyu();
    }));
    if (S.reg.ruchnaya[0] !== '') { d.appendChild(soobshchenie(S.reg.ruchnayaOk ? R.ruchnayaVerno : R.ruchnayaNeverno, S.reg.ruchnayaOk ? 'ok' : 'ploho')); }
  }
  return d;
}

// poliaChisel: ряд числовых полей и кнопка «Сверить»
function poliaChisel(nadpisi, znacheniya, sverit) {
  var r = sozdat('div', 'ryad'), polya = [];
  nadpisi.forEach(function (n, i) {
    var l = sozdat('label', 'pole', n), p = sozdat('input', 'chislo');
    p.value = znacheniya[i];
    p.inputMode = 'decimal';
    l.appendChild(p);
    r.appendChild(l);
    polya.push(p);
  });
  r.appendChild(Slova.knopka('Сверить', function () { polya.forEach(function (p, i) { znacheniya[i] = p.value; }); sverit(); }, 'vtor'));
  return r;
}

// narisovatRegressiyu: весь экран задачи 1
function narisovatRegressiyu() {
  var R = T.regressiya;
  el('reg-zagolovok').textContent = R.zagolovok;
  el('reg-vvod').textContent = R.vvod;
  narisovatGrafikProletov();
  narisovatTablicuProletov();
  knopkiRegressii();
  voprosRegressii();
  ruchnayaRegressii();
  ochistit('reg-pohod');
  if (S.reg.ruchnayaOk) { blokPohoda('reg-pohod', 1, 'К задаче 2', 'klassifikaciya'); }
  return true;
}

/* ===== Экран 4. Классификация ===== */

// strokaTablicy: строка из ячеек; первая — с классом
function strokaTablicy(yachejki, klass0) {
  var tr = sozdat('tr', '');
  yachejki.forEach(function (y, i) { tr.appendChild(sozdat(i === 0 ? 'th' : 'td', i === 0 ? klass0 || '' : '', String(y))); });
  return tr;
}

// tablicaPrimerov: 12 примеров с ответами
function tablicaPrimerov() {
  var t = ochistit('kl-primery');
  t.appendChild(strokaTablicy(['пример', 'v, °/с', 'вспышки', 'видна, с', 'тип']));
  T.primery.forEach(function (p) { t.appendChild(strokaTablicy([p.id, zapyataya(p.v), p.f, zapyataya(p.d), p.tip])); });
  return t;
}

// diapazon: «от – до» признака
function diapazon(para) {
  var s = zapyataya(para[0]) + ' – ' + zapyataya(para[1]);
  return s;
}

// tablicaModeli: выученные диапазоны (после обучения)
function tablicaModeli() {
  var d = ochistit('kl-model');
  if (!S.kl.obuchena) { d.appendChild(sozdat('p', 'tusk', 'Модель ещё не обучена.')); }
  if (S.kl.obuchena) {
    var t = sozdat('table', 'tel');
    d.appendChild(sozdat('p', 'tusk', T.klassifikaciya.modelZagolovok));
    t.appendChild(strokaTablicy(['тип', 'v, °/с', 'вспышки', 'видна, с']));
    T.poryadokTipov.forEach(function (tip) { t.appendChild(strokaTablicy([tip, diapazon(D[tip].v), diapazon(D[tip].f), diapazon(D[tip].d)])); });
    d.appendChild(t);
    d.appendChild(sozdat('p', 'tusk', T.klassifikaciya.pravilo));
  }
  return d;
}

// knopkiKlassifikacii: «обучить», потом «разобрать ночь»
function knopkiKlassifikacii() {
  var d = ochistit('kl-knopki'), Kl = T.klassifikaciya;
  var b1 = Slova.knopka(Kl.knopkaObuchit, function () { S.kl.obuchena = true; sohranit(); narisovatKlassifikaciyu(); }, 'glav');
  var b2 = Slova.knopka(Kl.knopkaRazobrat, function () { S.kl.razobrana = true; sohranit(); narisovatKlassifikaciyu(); }, 'glav');
  b1.disabled = S.kl.obuchena;
  b2.disabled = !S.kl.obuchena || S.kl.razobrana;
  d.appendChild(b1);
  d.appendChild(b2);
  return d;
}

// otvetModeli: тип от модели «самый похожий пример»
function otvetModeli(o) {
  var tip = M.klassificirovat(o, T.primery, T.porogPohozhesti);
  return tip;
}

// vernayaOtmetka: что должен поставить оператор: 'v' — модель права, 'o' — ошиблась
function vernayaOtmetka(o) {
  var z = M.otvetVeren(o, otvetModeli(o), D) ? 'v' : 'o';
  return z;
}

// vernyeOtmetki: верные отметки оператора для всех 32 строк
function vernyeOtmetki() {
  var r = {};
  T.noch.forEach(function (o) { r[o.id] = vernayaOtmetka(o); });
  return r;
}

// SLED_OTMETKA: «?» → «✓» → «✗» → «?»
var SLED_OTMETKA = { '': 'v', v: 'o', o: '' };

// knopkaProverki: кнопка строки, листает отметку оператора
function knopkaProverki(o) {
  var Kl = T.klassifikaciya, z = S.kl.ruchnaya[o.id] || '';
  var nadpis = z === 'v' ? Kl.verno : (z === 'o' ? Kl.oshibka : Kl.neProvereno);
  var b = Slova.knopka(nadpis, function () { S.kl.ruchnaya[o.id] = SLED_OTMETKA[z]; proveritOtmetki(); }, 'vtor otm-' + (z || 'net'));
  return b;
}

// strokaNochi: отметка, признаки, похожий пример, ответ модели, проверка
function strokaNochi(o) {
  var p = M.pohozhijPrimer(o, T.primery), tip = otvetModeli(o), td = sozdat('td', '');
  var tr = strokaTablicy([o.id, zapyataya(o.v), o.f, zapyataya(o.d), p.primer.id, zapyataya(p.rasst), T.tipy[tip].znak + ' ' + tip]);
  tr.lastChild.className = 'tip-' + klassTipa(tip);
  td.appendChild(knopkaProverki(o));
  tr.appendChild(td);
  return tr;
}

// tablicaNochi: 32 строки для проверки оператором
function tablicaNochi() {
  var d = ochistit('kl-noch');
  if (S.kl.razobrana) {
    var t = sozdat('table', 'tel proverka');
    t.appendChild(strokaTablicy(['отметка', 'v, °/с', 'вспышки', 'видна, с', 'похожий пример', 'клеток', 'модель', 'проверка']));
    T.noch.forEach(function (o) { t.appendChild(strokaNochi(o)); });
    d.appendChild(t);
  }
  return d;
}

// ocenkaStroki: строка не проверена (ne) или отмечена неверно (neverno)
function ocenkaStroki(o, x, V) {
  if (!S.kl.ruchnaya[x.id]) { o.ne++; }
  if (S.kl.ruchnaya[x.id] && S.kl.ruchnaya[x.id] !== V[x.id]) { o.neverno++; }
  return o;
}

// ocenkaProverki: сколько строк не проверено и сколько отмечено неверно
function ocenkaProverki() {
  var V = vernyeOtmetki(), o = { ne: 0, neverno: 0 };
  T.noch.forEach(function (x) { ocenkaStroki(o, x, V); });
  return o;
}

// proveritOtmetki: все 32 строки отмечены верно — улика 2
function proveritOtmetki() {
  var o = ocenkaProverki();
  S.kl.ruchnayaOk = o.ne === 0 && o.neverno === 0;
  sohranit();
  narisovatKlassifikaciyu();
  return S.kl.ruchnayaOk;
}

// ruchnayaKlassifikacii: что сделать и итог проверки 32 строк
function ruchnayaKlassifikacii() {
  var d = ochistit('kl-ruchnaya'), Kl = T.klassifikaciya, o = ocenkaProverki();
  if (S.kl.razobrana) {
    d.appendChild(sozdat('h3', '', Kl.ruchnayaZagolovok));
    d.appendChild(sozdat('p', '', Kl.ruchnaya));
    if (o.ne) { d.appendChild(soobshchenie(Kl.ostalos + o.ne, 'vnimanie')); }
    if (!o.ne && o.neverno) { d.appendChild(soobshchenie(Kl.neSoshlos.replace('N', o.neverno), 'ploho')); }
    if (S.kl.ruchnayaOk) { d.appendChild(soobshchenie(Kl.ruchnayaVerno, 'ok')); }
  }
  return d;
}

// narisovatKlassifikaciyu: весь экран задачи 2
function narisovatKlassifikaciyu() {
  var Kl = T.klassifikaciya;
  el('kl-zagolovok').textContent = Kl.zagolovok;
  el('kl-vvod').textContent = Kl.vvod;
  tablicaPrimerov();
  tablicaModeli();
  knopkiKlassifikacii();
  ruchnayaKlassifikacii();
  tablicaNochi();
  ochistit('kl-pohod');
  if (S.kl.ruchnayaOk) { blokPohoda('kl-pohod', 2, 'К задаче 3', 'klasterizaciya'); }
  return true;
}

/* ===== Экран 5. Кластеризация ===== */

// KARTA: размеры карты признаков; скорость — растянутая (логарифмическая) шкала от minV до maxV
var KARTA = { x0: 44, y0: 262, shirina: 360, vysota: 240, minV: 0.3, maxV: 30, maxF: 21 };

// tochkaKarty: [v, f] → координаты на карте признаков
function tochkaKarty(t) {
  var dolya = (Math.log(t[0]) - Math.log(KARTA.minV)) / (Math.log(KARTA.maxV) - Math.log(KARTA.minV));
  var p = { x: KARTA.x0 + dolya * KARTA.shirina, y: KARTA.y0 - t[1] * KARTA.vysota / KARTA.maxF };
  return p;
}

// setkaKarty: линии сетки по делениям обеих осей
function setkaKarty(svg) {
  [0.5, 1, 2, 5, 10, 20].forEach(function (v) { var x = tochkaKarty([v, 0]).x; svg.appendChild(K.svgEl('line', { x1: x, y1: KARTA.y0, x2: x, y2: KARTA.y0 - KARTA.vysota, 'class': 'setka' })); });
  [5, 10, 15, 20].forEach(function (f) { var y = tochkaKarty([1, f]).y; svg.appendChild(K.svgEl('line', { x1: KARTA.x0, y1: y, x2: KARTA.x0 + KARTA.shirina, y2: y, 'class': 'setka' })); });
  return svg;
}

// osiKarty: сетка и оси «скорость × вспышки»
function osiKarty(svg) {
  setkaKarty(svg);
  svg.appendChild(K.svgEl('line', { x1: KARTA.x0, y1: KARTA.y0, x2: KARTA.x0 + KARTA.shirina, y2: KARTA.y0, 'class': 'os' }));
  svg.appendChild(K.svgEl('line', { x1: KARTA.x0, y1: KARTA.y0, x2: KARTA.x0, y2: KARTA.y0 - KARTA.vysota, 'class': 'os' }));
  [0.5, 1, 2, 5, 10, 20].forEach(function (v) { svg.appendChild(K.tekstSvg(tochkaKarty([v, 0]).x - 6, KARTA.y0 + 15, zapyataya(v), 'os-tekst')); });
  [0, 5, 10, 15, 20].forEach(function (f) { svg.appendChild(K.tekstSvg(KARTA.x0 - 22, tochkaKarty([1, f]).y + 4, String(f), 'os-tekst')); });
  svg.appendChild(K.tekstSvg(KARTA.x0 + KARTA.shirina - 120, KARTA.y0 + 32, 'скорость, °/с →', 'os-tekst'));
  svg.appendChild(K.tekstSvg(2, KARTA.y0 - KARTA.vysota - 8, '↑ вспышек в минуту', 'os-tekst'));
  return svg;
}

// tekushchayaGruppirovka: показанный шаг группировки или null
function tekushchayaGruppirovka() {
  var g = S.kn.shag > 0 ? SHAGI[S.kn.shag - 1] : null;
  return g;
}

// gotovaGruppirovka: все шаги показаны
function gotovaGruppirovka() {
  var da = S.kn.shag >= SHAGI.length;
  return da;
}

// oblakaKarty: облако группы — полупрозрачные круги вокруг её точек
function oblakaKarty(svg, g) {
  TOCHKI.forEach(function (t, i) { var p = tochkaKarty(t); svg.appendChild(K.svgEl('circle', { cx: p.x, cy: p.y, r: 17, 'class': 'oblako gr' + g.gruppa[i] })); });
  return svg;
}

// tochkiKarty: 32 точки — серые или цветом группы
function tochkiKarty(svg, g) {
  if (g) { oblakaKarty(svg, g); }
  TOCHKI.forEach(function (t, i) {
    var p = tochkaKarty(t), c = K.svgEl('circle', { cx: p.x, cy: p.y, r: 4.5, 'class': 'tochka ' + (g ? 'gr' + g.gruppa[i] : 'ser') });
    c.appendChild(K.svgEl('title', {})).textContent = T.noch[i].id;
    svg.appendChild(c);
  });
  return svg;
}

// centryKarty: кресты центров А, Б, В
function centryKarty(svg, g) {
  g.centry.forEach(function (c, k) {
    var p = tochkaKarty(c);
    svg.appendChild(K.svgEl('path', { d: 'M' + (p.x - 8) + ' ' + p.y + 'h16M' + p.x + ' ' + (p.y - 8) + 'v16', 'class': 'centr gr' + k }));
    svg.appendChild(K.tekstSvg(p.x + 8, p.y - 8, T.imenaGrupp[k], 'centr-tekst gr' + k));
  });
  return svg;
}

// krugOdinochki: пунктирный круг вокруг одиночки (когда группировка закончена)
function krugOdinochki(svg, g) {
  M.odinochki(TOCHKI, g).forEach(function (i) {
    var p = tochkaKarty(TOCHKI[i]);
    svg.appendChild(K.svgEl('circle', { cx: p.x, cy: p.y, r: 11, 'class': 'odinochka-krug' }));
    svg.appendChild(K.tekstSvg(p.x + 13, p.y + 4, '? ' + T.noch[i].id, 'centr-tekst'));
  });
  return svg;
}

// narisovatKartuPriznakov: оси, точки, центры, одиночка
function narisovatKartuPriznakov() {
  var svg = K.ochistit(el('kn-grafik')), g = tekushchayaGruppirovka();
  osiKarty(svg);
  tochkiKarty(svg, g);
  if (g) { centryKarty(svg, g); }
  if (g && gotovaGruppirovka()) { krugOdinochki(svg, g); }
  return svg;
}

// knopkiKlasterizacii: «шаг» и «до конца»
function knopkiKlasterizacii() {
  var d = ochistit('kn-knopki'), Kn = T.klasterizaciya;
  var b1 = Slova.knopka(Kn.knopkaShag, function () { S.kn.shag++; sohranit(); narisovatKlasterizaciyu(); }, 'glav');
  var b2 = Slova.knopka(Kn.knopkaVse, function () { S.kn.shag = SHAGI.length; sohranit(); narisovatKlasterizaciyu(); }, 'vtor');
  b1.disabled = gotovaGruppirovka();
  b2.disabled = gotovaGruppirovka();
  d.appendChild(b1);
  d.appendChild(b2);
  d.appendChild(sozdat('span', 'mono tusk', 'шаг ' + S.kn.shag + ' из ' + SHAGI.length));
  return d;
}

// skolkoVGruppe: сколько точек в группе k
function skolkoVGruppe(g, k) {
  var n = 0;
  g.gruppa.forEach(function (x) { if (x === k) { n++; } });
  return n;
}

// strokaCentra: строка таблицы центров
function strokaCentra(g, c, k) {
  var podozr = T.noch.indexOf(PODOZR);
  var tr = strokaTablicy([T.imenaGrupp[k], zapyataya(c[0]), zapyataya(c[1]), skolkoVGruppe(g, k), zapyataya(M.dalnyayaTochka(TOCHKI, g.gruppa, c, k, podozr))], 'gr' + k);
  return tr;
}

// tablicaCentrov: центры групп и самая дальняя другая точка; когда готово — итог
function tablicaCentrov() {
  var d = ochistit('kn-centry'), itog = ochistit('kn-itog'), g = tekushchayaGruppirovka(), Kn = T.klasterizaciya, t = sozdat('table', 'tel');
  if (g) { t.appendChild(strokaTablicy(['группа', 'центр v', 'центр f', 'точек', 'дальняя другая'])); }
  if (g) { g.centry.forEach(function (c, k) { t.appendChild(strokaCentra(g, c, k)); }); d.appendChild(t); }
  if (g && gotovaGruppirovka()) { itog.appendChild(soobshchenie(Kn.gotovo, 'ok')); itog.appendChild(soobshchenie(Kn.odinochka, 'vnimanie')); }
  return d;
}

// nadpisiCentrov: «до центра А», «до центра Б», …
function nadpisiCentrov() {
  var n = [];
  T.imenaGrupp.forEach(function (imya) { n.push('до центра ' + imya); });
  return n;
}

// proveritChislaKn: три расстояния ученика совпали с моделью (допуск — десятая)
function proveritChislaKn() {
  var V = T.ruchnaya.klasterizaciya;
  S.kn.chislaOk = true;
  V.rasst.forEach(function (r, k) { S.kn.chislaOk = S.kn.chislaOk && blizko(S.kn.ruchnaya[k], r, V.dopusk); });
  sohranit();
  narisovatKlasterizaciyu();
  return S.kn.chislaOk;
}

// ruchnayaKlasterizacii: расстояния до трёх центров и вывод «одиночка»
function ruchnayaKlasterizacii() {
  var d = ochistit('kn-ruchnaya'), Kn = T.klasterizaciya;
  if (gotovaGruppirovka()) {
    d.appendChild(sozdat('h3', '', Kn.ruchnayaZagolovok + ': ' + PODOZR.id + ' (v = ' + zapyataya(PODOZR.v) + ', f = ' + PODOZR.f + ')'));
    d.appendChild(sozdat('p', '', Kn.ruchnaya));
    d.appendChild(poliaChisel(nadpisiCentrov(), S.kn.ruchnaya, proveritChislaKn));
    if (S.kn.ruchnaya[0] !== '' && !S.kn.chislaOk) { d.appendChild(soobshchenie(Kn.ruchnayaChisla, 'ploho')); }
    if (S.kn.chislaOk) { d.appendChild(voprosOdinochki()); }
  }
  return d;
}

// voprosOdinochki: одиночка или член группы
function voprosOdinochki() {
  var b = sozdat('div', 'blok'), Kn = T.klasterizaciya;
  b.appendChild(sozdat('p', '', Kn.vopros));
  var r = sozdat('div', 'ryad');
  Kn.varianty.forEach(function (v, i) {
    r.appendChild(Slova.knopka(v, function () { S.kn.vybor = v; S.kn.ruchnayaOk = i === 0; sohranit(); narisovatKlasterizaciyu(); }, 'vtor' + (S.kn.vybor === v ? ' vybran' : '')));
  });
  b.appendChild(r);
  if (S.kn.vybor) { b.appendChild(soobshchenie(S.kn.ruchnayaOk ? Kn.ruchnayaVerno : Kn.ruchnayaNeverno, S.kn.ruchnayaOk ? 'ok' : 'ploho')); }
  return b;
}

// narisovatKlasterizaciyu: весь экран задачи 3
function narisovatKlasterizaciyu() {
  var Kn = T.klasterizaciya;
  el('kn-zagolovok').textContent = Kn.zagolovok;
  el('kn-vvod').textContent = Kn.vvod;
  el('kn-shkala').textContent = Kn.shkala;
  narisovatKartuPriznakov();
  knopkiKlasterizacii();
  tablicaCentrov();
  ruchnayaKlasterizacii();
  ochistit('kn-pohod');
  if (S.kn.ruchnayaOk) { blokPohoda('kn-pohod', 3, 'К донесению', 'final'); }
  return true;
}

/* ===== Экран 6. Донесение и открытый финал ===== */

// spisokUlik: три улики от трёх задач
function spisokUlik() {
  var d = ochistit('final-uliki'), u = T.ruchnaya;
  d.appendChild(sozdat('p', '', T.final.uliki));
  var t = sozdat('table', 'tel');
  t.appendChild(strokaTablicy(['регрессия', 'ошибка прогноза ' + u.regressiya.oshibka + ' мин (порог ' + T.porogOshibki + ')']));
  t.appendChild(strokaTablicy(['классификация', 'самый похожий пример дальше ' + T.porogPohozhesti + ' клеток → «неизвестно», проверка по диапазонам подтвердила']));
  t.appendChild(strokaTablicy(['кластеризация', 'до центра Б ' + zapyataya(u.klasterizaciya.rasst[1]) + ' — больше чем вдвое и дальше, чем дальняя другая точка (' + zapyataya(u.klasterizaciya.dalnyaya) + ')']));
  d.appendChild(t);
  return d;
}

// koncovka: тон дежурного по скрытому счётчику точности запросов
function koncovka() {
  var k = T.final.koncovki, srednyaya = S.zaprosy ? S.tochnost / S.zaprosy : 0, tekst = k.tumanno;
  if (S.zaprosy && srednyaya >= 2.2) { tekst = k.tochno; }
  if (S.zaprosy && srednyaya >= 1.2 && srednyaya < 2.2) { tekst = k.sredne; }
  if (S.grubost) { tekst = tekst + ' ' + k.grubo; }
  return tekst;
}

// teloFinala: статус, открытый финал, LGM-1, тетрадь, ★
function teloFinala() {
  var d = ochistit('final-telo'), F = T.final;
  if (S.kody[4]) {
    d.appendChild(soobshchenie(T.podozrevaemyj + ' · ' + F.status, 'vnimanie'));
    d.appendChild(sozdat('p', '', F.otkrytyj));
    d.appendChild(sozdat('p', 'blok', koncovka()));
    d.appendChild(sozdat('h3', '', F.lgmZagolovok));
    d.appendChild(sozdat('p', '', F.lgm));
    tetradIZvezda(d);
  }
  return d;
}

// tetradIZvezda: три строки в тетрадь и ★ для быстрых
function tetradIZvezda(d) {
  var F = T.final, ul = sozdat('ul', '');
  d.appendChild(sozdat('h3', '', F.tetradZagolovok));
  F.tetrad.forEach(function (s) { ul.appendChild(sozdat('li', '', s)); });
  d.appendChild(ul);
  d.appendChild(sozdat('h3', '', F.zvezdaZagolovok));
  d.appendChild(sozdat('p', '', F.zvezda));
  return d;
}

// narisovatFinal: весь экран донесения
function narisovatFinal() {
  el('final-zagolovok').textContent = T.final.zagolovok;
  spisokUlik();
  blokPohoda('final-pohod', 4, '', null);
  teloFinala();
  return true;
}

/* ===== Ассистент смены: тренажёр промтов ===== */

// malenkie: строка строчными, Ё как Е
function malenkie(tekst) {
  var s = String(tekst || '').toLowerCase().replace(/ё/g, 'е');
  return s;
}

// estSlovo: в запросе есть одно из слов
function estSlovo(zapros, slova) {
  var da = false;
  slova.forEach(function (s) { da = da || zapros.indexOf(malenkie(s)) >= 0; });
  return da;
}

// zadachaZaprosa: какая задача названа в запросе ('' — никакая)
function zadachaZaprosa(zapros) {
  var Z = T.assistent.zadachi, najdena = '';
  Object.keys(Z).forEach(function (k) { if (!najdena && estSlovo(zapros, Z[k].slova)) { najdena = k; } });
  return najdena;
}

// razborZaprosa: объект, задача, число — что есть в запросе
function razborZaprosa(zapros) {
  var obj = /(^|[^а-я])(от|п)-?\d{1,2}/;
  var bezObjekta = zapros.replace(new RegExp(obj.source, 'g'), '');
  var r = { objekt: obj.test(zapros) || zapros.indexOf('отметк') >= 0, zadacha: zadachaZaprosa(zapros), chislo: /\d/.test(bezObjekta) };
  return r;
}

// tochnostZaprosa: 0–3 — сколько частей хорошего запроса есть
function tochnostZaprosa(r) {
  var n = (r.objekt ? 1 : 0) + (r.zadacha ? 1 : 0) + (r.chislo ? 1 : 0);
  return n;
}

// chegoNeHvataet: список недостающих частей запроса
function chegoNeHvataet(r) {
  var N = T.assistent.nehvatka, spisok = [];
  if (!r.objekt) { spisok.push(N.objekt); }
  if (!r.zadacha) { spisok.push(N.zadacha); }
  if (!r.chislo) { spisok.push(N.chislo); }
  return spisok.join('; ') + '.';
}

// otvetPoZadache: ответ на рабочий запрос по его точности
function otvetPoZadache(r, n) {
  var A = T.assistent, Z = r.zadacha ? A.zadachi[r.zadacha] : null, otvet = A.rasplyvchato + chegoNeHvataet(r);
  if (Z && n >= 2) { otvet = A.tochnyj + Z.shag + (n === 3 ? ' ' + Z.spravka : '') + ' ' + A.sverka; }
  if (Z && n < 2) { otvet = A.rasplyvchato + chegoNeHvataet(r) + ' Пока могу сказать только: ' + Z.spravka.replace('Справка: ', ''); }
  return otvet;
}

// pashalka: ответ на шутливый запрос или ''
function pashalka(zapros) {
  var otvet = '';
  T.assistent.pashalki.forEach(function (p) { if (!otvet && estSlovo(zapros, p.slova)) { otvet = p.otvet; } });
  return otvet;
}

// estKoren: в запросе есть слово, начинающееся с одного из корней
function estKoren(zapros, korni) {
  var da = false;
  korni.forEach(function (k) { da = da || new RegExp('(^|[^а-яё])' + malenkie(k)).test(zapros); });
  return da;
}

// otvetNaGrubost: обида и предупреждение; второй раз — запись в журнал смены
function otvetNaGrubost() {
  var G = T.assistent.grubo;
  S.grubost = (S.grubost || 0) + 1;
  return G[Math.min(S.grubost, G.length) - 1];
}

// najtiOpredelenie: первое определение, чьё слово есть в запросе, или ''
function najtiOpredelenie(z) {
  var otvet = '';
  T.assistent.opredeleniya.forEach(function (o) { if (!otvet && estSlovo(z, o.slova)) { otvet = o.otvet; } });
  return otvet;
}

// opredelenie: ответ на «что такое …» или ''
function opredelenie(z) {
  var otvet = estSlovo(z, T.assistent.voprosOpredeleniya) ? najtiOpredelenie(z) : '';
  return otvet;
}

// chistoeVyrazhenie: запрос без слов «посчитай», пробелов и знаков вопроса; знаки — как у калькулятора
function chistoeVyrazhenie(z) {
  var s = z;
  T.assistent.kalkulyator.slova.forEach(function (w) { s = s.split(w).join(''); });
  s = s.replace(/[\s=?]/g, '').replace(/,/g, '.').replace(/[−–—]/g, '-').replace(/[×xх*]/g, '*').replace(/[:÷]/g, '/');
  return s;
}

// razobratVyrazhenie: «a знак b» (можно в |…|) → {a, znak, b, modul}; больше одного действия → {mnogo}
function razobratVyrazhenie(z) {
  var s = chistoeVyrazhenie(z), modul = /^\|.*\|$/.test(s), r = null;
  if (modul) { s = s.slice(1, -1); }
  var m = /^(-?\d+(?:\.\d+)?)([-+*\/])(-?\d+(?:\.\d+)?)$/.exec(s);
  if (m) { r = { a: Number(m[1]), znak: m[2], b: Number(m[3]), modul: modul }; }
  if (!m && /^-?\d+(\.\d+)?([-+*\/]-?\d+(\.\d+)?){2,}$/.test(s)) { r = { mnogo: true }; }
  return r;
}

// DEJSTVIYA: что делает каждый знак
var DEJSTVIYA = {
  '+': function (a, b) { return a + b; }, '-': function (a, b) { return a - b; },
  '*': function (a, b) { return a * b; }, '/': function (a, b) { return a / b; }
};

// poschitat: одно действие калькулятора — ответ ассистента
function poschitat(v) {
  var Kal = T.assistent.kalkulyator, otvet = Kal.mnogo;
  if (!v.mnogo && v.znak === '/' && v.b === 0) { otvet = Kal.nol; }
  if (!v.mnogo && !(v.znak === '/' && v.b === 0)) {
    var x = DEJSTVIYA[v.znak](v.a, v.b), z = v.znak === '*' ? '×' : (v.znak === '/' ? ':' : v.znak);
    if (v.modul) { x = Math.abs(x); }
    otvet = Kal.otvet + (v.modul ? '|' : '') + zapyataya(v.a) + ' ' + z + ' ' + zapyataya(v.b) + (v.modul ? '|' : '') + ' = ' + String(Math.round(x * 100) / 100).replace('.', ',');
  }
  return otvet;
}

// otvetAstry: ответ ассистента; рабочий запрос — в скрытый счётчик точности
function otvetAstry(vopros) {
  var A = T.assistent, z = malenkie(vopros), v = razobratVyrazhenie(z), otvet = '';
  if (estKoren(z, A.grubye)) { otvet = otvetNaGrubost(); }
  if (!otvet && v) { otvet = poschitat(v); }
  if (!otvet) { otvet = opredelenie(z) || pashalka(z); }
  if (!otvet && z.indexOf('что мне сейчас делать') >= 0) { otvet = A.chtoDelat[S.ekran] || A.privet; }
  if (!otvet && estSlovo(z, A.otkazSlova)) { otvet = A.otkaz; }
  if (!otvet) { otvet = rabochijOtvet(z); }
  return otvet;
}

// rabochijOtvet: ответ на рабочий запрос и запись в скрытый счётчик точности
function rabochijOtvet(z) {
  var r = razborZaprosa(z), n = tochnostZaprosa(r), otvet = otvetPoZadache(r, n);
  S.zaprosy++;
  S.tochnost += n;
  return otvet;
}

// dobavitVLentu: реплика в ленту ассистента
function dobavitVLentu(klass, tekst) {
  var l = el('astra-lenta');
  l.appendChild(sozdat('div', klass, tekst));
  l.scrollTop = l.scrollHeight;
  return l;
}

// sprositAstru: вопрос → ответ, запись в историю
function sprositAstru(vopros) {
  var v = String(vopros || '').trim();
  if (v) {
    var otvet = otvetAstry(v);
    S.astra.push({ vopros: v, otvet: otvet });
    dobavitVLentu('vopros', v);
    dobavitVLentu('otvet', otvet);
    sohranit();
  }
  return v;
}

// privetAstry: приветствие, готовые запросы, история
function privetAstry() {
  var A = T.assistent, g = ochistit('astra-gotovye');
  el('astra-imya').textContent = A.imya;
  el('astra-vopros').placeholder = A.zaglushka;
  dobavitVLentu('otvet', A.privet);
  S.astra.forEach(function (z) { dobavitVLentu('vopros', z.vopros); dobavitVLentu('otvet', z.otvet); });
  A.gotovye.forEach(function (q) { g.appendChild(Slova.knopka(q, function () { sprositAstru(q); }, '')); });
  return g;
}

/* ===== Верхний слой: запуск ===== */

// ZAPOLNIT: что считать сделанным, если учитель перешёл меню Ctrl+Alt+M дальше экрана
var ZAPOLNIT = {
  brifing: function () { S.post = S.post || 1; },
  regressiya: function () { S.povtorOk = true; S.povtor = T.brifing.povtor.map(function (p) { return p.otvet; }); },
  klassifikaciya: function () { S.reg = { obuchena: true, kontrol: true, vybor: T.podozrevaemyj, ok: true, ruchnaya: [T.ruchnaya.regressiya.shag, T.ruchnaya.regressiya.prognoz, T.ruchnaya.regressiya.oshibka], ruchnayaOk: true }; S.kody[1] = true; },
  klasterizaciya: function () { S.kl = { obuchena: true, razobrana: true, ruchnaya: vernyeOtmetki(), ruchnayaOk: true }; S.kody[2] = true; },
  final: function () { S.kn = { shag: SHAGI.length, ruchnaya: T.ruchnaya.klasterizaciya.rasst.map(String), chislaOk: true, vybor: T.klasterizaciya.varianty[0], ruchnayaOk: true }; S.kody[3] = true; }
};

// perejtiIzMenu: переход по меню; пропущенное заполняется верными ответами
function perejtiIzMenu(id) {
  var ids = Slova.idEkranov(T.ekrany), do_ = ids.indexOf(id);
  ids.slice(1, do_ + 1).forEach(function (e) { if (ZAPOLNIT[e]) { ZAPOLNIT[e](); } });
  pokazatEkran(id);
  return id;
}

// postroitVse: то, что не меняется за урок
function postroitVse() {
  el('stanciya').textContent = T.stanciya;
  el('vhod-start').textContent = T.vhod.start;
  el('vhod-zanovo').textContent = T.vhod.zanovo;
  privetAstry();
  return true;
}

// privyazatKnopki: вход, новая смена, ассистент
function privyazatKnopki() {
  el('vhod-start').addEventListener('click', function () { pokazatEkran('brifing'); });
  el('vhod-zanovo').addEventListener('click', novayaSmena);
  el('astra-forma').addEventListener('submit', function (e) { e.preventDefault(); sprositAstru(el('astra-vopros').value); el('astra-vopros').value = ''; });
  return true;
}

S = Slova.zapustitPrilozhenie({
  klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: function (s) { return !!s.ekran && !!s.reg && !!s.kn; },
  postroit: function (s) { S = s; postroitVse(); }, knopki: privyazatKnopki,
  menu: function () { return { ekrany: T.ekrany, perejti: perejtiIzMenu, tekushchij: function () { return Slova.tekushchijEkran(S); } }; },
  pokazat: function (s) { pokazatEkran(s.ekran); }
});
})();
