# 地形点缀：python3 props.py → sprites.json 的 prop_{地形}_{编号}。素材 OpenGameArt：rubberduck 的 isometric trees（CC0）、Hansjörg Malthaner 的 assorted isometric rocks（CC-BY 4.0，要标注：http://opengameart.org/users/varkalandar）
import json,base64,io,cv2,numpy as np,random
from PIL import Image
J='/home/claude/sg/sprites.json';d=json.load(open(J));D='/tmp/oga/'
for k in [k for k in d if k.startswith('prop_') and k.count('_')==2]: d.pop(k)
def comps(f,box=None,mn=150):
    a=np.array(Image.open(D+f).convert('RGBA'));a=a if box is None else a[box[1]:box[3],box[0]:box[2]];m=cv2.dilate((a[...,3]>60).astype(np.uint8),np.ones((3,3)));n,l,s,_=cv2.connectedComponentsWithStats(m)
    return [(s[i,1],s[i,0],np.where((l[s[i,1]:s[i,1]+s[i,3],s[i,0]:s[i,0]+s[i,2]]==i)[...,None],a[s[i,1]:s[i,1]+s[i,3],s[i,0]:s[i,0]+s[i,2]],0)) for i in range(1,n) if s[i,4]>mn]
R=comps('hjm-assorted_rocks_1.png')+[(y+1000,x,c) for y,x,c in comps('hjm-assorted_rocks_2.png')]
rows={}
for y,x,c in R: rows.setdefault(round((y+c.shape[0])/83),[]).append(c)
T=np.array(Image.open(D+'trees_01.png').convert('RGBA'));cw=384;ch=768
def tree(r,c):
    q=T[r*ch:(r+1)*ch,c*cw:(c+1)*cw];ys,xs=np.where(q[...,3]>8);return q[ys.min():ys.max()+1,xs.min():xs.max()+1].copy() if len(ys) else None
def tint(q,mul,add=(0,0,0),sat=1):
    q=q.astype(np.float32);g=q[...,:3].mean(2,keepdims=True);q[...,:3]=np.clip((g+(q[...,:3]-g)*sat)*np.array(mul)+np.array(add),0,255);return q.astype(np.uint8)
def snowtop(q,k=.75):
    q=q.astype(np.float32);v=q[...,:3].mean(2);h=q.shape[0];gy=np.linspace(1,.35,h)[:,None];t=np.clip((v-38)/70,0,1)*gy*k;q[...,:3]=q[...,:3]*(1-t[...,None])+np.array([236,242,248])*t[...,None];return q.astype(np.uint8)
out={k:[] for k in ('snow','sand','swamp','lava')}

def big(r,n): return sorted(rows[r],key=lambda c:-c.shape[0]*c.shape[1])[:n]
dead=[tree(r,c) for r in (8,9) for c in range(10)];dead=[t for t in dead if t is not None];leaf=[tree(r,c) for r in (4,5) for c in range(10)];leaf=[t for t in leaf if t is not None]
print(len(dead),len(leaf))
for q in [leaf[i] for i in (4,5,6,14,1)]: out['snow'].append(('t',snowtop(tint(q,(1.15,1.25,1.3),(22,26,30),sat=.3),1.0)))
for q in [dead[i] for i in (4,6,12)]: out['snow'].append(('t',snowtop(tint(q,(1,1.02,1.08),sat=.4),.6)))
for q in big(4,5)+big(7,5): out['snow'].append(('r',snowtop(tint(q,(1,1.02,1.05),(14,16,20),.6),.8)))
for q in [dead[i] for i in (0,3,8)]: out['sand'].append(('b',tint(q,(1.35,1.18,.9),(26,18,6))))
for q in big(5,6)+big(8,3)+big(9,4): out['sand'].append(('r',tint(q,(1.18,1.04,.86),(24,16,4),.85)))
for q in [dead[i] for i in (4,5,6,10,12,15)]: out['swamp'].append(('t',tint(q,(.72,.82,.62),(4,10,2),.7)))
for q in [leaf[i] for i in (0,5,11,16)]: out['swamp'].append(('t',tint(q,(.8,.72,.55),(6,2,0),.6)))
for q in big(6,4)+big(3,3): out['swamp'].append(('r',tint(q,(.72,.86,.66),(0,4,0),.6)))
for q in [dead[i] for i in (1,4,6,13,15)]: out['lava'].append(('t',tint(q,(.7,.6,.58),(12,6,4),.35)))
for q in big(2,9): out['lava'].append(('r',tint(q,(1.0,.88,.84),(12,6,4),.6)))
tot=0;P=Image.new('RGB',(1900,820),(80,90,60));bg={'snow':(195,206,216),'sand':(180,143,88),'swamp':(54,68,47),'lava':(74,62,58)}
for y,(k,L) in enumerate(out.items()):
    P.paste(bg[k],(0,y*205,1900,y*205+200));x=5
    for i,(t,q) in enumerate(L):
        A=Image.fromarray(q.astype(np.uint8));m={'t':170,'b':90,'r':96}[t];A.thumbnail((m,m),3);o=io.BytesIO();A.save(o,'WEBP',quality=82,method=6);tot+=len(o.getvalue());d[f'prop_{k}_{t}{i}']=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height,0];P.paste(A,(x,y*205+195-A.height),A);x+=A.width+8
json.dump(d,open(J,'w'));P.save('/tmp/pp.png');print(tot//1024,'KB',{k:len(v) for k,v in out.items()})
