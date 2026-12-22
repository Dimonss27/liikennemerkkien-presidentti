"""Renders merkit_presidentti.mp4: a 14-second vertical 2D video with sound
about three groups of Finnish road signs, told by a fictional "president".

What is in it:
  * 2D animation: signs bounce in, the president gestures (spreads his arms,
    draws a triangle, wags his finger, bangs the desk, bows), a moose runs by,
    a car brakes, the arrow pulses, flashes between scenes
  * sound: solemn background music, pops, whoosh, boing, thuds, a bell
  * Finnish voice:
      - if files voice/1.mp3 ... voice/5.mp3 exist (or .wav / .m4a), they are
        used, one per scene (for example made in ElevenLabs or recorded yourself)
      - otherwise, if espeak-ng is installed, a robotic Finnish voice is made
      - otherwise the video has music and sound effects only
  * the president's mouth moves with the voice

Requirements: Python 3, Pillow, numpy, ffmpeg (and optionally espeak-ng).
Usage: python make_video.py [output.mp4]
"""
import math
import os
import shutil
import subprocess
import sys
import tempfile
import wave
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, SECONDS = 1080, 1920, 24, 14
SR = 44100
INK = '#1d2733'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'merkit_presidentti.mp4'

# (start second, background, caption on screen, spoken Finnish line)
SCENES = [
    (0.0, '#dbe9f6', 'Hyvät kansalaiset!\nKolme ryhmää.',
     'Hyvät kansalaiset! Kolme ryhmää.'),
    (2.5, '#fff1c2', 'KOLMIO\n= VARO!',
     'Kolmio: varo! Hirvi ei lue merkkejä.'),
    (5.5, '#ffd9d4', 'PUNAINEN RENGAS\n= EI SAA!',
     'Punainen rengas: ei saa! Ei edes vähän.'),
    (8.5, '#d5e6ff', 'SININEN YMPYRÄ\n= PAKKO!',
     'Sininen ympyrä: pakko! Ei äänestetä.'),
    (11.5, '#dbe9f6', 'Varo. Ei saa. Pakko.\nTimo kiittää!',
     'Varo. Ei saa. Pakko. Timo kiittää!'),
]
STARTS = [s[0] for s in SCENES]
BANGS = [9.2, 9.9, 10.6]           # desk bangs in the "pakko" scene
FINAL_POPS = [11.6, 11.9, 12.2]    # three signs appear at the end

FONT_PATHS = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    'DejaVuSans-Bold.ttf',
    'arialbd.ttf',
    '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
]


@lru_cache(maxsize=None)
def font(size):
    for path in FONT_PATHS:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            pass
    return ImageFont.load_default()


def clamp(a):
    return max(0.0, min(1.0, a))


def ease(a):
    a = clamp(a)
    return a * a * (3 - 2 * a)


def back_out(a):
    """Grows past 1 and settles back: a bouncy pop."""
    a = clamp(a)
    c = 2.2
    return 1 + (c + 1) * (a - 1) ** 3 + c * (a - 1) ** 2


def scene_index(t):
    return max(n for n, s in enumerate(STARTS) if t >= s)


# ----------------------------------------------------------------- audio ---

