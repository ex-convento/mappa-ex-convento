/* La mappa vecchia non deve cambiare: una schermata prima e una dopo, poi cmp. node tools/verifica/vecchia.js prima */
const {apri,pronto,errori,BASE,soloStanze,file}=require('./comune.js');
(async()=>{const {b,p,err}=await apri(true);await p.goto(BASE+'index.html?vecchia&stanza=esterno');await p.waitForTimeout(15000);await p.screenshot({path:file('vecchia_'+process.argv[2])});console.log(process.argv[2],errori(err).slice(0,400));await b.close()})();
