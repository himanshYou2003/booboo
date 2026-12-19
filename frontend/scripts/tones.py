import wave, math, struct
for i,step in enumerate([0,3,5,7,10]*2):
    hz=261.63*2**(step/12+i//5)
    with wave.open(f'assets/sounds/{i}.wav','wb') as w:
        w.setparams((1,2,22050,0,'NONE','NONE'))
        for n in range(22050):
            t=n/22050
            a=t*2*math.pi*hz
            signal=(math.sin(a)+0.23*math.sin(2*a)+0.1*math.sin(3*a))*min(1,t*90)*math.exp(-5*t)*(1-t)
            w.writeframesraw(struct.pack('<h',int(16000*signal)))
