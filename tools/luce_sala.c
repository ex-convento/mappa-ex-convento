/* Luce di una sala: giorno (cielo e sole da porta e finestre, con i rimbalzi sui colori veri) e sera (faretti del binario), un raggio alla volta.
   Lo chiama tools/luce_sala.js (giro 134).
   ingresso: int32 nTri,nPunti,nVolume,nFari,nAperture, griglia dei rimbalzi 3 ; triangoli: 9 posizione + 3 albedo + tipo (0 sala, 1 altra sala illuminata, 2 fuori, 3 vetro di finestra) ;
   punti: pos,norm ; volume: pos ; faretti: pos,dir,forza,solo ; aperture: o,u,v ; sole: direzione verso il sole ;
   origine della griglia, luce della sala accanto di giorno e di sera, mezza lunghezza dei tubi ; dentro (1) o fuori (0) per griglia, punti e volume
   uscita: float32 punti*(giorno 3, sera 3, faretti visti, valido, faretti delle sale accanto), volume*(uguale).
   Unità: luce che arriva divisa pi greco (cielo = 1); dei faretti la stessa formula di luceFaretti() in prova/attrezzi.js */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
#include <stdatomic.h>
#include <embree4/rtcore.h>
typedef struct{float x,y,z;}V;
static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static inline V norm(V a){float l=sqrtf(dot(a,a));return l>0?mul(a,1/l):v(0,1,0);}
typedef struct{V a,e1,e2,n,c;int k;}Tri;
typedef struct{Tri*t;int n;}Scena;
static Scena S;
/* raggi con Embree (apt-get install libembree-dev): dieci volte più svelto del BVH di serata_luce.c su 500 000 triangoli */
static RTCScene RS;
static void prepara(Scena*s){RTCDevice d=rtcNewDevice(0);RS=rtcNewScene(d);rtcSetSceneBuildQuality(RS,RTC_BUILD_QUALITY_HIGH);RTCGeometry g=rtcNewGeometry(d,RTC_GEOMETRY_TYPE_TRIANGLE);
  float*p=rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,s->n*3);unsigned*x=rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,s->n);
  for(int i=0;i<s->n;i++){Tri*t=&s->t[i];V q[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};memcpy(p+i*9,q,36);for(int k=0;k<3;k++)x[i*3+k]=i*3+k;}
  rtcCommitGeometry(g);rtcAttachGeometryByID(RS,g,0);rtcReleaseGeometry(g);rtcCommitScene(RS);}
static int raggio(Scena*s,V o,V d,float*tm,int any){(void)s;if(any){struct RTCRay r={.org_x=o.x,.org_y=o.y,.org_z=o.z,.tnear=1e-4f,.dir_x=d.x,.dir_y=d.y,.dir_z=d.z,.tfar=*tm,.mask=-1};rtcOccluded1(RS,&r,0);return r.tfar<0?0:-1;}
  struct RTCRayHit h={.ray={.org_x=o.x,.org_y=o.y,.org_z=o.z,.tnear=1e-4f,.dir_x=d.x,.dir_y=d.y,.dir_z=d.z,.tfar=*tm,.mask=-1},.hit={.geomID=RTC_INVALID_GEOMETRY_ID}};rtcIntersect1(RS,&h,0);
  if(h.hit.geomID==RTC_INVALID_GEOMETRY_ID)return -1;*tm=h.ray.tfar;return h.hit.primID;}
