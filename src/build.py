# 合成单文件网页 + 版本号：python3 build.py（在仓库里是 python3 src/build.py → public/）
# note.txt 是弹窗里给玩家看的一句更新说明，每次更新前改它
import os,re,json,hashlib
S=os.path.dirname(os.path.abspath(__file__));R=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
O=os.path.join(S,'..','public') if os.path.basename(S)=='src' else S
T=json.loads(R('sprites.json'));p=R('page.html');S2=json.loads(R('audio.json'));GJ=R('game.js').replace('/*SOUND*/',R('sound.js')).replace('/*FIGHT*/',R('fight.js'))
def make(spr,art,aud):
    q=p
    for k,f in(('/*RULES*/',R('rules.js')),('/*SPRITES*/',json.dumps(spr)),('/*AUDIO*/',json.dumps(aud)),('/*GAME*/',(('window.ART='+json.dumps(art)+';\n') if art else '')+GJ),('/*HOME*/',R('home.js'))):q=q.replace(k,f)
    return q
H=lambda x:hashlib.sha256(x.encode()).hexdigest()[:10]
one=make(T,None,S2);v=H(one)                       # 单机版：全部在一个文件
if O!=S:                                          # 网站版：各族升级图拆开，选了种族才下载
    G={}
    for k in list(T):
        if re.search(r'_[23]$',k):G.setdefault(k.split('_')[0],{})[k]=T.pop(k)
    os.makedirs(os.path.join(O,'art'),exist_ok=True);A={}
    for r,d in G.items():
        x='Object.assign(SPR,'+json.dumps(d)+');';A[r]=H(x);open(os.path.join(O,'art',r+'.js'),'w').write(x)
    for n,d in (('snd',{k:x for k,x in S2.items() if k[:2]!='m_'}),('mus',{k:x for k,x in S2.items() if k[:2]=='m_'})):
        x='Object.assign(AUD,'+json.dumps(d)+');';A[n]=H(x);open(os.path.join(O,'art',n+'.js'),'w').write(x)
    one=make(T,A,{})
one=one.replace('__BUILD__',v)
open(os.path.join(O,'index.html'),'w',encoding='utf-8').write(one)
json.dump({'v':v,'save':int(re.search(r'const VER = (\d+)',R('rules.js'))[1]),'note':R('note.txt').strip()},open(os.path.join(O,'version.json'),'w',encoding='utf-8'),ensure_ascii=False);print(len(one),v)
