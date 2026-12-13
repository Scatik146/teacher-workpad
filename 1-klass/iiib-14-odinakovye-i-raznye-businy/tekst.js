/* Тексты урока ИИИБ-1-4, 1 класс, № 14 «Одинаковые и разные бусины» — один материал на два урока по 35 минут.
   Читают все страницы: slajdy.html, listy.html, konspekt-uchitelya.html (через businy.js).
   Решения учителя — ii-komanda komanda/chernoviki/teacher-workpad/2026-12-14-1-iiib-14-odinakovye-i-raznye-businy/sverka.md
   Образцы данных:
     бусина — строка «цвет-форма-размер»: "k-krug-b"; размер можно не писать — большая;
     вещь — имя из VESHCHI: "yabloko";
     условие — {c, f, r}: все названные признаки совпадают; {ili: [условие, условие]} — любое;
     строка слайда — текст или {schet, gde} | {formula: "summa", tekst, chasti} | {formula: "raznost", tekst, vse, chast}
       | {formula: "obedinenie"} | {formula: "ni"} | {slova: true, gde} | {zona: "oshibki"};
     окно листа — та же строка: подпись и клетка под число (ответ считает программа);
     слайд {shag, zadanie, kto, vid, zagolovok, predmety, stroki, …поля своего вида}. */
