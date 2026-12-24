"""disc.py -> 03_Design_Assets/disc.png : one circle, crisp on one side, melting away on the other. Tinted per scene; the film's only background shape."""
import numpy as np, cv2
n=2400; y,x=np.mgrid[0:n,0:n].astype(np.float32); u=(x-n/2+.5)/(n/2-4); v=(y-n/2+.5)/(n/2-4); r=np.sqrt(u*u+v*v)
t=np.clip((u*.50-v*.866+1)/2,0,1); a=t*t*(3-2*t); a=a**1.15; edge=np.clip((1-r)*(n/2-4)+.5,0,1); a=a*edge
a=np.clip(a*65535+np.random.default_rng(1).uniform(-60,60,a.shape)*(a>0.002),0,65535).astype(np.uint16); w=np.full_like(a,65535)
cv2.imwrite('../03_Design_Assets/disc.png',np.dstack([w,w,w,a]))
