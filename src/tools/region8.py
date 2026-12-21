# 地形图：python3 region8.py → sprites.json 的 boss_*（首领）、prop_*（树石）
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
J='/home/claude/sg/sprites.json';d=json.load(open(J));im=cv2.imread('region.jpg');f,a=key(im);H,W=a.shape;P=Image.new('RGB',(1700,900),(92,100,72));tot=0
for r,(pre,mx) in enumerate([('boss_',400),('prop_',240)]):
    y0,y1=(0,int(H*.555)) if r==0 else (int(H*.555),H);al=a[y0:y1];ff=f[y0:y1];n,l,s,c=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8),connectivity=8)
    B=sorted(range(1,n),key=lambda i:-s[i,4])[:4];B.sort(key=lambda i:c[i][0]);print([int(s[i,4])//1000 for i in B])
    for j,(b,k) in enumerate(zip(B,['snow','sand','swamp','lava'])):
        x,y,w,h=s[b][:4];L=[b]+[i for i in range(1,n) if i not in B and s[i,4]>150 and x-10<c[i][0]<x+w+10 and min(B,key=lambda q:abs(c[q][0]-c[i][0]))==b]
        m=cv2.dilate(np.isin(l,L).astype(np.uint8),np.ones((5,5)));A=al*m;ys,xs=np.where(A>.05);q=np.dstack([ff,A*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32)
        if k!='snow': b0,g0,r0=q[...,0],q[...,1],q[...,2];t=np.clip((np.minimum(b0,g0)-r0-8)/22,0,1);q[...,:3]*=(1-t*.85)[...,None];q[...,3]*=1-t*.6
        A=Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).astype(np.uint8));A.thumbnail((mx,mx),3);o=io.BytesIO();A.save(o,'WEBP',quality=84,method=6);tot+=len(o.getvalue());d[pre+k]=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height]+([1] if r==0 else [0]);P.paste(A,(j*420+10,r*460+430-A.height),A)
json.dump(d,open(J,'w'));P.save('/tmp/rg.png');print(tot//1024,'KB')
