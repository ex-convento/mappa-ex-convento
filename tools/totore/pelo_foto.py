"""il colore del pelo di Totore in un punto del corpo, dalle foto (non nel progetto)"""
import numpy as np,cv2
from scipy.interpolate import RBFInterpolator
from forma import TC,TS,OC,RO
liscia=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def leggi(f):
    i=cv2.imread(f)[...,::-1].astype(np.float32)/255;return i
MUSO,FIANCO,LATO=leggi('muso.png'),leggi('fianco.png'),leggi('lato.png')
def senzabaffi(i,k):          # i baffi bianchi fotografati spariscono: sono disegnati a parte
    u=(i*255).astype(np.uint8);g=cv2.cvtColor(u,cv2.COLOR_RGB2GRAY);o=cv2.morphologyEx(g,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)));m=((g.astype(int)-o)>70).astype(np.uint8);m=cv2.dilate(m,np.ones((3,3),np.uint8));return cv2.inpaint(u,m,3,cv2.INPAINT_TELEA).astype(np.float32)/255
def spiana(i,s,forza):       # toglie parte della luce della foto (sfumature larghe)
    l=i.mean(-1);b=cv2.GaussianBlur(l,(0,0),s);return i*((b.mean()/np.maximum(b,.05))**forza)[...,None]
