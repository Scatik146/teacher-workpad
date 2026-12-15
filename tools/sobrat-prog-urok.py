"""sobrat-prog-urok: собрать урок программирования по шаблону lib/prog-urok/ (задание 048).

Запуск (из корня сайта):  python3 tools/sobrat-prog-urok.py <папка-источника> <папка урока>

Источник (формат и пример — lib/prog-urok/README.md):
  urok.md        — поля урока («имя: значение»), таблица задач (n, название, тип), разделы «Заставка», «Итог», «Раздатка»;
  условия        — Markdown: «## N. …», условие до строки «**Тесты:**»;
  разборы        — Markdown: «## Задача N. …»; заметки «*(Сборка…» и «*(Для сборки…» ученику не попадают;
  решения        — Python: слово testy() → {номер: [тест, …]} (эталонные функции и тесты урока).
Пишет в папку урока: tekst.js (UROK, ZADACHI, TESTY), index.html, razdatka.html.
Своя проверка урока (proverki.js в папке урока) подключается, если файл есть.
Код по-фортовски: маленькие слова, данные — словари-образцы.
"""
import contextlib
import importlib.util
import io
import json
import os
import re
import sys

import markdown

KOREN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHABLONY = os.path.join(KOREN, 'lib', 'prog-urok')
SVOI = ['proverki.js']          # файлы урока, которые подключаются, если есть

# Образец описания урока (из urok.md):
# {'polya': {'заголовок': '…', 'шапка': '…', 'ключ': '…', 'версия': '20261204', 'условия': 'zadachi.md',
#            'разборы': 'razbory.md', 'решения': 'testy_uroka.py', 'заголовок раздатки': '…', 'шапка раздатки': '…'},
#  'zadachi': [{'n': 1, 'nazvanie': 'Книжные полки', 'tip': 'otvet'}],
#  'zastavka': '<html>', 'itog': '<html>', 'razdatka': '<html>'}


# html: markdown → HTML (таблицы, блоки кода)
def html(tekst):
    return markdown.markdown(tekst, extensions=['tables', 'fenced_code'])


# stroki_fajla: файл источника — список строк
def stroki_fajla(istochnik, imya):
    return open(os.path.join(istochnik, imya), encoding='utf-8').read().split('\n')


# razdel: текст между строкой, начинающейся с nachalo, и следующим заголовком «## »
def razdel(stroki, nachalo):
    vnutri, kusok = False, []
    for s in stroki:
        if s.startswith('## ') and vnutri:
            break
        if vnutri:
            kusok.append(s)
        if s.startswith(nachalo):
            vnutri = True
    return kusok


# bez_zametok_sborki: убрать строки-заметки «*(Сборка…» и «*(Для сборки…» — они для сборщика, не для ученика
def bez_zametok_sborki(stroki):
    return [s for s in stroki if not s.startswith('*(Сборка') and not s.startswith('*(Для сборки')]


# do_testov: условие — до строки «**Тесты:**»
def do_testov(stroki):
    kusok = []
    for s in stroki:
        if s.startswith('**Тесты:**'):
            break
        kusok.append(s)
    return kusok


# podzagolovki: «### » в разборе → «#### » (в приложении над разбором уже есть заголовок)
def podzagolovki(stroki):
    return ['#' + s if s.startswith('### ') else s for s in stroki]


# uslovie: HTML условия задачи n
def uslovie(stroki_zadach, n):
    return html('\n'.join(do_testov(razdel(stroki_zadach, '## %d. ' % n))))


# razbor: HTML разбора задачи n
def razbor(stroki_razborov, n):
    kusok = bez_zametok_sborki(razdel(stroki_razborov, '## Задача %d. ' % n))
    return html('\n'.join(podzagolovki(kusok)))


# polya: строки «имя: значение» до первого раздела «## »
def polya(stroki):
    otvet = {}
    for s in stroki:
        if s.startswith('## '):
            break
        m = re.match(r'^([^#|:][^:]*): (.+)$', s)
        if m:
            otvet[m.group(1).strip()] = m.group(2).strip()
    return otvet


# yachejki: строка таблицы Markdown → тексты ячеек
def yachejki(s):
    return [y.strip() for y in s.strip().strip('|').split('|')]


# spisok_zadach: таблица раздела «Задачи» → [{n, nazvanie, tip}]
def spisok_zadach(stroki):
    otvet = []
    for s in razdel(stroki, '## Задачи'):
        y = yachejki(s) if s.startswith('|') else []
        if len(y) == 3 and y[0].isdigit():
            otvet.append({'n': int(y[0]), 'nazvanie': y[1], 'tip': y[2]})
    return otvet


