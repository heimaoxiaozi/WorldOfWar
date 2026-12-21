# 进化士兵图：python3 ev8.py 图 种族 t|p|pt   （4 列；pt = 上排专精、下排坚韧；单排图只写 p 或 t）→ sprites.json 的 {族}_{兵}_{p|t}
import sys,json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
from grade import unitg
p,r,rows=sys.argv[1:4];only=sys.argv[4] if len(sys.argv)>4 else rows
J='/home/claude/sg/sprites.json';d=json.load(open(J));im=cv2.imread(p);f,a=key(im);H,W=a.shape;S=Image.new('RGB',(1500,440*len(only)),(96,104,78))
n,lab,st,ce=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8),connectivity=8);G={};nr=len(rows)
for i in range(1,n):
    if st[i,4]>=90: G.setdefault((int(ce[i][1]*nr//H),int(ce[i][0]*4//W)),[]).append(i)
q=0
for y,e in enumerate(rows):
    if e not in only: continue
    for j,k in enumerate('shbx'):
        L=G[(y,j)];mx=max(st[i,4] for i in L);m=cv2.dilate(np.isin(lab,L).astype(np.uint8),np.ones((5,5)));al=a*m
        ys,xs=np.where(al>.05);x=np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
        A=unitg(Image.fromarray(np.dstack([x[...,2::-1],x[...,3]]).astype(np.uint8)),r);A.thumbnail((340,340),Image.LANCZOS);b=io.BytesIO();A.save(b,'WEBP',quality=84,method=6)
        d[f'{r}_{k}_{e}']=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),A.width,A.height,1];S.paste(A,(10+j*370,20+q*440),A);print(r,k,e,A.size,len(b.getvalue())//1024,'KB',len(L))
    q+=1
json.dump(d,open(J,'w'));S.save(f'/tmp/ev_{r}.png')