"use strict";
var TEKST = {
  tema: "Одинаковые и разные бусины",
  kurs: "ИИ и информационная безопасность, 1 класс (ИИИБ-1-4), урок 14",

  CVETA: {
    k: { imya: "красный", odna: "красная", mn: "красные", hex: "#e2403c" },
    s: { imya: "синий", odna: "синяя", mn: "синие", hex: "#2f6fe0" },
    zh: { imya: "жёлтый", odna: "жёлтая", mn: "жёлтые", hex: "#f4c20d" },
    z: { imya: "зелёный", odna: "зелёная", mn: "зелёные", hex: "#2fa24a" }
  },
  FORMY: { krug: { odna: "круглая", mn: "круглые" }, kvadrat: { odna: "квадратная", mn: "квадратные" }, treug: { odna: "треугольная", mn: "треугольные" } },
  RAZMERY: { b: { mn: "большие" }, m: { mn: "маленькие" } },
  PRIZNAKI: { c: "цвет", f: "форма", r: "размер" },
  KTO: { uchitel: "Показывает учитель", zhelayushchij: "К доске — желающий", list: "На листе" },

  /* Вещи шага 1: эмодзи и цвет. Яблоко бывает и красное, и зелёное — признак не вещь, а цвет. */
  VESHCHI: {
    yabloko: { e: "🍎", c: "k", imya: "яблоко" }, mashina: { e: "🚒", c: "k", imya: "пожарная машина" },
    roza: { e: "🌹", c: "k", imya: "роза" }, pomidor: { e: "🍅", c: "k", imya: "помидор" },
    klubnika: { e: "🍓", c: "k", imya: "клубника" }, banan: { e: "🍌", c: "zh", imya: "банан" },
    podsolnuh: { e: "🌻", c: "zh", imya: "подсолнух" }, cyplenok: { e: "🐤", c: "zh", imya: "цыплёнок" },
    limon: { e: "🍋", c: "zh", imya: "лимон" }, lyagushka: { e: "🐸", c: "z", imya: "лягушка" },
    ogurec: { e: "🥒", c: "z", imya: "огурец" }, elka: { e: "🌲", c: "z", imya: "ёлка" },
    brokkoli: { e: "🥦", c: "z", imya: "брокколи" }, yablokoZel: { e: "🍏", c: "z", imya: "зелёное яблоко" },
    kit: { e: "🐳", c: "s", imya: "кит" }, kepka: { e: "🧢", c: "s", imya: "кепка" }, dzhip: { e: "🚙", c: "s", imya: "машина" }
  },

  /* Слова счёта (учитель 13.12 17:56): один — один, два — пара, три и больше — куча, 12 — дюжина. */
  SLOVA_SCHETA: ["один", "пара", "куча"],

  /* Для быстрых — оборот листа (П-11). chisla: vsego, a, b, oba → ни в одном = vsego − (a + b − oba). */
  ZVEZDY: [
    { list: 1, tekst: "Придумай бусину, которая не попадёт ни в мешочек «красные», ни в мешочек «круглые». Нарисуй её." },
    { list: 1, tekst: "Нарисуй две бусины, у которых общий только размер." },
    { list: 2, tekst: "В мешочке дюжина бусин. Синих — 7, больших — 4, синих и больших — 3. Сколько бусин ни синих, ни больших?",
      chisla: { vsego: 12, a: 7, b: 4, oba: 3 } }
  ],

  /* Шаги — по словам учителя 13.12 17:53; «говорю» — простыми словами, «на минималках» (17:56). */
  SHAGI: [
    { shag: 1, ponyatie: "Признак", govoryu: "Признак — то, по чему мы узнаём вещь: какого она цвета, какой формы, какого размера. Один признак бывает у очень разных вещей: красные и яблоко, и пожарная машина." },
    { shag: 2, ponyatie: "Множество", govoryu: "Множество — все вещи, у которых есть общий признак; хватает одного. Одинаковые бусины — когда совпадают все признаки. Счёт: один, пара, куча; 12 — дюжина; до 12 — на фалангах одной руки." },
    { shag: 3, ponyatie: "Несколько признаков — разные множества", govoryu: "Бусины те же, а признак другой — и множества другие: по цвету одни, по форме другие." },
    { shag: 4, ponyatie: "Бусина сразу в двух множествах", govoryu: "Одна бусина может быть сразу в двух множествах: красная круглая — и в «красных», и в «круглых»." },
    { shag: 5, ponyatie: "Круги и пересечение", govoryu: "Нарисуем множества кругами. Где круги встречаются — пересечение: бусины и из одного, и из другого множества. Вне кругов — ни то, ни другое." },
    { shag: 6, ponyatie: "Объединение", govoryu: "Все бусины в кругах вместе — объединение. Считаем: в одном круге + в другом − в обоих, потому что их мы посчитали два раза." }
  ],

  SLAJDY: [
    /* Шаг 1. У вещей есть признак; один признак бывает у очень разных вещей. */
    { shag: 1, zadanie: "1.1", kto: "uchitel", vid: "otmetit", zagolovok: "Что общего у этих вещей?",
      predmety: ["yabloko", "mashina", "roza", "pomidor", "k-krug"],
      stroki: ["Все красные!", "Цвет — это признак. Признак — то, по чему мы узнаём вещь: какого она цвета, какой формы, какого размера.",
        { priznaki: true }, { schet: "Красных вещей", gde: { c: "k" } }] },
    { shag: 1, zadanie: "1.2", kto: "zhelayushchij", vid: "otmetit", zagolovok: "Покажи все жёлтые вещи",
      predmety: ["banan", "yabloko", "lyagushka", "podsolnuh", "mashina", "ogurec", "limon", "klubnika", "cyplenok"],
      stroki: [{ schet: "Жёлтых", gde: { c: "zh" } }, { schet: "Красных", gde: { c: "k" } }, { schet: "Зелёных", gde: { c: "z" } },
        { formula: "summa", tekst: "Всего вещей", chasti: [{ c: "zh" }, { c: "k" }, { c: "z" }] }] },
    { shag: 1, zadanie: "1.3", kto: "list", vid: "otmetit", zagolovok: "Обведи все зелёные вещи. Сколько их?",
      predmety: ["lyagushka", "pomidor", "elka", "kit", "ogurec", "limon", "kepka", "yablokoZel", "podsolnuh", "dzhip", "brokkoli"],
      stroki: ["Зелёное яблоко — тоже зелёное: смотрим на цвет, а не на то, что это за вещь.", { schet: "Зелёных", gde: { c: "z" } }],
      okna: [{ schet: "Сколько?", gde: { c: "z" } }] },
    { shag: 1, zadanie: "1.4", kto: "list", vid: "vybor", zagolovok: "Что у них общего? Обведи значок признака",
      ryady: [["banan", "podsolnuh", "cyplenok", "limon"], ["k-treug-b", "s-treug-m", "zh-treug-b", "z-treug-m"], ["s-krug-b", "s-kvadrat-m", "s-treug-b"]],
      stroki: [{ otvetVybora: true }] },

    /* Шаг 2. Множество — набор, у которого есть хотя бы один общий признак. Счёт: один, пара, куча, дюжина. */
    { shag: 2, zadanie: null, kto: "uchitel", vid: "ruka", zagolovok: "Считаем до 12 на одной руке",
      stroki: ["Левая рука, ладонь к себе. Большой палец считает косточки — фаланги — на остальных пальцах, сверху вниз: мизинец 1, 2, 3, дальше безымянный.",
        "4 пальца, на каждом 3 фаланги: 4 × 3 = 12.",
        "1 — один. 2 — пара. 3 и больше — уже куча. 12 — дюжина."] },
    { shag: 2, zadanie: "2.1", kto: "uchitel", vid: "meshochki", zagolovok: "Соберём в мешочек все красные бусины",
      predmety: ["k-krug", "s-kvadrat", "k-treug", "zh-krug", "k-kvadrat", "z-treug", "s-krug", "k-krug", "zh-kvadrat", "z-krug", "s-treug", "zh-treug"],
      meshochki: [{ c: "k" }],
      stroki: ["Сколько бусин в куче? 12 — дюжина.", "Множество — это все вещи, у которых есть общий признак. В мешочке — множество красных бусин.",
        { schet: "Красных", gde: { c: "k" } },
        "Две красные круглые бусины — одинаковые: у них совпадают все признаки.",
        "Красная круглая и красная треугольная — разные, но обе в мешочке: хватает одного общего признака."] },
    { shag: 2, zadanie: "2.2", kto: "zhelayushchij", vid: "meshochki", zagolovok: "Собери в мешочек все квадратные бусины",
      predmety: ["s-kvadrat", "k-krug", "zh-kvadrat", "z-treug", "s-krug", "k-kvadrat", "zh-treug", "z-krug", "s-treug", "k-treug"],
      meshochki: [{ f: "kvadrat" }],
      stroki: [{ schet: "Квадратных", gde: { f: "kvadrat" } }, { slova: true, gde: { f: "kvadrat" } },
        { schet: "Треугольных", gde: { f: "treug" } }, { schet: "Круглых", gde: { f: "krug" } }] },
    { shag: 2, zadanie: "2.3", kto: "list", vid: "otmetit", zagolovok: "Обведи все синие бусины. Один, пара или куча?",
      predmety: ["s-krug", "k-kvadrat", "s-treug", "zh-krug", "z-kvadrat", "k-treug", "zh-treug", "z-krug", "k-krug"],
      stroki: [{ schet: "Синих", gde: { c: "s" } }, { slova: true, gde: { c: "s" } }],
      okna: [{ schet: "Сколько?", gde: { c: "s" } }, { slova: true, gde: { c: "s" } }] },
    { shag: 2, zadanie: "2.4", kto: "list", vid: "pary", zagolovok: "Одинаковые? Обведи «=». Нет — обведи значок общего признака",
      pary: [["k-krug", "k-krug"], ["s-kvadrat-b", "s-treug-m"], ["zh-treug-b", "z-treug-m"], ["zh-krug-m", "s-kvadrat-m"]],
      stroki: [{ otvetPar: true }] },

    /* Шаг 3. Признаков может быть несколько — это разные множества. Счёт: пересчёт, сложение. */
    { shag: 3, zadanie: "3.1", kto: "uchitel", vid: "gruppy", zagolovok: "Одни и те же бусины — разные множества",
      predmety: ["k-krug", "s-treug", "zh-kvadrat", "s-krug", "zh-treug", "k-kvadrat", "zh-krug", "k-treug", "s-kvadrat"],
      razbivki: ["c", "f"],
      stroki: ["По цвету — три множества.", "По форме — три других множества.", "Признак другой — и множества другие.",
        { formula: "summa", tekst: "По цвету", chasti: [{ c: "k" }, { c: "s" }, { c: "zh" }] },
        { formula: "summa", tekst: "По форме", chasti: [{ f: "krug" }, { f: "kvadrat" }, { f: "treug" }] }] },
    { shag: 3, zadanie: "3.2", kto: "zhelayushchij", vid: "meshochki", zagolovok: "Разложи бусины по размеру",
      predmety: ["k-krug-b", "s-treug-m", "zh-kvadrat-b", "z-krug-m", "s-kvadrat-b", "k-treug-b", "zh-krug-m", "z-treug-b", "k-kvadrat-m", "s-krug-b"],
      meshochki: [{ r: "b" }, { r: "m" }],
      stroki: [{ schet: "Больших", gde: { r: "b" } }, { schet: "Маленьких", gde: { r: "m" } },
        { formula: "summa", tekst: "Всего", chasti: [{ r: "b" }, { r: "m" }] }] },
    { shag: 3, zadanie: "3.3", kto: "list", vid: "otmetit", zagolovok: "Посчитай по цвету и по форме",
      predmety: ["k-krug", "k-kvadrat", "s-krug", "k-krug", "s-kvadrat", "k-kvadrat", "k-krug", "s-kvadrat"],
      stroki: [{ formula: "summa", tekst: "По цвету", chasti: [{ c: "k" }, { c: "s" }] },
        { formula: "summa", tekst: "По форме", chasti: [{ f: "krug" }, { f: "kvadrat" }] }, "Всего — одинаково: бусины те же."],
      okna: [{ schet: "Красных", gde: { c: "k" } }, { schet: "Синих", gde: { c: "s" } }, { formula: "summa", tekst: "Всего", chasti: [{ c: "k" }, { c: "s" }] },
        { schet: "Круглых", gde: { f: "krug" } }, { schet: "Квадратных", gde: { f: "kvadrat" } }, { formula: "summa", tekst: "Всего", chasti: [{ f: "krug" }, { f: "kvadrat" }] }] },
    { shag: 3, zadanie: "3.4", kto: "list", vid: "razlozheno", zagolovok: "Как Говорун разложил бусины? Обведи значок признака",
      nabory: [[["k-krug", "s-krug", "z-krug"], ["k-treug", "zh-treug"]],
        [["k-krug-b", "s-treug-b", "zh-kvadrat-b"], ["z-krug-m", "k-treug-m", "s-kvadrat-m", "zh-krug-m"]]],
      stroki: [{ otvetNaborov: true }] },

    /* Шаг 4 (урок 2). Одни и те же бусины могут быть и в одном, и в другом множестве. Счёт: сложение, вычитание. */
    { shag: 4, zadanie: "4.1", kto: "uchitel", vid: "meshochki", zagolovok: "Мешочек «красные» и мешочек «круглые»",
      predmety: ["k-krug", "k-kvadrat", "s-krug", "k-treug", "zh-krug", "k-krug", "z-kvadrat"],
      meshochki: [{ c: "k" }, { f: "krug" }],
      stroki: ["Красная круглая — куда её? Ей нужно в оба мешочка!", "Одна бусина может быть сразу в двух множествах.",
        { schet: "И красных, и круглых", gde: { c: "k", f: "krug" } }] },
    { shag: 4, zadanie: "4.2", kto: "zhelayushchij", vid: "otmetit", zagolovok: "Покажи бусины, которые и синие, и квадратные",
      predmety: ["s-kvadrat", "s-krug", "k-kvadrat", "s-kvadrat", "zh-kvadrat", "s-treug", "s-kvadrat", "z-krug", "k-treug", "zh-krug"],
      stroki: [{ schet: "И синих, и квадратных", gde: { c: "s", f: "kvadrat" } }, { schet: "Синих", gde: { c: "s" } },
        { formula: "raznost", tekst: "Синих, но не квадратных", vse: { c: "s" }, chast: { c: "s", f: "kvadrat" } }] },
    { shag: 4, zadanie: "4.3", kto: "list", vid: "otmetit", zagolovok: "Обведи бусины, которые и жёлтые, и большие",
      predmety: ["zh-krug-b", "zh-treug-m", "k-krug-b", "zh-kvadrat-b", "s-krug-m", "zh-krug-m", "z-treug-b", "zh-treug-b", "k-kvadrat-m"],
      stroki: [{ schet: "И жёлтых, и больших", gde: { c: "zh", r: "b" } }, { schet: "Жёлтых", gde: { c: "zh" } },
        { formula: "raznost", tekst: "Жёлтых маленьких", vse: { c: "zh" }, chast: { c: "zh", r: "b" } }],
      okna: [{ schet: "И жёлтых, и больших", gde: { c: "zh", r: "b" } }, { schet: "Жёлтых всего", gde: { c: "zh" } },
        { formula: "raznost", tekst: "Жёлтых маленьких", vse: { c: "zh" }, chast: { c: "zh", r: "b" } }] },
    { shag: 4, zadanie: "4.4", kto: "list", vid: "tablica", zagolovok: "В какой мешочек? Можно поставить две галочки!",
      predmety: ["k-treug", "s-treug", "k-krug", "zh-kvadrat", "k-treug", "z-treug", "k-kvadrat", "s-krug"],
      meshochki: [{ c: "k" }, { f: "treug" }],
      stroki: [{ otvetTablicy: true }, { schet: "В оба мешочка", gde: { c: "k", f: "treug" } }, { formula: "ni" }],
      okna: [{ schet: "В оба мешочка", gde: { c: "k", f: "treug" } }, { formula: "ni" }] },

    /* Шаг 5. Круги вместо мешочков: общая часть — пересечение. */
    { shag: 5, zadanie: "5.1", kto: "uchitel", vid: "krugi", zagolovok: "Вместо мешочков — два круга",
      predmety: ["k-krug", "k-kvadrat", "s-krug", "k-treug", "zh-krug", "k-krug", "z-kvadrat"],
      l: { c: "k" }, p: { f: "krug" }, start: "vne",
      stroki: ["Левый круг — красные, правый — круглые.", "Красная круглая — туда, где круги встречаются.",
        "Общая часть кругов — пересечение: тут бусины и красные, и круглые.", "Зелёная квадратная — вне кругов: ни красная, ни круглая.",
        { schet: "В пересечении", gde: { c: "k", f: "krug" } }] },
    { shag: 5, zadanie: "5.2", kto: "zhelayushchij", vid: "krugi", zagolovok: "Говорун разложил бусины и ошибся. Найди ошибки",
      predmety: ["s-treug", "s-krug", "k-treug", "s-kvadrat", "zh-treug", "z-krug", "s-treug"],
      l: { c: "s" }, p: { f: "treug" }, start: ["oba", "l", "p", "p", "vne", "vne", "oba"],
      stroki: [{ zona: "oshibki" }] },
    { shag: 5, zadanie: "5.3", kto: "list", vid: "krugi", zagolovok: "Соедини каждую бусину линией с её местом в кругах",
      predmety: ["zh-kvadrat", "zh-krug", "k-kvadrat", "zh-treug", "s-kvadrat", "zh-kvadrat", "z-krug", "k-treug"],
      l: { c: "zh" }, p: { f: "kvadrat" }, start: "verno", nizom: true,
      stroki: [{ zona: "spisok" }, { schet: "В пересечении", gde: { c: "zh", f: "kvadrat" } }],
      okna: [{ schet: "В пересечении", gde: { c: "zh", f: "kvadrat" } }] },
    { shag: 5, zadanie: "5.4", kto: "list", vid: "krugi", zagolovok: "Какие это круги? Обведи значки. Посчитай",
      predmety: ["z-krug-b", "z-treug-m", "k-krug-m", "z-kvadrat-b", "s-treug-m", "z-krug-m", "zh-kvadrat-b", "k-treug-b", "s-krug-m"],
      l: { c: "z" }, p: { r: "m" }, start: "verno", bezPodpisej: true,
      stroki: ["Левый круг — зелёные (признак — цвет), правый — маленькие (признак — размер).",
        { schet: "В левом круге всего", gde: { c: "z" } }, { schet: "В правом круге всего", gde: { r: "m" } },
        { schet: "В пересечении", gde: { c: "z", r: "m" } }, { formula: "ni" }],
      okna: [{ schet: "В левом круге всего", gde: { c: "z" } }, { schet: "В правом всего", gde: { r: "m" } },
        { schet: "В пересечении", gde: { c: "z", r: "m" } }, { formula: "ni" }] },

    /* Шаг 6. На тех же кругах — общее название всей совокупности: объединение. Всего = в одном + в другом − в обоих. */
    { shag: 6, zadanie: "6.1", kto: "uchitel", vid: "krugi", zagolovok: "Все бусины в кругах вместе — объединение",
      predmety: ["k-krug", "k-kvadrat", "s-krug", "k-treug", "zh-krug", "k-krug", "z-kvadrat"],
      l: { c: "k" }, p: { f: "krug" }, start: "verno", obedinenie: true,
      stroki: ["Объединение — все бусины, которые красные или круглые.",
        { schet: "Красных", gde: { c: "k" } }, { schet: "Круглых", gde: { f: "krug" } },
        "А в кругах бусин меньше: красные круглые мы посчитали два раза.", { formula: "obedinenie" }, { formula: "ni" }] },
    { shag: 6, zadanie: "6.2", kto: "zhelayushchij", vid: "krugi", zagolovok: "Сколько бусин в объединении? Покажи каждую",
      predmety: ["s-krug-b", "s-treug-m", "s-kvadrat-m", "k-krug-b", "zh-treug-b", "z-kvadrat-b", "s-kvadrat-b", "k-treug-m", "zh-krug-m"],
      l: { c: "s" }, p: { r: "b" }, start: "verno", obedinenie: true, otmechat: true,
      stroki: [{ schet: "Синих", gde: { c: "s" } }, { schet: "Больших", gde: { r: "b" } },
        { schet: "И синих, и больших", gde: { c: "s", r: "b" } }, { formula: "obedinenie" }] },
    { shag: 6, zadanie: "6.3", kto: "list", vid: "krugi", zagolovok: "Посчитай и заполни клетки",
      predmety: ["k-treug", "k-krug", "k-kvadrat", "s-treug", "zh-treug", "k-treug", "z-krug", "s-kvadrat", "z-treug"],
      l: { c: "k" }, p: { f: "treug" }, start: "verno",
      stroki: [{ schet: "Красных", gde: { c: "k" } }, { schet: "Треугольных", gde: { f: "treug" } },
        { schet: "В пересечении", gde: { c: "k", f: "treug" } }, { formula: "obedinenie" }],
      okna: [{ schet: "Красных", gde: { c: "k" } }, { schet: "Треугольных", gde: { f: "treug" } },
        { schet: "В пересечении", gde: { c: "k", f: "treug" } }, { formula: "obedinenie" }] },
    { shag: 6, zadanie: "6.4", kto: "list", vid: "zadacha", zagolovok: "Задача про дюжину бусин",
      tekst: "В мешочке дюжина бусин. Красных — 5, круглых — 6, красных и круглых — 2. Сколько бусин ни красных, ни круглых?",
      chisla: { vsego: 12, a: 5, b: 6, oba: 2 },
      stroki: ["Нарисуй точками в кругах: сначала пересечение, потом остальное.", { formula: "zadacha" }],
      okna: [{ formula: "zadacha" }] }
  ]
};
