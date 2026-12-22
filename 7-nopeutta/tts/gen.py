import sys,json,pathlib,subprocess,traceback,time
voice,group=sys.argv[1],int(sys.argv[2]);H=pathlib.Path(__file__).parent;O=pathlib.Path('out');O.mkdir(exist_ok=True)
L=json.loads((H/(sys.argv[3] if len(sys.argv)>3 else 'lines.json')).read_text())
import torch;_l=torch.load
def load(*a,**k):k['map_location']='cpu';return _l(*a,**k)
torch.load=load
import soundfile as sf
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m=ChatterboxMultilingualTTS.from_pretrained(device='cpu')
ref=None
if voice=='harri':
    subprocess.run([sys.executable,'-m','piper.download_voices','fi_FI-harri-medium'],check=True)
    ref='ref.wav';subprocess.run([sys.executable,'-m','piper','-m','fi_FI-harri-medium','-f',ref,'--','Moi kaikille! Tänään kerron teille yhden hyvän tarinan. Lähdin aamulla ajamaan kohti mökkiä, ja matkalla sattui kaikenlaista hauskaa.'],check=True)
SET=[dict(exaggeration=.55,cfg_weight=.4,temperature=.75),dict(exaggeration=.75,cfg_weight=.3,temperature=.8)]
for j in range(4 if len(sys.argv)>3 else 2):
    for i,t in enumerate(L):
        s=time.time();torch.manual_seed(1000*group+100*j+i);k=dict(SET[(j+group)%2]);
        if ref:k['audio_prompt_path']=ref
        try:
            w=m.generate(t,language_id='fi',**k);sf.write(O/f'{voice}_{i+(30 if len(sys.argv)>3 else 0):02d}_{group}{j}.wav',w.squeeze().cpu().numpy(),m.sr);print(i,round(w.shape[-1]/m.sr,2),'s audio',round(time.time()-s),'s',flush=True)
        except Exception:traceback.print_exc()
