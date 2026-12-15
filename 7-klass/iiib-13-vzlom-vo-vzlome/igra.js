/* ===== «Взлом во взломе»: четыре чата, улика открывает следующий, сверка, стоп-вопрос =====
   Код по-фортовски. Общие слова — lib/slova/slova.js; тексты — tekst.js; ДРАКОН-лист — drakon-list-kod.md.
   Лента и доставка реплик — из 6-klass/iiib-13-fishing/igra.js; новое — отметка улики и сопоставление.
   Состояние S: {ekran, dostupno — номер самого дальнего открытого экрана,
                 chaty {id чата: {shag — сколько реплик показано, otmecheno [номера реплик], podskazok {id улики: 0..3}}},
                 pary {polpravda, priemy, zvezda: сколько пар собрано}, schet — версия пары или null, esli — открыты запасные ходы КотБориса, poryadok {место: [номера]}} */
(function () {
'use strict';
var T = window.TEKST, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;
var DOMA = ['vhod', 'chat', 'sverka', 'stop'];
var S = null;
/* vybrana — номер реплики, по которой щёлкнули; slovo — что сказать после отметки {klass, tekst} */
var vybrana = null, slovo = null;
/* доставка реплик: одна за раз; nomer — чья очередь */
var dostavka = { nomer: 0, ostatok: [], posle: null };
/* Темп показа, мс: начало паузы, на букву, потолок */
var TEMP = { nachalo: 500, bukva: 45, potolok: 5500, sistema: 700 };

/* ===== Нижний слой: состояние ===== */

// novyjChat: чат, который ещё не читали
function novyjChat() {
  var c = { shag: 0, otmecheno: [], podskazok: {} };
  return c;
}

// novoeSostoyanie: начало смены
function novoeSostoyanie() {
  var chaty = {};
  T.chaty.forEach(function (c) { chaty[c.id] = novyjChat(); });
  return { ekran: 'vhod', dostupno: 0, chaty: chaty, pary: { polpravda: 0, priemy: 0, zvezda: 0 }, schet: null, esli: false, poryadok: {} };
}

// sohranit: состояние урока в память браузера
function sohranit() {
  Slova.sohranit(T.klyuch, S);
  return S;
}

// nomerEkrana: место экрана в уроке
function nomerEkrana(id) {
  var n = Slova.idEkranov(T.ekrany).indexOf(id);
  return n;
}

// peremeshat: номера 0..n-1 в случайном порядке
function peremeshat(n) {
  var nomera = [];
  for (var i = 0; i < n; i++) { nomera.push(i); }
  for (var j = n - 1; j > 0; j--) {
    var k = Math.floor(Math.random() * (j + 1));
    var t = nomera[j]; nomera[j] = nomera[k]; nomera[k] = t;
  }
  return nomera;
}

// poryadokVariantov: порядок вариантов для места; один раз за смену
function poryadokVariantov(mesto, n) {
  if (!S.poryadok[mesto]) { S.poryadok[mesto] = peremeshat(n); }
  return S.poryadok[mesto];
}

// abzac: абзац с классом внутрь родителя
function abzac(kuda, klass, tekst) {
  var p = sozdat('p', klass, tekst);
  kuda.appendChild(p);
  return p;
}

/* ===== Нижний слой: чат и улики ===== */

// chatUroka: данные чата по id экрана; не чат — null
function chatUroka(id) {
  var najden = null;
  T.chaty.forEach(function (c) { if (c.id === id) { najden = c; } });
  return najden;
}

// tekChat: данные открытого чата
function tekChat() {
  var c = chatUroka(S.ekran);
  return c;
}

// hodChata: что пара уже сделала в открытом чате
function hodChata() {
  var h = S.chaty[S.ekran];
  return h;
}

// otmechenoPo: сколько реплик отмечено для улики
function otmechenoPo(c, u) {
  var n = 0;
  S.chaty[c.id].otmecheno.forEach(function (i) { if (c.repliki[i].ulika === u.id) { n++; } });
  return n;
}

// najdena: улика собрана целиком
function najdena(c, u) {
  var da = otmechenoPo(c, u) >= u.skolko;
  return da;
}

// sobrany: собранные улики чата (da — true) или несобранные (da — false)
function sobrany(c, da) {
  var spisok = [];
  c.uliki.forEach(function (u) { if (najdena(c, u) === da) { spisok.push(u); } });
  return spisok;
}

// tekUlika: первая несобранная улика чата; все собраны — null
function tekUlika(c) {
  var u = sobrany(c, false)[0] || null;
  return u;
}

// vseRepliki: реплики, доступные сейчас, — концовка чата только после всех улик
function vseRepliki(c) {
  var r = tekUlika(c) ? c.repliki : c.repliki.concat(c.posle);
  return r;
}

// prochitan: все доступные реплики показаны
function prochitan(c) {
  var da = S.chaty[c.id].shag >= vseRepliki(c).length;
  return da;
}

/* ===== Средний слой: лента ===== */

// klassRepliki: свой, чужой, служебная строка; отмеченная и выбранная
function klassRepliki(r, i) {
  var k = 'repl';
  if (r.kto === 'sistema') { k += ' sistema'; }
  if (r.kto === 'platon') { k += ' svoj'; }
  if (hodChata().otmecheno.indexOf(i) >= 0) { k += ' ulika'; }
  if (vybrana === i) { k += ' vybrana'; }
  return k;
}

// mozhnoVybrat: реплику можно щёлкнуть — чат дочитан, улика ещё нужна
function mozhnoVybrat(i) {
  var c = tekChat();
  var da = prochitan(c) && !!tekUlika(c) && hodChata().otmecheno.indexOf(i) < 0;
  return da;
}

// uzelRepliki: пузырёк реплики; щелчок — выбрать её
function uzelRepliki(r, i) {
  var sluzhebnaya = r.kto === 'sistema';
  var u = sozdat(sluzhebnaya ? 'div' : 'button', klassRepliki(r, i), '');
  if (!sluzhebnaya) {
    u.type = 'button';
    u.disabled = !mozhnoVybrat(i);
    u.appendChild(sozdat('span', 'kto', T.imena[r.kto]));
    u.addEventListener('click', function () { vybratRepliku(i); });
  }
  u.appendChild(document.createTextNode(r.tekst));
  return u;
}

// narisovatLentu: показанные реплики заново; место прокрутки сохраняем
function narisovatLentu() {
  var lenta = el('lenta'), mesto = lenta.scrollTop;
  lenta.innerHTML = '';
  vseRepliki(tekChat()).slice(0, hodChata().shag).forEach(function (r, i) { lenta.appendChild(uzelRepliki(r, i)); });
  lenta.scrollTop = mesto;
  return lenta.children.length;
}

// vniz: прокрутить ленту к последней реплике
function vniz() {
  el('lenta').scrollTop = el('lenta').scrollHeight;
  return true;
}

// pauza: сколько ждать перед репликой — по длине
function pauza(r) {
  var ms = Math.min(TEMP.potolok, TEMP.nachalo + r.tekst.length * TEMP.bukva);
  if (r.kto === 'sistema') { ms = TEMP.sistema; }
  return ms;
}

// pokazatRepliku: следующая реплика в ленту
function pokazatRepliku(r) {
  el('lenta').appendChild(uzelRepliki(r, hodChata().shag));
  hodChata().shag++;
  vniz(); sohranit();
  return r;
}

// zavershitDostavku: очередь пуста — выполнить posle один раз
function zavershitDostavku() {
  var posle = dostavka.posle;
  dostavka.posle = null; dostavka.ostatok = [];
  el('pechataet').textContent = '';
  if (posle) { posle(); }
  return !!posle;
}

// ostanovit: бросить очередь без показа (уходим с экрана)
function ostanovit() {
  dostavka.nomer++;
  dostavka.ostatok = []; dostavka.posle = null;
  return dostavka.nomer;
}

// dostavitPoOdnoj: показать реплики по одной с паузой, потом posle()
function dostavitPoOdnoj(repliki, posle) {
  ostanovit();
  dostavka.ostatok = repliki.slice(); dostavka.posle = posle;
  sleduyushchaya(dostavka.nomer);
  return repliki.length;
}

// sleduyushchaya: следующая реплика очереди nomer через паузу; очередь пуста — завершить
function sleduyushchaya(nomer) {
  var r = dostavka.ostatok[0], svoya = nomer === dostavka.nomer;
  if (svoya && !r) { zavershitDostavku(); }
  if (svoya && r) {
    el('pechataet').textContent = r.kto === 'sistema' ? '' : T.imena[r.kto] + '…';
    setTimeout(function () { poslePauzy(nomer); }, pauza(r));
  }
  return svoya;
}

// poslePauzy: если очередь всё ещё своя — показать реплику и идти дальше
function poslePauzy(nomer) {
  var svoya = nomer === dostavka.nomer && dostavka.ostatok.length > 0;
  if (svoya) { pokazatRepliku(dostavka.ostatok.shift()); sleduyushchaya(nomer); }
  return svoya;
}

/* ===== Средний слой: улика ===== */

// vybratRepliku: щелчок по реплике — выбрать её
function vybratRepliku(i) {
  vybrana = i; slovo = null;
  narisovatLentu(); narisovatDelo();
  return i;
}

// otkrytPodskazku: ещё одна подсказка к улике, не больше трёх
function otkrytPodskazku(u) {
  var p = hodChata().podskazok;
  p[u.id] = Math.min(u.podskazki.length, (p[u.id] || 0) + 1);
  return p[u.id];
}

// poprositPodskazku: кнопка «Подсказка»
function poprositPodskazku(u) {
  otkrytPodskazku(u);
  sohranit(); narisovatDelo();
  return u.id;
}

// prilozhitKDelu: верная реплика становится уликой, промах открывает подсказку
function prilozhitKDelu() {
  var c = tekChat(), u = tekUlika(c), r = c.repliki[vybrana];
  var verno = r.ulika === u.id;
  if (verno) { hodChata().otmecheno.push(vybrana); slovo = null; }
  if (!verno) { otkrytPodskazku(u); slovo = r.ulika ? T.promah_drugaya : T.promah; }
  vybrana = null;
  sohranit();
  posleOtmetki(c);
  return verno;
}

// posleOtmetki: улик не осталось — доставить концовку чата, иначе перерисовать
function posleOtmetki(c) {
  var vse = !tekUlika(c);
  narisovatLentu();
  if (vse) { vniz(); dostavitOstalnoe(); }
  if (!vse) { narisovatDelo(); }
  return vse;
}

/* ===== Средний слой: панель «Дело» ===== */

// deloChtenie: чат ещё идёт — можно показать всё сразу; u — улика впереди или null
function deloChtenie(d, u) {
  abzac(d, 'vopros', u ? 'Читайте вдвоём.' : 'Улики собраны. Читайте, что было дальше.');
  if (u) { abzac(d, 'tusk', 'Вопрос появится, когда чат закончится. Ленту можно прокрутить назад.'); }
  return d;
}

// deloNajdennoe: разбор уже собранных улик
function deloNajdennoe(d, c) {
  var est = sobrany(c, true);
  est.forEach(function (u) { abzac(d, 'razbor', '📌 ' + u.razbor); });
  return est.length;
}

// deloVybor: выбранная реплика и кнопка «Приложить к делу»
function deloVybor(d) {
  var est = vybrana !== null;
  if (!est) { abzac(d, 'tusk', 'Щёлкните по реплике в чате.'); }
  if (est) {
    abzac(d, 'citata', tekChat().repliki[vybrana].tekst);
    d.appendChild(Slova.knopka('Приложить к делу', prilozhitKDelu, 'glav'));
  }
  return est;
}

// deloPodskazki: открытые подсказки и кнопка следующей
function deloPodskazki(d, u) {
  var n = hodChata().podskazok[u.id] || 0, vsego = u.podskazki.length;
  u.podskazki.slice(0, n).forEach(function (p) { abzac(d, 'podskazka', '💡 ' + p); });
  if (n < vsego) { d.appendChild(Slova.knopka('Подсказка (' + (n + 1) + ' из ' + vsego + ')', function () { poprositPodskazku(u); }, 'melkaya')); }
  return n;
}

// deloVopros: вопрос улики, счёт отметок, выбор и подсказки
function deloVopros(d, c, u) {
  var n = otmechenoPo(c, u);
  d.appendChild(sozdat('h2', '', 'Улика ' + (c.uliki.indexOf(u) + 1) + ' из ' + c.uliki.length));
  abzac(d, 'vopros', u.vopros);
  if (u.skolko > 1) { abzac(d, n ? 'da' : 'tusk', 'Отмечено: ' + n + ' из ' + u.skolko); }
  if (slovo) { abzac(d, 'ne-to', slovo); }
  deloVybor(d);
  deloPodskazki(d, u);
  return n;
}

// deloDalshe: что вписать на лист и дорога к следующему экрану
function deloDalshe(d, c) {
  var blok = sozdat('div', 'na-list', '');
  var sled = T.ekrany[nomerEkrana(c.id) + 1];
  blok.appendChild(sozdat('b', '', '✍ На лист'));
  blok.appendChild(document.createTextNode(c.list));
  d.appendChild(blok);
  d.appendChild(Slova.knopka('Записали. Дальше: ' + sled.nazvanie, function () { otkrytDalshe(sled.id); }, 'glav'));
  return sled.id;
}

// narisovatDelo: панель по состоянию чата — чтение, вопрос или дорога дальше
function narisovatDelo() {
  var c = tekChat(), d = el('delo'), u = tekUlika(c), gotov = prochitan(c);
  d.innerHTML = '';
  if (gotov && u) { deloVopros(d, c, u); }
  deloNajdennoe(d, c);
  if (!gotov) { deloChtenie(d, u); }
  if (gotov && !u) { deloDalshe(d, c); }
  return gotov;
}

// dostavitOstalnoe: досказать непоказанные реплики чата, затем открыть вопрос
function dostavitOstalnoe() {
  var ostalos = vseRepliki(tekChat()).slice(hodChata().shag);
  narisovatDelo();
  dostavitPoOdnoj(ostalos, function () { narisovatLentu(); narisovatDelo(); });
  return ostalos.length;
}

// narisovatChat: шапка, лента, остальные реплики
function narisovatChat() {
  var c = tekChat();
  vybrana = null; slovo = null;
  el('chat-imya').textContent = c.nazvanie;
  el('chat-kto').textContent = c.kto;
  narisovatLentu(); vniz();
  dostavitOstalnoe();
  return c.id;
}

/* ===== Средний слой: сверка ===== */

// ryadPary: собранная пара — что сказал, метка, чего не договорил
function ryadPary(kuda, p) {
  var r = sozdat('div', 'para', '');
  r.appendChild(sozdat('span', '', p.chto));
  r.appendChild(sozdat('b', '', p.metka));
  r.appendChild(sozdat('span', '', p.otvet));
  kuda.appendChild(r);
  return r;
}

// variantyPary: ещё не занятые ответы вперемешку; podpis — что писать на кнопке
function variantyPary(kuda, imya, podpis, otvet) {
  var pary = T.sverka[imya].pary, d = sozdat('div', 'varianty', '');
  poryadokVariantov(imya, pary.length).forEach(function (i) {
    var b = Slova.knopka(pary[i][podpis], function () { otvetitPare(imya, i, otvet); }, 'vtor');
    b.hidden = i < S.pary[imya];
    d.appendChild(b);
  });
  kuda.appendChild(d);
  return d;
}

// otvetitPare: верный ответ закрывает пару, неверный — слово без наказания
function otvetitPare(imya, i, otvet) {
  var verno = i === S.pary[imya];
  if (verno) { S.pary[imya]++; sohranit(); narisovatSverku(); }
  if (!verno) { otvet.textContent = T.sverka[imya].mimo; }
  return verno;
}

// sopostavlenie: блок «фраза — ответ», пары по очереди; true — собраны все
function sopostavlenie(kuda, imya, podpis) {
  var t = T.sverka[imya], n = S.pary[imya], est = n < t.pary.length, b = sozdat('div', 'blok', '');
  b.appendChild(sozdat('h2', '', t.zagolovok));
  abzac(b, '', t.vopros);
  t.pary.slice(0, n).forEach(function (p) { ryadPary(b, p); });
  if (est) {
    var otvet = sozdat('p', 'ne-to', '');
    abzac(b, 'vopros', t.pary[n].chto);
    variantyPary(b, imya, podpis, otvet);
    b.appendChild(otvet);
  }
  kuda.appendChild(b);
  return !est;
}

// knopkaChisla: версия пары одним щелчком
function knopkaChisla(n) {
  var b = Slova.knopka(String(n), function () { S.schet = n; sohranit(); narisovatSverku(); }, 'vtor');
  return b;
}

// blokScheta: версия пары — сколько взрослых; после ответа — число в нашей карте (П-6)
function blokScheta(kuda) {
  var t = T.sverka.schet, b = sozdat('div', 'blok', ''), chisla = sozdat('div', 'ryad chisla', '');
  b.appendChild(sozdat('h2', '', t.zagolovok));
  if (S.schet) { abzac(b, 'vopros', t.itog.replace('{n}', String(S.schet))); }
  if (!S.schet) {
    abzac(b, '', t.vopros);
    t.varianty.forEach(function (n) { chisla.appendChild(knopkaChisla(n)); });
    b.appendChild(chisla);
  }
  kuda.appendChild(b);
  return !!S.schet;
}

// variantKota: один запасной ход КотБориса и защита от него
function variantKota(kuda, v) {
  var p = abzac(kuda, 'razbor', '');
  p.appendChild(sozdat('b', '', v.kak + '. '));
  p.appendChild(document.createTextNode(v.chto + ' '));
  p.appendChild(sozdat('i', '', 'Защита: ' + v.zashchita));
  return p;
}

// blokEsli: пара пишет свои варианты на листе, потом открывает запасные ходы
function blokEsli(kuda) {
  var t = T.sverka.esli, b = sozdat('div', 'blok', '');
  b.appendChild(sozdat('h2', '', t.zagolovok));
  abzac(b, '', t.vopros);
  if (S.esli) { t.varianty.forEach(function (v) { variantKota(b, v); }); }
  if (!S.esli) { b.appendChild(Slova.knopka(t.knopka, function () { S.esli = true; sohranit(); narisovatSverku(); }, 'glav')); }
  kuda.appendChild(b);
  return S.esli;
}

// uzelZvena: одно звено цепочки
function uzelZvena(z) {
  var u = sozdat('div', z.vzroslyj ? 'zveno' : 'zveno rebenok', '');
  u.appendChild(sozdat('b', '', z.rol));
  u.appendChild(sozdat('span', '', z.delaet));
  u.appendChild(sozdat('span', 'gde', z.gde));
  return u;
}

// blokCepochki: карта для сверки с листом
function blokCepochki(kuda) {
  var t = T.sverka.cepochka, b = sozdat('div', 'blok', ''), cep = sozdat('div', 'cep', '');
  b.appendChild(sozdat('h2', '', t.zagolovok));
  t.zvenya.forEach(function (z) { cep.appendChild(uzelZvena(z)); });
  b.appendChild(cep);
  abzac(b, 'tusk', t.podpis);
  kuda.appendChild(b);
  return b;
}

// strokaFakta: факт и его источник
function strokaFakta(kuda, f) {
  var p = abzac(kuda, 'fakt', f.tekst + ' ');
  p.appendChild(sozdat('span', 'ist', '(' + f.istochnik + ')'));
  return p;
}

// strokaSlova: слово темы и что оно значит
function strokaSlova(kuda, s) {
  var p = abzac(kuda, 'razbor', '');
  p.appendChild(sozdat('b', '', s.slovo));
  p.appendChild(document.createTextNode(' — ' + s.znachit));
  return p;
}

// blokSpravki: настоящие факты с источником, два слова темы, совет
function blokSpravki(kuda) {
  var t = T.sverka.spravka, b = sozdat('div', 'blok', '');
  b.appendChild(sozdat('h2', '', t.zagolovok));
  t.fakty.forEach(function (f) { strokaFakta(b, f); });
  t.slova.forEach(function (s) { strokaSlova(b, s); });
  abzac(b, 'vopros', t.sovet);
  kuda.appendChild(b);
  return b;
}

// blokFinala: закрыть переписку — стоп-экран
function blokFinala(kuda) {
  var d = sozdat('div', 'ryad', '');
  d.appendChild(Slova.knopka(T.sverka.knopka, function () { otkrytDalshe('stop'); }, 'glav'));
  kuda.appendChild(d);
  return d;
}

// narisovatSverku: блоки открываются по очереди — полправда, приёмы, счёт, «если бы не клюнул», карта, факты, ★
function narisovatSverku() {
  var d = el('sverka-telo');
  d.innerHTML = '';
  var dalshe = sopostavlenie(d, 'polpravda', 'otvet') && sopostavlenie(d, 'priemy', 'metka') && blokScheta(d) && blokEsli(d);
  if (dalshe) {
    blokCepochki(d); blokSpravki(d); blokFinala(d);
    sopostavlenie(d, 'zvezda', 'metka');
  }
  return dalshe;
}

/* ===== Средний слой: вход, стоп, шкала ===== */

// narisovatVhod: завязка, правила, начать и новая смена
function narisovatVhod() {
  var d = el('vhod-telo'), t = T.vhod, pravila = sozdat('ol', '', ''), knopki = sozdat('div', 'ryad', '');
  d.innerHTML = '';
  d.appendChild(sozdat('h2', '', t.zagolovok));
  abzac(d, 'zavyazka', t.podzagolovok);
  t.pravila.forEach(function (p) { pravila.appendChild(sozdat('li', '', p)); });
  d.appendChild(pravila);
  knopki.appendChild(Slova.knopka(t.knopka, function () { otkrytDalshe('chat1'); }, 'glav'));
  knopki.appendChild(Slova.knopka('Новая смена / начать заново', novayaSmena, 'melkaya'));
  d.appendChild(knopki);
  abzac(d, 'tusk', t.ogovorka);
  return d;
}

// novayaSmena: стереть прогресс на этом ноутбуке
function novayaSmena() {
  S = Slova.zanovo(T.klyuch, novoeSostoyanie);
  pokazatEkran('vhod');
  return S;
}

// narisovatStop: только вопрос; ответ расскажет учитель
function narisovatStop() {
  var d = el('stop');
  d.innerHTML = '';
  T.stop.voprosy.forEach(function (v) { abzac(d, 'bolshoj', v); });
  abzac(d, 'podpis', T.stop.podpis);
  return d;
}

// knopkaShkaly: экран в шапке; закрытый — выключен
function knopkaShkaly(e, i) {
  var b = Slova.knopka(e.nazvanie.split('. ')[0], function () { pokazatEkran(e.id); }, e.id === S.ekran ? 'tek' : '');
  b.disabled = i > S.dostupno;
  return b;
}

// narisovatShkalu: чаты и сверка в шапке; вход и стоп там не нужны
function narisovatShkalu() {
  var d = el('shkala');
  d.innerHTML = '';
  T.ekrany.forEach(function (e, i) { if (e.id !== 'stop' && e.id !== 'vhod') { d.appendChild(knopkaShkaly(e, i)); } });
  el('shapka').hidden = S.ekran === 'stop';
  return d;
}

/* ===== Верхний слой: экраны и запуск ===== */

// RISOVATELI: что нарисовать в каждом доме экранов
var RISOVATELI = { vhod: narisovatVhod, chat: narisovatChat, sverka: narisovatSverku, stop: narisovatStop };

// domEkrana: четыре чата живут в одном разделе страницы
function domEkrana(id) {
  var d = chatUroka(id) ? 'chat' : id;
  return d;
}

// pokazatEkran: открыть экран урока и запомнить его
function pokazatEkran(id) {
  ostanovit();
  S.ekran = id;
  Slova.pokazatOdin(DOMA, domEkrana(id));
  narisovatShkalu();
  RISOVATELI[domEkrana(id)]();
  sohranit();
  return id;
}

// otkrytDalshe: открыть следующий экран и сделать его доступным в шапке
function otkrytDalshe(id) {
  S.dostupno = Math.max(S.dostupno, nomerEkrana(id));
  pokazatEkran(id);
  return S.dostupno;
}

// otmetitUliku: отметить первые подходящие реплики, пока улика не собрана
function otmetitUliku(c, u) {
  c.repliki.forEach(function (r, i) { if (r.ulika === u.id && !najdena(c, u)) { S.chaty[c.id].otmecheno.push(i); } });
  return otmechenoPo(c, u);
}

// projtiChat: чат прочитан, улики отмечены (для пропущенного экрана)
function projtiChat(c) {
  var h = S.chaty[c.id];
  sobrany(c, false).forEach(function (u) { otmetitUliku(c, u); });
  h.shag = c.repliki.length + c.posle.length;
  return h;
}

// projtiSverku: пары и счёт заполнены (для пропущенного экрана)
function projtiSverku() {
  S.pary.polpravda = T.sverka.polpravda.pary.length;
  S.pary.priemy = T.sverka.priemy.pary.length;
  S.schet = S.schet || 4;
  S.esli = true;
  return S.pary;
}

// perejtiIzMenu: учительский переход — пропущенные экраны заполнить
function perejtiIzMenu(id) {
  var cel = nomerEkrana(id);
  T.chaty.forEach(function (c) { if (nomerEkrana(c.id) < cel) { projtiChat(c); } });
  if (id === 'stop') { projtiSverku(); }
  otkrytDalshe(id);
  return id;
}

S = Slova.zapustitPrilozhenie({
  klyuch: T.klyuch, nachalnoe: novoeSostoyanie, goditsya: function (s) { return !!s.ekran && !!s.chaty && !!s.pary && s.pary.priemy !== undefined && s.esli !== undefined; },
  postroit: function (s) { S = s; },
  menu: function () { return { ekrany: T.ekrany, perejti: perejtiIzMenu, tekushchij: function () { return Slova.tekushchijEkran(S); } }; },
  pokazat: function (s) { pokazatEkran(s.ekran); }
});
})();
