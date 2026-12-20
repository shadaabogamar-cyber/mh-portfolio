#!/usr/bin/env python3
"""يبني dist/ من src/index.lean.html.
الصور (assets/N-*.png|jpg) تُحفظ كملفات WebP في dist/assets/ ويُستبدل DATA_URI_N بمسارها،
والسيرة الذاتية تُنسخ إلى dist/cv.pdf. هكذا تبقى الصفحة خفيفة والملفات تُخزَّن في ذاكرة المتصفح.
الاستخدام: python3 tools/build.py
"""
import io, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets')
D = os.path.join(ROOT, 'dist')

def asset(n):
    from PIL import Image
    for f in sorted(os.listdir(A)):
        if re.match(r'%d-' % n, f):
            stem = os.path.splitext(f)[1] and os.path.splitext(f)[0]
            im = Image.open(os.path.join(A, f))
            im.load()
            MAXW = {2: 160, 5: 320, 6: 240}  # display sizes x2 for sharp screens
            if n in MAXW and im.width > MAXW[n]:
                im = im.resize((MAXW[n], round(im.height * MAXW[n] / im.width)), Image.LANCZOS)
            if im.mode not in ('RGB', 'RGBA'):
                im = im.convert('RGBA')
            os.makedirs(os.path.join(D, 'assets'), exist_ok=True)
            name = 'assets/%s.webp' % stem
            im.save(os.path.join(D, name), 'WEBP', quality=86, method=6)
            return name
    sys.exit('missing asset for DATA_URI_%d' % n)

html = open(os.path.join(ROOT, 'src', 'index.lean.html'), encoding='utf-8').read()
os.makedirs(D, exist_ok=True)
for n in sorted({int(x) for x in re.findall(r'DATA_URI_(\d+)', html)}, reverse=True):
    html = html.replace('DATA_URI_%d' % n, asset(n))
open(os.path.join(D, 'cv.pdf'), 'wb').write(open(os.path.join(A, 'cv.pdf'), 'rb').read())
left = re.findall(r'DATA_URI_\d+|CV_PDF_BASE64_PLACEHOLDER', html)
if left: sys.exit('placeholders left: %s' % left)
out = os.path.join(D, 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('built', out, '%.2f MB' % (len(html.encode()) / 1e6))
