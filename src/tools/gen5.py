# 武将头像：python3 gen5.py → sprites.json 的 {族}_g1..g5（一排五人，青底，自动裁成头像）
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
J='/home/claude/sg/sprites.json';d=json.load(open(J));S=Image.new('RGB',(5*200,6*200),(60,44,28));tot=0
for y,r in enumerate('human bug demon elf yao mech'.split()):
    im=cv2.imread(f'gen_{r}.jpg');f,a=key(im);H,W=a.shape;base=int(H*.7155)
    for j in range(5):
        x0=int(W*(.0128+j*.1953));x1=int(W*(.0128+(j+1)*.1953));A=a[:base,x0:x1].copy();n,l,s,_=cv2.connectedComponentsWithStats((A>.3).astype(np.uint8));k=1+np.argmax(s[1:,4]);A*=cv2.dilate((l==k).astype(np.uint8),np.ones((7,7)))
        ys,xs=np.where(A>.3);top=max(0,ys.min()-6);cx=(xs.min()+xs.max())//2;side=min(490,base-top) if base-top>380 else 380;top=min(top,base-side);X=max(0,min(x1-x0-side,cx-side//2)) if x1-x0>=side else 0
        c=np.dstack([f[top:top+side,x0+X:x0+X+side],(A[top:top+side,X:X+side]*255)]).clip(0,255).astype(np.uint8)
        P=Image.new('RGBA',(side,side));P.paste(Image.fromarray(c[...,[2,1,0,3]]),((side-c.shape[1])//2,0));P=P.resize((184,184),Image.LANCZOS);b=io.BytesIO();P.save(b,'WEBP',quality=86,method=6);tot+=len(b.getvalue())
        d[f'{r}_g{j+1}']=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),184,184];S.paste(P,(j*200+8,y*200+8),P)
json.dump(d,open(J,'w'));S.save('/tmp/gens.png');print(tot//1024,'KB')
