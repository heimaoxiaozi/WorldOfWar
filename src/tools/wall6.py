# 古城墙：python3 wall6.py → sprites.json 的 gw_1 gw_2 gw_3（墙）、gw_g（门）、gw_t（圆塔）、gw_q（方塔）
import json,base64,io,cv2,numpy as np
from PIL import Image
from cut9 import key
J='/home/claude/sg/sprites.json';d=json.load(open(J));im=cv2.imread('wall.jpg');f,a=key(im);H,W=a.shape;P=Image.new('RGB',(1500,760),(80,84,60));tot=0
for i,(k,mx) in enumerate([('gw_1',420),('gw_2',420),('gw_3',420),('gw_g',420),('gw_t',300),('gw_q',300)]):
    r,c=divmod(i,3);Y0,Y1,X0,X1=int(r*H*.505),int(H*.505) if r==0 else H,c*W//3,(c+1)*W//3;al=a[Y0:Y1,X0:X1].copy();ff=f[Y0:Y1,X0:X1]
    n,l,s,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8),connectivity=8);al*=cv2.dilate(np.isin(l,[j for j in range(1,n) if s[j,4]>60]).astype(np.uint8),np.ones((5,5)))
    if k=='gw_t':   # 只留中间圆塔
        x0,x1=int(1152/2576*W)-X0,int(1424/2576*W)-X0;al[:,:x0]=0;al[:,x1:]=0
    ys,xs=np.where(al>.05);q=np.dstack([ff,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32);b0,g0,r0=q[...,0],q[...,1],q[...,2];t=np.clip((np.minimum(b0,g0)-r0-8)/22,0,1);q[...,:3]*=(1-t)[...,None];q[...,3]*=1-t*.6
    A=Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).astype(np.uint8));print(k,A.size);A.thumbnail((mx,mx),3);o=io.BytesIO();A.save(o,'WEBP',quality=84,method=6);tot+=len(o.getvalue());d[k]=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height,0];P.paste(A,(c*480+10,r*380+5),A)
json.dump(d,open(J,'w'));P.save('/tmp/gw.png');print(tot//1024,'KB')
