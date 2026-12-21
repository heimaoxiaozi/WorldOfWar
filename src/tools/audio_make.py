import subprocess,glob,os,json,base64,re
def F(n):
    r=[p for p in glob.glob('**/*',recursive=True) if os.path.basename(p)==n and '__MACOSX' not in p and not p.startswith('out')]
    assert r,n; return r[0]
S={ # 名字: (来源, 裁几秒, 目标响度峰值dB, 其他滤镜)
'tap':('click_001.ogg',.1,-14,''),'open':('bookFlip2.ogg',.4,-12,''),'err':('error_006.ogg',.4,-14,''),'build':('hammer_01.ogg',.5,-8,''),'done':('confirmation_002.ogg',.55,-10,''),'coin':('handleCoins.ogg',.8,-9,''),'perk':('magic1.wav',.9,-9,''),
'march':('drum',2.2,-7,''),'scout':('swing.wav',.3,-9,''),'found':('confirmation_004.ogg',.5,-10,''),'horn':('theircoming3.ogg',4.2,-7,''),'cry':('crowd_shouting.ogg',5,-6,''),
'clash1':('sword_clash.5.ogg',.65,-7,''),'clash2':('sword_clash.2.ogg',.8,-7,''),'clash3':('sword_clash.4.ogg',.8,-7,''),'clash4':('sword_clash.3.ogg',.8,-7,''),
'slash1':('sword.1.ogg',.6,-9,''),'slash2':('sword.4.ogg',.6,-9,''),'slash3':('sword.7.ogg',.6,-9,''),
'hit1':('bfh1_hit_05.ogg',.3,-7,''),'hit2':('bfh1_hit_09.ogg',.3,-7,''),'hit3':('bfh1_hit_11.ogg',.3,-7,''),'metal1':('bfh1_metal_hit_01.ogg',.25,-9,''),'metal2':('bfh1_metal_hit_05.ogg',.35,-9,''),
'bow1':('knifeSlice.ogg',.35,-10,'asetrate=44100*1.35,aresample=44100'),'bow2':('swing3.wav',.15,-10,''),
'fire1':('spell_fire_01.ogg',1,-9,''),'fire2':('spell_fire_07.ogg',.65,-9,''),'magic1':('spell_01.ogg',.6,-10,''),'magic2':('spell_02.ogg',.55,-10,''),'spit1':('spit_01.ogg',.5,-9,''),'spit2':('spit_03.ogg',.4,-9,''),
'laser1':('laserSmall_000.ogg',.4,-11,''),'laser2':('laserSmall_002.ogg',.4,-11,''),'boom':('explosionCrunch_003.ogg',1.3,-4,'bass=g=5'),
'bug1':('bug_01.ogg',.55,-9,''),'bug2':('bug_04.ogg',.45,-9,''),'beast1':('roar_02.ogg',.9,-8,''),'beast2':('monster_02.ogg',.6,-9,''),'shade1':('shade2.wav',.55,-9,''),'shade2':('shade4.wav',.65,-9,''),
'die1':('hurt_02.ogg',.5,-10,''),'die2':('hurt_05.ogg',.45,-10,''),'die3':('grunt_02.ogg',.55,-10,''),
'gallop':('gallop',2.4,-9,''),'win':('victory_0.mp3',8,-6,''),'lose':('defeat_0.mp3',8,-7,''),
'm_map':('Exploration_0.mp3',110,-9,'M'),'m_war':('battle_8.mp3',78,-8,'M')}
def run(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
las=sorted(p for p in glob.glob('x/**/*aser*',recursive=True) if os.path.isfile(p) and '__MACOSX' not in p)
print(las[:12])
# 马蹄、战鼓：用 CC0 脚步声和木鼓声排成节奏
def seq(src,times,out,flt,L):
    n=len(times);inp=[]
    for i in range(n): inp+=['-i',src[i%len(src)]]
    fc=';'.join(f'[{i}]{flt},adelay={int(t*1000)}:all=1,volume={v}[a{i}]' for i,(t,v) in enumerate(times))+';'+''.join(f'[a{i}]' for i in range(n))+f'amix=inputs={n}:normalize=0,apad,atrim=0:{L}[o]'
    run(*inp,'-filter_complex',fc,'-map','[o]','-ac','1','-ar','44100',out)
fs=[F('footstep02.ogg'),F('footstep00.ogg'),F('footstep03.ogg')]
seq(fs,[(b*.4+o,v) for b in range(6) for o,v in ((0,.8),(.1,.6),(.2,1))],'gallop.wav','aresample=44100,asetrate=44100*.62,aresample=44100,bass=g=9',2.4)
seq([F('bfh1_wood_hit_01.ogg')],[(0,1),(.55,.7),(.8,.7),(1.1,1),(1.65,.6)],'drum.wav','aresample=44100,asetrate=44100*.42,aresample=44100,bass=g=12:f=90,lowpass=f=1400',2.4)
os.makedirs('out',exist_ok=True);D={};src={}
for k,(n,L,pk,fl) in S.items():
    p={'gallop':'gallop.wav','drum':'drum.wav','LASER1':las[0],'LASER2':las[1]}.get(n) or F(n);src[k]=os.path.basename(p);mus=fl=='M'
    vf=(fl+',' if fl and not mus else '')+('' if mus else 'silenceremove=start_periods=1:start_threshold=-45dB,')+f'atrim=0:{L},asetpts=N/SR/TB'
    run('-i',p,'-af',vf,'-ac','1','-ar','44100','t.wav');o=subprocess.run(['ffmpeg','-i','t.wav','-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    mx=float(re.search(r'max_volume: ([-\d.]+)',o)[1]);du=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','t.wav'],capture_output=True,text=True).stdout)
    fo=1.5 if mus else .8 if du>3 else min(.12,du*.3)
    run('-i','t.wav','-af',f'volume={pk-mx}dB,afade=t=out:st={max(0,du-fo)}:d={fo}'+(',afade=t=in:d=1' if mus else ''),'-b:a','56k' if mus else '64k','-map_metadata','-1',f'out/{k}.mp3')
    D[k]=base64.b64encode(open(f'out/{k}.mp3','rb').read()).decode();print(k,round(du,2),len(D[k])//1024,end=' | ')
json.dump(D,open('/home/claude/sg/audio.json','w'));json.dump(src,open('src.json','w'));print('\n总 KB',sum(map(len,D.values()))//1024)