def tone(freq, dur, vol=1.0, decay=4.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return vol * np.sin(2 * np.pi * freq * tt) * np.exp(-decay * tt)


def add(track, sound, at):
    i = int(at * SR)
    if i >= len(track):
        return
    j = min(len(track), i + len(sound))
    track[i:j] += sound[:j - i]


def decode_audio(path):
    """Any audio file -> mono float32 at SR, using ffmpeg."""
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1',
         '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def voice_clip(n, text, tmp):
    for ext in ('mp3', 'wav', 'm4a', 'ogg'):
        path = os.path.join('voice', f'{n}.{ext}')
        if os.path.exists(path):
            return decode_audio(path), 'file'
    if shutil.which('espeak-ng'):
        out = os.path.join(tmp, f'v{n}.wav')
        subprocess.run(['espeak-ng', '-v', 'fi', '-s', '140', '-p', '25',
                        '-w', out, text], check=True)
        return decode_audio(out), 'espeak'
    return None, None


def build_audio(tmp, with_voice=True):
    n = SECONDS * SR
    tt = np.arange(n) / SR

    # voice
    voice = np.zeros(n, dtype=np.float32)
    used = set()
    for k, (start, _, _, text) in enumerate(SCENES, 1):
        if not with_voice:
            break
        clip, kind = voice_clip(k, text, tmp)
        if clip is not None:
            used.add(kind)
            peak = np.abs(clip).max() or 1
            add(voice, 0.9 * clip / peak, start + 0.2)
    print('Voice:', ', '.join(sorted(used)) if used else 'none (music and effects only)')

    # solemn march: C - F - G - C, one chord every 1.75 s
    music = np.zeros(n, dtype=np.float32)
    chords = [(130.8, 164.8, 196.0), (174.6, 220.0, 261.6),
              (196.0, 246.9, 293.7), (130.8, 164.8, 196.0)]
    beat = 1.75
    for b in range(int(SECONDS / beat) + 1):
        for f in chords[b % 4]:
            add(music, tone(f, beat, 0.10, 1.2) + tone(f * 2, beat, 0.03, 2.5), b * beat)
        for half in (0, beat / 2):   # soft drum
            kick = np.sin(2 * np.pi * 55 * np.arange(int(.25 * SR)) / SR)
            add(music, 0.25 * kick * np.exp(-14 * np.arange(len(kick)) / SR), b * beat + half)
    music *= np.minimum(1, tt / 0.5) * np.minimum(1, (SECONDS - tt) / 0.8)

    # make the music quieter while someone speaks
    env = np.convolve(np.abs(voice), np.ones(4410) / 4410, mode='same')
    music *= 1 - 0.65 * np.clip(env * 8, 0, 1)

    # sound effects
    sfx = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(1)
    for s in STARTS[1:]:                          # whoosh into each scene
        m = int(.35 * SR)
        noise = np.convolve(rng.standard_normal(m), np.ones(12) / 12, mode='same')
        add(sfx, 0.35 * noise * np.sin(np.linspace(0, np.pi, m)), s - 0.3)
    pop_n = int(.09 * SR)
    pop_t = np.arange(pop_n) / SR
    pop = 0.5 * np.sin(2 * np.pi * (500 * pop_t + 4000 * pop_t ** 2)) * np.exp(-30 * pop_t)
    for at in STARTS[1:4] + FINAL_POPS:           # sign pops in
        add(sfx, pop, at + 0.05)
    bo_n = int(.6 * SR)                           # boing for the finger wag
    bo_t = np.arange(bo_n) / SR
    add(sfx, 0.4 * np.sin(2 * np.pi * (220 * bo_t + 6 * np.sin(2 * np.pi * 9 * bo_t)))
        * np.exp(-5 * bo_t), 6.1)
    for at in BANGS:                              # desk thuds
        add(sfx, tone(70, .3, .9, 16), at)
        add(sfx, tone(140, .15, .3, 30), at)
    add(sfx, tone(1318, 1.2, .35, 3), 13.0)   # bell
    add(sfx, tone(1975, 1.0, .15, 4), 13.0)
    for at in (6.6,):                             # car brakes
        m = int(.4 * SR)
        add(sfx, 0.15 * rng.standard_normal(m) * np.exp(-6 * np.arange(m) / SR)
            * np.sin(2 * np.pi * 2500 * np.arange(m) / SR), at)

    mix = music + sfx + voice
    mix /= max(1e-6, np.abs(mix).max()) / 0.95
    path = os.path.join(tmp, 'audio.wav')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())

    # how loud the voice is in each video frame -> mouth opening
    spf = SR // FPS
    frames = SECONDS * FPS
    loud = np.array([np.sqrt(np.mean(voice[i * spf:(i + 1) * spf] ** 2))
                     for i in range(frames)])
    mouth = np.clip(loud / (loud.max() or 1) * 1.4, 0, 1) if used else None
    return path, mouth


# ---------------------------------------------------------------- drawing ---

def moose_shape(d, x, y, k, color=INK, flip=False, leg_phase=None):
    s = -1 if flip else 1

    def P(pts):
        return [(x + s * u * k, y + v * k) for u, v in pts]

    def box(a, b):
        (x1, y1), (x2, y2) = P([a, b])
        return [min(x1, x2), min(y1, y2), max(x1, x2), max(y1, y2)]

    w = lambda n: max(1, int(n * k))
    d.ellipse(box((-90, 0), (80, 90)), fill=color)
    d.line(P([(50, 30), (100, -30)]), fill=color, width=w(45))
    d.ellipse(box((75, -55), (150, -15)), fill=color)
    d.line(P([(30, -85), (85, -40), (140, -90)]), fill=color, width=w(16))
    for n, u in enumerate((-70, -30, 30, 60)):
        sw = 0 if leg_phase is None else 35 * math.sin(leg_phase + n * math.pi / 2)
        d.line(P([(u, 60), (u + sw, 170)]), fill=color, width=w(18))


def warning_sign(d, x, y, r):
    d.polygon([(x, y - r), (x + r * 1.1, y + r * .8), (x - r * 1.1, y + r * .8)],
              fill='#d5232a', outline=INK, width=6)
    d.polygon([(x, y - r * .68), (x + r * .82, y + r * .65), (x - r * .82, y + r * .65)],
              fill='#ffd200')
    moose_shape(d, x, y, r / 300)


