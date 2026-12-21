# 东区建筑：python3 nb6.py [_2|_3] → sprites.json 的 {族}_{cou|hos|tac|tow|vau|alt}[_2|_3]；图放 nb_{族}[_2|_3].jpg
import json,base64,io,cv2,sys,os,numpy as np
from PIL import Image
from cut9 import key
T=sys.argv[1] if len(sys.argv)>1 else '';J='/home/claude/sg/sprites.json';d=json.load(open(J));K=['cou','hos','tac','tow','vau','alt'];P=Image.new('RGB',(6*240,6*230),(120,112,84));tot=0
for y,r in enumerate(['human','bug','demon','elf','yao','mech']):
    fn=f'nb_{r}{T}.jpg'
    if not os.path.exists(fn): continue
    im=cv2.imread(fn);f,a=key(im);H,W=a.shape;n,l,s,c=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8),connectivity=8);B=sorted(range(1,n),key=lambda i:-s[i,4])[:6];B.sort(key=lambda i:c[i][1]);B=sorted(B[:3],key=lambda i:c[i][0])+sorted(B[3:],key=lambda i:c[i][0]);C=np.array([c[i] for i in B])
    for j,b in enumerate(B):
        L=[b]+[i for i in range(1,n) if i not in B and s[i,4]>40 and np.argmin(((C-c[i])**2).sum(1))==j];m=cv2.dilate(np.isin(l,L).astype(np.uint8),np.ones((5,5)));A=a*m
        ys,xs=np.where(A>.05);q=np.dstack([f,A*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32);b0,g0,r0=q[...,0],q[...,1],q[...,2];t=np.clip((np.minimum(b0,g0)-r0-26)/26,0,1)*np.clip((b0-90)/60,0,1);q[...,:3]*=(1-t*.8)[...,None];q[...,3]*=1-t*.5
        if ys.min()<3:   # 顶上被图边切平的树冠：修成圆的
            h,w=q.shape[:2];yy,xx=np.mgrid[0:h,0:w];top=q[:int(h*.12),:,3].max(0)>30;x0,x1=np.where(top)[0][[0,-1]];cx,rx=(x0+x1)/2,(x1-x0)/2*1.04;ry=h*.17;e=((xx-cx)/rx)**2+((yy-ry)/ry)**2;wob=1+.07*np.sin(xx*.09)+.05*np.sin(xx*.23+1);q[...,3]*=np.where(yy<ry,np.clip((wob-e)*9,0,1),1)
        A=Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).astype(np.uint8));A=A.crop(A.getbbox());A.thumbnail((330,330),3);o=io.BytesIO();A.save(o,'WEBP',quality=84,method=6);tot+=len(o.getvalue());d[f'{r}_{K[j]}{T}']=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height,0];Z=A.copy();Z.thumbnail((230,220));P.paste(Z,(j*240+5,y*230+225-Z.height),Z)
json.dump(d,open(J,'w'));P.save('/tmp/nb.png');print(tot//1024,'KB')
