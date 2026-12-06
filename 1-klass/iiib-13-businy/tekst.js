/* ===== Урок «Бусины» (ИИИБ, 1 класс, № 13): «Ночная нить» — все тексты и задания =====
   Читает приложение (index.html). Код по-прологовски: только данные.
   Сверка: ii-komanda komanda/chernoviki/teacher-workpad/2026-12-07-1-iiib-13-businy/sverka.md
   Скрытая цель — клавиатура: цвет бусины = мемослово (2 кл., уроки 11–12), на бирке бусины — буква её мемослова.
   Формы — круг, квадрат, треугольник; белых бусин нет (словарь учебника Рудченко). */
window.TEKST = {
  nazvanie: 'Ночная нить',
  klyuch: 'urok-iiib-1-13-businy-v1',

  /* Цвета бусин: один цвет — одно мемослово. Синего нет: синий — служебный цвет интерфейса. */
  cveta: [
    { id: 'jcuken', slovo: 'ЙЦУКЕН', cvet: '#ff4d5e', kakuyu: 'красную', kakie: 'красные' },
    { id: 'gshch', slovo: 'ГШЩЗХЪ', cvet: '#ff9a2e', kakuyu: 'оранжевую', kakie: 'оранжевые' },
    { id: 'fyva', slovo: 'ФЫВА', cvet: '#ffd23f', kakuyu: 'жёлтую', kakie: 'жёлтые' },
    { id: 'prol', slovo: 'ПРОЛ', cvet: '#3dff7a', kakuyu: 'зелёную', kakie: 'зелёные' },
    { id: 'dzhe', slovo: 'ДЖЭ', cvet: '#29d3ff', kakuyu: 'голубую', kakie: 'голубые' },
    { id: 'mitya', slovo: 'МИТЬЯ', cvet: '#a46bff', kakuyu: 'фиолетовую', kakie: 'фиолетовые' },
    { id: 'chyubs', slovo: 'ЧЮБС', cvet: '#ff3fb0', kakuyu: 'розовую', kakie: 'розовые' }
  ],
  formy: [
    { id: 'krug', kakuyu: 'круглую' },
    { id: 'kvadrat', kakuyu: 'квадратную' },
    { id: 'treug', kakuyu: 'треугольную' }
  ],
  /* Бусины, которых у нас не бывает (экран «Ловушка», П-16): cvet 'belyj' или чужая форма. */
  vydumki: [
    { cvet: 'belyj', forma: 'krug', pochemu: 'белых бусин у нас не бывает' },
    { cvet: 'belyj', forma: 'kvadrat', pochemu: 'белых бусин у нас не бывает' },
    { cvet: 'fyva', forma: 'zvezda', pochemu: 'бусин-звёздочек у нас не бывает' },
    { cvet: 'jcuken', forma: 'serdce', pochemu: 'бусин-сердечек у нас не бывает' },
    { cvet: 'prol', forma: 'zvezda', pochemu: 'бусин-звёздочек у нас не бывает' },
    { cvet: 'belyj', forma: 'treug', pochemu: 'белых бусин у нас не бывает' }
  ],
  belyj: '#f4f7ff',

  /* Клавиша → русская буква (по месту клавиши: работает и при английской раскладке). */
  klavishi: {
    KeyQ: 'й', KeyW: 'ц', KeyE: 'у', KeyR: 'к', KeyT: 'е', KeyY: 'н', KeyU: 'г', KeyI: 'ш', KeyO: 'щ', KeyP: 'з', BracketLeft: 'х', BracketRight: 'ъ',
    KeyA: 'ф', KeyS: 'ы', KeyD: 'в', KeyF: 'а', KeyG: 'п', KeyH: 'р', KeyJ: 'о', KeyK: 'л', KeyL: 'д', Semicolon: 'ж', Quote: 'э',
    KeyZ: 'я', KeyX: 'ч', KeyC: 'с', KeyV: 'м', KeyB: 'и', KeyN: 'т', KeyM: 'ь', Comma: 'б', Period: 'ю'
  },

  /* Экраны по порядку урока; tip — какой модуль играет экран. */
  ekrany: [
    { id: 'zastavka', nazvanie: 'Заставка' },
    { id: 'kakaya', nazvanie: '1. Какая это бусина?', tip: 'Kakaya' },
    { id: 'odinakovye', nazvanie: '2. Найди одинаковые', tip: 'Kakaya' },
    { id: 'ryad', nazvanie: '3. Продолжи ряд', tip: 'Ryad' },
    { id: 'lovushka', nazvanie: '4. Ловушка', tip: 'Lovushka' },
    { id: 'zapis', nazvanie: '5. Узор-запись', tip: 'Ryad' },
    { id: 'final', nazvanie: 'Нить связана' },
    { id: 'master', nazvanie: '★ Мастер бусин', tip: 'Ryad' }
  ],

  /* Экран 1. migaet — бусины мигают, нажми их буквы по порядку (как «Саймон»); opisanie — найди по описанию. */
  kakaya: {
    zadaniya: [
      { tip: 'migaet', pole: 6, dlina: 2 },
      { tip: 'opisanie', pole: 6, skolko: 1 },
      { tip: 'migaet', pole: 7, dlina: 3 },
      { tip: 'opisanie', pole: 8, skolko: 2 },
      { tip: 'migaet', pole: 8, dlina: 4 },
      { tip: 'opisanie', pole: 9, skolko: 3 }
    ],
    migaet: 'Смотри, какие бусины мигнут. Потом нажми их буквы — по порядку.',
    opisanie: 'Найди {opisanie} бусину. Нажми её букву.',
    neverno: 'Это другая бусина. Посмотри ещё.',
    migaetNeverno: 'Не та. Смотри ещё раз!',
    podskazka: 'Буква — на бирке под бусиной. Найди её на клавиатуре.',
    gotovo: 'Первый кусок нити собран!'
  },

  /* Экран 2. para / troe — найди одинаковые (цвет и форма совпадают); tretya — сделай третью такую же. */
  odinakovye: {
    zadaniya: [
      { tip: 'para', pole: 8, skolko: 2 },
      { tip: 'para', pole: 9, skolko: 2 },
      { tip: 'tretya' },
      { tip: 'troe', pole: 10, skolko: 3 },
      { tip: 'tretya' },
      { tip: 'troe', pole: 12, skolko: 3 }
    ],
    para: 'Две бусины одинаковые: цвет и форма совпадают. Найди их и нажми их буквы.',
    troe: 'Тут три одинаковые бусины. Найди все три.',
    tretya: 'Сделай третью такую же. Перетащи мышкой нужную краску на серую бусину — или нажми букву краски.',
    neverno: 'Эта бусина не такая. Сравни цвет и форму.',
    nevernoKraska: 'Не та краска. Посмотри на две бусины рядом.',
    podskazka: 'Одинаковые — это когда совпадает и цвет, и форма.',
    gotovo: 'Второй кусок нити собран!'
  },

  /* Экран 3. Ряд — образец по порядку (cvet, forma); pokazano — сколько бусин видно, dobavit — сколько добавить. */
  ryad: {
    zadaniya: [
      { obrazec: [['fyva', 'krug'], ['prol', 'krug']], pokazano: 6, dobavit: 4 },
      { obrazec: [['jcuken', 'kvadrat'], ['jcuken', 'kvadrat'], ['dzhe', 'kvadrat']], pokazano: 6, dobavit: 3 },
      { obrazec: [['mitya', 'krug'], ['mitya', 'kvadrat'], ['mitya', 'treug']], pokazano: 6, dobavit: 3 },
      { obrazec: [['prol', 'krug'], ['prol', 'krug'], ['chyubs', 'krug'], ['chyubs', 'krug']], pokazano: 8, dobavit: 4 },
      { obrazec: [['gshch', 'treug'], ['dzhe', 'krug'], ['dzhe', 'krug']], pokazano: 6, dobavit: 3 },
      { obrazec: [['fyva', 'krug'], ['jcuken', 'kvadrat'], ['prol', 'treug'], ['prol', 'treug']], pokazano: 8, dobavit: 4 }
    ],
    lishnih: 2,
    nachalo: 'Продолжи ряд. Что повторяется? Нажимай буквы бусин.',
    neverno: 'Не подходит. Посмотри на ряд заново: что повторяется?',
    nevernoSnova: 'Смотри: я обвёл то, что повторяется.',
    podskazka: 'Скажи ряд шёпотом: какая бусина, какая, какая… Какая дальше?',
    gotovo: 'Третий кусок нити собран!'
  },

  /* Экран 4. Волна — сколько бусин падает, сколько из них выдумок, сколько секунд падает бусина. */
  lovushka: {
    zadaniya: [
      { busin: 4, vydumok: 1, sekund: 7 },
      { busin: 5, vydumok: 1, sekund: 7 },
      { busin: 5, vydumok: 2, sekund: 6 },
      { busin: 6, vydumok: 2, sekund: 6 },
      { busin: 6, vydumok: 2, sekund: 5.5 },
      { busin: 7, vydumok: 3, sekund: 5 }
    ],
    nachalo: 'Лови только наши бусины: нажми букву, пока бусина падает. Бусин, которых у нас не бывает, не лови!',
    pojmal: 'Поймал!',
    upala: 'Упала! Она прилетит ещё раз.',
    vydumka: 'Стоп! Это выдумка: {pochemu}.',
    propustil: 'Правильно, выдумку не ловим!',
    podskazka: 'Наши бусины — круглые, квадратные, треугольные. Белых нет.',
    gotovo: 'Четвёртый кусок нити собран!'
  },

  /* Экран 5. Слова с пропущенными буквами (учитель 06.12 21:10: «нужны осмысленные слова… вставь недостающие буквы»).
     Каждая буква слова — бусина цвета своего мемослова; propuski — номера пропущенных букв (с 0); Говорун называет слово.
     nanizhi — вставленная буква становится бусиной на нити; zapishi — бусины узора видны все, буквы вставить в клетки и сохранить Ctrl+S. */
  zapis: {
    zadaniya: [
      { tip: 'nanizhi', slovo: 'БУСЫ', propuski: [1] },
      { tip: 'zapishi', slovo: 'РЯД', propuski: [1] },
      { tip: 'nanizhi', slovo: 'НИТКА', propuski: [1, 3] },
      { tip: 'zapishi', slovo: 'ЛАМПА', propuski: [1, 3] },
      { tip: 'nanizhi', slovo: 'УЗОР', propuski: [1, 3] },
      { tip: 'zapishi', slovo: 'БУСИНА', propuski: [1, 3, 5] }
    ],
    /* Слова мастера: пропуски выбирает программа (не первая буква). Буквы — только из мемослов (нет Ё). */
    slovaMastera: ['КОТ', 'ДОМ', 'СОК', 'ЛЕС', 'НОС', 'МИР', 'СЫР', 'ЛУК', 'ЛУНА', 'ЗИМА', 'РЫБА', 'НИТЬ', 'ЗВЕЗДА', 'ЛИСА', 'ШАРФ', 'ЮБКА'],
    nanizhi: 'Слово «{slovo}». Вставь пропущенные буквы — каждая станет бусиной.',
    zapishi: 'Этот узор — слово «{slovo}». Вставь пропущенные буквы. Цвет бусины подскажет: справа — её слово-подсказка.',
    sohrani: 'Слово записано! Сохрани узор в хранилище: зажми Ctrl и нажми S.',
    sohraneno: 'Сохранено! Теперь узор не потеряется.',
    neverno: 'Не та буква. Скажи слово «{slovo}» медленно — какой звук пропущен?',
    otmena: 'Отменил последнюю букву.',
    podskazka: 'Цвет бусины — подсказка: справа слово этого цвета, нужная буква — в нём.',
    gotovo: 'Пятый кусок нити собран!'
  },

  /* ★ Мастер бусин — для быстрых (П-11): ряды и записи без конца, длиннее. */
  master: {
    nachalo: 'Задания мастера: ряды и записи без конца. Сколько успеешь?',
    gotovo: ''
  },

  /* Золотая бусина — бонус ★ через Ctrl+B (П-11): появляется после третьего задания экрана.
     Говорун её не озвучивает — подпись на панели: его реплика с ожиданием (падение в «Ловушке», мигание) не теряется. */
  zolotaya: {
    poyavilas: 'Золотая бусина! Забери её: зажми Ctrl и нажми И',
    pojmana: 'Звёздочка твоя! Играем дальше'
  },

  /* Пауза между экранами — глаза отдыхают (тёмная тема, П-25). */
  otdyh: { slova: 'Глаза устали. Посмотри вдаль, в окно, пока огоньки гаснут.', sekund: 6 },

  privet: 'Ночью в хранилище порвалась нить. Бусины рассыпались! Поможешь собрать?',
  final: {
    slova: 'Нить связана! Хранилище снова светится. Спасибо!',
    /* Факт сверки (Sehasseh и др., 2021) — без чисел. */
    fakt: 'Бусины из ракушек люди делали ещё в каменном веке — задолго до того, как придумали буквы.',
    zvezdy: 'Золотых бусин: {n}'
  },
  pohvala: ['Здорово!', 'Точно!', 'Молодец!', 'Верно!', 'Так держать!', 'Отлично!'],
  zastryalCherez: 90000
};
