/* Luce della sala allestita (serata/): faretti con ombre morbide e rimbalzi, un raggio alla volta. Lo chiama tools/serata_luce.js.
   ingresso: int32 nTri,nLuci,nPunti,nVol,nSedia,nPuntiSedia ; tri: 9 pos + 3 normale + 3 albedo ; luci: pos,dir,I,cosPieno,cosZero,colore 3 ; tinta 3 (per la polvere fuori dai muri) ;
   punti: pos,norm ; volume: pos ; triangoli delle sedie vicine: 9 ; punti sedia: pos,norm
   uscita: float32 punti*(diretta 3, rimbalzi 3, valido), volume*(rgb,dx,dy,dz), punti sedia*(visibile) , ombra 128*128 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
#include <stdatomic.h>
typedef struct{float x,y,z;}V;
static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static inline V norm(V a){float l=sqrtf(dot(a,a));return l>0?mul(a,1/l):v(0,1,0);}
typedef struct{V a,e1,e2,n,c;}Tri;typedef struct{V lo,hi;int l,n;}Nodo;   /* n>0: foglia; n==0: figli l e l+1 */
typedef struct{Tri*t;int n;Nodo*b;int nb;}Scena;
typedef struct{V p,d;float I,c1,c0;V t;}Luce;
static Luce*L;static int nL;static float tinta[3];static Scena S,C;
static float asse(V a,int k){return k==0?a.x:k==1?a.y:a.z;}
static V cen(Tri*t){return add(t->a,mul(add(t->e1,t->e2),1.f/3));}
static void costruisci(Scena*s,int nodo,int i0,int n){Nodo*N=&s->b[nodo];V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9),cl=lo,ch=hi;
  for(int i=i0;i<i0+n;i++){Tri*t=&s->t[i];V p[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)},c=cen(t);for(int k=0;k<3;k++){lo=v(fminf(lo.x,p[k].x),fminf(lo.y,p[k].y),fminf(lo.z,p[k].z));hi=v(fmaxf(hi.x,p[k].x),fmaxf(hi.y,p[k].y),fmaxf(hi.z,p[k].z));}
    cl=v(fminf(cl.x,c.x),fminf(cl.y,c.y),fminf(cl.z,c.z));ch=v(fmaxf(ch.x,c.x),fmaxf(ch.y,c.y),fmaxf(ch.z,c.z));}
  N->lo=lo;N->hi=hi;V e=sub(ch,cl);int k=e.x>e.y?(e.x>e.z?0:2):(e.y>e.z?1:2);if(n<=4||asse(e,k)<1e-6f){N->l=i0;N->n=n;return;}
  /* SAH a 16 fasce */
  enum{B=16};V bl[B],bh[B];int bn[B]={0};for(int i=0;i<B;i++){bl[i]=v(1e9,1e9,1e9);bh[i]=v(-1e9,-1e9,-1e9);}float o=asse(cl,k),q=B/asse(e,k)*.9999f;
  for(int i=i0;i<i0+n;i++){Tri*t=&s->t[i];int b=(asse(cen(t),k)-o)*q;bn[b]++;V p[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};for(int j=0;j<3;j++){bl[b]=v(fminf(bl[b].x,p[j].x),fminf(bl[b].y,p[j].y),fminf(bl[b].z,p[j].z));bh[b]=v(fmaxf(bh[b].x,p[j].x),fmaxf(bh[b].y,p[j].y),fmaxf(bh[b].z,p[j].z));}}
  float best=1e30;int bs=-1;for(int c=1;c<B;c++){float a=0;for(int l=0;l<2;l++){V x=v(1e9,1e9,1e9),y=v(-1e9,-1e9,-1e9);int m=0;for(int i=l?c:0;i<(l?B:c);i++)if(bn[i]){m+=bn[i];x=v(fminf(x.x,bl[i].x),fminf(x.y,bl[i].y),fminf(x.z,bl[i].z));y=v(fmaxf(y.x,bh[i].x),fmaxf(y.y,bh[i].y),fmaxf(y.z,bh[i].z));}if(!m){a=1e30;break;}V d=sub(y,x);a+=m*(d.x*d.y+d.y*d.z+d.z*d.x);}if(a<best){best=a;bs=c;}}
  int m=i0;for(int i=i0;i<i0+n;i++)if((int)((asse(cen(&s->t[i]),k)-o)*q)<bs){Tri t=s->t[i];s->t[i]=s->t[m];s->t[m++]=t;}
  if(m==i0||m==i0+n)m=i0+n/2;int l=s->nb;s->nb+=2;N->l=l;N->n=0;costruisci(s,l,i0,m-i0);costruisci(s,l+1,m,i0+n-m);}
