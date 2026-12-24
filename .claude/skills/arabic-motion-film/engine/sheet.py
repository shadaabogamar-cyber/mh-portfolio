import cv2,sys,glob,os,numpy as np
o,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); r=[]
for f in sorted(g for a in sys.argv[4:] for g in glob.glob(a)):
    i=cv2.imread(f,-1)
    if i.shape[2]==4: a=i[:,:,3:]/255.; b=np.array([240,244,244.]) if 'steps' in f else np.array([13,11,11.]); i=(i[:,:,:3]*a+b*(1-a)).astype(np.uint8)
    i=cv2.resize(i,(w,round(w*i.shape[0]/i.shape[1])),interpolation=cv2.INTER_AREA); cv2.putText(i,os.path.basename(f)[-8:-4],(6,20),0,.6,(0,0,255),2); r.append(i)
while len(r)%c: r.append(np.zeros_like(r[0]))
cv2.imwrite(o,np.vstack([np.hstack(r[k:k+c]) for k in range(0,len(r),c)]))
