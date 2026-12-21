# 武将全身：python3 body5.py → sprites.json 的 {族}_G1..G5（一排五人，青底）
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
from grade import unitg
J='/home/claude/sg/sprites.json';d=json.load(open(J));S=Image.new('RGB',(5*300,6*250),(92,100,72));tot=0
for y,r in enumerate('human bug demon elf yao mech'.split()):
    im=cv2.imread(f'body_{r}.jpg');f,a=key(im);n,l,s,c=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8),connectivity=8)
    big=sorted(range(1,n),key=lambda i:-s[i,4])[:5];big.sort(key=lambda i:c[i][0]);print(r,[int(s[i,4])//1000 for i in big])
    cand=[i for i in range(1,n) if i not in big and s[i,4]>250]
    for j,b in enumerate(big):
        x,yy,w,h=s[b][:4];L=[b]+[i for i in cand if c[i][0]>x-6 and c[i][0]<x+w+6 and c[i][1]>yy-6 and c[i][1]<yy+h+6]
        Y0,Y1,X0,X1=max(0,yy-30),yy+h+30,max(0,x-30),x+w+30;m=cv2.dilate(np.isin(l[Y0:Y1,X0:X1],L).astype(np.uint8),np.ones((5,5)));al=a[Y0:Y1,X0:X1]*m;ys,xs=np.where(al>.05);q=np.dstack([f[Y0:Y1,X0:X1],al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
        A=unitg(Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).astype(np.uint8)),r);A.thumbnail((400,400),Image.LANCZOS);o=io.BytesIO();A.save(o,'WEBP',quality=84,method=6);tot+=len(o.getvalue())
        d[f'{r}_G{j+1}']=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height,1];B=A.copy();B.thumbnail((290,240));S.paste(B,(j*300+5,y*250+245-B.height),B)
json.dump(d,open(J,'w'));S.save('/tmp/bodies.png');print(tot//1024,'KB')
