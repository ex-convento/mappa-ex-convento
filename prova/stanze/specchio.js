/* Il riflesso della sala nelle cose lucide, con una formula (giro 161, dallo Studio: giri 156 e 157). Niente immagini dell'ambiente (giro 152).
   Un punto riflette muri, pavimento e volta come tre colori sfumati, porte e finestre come rettangoli, i fari a muro come macchie; i faretti del binario li mette già luceFaretti.
   aperture: [asse ('x' | 'z'), quota sull'asse, y0, y1, da, a (lungo l'altro asse), forza di giorno, forza di sera]; fari: [x, y, z], accesi la sera.
   lucida(m) somma il riflesso alla luce propria del materiale; con soloSala lascia fuori le aperture (i marmi le hanno già da cotta) */
export default function specchio({TSL:T,posStanza:PS},{muro=[.62,.55,.43],terra=[.30,.235,.15],volta=[.10,.088,.07],aperture=[],fari=[]}){
  const {vec3,float,smoothstep,saturate}=T,GIORNO=T.uniform(1),raggio=()=>T.cameraPosition.sub(T.positionWorld).normalize().negate().reflect(T.normalWorld);
  /* a: quanto sfoca la ruvidezza; l'energia resta la stessa, quindi la macchia larga è più debole */
  const sala=T.Fn(([ru])=>{const a4=ru.sub(.2).max(0).pow(4).mul(2).toVar(),r=raggio().toVar(),
      s=T.mix(T.mix(vec3(...muro),vec3(...terra),smoothstep(.05,-.35,r.y)),vec3(...volta),smoothstep(.35,.75,r.y)).mul(GIORNO.mul(.25).add(.75)).toVar();
    for(const f of fari){const l=vec3(...f).sub(PS).toVar(),d2=l.dot(l).toVar(),c=r.dot(l.div(d2.sqrt())).sub(1).toVar();
      for(const [k,i] of [[240,16],[16,1.1]]){const q=float(1).div(float(1).div(d2.mul(k)).add(a4)).toVar();s.addAssign(vec3(.90,.97,1.08).mul(c.mul(q).exp()).mul(q.div(d2.mul(k)).mul(i)).mul(GIORNO.oneMinus()))}}
    return s}),
  vani=T.Fn(([ru])=>{const b=ru.sub(.2).max(0).mul(1.4).add(.09).toVar(),r=raggio().toVar(),s=vec3(0).toVar(),in1=(v,a,c)=>smoothstep(float(a).sub(b),float(a).add(b),v).mul(smoothstep(float(c).add(b),float(c).sub(b),v));
    for(const [asse,q,y0,y1,da,a,g,n] of aperture){const altro=asse==='x'?'z':'x',t=float(q).sub(PS[asse]).div(r[asse]).toVar();
      s.addAssign(T.mix(vec3(1.5,1.15,.75).mul(n),vec3(2.6,2.9,3.3).mul(g),GIORNO).mul(in1(PS.y.add(r.y.mul(t)),y0,y1)).mul(in1(PS[altro].add(r[altro].mul(t)),da,a)).mul(T.step(0,t)))}
    return s});
  /* di taglio riflette tutto; i metalli del loro colore; il ruvido poco; negli angoli bui meno (aoNode). Un nodo solo per tutti i materiali con la stessa luce */
  const fatti=new Map(),nv=T.normalView.dot(T.positionViewDirection).abs().saturate().oneMinus().toVar(),
    lucida=(m,soloSala=false)=>{const luce=m.emissiveNode;if(!fatti.has(luce)){const f0=T.mix(vec3(.04),T.diffuseColor.rgb.sqrt().mul(1.15),T.metalness.mul(T.metalness)).toVar(),lis=saturate(float(1).sub(T.roughness)).toVar(),R=T.roughness;
        fatti.set(luce,T.vec3(luce).add((soloSala?sala(R):sala(R).add(vani(R))).mul(f0.add(nv.pow(5).mul(lis.mul(lis)).mul(.7))).mul(lis.mul(.8).add(.2)).mul(T.mix(saturate(float(m.aoNode)),float(1),T.metalness.mul(.6)))))}
      m.emissiveNode=fatti.get(luce);return m};
  return{lucida,ora:g=>{GIORNO.value=g},GIORNO}}
