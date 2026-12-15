/* ===== Конспект учителя: ход урока, баги, экраны, факты, ДРАКОН-ГРАФ — из tekst.js и bot.js =====
   Код по-фортовски. Одно знание — одно место: ответы бота считает bot.js. */
'use strict';
var T = window.TEKST;

/* Данные. Экраны: что делает группа и что должно получиться (для урока и приёмки). */
var DEJSTVIYA = {
  start: ['«Двое» / «Трое» → роли → «Начать смену».', 'Кнопка открывается после выбора состава.'],
  masterskaya: ['Фразы боту; гипотеза (ветка + текст) → блок → та же фраза; после 3 багов — ★ (4 ситуации клиента), в чат «завершить чат», «почему».', 'Схема меняется, широкая — прокручивается полосой рамки; «баги 3 / 3»; найденное ★ правило — новая ветка на схеме; ELIZA и «Дальше».'],
  uchenie: ['Сбор → разметка → «Обучить» → 3 цикла: проверка → доразметка фраз проверки → переобучение; 4 карточки этапов.', 'Циклы 3 → 3 → 4 из 5; в цикле 2 новый ярлык «узнать, свободно ли», в цикле 3 — «позвать человека»; последняя проверка «Позовите живого человека» → «позвать человека».'],
  final: ['Прочитать концовку группе.', 'Одна из трёх, с числами группы.']
};

// yachejki: строка таблицы из текстов (pre — моноширинный блок)
function yachejki(spisok, pre) {
  var tr = document.createElement('tr');
  spisok.forEach((t, i) => tr.appendChild(yachejka(t, pre && pre[i])));
  return tr;
}

// yachejka: ячейка с текстом или моноширинным блоком
function yachejka(tekst, pre) {
  var td = document.createElement('td'), u = pre ? document.createElement('pre') : td;
  if (pre) { u.className = 'shagi'; td.appendChild(u); }
  u.textContent = tekst;
  return td;
}

// minuty: «0–3», «3–9»… по длительностям этапов
function minuty() {
  var nachalo = 0, spisok = [];
  T.hodUroka.forEach((e) => { spisok.push(nachalo + '–' + (nachalo + e.min)); nachalo += e.min; });
  return spisok;
}

// tekstBloka: один блок строкой (▭ действие, ▷ вывод, ◇ вопрос)
function tekstBloka(sh) {
  var t = '◇ ' + sh.vopros + ' Да → записать; Нет → «занято»';
  if (typeof sh === 'string') { t = '▭ ' + sh; }
  else if (sh.vyvod) { t = '▷ ' + sh.vyvod; }
  return t;
}

// tekstBlokov: блоки варианта ветки строками
function tekstBlokov(v, id) {
  var stroki = T.vetki[v].varianty[id].shagi.map(tekstBloka);
  return stroki.join('\n');
}

// otvetBota: ответ бота на фразу при варианте ветки (молчание — «… молчит …»)
function otvetBota(v, id, fraza) {
  var B = window.Bot.novyjBot();
  B.vetki[v] = id;
  var otvet = window.Bot.otvetit(B, fraza).otvet || '… молчит …';
  return otvet;
}

// strokaBaga: ветка, блок с багом, фраза и ответ, верный блок и ответ
function strokaBaga(v) {
  var fraza = T.frazy.filter((f) => f.bag === v)[0].tekst;
  var tr = yachejki([T.imyaVetki[v], tekstBlokov(v, 'bag'), '«' + fraza + '» → ' + otvetBota(v, 'bag', fraza), tekstBlokov(v, 'verno') + '\n→ ' + otvetBota(v, 'verno', fraza)], [false, true, false, true]);
  return tr;
}

// tekstV: текст в элемент по id
function tekstV(id, tekst) {
  var u = document.getElementById(id);
  u.textContent = tekst;
  return u;
}

// spisok: пункты списка в элемент
function spisok(id, punkty) {
  var u = document.getElementById(id);
  punkty.forEach((p) => { var li = document.createElement('li'); li.textContent = p; u.appendChild(li); });
  return u;
}

// istochniki: ссылки на источники фактов
function istochniki() {
  var u = document.getElementById('istochniki');
  T.istochniki.forEach((s, i) => { var a = document.createElement('a'); a.href = s.adres; a.textContent = s.nazvanie; u.appendChild(document.createTextNode(i ? '; ' : '')); u.appendChild(a); });
  return u;
}

// zapolnitKonspekt: все таблицы и списки конспекта
function zapolnitKonspekt() {
  var m = minuty(), hod = document.getElementById('hod');
  T.hodUroka.forEach((e, i) => hod.appendChild(yachejki([m[i], e.chto + ' [' + e.ekran + ']', e.govorit])));
  ['zapis', 'cena', 'otmena'].forEach((v) => document.getElementById('bagi').appendChild(strokaBaga(v)));
  tekstV('chek', ['zapis', 'cena', 'otmena'].map((v, i) => (i + 1) + ') ' + T.chekList[v]).join(' '));
  T.ekrany.forEach((e) => document.getElementById('ekrany').appendChild(yachejki([e.nazvanie].concat(DEJSTVIYA[e.id]))));
  spisok('fakty', [T.fakty.robot, T.fakty.chatbot, T.fakty.eliza]);
  istochniki();
  if (window.Konspekt) { window.Konspekt.draw(document.getElementById('konspekt'), T.konspektGraf, { class: 9, width: 600, theme: 'bw' }); }
  window.Slova.knopkaPechati('pechat');
  return T;
}

zapolnitKonspekt();
