# 城市地面 {族}_gnd.jpg + 六族正面城门 gates.jpg（2列3行）→ sprites.json
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
from grade import sat
J='/home/claude/sg/sprites.json';d=json.load(open(J))
def put(k,a,q):
    b=io.BytesIO();a.save(b,'WEBP',quality=q,method=6);d[k]=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),a.width,a.height];print(k,a.size,len(b.getvalue())//1024,'KB')
for r in 'human elf bug demon yao mech'.split():
    a=Image.open(f'{r}_gnd.jpg').convert('RGB');put(f'{r}_gnd',a.resize((900,round(900*a.height/a.width)),Image.LANCZOS),74)
im=cv2.imread('gates.jpg');f,a=key(im);H,W=a.shape;S=Image.new('RGB',(1500,760),(140,120,85))
n,lab,st,ce=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8),connectivity=8);G={}
for i in range(1,n):
    if st[i,4]>=40: G.setdefault(int(ce[i][1]*3//H)*2+int(ce[i][0]*2//W),[]).append(i)
for j,r in enumerate('human elf bug demon yao mech'.split()):
    m=cv2.dilate(np.isin(lab,G[j]).astype(np.uint8),np.ones((5,5)));al=a*m;ys,xs=np.where(al>.05);x=np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    c=np.clip(sat(x[...,2::-1].astype(np.float32),.92)*(1.08 if r=='demon' else .97),0,255);A=Image.fromarray(np.dstack([c,x[...,3]]).astype(np.uint8));A.save(f'{r}_gate.png');A.thumbnail((620,620),Image.LANCZOS);put(f'{r}_wall',A,86);t=A.copy();t.thumbnail((480,360));S.paste(t,(10+j%3*495,20+j//3*380),t)
json.dump(d,open(J,'w'));S.save('rc.png')