def prohibition_sign(d, x, y, r):
    d.ellipse([x - r, y - r, x + r, y + r], fill='#d5232a', outline=INK, width=6)
    d.ellipse([x - r * .78, y - r * .78, x + r * .78, y + r * .78], fill='#ffd200')
    d.text((x, y), '50', font=font(max(8, int(r * .8))), fill=INK, anchor='mm')


def mandatory_sign(d, x, y, r, lift=0.0):
    d.ellipse([x - r, y - r, x + r, y + r], fill='#1565c0', outline='white',
              width=max(4, int(r * .06)))
    y -= lift * r
    d.polygon([(x, y - r * .7), (x + r * .4, y - r * .2), (x + r * .15, y - r * .2),
               (x + r * .15, y + r * .65), (x - r * .15, y + r * .65),
               (x - r * .15, y - r * .2), (x - r * .4, y - r * .2)], fill='white')


def car(d, x, y, color='#2f7de1', lines=0):
    for n in range(lines):
        d.line([(x - 190 - 40 * n, y - 30 + 30 * n), (x - 130 - 40 * n, y - 30 + 30 * n)],
               fill=INK, width=8)
    d.rounded_rectangle([x - 120, y - 40, x + 120, y + 40], 25, fill=color, outline=INK, width=7)
    d.rounded_rectangle([x - 65, y - 85, x + 55, y - 35], 20, fill='#bfe6ff', outline=INK, width=7)
    for wx in (-65, 65):
        d.ellipse([x + wx - 30, y + 15, x + wx + 30, y + 75], fill=INK)


def rays(d, cx, cy, t, color):
    for n in range(12):
        a = t * 0.25 + n * math.pi / 6
        d.polygon([(cx, cy),
                   (cx + 1600 * math.cos(a), cy + 1600 * math.sin(a)),
                   (cx + 1600 * math.cos(a + .22), cy + 1600 * math.sin(a + .22))],
                  fill=color)


def lighter(hex_color, amount=.35):
    r, g, b = (int(hex_color[i:i + 2], 16) for i in (1, 3, 5))
    return tuple(int(c + (255 - c) * amount) for c in (r, g, b))


def hands(t, cy):
    """Where the president's hands are: (left hand, right hand)."""
    i = scene_index(t)
    rest_l, rest_r = (360, 1660), (720, 1660)
    if i == 0:                                         # spreads his arms
        a = ease((t - .2) / .6)
        return ((360 - 170 * a, 1660 - 560 * a + 15 * math.sin(t * 4)),
                (720 + 170 * a, 1660 - 560 * a + 15 * math.sin(t * 4 + 1)))
    if i == 1:                                         # draws a triangle in the air
        p = clamp((t - 2.9) / 1.8) * 3
        pts = [(860, cy - 220), (960, cy + 20), (760, cy + 20), (860, cy - 220)]
        k = min(2, int(p))
        f = p - k
        (x1, y1), (x2, y2) = pts[k], pts[k + 1]
        return rest_l, (x1 + (x2 - x1) * f, y1 + (y2 - y1) * f)
    if i == 2:                                         # wags his finger
        up = ease((t - 5.6) / .4)
        wag = 45 * math.sin(2 * math.pi * 3 * (t - 6.0)) if t > 6.0 else 0
        return rest_l, (720 + 110 * up + wag, 1660 - 640 * up)
    if i == 3:                                         # bangs the desk
        lift = min(1.0, min(abs(t - b) for b in BANGS) / .3)
        return rest_l, (760, 1660 - 230 * ease(lift))
    return rest_l, rest_r                              # bows


def president(d, t, mouth_open):
    i = scene_index(t)
    bow = 70 * math.sin(math.pi * clamp((t - 12.6) / 1.2)) if i == 4 else 0
    cy = 1330 + 8 * math.sin(t * 5) + bow
    shoulders = [(370, cy + 200), (710, cy + 200)]
    d.rounded_rectangle([290, cy + 120, 790, H + 60], 120, fill='#243554', outline=INK, width=10)
    d.polygon([(470, cy + 125), (610, cy + 125), (540, cy + 300)], fill='white')
    d.polygon([(520, cy + 135), (560, cy + 135), (578, cy + 290), (540, cy + 340),
               (502, cy + 290)], fill='#1565c0')
    d.ellipse([390, cy - 170, 690, cy + 140], fill='#f4c29a', outline=INK, width=10)
    d.pieslice([385, cy - 185, 695, cy + 60], 180, 360, fill='#c9ced6', outline=INK, width=8)
    blink = int(t * FPS) % 70 < 3
    for x in (480, 600):
        d.ellipse([x - 38, cy - 30, x + 38, cy + 40], outline=INK, width=9)
        if blink:
            d.line([(x - 14, cy + 5), (x + 14, cy + 5)], fill=INK, width=6)
        else:
            d.ellipse([x - 10, cy - 5, x + 10, cy + 15], fill=INK)
    brow = -12 if i in (2, 3) else 0            # stern eyebrows
    d.line([(450, cy - 55 - brow), (510, cy - 50 + brow)], fill=INK, width=9)
    d.line([(570, cy - 50 + brow), (630, cy - 55 - brow)], fill=INK, width=9)
    d.line([(518, cy), (562, cy)], fill=INK, width=8)
    d.ellipse([505, cy + 75, 575, cy + 85 + 40 * mouth_open], fill='#7a2e2e', outline=INK, width=6)

    for sh, hand, left in zip(shoulders, hands(t, cy), (True, False)):
        d.line([sh, hand], fill='#243554', width=70)
        hx, hy = hand
        d.ellipse([hx - 42, hy - 42, hx + 42, hy + 42], fill='#f4c29a', outline=INK, width=7)
        if not left and i == 2:                     # pointing finger
            d.rounded_rectangle([hx - 12, hy - 110, hx + 12, hy - 30], 12,
                                fill='#f4c29a', outline=INK, width=6)


