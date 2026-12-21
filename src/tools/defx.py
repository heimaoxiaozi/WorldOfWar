# 抠掉画死在士兵图里的火焰、雷电、毒液（位置用 0–10 的比例），会动的特效由 game.js 的 FXP 画
import json,base64,io,cv2,numpy as np
from PIL import Image
J='/home/claude/sg/sprites.json';d=json.load(open(J));O=json.load(open('/home/claude/art/sprites_带特效备份.json'))
box=lambda a,b,c,e:[(a,b),(c,b),(c,e),(a,e)]
# (方式, 多边形)：all 整块擦掉；blue 只擦蓝色；fur 蓝色改成毛色；drop 去掉脱离身体的碎块
E={'bug_b':[('all',[(7.0,2.75),(10,2.9),(10,5.5),(9.2,5.25),(8.3,4.75),(7.0,3.4)]),('all',box(4.95,2.05,5.75,2.9)),('drop',0)],
'demon_b':[('all',[(8.45,2.2),(10,2.2),(10,5.8),(7.9,5.8),(8.3,5.0),(8.45,4.6)]),('red',box(7.6,2.3,8.5,5.8)),('all',box(7.6,2.85,8.1,3.9)),('drop',0)],
'yao_s':[('fur',box(0,3.8,1.4,6.2))],
'yao_h':[('blue',box(0,2.9,1.1,5.2)),('blue',box(1.05,1.5,2.1,3.7)),('blue',box(1.95,2.6,2.75,4.2)),('blue',box(0,5.2,1.0,7)),('drop',0)],
'yao_b':[('blue',box(6.75,2,10,4.45)),('blue',box(8.45,3.4,10,5.2)),('blue',box(8.35,6.7,10,8.4)),('drop',0),('fur',box(0,0,6.75,5.3)),('fur',box(0,5.3,3,8))],
'mech_b':[('all',[(.55,6.15),(1.45,6.45),(1.2,8),(.2,8)]),('all',[(2.2,8.15),(2.95,8.35),(2.8,10),(1.9,10)]),('all',[(4.45,7.85),(4.75,7.75),(5.1,7.5),(5.5,9.3),(4.6,9.3)]),('drop',0)],
'mech_sc':[('all',[(0,3.7),(1.45,4.1),(1.3,4.85),(1.15,5.0),(1.15,6.3),(1.0,6.6),(0,6.6)]),('all',[(6.1,2.0),(7.6,2.1),(7.55,2.95),(6.95,2.8),(6.3,2.35)]),('drop',0)],
'yao_x':[('blue',box(6.9,1.6,7.8,2.6)),('blue',box(8.1,2.6,8.7,3.9)),('drop',0)],
'yao_b_t':[('drop',0)],
'yao_x_t':[('all',box(8.8,6.3,9.5,7)),('all',box(8.95,3.1,9.25,3.95)),('all',box(4.8,8.4,5.6,9.05)),('drop',0)]}
for k,L in E.items():
    a=np.array(Image.open(io.BytesIO(base64.b64decode(O[k][0].split(',')[1]))).convert('RGBA')).astype(np.float32);h,w=a.shape[:2]
    for m,P in L:
        if m=='drop':
            n,l,s,_=cv2.connectedComponentsWithStats((a[...,3]>40).astype(np.uint8),connectivity=8);b=1+np.argmax(s[1:,4]);keep=cv2.dilate((l==b).astype(np.uint8),np.ones((3,3)));a[...,3]*=keep;continue
        M=np.zeros((h,w),np.uint8);cv2.fillPoly(M,[np.array([(x*w/10,y*h/10) for x,y in P],np.int32)],1);r,g,b=a[...,0],a[...,1],a[...,2]
        if m=='all': c=M.astype(np.float32);a[...,3]*=1-cv2.GaussianBlur(c,(0,0),.7)*M
        elif m=='red': c=(M>0)&(r-g>75)&(r>150);a[...,3]*=1-cv2.dilate(c.astype(np.uint8),np.ones((3,3)))
        elif m=='blue': c=(M>0)&(b-r>8)&(a[...,3]>0)|(M>0)&(a[...,3]<150);a[...,3]*=1-(cv2.dilate(c.astype(np.uint8),np.ones((3,3)))*M)
        elif m=='fur':
            t=np.clip((b-r-6)/22,0,1)*M;t=cv2.GaussianBlur(t,(0,0),.8)*M;y=np.clip(.25*r+.45*g+.3*b,0,255)
            for i,v in enumerate((1.02,.97,.88)): a[...,i]=a[...,i]*(1-t)+np.clip(y*v,0,255)*t
    b=io.BytesIO();Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(b,'WEBP',quality=90,method=6);d[k]=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()]+O[k][1:]
json.dump(d,open(J,'w'))
