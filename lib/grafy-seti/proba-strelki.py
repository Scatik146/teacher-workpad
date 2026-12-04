# Запуск из корня сайта: python3 lib/grafy-seti/proba-strelki.py "$PWD/9-klass/<урок>/index.html" (headless Chrome)
# Проверка: у каждой стрелки каждого рисунка есть треугольник-наконечник, и он виден (снимок с ним ≠ снимок без него).
# Учитель 04.12 23:26–23:28: «Нет стрелок!» — наконечники-marker не рисовались, теперь это треугольники.
import sys
from playwright.sync_api import sync_playwright

# schet: число стрелок (без линий для щелчка) и треугольников в каждом рисунке страницы
SCHET = """() => [...document.querySelectorAll('svg')].map(s =>
  [s.querySelectorAll('line:not(.gs-udar):not(.gs-nenapr)').length, s.querySelectorAll('polygon').length])"""
# рёбра без направления (граф и лабиринт волны, класс gs-nenapr) и стены — не стрелки, их не считаем

# vidno: на первом видимом рисунке снимок меняется, если спрятать треугольники
def vidno(s):
    svg = s.locator('svg:visible').first
    a = svg.screenshot()
    s.evaluate("document.querySelectorAll('svg polygon').forEach(p => p.style.display = 'none')")
    return a != svg.screenshot()

if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); s = b.new_page(viewport={'width': 1366, 'height': 768})
        s.goto('file://' + sys.argv[1]); s.evaluate('localStorage.clear()'); s.reload(); s.click('#k-nachat')
        r = s.evaluate(SCHET); bed = [x for x in r if x[0] != x[1]]; v = vidno(s) if sum(x[1] for x in r) else None; b.close()
    print('рисунков', len(r), '| стрелок', sum(x[0] for x in r), '| без наконечника', len(bed), '| наконечники видны:', 'стрелок нет' if v is None else 'да' if v else 'НЕТ')
    sys.exit(1 if bed or v is False else 0)
