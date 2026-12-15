/* Контрольная «Графы и деревья», 9 кл. (задание 049, урок 5 серии inf-10 … inf-13).
   Решения учителя 07.12: старт по кодовому слову; 4 варианта по 4 задачи; работа на рисунке + ответ;
   3 попытки на задачу, после второй неудачи — место первой ошибки; 100 / 67 / 34 / 0 %; отметка по сумме из 400.
   Рисунки и инструменты — lib/grafy-seti; проверка и место ошибки — proverka.js; данные — dannye.js; тексты — tekst.js.
   Состояние: {ekran, nachato, fio, variant (0–3), z: {n: {popytki, reshena, ball, soobshchenie, otvet, polsk}}, zaversheno}. */
(function () {
'use strict';
var D = window.DANNYE_URKA, T = window.TEKST_URKA, G = window.GrafySeti, K = window.Kontrol, KL = 'inf14-kontrolnaya';
var EKRANY = [{ id: 'start', nazvanie: 'Начало' }, { id: 'z1', nazvanie: 'Задача 1' }, { id: 'z2', nazvanie: 'Задача 2' },
  { id: 'z3', nazvanie: 'Задача 3' }, { id: 'z4', nazvanie: 'Задача 4' }, { id: 'itog', nazvanie: 'Итог' }];
var NOMERA = [1, 2, 3, 4], S, VID = {}, vybranVariant = null;

/* ---------- нижний слой ---------- */
// el: элемент страницы по id
function el(id) {
  return document.getElementById(id);
}
// sozdat: новый элемент с классом и текстом
function sozdat(teg, klass, tekst) {
  return Slova.sozdat(teg, klass, tekst);
}
// sohranit: состояние — в память браузера
function sohranit() {
  Slova.sohranit(KL, S);
}
// variant: данные выбранного варианта
function variant() {
  return D.varianty[S.variant];
}
// klyuchLista: память рисунка задачи n
function klyuchLista(n) {
  return KL + '-v' + (S.variant + 1) + '-z' + n;
}
// zakryta: задача n больше не сдаётся (решена, попытки кончились, работа завершена)
function zakryta(n) {
  var z = S.z[n];
  return z.reshena || z.popytki >= 3 || S.zaversheno;
}
// summa: сумма процентов по задачам
function summa() {
  return NOMERA.reduce((s, n) => s + S.z[n].ball, 0);
}

/* ---------- старт ---------- */
// vybratVariant: кнопка варианта нажата
function vybratVariant(i) {
  vybranVariant = i;
  el('varianty').querySelectorAll('button').forEach((b, j) => b.classList.toggle('vybrana', j === i));
}
// knopkiVariantov: четыре кнопки вариантов
function knopkiVariantov() {
  el('varianty').innerHTML = '';
  D.varianty.forEach((v, i) => el('varianty').appendChild(Slova.knopka('Вариант ' + (i + 1), () => vybratVariant(i), '')));
}
// slovoVerno: кодовое слово в поле верное
function slovoVerno() {
  return K.normSlovo(el('slovo').value) === K.normSlovo(T.slovo);
}
// nachat: проверить ФИ, вариант и слово — начать работу
function nachat() {
  var fio = el('fio').value.trim(), net = !fio ? 'Впиши фамилию и имя.' : vybranVariant === null ? 'Выбери вариант.' : !slovoVerno() ? 'Неверное кодовое слово.' : '';
  el('start-soobshchenie').textContent = net;
  if (!net) { S.nachato = true; S.fio = fio; S.variant = vybranVariant; sohranit(); location.reload(); }
}
// novayaSmena: следующий ученик — только с кодовым словом
function novayaSmena() {
  if (!slovoVerno()) el('start-soobshchenie').textContent = 'Начать заново можно только с кодовым словом учителя.';
  if (slovoVerno()) { steretListy(); S = Slova.zanovo(KL, novoe); location.reload(); }
}
// pokazatStart: до начала — поля; работа идёт — кто пишет и «Продолжить»
function pokazatStart() {
  el('start-pravila').innerHTML = ''; T.pravila.forEach(p => el('start-pravila').appendChild(sozdat('li', '', p)));
  el('start-vvod').hidden = S.nachato; el('start-idet').hidden = !S.nachato;
  el('start-kto').textContent = S.nachato ? S.fio + ', вариант ' + (S.variant + 1) : '';
  knopkiVariantov();
}

/* ---------- задача: рисунок и инструменты ---------- */
// RISUNKI: по номеру задачи — рисунок с инструментами модуля (можно править — instrumenty)
var RISUNKI = {
  1: (m, z, i) => G.pokazat(m, z, { klyuch: klyuchLista(1), instrumenty: i }),
  2: (m, z, i) => G.pokazat(m, z, { klyuch: klyuchLista(2), instrumenty: i }),
  3: (m, z, i) => G.pokazatDejkstru(m, z, { klyuch: klyuchLista(3), instrumenty: i, ris: 'tablica', strok: z.strok }),
  4: (m, z, i) => G.pokazatDerevo(m, z, { klyuch: klyuchLista(4), instrumenty: i })
};
// narisovat: рисунок задачи n; закрытая — без инструментов
function narisovat(n) {
  var m = el('ris-' + n);
  VID[n] = RISUNKI[n](m, K.ZADACHI[n].dannye(variant()), !zakryta(n));
  m.classList.toggle('zakryto', zakryta(n));
}
// pole: поле ввода с подписью; значение — в S.z[n][chto]
function pole(n, chto, podpis, shirina) {
  var p = sozdat('label', 'pole', podpis + ' '), inp = sozdat('input');
  inp.value = S.z[n][chto]; inp.style.width = shirina; inp.disabled = zakryta(n); inp.id = chto + '-' + n;
  inp.oninput = () => { S.z[n][chto] = inp.value; sohranit(); };
  p.appendChild(inp);
  return p;
}
// sostoyanie: строка «Попытка … из 3» или итог задачи
function sostoyanie(n) {
  var z = S.z[n];
  return z.reshena ? 'Решена: ' + z.ball + ' %' : z.popytki >= 3 ? 'Не решена: 0 %' : 'Попытка ' + (z.popytki + 1) + ' из 3';
}
// pravaya: условие, поля ответа, «Сдать задачу», сообщение, калькулятор
function pravaya(n, z) {
  var p = sozdat('div', 'prav'), t = T.zadachi[n], k = Slova.knopka('Сдать задачу', () => sdat(n), 'glav');
  p.appendChild(sozdat('p', 'uslovie', t.uslovie(z))); p.appendChild(sozdat('p', 'podskazka', t.kak(z)));
  if (n === 4) p.appendChild(pole(n, 'polsk', 'Польская запись:', '100%'));
  p.appendChild(pole(n, 'otvet', 'Ответ:', '6em'));
  k.disabled = zakryta(n); p.appendChild(k);
  p.appendChild(sozdat('p', 'sost', sostoyanie(n))); p.appendChild(sozdat('p', 'soobshchenie ' + (S.z[n].reshena ? 'da' : 'net'), S.z[n].soobshchenie));
  G.kalkulyator(p.appendChild(sozdat('div', 'kalk')));
  return p;
}
// postroitZadachu: экран задачи n — заголовок, рисунок слева, условие и ответ справа
function postroitZadachu(n) {
  var e = el('z' + n), z = K.ZADACHI[n].dannye(variant()), obertka = sozdat('div', 'zad z' + n), lev = sozdat('div', 'lev');
  e.innerHTML = ''; e.appendChild(sozdat('h2', '', T.zadachi[n].zagolovok));
  if (n === 4) lev.appendChild(sozdat('p', 'zapis', z.zapis));
  lev.appendChild(sozdat('div', 'risunok')).id = 'ris-' + n;
  obertka.appendChild(lev); obertka.appendChild(pravaya(n, z)); e.appendChild(obertka);
  narisovat(n);
}

/* ---------- сдача задачи ---------- */
// rabota: работа ученика по задаче n — отметки на рисунке и поля
function rabota(n) {
  return { sost: VID[n].sost, otvet: S.z[n].otvet, polsk: S.z[n].polsk };
}
// neudacha: неудачная попытка — сообщение по её номеру
function neudacha(n) {
  var z = S.z[n], s = T.soobshcheniya;
  z.soobshchenie = z.popytki === 1 ? s.neverno1 : z.popytki === 2 ? s.neverno2(K.mestoOshibki(n, variant(), rabota(n))) : s.neverno3;
}
// sdat: попытка по задаче n: верно — баллы по номеру попытки; неверно — сообщение
function sdat(n) {
  var z = S.z[n], pusto = !String(z.otvet).trim();
  if (zakryta(n)) return;
  if (!pusto) z.popytki++;
  if (!pusto && K.otvetVeren(n, variant(), rabota(n))) { z.reshena = true; z.ball = K.BALLY[z.popytki - 1]; z.soobshchenie = T.soobshcheniya.verno(z.popytki); }
  else if (!pusto) neudacha(n);
  if (pusto) z.soobshchenie = T.soobshcheniya.pustoj;
  sohranit(); postroitZadachu(n); postroitVkladki();
}

/* ---------- итог ---------- */
// strokaItoga: строка таблицы итога по задаче n
function strokaItoga(n) {
  var z = S.z[n], tr = sozdat('tr');
  [T.zadachi[n].zagolovok, String(z.popytki), z.reshena ? 'да' : 'нет', z.ball + ' %'].forEach(t => tr.appendChild(sozdat('td', '', t)));
  return tr;
}
// postroitItog: кто, вариант, таблица задач, сумма и отметка; кнопка «Завершить работу»
function postroitItog() {
  var t = el('itog-tablica');
  t.innerHTML = '<tr><th>Задача</th><th>Попыток</th><th>Решена</th><th>Баллы</th></tr>';
  NOMERA.forEach(n => t.appendChild(strokaItoga(n)));
  el('itog-kto').textContent = S.fio + ', вариант ' + (S.variant + 1);
  el('itog-summa').textContent = 'Сумма: ' + summa() + ' % из 400 %. Отметка: ' + K.otmetka(summa()) + (S.zaversheno ? '. Работа завершена.' : '');
  el('k-zavershit').hidden = S.zaversheno; el('k-tochno').hidden = true;
}
// zavershit: работа сдана — все задачи закрыты
function zavershit() {
  S.zaversheno = true; sohranit(); NOMERA.forEach(postroitZadachu); postroitVkladki(); postroitItog();
}

/* ---------- экраны ---------- */
// postroitVkladki: кнопки задач и итога; у задачи — её состояние
function postroitVkladki() {
  var v = el('vkladki');
  v.innerHTML = ''; v.hidden = !S.nachato;
  NOMERA.forEach(n => v.appendChild(Slova.knopka(n + (S.z[n].reshena ? ' ✓' : S.z[n].popytki >= 3 ? ' ✗' : ''), () => pokazatEkran('z' + n), '')));
  v.appendChild(Slova.knopka('Итог', () => pokazatEkran('itog'), ''));
  v.querySelectorAll('button').forEach((b, i) => b.classList.toggle('vybrana', EKRANY[i + 1].id === S.ekran));
}
// pokazatEkran: открыть экран; до начала работы — только заставка
function pokazatEkran(id) {
  S.ekran = S.nachato ? id : 'start'; sohranit(); Slova.pokazatOdin(Slova.idEkranov(EKRANY), S.ekran);
  if (S.ekran === 'itog') postroitItog();
  postroitVkladki(); window.scrollTo(0, 0);
}
// novaya: начальное состояние задачи
function novaya() {
  return { popytki: 0, reshena: false, ball: 0, soobshchenie: '', otvet: '', polsk: '' };
}
// novoe: начальное состояние работы
function novoe() {
  return { ekran: 'start', nachato: false, fio: '', variant: 0, z: { 1: novaya(), 2: novaya(), 3: novaya(), 4: novaya() }, zaversheno: false };
}
// steretListy: стереть рисунки всех вариантов
function steretListy() {
  try { Object.keys(localStorage).filter(k => k.indexOf(KL + '-v') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { S = S || null; }
}
// postroitVse: заставка; работа идёт — экраны задач
function postroitVse(s) {
  S = s; el('podzagolovok').textContent = T.podzagolovok; pokazatStart();
  if (S.nachato) NOMERA.forEach(postroitZadachu);
}
// knopki: кнопки заставки и итога
function knopki() {
  el('k-nachat').onclick = nachat; el('k-zanovo').onclick = novayaSmena; el('k-prodolzhit').onclick = () => pokazatEkran('z1');
  el('k-zavershit').onclick = () => { el('k-tochno').hidden = false; };
  el('k-tochno').onclick = zavershit;
}
S = Slova.zapustitPrilozhenie({
  klyuch: KL, nachalnoe: novoe, goditsya: s => !!s.ekran && !!s.z,
  postroit: postroitVse, knopki: knopki,
  menu: () => ({ ekrany: EKRANY, perejti: pokazatEkran, tekushchij: () => S.ekran }),
  pokazat: s => { S = s; pokazatEkran(s.ekran); }
});
})();
