"""public/brand/ の素材と OGP 画像を1つの ZIP にまとめる（ビルド前に実行）"""
import pathlib, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
brand = root / 'public' / 'brand'
out = brand / 'kachitech-brand-kit.zip'
files = sorted(p for p in brand.rglob('*') if p.suffix in {'.svg', '.png'}) + [root / 'public' / 'favicon.svg']
rename = {'og.png': 'kachitech-ogp.png', 'favicon.svg': 'kachitech-icon.svg'}
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in files:
        z.write(p, f'kachitech-brand-kit/{rename.get(p.name, p.relative_to(brand).as_posix() if p.is_relative_to(brand) else p.name)}')
print(f'{out.relative_to(root)} ({len(files)} files)')
