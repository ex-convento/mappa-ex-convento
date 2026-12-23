"""Texture dei muri e del pavimento della sala allestita (serata/): disegnate, non fotografate. Macchie, intonaco caduto e disegno del pavimento
stanno dove li mostra la foto di Francesco del 23/12/2026 (raddrizzata sui piani della sala, usata solo per leggere le posizioni).
  python3 tools/serata_texture.py <cartella di uscita>      servono numpy, scipy, opencv, pillow"""
import sys,numpy as np,cv2
from PIL import Image
out=sys.argv[1];S=170;PIASTRELLA='prova/texture/lab_piastrella.webp'
def rumore(H,W,cella,seme,ott=5,p=.5):
    """rumore a ottave, media 0; cella in metri"""
    r=np.random.default_rng(seme);t=np.zeros((H,W),'f4');a=1;tot=0
    for k in range(ott):
        c=max(cella*S/2**k,1.01);g=r.normal(size=(int(H/c)+4,int(W/c)+4)).astype('f4');q=cv2.resize(g,None,fx=c,fy=c,interpolation=cv2.INTER_CUBIC)[int(c):int(c)+H,int(c):int(c)+W];t+=a*q;tot+=a*a;a*=p
    return t/np.sqrt(tot)
st=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lin=lambda *c:np.array(c,'f4')/255
def salva(n,im,q=90):Image.fromarray((np.clip(im,0,1)*255).astype('u1')).save(f'{out}/{n}.webp',quality=q);print(n,im.shape)
class Muro:
    def __init__(s,a0,a1,h,seme):
        s.a0,s.h=a0,h;s.W=int((a1-a0)*S);s.H=int(h*S);s.x,s.y=np.meshgrid(a0+(np.arange(s.W)+.5)/S,h-(np.arange(s.H)+.5)/S);s.seme=seme
        n=rumore(s.H,s.W,1.3,seme);m=rumore(s.H,s.W,.22,seme+1);f=rumore(s.H,s.W,.03,seme+2,3)
        s.im=lin(234,230,220)*(1+.014*n+.009*m+.010*f)[...,None]
        s.im*=1-(.10*st(s.y+.10*m,.6,0))[...,None]*lin(150,190,255)[None,None]        # il piede si ingiallisce e scurisce
    def r(s,c,k,o=5,p=.5):return rumore(s.H,s.W,c,s.seme+k,o,p)
    def tinta(s,m,col):m=m[...,None];s.im=s.im*(1-m)+s.im*lin(*col)*m
    def copri(s,m,col):m=m[...,None];s.im=s.im*(1-m)+col*m
    def macchia(s,x,y,a,b,col,forza,k,g=.6):s.tinta(st(1-np.hypot((s.x-x)/a,(s.y-y)/b)+g*s.r(min(a,b)*.7,k),-.35,1.35)*forza*.45,col)
    def poligono(s,P):
        m=np.zeros((s.H,s.W),'u1');cv2.fillPoly(m,[np.int32([[(x-s.a0)*S,(s.h-y)*S] for x,y in P])],1);return cv2.distanceTransform(m,2,5)/S-cv2.distanceTransform(1-m,2,5)/S
    def caduto(s,P,k,frast=.06):
        """intonaco caduto: orlo frastagliato, sotto la malta grigio-tortora, spessore chiaro in basso e ombra in alto"""
        d=np.maximum.reduce([s.poligono(p) for p in P])+frast*s.r(.16,k,6,.62);m=st(d,-.004,.004)
        n=s.r(.35,k+1);f=s.r(.03,k+2,4,.7);sotto=lin(168,154,132)*(1+.09*n+.07*f)[...,None]*np.where(n[...,None]>.7,lin(236,238,242),1)
        g=np.roll(m,2,0);orlo=np.clip(m-g,0,1);luce=np.clip(m-np.roll(m,-2,0),0,1)
        s.copri(m,sotto);s.im*=1-.3*orlo[...,None];s.im+=.10*luce[...,None]
        s.tinta(st(d,-.12,0)*(1-m)*.35,(228,216,196))
    def graffi(s,n,k):
        r=np.random.default_rng(s.seme+k);c=np.zeros((s.H,s.W),'f4')
        for _ in range(n):
            x,y,a,l=r.random()*s.W,r.random()*s.H,r.normal()*.9,r.random()**2*60+4;cv2.line(c,(int(x),int(y)),(int(x+l*np.cos(a)),int(y+l*np.sin(a))),float(r.random()*.35+.1),1,cv2.LINE_AA)
        s.im*=1-.35*c[...,None]
