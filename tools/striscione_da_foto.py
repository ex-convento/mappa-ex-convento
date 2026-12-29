"""Striscione dell'Ex Convento dalla foto di Francesco (giro 200): raddrizzato, senza l'ombra della sala. La foto non sta nel progetto.
   python3 tools/striscione_da_foto.py foto.jpg prova/texture/lab_striscione.webp foto_scaffale.jpg"""
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]);W,H=448,1024
# angoli del telo nella foto 1450x2576: alto sinistra, alto destra, basso destra, basso sinistra; i lati non sono dritti: punti anche a metà
A=np.float32([[621,1035],[918,1056],[945,1885],[651,1983]])
M=cv2.getPerspectiveTransform(A,np.float32([[0,0],[W*4,0],[W*4,H*4],[0,H*4]]))
r=cv2.resize(cv2.warpPerspective(im,M,(W*4,H*4),flags=cv2.INTER_CUBIC),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)

# luce della sala: la tinta di fondo dell'arancio, stimata larga, viene resa uguale dappertutto
hsv=cv2.cvtColor(r.astype(np.uint8),cv2.COLOR_BGR2HSV);ar=((hsv[...,1]>120)&(hsv[...,0]<22)).astype(np.float32)
k=(0,0);s=70;L=cv2.GaussianBlur(r*ar[...,None],k,s)/(cv2.GaussianBlur(ar,k,s)[...,None]+1e-3)
med=np.median(r[ar>0],0);r=r*(med/L)**.85
# telo vero: arancio vivo (foto del banchetto e della sala), il bianco resta bianco
bi=np.clip((r.min(-1)-70)/80,0,1)[...,None];arancio=r*np.float32([44,102,212])/med;bianco=r*(np.float32([214,224,228])/np.percentile(r[(ar<1)&(r.min(-1)>120)],70,axis=0))
r=np.clip(arancio*(1-bi)+bianco*bi,0,255).astype(np.uint8)
b=cv2.GaussianBlur(r,k,1.1);r=cv2.addWeighted(r,1.6,b,-.6,0)
# le quattro travi scritte dello scaffale dell'argilla (altra foto): strisce in piedi nella colonna a destra, dal ripiano basso; sinistra della trave in alto
fuori=np.zeros((1024,512,3),np.uint8);fuori[:,:W]=r
if len(sys.argv)>3:
    im=cv2.imread(sys.argv[3]);Q=[[(445,1765),(777.7,1767.3),(777.7,1785.7),(445,1780)],[(439.3,1611.7),(779.3,1614),(779.3,1633.3),(439.3,1629.3)],[(434.3,1456.7),(780.7,1460),(780.7,1479),(434.3,1474)],[(429,1291),(781.7,1292.3),(781.7,1311.7),(429,1309.7)]]
    for n,q in enumerate(Q):
        t=cv2.warpPerspective(im,cv2.getPerspectiveTransform(np.float32(q),np.float32([[0,0],[512,0],[512,32],[0,32]])),(512,32),flags=cv2.INTER_CUBIC).astype(np.float32)
        t=t*(np.float32([150,150,146])/np.median(t.reshape(-1,3),0));t=np.clip(t+(t-cv2.GaussianBlur(t,k,2))*.35,0,255).astype(np.uint8)
        x,y=W+n%2*32,512 if n>1 else 0;fuori[y:y+512,x:x+32]=cv2.rotate(t,cv2.ROTATE_90_CLOCKWISE)
cv2.imwrite(sys.argv[2],fuori,[cv2.IMWRITE_WEBP_QUALITY,84])
