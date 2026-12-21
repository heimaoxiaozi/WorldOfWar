# 事件图：python3 event6.py → sprites.json 的 beast_s/h/x/b、ev_met、ev_riot、evt_*（插图）
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
J='/home/claude/sg/sprites.json';d=json.load(open(J));im=cv2.imread('event_beast.jpg');f,a=key(im);H,W=a.shape
P=Image.new('RGB',(1290,900),(92,100,72));tot=0
for i,(k,mx) in enumerate([('beast_s',340),('beast_h',340),('beast_x',360),('beast_b',340),('ev_met',360),('ev_riot',340)]):
    r,c=divmod(i,3);Y0,Y1,X0,X1=r*H//2,(r+1)*H//2,c*W//3,(c+1)*W//3;al=a[Y0:Y1,X0:X1].copy();n,l,s,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8),connectivity=8)
    keep=[j for j in range(1,n) if s[j,4]>(400 if i<4 else 120)];m=cv2.dilate(np.isin(l,keep).astype(np.uint8),np.ones((5,5)));al*=m;ys,xs=np.where(al>.05);print(k,xs.min(),X1-X0-xs.max(),ys.min(),Y1-Y0-ys.max())
    q=np.dstack([f[Y0:Y1,X0:X1],al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1];q=q.astype(np.float32)
    if i>3: B,G,R=q[...,0],q[...,1],q[...,2];t=np.clip((np.minimum(B,G)-R-8)/22,0,1);q[...,:3]*=(1-t)[...,None];q[...,3]*=1-t*.72   # 青底上的影子改成黑影
    A=Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).astype(np.uint8));A.thumbnail((mx,mx),3);o=io.BytesIO();A.save(o,'WEBP',quality=84,method=6);tot+=len(o.getvalue())
    d[k]=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height,1 if i<4 else 0];P.paste(A,(c*430+10,r*400+380-A.height),A)
S=cv2.imread('event_scene.jpg');h,w=S.shape[:2]
for i,k in enumerate(['drought','storm','quake','meteor','beast','riot']):
    r,c=divmod(i,3);p=S[int(h*(r*.5+.006)):int(h*((r+1)*.5-.006)),int(w*(c/3+.0045)):int(w*((c+1)/3-.0045))];ph,pw=p.shape[:2];ch=int(pw*.56);y=int((ph-ch)*[.42,.55,.35,.3,.5,.45][i]);p=cv2.resize(p[y:y+ch],(720,403),interpolation=cv2.INTER_AREA);A=Image.fromarray(p[...,::-1]);o=io.BytesIO();A.save(o,'WEBP',quality=78,method=6);tot+=len(o.getvalue());d['evt_'+k]=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),720,403];A.resize((210,118)).save(f'/tmp/s{i}.png');P.paste(A.resize((210,118)),(i*214+4,780))
json.dump(d,open(J,'w'));P.save('/tmp/ev6.png');print(tot//1024,'KB')