def desk(d, t):
    shake = 0
    for b in BANGS:
        if 0 <= t - b < .2:
            shake = 10 * math.sin((t - b) * 90) * (1 - (t - b) / .2)
    d.rectangle([190, 1680 + shake, 890, H], fill='#8a5a32', outline=INK, width=10)
    d.text((540, 1790 + shake), 'PRESIDENTTI\nTIMO', font=font(56),
           fill='white', anchor='mm', align='center')


def frame(t, mouth_open):
    i = scene_index(t)
    start, bg, caption, _ = SCENES[i]
    im = Image.new('RGB', (W, H), bg)
    d = ImageDraw.Draw(im)
    rays(d, 540, 780, t, lighter(bg))

    # caption pops in
    pop = back_out((t - start) / .35)
    d.rounded_rectangle([50 + 40 * (1 - pop), 90 + 20 * (1 - pop),
                         1030 - 40 * (1 - pop), 390 - 20 * (1 - pop)],
                        50, fill='white', outline=INK, width=10)
    d.multiline_text((540, 240), caption, font=font(max(10, int(76 * min(1.05, pop)))),
                     fill=INK, anchor='mm', align='center')

    bob = 10 * math.sin(t * 3)
    if i == 1:
        warning_sign(d, 540, 780 + bob, int(300 * back_out((t - start) / .45)))
    elif i == 2:
        prohibition_sign(d, 540, 780 + bob, int(300 * back_out((t - start) / .45)))
    elif i == 3:
        lift = .08 * abs(math.sin(t * 6))
        mandatory_sign(d, 540, 780 + bob, int(300 * back_out((t - start) / .45)), lift)
    else:
        sizes = [back_out((t - p) / .4) for p in FINAL_POPS] if i == 4 else [back_out(t / .5)] * 3
        for n, sign in enumerate((warning_sign, prohibition_sign, mandatory_sign)):
            r = int(130 * sizes[n])
            if r > 2:
                sign(d, 220 + 320 * n, 760 + 10 * math.sin(t * 3 + n), r)

    if mouth_open is None:
        mouth_open = abs(math.sin(t * 10)) * .75
    president(d, t, mouth_open)
    desk(d, t)

    # in front of the desk
    if i == 1 and 3.0 < t < 5.5:                  # moose runs across
        x = 1250 - 1500 * (t - 3.0) / 2.5
        moose_shape(d, x, 1520, .75, color='#5b3a1e', flip=True, leg_phase=t * 18)
    if i == 2:                                    # car speeds in and brakes
        x = -200 + 1060 * ease((t - 5.8) / .9)
        car(d, x, 1600, '#e8483f', lines=3 if t < 6.7 else 0)

    # quick white flash when a new scene starts
    flash = max((1 - (t - s) / .15 for s in STARTS[1:] if 0 <= t - s < .15), default=0)
    if flash > 0:
        im = Image.blend(im, Image.new('RGB', (W, H), 'white'), .6 * flash)
    return im


def main():
    with tempfile.TemporaryDirectory() as tmp:
        audio, mouth = build_audio(tmp)
        ff = subprocess.Popen(
            ['ffmpeg', '-y', '-loglevel', 'error',
             '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
             '-i', audio, '-map', '0:v', '-map', '1:a',
             '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
             '-c:a', 'aac', '-b:a', '160k', '-shortest', OUT],
            stdin=subprocess.PIPE)
        for n in range(SECONDS * FPS):
            ff.stdin.write(frame(n / FPS, None if mouth is None else mouth[n]).tobytes())
        ff.stdin.close()
        ff.wait()
    print('Saved', OUT)


if __name__ == '__main__':
    main()
