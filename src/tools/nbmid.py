# 中级四座重画版：nm_{族}.jpg（2×2：议事厅 哨塔／密窖 祭坛）→ {族}_{cou|tow|vau|alt}_2；nm_elfcou.jpg（左初级右顶级）→ elf_cou、elf_cou_3
import json,base64,io,cv2,sys,os,numpy as np
from PIL import Image
from cut9 import key
J='/home/claude/sg/sprites.json';d=json.load(open(J));R=sys.argv[1:];P=Image.new('RGB',(4*340,340*len(R)),(120,112,84))
for y,r in enumerate(R):
    K=['elf_cou','elf_cou_3'] if r=='elfcou' else [f'{r}_{k}_2' for k in ['cou','tow','vau','alt']];N=len(K)
    f,a=key(cv2.imread(f'nm_{r}.jpg'));n,l,s,c=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8),connectivity=8);B=sorted(range(1,n),key=lambda i:-s[i,4])[:N];B.sort(key=lambda i:c[i][1])
    if N==2:B.sort(key=lambda i:c[i][0])
    else:B=sorted(B[:2],key=lambda i:c[i][0])+sorted(B[2:],key=lambda i:c[i][0])
    C=np.array([c[i] for i in B])
    for j,b in enumerate(B):
        L=[b]+[i for i in range(1,n) if i not in B and s[i,4]>40 and np.argmin(((C-c[i])**2).sum(1))==j];A=a*cv2.dilate(np.isin(l,L).astype(np.uint8),np.ones((5,5)))
        ys,xs=np.where(A>.05);print(K[j],'顶',ys.min(),'底',ys.max());q=np.dstack([f,A*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32);b0,g0,r0=q[...,0],q[...,1],q[...,2];t=np.clip((np.minimum(b0,g0)-r0-26)/26,0,1)*np.clip((b0-90)/60,0,1);q[...,:3]*=(1-t*.8)[...,None];q[...,3]*=1-t*.5
        A=Image.fromarray(np.dstack([q[...,2::-1],q[...,3]]).astype(np.uint8));A=A.crop(A.getbbox());A.thumbnail((330,330),3);o=io.BytesIO();A.save(o,'WEBP',quality=84,method=6);d[K[j]]=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),A.width,A.height,0];P.paste(A,(j*340+5,y*340+335-A.height),A)
json.dump(d,open(J,'w'));P.resize((P.width*2//3,P.height*2//3)).save('/tmp/nm.png')
