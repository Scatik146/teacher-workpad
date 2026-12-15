# Копия ii-komanda komanda/chernoviki/teacher-workpad/9-grafy-derevya/nalozheniya.py (задание 049) — проверка SVG серии «Графы и деревья».
# Проверка рисунков (учитель 22:19): ни одно число не перекрыто ребром или ветвью.
import re, sys, glob

def otrezki(s):
    o = [tuple(map(float, m)) for m in re.findall(r'<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"', s)]
    for m in re.findall(r'<path d="M([-\d.]+),([-\d.]+) Q([-\d.]+),([-\d.]+) ([-\d.]+),([-\d.]+)"', s):
        x0, y0, cx, cy, x1, y1 = map(float, m); pr = (x0, y0)
        for k in range(1, 11):
            t = k / 10; p = ((1-t)**2*x0 + 2*(1-t)*t*cx + t*t*x1, (1-t)**2*y0 + 2*(1-t)*t*cy + t*t*y1)
            o.append(pr + p); pr = p
    return o

def kruzhki(s):
    return [tuple(map(float, m)) for m in re.findall(r'<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)"', s)]

def podpisi(s):
    out = []
    for x, y, a, fs, txt in re.findall(r'<text x="([-\d.]+)" y="([-\d.]+)"( text-anchor="middle")? font-size="(\d+)"[^>]*>([^<]+)</text>', s):
        x, y, fs = float(x), float(y), float(fs); w = 0.62 * fs * len(txt)
        x0 = x - w/2 if a else x
        out.append((txt, x0, y - fs*0.78, x0 + w, y + fs*0.1))
    return out

def peresek(seg, r):
    x1, y1, x2, y2 = seg; a, b, c, d = r
    for k in range(41):
        t = k / 40; x, y = x1 + t*(x2-x1), y1 + t*(y2-y1)
        if a <= x <= c and b <= y <= d: return True
    return False

def v_kruzhke(r, kr):
    cx_, cy_ = (r[0]+r[2])/2, (r[1]+r[3])/2
    return any((cx_-x)**2 + (cy_-y)**2 <= (rr-3)**2 for x, y, rr in kr)

def elementy(s):
    # элементы по порядку рисования: ('л', отрезок) / ('ф', прямоугольник-фон) / ('т', подпись)
    out = []
    for m in re.finditer(r'<line [^>]*>|<path d="M[^"]*Q[^"]*"[^>]*>|<circle [^>]*>|<rect [^>]*>|<text [^>]*>[^<]+</text>', s):
        e = m.group(0)
        if e.startswith('<line') or e.startswith('<path'): out += [('л', q) for q in otrezki(e)]
        elif e.startswith('<circle'):
            x, y, r = kruzhki(e)[0]
            if 'fill="none"' not in e: out.append(('ф', (x - r*0.7, y - r*0.7, x + r*0.7, y + r*0.7)))
        elif e.startswith('<rect'):
            g = dict(re.findall(r'(?<![\w-])(\w+)="([-\d.]+)"', e))  # не путать width и stroke-width
            if 'width' in g and 'x' in g and 'fill="none"' not in e:
                x, y, w, h = (float(g[k]) for k in ('x', 'y', 'width', 'height'))
                if w < 200: out.append(('ф', (x, y, x + w, y + h)))
        else:
            out += [('т', p) for p in podpisi(e)]
    return out

def vnutri(r, f):
    return f[0] - 1 <= r[0] and f[1] - 1 <= r[1] and r[2] <= f[2] + 1 and r[3] <= f[3] + 1

def proverit(f):
    el = elementy(open(f).read()); bedy = []
    for i, (vid, p) in enumerate(el):
        if vid != 'т': continue
        txt, *r = p
        fon = max((j for j in range(i) if el[j][0] == 'ф' and vnutri(r, el[j][1])), default=-1)
        lin = [q for j, (v, q) in enumerate(el) if v == 'л' and (j > fon if fon >= 0 else True)]
        if any(peresek(q, r) for q in lin): bedy.append(txt)
    return bedy

if __name__ == '__main__':
    fs = sys.argv[1:] or sorted(glob.glob('*.svg')); vsego = 0
    for f in fs:
        b = proverit(f); vsego += len(b)
        if b: print(f, 'перекрыто:', ' '.join(b))
    print('файлов', len(fs), '| перекрытых подписей', vsego)
