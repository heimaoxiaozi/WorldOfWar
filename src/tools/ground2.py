# 东区地面：ge_{族}.jpg（9:16，10 块泥地）→ {族}_gnd2；并量出泥地中心
import json,base64,io,cv2,numpy as np
from PIL import Image
J='/home/claude/sg/sprites.json';d=json.load(open(J))
for r in ['human','bug','demon','elf','yao','mech']:
    a=Image.open(f'ge_{r}.jpg').convert('RGB').resize((900,1600),3);o=io.BytesIO();a.save(o,'WEBP',quality=82,method=6);d[r+'_gnd2']=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),900,1600,0];print(r,len(o.getvalue())//1024,'KB','旧',len(d[r+'_gnd'][0])*3//4//1024)
json.dump(d,open(J,'w'))
