# 一族 8 建筑成长图（3x3，第 9 格空）：python3 nine.py 图.jpg 种族 2|3 → sprites.json 的 {族}_{建筑}_{2|3}
import sys,json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
from grade import sat
p,r,tier=sys.argv[1:4];J='/home/claude/sg/sprites.json';d=json.load(open(J));f,a=key(cv2.imread(p));H,W=a.shape;S=Image.new('RGB',(1500,1500),(140,120,85))
n,lab,st,ce=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8),connectivity=8);G={}
for i in range(1,n):
    if st[i,4]>=60: G.setdefault(int(ce[i][1]*3//H)*3+int(ce[i][0]*3//W),[]).append(i)
for j,k in enumerate('store bar mkt spec f_g f_w f_c f_i'.split()):
    m=cv2.dilate(np.isin(lab,G[j]).astype(np.uint8),np.ones((5,5)));al=a*m
    ys=np.where(m.any(1))[0];y0,y1=ys[0],ys[-1];q=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5);t=np.clip((np.arange(H)[:,None]-(y0+(y1-y0)*.62))/((y1-y0)*.14),0,1);al=al*(1-t+t*np.clip((q-6)/22,0,1))
    ys,xs=np.where(al>.05);x=np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1];c=np.clip(sat(x[...,2::-1].astype(np.float32),.92)*(1.08 if r=='demon' else .97),0,255)
    A=Image.fromarray(np.dstack([c,x[...,3]]).astype(np.uint8));A.save(f'{r}_{k}_{tier}.png');A.thumbnail((370,370),Image.LANCZOS);b=io.BytesIO();A.save(b,'WEBP',quality=80,method=6);d[f'{r}_{k}_{tier}']=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),A.width,A.height];S.paste(A,(60+j%3*495,60+j//3*490),A);print(k,A.size,len(b.getvalue())//1024,end=' | ')
json.dump(d,open(J,'w'));S.save(f'rc_{r}{tier}.png')
