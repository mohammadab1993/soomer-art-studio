import base64, pathlib
root = pathlib.Path(__file__).parent
src = root / 'src'
fp = root / 'fonts'

def b64(p): return base64.b64encode(p.read_bytes()).decode()

AR = "U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC"
LAT = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
faces = [
  ("Vazirmatn Variable", "100 900", fp/'vazirmatn-arabic-wght-normal.woff2', AR, 'woff2-variations'),
  ("Vazirmatn Variable", "100 900", fp/'vazirmatn-latin-wght-normal.woff2', LAT, 'woff2-variations'),
  ("Markazi Text Variable", "400 700", fp/'markazi-text-arabic-wght-normal.woff2', AR, 'woff2-variations'),
  ("Markazi Text Variable", "400 700", fp/'markazi-text-latin-wght-normal.woff2', LAT, 'woff2-variations'),
  ("Instrument Serif", "400", fp/'instrument-serif-latin-400-normal.woff2', LAT, 'woff2'),
  ("Instrument Serif|italic", "400", fp/'instrument-serif-latin-400-italic.woff2', LAT, 'woff2'),
  ("Noto Nastaliq Urdu", "700", fp/'noto-nastaliq-urdu-arabic-700-normal.woff2', AR, 'woff2'),
]
fonts = "\n".join(
  f"@font-face{{font-family:'{n.split('|')[0]}';font-style:{(n.split('|')+['normal'])[1]};font-display:swap;font-weight:{w};src:url(data:font/woff2;base64,{b64(p)}) format('{fmt}');unicode-range:{u}}}"
  for n, w, p, u, fmt in faces)
css = (src/'style.css').read_text()
js = "\n".join((src/f).read_text() for f in ['i18n_dict.js', 'i18n.js', 'data.js', 'art.js', 'app.js', 'content.js', 'motion.js', 'pages.js'])
js = js.replace('</script', '<\\/script')
html = (src/'index.html').read_text().replace('{{FONTS}}', fonts).replace('{{CSS}}', css).replace('{{JS}}', js)
out = (root/'index.html') if (root/'.github').exists() else (root/'dist'/'index.html')
out.parent.mkdir(exist_ok=True)
out.write_text(html)
import shutil
if (root/'img').exists() and out.parent!=root:
    shutil.copytree(root/'img', out.parent/'img', dirs_exist_ok=True)
print(out, round(out.stat().st_size/1024), 'KB')

# data for the admin panel, and the admin panel itself
import subprocess
data_dir = out.parent / 'data'
subprocess.run(['node', str(root / 'tools' / 'export_data.js'), str(data_dir)], check=True)
adm_src = root / 'admin'
if adm_src.exists():
    adm_out = out.parent / 'admin'
    if adm_out.resolve() != adm_src.resolve():
        shutil.copytree(adm_src, adm_out, dirs_exist_ok=True, ignore=shutil.ignore_patterns('_private', '*.tmp'))
    # the first owner password is never stored in the repo: locally it comes from tools/seed_hash.txt (git-ignored),
    # on the host the deploy job fills it from the ADMIN_PASSWORD secret
    seed_file = root / 'tools' / 'seed_hash.txt'
    if seed_file.exists() and adm_out.resolve() != adm_src.resolve():
        lib = adm_out / 'lib.php'
        lib.write_text(lib.read_text().replace('__SEED_HASH__', seed_file.read_text().strip()))