typedef unsigned long long U;static inline float rn(U*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return (*s>>40)*(1.f/16777216);}
static inline V sfera(U*s){float z=1-2*rn(s),a=6.2831853f*rn(s),r=sqrtf(fmaxf(0,1-z*z));return v(r*cosf(a),r*sinf(a),z);}
static inline V coseno(V n,U*s){V d=add(n,mul(sfera(s),.9999f));return norm(d);}
typedef struct{V p,d;float I;int solo;}Faro;   /* solo: 1 tutta nel calcolo (la pagina non la ricalcola); 2 faretto di una sala accanto: la sua luce diretta va a parte, nel nono numero (giro 154) */
static V LUNGO;   /* mezza lunghezza del tubo delle applique */typedef struct{V o,u,v,n;float A;}Ap;
static Faro*F;static int nF;static Ap*W;static int nW;static V SOLE;static float C0=.5816831f,C1=.9553365f,LENTE=0;static const float PIG=3.14159265f;   /* FASCIO e LENTE (giro 208): lampade quadrate incassate nel muro, mezzo lato in metri */
static const V CIELO={.86f,.97f,1.16f},TSOLE={1.9f,1.62f,1.27f},VETRO={.88f,.97f,1.08f};static V ALTRAG,ALTRAS;static int SOLARE;   /* giro 206, chiostro: il sole batte anche dentro la sala, che è un cortile aperto, e da lì rimbalza sotto il portico */
static inline V per(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
/* il raggio passa da un'apertura prima di fermarsi? */
static int passa(V o,V d,float t){for(int i=0;i<nW;i++){Ap*w=&W[i];float c=dot(d,w->n);if(fabsf(c)<1e-6f)continue;float s=dot(sub(w->o,o),w->n)/c;if(s<=0||s>t+.002f)continue;V q=sub(add(o,mul(d,s)),w->o);float a=dot(q,w->u)/dot(w->u,w->u),b=dot(q,w->v)/dot(w->v,w->v);if(a>=0&&a<=1&&b>=0&&b<=1)return 1;}return 0;}
static float faro(V p,V n,int k,V l,int usa){V d=sub(l,p);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);float s=(-dot(d,F[k].d)-C0)/(C1-C0);if(s<=0)return 0;s=s>1?1:s;float e=F[k].I*s*s*(3-2*s)/(r2+1);if(usa){float c=dot(d,n);if(c<=0)return 0;e*=c;}return e;}
static int libero(V p,V l){V d=sub(l,p);float r=sqrtf(dot(d,d)),t=r-.05f;d=mul(d,1/r);return t<=0||raggio(&S,p,d,&t,1)<0;}
static V lente(int k,U*s){if(LENTE>0){V n=F[k].d,u=fabsf(n.y)>.9f?v(1,0,0):norm(cross(v(0,1,0),n)),w=cross(n,u);return add(F[k].p,add(mul(u,(2*rn(s)-1)*LENTE),mul(w,(2*rn(s)-1)*LENTE)));}return add(add(F[k].p,mul(LUNGO,2*rn(s)-1)),mul(sfera(s),.045f));}
static float diretta1(V p,V n,U*s){float e[32],t=0;for(int k=0;k<nF;k++)t+=e[k]=faro(p,n,k,F[k].p,1);if(t<1e-5f)return 0;float q=rn(s)*t;int k=0;while(k<nF-1&&q>e[k]){q-=e[k];k++;}return libero(p,lente(k,s))?t:0;}
static V fuori(V p,V n,int b,U*s){V e=v(0,0,0);float c=dot(n,SOLE);if(c>0){float t=1e6f;if(raggio(&S,p,SOLE,&t,1)<0)e=mul(TSOLE,c);}
  V d=coseno(n,s);float t=1e6f;int h=raggio(&S,p,d,&t,0);if(h<0)return add(e,d.y>-.02f?CIELO:v(.3f,.29f,.25f));Tri*T=&S.t[h];if(b>=1&&T->k==2)return add(e,mul(T->c,dot(T->n,SOLE)*(dot(T->n,d)>0?-1:1)>0?1.1f:.45f));V m=dot(T->n,d)>0?mul(T->n,-1):T->n;
  if(T->k==3)return add(e,mul(CIELO,.3f));if(T->k!=2)return add(e,mul(T->c,.15f));return add(e,per(T->c,fuori(add(add(p,mul(d,t)),mul(m,.003f)),m,b+1,s)));}
/* i rimbalzi dal secondo in poi vengono da una griglia di 20 cm calcolata prima (tre passate): molto più svelto e senza grana */
static float*K,*MK,*MP,*MQ;static V KO;static int KX,KY,KZ;
static void legge(V p,V*g,V*e){float x=(p.x-KO.x)*5,y=(p.y-KO.y)*5,z=(p.z-KO.z)*5;x=fminf(fmaxf(x,0),KX-1.001f);y=fminf(fmaxf(y,0),KY-1.001f);z=fminf(fmaxf(z,0),KZ-1.001f);int i=x,j=y,k=z;x-=i;y-=j;z-=k;float o[6]={0},w=0;
  for(int c=0;c<8;c++){float*q=K+((i+(c&1))+((k+(c>>2&1))+(j+(c>>1&1))*KZ)*KX)*7,a=(c&1?x:1-x)*(c>>1&1?y:1-y)*(c>>2&1?z:1-z)*q[6];w+=a;for(int m=0;m<6;m++)o[m]+=q[m]*a;}
  if(w<1e-4f)w=1;*g=v(o[0]/w,o[1]/w,o[2]/w);*e=v(o[3]/w,o[4]/w,o[5]/w);}
