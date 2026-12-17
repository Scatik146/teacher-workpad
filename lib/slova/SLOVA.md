# Общие слова приложений — читать перед тем, как писать код урока

Одно знание — одно место (правило очень осторожного человека ОЧ-10). Если слово уже есть здесь, урок берёт его, а не пишет заново. Новое слово пишем только тогда, когда готовое не подходит, и в отчёте объясняем почему.

Атомы словаря Форто-Пролога — ii-komanda `slovar/0001-realnost/kandidaty/` (номер в таблице). Все слова уроков 22–23.11 со слоями и составом — ii-komanda `komanda/chernoviki/teacher-workpad/razbor-23-11/slova-23-11.md`.

## Подключение (из папки урока)

```html
<script src="../../lib/menu-ekranov/menu-ekranov.js"></script>
<script src="../../lib/slova/slova.js"></script>
<!-- если нужен Говорун: -->
<link rel="stylesheet" href="../../lib/slova/govorun.css">
<script src="../../lib/slova/govorun.js"></script>
```

## `slova.js` — объект `Slova`

| слово | атом | что делает |
|---|---|---|
| `el(id)` | 9169 | элемент страницы по id (нет — null) |
| `sozdat(teg, klass, tekst)` | 9170 | новый элемент с классом и текстом; текст `0` и `''` тоже ставится |
| `sohranit(klyuch, S)` | 9171 | записать состояние в localStorage; памяти нет — урок идёт дальше |
| `prochitat(klyuch)` | 9172 | сохранённое состояние или null |
| `zagruzit(klyuch, nachalnoe, goditsya?)` | 9173 | новое состояние, поверх — сохранённое, если оно годится |
| `tekushchijEkran(S)` | 9174 | id открытого экрана (`S.ekran`) |
| `pokazatOdin(idEkranov, id, klass?)` | 9175 | показать один экран, остальные спрятать (`hidden` или класс) |
| `knopkaPechati(id)` | 9176 | кнопка печатает страницу |
| `podklyuchitMenu(nastrojki)` | 9177 | меню Ctrl+Alt+M, если модуль загружен |
| `narisovatKonspekt(id, tekst, klass, shirina)` | 9178 | конспект ДРАКОН-ГРАФ, если библиотека загружена |
| `zapustitPrilozhenie(n)` | 9179 | шаблон запуска: загрузить → построить → кнопки → меню → показать |

**Скелет 29.11** — пять групп; сверка тел копий в уроках 22–29.11 (омонимы отделены) — ii-komanda `komanda/chernoviki/teacher-workpad/razbor-29-11/sverka-skeleta.md`.

| группа | слово | атом | что делает |
|---|---|---|---|
| элемент | `knopka(tekst, dejstvie, klass)` | 9522 | кнопка с надписью и классом; щелчок — действие |
| прогресс | `zanovo(klyuch, nachalnoe)` | 9523 | начать с начала: новое состояние записать в память и отдать уроку |
| экраны | `idEkranov(ekrany)` | 9524 | id экранов из списка `[{id, nazvanie}]` |
| экраны | `knopkaDalshe(tekst, mozhno, perejti)` | 9525 | блок `div.dalshe` с кнопкой `.glav`; нельзя — кнопка выключена |
| меню и клавиши | `napravlenieKlavishi(e)` | 9526 | куда листать: →, PageDown, пробел — 1; ←, PageUp — −1; иначе 0 |
| меню и клавиши | `spisokSlajdov(slajdy)` | 9527 | слайды `[{zagolovok}]` → пункты меню `{id: '0', nazvanie: '1. …'}` |
| голос | `napisat(id, tekst, kak)` | 9528 | реплика в элемент по id; `kak` — `{pokazat: true, golos: false, vstryahnut: false}` (по умолчанию — только текст). `golos` — русский голос браузера; голоса нет — текст на экран, даже при `pokazat: false`. Элемента нет — не показано. Малышам: `{golos: true, vstryahnut: true}`; только озвучка: `{pokazat: false, golos: true}` (учитель 29.11). Список голосов slova.js просит сам при загрузке: браузер (Яндекс Браузер, проверено 29.11) отдаёт его не сразу. Говорящая птица — `Govorun` |

Шаблон: урок заполняет только свои места.

```js
var S = Slova.zapustitPrilozhenie({
  klyuch: 'urok-cvet-1', nachalnoe: novoeSostoyanie, goditsya: function (s) { return !!s.ekran; },
  postroit: postroitVse, knopki: privyazatKnopki,
  menu: function (S) { return { ekrany: EKRANY, perejti: pokazatEkran, tekushchij: function () { return Slova.tekushchijEkran(S); } }; },
  pokazat: function (S) { pokazatEkran(S.ekran); }
});
```

## `govorun.js` — объект `Govorun` (атомы 9158–9168)

`Govorun.podklyuchit()`, `Govorun.skazat(tekst, posle)`, `Govorun.povtorit()`, `Govorun.radost()`. Разметка строки — в шапке `govorun.js`. Голос — синтез браузера ru-RU; голоса нет — только текст.

## `lib/nejron/` — объект `Nejron` (формальный нейрон, атомы 9439–9460)

