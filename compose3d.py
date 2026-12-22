"""Helper for the 3D version.

    python compose3d.py audio                 -> build/audio.wav + build/mouth.json
    python compose3d.py final [output.mp4]    -> frames + captions + sound = video

Sound, voice (voice/1.mp3 ... voice/5.mp3 or espeak-ng) and captions come
from make_video.py, so both versions use the same texts.
"""
import glob
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw

import make_video as mv

BUILD = 'build'


def make_audio():
    os.makedirs(BUILD, exist_ok=True)
    _, mouth = mv.build_audio(BUILD)
    with open(os.path.join(BUILD, 'mouth.json'), 'w') as fh:
        json.dump(None if mouth is None else [float(x) for x in mouth], fh)


def caption(im, t):
    i = mv.scene_index(t)
    start, _, text, _ = mv.SCENES[i]
    d = ImageDraw.Draw(im)
    pop = mv.back_out((t - start) / .35)
    d.rounded_rectangle([50 + 40 * (1 - pop), 90 + 20 * (1 - pop),
                         1030 - 40 * (1 - pop), 390 - 20 * (1 - pop)],
                        50, fill='white', outline=mv.INK, width=10)
    d.multiline_text((540, 240), text, font=mv.font(max(10, int(76 * min(1.05, pop)))),
                     fill=mv.INK, anchor='mm', align='center')
    flash = max((1 - (t - s) / .15 for s in mv.STARTS[1:] if 0 <= t - s < .15), default=0)
    if flash > 0:
        im = Image.blend(im, Image.new('RGB', im.size, 'white'), .6 * flash)
    return im


def make_video(out):
    frames = sorted(glob.glob(os.path.join(BUILD, 'frames', '*.png')))
    if not frames:
        sys.exit('No frames in build/frames: did Blender run?')
    numbers = [int(os.path.basename(f)[:4]) for f in frames]
    total = mv.SECONDS * mv.FPS
    ff = subprocess.Popen(
        ['ffmpeg', '-y', '-loglevel', 'error',
         '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{mv.W}x{mv.H}', '-r', str(mv.FPS),
         '-i', '-', '-i', os.path.join(BUILD, 'audio.wav'), '-map', '0:v', '-map', '1:a',
         '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '160k', '-shortest', out],
        stdin=subprocess.PIPE)
    k, current, current_n = 0, None, -1
    for n in range(total):
        while k + 1 < len(numbers) and numbers[k + 1] <= n:   # quick preview: reuse frames
            k += 1
        if k != current_n:
            current = Image.open(frames[k]).convert('RGB').resize((mv.W, mv.H), Image.LANCZOS)
            current_n = k
        ff.stdin.write(caption(current.copy(), n / mv.FPS).tobytes())
    ff.stdin.close()
    ff.wait()
    print('Saved', out)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'audio':
        make_audio()
    elif len(sys.argv) > 1 and sys.argv[1] == 'final':
        make_video(sys.argv[2] if len(sys.argv) > 2 else 'merkit_presidentti_3d.mp4')
    else:
        sys.exit(__doc__)
