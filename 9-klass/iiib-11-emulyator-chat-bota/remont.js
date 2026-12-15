/* ===== Экран 2 «Мастерская»: схема, чат, гипотеза → блок → проверка, ломающая фраза, ELIZA =====
   Код по-фортовски. Состояние S — общее с igra.js (Remont.podklyuchit(S, sohranit)). */
(function (global) {
'use strict';
var T = global.TEKST, el = global.Slova.el, sozdat = global.Slova.sozdat, knopka = global.Slova.knopka;
var BAGI = ['zapis', 'cena', 'otmena'];
var S = null, sohranit = function () {}, kUcheniyu = function () {};

// peremeshat: перемешанная копия списка (кандидат в lib — «Водопровод», «Почини робота», этот урок)
function peremeshat(spisok) {
  var a = spisok.slice(), i, j, t;
  for (i = a.length - 1; i > 0; i -= 1) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

// imya: имя ветки в кавычках для сообщений
function imya(v) {
  return T.imyaVetki[v];
}

// soobshchit: строка под починкой (kak — '', 'horosho', 'plokho')
function soobshchit(tekst, kak) {
  var u = el('soobshchenie-remont');
  u.textContent = tekst;
  u.className = 'soobshchenie' + (kak ? ' ' + kak : '');
  return u;
}

// vZhurnal: строка в журнал гипотез и починок
function vZhurnal(tekst) {
  S.zhurnal.push(tekst);
  el('zhurnal').appendChild(sozdat('li', '', tekst));
  return S.zhurnal.length;
}

// narisovatShemu: схема бота из выбранных вариантов
function narisovatShemu() {
  var holst = el('shema-holst'), d;
  if (global.DrakonShema) {
    holst.style.width = '';
    d = global.DrakonShema.pokazat(holst, global.Bot.shema(S.bot, S.skrytye), { vpisat: false });
    d.ready.then(() => rastyanut(holst, d));
  }
  return holst;
}

// rastyanut: холст шириной во всю схему — прокрутка рамкой страницы, а не холстом виджета
function rastyanut(holst, d) {
  var b = d.widget.getDiagramBox(), shirina = Math.max(el('shema').clientWidth - 4, Math.ceil(b.right - b.left + 80));
  holst.style.width = shirina + 'px';
  return shirina;
}

// yachejkaPrajsa: цена мастера i за услугу j, ★ — лучшее качество
function yachejkaPrajsa(i, j) {
  var t = '<td>' + T.prajs[i][j] + (T.zvezda[T.uslugi[j]] === T.mastera[i] ? ' ★' : '') + '</td>';
  return t;
}

// narisovatPrajs: таблица мастер × услуга, ★ — лучшее качество
function narisovatPrajs() {
  var t = el('prajs'), shapka = '<tr><th></th>' + T.uslugi.map((u) => '<th>' + u + '</th>').join('') + '</tr>';
  var stroki = T.mastera.map((m, i) => '<tr><th>' + m + '</th>' + T.uslugi.map((u, j) => yachejkaPrajsa(i, j)).join('') + '</tr>');
  t.innerHTML = shapka + stroki.join('');
  return t;
}

// narisovatRaspisanie: занятые слоты; двойная запись — красным, новая — зелёным
function narisovatRaspisanie() {
  var u = el('raspisanie'), kluch = (z) => z.master + z.den + z.vremya;
  u.innerHTML = '';
  S.bot.zanyato.forEach(function (z) {
    var dubl = S.bot.zanyato.filter((y) => kluch(y) === kluch(z)).length > 1;
    u.appendChild(sozdat('li', dubl ? 'dubl' : (z.nova ? 'nova' : ''), z.master + ' — ' + z.den + ' ' + z.vremya + (dubl ? ' ×2!' : '')));
  });
  return u;
}

// replika: строка чата
function replika(kto, tekst) {
  var chat = el('chat'), r = sozdat('div', 'repl repl--' + kto, tekst);
  chat.appendChild(r);
  chat.scrollTop = chat.scrollHeight;
  return r;
}

// otvetBezBaga: что ответил бы бот с прежним, сломанным блоком (для проверки починки)
function otvetBezBaga(v, fraza, zanyatoDo) {
  var B = { vetki: Object.assign({}, S.bot.vetki), zanyato: zanyatoDo };
  B.vetki[v] = T.vetki[v].start;
  return global.Bot.otvetit(B, fraza).otvet;
}

// zametitSkrytoe: ★ найдено правило вне схемы
function zametitSkrytoe(pravilo) {
  var k = pravilo === 'spasibo' || pravilo === 'poka' ? 'vezhlivo' : pravilo;
  if (T.skrytyeVetki[k] && !S.skrytye[k]) { S.skrytye[k] = true; narisovatZvezdu(); narisovatShemu(); }
  return k;
}

// zaschitat: баг ветки починен — в журнал и на экран
function zaschitat(v) {
  S.pochineno[v] = true;
  vZhurnal('✓ ' + T.masterskaya.pochinena.replace('{v}', imya(v)));
  soobshchit(T.masterskaya.pochinena.replace('{v}', imya(v)), 'horosho');
  return v;
}

// proveritPochinku: верный блок стоит и фраза показала разницу со сломанным — баг починен
function proveritPochinku(r, fraza, zanyatoDo) {
  var v = r.pravilo, ok = false;
  var nado = BAGI.indexOf(v) >= 0 && r.polnaya && !S.pochineno[v] && S.postavleno[v];
  if (nado && !T.vetki[v].varianty[S.bot.vetki[v]].verno) { soobshchit(T.masterskaya.neTo.replace('{v}', imya(v)), 'plokho'); }
  else if (nado && otvetBezBaga(v, fraza, zanyatoDo) !== r.otvet) { ok = true; zaschitat(v); }
  return ok;
}

// zakryto: все задания мастерской сделаны — 3 бага и 4 правила ★
function zakryto() {
  return BAGI.every((b) => S.pochineno[b]) && Object.keys(T.skrytyeVetki).every((k) => S.skrytye[k]);
}

// zavershitChat: команда «завершить чат» — последнее сообщение клиентки или переход к обучению
function zavershitChat(fraza) {
  var M = T.masterskaya, bagov = BAGI.filter((b) => S.pochineno[b]).length, zvyozd = Object.keys(S.skrytye).length;
  replika('klient', fraza);
  if (S.ponyal) { kUcheniyu(); }
  else if (S.lomayushchaya) { replika('bot', M.snachalaPochemu); }
  else if (!zakryto()) { replika('bot', M.neVse.replace('{b}', bagov).replace('{z}', zvyozd)); }
  else { replika('bot', M.zavershayu); lomayushchayaFraza(); }
  return zakryto();
}

// komanda: фраза — команда «завершить чат»
function komanda(fraza) {
  return fraza.toLowerCase().replace(/ё/g, 'е').indexOf(T.masterskaya.komanda) >= 0;
}

// otpravit: клиент пишет, бот отвечает, приложение смотрит, не починен ли баг; команда — завершить чат
function otpravit(fraza) {
  var zanyatoDo = S.bot.zanyato.map((z) => Object.assign({}, z)), est = !!fraza.trim(), r;
  if (est && komanda(fraza)) { zavershitChat(fraza); }
  else if (est) {
    r = global.Bot.otvetit(S.bot, fraza);
    replika('klient', fraza);
    replika(r.otvet ? 'bot' : 'tishina', r.otvet || '… бот промолчал …');
    S.chat.push([fraza, r.otvet]);
    zametitSkrytoe(r.pravilo);
    proveritPochinku(r, fraza, zanyatoDo);
    obnovit();
  }
  return est;
}

// tekstShaga: один блок строкой (вопрос — с ветками Да и Нет)
function tekstShaga(sh, o) {
  var stroka;
  if (typeof sh === 'string') { stroka = o + '▭ ' + sh; }
  else if (sh.vyvod) { stroka = o + '▷ ' + sh.vyvod; }
  else { stroka = o + '◇ ' + sh.vopros + '\n' + o + '  Да:\n' + tekstShagov(sh.da, o + '    ') + '\n' + o + '  Нет:\n' + tekstShagov(sh.net, o + '    '); }
  return stroka;
}

// tekstShagov: блоки варианта строками (▭ действие, ▷ вывод, ◇ вопрос)
function tekstShagov(shagi, otstup) {
  var tekst = shagi.map((sh) => tekstShaga(sh, otstup || '')).join('\n');
  return tekst;
}

// postavitVariant: блок встаёт в ветку схемы; неверный — минус очко скрытого счётчика
function postavitVariant(v, id) {
  S.bot.vetki[v] = id;
  S.postavleno[v] = true;
  if (!T.vetki[v].varianty[id].verno) { S.schet += T.schetchik.neverno; }
  vZhurnal('Блок в ветке ' + imya(v) + ': ' + tekstShagov(T.vetki[v].varianty[id].shagi).split('\n')[0]);
  narisovatShemu();
  soobshchit(T.masterskaya.postavleno);
  obnovit();
  return id;
}

// pokazatVarianty: блоки для ветки (порядок перемешан один раз на ветку)
function pokazatVarianty(v) {
  var mesto = el('varianty');
  if (!S.poryadok[v]) { S.poryadok[v] = peremeshat(Object.keys(T.vetki[v].varianty).filter((id) => id !== T.vetki[v].start)); }
  mesto.innerHTML = '';
  S.poryadok[v].forEach(function (id) {
    mesto.appendChild(knopka(tekstShagov(T.vetki[v].varianty[id].shagi), function () { postavitVariant(v, id); }, 'knopka variant'));
  });
  el('varianty-vopros').textContent = T.masterskaya.vybratVariant.replace('{v}', imya(v));
  el('blok-varianty').hidden = false;
  return mesto;
}

// razobratGipotezu: ветки без бага — минус; верная с первого раза — плюс и блоки на выбор
function razobratGipotezu(v) {
  var M = T.masterskaya;
  if (BAGI.indexOf(v) < 0) { S.schet += T.schetchik.netBaga; soobshchit(M.netBaga.replace('{v}', imya(v)), 'plokho'); }
  else if (S.pochineno[v]) { soobshchit(M.uzhePochinena.replace('{v}', imya(v))); }
  else {
    if (!S.gipoteza[v] && (S.podskazki[v] || 0) < 2) { S.schet += T.schetchik.gipoteza; }
    S.gipoteza[v] = true; S.otkrytaVetka = v; pokazatVarianty(v); soobshchit('');
  }
  return v;
}

// zapisatGipotezu: гипотеза до проверки (П-8); верная с первого раза — плюс к скрытому счётчику
function zapisatGipotezu() {
  var v = S.vybranaVetka, tekst = el('gipoteza-tekst').value.trim(), M = T.masterskaya, ok = !!v && tekst.length >= 8;
  if (!ok) { soobshchit(M.gipotezaMalo, 'plokho'); }
  else { vZhurnal('Гипотеза: ' + imya(v) + ' — ' + tekst); el('gipoteza-tekst').value = ''; razobratGipotezu(v); obnovit(); }
  return ok;
}

// vybratVetku: кнопка ветки в гипотезе
function vybratVetku(v) {
  S.vybranaVetka = v;
  Array.prototype.forEach.call(el('vybor-vetki').children, function (b) { b.classList.toggle('vybrana', b.dataset.v === v); });
  return v;
}

// tekstPodskazki: уровень 1 — чек-лист, 2 — ветка, 3 — фраза
function tekstPodskazki(v, ur) {
  var P = T.podskazki, fraza = T.frazy.filter((f) => f.bag === v)[0].tekst;
  var teksty = [T.chekList[v], P.vetka.replace('{v}', imya(v)), P.fraza.replace('{f}', fraza)];
  return teksty[ur - 1];
}

// podskazka: лестница П-2 для первого непочиненного бага; уровни 2–3 — минус очко
function podskazka() {
  var v = BAGI.filter((b) => !S.pochineno[b])[0], tekst = '';
  if (v) {
    S.podskazki[v] = Math.min((S.podskazki[v] || 0) + 1, 3);
    if (S.podskazki[v] > 1) { S.schet += T.schetchik.podskazka; }
    tekst = tekstPodskazki(v, S.podskazki[v]);
    soobshchit('Подсказка ' + S.podskazki[v] + ': ' + tekst);
    sohranit();
  }
  return tekst;
}

// narisovatZvezdu: ★ правила вне схемы — найдено / ещё нет
function narisovatZvezdu() {
  var u = el('skrytye'), K = T.skrytyeVetki, vse = Object.keys(K), najdeno = vse.filter((k) => S.skrytye[k]).length;
  u.innerHTML = '';
  vse.forEach((k) => u.appendChild(sozdat('li', S.skrytye[k] ? 'najdeno' : '', S.skrytye[k] ? '✓ ' + K[k].klyuch + ' — ветка на схеме' : '○ Клиент хочет ' + K[k].situaciya)));
  el('zvezda-tekst').textContent = (najdeno === vse.length ? T.masterskaya.zvezdaGotovo : T.masterskaya.zvezda) + ' Найдено: ' + najdeno + ' из ' + vse.length + '.';
  return u;
}

// lomayushchayaFraza: клиентка пишет живую фразу — починенный бот её не понимает (этап 6)
function lomayushchayaFraza() {
  var M = T.masterskaya, r = global.Bot.otvetit(S.bot, M.lomayushchaya);
  replika('klient', M.lomayushchaya);
  replika('bot', r.otvet);
  S.lomayushchaya = true;
  el('pochemu-vopros').textContent = M.pochemuVopros;
  el('pochemu-varianty').innerHTML = '';
  peremeshat(M.pochemuVarianty).forEach(function (p) {
    el('pochemu-varianty').appendChild(knopka(p.tekst, function () { otvetPochemu(p); }, 'knopka variant'));
  });
  obnovit();
  return r;
}

// otvetPochemu: верный ответ открывает ELIZA и переход к обучению
function otvetPochemu(p) {
  if (p.verno) { S.ponyal = true; soobshchit(''); } else { soobshchit(T.masterskaya.pochemuNeTo, 'plokho'); }
  obnovit();
  return p.verno;
}

// obnovit: что видно в мастерской по состоянию; сохранить
function obnovit() {
  var n = BAGI.filter((b) => S.pochineno[b]).length, vse = n === 3;
  el('schet-bagov').textContent = 'баги: ' + n + ' / 3 починено';
  vidimost(vse);
  if (vse && !S.lomayushchaya && !S.ponyal) { soobshchit(T.masterskaya.vseTri, 'horosho'); }
  narisovatRaspisanie();
  sohranit();
  return n;
}

// vidimost: какие блоки мастерской видны
function vidimost(vse) {
  el('blok-gipoteza').hidden = vse;
  el('blok-varianty').hidden = vse || !S.otkrytaVetka || S.pochineno[S.otkrytaVetka];
  el('knopka-podskazka').hidden = vse;
  el('blok-zvezda').hidden = !vse;
  el('blok-pochemu').hidden = !S.lomayushchaya || S.ponyal;
  el('blok-eliza').hidden = !S.ponyal;
  el('knopka-k-ucheniyu').hidden = !S.ponyal;
  return vse;
}

// postroit: тексты, кнопки веток и фраз, чат из памяти
function postroit() {
  var M = T.masterskaya;
  el('gipoteza-vopros').textContent = M.gipotezaVopros;
  el('gipoteza-tekst').placeholder = M.gipotezaPole;
  el('knopka-k-ucheniyu').textContent = M.dalshe;
  el('eliza').textContent = M.eliza;
  T.poryadokVetok.forEach(function (v) { var b = knopka(imya(v), function () { vybratVetku(v); }, 'knopka'); b.dataset.v = v; el('vybor-vetki').appendChild(b); });
  peremeshat(T.frazy).forEach(function (f) { el('frazy').appendChild(knopka(f.tekst, function () { otpravit(f.tekst); }, '')); });
  narisovatPrajs();
  return M;
}

// vosstanovit: чат, журнал и схема из сохранённого состояния
function vosstanovit() {
  el('chat').innerHTML = ''; el('zhurnal').innerHTML = '';
  replika('bot', T.masterskaya.nachalo);
  S.chat.forEach(function (p) { replika('klient', p[0]); replika(p[1] ? 'bot' : 'tishina', p[1] || '… бот промолчал …'); });
  S.zhurnal.forEach(function (z) { el('zhurnal').appendChild(sozdat('li', '', z)); });
  if (S.otkrytaVetka && !S.pochineno[S.otkrytaVetka]) { pokazatVarianty(S.otkrytaVetka); }
  if (S.lomayushchaya) { lomayushchayaFraza(); }
  narisovatShemu(); narisovatZvezdu(); obnovit();
  return S;
}

// podklyuchit: связать мастерскую с состоянием урока
function podklyuchit(sostoyanie, sohr, kUch) {
  S = sostoyanie; sohranit = sohr; kUcheniyu = kUch;
  postroit();
  el('forma-chat').addEventListener('submit', function (e) { e.preventDefault(); otpravit(el('vvod-chat').value); el('vvod-chat').value = ''; });
  el('knopka-gipoteza').addEventListener('click', zapisatGipotezu);
  el('knopka-podskazka').addEventListener('click', podskazka);
  el('knopka-k-ucheniyu').addEventListener('click', kUcheniyu);
  return S;
}

// novoe: часть состояния урока для мастерской
function novoe() {
  return { bot: global.Bot.novyjBot(), pochineno: {}, postavleno: {}, gipoteza: {}, podskazki: {}, poryadok: {}, skrytye: {},
    chat: [], zhurnal: [], vybranaVetka: '', otkrytaVetka: '', lomayushchaya: false, ponyal: false, schet: 0 };
}

// pochinitVse: для меню учителя — все баги починены верными блоками
function pochinitVse(s) {
  BAGI.forEach(function (v) { s.bot.vetki[v] = 'verno'; s.pochineno[v] = true; s.postavleno[v] = true; });
  s.lomayushchaya = true; s.ponyal = true;
  return s;
}

global.Remont = { podklyuchit: podklyuchit, vosstanovit: vosstanovit, novoe: novoe, pochinitVse: pochinitVse, peremeshat: peremeshat };
})(window);
