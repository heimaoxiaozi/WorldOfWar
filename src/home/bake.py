# 把沙盘地面烘成图片（手机不用现算）：输出进 sprites.json 的 home_g / home_l / home_c
from playwright.sync_api import sync_playwright
import json,base64,io
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page();g.goto('file:///home/claude/home/首页动态样稿.html');g.wait_for_function('window.ready',timeout=60000)
    J='/home/claude/sg/sprites.json';d=json.load(open(J))
    for k,e,q in(('home_g','gnd',80),('home_l','glo',70),('home_c','cloud()',75)):
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"{e}.toDataURL('image/png')").split(',')[1])));o=io.BytesIO()
        if k=='home_l': im=im.resize((im.width//2,im.height//2),3)
        im=im.convert('RGB') if k=='home_g' else im
        im.save(o,'WEBP',quality=q);d[k]=['data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(),im.width,im.height];print(k,im.size,len(o.getvalue()))
    json.dump(d,open(J,'w'));b.close()
