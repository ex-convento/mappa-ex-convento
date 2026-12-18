/* Elenco degli oggetti visibili della mappa nuova raggruppati per tipo e materiale (trasparenti +T, con mrtNode +mrt):
   serve a cercare la causa di errori o avvisi WebGL/WebGPU legati a un tipo di materiale.
   uso: node tools/ispeziona_nuova.js ['?stanza=patio']. Variabili: vedi tools/schermate_comune.js */
const {apri,pronto,BASE}=require('./schermate_comune.js');
(async()=>{const q=process.argv[2]||'?stanza=patio';const {b,p,err}=await apri(false,[1280,900]);
  /* la scena della mappa nuova non è esposta: la si aggancia a window.__S mentre il motore si carica */
  await p.route(u=>u.pathname.endsWith('nuova/motore.js'),async r=>{const res=await r.fetch();const s=(await res.text()).replace('window.posa=','window.__S=S;window.posa=');r.fulfill({response:res,body:s,contentType:'text/javascript'})});
  await p.goto(BASE+'nuova/'+q);await pronto(p,err);
  console.log(await p.evaluate(()=>{const c={};window.__S.traverse(o=>{if(!o.material||!o.visible)return;const ms=[].concat(o.material);
    const k=o.type+' indice:'+(!!o.geometry?.index)+' '+ms.map(m=>m.type+(m.mrtNode?'+mrt':'')+(m.transparent?'+T':'')).join(',')+(Array.isArray(o.material)?' ARRAY':'');c[k]=(c[k]||0)+1});
    return JSON.stringify(c,null,1)}));await b.close()})();
