# Запуск из корня сайта: python3 lib/grafy-seti/proba-strelki.py "$PWD/9-klass/<урок>/index.html" (headless Chrome)
# Проверка: у каждой стрелки на экранах есть наконечник, и он в своём (не скрытом) рисунке
import sys, os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); s = b.new_page(viewport={'width':1366,'height':768})
    s.goto('file://' + sys.argv[1]); s.evaluate('localStorage.clear()'); s.reload()
    js = """() => { let bed = 0, vse = 0;
      document.querySelectorAll('svg line[marker-end]').forEach(l => { vse++;
        const id = l.getAttribute('marker-end').slice(5, -1), m = document.getElementById(id);
        if (!m || m.closest('svg') !== l.closest('svg')) bed++; });
      const ids = [...document.querySelectorAll('marker')].map(m => m.id);
      return [vse, bed, ids.length - new Set(ids).size]; }"""
    r = s.evaluate(js); print('стрелок', r[0], '| без своего наконечника', r[1], '| повторов id', r[2]); b.close()
    sys.exit(1 if r[1] or r[2] else 0)
