/* Imita l'iPhone: dove uno shader fa zero alla zero (o radice di un negativo) la sua scheda grafica dà un numero non valido, che diventa nero (giro 164). Disegna ogni vista due volte,
   com'è e con pow() che risponde così, e conta i punti diversi: devono essere 0. node tools/verifica/iphone.js stanze ora viste...
   vista: insieme | alto | occhio, oppure '[[camera],[mira],apertura]' in metri. Es.: node tools/verifica/iphone.js giardino,esterno 15 '[[3.3,4.9,13.4],[3.85,4.3,17],52]' */
const {apri,errori,soloStanze,BASE,file}=require('./comune.js');
const riprendi=async(imita,st,ora,viste)=>{const {b,p,err}=await apri(false,[460,614]);
 if(imita)await p.addInitScript(()=>{const C=WebGL2RenderingContext.prototype,o=C.shaderSource;C.shaderSource=function(s,t){if(/\bpow\s*\(/.test(t)){const N='uintBitsToFloat(0x7fc00000u)',F='float powM(float x,float y){return x<=0.?(y<=0.?'+N+':(x<0.?'+N+':0.)):pow(x,y);}\n'+[2,3,4].map(n=>`vec${n} powM(vec${n} x,vec${n} y){return vec${n}(${[...'xyzw'].slice(0,n).map(c=>`powM(x.${c},y.${c})`)});}`).join('\n')+'\n';window.__np=(window.__np||0)+1;
 t=t.replace(/\bpow\s*\(/g,'powM(');const i=t.lastIndexOf('precision');const k=t.indexOf('\n',i)+1;t=t.slice(0,k)+F+t.slice(k)}return o.call(this,s,t)}});
 await soloStanze(p,st.split(','));await p.goto(BASE+'nuova/?riflessi=0&stanza='+st.split(',')[0]);await p.waitForFunction(()=>window.pronto,null,{timeout:100000}).catch(()=>err.push('timeout pronto'));
 await p.evaluate(h=>window.ora(h),+ora);await p.addStyleTag({content:'.ui,#segno{display:none!important}#stage{position:fixed!important;left:0;top:0;width:460px!important;height:614px!important;z-index:99}'});const F=[];let k=0;
 for(const v of viste){await p.evaluate(a=>a[0]==='['?window.posa(...JSON.parse(a)):window.vista(a),v);await p.waitForTimeout(1300);F.push((await p.screenshot({path:file('iphone_'+(imita?'imita':'vera')+'_'+k++)})).toString('base64'))}
 const e=errori(err);return{F,e,p,b}};
(async()=>{const [st,ora,...viste]=process.argv.slice(2),[A,B]=await Promise.all([riprendi(false,st,ora,viste),riprendi(true,st,ora,viste)]);
 for(let i=0;i<viste.length;i++)console.log(viste[i],'punti diversi',await A.p.evaluate(async([a,b])=>{const L=await Promise.all([a,b].map(async s=>{const m=new Image();m.src='data:image/png;base64,'+s;await m.decode();const c=document.createElement('canvas');c.width=m.width;c.height=m.height;const g=c.getContext('2d');g.drawImage(m,0,0);return g.getImageData(0,0,c.width,c.height).data}));let n=0;for(let i=0;i<L[0].length;i+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(L[0][i+k]-L[1][i+k])))>24)n++;return n},[A.F[i],B.F[i]]));
 console.log('errori',A.e,'|',B.e);await A.b.close();await B.b.close()})();
