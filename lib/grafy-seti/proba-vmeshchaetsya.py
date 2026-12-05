# Вмещается ли урок серии «Графы и деревья» (учитель 05.12 00:26: «Не вмещается» — проверять программой до сдачи).
# Запуск из корня сайта: python3 -I lib/grafy-seti/proba-vmeshchaetsya.py 9-klass/<урок>   (headless Chrome)
# Экран: 1366×768 и 1280×720 — каждый экран урока, каждая вкладка, в начале и после «Шаг» до конца:
#   рисунки и таблицы (svg графа, таблица Дейкстры, таблица цен) — над нижней панелью и не шире окна, страница без прокрутки вбок.
# Печать: раздатка и лист учителя в ширину A4 (186 мм = 703 px), блок задачи не выше страницы; число страниц — из PDF.
import sys, os, re
from playwright.sync_api import sync_playwright

OKNA = [(1366, 768), (1280, 720)]
SHIRINA_A4, VYSOTA_A4 = 703, 1031   # 186 × 273 мм при 96 точках на дюйм (поля 12 мм)
RISUNKI = '.gs-risunok svg, .gs-dk svg, .gs-dt, .gs-matr, .ris svg, .gs-dv svg, .gs-st svg, .gs-dv-str'   # урок 4: запись, дерево, строки записей, стакан

# VYLEZLO: рисунки видимого экрана, которые ниже нижней панели или правее окна
VYLEZLO = """(sel) => { const niz = document.querySelector('.niz').getBoundingClientRect().top, w = innerWidth;
  const bedy = [...document.querySelectorAll('section.ekran:not([hidden]) ' + sel.split(', ').join(', section.ekran:not([hidden]) '))]
    .filter(e => e.getClientRects().length).map(e => [e.tagName + '.' + (e.className.baseVal ?? e.className), e.getBoundingClientRect()])
    .filter(([, r]) => r.bottom > niz + 1 || r.right > w + 1).map(([k, r]) => k + ' низ ' + Math.round(r.bottom) + '/' + Math.round(niz) + ' право ' + Math.round(r.right) + '/' + w);
  if (document.documentElement.scrollWidth > w + 1) bedy.push('прокрутка вбок ' + document.documentElement.scrollWidth);
  return bedy; }"""

# doKonca: на видимом экране «Шаг» до конца (шаговик и тренажёр)
def doKonca(s):
    k = s.locator('section.ekran:not([hidden]) .gs-shag:visible').first
    n = 0
    while k.count() and not k.is_disabled() and n < 200: k.click(); n += 1

# zamer: беды экрана в состоянии «как открыт» и «после Шаг до конца»
def zamer(s, gde):
    b = [gde + ': ' + x for x in s.evaluate(VYLEZLO, RISUNKI)]
    doKonca(s)
    return b + [gde + ' (конец): ' + x for x in s.evaluate(VYLEZLO, RISUNKI)]

# ekrany: все экраны и вкладки урока в окне w×h
def ekrany(b, url, w, h):
    s = b.new_page(viewport={'width': w, 'height': h}); bedy = []
    s.goto(url); s.evaluate('localStorage.clear()'); s.reload(); s.click('#k-nachat')
    while True:
        ekr = s.evaluate("document.querySelector('section.ekran:not([hidden])').id")
        vk = s.locator('section.ekran:not([hidden]) .vkladki button')
        for i in range(max(1, vk.count())):
            if vk.count(): vk.nth(i).click()
            bedy += zamer(s, '%d×%d %s%s' % (w, h, ekr, ' / ' + vk.nth(i).inner_text() if vk.count() else ''))
        if not s.locator('#k-dalshe').is_visible(): break
        s.click('#k-dalshe')
    s.close()
    return bedy

# pechat: лист в ширину A4, блоки задач не выше страницы; страниц в PDF
def pechat(b, put):
    s = b.new_page(viewport={'width': SHIRINA_A4, 'height': VYSOTA_A4}); s.goto('file://' + put); s.emulate_media(media='print')
    bedy = s.evaluate("""([w, h]) => { const b = [];
      if (document.documentElement.scrollWidth > w + 1) b.push('шире A4: ' + document.documentElement.scrollWidth);
      document.querySelectorAll('svg, table').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > w + 1) b.push(e.tagName + ' правее A4: ' + Math.round(r.right)); });
      document.querySelectorAll('.zadacha').forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.height > h) b.push('задача ' + (i + 1) + ' выше листа: ' + Math.round(r.height)); });
      return b; }""", [SHIRINA_A4, VYSOTA_A4])
    pdf = s.pdf(format='A4', margin={'top': '12mm', 'bottom': '12mm', 'left': '12mm', 'right': '12mm'}, prefer_css_page_size=True)
    s.close()
    return bedy, len(re.findall(rb'/Type\s*/Page[^s]', pdf))

if __name__ == '__main__':
    papka = os.path.abspath(sys.argv[1]); bedy = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w, h in OKNA: bedy += ekrany(b, 'file://' + os.path.join(papka, 'index.html'), w, h)
        for f in ('razdatka.html', 'uchitel.html'):
            if os.path.exists(os.path.join(papka, f)):
                bb, stranic = pechat(b, os.path.join(papka, f)); bedy += [f + ': ' + x for x in bb]; print(f, '— страниц A4:', stranic)
        b.close()
    for x in bedy: print('НЕ ВМЕЩАЕТСЯ:', x)
    print('окна', ' и '.join('%d×%d' % o for o in OKNA), '| не вмещается:', len(bedy))
    sys.exit(1 if bedy else 0)
