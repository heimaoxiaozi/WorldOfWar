# 种族资源点：python3 res.py elf   （读 elf_res.jpg，2x2：粮 木 / 土 铁）→ sprites.json 的 {族}_f_{g,w,c,i}
import sys,json,base64,io
import numpy as np,cv2
from PIL import Image
from cut9 import key
from grade import sat
r=sys.argv[1];im=cv2.imread(f'{r}_res.jpg');f,a=key(im)
if r in('yao','mech'):   # 竹子、温室本身偏绿：只压到和最亮的另一色齐平，不压成褐色
    I=im.astype(np.float32);bg=np.median(I[:14].reshape(-1,3),0);k=I[...,1]-np.maximum(I[...,0],I[...,2]);a=1-np.clip((k-30)/170,0,1);a[a<.06]=0
    f=np.clip((I-bg*(1-a[...,None]))/np.maximum(a,.05)[...,None],0,255);ed=cv2.dilate((a<.9).astype(np.uint8),np.ones((5,5)))>0;mx=np.maximum(f[...,0],f[...,2]);f[...,1]=np.minimum(f[...,1],np.where(ed,mx*.86+np.minimum(f[...,0],f[...,2])*.1,mx*.985))
H,W=a.shape
n,lab,st,ce=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8),connectivity=8);grp={}
for i in range(1,n):
    if st[i,4]>=400: grp.setdefault(int(ce[i][1]*2//H)*2+int(ce[i][0]*2//W),[]).append(i)
J='/home/claude/sg/sprites.json';d=json.load(open(J));S=Image.new('RGB',(1600,420),{'elf':(60,78,52),'bug':(78,66,86),'demon':(74,60,58),'yao':(96,84,68),'mech':(70,76,82)}[r])
for j,k in enumerate('gwci'):
    m=cv2.dilate(np.isin(lab,grp[j]).astype(np.uint8),np.ones((5,5)));al=a*m
    ys=np.where(m.any(1))[0];y0,y1=ys[0],ys[-1];q=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)
    t=np.clip((np.arange(H)[:,None]-(y0+(y1-y0)*.5))/((y1-y0)*.14),0,1);al=al*(1-t+t*np.clip((q-3)/22,0,1))
    ys,xs=np.where(al>.05);x=np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    if r=='elf': e=np.clip(np.minimum(x[...,0],x[...,2])-x[...,1]+6,0,None);p=(e>8)&(x[...,2]>x[...,1]);x[...,0]-=np.where(p,e*1.5,0);x[...,2]-=np.where(p,e,0);x=np.clip(x,0,255)
    c=x[...,2::-1].astype(np.float32);c=np.clip(sat(c,.88)*(1.05 if r=='demon' else .95),0,255)
    A=Image.fromarray(np.dstack([c,x[...,3]]).astype(np.uint8));A.save(f'{r}_f_{k}.png');A.thumbnail((360,360),Image.LANCZOS)
    b=io.BytesIO();A.save(b,'WEBP',quality=84);d[f'{r}_f_{k}']=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),A.width,A.height];S.paste(A,(20+j*395,30),A);print(k,A.size,len(grp[j]))
json.dump(d,open(J,'w'));S.save('rc.png')
