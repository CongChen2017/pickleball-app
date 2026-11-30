"""生成「约球」App 图标（PNG）。
用法：python tools/make_icons.py
输出到 icons/：icon-180（iOS 主屏，不透明）、icon-192、icon-512（圆角，带透明）、icon-maskable-512。
"""
import os
from PIL import Image, ImageDraw

S = 1024
TOP = (26, 154, 99)      # #1a9a63
BOTTOM = (10, 81, 54)    # #0a5136
BALL = (216, 242, 76)    # #d8f24c
BALL_DARK = (44, 58, 12)
WHITE = (255, 255, 255)

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'icons')


def gradient(size):
    img = Image.new('RGBA', (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        c = tuple(int(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3))
        d.line([(0, y), (size, y)], fill=c + (255,))
    return img


def rounded_mask(size, radius):
    mask = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    return mask


def paddle_layer(size):
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = size * 0.5, size * 0.5

    # 阴影
    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse([cx - 185, cy - 225, cx + 185, cy + 220], fill=(6, 45, 30, 70))
    sd.rounded_rectangle([cx - 36, cy + 200, cx + 36, cy + 430], radius=30, fill=(6, 45, 30, 70))
    shadow = shadow.rotate(29, resample=Image.BICUBIC, center=(cx, cy))
    shadow = shadow.filter(__import__('PIL.ImageFilter', fromlist=['GaussianBlur']).GaussianBlur(18))
    layer.alpha_composite(shadow)

    # 拍面（圆角方形更像匹克球拍，不是勺子）
    d.rounded_rectangle([cx - 172, cy - 226, cx + 172, cy + 146], radius=84, fill=WHITE + (255,))
    # 拍颈
    d.rounded_rectangle([cx - 56, cy + 118, cx + 56, cy + 200], radius=20, fill=WHITE + (255,))
    # 手柄
    d.rounded_rectangle([cx - 42, cy + 172, cx + 42, cy + 452], radius=30, fill=WHITE + (255,))
    # 手柄上的护胶带
    d.rounded_rectangle([cx - 42, cy + 172, cx + 42, cy + 238], radius=24, fill=(10, 81, 54, 255))

    return layer.rotate(29, resample=Image.BICUBIC, center=(cx, cy))


def ball_layer(size):
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, r = size * 0.70, size * 0.27, size * 0.098
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=BALL + (255,))
    for (dx, dy, rr) in [(-0.34, -0.30, 0.13), (0.30, -0.36, 0.12), (0.02, 0.04, 0.13),
                         (-0.40, 0.28, 0.11), (0.36, 0.30, 0.11)]:
        x, y = cx + dx * r * 2, cy + dy * r * 2
        d.ellipse([x - r * rr, y - r * rr, x + rr * r, y + r * rr], fill=BALL_DARK + (120,))
    d.ellipse([cx - r * 0.62, cy - r * 0.66, cx + r * 0.02, cy - r * 0.18], fill=(255, 255, 255, 90))
    return layer


def build(size, rounded, content_scale):
    """rounded=True 生成圆角带透明背景；False 生成满幅方形（iOS / maskable 用）。"""
    base = gradient(size)
    if rounded:
        base.putalpha(rounded_mask(size, int(size * 0.225)))

    content = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    content.alpha_composite(paddle_layer(size))
    content.alpha_composite(ball_layer(size))

    if content_scale != 1.0:
        pad = int(size * (1 - content_scale) / 2)
        scaled = content.resize((int(size * content_scale), int(size * content_scale)), Image.LANCZOS)
        content = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        content.alpha_composite(scaled, (pad, pad))

    base.alpha_composite(content)
    return base


def save(name, image, size):
    image.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), 'PNG', optimize=True)
    print('wrote', name, size)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    save('icon-180.png', build(S, rounded=False, content_scale=1.0), 180)
    save('icon-192.png', build(S, rounded=True, content_scale=1.0), 192)
    save('icon-512.png', build(S, rounded=True, content_scale=1.0), 512)
    save('icon-maskable-512.png', build(S, rounded=False, content_scale=0.78), 512)
