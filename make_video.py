"""Renders merkit_presidentti.mp4: a 14-second vertical 2D video about
three groups of Finnish road signs, told by a fictional "president".

Requirements: Python 3, Pillow (pip install pillow), ffmpeg on PATH.
Usage: python make_video.py [output.mp4]
"""
import math
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

W, H, FPS, SECONDS = 1080, 1920, 24, 14
INK = '#1d2733'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'merkit_presidentti.mp4'

FONT_PATHS = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    'DejaVuSans-Bold.ttf',
    'arialbd.ttf',
    '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
]


def font(size):
    for path in FONT_PATHS:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            pass
    return ImageFont.load_default()


def ease(a):
    a = max(0, min(1, a))
    return a * a * (3 - 2 * a)


# (start second, background, caption)
SCENES = [
    (0.0, '#dbe9f6', 'Hyvät kansalaiset!\nKolme ryhmää.'),
    (2.5, '#fff1c2', 'KOLMIO\n= VARO!'),
    (5.5, '#ffd9d4', 'PUNAINEN RENGAS\n= EI SAA!'),
    (8.5, '#d5e6ff', 'SININEN YMPYRÄ\n= PAKKO!'),
    (11.5, '#dbe9f6', 'Varo. Ei saa. Pakko.\nKiitos!'),
]


def warning_sign(d, x, y, r):
    d.polygon([(x, y - r), (x + r * 1.1, y + r * .8), (x - r * 1.1, y + r * .8)],
              fill='#d5232a', outline=INK, width=6)
    d.polygon([(x, y - r * .68), (x + r * .82, y + r * .65), (x - r * .82, y + r * .65)],
              fill='#ffd200')
    k = r / 300

    def P(pts):
        return [(x + u * k, y + v * k) for u, v in pts]

    w = lambda n: max(1, int(n * k))
    d.ellipse(P([(-90, 0), (80, 90)]), fill=INK)                      # body
    d.line(P([(50, 30), (100, -30)]), fill=INK, width=w(45))           # neck
    d.ellipse(P([(75, -55), (150, -15)]), fill=INK)                    # head
    d.line(P([(30, -85), (85, -40), (140, -90)]), fill=INK, width=w(16))  # antlers
    for u in (-70, -30, 30, 60):
        d.line(P([(u, 60), (u, 170)]), fill=INK, width=w(18))          # legs


def prohibition_sign(d, x, y, r):
    d.ellipse([x - r, y - r, x + r, y + r], fill='#d5232a', outline=INK, width=6)
    d.ellipse([x - r * .78, y - r * .78, x + r * .78, y + r * .78], fill='#ffd200')
    d.text((x, y), '50', font=font(int(r * .8)), fill=INK, anchor='mm')


def mandatory_sign(d, x, y, r):
    d.ellipse([x - r, y - r, x + r, y + r], fill='#1565c0', outline='white',
              width=max(4, int(r * .06)))
    d.polygon([(x, y - r * .7), (x + r * .4, y - r * .2), (x + r * .15, y - r * .2),
               (x + r * .15, y + r * .65), (x - r * .15, y + r * .65),
               (x - r * .15, y - r * .2), (x - r * .4, y - r * .2)], fill='white')


SIGNS = (warning_sign, prohibition_sign, mandatory_sign)


def president(d, t):
    cy = 1330 + 8 * math.sin(t * 5)
    d.rounded_rectangle([290, cy + 120, 790, H + 60], 120, fill='#243554', outline=INK, width=10)
    d.polygon([(470, cy + 125), (610, cy + 125), (540, cy + 300)], fill='white')
    d.polygon([(520, cy + 135), (560, cy + 135), (578, cy + 290), (540, cy + 340),
               (502, cy + 290)], fill='#1565c0')
    d.ellipse([390, cy - 170, 690, cy + 140], fill='#f4c29a', outline=INK, width=10)
    d.pieslice([385, cy - 185, 695, cy + 60], 180, 360, fill='#c9ced6', outline=INK, width=8)
    for x in (480, 600):
        d.ellipse([x - 38, cy - 30, x + 38, cy + 40], outline=INK, width=9)
        d.ellipse([x - 10, cy - 5, x + 10, cy + 15], fill=INK)
    d.line([(518, cy), (562, cy)], fill=INK, width=8)
    mouth = 30 * abs(math.sin(t * 10))
    d.ellipse([505, cy + 75, 575, cy + 85 + mouth], fill='#7a2e2e', outline=INK, width=6)
    d.rectangle([190, 1680, 890, H], fill='#8a5a32', outline=INK, width=10)
    d.text((540, 1790), 'LIIKENNEMERKKIEN\nPRESIDENTTI', font=font(44), fill='white',
           anchor='mm', align='center')


def frame(t):
    i = max(n for n, s in enumerate(SCENES) if t >= s[0])
    start, bg, caption = SCENES[i]
    im = Image.new('RGB', (W, H), bg)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([50, 90, 1030, 390], 50, fill='white', outline=INK, width=10)
    d.multiline_text((540, 240), caption, font=font(76), fill=INK, anchor='mm', align='center')
    zoom = .6 + .4 * ease((t - start) * 3)
    if i in (1, 2, 3):
        SIGNS[i - 1](d, 540, 780, int(300 * zoom))
    else:
        for n, sign in enumerate(SIGNS):
            sign(d, 220 + 320 * n, 760, int(130 * zoom))
    president(d, t)
    return im


def main():
    ff = subprocess.Popen(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
         '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264',
         '-pix_fmt', 'yuv420p', OUT],
        stdin=subprocess.PIPE)
    for n in range(SECONDS * FPS):
        ff.stdin.write(frame(n / FPS).tobytes())
    ff.stdin.close()
    ff.wait()
    print('Saved', OUT)


if __name__ == '__main__':
    main()
