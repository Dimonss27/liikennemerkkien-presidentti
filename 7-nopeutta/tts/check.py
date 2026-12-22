import json,pathlib
from faster_whisper import WhisperModel
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8');R={}
for p in sorted(pathlib.Path('takes').rglob('*.wav')):
    s,_=m.transcribe(str(p),language='fi',beam_size=5,word_timestamps=True,condition_on_previous_text=False);s=list(s)
    R[p.name]=dict(text=' '.join(q.text.strip() for q in s),lp=sum(q.avg_logprob for q in s)/max(1,len(s)),words=[[w.word.strip(),round(w.start,2),round(w.end,2),round(w.probability,2)] for q in s for w in q.words])
    print(p.name,R[p.name]['text'],flush=True)
json.dump(R,open('check.json','w'),ensure_ascii=False,indent=0)