Буквы 3×3, сумма S, порог, правило Розенблатта, обучение по кругам, кучки без разметки, сетка и веса на экране. Список — `lib/nejron/README.md`. Разобрано из «Нейрон-калькулятора» (7 и 9 кл.), первый урок — 10 кл. `iiib-11-mashinnoe-obuchenie`.

## `lib/prog-urok/` — шаблон уроков программирования (задание 048, 04.12)

Приложение, раздатка, прогон Python (`PythonProgon`: `zapustit`, `progon`, `sovpalo`, `slova`) и стиль — одни на все уроки программирования; урок даёт только данные (`tools/sobrat-prog-urok.py`) и, если нужно, особый тип задачи (`window.ProgUrokTipy`). Порядок и формат — `lib/prog-urok/README.md`.

## Кандидаты в общие слова (взять в `lib/`, когда встретятся во втором уроке — ОЧ-09)

- **Задания:** `zadanieNabor` + `proveritNabor` + `normalizovat` (ввод ответа: без пробелов, заглавными, ё как е); `zadanieVybor` + `proveritVybor` (выбор варианта); `cepochka` (следующее задание открывается, когда решено предыдущее). Всё во «Вратах», 7 кл.
- **Подсказки:** `podskazkaSCenoj`, `knopkaPodskazki` (подсказка за искру) — «Врата»; второй урок — 8 кл. «Экспертное многоборье» (`pokazatPodskazku`, `podskazkaObratnoj`: лестница подсказок за −1 очко, 25.11). Условие ОЧ-09 выполнено — выносить в `lib/` отдельной задачей с тестом, сначала сверить поведение (искра ↔ очко).
- **Колода слайдов:** `pokazatSlajd`/`perejti`, `listat`, `perejtiPoId` — в «Цвете», «Вратах», РПЗ-13 (разное устройство; сверить поведение перед выносом). Клавиши и список для меню вынесены 29.11 (`napravlenieKlavishi`, `spisokSlajdov`).
- **Мелочи:** `kopiya` (независимая копия), `formatDaty`, `soobshchit` (надпись на 3 секунды), `skopirovat` + `kopirovatZapasnoj` (буфер обмена и при file://) — «Шапка урока»; `sluchajnoe`, `migat` — «Цвет»; `peremeshat` (перемешать список) — «Водопровод» (`shuffle`) и «Почини робота» (`linii.js`) — второй урок есть, выносить с тестом; `pokazatBlok` (докрутить до блока) — «Врата».
- **Чат по сценам** (второй урок есть, 11.12 — выносить с тестом): `dostavitPoOdnoj`, `doslat`, `sleduyushchaya`, `poslePauzy`, `zavershitDostavku`, `pauza` — 6 кл. `iiib-13-fishing` и 7 кл. `iiib-13-vzlom-vo-vzlome` (во втором добавлено `ostanovit` — бросить очередь при уходе с экрана, и темп в данных `TEMP`).
- **Элементы:** `polozhit` (новый элемент сразу внутрь родителя) — 6 кл. `iiib-15`, 7 кл. `iiib-13` (слайды и листы); `peremeshat` теперь и в двух чатах. 18.12: обе — и в 7 кл. `iiib-14-osint-podarok` (`terminal.js`; `peremeshat(n)` там даёт номера 0..n−1 — сверить тело перед выносом). Там же новые: `pechatat` (печать по буквам, щелчок — целиком, пауза перед вводом), `podstavit` (шаблон «{имя}»), `skachat` (текст файлом, П-22) — ждут второго урока.
- **Время урока:** `Vremya.raspisanie` (начало и минуты этапов → часы на доску и в конспект) — 7 кл. `iiib-13`; ждёт второго урока.
- **Древнее письмо:** `perevesti`, `shifr`, `znakNadpisi` — «Врата»; знаки анбура — ещё и в календаре (ОЧ-10: одно место — после банка фактов, задание 044).
- **Поля формы:** `spisokVyborov`, `stroka`, `abzac`, `nomerSpisok`, `galochki`, шаблоны формы — «Шапка урока».
- **Карта клавиатуры** (второй урок есть — выносить с тестом): `nomerMemoslova`, `klavishaKarty`, `ryadKarty`, `nizhnijRyad`, `legendaMemoslov` + данные `RYADY`, `LATINICA`, `MEMOSLOVA` — 2 кл. уроки 11 (`listy.js`, оборот раздатки) и 12 (`listy.js`, оборот листа), 29.11.

## Правила для `lib/slova/`

- Слово сюда — только встретившееся в ≥ 2 уроках (ОЧ-09) и только с тестом в `test.cjs` (ОЧ-04: ошибка в общем слове ломает все уроки).
- Опубликованные уроки не переписываем: копии в них остаются, переводим урок на `lib/` при его правке (ОЧ-Б8, ОЧ-11). Старые копии: «Цвет», «Врата», 2 кл. «Создать текстовый документ».
- Меняешь слово — прогони `node lib/slova/test.cjs` и уроки, которые его подключают (`grep -rl "lib/slova" --include=*.html .`).