static void gira(V p,V n,int b,int tonda,U*s,V*g,V*e,int*dietro);
/* ciò che si vede lungo un raggio */
static void vede(V o,V d,float t,int h,int b,U*s,V*g,V*e){if(h<0){*g=d.y>-.02f?CIELO:v(.3f,.29f,.25f);return;}Tri*T=&S.t[h];V n=dot(T->n,d)>0?mul(T->n,-1):T->n,p=add(add(o,mul(d,t)),mul(n,.003f));
  if(T->k==3){*g=VETRO;return;}if(T->k==1){float f=diretta1(p,n,s);*g=per(T->c,ALTRAG);*e=per(T->c,add(ALTRAS,v(f,f,f)));return;}if(T->k==2){*g=per(T->c,fuori(p,n,0,s));return;}
  V G=v(0,0,0),E=v(0,0,0);int q=0;if(b>=1)legge(add(p,mul(n,.12f)),&G,&E);else gira(p,n,b+1,0,s,&G,&E,&q);float f=diretta1(p,n,s);E=add(E,v(f,f,f));if(SOLARE){float c=dot(n,SOLE),q=1e6f;if(c>0&&raggio(&S,p,SOLE,&q,1)<0)G=add(G,mul(TSOLE,c));}*g=per(T->c,G);*e=per(T->c,E);}
static void gira(V p,V n,int b,int tonda,U*s,V*g,V*e,int*dietro){V G,E;int M=b==0?2:1,scelta=b?(int)(rn(s)*nW):-1;
  for(int i=0;i<nW;i++)for(int j=0;j<M;j++){if(scelta>=0&&i!=scelta)continue;Ap*w=&W[i];V l=add(w->o,add(mul(w->u,rn(s)),mul(w->v,rn(s)))),d=sub(l,p);float r2=dot(d,d),r=sqrtf(r2);if(r<1e-4f)continue;d=mul(d,1/r);float c=tonda?.25f:dot(d,n);if(c<=0)continue;
    float k=c*fabsf(dot(d,w->n))*w->A/(PIG*fmaxf(r2,.03f))/M*(scelta<0?1:nW);if(k<1e-6f)continue;if(b&&k>1)k=1;float t=1e6f;int h=raggio(&S,p,d,&t,0);if(h>=0&&t<r-.002f)continue;G=E=v(0,0,0);vede(p,d,t,h,b+1,s,&G,&E);*g=add(*g,mul(G,k));}
  V d=tonda?sfera(s):coseno(n,s);float t=1e6f;int h=raggio(&S,p,d,&t,0);if(h>=0&&dot(S.t[h].n,d)>0&&t<.6f)*dietro=1;G=E=v(0,0,0);int ap=passa(p,d,h<0?1e6f:t);
  /* fuori si guarda solo dalle aperture, che hanno i loro raggi: chi ci arriva per caso da due porte in fila è raro e fortissimo, e lasciava puntini chiari */
  if(!ap&&(h<0||S.t[h].k>=2))G=mul(ALTRAG,.5f);else if(!ap||h>=0)vede(p,d,t,h,b,s,&G,&E);if(!ap)*g=add(*g,G);*e=add(*e,E);}
static float*P,*Q,*oP,*oQ;static int nP,nQ,N;static atomic_int cur;static int fase,tot;
static float*K2;static void griglia(int i,U*s){V p=v(KO.x+(i%KX)*.2f,KO.y+(i/(KX*KZ))*.2f,KO.z+(i/KX%KZ)*.2f),G=v(0,0,0),E=G;int die=0,M=120;for(int j=0;j<M;j++){int q=0;gira(p,v(0,1,0),0,1,s,&G,&E,&q);die+=q;}
  float*o=K2+i*7,k=1.f/M;o[0]=G.x*k;o[1]=G.y*k;o[2]=G.z*k;o[3]=E.x*k;o[4]=E.y*k;o[5]=E.z*k;for(int f=0;f<nF;f++){float e=faro(p,v(0,1,0),f,F[f].p,0)*.25f;if(e<1e-5f)continue;int q=0;for(int j=0;j<16;j++)q+=libero(p,lente(f,s));if(F[f].solo==1)for(int c=3;c<6;c++)o[c]+=e*q/16;}
  o[6]=die*k<.25f&&MK[i]>0?1:0;}
