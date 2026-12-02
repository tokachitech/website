"""カバー画像の PNG を可逆圧縮し直す（透過のないものは RGB にして軽くする）。Pillow がなければ何もしない。"""
import sys, pathlib
try:
    from PIL import Image
except ImportError:
    print('optimize: Pillow がないため圧縮を省略'); sys.exit(0)
total = 0
for p in map(pathlib.Path, sys.argv[1:]):
    im = Image.open(p)
    if im.mode == 'RGBA' and im.getextrema()[3][0] == 255:
        im = im.convert('RGB')
    im.save(p, optimize=True)
    total += 1
print(f'optimize: {total} 点を圧縮')
