"""Финская озвучка: pip install piper-tts, затем python voice.py. Тексты берутся из LINES в film.js."""
import re,pathlib,subprocess,sys
R=pathlib.Path(__file__).parent;V='fi_FI-harri-medium';o=R/'voice';o.mkdir(exist_ok=True)
js=(R/'film.js').read_text();js=js[js.index('const LINES'):js.index('const SLOTS')]
subprocess.run([sys.executable,'-m','piper.download_voices',V,'--data-dir',str(o)],check=True)
for i,(_,_,t) in enumerate(re.findall(r"\[([\d.]+),([\d.]+),'([^']+)'\]",js)):
    subprocess.run([sys.executable,'-m','piper','-m',V,'--data-dir',str(o),'-f',str(o/f'{i:02d}.wav'),'--',t],check=True);print(i,t)
