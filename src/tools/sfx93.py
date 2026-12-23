# v93：重选音效。规则：打斗声不能尖（2.5kHz 以上能量压低），按听感响度分层，全部 CC0
import sys,glob,os,json,base64,subprocess,wave,numpy as np
sys.path.insert(0,'/tmp/sfx');from an import load,meas
from scipy.signal import butter,sosfilt
SR=44100;N='/tmp/sfx/new/';O='/tmp/sfx/out/';C='/tmp/sfx/cur/';os.makedirs(O,exist_ok=True)
def F(n):
    d,_,f=n.partition('/')
    r=[p for p in glob.glob(N+d+'/**/*',recursive=True) if os.path.basename(p).rsplit('.',1)[0]==f];assert r,n;return r[0]
def src(n,a=0,L=None,r=1):
    y=load(C+n[4:]+'.mp3') if n.startswith('cur/') else load(F(n));y=y[int(a*SR):]
    if not a:
        i=np.argmax(np.abs(y)>np.abs(y).max()*.03);y=y[max(0,i-60):]
    if r!=1:m=int(len(y)/r);y=np.interp(np.arange(m)*r,np.arange(len(y)),y)
    y=y[:int(L*SR)] if L else y
    return (y/(np.abs(y).max()+1e-9)).astype(np.float64)
def lay(*q):   # (声音, 音量, 几秒后)
    n=max(len(y)+int(t*SR) for y,v,t in q);o=np.zeros(n)
    for y,v,t in q:i=int(t*SR);o[i:i+len(y)]+=y*v
    return o
def soft(y,lp=5200,pres=.5,hp=70):   # 去尖：高频滚降 + 压 2.5-6kHz
    y=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),y);y=sosfilt(butter(2,lp,'low',fs=SR,output='sos'),y)
    return y-(1-pres)*sosfilt(butter(1,[2300,6500],'band',fs=SR,output='sos'),y) if pres<1 else y