static void uno(int i,U*s){int t=fase;if(t==2){griglia(i,s);return;}float*a=t?Q+i*3:P+i*6,*o=t?oQ+i*9:oP+i*9;V n=t?v(0,1,0):v(a[3],a[4],a[5]),p=add(v(a[0],a[1],a[2]),mul(n,t?0:.004f)),G=v(0,0,0),E=G;int die=0,M=t?N*3/2:N;
  for(int j=0;j<M;j++){int q=0;gira(p,n,0,t,s,&G,&E,&q);die+=q;}
  float A=0,B=0,su=0,alt=0;for(int k=0;k<nF;k++){float e=faro(p,n,k,F[k].p,!t);if(e<1e-5f)continue;A+=e;int q=0;for(int j=0;j<48;j++)q+=libero(p,lente(k,s));if(F[k].solo==2){A-=e;alt+=e*q/48;}else if(F[k].solo){A-=e;su+=e*q/48*(t?.05f:.12f);   /* la sera si schiarisce tutta (KS in luce_sala.py): la chiazza accanto alla lampada no, o la volta si brucia */}else B+=e*q/48;}
  float k=1.f/M;o[0]=G.x*k;o[1]=G.y*k;o[2]=G.z*k;o[3]=E.x*k;o[4]=E.y*k;o[5]=E.z*k;for(int c=3;c<6;c++)o[c]+=su;o[6]=A>1e-5f?B/A:1;o[7]=(1-die*k)*(t?MQ[i]:MP[i]);o[8]=alt;}
static void*lavora(void*a){U s=88172645463325252ULL^((U)(size_t)a*0x9E3779B97F4A7C15ULL);for(;;){int i=atomic_fetch_add(&cur,64);if(i>=tot)return 0;for(int k=i;k<i+64&&k<tot;k++)uno(k,&s);}}
static void vai(int f,int n){fase=f;tot=n;atomic_store(&cur,0);pthread_t t[4];for(size_t i=0;i<4;i++)pthread_create(&t[i],0,lavora,(void*)(i+1+10*f));for(int i=0;i<4;i++)pthread_join(t[i],0);fprintf(stderr,"fase %d: %d punti\n",f,n);}
static float*leggi(FILE*f,int n){float*p=malloc(sizeof(float)*n+4);if(fread(p,4,n,f)!=(size_t)n){fprintf(stderr,"file corto\n");exit(1);}return p;}
int main(int c,char**a){N=atoi(a[3]);SOLARE=getenv("SOLE_DENTRO")!=0;if(getenv("FASCIO"))sscanf(getenv("FASCIO"),"%f %f",&C0,&C1);if(getenv("LENTE"))LENTE=atof(getenv("LENTE"));FILE*f=fopen(a[1],"rb");int h[8];if(!f||fread(h,4,8,f)!=8)return 1;KX=h[5];KY=h[6];KZ=h[7];nP=h[1];nQ=h[2];nF=h[3];nW=h[4];float*q=leggi(f,h[0]*13);S.n=h[0];S.t=malloc(sizeof(Tri)*S.n);
  for(int i=0;i<S.n;i++,q+=13){Tri*t=&S.t[i];t->a=v(q[0],q[1],q[2]);t->e1=sub(v(q[3],q[4],q[5]),t->a);t->e2=sub(v(q[6],q[7],q[8]),t->a);t->n=norm(cross(t->e1,t->e2));t->c=v(q[9],q[10],q[11]);t->k=q[12];}
  P=leggi(f,nP*6);Q=leggi(f,nQ*3);q=leggi(f,nF*8);F=malloc(sizeof(Faro)*(nF+1));for(int i=0;i<nF;i++,q+=8)F[i]=(Faro){v(q[0],q[1],q[2]),v(q[3],q[4],q[5]),q[6],(int)q[7]};
  q=leggi(f,nW*9);W=malloc(sizeof(Ap)*(nW+1));for(int i=0;i<nW;i++,q+=9){V u=v(q[3],q[4],q[5]),z=v(q[6],q[7],q[8]),x=cross(u,z);W[i]=(Ap){v(q[0],q[1],q[2]),u,z,norm(x),sqrtf(dot(x,x))};}
  q=leggi(f,3);SOLE=norm(v(q[0],q[1],q[2]));q=leggi(f,12);LUNGO=v(q[9],q[10],q[11]);KO=v(q[0],q[1],q[2]);ALTRAG=v(q[3],q[4],q[5]);ALTRAS=v(q[6],q[7],q[8]);MK=leggi(f,KX*KY*KZ);MP=leggi(f,nP);MQ=leggi(f,nQ);fclose(f);prepara(&S);oP=calloc(nP,36);oQ=calloc(nQ,36);K=calloc(KX*KY*KZ,28);K2=calloc(KX*KY*KZ,28);for(int i=0;i<4;i++){vai(2,KX*KY*KZ);memcpy(K,K2,KX*KY*KZ*28);}vai(0,nP);vai(1,nQ);f=fopen(a[2],"wb");fwrite(oP,36,nP,f);fwrite(oQ,36,nQ,f);fclose(f);return 0;}
