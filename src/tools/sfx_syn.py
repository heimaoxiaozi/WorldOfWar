import numpy as np, wave, subprocess
SR=44100
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def bell(f0,dur,parts,seed=1):
    n=int(SR*dur); t=np.arange(n)/SR; r=np.random.default_rng(seed); y=np.zeros(n)
    for ratio,amp,dec in parts:
        f=f0*ratio*(1+r.normal(0,.002)); y+=amp*np.sin(2*np.pi*f*t+r.random()*6)*env(n,.004,dec)*(1+.08*np.sin(2*np.pi*(1.3+ratio*.2)*t))
    return y
def save(name,y,gain=.85):
    y=y/np.max(np.abs(y))*gain; y=np.concatenate([y,np.zeros(int(SR*.05))])
    w=wave.open(name+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
# 升级完成：低沉的符文共鸣（短、不叮咚）
y=bell(196,1.1,[(1,1,.45),(2.01,.45,.3),(2.98,.25,.18),(4.2,.12,.1)],3); n=len(y); t=np.arange(n)/SR
y+=.35*np.sin(2*np.pi*98*t)*env(n,.02,.35)
save('done',y)
# 深钟：古王座、灭国
y=bell(73,3.2,[(1,1,1.6),(2.0,.6,1.1),(2.76,.5,.8),(5.4,.25,.4),(8.9,.12,.25),(.5,.4,1.8)],7); save('bell',y,.9)
# 护罩：上扬的低鸣光罩声
n=int(SR*1.0); t=np.arange(n)/SR; f=np.cumsum(180+260*t**.7)/SR
y=(np.sin(2*np.pi*f)+.5*np.sin(2*np.pi*f*1.5)+.3*np.sin(2*np.pi*f*2.01))*np.minimum(1,t/.08)*np.exp(-t/.45)
r=np.random.default_rng(2).normal(0,1,n); 
from numpy.fft import rfft,irfft
R=rfft(r); fr=np.fft.rfftfreq(n,1/SR); R[(fr<1500)|(fr>5000)]=0; sh=irfft(R,n); y+= .25*sh/np.max(np.abs(sh))*np.exp(-t/.3)
save('shield',y,.7)
