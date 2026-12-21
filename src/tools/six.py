# 六族一张图（2列3行，青底）：python3 six.py 图.jpg 名字 最大边 [soft]   → sprites.json 的 {族}_{名字}
import sys,json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
from grade import sat
p,name,mx=sys.argv[1],sys.argv[2],int(sys.argv[3]);soft=len(sys.argv)>4
J='/home/claude/sg/sprites.json';d=json.load(open(J));im=cv2.imread(p);f,a=key(im);H,W=a.shape;S=Image.new('RGB',(1500,900),(140,120,85))
n,lab,st,ce=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8),connectivity=8);G={}
for i in range(1,n):
    if st[i,4]>=60: G.setdefault(int(ce[i][1]*3//H)*2+int(ce[i][0]*2//W),[]).append(i)
for j,r in enumerate('human elf bug demon yao mech'.split()):
    m=cv2.dilate(np.isin(lab,G[j]).astype(np.uint8),np.ones((5,5)));al=a*m
    if soft:   # 底座边缘柔化，融进城市地面
        ys=np.where(m.any(1))[0];y0,y1=ys[0],ys[-1];q=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5);t=np.clip((np.arange(H)[:,None]-(y0+(y1-y0)*.62))/((y1-y0)*.14),0,1);al=al*(1-t+t*np.clip((q-6)/26,0,1))
    ys,xs=np.where(al>.05);x=np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1];c=np.clip(sat(x[...,2::-1].astype(np.float32),.92)*(1.08 if r=='demon' else .97),0,255)
    A=Image.fromarray(np.dstack([c,x[...,3]]).astype(np.uint8));A.save(f'{r}_{name}.png');A.thumbnail((mx,mx),Image.LANCZOS);b=io.BytesIO();A.save(b,'WEBP',quality=85,method=6);d[f'{r}_{name}']=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),A.width,A.height];t=A.copy();t.thumbnail((480,430));S.paste(t,(10+j%3*495,10+j//3*450),t);print(r,A.size,len(b.getvalue())//1024)
json.dump(d,open(J,'w'));S.save(f'rc_{name}.png')