# opisanie: urok.md → описание урока (образец выше)
def opisanie(istochnik):
    stroki = stroki_fajla(istochnik, 'urok.md')
    return {'polya': polya(stroki), 'zadachi': spisok_zadach(stroki),
            'zastavka': html('\n'.join(razdel(stroki, '## Заставка'))),
            'itog': html('\n'.join(razdel(stroki, '## Итог'))),
            'razdatka': html('\n'.join(razdel(stroki, '## Раздатка')))}


# testy_uroka: слово testy() из файла решений урока (его печать при загрузке — не в вывод)
def testy_uroka(istochnik, imya):
    sys.path.insert(0, istochnik)
    spec = importlib.util.spec_from_file_location('testy_uroka', os.path.join(istochnik, imya))
    modul = importlib.util.module_from_spec(spec)
    with contextlib.redirect_stdout(io.StringIO()):
        spec.loader.exec_module(modul)
        otvet = modul.testy()
    return otvet


# zadacha: запись задачи для ZADACHI
def zadacha(z, stroki_zadach, stroki_razborov):
    return {'n': z['n'], 'nazvanie': z['nazvanie'], 'tip': z['tip'],
            'uslovie': uslovie(stroki_zadach, z['n']), 'razbor': razbor(stroki_razborov, z['n'])}


# js: данные → строка window.<imya> = …
def js(imya, dannye):
    return 'window.' + imya + ' = ' + json.dumps(dannye, ensure_ascii=False) + ';\n'


# tekst_js: tekst.js урока — UROK, ZADACHI, TESTY
def tekst_js(istochnik, o):
    p = o['polya']
    stroki_zadach = stroki_fajla(istochnik, p['условия'])
    stroki_razborov = stroki_fajla(istochnik, p['разборы'])
    zadachi = [zadacha(z, stroki_zadach, stroki_razborov) for z in o['zadachi']]
    testy = testy_uroka(istochnik, p['решения'])
    shapka = '// Собрано tools/sobrat-prog-urok.py из %s; руками не править\n' % os.path.basename(os.path.normpath(istochnik))
    return shapka + js('UROK', {'klyuch': p['ключ'], 'nazvanie': p['заголовок']}) + js('ZADACHI', zadachi) + js('TESTY', testy)


# svoi: теги script своих файлов урока, которые есть в папке
def svoi(papka, versiya):
    return ''.join('<script src="%s?v=%s"></script>\n' % (f, versiya) for f in SVOI if os.path.exists(os.path.join(papka, f)))


# otstup: каждую строку HTML — с отступом в 4 пробела (как в шаблоне)
def otstup(tekst):
    return '\n'.join('    ' + s if s else s for s in tekst.split('\n'))


# zapolnit: шаблон → страница (подстановка {{имя}})
def zapolnit(imya_shablona, zameny):
    tekst = open(os.path.join(SHABLONY, imya_shablona), encoding='utf-8').read()
    for k, v in zameny.items():
        tekst = tekst.replace('{{' + k + '}}', v)
    return tekst


# zameny: значения для шаблонов страниц
def zameny(papka, o):
    p = o['polya']
    return {'zagolovok': p['заголовок'], 'shapka': p['шапка'], 'v': p['версия'],
            'lib': os.path.relpath(os.path.join(KOREN, 'lib'), papka).replace(os.sep, '/'),
            'zastavka': otstup(o['zastavka']), 'itog': otstup(o['itog']), 'svoi': svoi(papka, p['версия']),
            'zagolovok_razdatki': p['заголовок раздатки'], 'shapka_razdatki': p['шапка раздатки'],
            'vvedenie_razdatki': otstup(o['razdatka'])}


# zapisat: текст в файл папки урока
def zapisat(papka, imya, tekst):
    open(os.path.join(papka, imya), 'w', encoding='utf-8').write(tekst)


# sobrat: источник → tekst.js, index.html, razdatka.html в папке урока
def sobrat(istochnik, papka):
    o = opisanie(istochnik)
    z = zameny(papka, o)
    zapisat(papka, 'tekst.js', tekst_js(istochnik, o))
    zapisat(papka, 'index.html', zapolnit('shablon-index.html', z))
    zapisat(papka, 'razdatka.html', zapolnit('shablon-razdatka.html', z))
    return len(o['zadachi'])


if __name__ == '__main__':
    n = sobrat(os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]))
    print('Записаны tekst.js, index.html, razdatka.html; задач: %d' % n)
