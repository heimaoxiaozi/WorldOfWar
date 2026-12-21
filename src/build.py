# 合成单文件网页：python3 src/build.py  →  public/index.html
import os
S=os.path.dirname(os.path.abspath(__file__));R=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
p=R('page.html')
for k,f in(('/*RULES*/','rules.js'),('/*SPRITES*/','sprites.json'),('/*GAME*/','game.js'),('/*HOME*/','home.js')):p=p.replace(k,R(f))
open(os.path.join(S,'..','public','index.html'),'w',encoding='utf-8').write(p);print(len(p))
