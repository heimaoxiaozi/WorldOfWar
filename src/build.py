# 合成单文件网页 + 版本号：python3 build.py（在仓库里是 python3 src/build.py → public/）
# 每次更新前在 news.json 最前面加一条（id 加 1），更新通知、更新记录、「有新版本」提示都用它
import os,re,json,hashlib
S=os.path.dirname(os.path.abspath(__file__));R=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
O=os.path.join(S,'..','public') if os.path.basename(S)=='src' else S
T=json.loads(R('sprites.json'));p=R('page.html');S2=json.loads(R('audio.json'));NW=json.loads(R('news.json'));GJ=R('game.js').replace('/*SOUND*/',R('sound.js')).replace('/*FIGHT*/',R('vfx.js')+'\n'+R('fight.js')).replace('/*NEWS*/',R('news.js')).replace('/*TALK*/',R('talk.js')+'\n'+R('event.js')+'\n'+R('city.js')+'\n'+R('guide.js')+'\n'+R('end.js'))
def make(spr,art,aud):
    q=p
    for k,f in(('/*RULES*/',R('rules.js')),('/*SPRITES*/',json.dumps(spr)),('/*AUDIO*/',json.dumps(aud)),('/*NEWSJ*/',json.dumps(NW,ensure_ascii=False)),('/*GAME*/',(('window.ART='+json.dumps(art)+';\n') if art else '')+GJ),('/*HOME*/',R('home.js'))):q=q.replace(k,f)
    return q
H=lambda x:hashlib.sha256(x.encode()).hexdigest()[:10]
one=make(T,None,S2);v=H(one)                       # 单机版：全部在一个文件
if O!=S:                                          # 网站版：各族升级图拆开，选了种族才下载
    G={};CV=re.findall(r"'(\w+_G\d)'",re.search(r'const HERO = .*',R('home.js'))[0])
    for k in list(T):
        if k in CV:continue                                                                 # 封面六名武将直接放进网页
        if re.match(r'(boss|prop|gw|ruin)_',k) or k=='mer':G.setdefault('region',{})[k]=T.pop(k);continue        # 地形：大地图才下载
        if re.match(r'(beast|ev|evt)_',k):G.setdefault('event',{})[k]=T.pop(k);continue      # 事件图：有事件才下载
        if re.search(r'_[gG][1-5]$',k):G.setdefault(k.split('_')[0]+'_gen',{})[k]=T.pop(k)   # 武将头像和全身
        elif re.search(r'_(cou|hos|tac|tow|vau|alt)(_[23])?$|_gnd2$',k):G.setdefault(k.split('_')[0],{})[k]=T.pop(k)   # 东区建筑
        elif re.search(r'_[23]$',k):G.setdefault(k.split('_')[0],{})[k]=T.pop(k)
        elif re.search(r'_[shbx]_[pt]$',k):G.setdefault(k.split('_')[0]+'_ev',{})[k]=T.pop(k)   # 进化兵：看到才下载
    os.makedirs(os.path.join(O,'art'),exist_ok=True);A={}
    for r,d in G.items():
        x='Object.assign(SPR,'+json.dumps(d)+');';A[r]=H(x);open(os.path.join(O,'art',r+'.js'),'w').write(x)
    for n,d in (('snd',{k:x for k,x in S2.items() if k[:2]!='m_'}),('mus',{k:x for k,x in S2.items() if k[:2]=='m_'})):
        x='Object.assign(AUD,'+json.dumps(d)+');';A[n]=H(x);open(os.path.join(O,'art',n+'.js'),'w').write(x)
    one=make(T,A,{})
one=one.replace('__BUILD__',v)
open(os.path.join(O,'index.html'),'w',encoding='utf-8').write(one)
json.dump({'v':v,'save':int(re.search(r'const VER = (\d+)',R('rules.js'))[1]),'note':NW[0].get('n') or NW[0]['t']+'：'+'；'.join(l[1] for l in NW[0]['L'])+'。'},open(os.path.join(O,'version.json'),'w',encoding='utf-8'),ensure_ascii=False);print(len(one),v)