def Aw(f):return (12194**2*f**4)/((f**2+20.6**2)*np.sqrt((f**2+107.7**2)*(f**2+737.9**2))*(f**2+12194**2)+1e-9)*1.2589
def put(k,y,db,L=None,fo=None):
    if L:y=y[:int(L*SR)]
    n=len(y);f=int((fo or min(.12,n/SR*.35))*SR);y=y.copy();y[-f:]*=np.linspace(1,0,f)**1.5;y[:44]*=np.linspace(0,1,44)
    ya=np.fft.irfft(np.fft.rfft(y,n)*Aw(np.fft.rfftfreq(n,1/SR)),n);w=2205;e=max(np.sqrt((ya[i:i+w]**2).mean()) for i in range(0,max(1,n-w),w//2))
    y*=10**(db/20)/e;p=np.abs(y).max()
    if p>.8:y=np.tanh(y/p*1.6)/np.tanh(1.6)*.8   # 尖峰压平，不爆音
    w=wave.open('/tmp/sfx/t.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/sfx/t.wav','-b:a','64k','-map_metadata','-1',O+k+'.mp3'],check=True)
W='wow1/'
# 兵器：真兵器录音（多取木柄碰刀刃）+ 闷的身体声
thud=src('impact/qubodupImpactMeat01',L=.3);wd=src('metalwood/wood_hit_05',L=.3)
put('clash1',soft(lay((src(W+'Axe Sabre Haft on Blade',1.455,.4),1,0),(wd,.5,0)),4800),-24)
put('clash2',soft(lay((src(W+'Axe Norse Sword Haft on Blade',1.845,.4),1,0),(wd,.45,.005)),4600),-24)
put('clash3',soft(lay((src(W+'Axe Katana Haft on Blade',4.725,.4),1,0),(wd,.5,0)),4800),-24)
put('clash4',soft(lay((src(W+'Mace Seax Blade',.095,.4),1,0),(wd,.6,0)),4200),-25)
sw=src('rpgpack/swing');sw2=src('rpgpack/swing2');sw3=src('swishes/swish-9')
put('slash1',soft(lay((sw,.8,0),(thud,1,.07)),3600),-26)
put('slash2',soft(lay((sw2,.8,0),(src('impact/qubodupImpactMeat02',L=.3),1,.06)),3600),-26)
put('slash3',soft(lay((sw3,.9,0),(src('impact/qubodupImpactMeat01',L=.3,r=.82),1,.08)),3600),-26)
put('hit1',soft(src(W+'Mace Spear Haft',2.985,.3),4200),-28)
put('hit2',soft(src('sfx100/hit_03',L=.3),4200),-29)
put('hit3',soft(src('metalwood/wood_hit_04',L=.3),3800),-29)
put('metal1',soft(src('breakhit/bfh1_metal_hit_04',L=.35),4200),-28)
put('metal2',soft(src('cur/metal2'),4200),-28)
put('bow1',soft(lay((sw3,1,0),(src('metalwood/wood_misc_08',L=.15,r=1.3),.5,0)),4000),-28)
put('bow2',soft(src('cur/bow2'),4000,1),-28)
put('fire1',soft(src('rpg80/spell_fire_05',L=.9),3600),-27,fo=.4)
put('fire2',soft(src('cur/fire2'),4000,.8),-26)
put('magic1',soft(src('cur/magic1'),3800),-28)
put('magic2',soft(src('rpg80/spell_01',r=.75),3200),-28)
put('spit1',soft(src('rpgpack/slime5'),3800),-28);put('spit2',soft(src('rpgpack/slime4'),3800),-28)
put('laser1',soft(src('cur/laser1'),3800,.8),-28);put('laser2',soft(src('cur/laser2'),3600,.8),-28)
put('boom',soft(src('cur/boom'),4000,1,35),-24,fo=.4)
put('bug1',soft(src('rpgpack/slime7',r=.85),3400),-29);put('bug2',soft(src('rpgpack/slime8',r=.8),3200),-29)
put('beast1',src('cur/beast1',r=1.35),-26);put('beast2',soft(src('creat2/monster_08'),3800),-28)
put('shade1',soft(src('cur/shade1'),3600,.8),-29);put('shade2',soft(src('cur/shade2'),3600,.8),-29)
put('die1',soft(src('cur/die1'),3400),-28);put('die2',soft(src('cur/die2'),3800),-28);put('die3',src('cur/die3',r=1.35),-27)
# 大场面
put('cry',soft(src('cur/cry'),3800,.6),-21,3.2,1.3);put('horn',src('cur/horn'),-24,3.6,1.2)
put('win',soft(src('cur/win'),5500,.7),-22,6,2);put('lose',src('cur/lose'),-24,6,2)
put('gallop',src('cur/gallop'),-27);put('march',src('cur/march'),-26)
# 界面
dr=src('breakhit/bfh1_wood_hit_01',r=.5)
put('open',soft(src('RPGsounds_Kenney/bookOpen'),4000),-36);put('err',src('cur/err'),-36);put('tap',src('cur/tap'),-38)
hm=src('metalwood/wood_hammer_01');put('build',soft(lay((hm,1,0),(hm,.8,.19),(src('breakhit/bfh1_metal_hit_02',L=.3),.25,.19)),4200),-28)
put('draw',soft(src('RPGsounds_Kenney/drawKnife3'),4200),-30)
put('coin',soft(src('rpg80/item_coins_01'),5200),-31);c1=src('rpg80/item_coins_01');put('loot',soft(lay((c1,1,0),(c1[::1],.7,.13),(dr,.5,0)),5000),-28)
put('perk',soft(src('cur/perk'),4500,.7),-27);put('scout',src('cur/scout'),-28)
put('found',soft(src('cur/found'),3600,.7),-28);put('done',src('cur/done'),-26);put('shield',src('cur/shield'),-25)
put('ready',soft(lay((dr,1,0),(dr,.8,.16),(src('rpgpack/chainmail1',L=.4),.5,.05)),3600),-26)
put('home',soft(src('cur/home'),4000),-27)
cl=src('RPGsounds_Kenney/cloth1');put('flag',soft(lay((dr,1,0),(cl,.9,.05)),3600),-28)
# 来信：展开信纸 + 轻轻一放；low：坏消息，两下闷鼓（号角只给敌军来袭）
put('letter',soft(lay((src('sfx100/paper_02'),.8,0),(src('RPGsounds_Kenney/bookPlace1'),.55,.3)),3600,.45),-31)
put('low',soft(lay((dr,1,0),(dr,.75,.3)),2600),-28)
put('bell',src('cur/bell'),-23,fo=1)
old=json.load(open('/home/claude/sg/audio.json')) if not os.path.exists('/tmp/sfx/old.json') else json.load(open('/tmp/sfx/old.json'))
if not os.path.exists('/tmp/sfx/old.json'):json.dump(old,open('/tmp/sfx/old.json','w'))
miss=[k for k in old if not k.startswith('m_') and not os.path.exists(O+k+'.mp3')];print('没处理到',miss)
R={}
for p in sorted(glob.glob(O+'*.mp3')):
    k=os.path.basename(p)[:-4];R[k]=base64.b64encode(open(p,'rb').read()).decode();m=meas(p);o=meas(C+k+'.mp3') if os.path.exists(C+k+'.mp3') else None
    print(f"{k:7s} {m['d']:.2f}s 响 {o['pa'] if o else 0:6.1f} → {m['pa']:6.1f}  尖 {o['hi']+o['vh'] if o else 0:3.0f}% → {m['hi']+m['vh']:3.0f}%  峰{m['peak']:.1f}")
for k in old:
    if k.startswith('m_'):R[k]=old[k]
json.dump(R,open('/tmp/sfx/audio_new.json','w'));print(sum(len(v) for v in R.values())//1024,'KB')
