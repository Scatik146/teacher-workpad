"""proba: прогон урока программирования путём ученика в headless Chrome (задание 048).

Запуск (из корня сайта):  python3 -I lib/prog-urok/proba.py <папка урока>

Что делает (данные — из tekst.js урока, ничего не знает о задачах заранее):
  задачи «только ответ» — разбор закрыт; верные ответы на открытые тесты → «Проверить ответы» → итог по строкам,
    разбор открылся;
  задачи «программа» — каждый блок кода Python из разбора → «Проверить на тестах» → строка на тест (без мс);
  особые типы (план и др.) — образцы из теста (поле `obrazec`) и случаи из proba.json урока, если он есть:
    [{"n": 7, "test": 0, "otvet": "32 21 12 21"}];
  сохранение — перезагрузка, состояние из памяти браузера; раздатка — число заголовков h2 и таблиц;
  ошибки консоли. Вывод — текст; одинаковый урок даёт одинаковый вывод (сравнивать diff до и после правки).
Код по-фортовски: маленькие слова, данные — словари-образцы.
"""
import asyncio
import json
import pathlib
import re
import sys

from playwright.async_api import async_playwright

CHROME = '/usr/bin/google-chrome'
EKRAN = {'width': 1366, 'height': 768}
ZHDAT_PROGON_MS = 300000     # большие закрытые тесты в Skulpt — до 10 с каждый

# Образец случая из proba.json: {'n': 7, 'test': 0, 'otvet': '32 21 12 21'}


# bez_ms: убрать время прогона — оно меняется от запуска к запуску
def bez_ms(tekst):
    return re.sub(r'\(\d+ мс\)', '(… мс)', tekst)


# dannye: ZADACHI и TESTY урока — со страницы
async def dannye(pg):
    return await pg.evaluate('[window.ZADACHI, window.TESTY]')