# --- parete nord (x da -6,05 a 6,09): intonaco caduto dietro i tavoli, umidità nell'angolo in fondo, alone sopra la P2
m=Muro(-6.05,6.09,3.17,10);m.graffi(120,90)
m.caduto([[(-2.28,2.34),(-2.12,2.34),(-1.9,2.1),(-1.78,1.72),(-1.95,1.62),(-2.2,1.85),(-2.3,2.1)]],20)
m.caduto([[(-3.3,1.7),(-2.75,1.72),(-2.5,1.5),(-2.15,1.55),(-2.1,1.2),(-1.75,1.14),(-1.55,1.3),(-1.2,1.36),(-1.1,1.12),(-1.3,.95),(-1.6,.9),(-1.6,.62),(-2.2,.5),(-2.9,.35),(-3.05,.9)]],30,.07)
m.caduto([[(5.55,1.5),(6.1,1.7),(6.1,.7),(5.7,.75)]],40)
for a in [(5.5,1.7,.5,1.5,(206,186,148),.75,50),(4.75,.45,.45,.5,(196,184,160),.8,51),(3.15,2.95,.55,.25,(196,192,186),.8,52),(.4,2.9,2.4,.35,(214,206,192),.7,53),(1.32,1.66,.17,.13,(140,190,190),1.,54),(-4.6,.5,1.2,.5,(206,196,176),.7,55)]:m.macchia(*a[:4],a[4],a[5],a[6])
salva('muro_nord',m.im)
# --- parete sud (x da -6,05 a 4,41): umidità in fondo e colature
m=Muro(-6.05,4.41,3.33,110);m.graffi(110,90)
for a in [(3.7,2.9,.8,.4,(202,182,146),.8,50),(3.9,1.4,.5,1.2,(212,196,166),.7,51),(-.4,1.2,1.4,.5,(214,206,192),.7,52),(-4.6,.7,1.2,.6,(208,198,178),.7,53),(1.4,2.75,1.6,.3,(216,206,190),.7,54)]:m.macchia(*a[:4],a[4],a[5],a[6])
salva('muro_sud',m.im)
# --- parete est (z da -2,55 a 2,55, alta 4,8): più beige, macchie in basso, riquadro non dipinto
m=Muro(-2.55,2.55,4.8,210);m.im*=lin(247,240,224);m.graffi(45,90)
d=m.poligono([(.92,1.86),(1.25,1.9),(1.25,.92),(1.18,.8),(1.12,.95),(1.02,.55),(.94,.5)])+.012*m.r(.08,60);m.copri(st(d,-.004,.004),lin(238,234,222)*np.ones_like(m.im))
for i,a in enumerate([(-1.45,2.08,.12,.07),(-1.75,2.2,.35,.18),(-.72,2.08,.05,.05),(-.15,.72,.06,.06),(-.2,.42,.14,.10),(.0,.18,.30,.10),(.65,.2,.42,.12),(1.1,.28,.14,.16),(-2.3,3.0,.35,.5),(2.4,2.6,.2,1.2),(2.0,3.25,.10,.05)]):m.macchia(*a,(186,174,150),.8,50+i)
salva('muro_est',m.im)
# --- parete ovest: solo la calce
m=Muro(-2.55,2.55,4.8,310);m.graffi(45,90);m.macchia(1.6,.5,.8,.6,(206,196,176),.8,50);m.macchia(-1.9,2.6,.5,.7,(214,204,186),.7,51);salva('muro_ovest',m.im)
# --- volta (x da -6 a 6,05; sviluppo 6,25 m): beige oliva misurato sulla foto, a macchie larghe, con buchi e i corsi appena leggibili verso il fondo
S=110;W,H=int(12.05*S),int(6.25*S);n=rumore(H,W,1.6,510);m=rumore(H,W,.3,511);f=rumore(H,W,.035,512,3,.7);b=rumore(H,W,.024,513,2);x,y=np.meshgrid(-6+(np.arange(W)+.5)/S,(np.arange(H)+.5)/S)
im=lin(180,167,136)*(1+.045*n+.035*m+.035*f)[...,None];im*=1-.3*st(b,2.0,2.8)[...,None]
c=np.abs((y+.012*m)%.26-.13)>.124;im*=1-(.10*c*st(x,1.,5.)*st(rumore(H,W,.5,514),-.6,.6))[...,None];im*=1-.10*st(np.abs(y-H/S/2),2.4,3.1)[...,None]
salva('volta',im);S=170
# --- pavimento (x da -6,05 a 6,08; z da -2,55 a 2,55): lastre 45 x 90 cm nel verso della sala, sfalsate, e al centro un riquadro in diagonale (x da -1,55 a 1)
W,H=int(12.13*S),int(5.1*S);x,z=np.meshgrid(-6.05+(np.arange(W)+.5)/S,-2.55+(np.arange(H)+.5)/S)
def lastre(u,v,a,b,s):
    j=np.floor(v/b);uu=u/a+(j%2)*.5+s;i=np.floor(uu);fu=(uu-i)*a;fv=v-j*b;return i,j,np.minimum(np.minimum(fu,a-fu),np.minimum(fv,b-fv)),fu,fv
q=np.sqrt(.5);D=[lastre(x+.12,z+.03,.9,.45,.13),lastre((x+z)*q,(x-z)*q+.1,.6,.42,.3)];diag=(x>-1.55)&(x<1.0)
i,j,g,fu,fv=[np.where(diag,b,a) for a,b in zip(*D)];g=np.minimum(g,np.minimum(abs(x+1.55),abs(x-1.0)))
t=np.asarray(Image.open(PIASTRELLA).convert('RGB')).astype('f4')/255;media=t.mean((0,1));T=t.shape[0]
h=lambda k:(np.sin(i*127.1+j*311.7+diag*57+k*74.7)*43758.5453)%1
cu=((fu/.8+h(1))*T).astype(int)%T;cv=((fv/.8+h(2))*T).astype(int)%T;vena=t[cv,cu]/media
base=lin(196,178,156)*(1+.055*(h(3)-.5))[...,None]*(1+(h(4)-.5)[...,None]*np.array([.02,0,-.03]))
im=base*(1+(vena-1)*.85)*(1+.03*rumore(H,W,.9,410)+.015*rumore(H,W,.05,411,3))[...,None]
fuga=st(g,.0045,.002)[...,None];im=im*(1-fuga)+lin(214,202,182)*(1+.08*rumore(H,W,.15,412))[...,None]*fuga
usura=st(rumore(H,W,1.1,413),-.2,1.6);im*=1-.07*usura[...,None]
salva('pavimento',im,82)