static void prepara(Scena*s){s->b=malloc(sizeof(Nodo)*(2*s->n+2));s->nb=1;costruisci(s,0,0,s->n);}
static inline float scat(Nodo*n,V o,V i,float tm){float a=(n->lo.x-o.x)*i.x,b=(n->hi.x-o.x)*i.x,c=(n->lo.y-o.y)*i.y,d=(n->hi.y-o.y)*i.y,e=(n->lo.z-o.z)*i.z,f=(n->hi.z-o.z)*i.z;
  float t0=fmaxf(fmaxf(fminf(a,b),fminf(c,d)),fmaxf(fminf(e,f),0)),t1=fminf(fminf(fmaxf(a,b),fmaxf(c,d)),fminf(fmaxf(e,f),tm));return t0<=t1?t0:1e30f;}
static int raggio(Scena*s,V o,V d,float*tm,int any){V i=v(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0,h=-1;st[sp++]=0;
  while(sp){Nodo*n=&s->b[st[--sp]];if(scat(n,o,i,*tm)>1e29f)continue;
    if(n->n){for(int k=n->l;k<n->l+n->n;k++){Tri*t=&s->t[k];V p=cross(d,t->e2);float D=dot(t->e1,p);if(fabsf(D)<1e-12f)continue;D=1/D;V q=sub(o,t->a);float u=dot(q,p)*D;if(u<0||u>1)continue;q=cross(q,t->e1);float w=dot(d,q)*D;if(w<0||u+w>1)continue;float r=dot(t->e2,q)*D;if(r>1e-5f&&r<*tm){*tm=r;h=k;if(any)return h;}}}
    else{float a=scat(&s->b[n->l],o,i,*tm),b=scat(&s->b[n->l+1],o,i,*tm);if(a<b){if(b<1e29f)st[sp++]=n->l+1;st[sp++]=n->l;}else{if(a<1e29f)st[sp++]=n->l;if(b<1e29f)st[sp++]=n->l+1;}}}
  return h;}
typedef unsigned long long U;static inline float rn(U*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return (*s>>40)*(1.f/16777216);}
static inline V sfera(U*s){float z=1-2*rn(s),a=6.2831853f*rn(s),r=sqrtf(fmaxf(0,1-z*z));return v(r*cosf(a),r*sinf(a),z);}
static inline V coseno(V n,U*s){V d=add(n,mul(sfera(s),.9999f));return norm(d);}
/* luce diretta su un punto; n nullo: flusso con direzione (per il volume) */
static float diretta(V p,V n,int k,U*s,V*w){Luce*l=&L[k];V q=add(l->p,mul(sfera(s),.035f)),d=sub(q,p);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);float c=-dot(d,l->d);if(c<=l->c0)return 0;float g=1;if(!w){g=dot(d,n);if(g<=0)return 0;}else *w=d;
  float a=(c-l->c0)/(l->c1-l->c0);a=a>1?1:a*a*(3-2*a);float t=r-.02f;if(t>0&&raggio(&S,p,d,&t,1)>=0)return 0;return l->I*a*g/r2;}
/* radianza che arriva da una direzione: rimbalzi diffusi */
static int arriva(V o,V d,U*s,float*out){float f[3]={1,1,1};int dietro=0;out[0]=out[1]=out[2]=0;for(int b=0;b<5;b++){float t=1e9;int h=raggio(&S,o,d,&t,0);if(h<0){if(!b)dietro=1;break;}Tri*T=&S.t[h];V n=T->n;if(dot(n,d)>0){n=mul(n,-1);if(!b)dietro=1;}
    V p=add(add(o,mul(d,t)),mul(n,.002f));V e=v(0,0,0);for(int k=0;k<nL;k++)e=add(e,mul(L[k].t,diretta(p,n,k,s,0)));f[0]*=T->c.x;f[1]*=T->c.y;f[2]*=T->c.z;out[0]+=f[0]*e.x/3.14159265f;out[1]+=f[1]*e.y/3.14159265f;out[2]+=f[2]*e.z/3.14159265f;
    if(b>1){float q=fmaxf(f[0],fmaxf(f[1],f[2]));if(q<1){if(rn(s)>q)break;for(int k=0;k<3;k++)f[k]/=q;}}o=p;d=coseno(n,s);}return dietro;}