# kody_razbora: блоки кода Python из HTML разбора
def kody_razbora(html):
    bloki = re.findall(r'<code class="language-python">(.*?)</code>', html, re.S)
    zameny = {'&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'", '&amp;': '&'}
    otvet = []
    for b in bloki:
        for k, v in zameny.items():
            b = b.replace(k, v)
        otvet.append(b)
    return otvet


# otkryt_zadachu: щелчок по номеру задачи в шапке
async def otkryt_zadachu(pg, n):
    await pg.click('#shkala button:text-is("%d")' % n)


# stroki_itoga: тексты ячеек итога по тестам
async def stroki_itoga(pg):
    return await pg.eval_on_selector_all('[id^="itog-"]', 'es => es.map(e => e.textContent)')


# knopka_razbora: надпись и доступность кнопки разбора
async def knopka_razbora(pg):
    return await pg.eval_on_selector('#k-razbor', 'b => (b.disabled ? "закрыт: " : "открыт: ") + b.textContent')


# vvesti_otvety: ответы в поля таблицы тестов по порядку
async def vvesti_otvety(pg, otvety):
    polya = await pg.query_selector_all('#z-testy input')
    for pole, o in zip(polya, otvety):
        await pole.fill(o)


# proverit_otvety: ввести ответы, нажать «Проверить ответы» — строки итога
async def proverit_otvety(pg, otvety):
    await vvesti_otvety(pg, otvety)
    await pg.click('#k-proverit-otvety')
    obshchij = await pg.text_content('#z-itog-otvetov')
    return await stroki_itoga(pg), obshchij


# proba_otveta: задача «только ответ» — верные ответы на открытые тесты, разбор
async def proba_otveta(pg, n, testy, pechat):
    await otkryt_zadachu(pg, n)
    pechat('  разбор до проверки — %s' % await knopka_razbora(pg))
    otvety = [t['otvet'] for t in testy if t.get('vidno')]
    stroki, obshchij = await proverit_otvety(pg, otvety)
    pechat('  верные ответы: %s %s' % (obshchij, ' | '.join(stroki)))
    pechat('  разбор после проверки — %s' % await knopka_razbora(pg))
    await pg.click('#k-razbor')
    vidno = await pg.eval_on_selector('#z-razbor', 'b => !b.hidden && !!b.querySelector("h3")')
    pechat('  разбор показан: %s' % vidno)


# progon: код в редактор → «Проверить на тестах» → строки итога
async def progon(pg, kod):
    await pg.fill('#z-kod', kod)
    await pg.click('#k-progon')
    await pg.wait_for_selector('#z-progon-itog p', timeout=ZHDAT_PROGON_MS)
    stroki = await pg.eval_on_selector_all('#z-progon-itog li', 'es => es.map(e => e.textContent)')
    itog = await pg.text_content('#z-progon-itog p')
    return [bez_ms(s) for s in stroki], itog


# proba_programmy: задача «программа» — каждый эталон из разбора на всех тестах
async def proba_programmy(pg, n, zadacha, pechat):
    await otkryt_zadachu(pg, n)
    for k, kod in enumerate(kody_razbora(zadacha['razbor'])):
        stroki, itog = await progon(pg, kod)
        pechat('  эталон %d из разбора: %s' % (k + 1, itog))
        for s in stroki:
            pechat('    ' + s)


# sluchai: образцы из тестов и случаи proba.json для задачи n
def sluchai(n, testy, iz_fajla):
    spisok = [{'test': i, 'otvet': t['obrazec']} for i, t in enumerate(testy) if 'obrazec' in t]
    return spisok + [s for s in iz_fajla if s['n'] == n]


# proba_osoboj: особый тип — каждый случай отдельно в своё поле
async def proba_osoboj(pg, n, testy, iz_fajla, pechat):
    await otkryt_zadachu(pg, n)
    for s in sluchai(n, testy, iz_fajla):
        polya = await pg.query_selector_all('#z-testy input')
        for pole in polya:
            await pole.fill('')
        await polya[s['test']].fill(s['otvet'])
        await pg.click('#k-proverit-otvety')
        stroki = await stroki_itoga(pg)
        pechat('  тест %d, «%s»: %s' % (s['test'] + 1, s['otvet'], stroki[s['test']]))


# sostoyanie: главное из сохранённого состояния — после перезагрузки
async def sostoyanie(pg):
    return await pg.evaluate("""() => {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i), s = JSON.parse(localStorage.getItem(k));
        if (s && s.otvetyVerno) return {klyuch: k, ekran: s.ekran, otvetyVerno: s.otvetyVerno, progonVerno: s.progonVerno};
      }
      return null; }""")


# shkala: классы кнопок шкалы — решена / начата
async def shkala(pg):
    return await pg.eval_on_selector_all('#shkala button', 'bs => bs.map(b => b.textContent + ":" + b.className).join(" ")')


# proba_sohraneniya: перезагрузить — те же экран, итоги и шкала
async def proba_sohraneniya(pg, pechat):
    do = await shkala(pg)
    await pg.reload()
    await pg.wait_for_timeout(1500)
    posle = await shkala(pg)
    pechat('сохранение: шкала после перезагрузки та же — %s' % (do == posle))
    pechat('  шкала: ' + posle)
    pechat('  память: ' + json.dumps(await sostoyanie(pg), ensure_ascii=False, sort_keys=True))


# proba_razdatki: раздатка — заголовки h2 и таблицы
async def proba_razdatki(brauzer, papka, pechat, oshibki):
    pg = await novaya(brauzer, oshibki)
    await pg.goto((papka / 'razdatka.html').resolve().as_uri())
    await pg.wait_for_timeout(1500)
    h2 = await pg.eval_on_selector_all('h2', 'es => es.length')
    tablic = await pg.eval_on_selector_all('table', 'es => es.length')
    pechat('раздатка: заголовков h2 — %d, таблиц — %d' % (h2, tablic))
    await pg.close()


# novaya: страница со сбором ошибок консоли
async def novaya(brauzer, oshibki):
    pg = await brauzer.new_page(viewport=EKRAN)
    pg.on('pageerror', lambda e: oshibki.append(str(e)))
    pg.on('console', lambda m: oshibki.append(m.text) if m.type == 'error' else None)
    return pg


# proba_zadachi: задача по её типу
async def proba_zadachi(pg, z, testy, iz_fajla, pechat):
    pechat('задача %d «%s» (%s), тестов %d' % (z['n'], z['nazvanie'], z['tip'], len(testy)))
    if z['tip'] == 'otvet':
        await proba_otveta(pg, z['n'], testy, pechat)
    elif z['tip'] == 'programma':
        await proba_programmy(pg, z['n'], z, pechat)
    else:
        await proba_osoboj(pg, z['n'], testy, iz_fajla, pechat)


# proba_prilozheniya: все задачи по порядку, затем сохранение
async def proba_prilozheniya(brauzer, papka, iz_fajla, pechat, oshibki):
    kontekst = await brauzer.new_context(viewport=EKRAN)
    pg = await kontekst.new_page()
    pg.on('pageerror', lambda e: oshibki.append(str(e)))
    pg.on('console', lambda m: oshibki.append(m.text) if m.type == 'error' else None)
    await pg.goto((papka / 'index.html').resolve().as_uri())
    await pg.wait_for_timeout(1500)
    await pg.click('#k-zanovo')
    zadachi, testy = await dannye(pg)
    pechat('заголовок: %s · %s' % (await pg.title(), await pg.text_content('.shapka .nazv')))
    for z in zadachi:
        await proba_zadachi(pg, z, testy[str(z['n'])], iz_fajla, pechat)
    await proba_sohraneniya(pg, pechat)
    await kontekst.close()


# sluchai_iz_fajla: proba.json урока или пустой список
def sluchai_iz_fajla(papka):
    put = papka / 'proba.json'
    return json.loads(put.read_text(encoding='utf-8')) if put.exists() else []


# glavnoe: прогон приложения и раздатки — вывод в stdout, код выхода 1 при ошибках консоли
async def glavnoe(papka):
    oshibki = []
    async with async_playwright() as p:
        brauzer = await p.chromium.launch(executable_path=CHROME)
        await proba_prilozheniya(brauzer, papka, sluchai_iz_fajla(papka), print, oshibki)
        await proba_razdatki(brauzer, papka, print, oshibki)
        await brauzer.close()
    print('ошибки консоли: %d' % len(oshibki))
    for o in oshibki:
        print('  ' + o[:200])
    return 1 if oshibki else 0


if __name__ == '__main__':
    sys.exit(asyncio.run(glavnoe(pathlib.Path(sys.argv[1]))))
