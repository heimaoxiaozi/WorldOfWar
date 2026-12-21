# 攻击特效图集：Kenney Particle Pack（CC0）→ sprites.json 的 fx_atlas（只存透明度，颜色在游戏里上）
import glob,json,base64,io,numpy as np
from PIL import Image
N='slash_03 slash_04 twirl_01 twirl_02 twirl_03 scratch_01 trace_01 trace_03 trace_06 star_06 star_07 star_08 star_09 magic_03 magic_02 circle_02 circle_03 light_03 light_02 scorch_01 scorch_03 fire_01 fire_02 flame_05 muzzle_01 muzzle_03 muzzle_04 smoke_04 smoke_07 smoke_09 spark_01 spark_02 spark_05 spark_06 dirt_01 dirt_03'.split()
S=112;o=Image.new('RGBA',(S*9,S*4))
for i,n in enumerate(N):
    f=[p for p in glob.glob('/tmp/vfx/k/**/'+n+'.png',recursive=True)][0];a=Image.open(f).convert('RGBA');x=np.array(a).astype(float);A=x[...,3]*x[...,:3].mean(2)/255
    ys,xs=np.where(A>10);c=max(256-xs.min(),xs.max()-256,256-ys.min(),ys.max()-256)+4;m=Image.fromarray(A.astype(np.uint8)).crop((256-c,256-c,256+c,256+c)).resize((S-4,S-4),Image.LANCZOS)
    t=Image.new('RGBA',(S-4,S-4),(255,255,255,0));t.putalpha(m);o.paste(t,(i%9*S+2,i//9*S+2))
b=io.BytesIO();o.save(b,'WEBP',quality=80,alpha_quality=85,method=6);J='/home/claude/sg/sprites.json';d=json.load(open(J));d['fx_atlas']=['data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),o.width,o.height];json.dump(d,open(J,'w'));print(len(b.getvalue())//1024,'KB',len(N))
