"""Музыка и звуки синтезируются с нуля (без чужих треков). Если есть папка voice/ с 00.wav, 01.wav..., голос подмешивается."""
import numpy as np,re,json,pathlib,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from scipy.io import wavfile
R=pathlib.Path(__file__).parent;S=44100;js=(R/'film.js').read_text()
LN=[(float(a),float(b),t) for a,b,t in re.findall(r"\[([\d.]+),([\d.]+),'([^']+)'\]",js[js.index('const LINES'):js.index('const SLOTS')])]
REV=[float(a) for a in re.findall(r"',([\d.]+)\]",js[js.index('const SLOTS'):js.index('const e3')])]
D=sum(float(d) for d in re.findall(r"^\{d:([\d.]+)",js,re.M));N=int(D*S);mix=np.zeros((N,2));rs=np.random.default_rng(3)
def put(x,t,g=1,p=0):
    i=int(t*S);x=x[:max(0,N-i)];mix[i:i+len(x),0]+=x*g*min(1,1-p);mix[i:i+len(x),1]+=x*g*min(1,1+p)
T=lambda d:np.arange(int(d*S))/S
flt=lambda x,f,k:sosfilt(butter(2,f,k,fs=S,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=.5):t=T(d);f=hz(m);return (np.sin(6.283*f*t)+.5*np.sin(6.283*2*f*t)*np.exp(-t*9)+.25*np.sin(6.283*3*f*t)*np.exp(-t*16))*np.exp(-t*7)*np.minimum(1,t*400)
def bass(m,d):t=T(d);f=hz(m);return np.tanh(1.6*np.sin(6.283*f*t)+.5*np.sin(6.283*2*f*t))*np.exp(-t*3)*np.minimum(1,t*200)*np.minimum(1,(d-t)*60)
t=T(.28);kick=np.sin(6.283*(48*t+70*(1-np.exp(-t*28))/28*1.6))*np.exp(-t*13)
t=T(.16);clap=flt(rs.normal(size=len(t)),[900,5000],'band')*np.exp(-t*26)
t=T(.05);hat=flt(rs.normal(size=len(t)),7500,'high')*np.exp(-t*90)
CH=[(45,[57,60,64,69]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
bt=.5;end=D-1.5
for i in range(int(end/bt)):
    a=i*bt;r,c=CH[int(a//2)%4];wint=43.5<=a<48.5
    if a>=2 and not wint:put(kick,a,.62)
    if a>=4 and i%2 and not wint:put(clap,a,.20)
    if a>=2:
        for k in(.25,):put(hat,a+k,.13,.3)
        put(hat,a,.06,-.3)
    if not wint:put(bass(r-12 if r>43 else r,.24),a+(.25 if i%2 else 0),.26)
    for k in range(2):
        m=c[(i*2+k)*3%4]+(12 if (i+k)%3==0 else 0);put(pluck(m),a+k*.25,.13 if not wint else .16,(-.4,.4)[k])
def pad(ns,d):
    t=T(d);return flt(sum(np.sin(6.283*hz(n)*t+.4*np.sin(6.283*.3*t+n)) for n in ns),1400,'low')*np.minimum(1,t*1.5)*np.minimum(1,(d-t)*1.5)/len(ns)
for i in range(int(D/2)):put(pad(CH[i%4][1],2.3),i*2,.12)
put(pluck(57,2)+pluck(69,2)+pluck(76,2),end,.3)
# мотор, ветер зимой
t=T(D);en=flt(np.sign(np.sin(6.283*52*t+1.5*np.sin(6.283*.23*t)))*.5+rs.normal(size=N)*.25,260,'low');mix+=(en*.075)[:,None]
w=flt(rs.normal(size=N),[250,900],'band')*(.6+.4*np.sin(6.283*.35*t))*np.clip((t-43.3)*3,0,1);mix+=(w*.12)[:,None]
def whoosh(d=.45):t=T(d);x=rs.normal(size=len(t));e=np.sin(np.pi*t/d)**2;return flt(x,[500,4200],'band')*e
for c in[4,10.5,16.5,24,30.5,37.5,43.5,50]:put(whoosh(),c-.24,.42)
for c in[6,7.5,9.5,13,15,19,20.5,26.5,33,34,39,46]:put(whoosh(.22),c-.11,.16)
for i,a in enumerate(REV):
    t=T(.12);put(np.sin(6.283*(260*t+1500*t*t))*np.sin(np.pi*t/.12),a-.02,.35)
    t=T(1.1);f=hz(76+[0,2,4,5,7,9,12][i]);put((np.sin(6.283*f*t)+.4*np.sin(6.283*2.76*f*t)*np.exp(-t*6))*np.exp(-t*4.5),a+.04,.26);put(kick,a,.8)
    t=T(.05);put(np.sin(6.283*1900*t)*np.exp(-t*70),a+.64,.3)
# рывок троса, гудок друга, мяч, сцепка
for a in(7.55,8.25,8.95):t=T(.12);put(np.sin(6.283*(150*t-280*t*t))*np.exp(-t*30),a,.5)
for a in(16.9,17.18):t=T(.2);put(np.tanh(2*(np.sin(6.283*392*t)+np.sin(6.283*494*t)))*np.minimum(1,t*80)*np.minimum(1,(.2-t)*50),a,.10,-.3)
t=T(.25);cl=(rs.normal(size=len(t))*np.exp(-t*60)+np.sin(6.283*740*t)*np.exp(-t*22)*.7);put(cl,33.62,.38);put(cl*.6,20.1,.3)
t=T(1.6);put(flt(rs.normal(size=len(t)),[300,7000],'band')*(t/1.6)**3,40.4,.3)
v=np.zeros(N);n=0
for i,(a,b,_) in enumerate(LN):
    p=R/'voice'/f'{i:02d}.wav'
    if not p.exists():continue
    r,x=wavfile.read(p);x=x.astype(float)/32768;x=x.mean(1) if x.ndim>1 else x;nx=LN[i+1][0] if i+1<len(LN) else D;k=len(x)/r/(nx-a-.08)
    if k>1:
        q=R/'voice'/'fit.wav';subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-af',f'atempo={min(k,2):.3f}',q],check=True);r,x=wavfile.read(q);x=x.astype(float)/32768;q.unlink()
        if k>1.35:print('ВНИМАНИЕ: фраза',i,'ускорена в',round(k,2),'раза')
    x=resample_poly(x,S,r);j=int(a*S);x=x[:N-j];v[j:j+len(x)]+=x;n+=1
if n:
    v=v/max(1e-6,np.abs(v).max());e=sosfilt(butter(1,4,'low',fs=S,output='sos'),np.abs(v));mix*=(1-.62*np.clip(e*9,0,1))[:,None];mix+=(v*.95)[:,None]
print('реплик с голосом:',n)
mix=np.tanh(mix/np.abs(mix).max()*1.5);mix[-int(.4*S):]*=np.linspace(1,0,int(.4*S))[:,None]
wavfile.write(R/'mix.wav',S,(mix/np.abs(mix).max()*.93*32767).astype(np.int16))