static float*P,*Vo,*PS,*oP,*oV,*oS,*oO;static int nP,nV,nPS,N,ND;static atomic_int cur;static int fase,tot;
static void uno(int i,U*s){
  if(fase==0){V n=norm(v(P[i*6+3],P[i*6+4],P[i*6+5])),p=add(v(P[i*6],P[i*6+1],P[i*6+2]),mul(n,.004f));float*o=oP+i*7,r[3],a[3]={0,0,0};V e=v(0,0,0);int die=0;
    for(int k=0;k<nL;k++)for(int j=0;j<ND;j++)e=add(e,mul(L[k].t,diretta(p,n,k,s,0)/ND));o[0]=e.x;o[1]=e.y;o[2]=e.z;
    for(int j=0;j<N;j++){die+=arriva(p,coseno(n,s),s,r);for(int k=0;k<3;k++)a[k]+=fminf(r[k],60);}for(int k=0;k<3;k++)o[3+k]=a[k]*3.14159265f/N;o[6]=1-(float)die/N;}
  else if(fase==1){V p=v(Vo[i*3],Vo[i*3+1],Vo[i*3+2]),d,b=v(0,0,0);float r[3];V a=v(0,0,0);int M=N*4;
    for(int k=0;k<nL;k++)for(int j=0;j<ND*2;j++){float e=diretta(p,p,k,s,&d)/(ND*2);if(e>0){V q=mul(L[k].t,e);a=add(a,q);b=add(b,mul(d,(q.x+q.y+q.z)/3));}}
    for(int j=0;j<M;j++){d=sfera(s);arriva(p,d,s,r);float g=12.566371f/M;a=add(a,mul(v(r[0],r[1],r[2]),g));b=add(b,mul(d,(r[0]+r[1]+r[2])/3*g));}
    float*o=oV+i*6;o[0]=a.x/4;o[1]=a.y/4;o[2]=a.z/4;o[3]=b.x/2;o[4]=b.y/2;o[5]=b.z/2;}
  else if(fase==2){V n=norm(v(PS[i*6+3],PS[i*6+4],PS[i*6+5])),p=add(v(PS[i*6],PS[i*6+1],PS[i*6+2]),mul(n,.002f));int q=0,M=N*2;for(int j=0;j<M;j++){float t=.9f;V d=coseno(n,s);if(raggio(&C,p,d,&t,1)<0)q++;}oS[i]=(float)q/M;}
  else{int W=128;V p=v(((i%W)+.5f)/W*1.6f-.8f,.001f,((i/W)+.5f)/W*1.6f-.8f);float q=0,w=0;for(int j=0;j<1500;j++){V d=j%2?coseno(v(0,1,0),s):norm(add(v(0,1,0),mul(sfera(s),.75f)));float t=2;w++;if(raggio(&C,p,d,&t,1)<0)q++;}oO[i]=q/w;}}
static void*lavora(void*a){U s=88172645463325252ULL^((U)(size_t)a*0x9E3779B97F4A7C15ULL);for(;;){int i=atomic_fetch_add(&cur,64);if(i>=tot)return 0;for(int k=i;k<i+64&&k<tot;k++)uno(k,&s);}}
static void vai(int f,int n){fase=f;tot=n;atomic_store(&cur,0);pthread_t t[4];for(size_t i=0;i<4;i++)pthread_create(&t[i],0,lavora,(void*)(i+1+10*f));for(int i=0;i<4;i++)pthread_join(t[i],0);fprintf(stderr,"fase %d: %d punti\n",f,n);}
static float*leggi(FILE*f,int n){float*p=malloc(sizeof(float)*n);if(fread(p,4,n,f)!=(size_t)n){fprintf(stderr,"file corto\n");exit(1);}return p;}
static void tri(Scena*s,float*q,int n,int k){s->n=n;s->t=malloc(sizeof(Tri)*n);for(int i=0;i<n;i++,q+=k){Tri*t=&s->t[i];t->a=v(q[0],q[1],q[2]);t->e1=sub(v(q[3],q[4],q[5]),t->a);t->e2=sub(v(q[6],q[7],q[8]),t->a);t->n=norm(cross(t->e1,t->e2));if(k==15){if(dot(t->n,v(q[9],q[10],q[11]))<0)t->n=mul(t->n,-1);t->c=v(q[12],q[13],q[14]);}}prepara(s);}
int main(int c,char**a){N=atoi(a[3]);ND=atoi(a[4]);FILE*f=fopen(a[1],"rb");int h[6];if(fread(h,4,6,f)!=6)return 1;nL=h[1];nP=h[2];nV=h[3];nPS=h[5];tri(&S,leggi(f,h[0]*15),h[0],15);
  float*l=leggi(f,nL*12);L=malloc(sizeof(Luce)*nL);for(int i=0;i<nL;i++,l+=12)L[i]=(Luce){v(l[0],l[1],l[2]),v(l[3],l[4],l[5]),l[6],l[7],l[8],v(l[9],l[10],l[11])};float*t=leggi(f,3);memcpy(tinta,t,12);
  P=leggi(f,nP*6);Vo=leggi(f,nV*3);tri(&C,leggi(f,h[4]*9),h[4],9);PS=leggi(f,nPS*6);fclose(f);
  oP=calloc(nP,28);oV=calloc(nV,24);oS=calloc(nPS,4);oO=calloc(128*128,4);vai(2,nPS);
  /* per l'ombra a terra basta la sedia al centro: le altre hanno la loro */
  vai(1,nV);vai(0,nP);C.n=h[4]/5;f=fopen(a[1],"rb");fseek(f,24+4L*(h[0]*15L+nL*12L+3+nP*6L+nV*3L),SEEK_SET);tri(&C,leggi(f,C.n*9),C.n,9);fclose(f);vai(3,128*128);
  f=fopen(a[2],"wb");fwrite(oP,28,nP,f);fwrite(oV,24,nV,f);fwrite(oS,4,nPS,f);fwrite(oO,4,128*128,f);fclose(f);return 0;}