def campiona(im,x,y,scala):  # scala: pixel della foto per texel
    s=max(0,scala*.42);a=cv2.GaussianBlur(im,(0,0),s) if s>.5 else im
    return np.stack([cv2.remap(a[...,c],x.astype(np.float32).reshape(1,-1)[:, :],y.astype(np.float32).reshape(1,-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0] if x.size<32000 else np.concatenate([cv2.remap(a[...,c],p.astype(np.float32).reshape(1,-1),q.astype(np.float32).reshape(1,-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0] for p,q in zip(np.array_split(x,x.size//30000+1),np.array_split(y,y.size//30000+1))]) for c in range(3)],-1)
def tps(a,b,l=0): return RBFInterpolator(np.array(a,float),np.array(b,float),kernel='thin_plate_spline',smoothing=l)
# muso: (x,y) del modello → pixel della foto frontale. Sua destra (+x) a sinistra nella foto
FR=[(.270,1.079,497,1005),(.100,1.016,650,1083),(.192,1.116,552,983),(.185,.992,575,1096),(-.270,1.079,959,985),(-.100,1.016,825,1062),(-.192,1.116,905,960),(-.185,.992,885,1080),
 (0,.833,757,1245),(.062,.845,697,1232),(-.062,.845,822,1228),(0,.794,757,1292),(.203,.78,575,1290),(-.203,.78,935,1272),(0,.72,756,1345),(0,.613,756,1400),(.473,.93,340,1150),(-.473,.93,1085,1110),(0,1.454,700,725),(.0,1.25,710,900),
 (.208,1.39,500,750),(-.208,1.39,889,735),(.506,1.586,262,640),(.384,1.62,345,640),(-.468,1.67,1132,560),(.434,1.236,335,870),(-.434,1.236,1080,850),(.50,1.36,300,790),(-.50,1.36,1110,740),
 (0,.45,740,1540),(.30,.40,380,1560),(-.30,.40,1040,1500),(0,.12,760,1680),(0,-.12,700,1790),(.35,0,300,1700),(-.35,0,1080,1720)]
Tf=tps([a[:2] for a in FR],[a[2:] for a in FR],1e-4)
# lato sinistro: (z,y) → pixel del fotogramma
LA=[(-1.636,1.054,62,715),(-1.60,1.075,102,700),(-1.40,1.40,100,535),(-1.22,1.66,110,345),(-1.15,1.275,285,540),(-1.61,.638,135,930),(-1.43,.61,240,915),(-1.36,.95,250,740),(-.857,1.20,420,540),(-.45,.60,640,760),(-1.42,.45,262,1030),(-1.36,.0,430,1300),(-1.12,-.5,465,1430),(-.74,-.5,735,1420),(-1.10,-1.15,530,1650),(-.82,-1.1,685,1620),(-1.20,-1.66,492,1860),(-.86,-1.70,620,1870),(-1.0,-1.72,555,1895),(-.55,.2,765,870),(-.1,.45,1040,830),(-.85,.35,570,960),(-.7,-.15,735,1200),(-1.63,.80,60,850)]
Tl=tps([a[:2] for a in LA],[a[2:] for a in LA],1e-3)
K=1.2878
M1=spiana(senzabaffi(MUSO,9),260,.25);L1=spiana(senzabaffi(LATO,7),200,.35);F1=spiana(FIANCO,260,.35)
def pari(im,maschera,rif=np.array([.40,.345,.27])):  # stessa tinta media per tutte le foto
    m=im[maschera[1]:maschera[3],maschera[0]:maschera[2]].reshape(-1,3).mean(0);return im*(rif/m)
M1=pari(M1,(400,880,1000,1300));L1=pari(L1,(420,850,740,1300));F1=pari(F1,(100,int(560*K),int(600*K),int(800*K)))
_o=[(262,640),(345,640),(425,715),(520,740),(700,712),(880,712),(960,672),(1050,600),(1125,555),(1135,640),(1110,760),(1092,870),(1090,1100),(1000,1900),(250,1900),(335,1150),(335,900),(315,800)]
DENTRO=np.zeros(MUSO.shape[:2],np.float32);cv2.fillPoly(DENTRO,[np.array(_o,np.int32)],1.);DENTRO=cv2.GaussianBlur(DENTRO,(0,0),6)   # solo gatta, niente sfondo
def fianco(P):
    x,y,z=P.T;yc=.05;th=np.arctan2(np.abs(x),np.maximum(y-yc,1e-4));s=np.where(y>yc,th*.5,.785+(yc-y));v=np.clip(s/1.38,0,1);v=np.where(s/1.38>1,2-np.minimum(s/1.38,1.7),v)
    u=(z+.50)/2.30;u=np.abs(u);u=np.where(u>1,2-u,u);u=np.clip(u,0,1);X=625-u*600;top=np.interp(X,[0,200,400,600,640],[570,520,545,578,590]);bot=np.interp(X,[0,200,400,600,640],[850,840,815,815,810]);return X*K,(top+v*(bot-top))*K
def colore(P,N,tx):
    x,y,z=P.T;fx,fy=fianco(P);k=300*K/tx*.8;C=campiona(F1,fx,fy,k)
    # coda: pelo del fianco con anelli larghi e punta scura
    co=liscia(1.45,1.8,z)
    a=np.arctan2(x,y-.48);cx=(330+np.abs(a)/np.pi*230)*K;cy=(560+((z*95)%200-100).__abs__()*2.1+20)*K;Cc=campiona(F1,cx,cy,k)*.92;an=liscia(.25,.75,.5+.5*np.sin(z*9.5+.5*np.sin(a*2)));pu=liscia(3.45,3.75,z);Cc=Cc*.5+Cc.mean(0)*.62;Cc*=(1-.38*an*liscia(1.7,2.1,z)*(1-pu)-.55*pu)[:,None];C=C*(1-co[:,None])+Cc*co[:,None]
    # lato: testa, collo, spalla, zampe davanti (e di dietro, con la stessa trama)
    die=z>.2;zz=np.where(die,(z-1.24)*.95-.98,z);p=Tl(np.stack([zz,y],1));Cl=campiona(L1,p[:,0],p[:,1],463/tx*1.1)
    nx=np.abs(N[:,0]);w=np.where(die,liscia(-.75,-1.0,y),np.maximum(liscia(.30,.55,nx)*liscia(-.30,-.62,z),liscia(-.38,-.6,y)*liscia(0,-.4,z)))
    w*=(p[:,0]>45)*1.;w*=1-liscia(1.24,1.32,y)*(1-0)                                                                            # orecchie a parte
    C=C*(1-w[:,None])+Cl*w[:,None]
    # davanti: viso e petto
    p=Tf(np.stack([x,y],1));Cf=campiona(M1,p[:,0],p[:,1],844/tx);nz=-N[:,2]
    w=liscia(.22,.50,nz)*liscia(-.85,-1.05,z)*np.where(y>.6,1,liscia(-.12,.10,y)*liscia(.35,.6,nz)*liscia(.27,.16,np.abs(x)));w=np.where((y>.72)&(z<-1.45),np.maximum(w,liscia(-.25,.05,nz)),w)
    orec=(y>1.27)&(np.abs(x)>.17);w=np.where(orec,liscia(.05,.25,nz),w);m=DENTRO[np.clip(p[:,1],0,DENTRO.shape[0]-1).astype(int),np.clip(p[:,0],0,DENTRO.shape[1]-1).astype(int)];w=np.where(y>1.1,w*liscia(.45,.6,m),w)
    C=C*(1-w[:,None])+Cf*w[:,None]
    dietro=orec&(nz<.15);C[dietro]=C[dietro]*.8
    # conca dell'orecchio: rosa grigio con i peli chiari, dove la foto non arriva
    q=np.stack([np.abs(x),y,z],1);q=(q-TC)/TS+TC-np.array([.275,1.265,-1.2]);h=q@np.array([.4227,.9058,-.0201])/.42;con=orec&(nz>.05);b=(1-w)*con*liscia(-.1,.15,h);C=C*(1-.8*b[:,None])+np.array([.47,.41,.35])*.8*b[:,None]
    # più vicino al vero: più chiara, meno arancione, i neri sono bruni
    lu=C.mean(1,keepdims=True);C=lu+(C-lu)*.84;C=C+(.37-lu)*(.30-.12*w[:,None]);C=C*1.20
    # sotto: pancia più chiara; cuscinetti e suole scuri
    sotto=liscia(.45,.9,-N[:,1])*liscia(-1.2,-.7,z)*(y>-.75)*(y<.2)*(z<1.4);C=C*(1-.35*sotto[:,None])+np.array([.56,.47,.35])*.35*sotto[:,None]
    suola=liscia(.6,.85,-N[:,1])*(y<-1.68);C=C*(1-suola[:,None])+np.array([.16,.12,.11])*suola[:,None]
    # piedi: bruni con le dita macchiate; davanti a sinistra il moncherino è chiaro con la punta scura (dal video)
    pd=liscia(-1.42,-1.58,y);mo=(x<0)&(z<0);tr=np.sin(x*61+z*23)*np.sin(z*57-x*31)*.5+.5;br=np.array([.30,.245,.175])*(.72+.45*tr)[:,None];b=pd*np.where(mo,0,.72);C=C*(1-b[:,None])+br*b[:,None]
    chi=np.where((z>0)&(z<1.08),liscia(-1.60,-1.68,y),0)*.55;C=C*(1-chi[:,None])+np.array([.62,.53,.40])*chi[:,None]
    cx=np.where(z<0,.31*.9,.335*.9);dx=(np.abs(x)-cx)/.9;ri=np.max([np.exp(-((dx-e)/.011)**2) for e in(-.056,0,.056)],0)*liscia(-1.60,-1.64,y)*np.where(z<0,liscia(-1.10,-1.16,z),liscia(1.14,1.07,z))*~mo;C=C*(1-.75*ri[:,None])
    me=liscia(.745,.70,y)*liscia(.56,.60,y)*liscia(-1.42,-1.50,z)*liscia(.17,.10,np.abs(x))*.75;C=C*(1-me[:,None])+np.array([.74,.69,.62])*me[:,None]
    pt=np.where(mo,liscia(-1.62,-1.715,y),0)*.8;C=C*(1-pt[:,None])+np.array([.20,.165,.125])*pt[:,None]
    # orlo scuro delle palpebre, come una riga di matita
    qo=(np.stack([np.abs(x),y,z],1)-TC)/TS+TC;og=1-liscia(.004,.020,np.linalg.norm(qo-OC,axis=1)-RO);C=C*(1-og[:,None])+np.array([.085,.07,.06])*og[:,None]
    # tartufo: rosa mattone con il bordo scuro, come il suo
    return np.clip(C,0,1)
