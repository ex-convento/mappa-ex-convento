"""Fronte dell'ala a destra della chiesa (giro 200), dalle foto di Francesco del 29/12/2026 (restano fuori dal progetto).
   python3 tools/ala_da_foto.py fronte.jpg lapide.jpg cartella_uscita → esterno_ala.webp ed esterno_ala_ril.webp (1024 x 1024)
   Sopra: il muro, 5,95 x 5,1 m, u da sinistra (chiesa) a destra. Sotto: la lapide (dalla foto da vicino) e il cartello."""
import sys,cv2,numpy as np
np.seterr(all='ignore')
from scipy.ndimage import gaussian_filter as sf
U0,L,HW=.12,5.95,5.1;W,HM=1024,776
def fronte(p):
    im=cv2.imread(p)
    H=cv2.getPerspectiveTransform(np.float32([[U0,5.1],[L,5.1],[L,.17],[U0,.17]]),np.float32([[165,815],[1268,826],[1274.6,1730],[143,1741]]))
    def prendi(w,h,k=3):   # la piazzetta scende verso la strada: sotto 1,5 m la foto si tira fino a terra
        u,y=np.meshgrid((np.arange(w*k)+.5)/(w*k)*L,HW*(1-(np.arange(h*k)+.5)/(h*k)))
        g=.17-.32*(u-U0)/(L-U0)+.015;y=np.where(y<1.5,g+y/1.5*(1.5-g),y)
        q=cv2.perspectiveTransform(np.stack([np.clip(u,U0+.03,L-.07),np.minimum(y,HW-.05)],-1).reshape(-1,1,2).astype(np.float32),H).reshape(h*k,w*k,2)
        return cv2.resize(cv2.remap(im,q,None,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),(w,h),interpolation=cv2.INTER_AREA)
    return prendi
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);gam=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
def zona(u0,y0,u1,y1,sf_=0):
    m=np.zeros((HM,W),np.float32);m[max(0,int(HM*(1-y1/HW))):max(0,int(HM*(1-y0/HW))),max(0,int(u0/L*W)):int(u1/L*W)]=1;return cv2.GaussianBlur(m,(0,0),sf_) if sf_ else m
