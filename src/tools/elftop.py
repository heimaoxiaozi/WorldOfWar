# 精灵族议事厅：原图树冠被图边切掉 → 用自家图的完整树冠补上。python3 elftop.py [save]
import json,base64,io,cv2,sys,numpy as np
from PIL import Image,ImageDraw
from cut9 import key
J='/home/claude/sg/sprites.json';d=json.load(open(J))
def spr(k): return Image.open(io.BytesIO(base64.b64decode(d[k][0].split(',')[1]))).convert('RGBA')
def cut(fn):
    f,a=key(cv2.imread(fn));n,l,s,c=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8),connectivity=8)
    B=[i for i in sorted(range(1,n),key=lambda i:-s[i,4])[:6]];b=min(B,key=lambda i:c[i][0]+c[i][1]*2)
    A=a*cv2.dilate((l==b).astype(np.uint8),np.ones((5,5)));ys,xs=np.where(A>.05);q=np.dstack([f,A*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32)
    b0,g0,r0=q[...,0],q[...,1],q[...,2];t=np.clip((np.minimum(b0,g0)-r0-26)/26,0,1)*np.clip((b0-90)/60,0,1);q[...,:3]*=(1-t*.8)[...,None];q[...,3]*=1-t*.5
    return Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).clip(0,255).astype(np.uint8))
def lab(a): return cv2.cvtColor(np.asarray(a)[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32)
def fix(fn,donor,h0,wk,up,flip=False):
    q=cut(fn);W=330;s=W/q.width;q=q.resize((W,round(q.height*s)),Image.LANCZOS);A=np.asarray(q).copy()
    x=np.where(A[:22,:,3].max(0)>60)[0];cx=(x[0]+x[-1])/2;cw=x[-1]-x[0]
    D=spr(donor);D=D.crop((0,0,D.width,h0));D=D.crop(D.getbbox());k=cw*wk/D.width;D=D.resize((round(D.width*k),round(D.height*k)),Image.LANCZOS)
    if flip:D=D.transpose(0)
    G=np.asarray(D).copy()   # 颜色对齐
    leaf=lambda P,M:(M>200)&(P[...,1]>P[...,0]*1.02)&(P[...,1]>P[...,2]*1.25)
    m1=leaf(A[:26].astype(float),A[:26,:,3]);m2=leaf(G.astype(float),G[...,3]);L1=lab(A[:26])[m1];L=lab(G);L2=L[m2]
    L=(L-L2.mean(0))*np.clip(L1.std(0)/L2.std(0),.8,1.35)+L1.mean(0);G[...,:3]=cv2.cvtColor(L.clip(0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);D=Image.fromarray(G)
    o=Image.new('RGBA',(W,q.height+up),(0,0,0,0));o.alpha_composite(D,(max(0,round(cx-D.width/2)),0))
    rng=np.random.RandomState(3);nz=cv2.GaussianBlur(rng.rand(40,W).astype(np.float32),(0,0),3);nz=(nz-nz.min())/np.ptp(nz);yy=np.arange(40)[:,None]
    A[:40,:,3]=(A[:40,:,3]*np.clip((yy-nz*16)/3,0,1)).astype(np.uint8);o.alpha_composite(Image.fromarray(A),(0,up));return o.crop(o.getbbox())
if __name__=='__main__':
    P=Image.new('RGB',(1500,900),(116,122,80));T=[('elf_store_3',72,1.02,62),('elf_hall2',92,1.0,78),('elf_hall1',92,1.0,78)]
    for r,fn in enumerate(['nb_elf.jpg','nb_elf_3.jpg']):
        for i,(k,h,w,u) in enumerate(T):
            a=fix(fn,k,h,w,u);b=a.resize((a.width*13//10,a.height*13//10),3);P.paste(b,(20+i*490,440+r*450-b.height),b)
    P.save('/tmp/et.png')
