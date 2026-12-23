import json,base64,subprocess,sys,os,numpy as np
def load(f):
    r=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
def meas(f):
    y=load(f);n=len(y)
    if n<500:return None
    Y=np.abs(np.fft.rfft(y*np.hanning(n)))**2;fr=np.fft.rfftfreq(n,1/44100);T=Y.sum()+1e-12
    cen=(Y*fr).sum()/T;hi=Y[(fr>2500)&(fr<7000)].sum()/T;vh=Y[fr>7000].sum()/T
    w=2205;e=np.array([np.sqrt((y[i:i+w]**2).mean()) for i in range(0,max(1,n-w),w//2)]);pk=20*np.log10(e.max()+1e-9)
    # A 计权的最大短时响度
    A=lambda f:(12194**2*f**4)/((f**2+20.6**2)*np.sqrt((f**2+107.7**2)*(f**2+737.9**2))*(f**2+12194**2)+1e-9)*1.2589
    ya=np.fft.irfft(np.fft.rfft(y)*A(fr),n);ea=np.array([np.sqrt((ya[i:i+w]**2).mean()) for i in range(0,max(1,n-w),w//2)]);pa=20*np.log10(ea.max()+1e-9)
    return dict(d=n/44100,cen=cen,hi=hi*100,vh=vh*100,pk=pk,pa=pa,peak=20*np.log10(np.abs(y).max()+1e-9))
if __name__=='__main__':
    a=json.load(open('/home/claude/sg/audio.json'))
    for k,v in a.items(): open(f'cur/{k}.mp3','wb').write(base64.b64decode(v))
    R=[(k,meas(f'cur/{k}.mp3')) for k in a if not k.startswith('m_')]
    for k,m in sorted(R,key=lambda x:-x[1]['pa']): print(f"{k:9s} {m['d']:5.2f}s A响度{m['pa']:6.1f} 峰{m['peak']:6.1f} 重心{m['cen']:6.0f}Hz 刺耳段{m['hi']:4.0f}% 高频{m['vh']:4.0f}%")
