import json,base64,io
from PIL import Image
S={};d=json.load(open('/home/claude/sg/sprites.json'))
def add(k,a,m,th=150):
    a=a.convert('RGBA');bb=a.getchannel('A').point(lambda v:255 if v>th else 0).getbbox();a=a.crop(bb);s=min(1,m/max(a.size));a=a.resize((round(a.width*s),round(a.height*s)),3);b=io.BytesIO();a.save(b,'WEBP',quality=84);S[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for u in 'shbx':
    add('human_'+u,Image.open(f'../art/human_{u}.png'),460)
    for r in('bug','demon','elf'):
        a=Image.open(f'../r3/out/{r}_{u}.png').convert('RGBA');al=a.getchannel('A').point(lambda v:0 if v<200 else v);a.putalpha(al);add(f'{r}_{u}',a,360)
for k in ['throne','mt','t1','t2','t3']+[r+'_hall3' for r in('human','bug','demon','elf')]: add(k,Image.open(io.BytesIO(base64.b64decode(d[k][0].split(',')[1]))),330,3)
h='''<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>四族争霸 首页动态样稿</title><style>
*{box-sizing:border-box;margin:0}html,body{height:100%;background:#08070a;color:#f1e9da;font-family:"Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif}body{display:flex;flex-direction:column;align-items:center}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;min-height:44px}button:focus-visible{outline:2px solid #ffd98a}
nav{display:flex;width:100%;max-width:460px;flex:none;background:#141116}nav button{flex:1;font-size:15px;color:#9d9488}nav .on{color:#ffd98a;box-shadow:inset 0 -2px #e2ad4c}
main{position:relative;flex:1;width:100%;max-width:460px;min-height:0}canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}
#u{position:absolute;left:20px;right:20px;bottom:calc(16px + env(safe-area-inset-bottom))}#u p{text-align:center;font-size:15px;color:#d9cfbd}.hd{display:flex;justify-content:space-between;align-items:center}.hd b{font:900 28px "Noto Serif SC","Noto Serif CJK SC","Songti SC",serif}.hd button{color:#d6b878;font-size:15px}
.df{display:flex;justify-content:center;gap:18px}.df button{padding:0 12px;font-size:15px;color:#a59b8c}.df .on{color:#ffd98a;font-weight:700}.rs{display:flex}.rs button{flex:1;font:700 18px "Noto Serif SC","Noto Serif CJK SC","Songti SC",serif;color:#a59b8c}.rs .on{color:#fff;box-shadow:inset 0 -2px #e2ad4c}
.go{width:100%;height:56px;background:linear-gradient(#e9b858,#b97a24);color:#241504!important;font:900 22px "Noto Serif SC","Noto Serif CJK SC","Songti SC",serif!important;border:1px solid #ffe2a0!important}
</style></head><body><nav><button id="m">D 四族沙盘</button><button id="e">E 军营之夜</button></nav><main><canvas id="c"></canvas><div id="u"></div></main><script>const S='''+json.dumps(S)+';\n'+open('d.js').read()+'</script></body></html>'
open('首页动态样稿.html','w').write(h);print(len(h))
