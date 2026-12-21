# 合成单文件网页 + 版本号：python3 build.py（在仓库里是 python3 src/build.py → public/）
# note.txt 是弹窗里给玩家看的一句更新说明，每次更新前改它
import os,re,json,hashlib
S=os.path.dirname(os.path.abspath(__file__));R=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
O=os.path.join(S,'..','public') if os.path.basename(S)=='src' else S
p=R('page.html')
for k,f in(('/*RULES*/','rules.js'),('/*SPRITES*/','sprites.json'),('/*GAME*/','game.js'),('/*HOME*/','home.js')):p=p.replace(k,R(f))
v=hashlib.sha256(p.encode()).hexdigest()[:10];p=p.replace('__BUILD__',v)
open(os.path.join(O,'index.html'),'w',encoding='utf-8').write(p)
json.dump({'v':v,'save':int(re.search(r'const VER = (\d+)',R('rules.js'))[1]),'note':R('note.txt').strip()},open(os.path.join(O,'version.json'),'w',encoding='utf-8'),ensure_ascii=False);print(len(p),v)
