# 地图用三张六族图：地面(3x2 无缝贴图) 树(3x2 洋红底) 侦察兵(2x3 青底) → {族}_tex {族}_tree {族}_sc
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
from grade import sat
J='/home/claude/sg/sprites.json';d=json.load(open(J));O='human elf bug demon yao mech'.split()
def put(k,A,q,*ex):
    b=io.BytesIO();A.save(b,'WEBP',quality=q,method=6);d[k]=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),A.width,A.height,*ex];print(k,A.size,len(b.getvalue())//1024,end=' | ')
R3='human elf bug demon yao mech'.split()
im=cv2.imread('grounds6.jpg').astype(np.float32);S=im.shape[0]//2
for i,r in enumerate(R3):
    y,x=i//3*S,i%3*S;c=im[y+10:y+S-10,x+10:x+S-10];n=c.shape[0];m=90;k=n-m   # 右/下边与左/上边交融，做成无缝
    t=(np.arange(m)/m)[None,:,None];a=c[:,:k].copy();a[:,:m]=c[:,k:]*(1-t)+c[:,:m]*t
    t=(np.arange(m)/m)[:,None,None];e=a[:k].copy();e[:m]=a[k:]*(1-t)+a[:m]*t
    low=cv2.GaussianBlur(np.tile(e,(3,3,1)),(0,0),70)[k:2*k,k:2*k];e=e-(low-low.mean((0,1)))*.7   # 去掉大块明暗，重复时不显眼
    g=e.mean(2,keepdims=True);e=(g+(e-g)*.85);e=e*({'yao':.66,'mech':.72,'human':1.12,'elf':.9,'demon':1.05,'bug':1.05}[r])
    A=Image.fromarray(np.clip(e[...,::-1],0,255).astype(np.uint8)).resize((384,384),Image.LANCZOS);A.save(f'{r}_tex.png');put(f'{r}_tex',A,88)
def cut(p,cols,rows,name,mx,soft,*ex):
    f,a=key(cv2.imread(p));H,W=a.shape;n,lab,st,ce=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8),connectivity=8);G={}
    for i in range(1,n):
        if st[i,4]>=60: G.setdefault(int(ce[i][1]*rows//H)*cols+int(ce[i][0]*cols//W),[]).append(i)
    for j,r in enumerate(O):
        m=cv2.dilate(np.isin(lab,G[j]).astype(np.uint8),np.ones((5,5)));al=a*m
        if soft: ys=np.where(m.any(1))[0];y0,y1=ys[0],ys[-1];q=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5);t=np.clip((np.arange(H)[:,None]-(y0+(y1-y0)*.6))/((y1-y0)*.12),0,1);al=al*(1-t+t*np.clip((q-6)/40,0,1))
        ys,xs=np.where(al>.05);x=np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1];c=np.clip(sat(x[...,2::-1].astype(np.float32),.92)*.97,0,255);A=Image.fromarray(np.dstack([c,x[...,3]]).astype(np.uint8));A.save(f'{r}_{name}.png');A.thumbnail((mx,mx),Image.LANCZOS);put(f'{r}_{name}',A,82,*ex)
cut('trees6.jpg',3,2,'tree',300,1);cut('scouts6.jpg',2,3,'sc',300,0,1)
json.dump(d,open(J,'w'));print()