def media(a,m,s):return np.stack([(sf(a[...,i]*m,s)+1e-7)/(sf(m,s)+1e-6) for i in range(3)],-1)
if __name__=='__main__':
    U,Y=np.meshgrid((np.arange(W)+.5)/W*L,HW*(1-(np.arange(HM)+.5)/HM))
    a=lin(fronte(sys.argv[1])(W,HM)[...,::-1].astype(np.float32)/255);lum=a@np.float32([.3,.5,.2])
    # cornice bianca (contorno misurato), anta, lapide, cartello, sirena, cavo in alto, sasso e foglie a terra
    arco=lambda cu,cy,r,hw,ys:((np.abs(U-cu)<hw)&(Y<ys))|((np.hypot(U-cu,Y-cy)<r)&(Y>=ys))
    fuori=arco(1.65,2.127,.728,.785,2.345);dentro=arco(1.67,2.14,.512,.52,2.12);cornice=fuori&~dentro
    ogg=cv2.dilate((fuori|(zona(3.83,2.11,5.2,3.09)>0)|(zona(2.48,1.98,2.95,2.33)>0)|(zona(.17,3.85,.46,4.18)>0)|(zona(0,4.93,L,HW)>0)|(zona(.22,-.1,.6,.26)>0)|(zona(0,0,.2,HW)>0)|(zona(5.85,0,L,HW)>0)|(zona(0,0,L,.045)>0)|(zona(5.6,2.85,5.8,3.02)>0)).astype(np.uint8),np.ones((9,9),np.uint8))>0
    # scrostature: calce chiara; il raggio di sole nella foto non lo è (resta arancione)
    sat=1-a.min(-1)/(a.max(-1)+1e-4);bianco=sf(((sat<.62)&~ogg).astype(np.float32),.7)>.5
    base=(~ogg&~bianco).astype(np.float32)
    # muro: colore vero della tinta, con le sue macchie; via l'ombra larga della foto e le parti coperte
    g=media(a,base,55);lontano=media(a,base,45);vic=sf(base,14)[...,None];buco=media(a,base,14)*np.clip(vic*30,0,1)+lontano*(1-np.clip(vic*30,0,1));pieno=np.where((base>0)[...,None],a,buco);r=pieno/g
    macchie=media(a,base,60).mean(-1);rr=1+(r-1)*1.0;SALM=np.float32([.455,.198,.137]);muro=SALM*rr
    calce=np.float32([.70,.63,.53])*np.clip(lum/np.median(lum[bianco]),.75,1.2)[...,None];q=sf(bianco.astype(np.float32),.6)[...,None];muro=muro*(1-q)+calce*q
    # anta: nella foto è nera d'ombra; si schiarisce e si toglie la sfumatura dall'alto al basso
    d=dentro.astype(np.float32);ga=media(a,d,(40));ge=np.exp(np.log(ga+1e-4)*.55);anta=a/ge;anta=anta/np.median(anta[dentro&(Y>1.3)],0)*np.float32([.135,.052,.026]);anta=np.clip(anta,.012,.6)
    c=cornice.astype(np.float32);bi=lum/sf(lum*c,30)*sf(c,30);bi=np.clip(bi,.6,1.2)[...,None]*np.float32([.70,.63,.52])
    fuori_=np.where(dentro[...,None],anta,np.where(cornice[...,None],bi,muro))
    # soglia: pietra sporca
    so=dentro&(Y<.2);k=a/media(a,so.astype(np.float32),25);fuori_=np.where(so[...,None],np.clip(k,.5,1.5)*np.float32([.50,.45,.37]),fuori_)
    # sirena (0,2-0,43 x 3,9-4,155) e resto: dal vero, schiarito
    z=zona(.17,3.85,.46,4.18)>0;fuori_=np.where(z[...,None],np.clip(a/np.percentile(a[z],88,axis=0)*np.float32([.66,.6,.49]),0,.8),fuori_)
    img=np.zeros((1024,1024,3),np.float32);img[:HM]=fuori_
    # lapide da vicino: 1,32 x 0,915 m in 372 x 248
    v=cv2.imread(sys.argv[2]);M=cv2.getPerspectiveTransform(np.float32([[234,592],[1243,583],[1265,1265],[231,1277]]),np.float32([[0,0],[1488,0],[1488,992],[0,992]]))
    p=lin(cv2.resize(cv2.warpPerspective(v,M,(1488,992),flags=cv2.INTER_CUBIC),(372,248),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255);p=np.clip(p*np.float32([.92,1.05,1.12])*1.12,0,.85)
    pp=p+(p-np.stack([sf(p[...,i],1.2) for i in range(3)],-1))*.8;img[HM:,:372]=np.clip(pp,0,.9)
    # cartello del finanziamento: 0,425 x 0,305 m in 160 x 115
    x0,x1=int(2.505/L*W),int(2.93/L*W);y0,y1=int(HM*(1-2.31/HW)),int(HM*(1-2.005/HW));ct=cv2.resize(a[y0:y1,x0:x1],(160,115),interpolation=cv2.INTER_CUBIC);img[HM:HM+115,380:540]=np.clip(ct/np.percentile(ct,80,axis=(0,1))*.78,.02,.9)
    img[HM:,372:380]=.3;img[HM:HM+4]=img[HM:HM+4]
    cv2.imwrite(sys.argv[3]+'/esterno_ala.webp',np.clip(gam(img)*255,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,80])
    # rilievo: normale dalle differenze di tono (forte sull'anta, appena sul muro), scalino delle scrostature, ruvidezza
    h=np.zeros((1024,1024),np.float32);l=np.log(img@np.float32([.3,.5,.2])+.02);hp=l-sf(l,5);h[:HM]=hp[:HM]*np.where(dentro,.8,np.where(cornice,.35,.45));h[:HM]=np.where(bianco,h[:HM]*.3-.35,h[:HM]);h[HM:]=hp[HM:]*.25;h=sf(h,.6)
    n=np.stack([-(np.roll(h,-1,1)-np.roll(h,1,1)),(np.roll(h,-1,0)-np.roll(h,1,0)),np.ones_like(h)*1.0],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    ro=np.full((1024,1024),.9,np.float32);ro[:HM]=np.where(dentro&~so,.42+np.clip(lum*3,0,.4),np.where(cornice,.82,.92));ro[HM:]=.38
    o=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,ro],-1);cv2.imwrite(sys.argv[3]+'/esterno_ala_ril.webp',np.clip(o*255,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,82])
