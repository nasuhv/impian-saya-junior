"""Gabungkan src/ dan assets/ menjadi satu fail index.html yang berfungsi tanpa internet."""
import base64, pathlib
R = pathlib.Path(__file__).parent
b64 = lambda f: base64.b64encode((R / 'assets' / f).read_bytes()).decode()
src = lambda f: (R / 'src' / f).read_text(encoding='utf-8')
fonts = ''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b64(f)}) format('woff2')}}\n"
                for n, w, f in [('Fredoka', '400 700', 'fredoka.woff2'), ('Nunito', '500 900', 'nunito.woff2')])
out = src('template.html')
for k, v in [('/*FONTS*/', fonts), ('/*CSS*/', src('style.css')), ('/*DATA*/', src('data.js')),
             ('/*APP*/', src('app.js').replace('/*LOGO*/', 'data:image/png;base64,' + b64('logo.png')))]:
    assert k in out, k
    out = out.replace(k, v, 1)
(R / 'index.html').write_text(out, encoding='utf-8')
print('index.html', len(out) // 1024, 'KB')
