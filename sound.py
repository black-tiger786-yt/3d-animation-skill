"""Generate original synchronized mechanical effects. No external samples."""
from math import exp, sin, pi, tanh
from random import Random
from array import array
import wave

rate = 48000
rng = Random(47)
left, right = (array('f', [0]) * (15 * rate) for _ in range(2))

def strike(frame, hz, level, decay, pan=0, grit=.5):
    start = round(frame*rate/30)
    for i in range(min(len(left)-start, int(rate*decay*6))):
        t = i/rate
        a = (sin(2*pi*t*hz)+.4*sin(2*pi*t*hz*2.68))*exp(-t/decay)
        a += rng.uniform(-1,1)*grit*exp(-t/(decay*.25))
        a *= level*min(1,i/16)
        left[start+i] += a*(1-pan)
        right[start+i] += a*(1+pan)

for f in [71,111,135,164,183,211,233,258,303]:
    strike(f,126,.24,.055,.16,1.6)
    strike(f+1,843,.074,.115,.14)
for f in [94,147,194]:
    for k in range(10):
        strike(f+k*1.64,275+8*k,.028,.036,.12,1)
strike(234,61,.34,.21)
strike(257,1295,.117,.49)
strike(258,1301,.082,.43)
for k in range(12):
    for offset in [0,3]:
        strike(292+k*11+offset,76,.115,.065,(k-6)/14,1.5)
slow = fast = 0
samples = array('h')
for i,(l,r) in enumerate(zip(left,right)):
    t = i/rate
    n=rng.uniform(-1,1)
    slow += .013*(n-slow)
    fast += .16*(n-fast)
    train = exp(-((t-11.66)/1.57)**4)
    bed = (.064+.021*sin(2*t))*slow+train*(.73*slow+.09*fast+.031*sin(2*pi*(98*t-2*t*t)))
    fade=min(1,t*4,(15-t)*3)
    samples.extend(int(30000*fade*tanh(bed+x)) for x in (l,r))
with wave.open('foley.wav','wb') as w:
    w.setparams((2,2,rate,0,'NONE','NONE'))
    w.writeframes(samples.tobytes())
