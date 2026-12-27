/**
 * @OnlyCurrentDoc
 * Classifica del gioco di Totore (giro 189). Va incollato in un Foglio Google: Estensioni → Apps Script. Istruzioni in docs/CLASSIFICA.md.
 * La riga qui sopra limita il permesso a questo foglio soltanto.
 * Il foglio «Classifica» ha una riga per giocatore. Per togliere un nome sconveniente scrivi «sì» nella colonna Nascosto:
 * cancellando la riga, invece, il nome tornerebbe alla partita dopo.
 * Alla pagina vanno solo nome, cose rotte e scoperte: mai i codici.
 */
var COLONNE = ['Nome', 'Cose rotte (record in una partita)', 'Scoperte', 'Aggiornato il', 'Codice', 'Nascosto'];
var SCOPERTE = 10, ROTTE = 2000, RIGHE = 5000, NUOVI = 100, IN_PAGINA = 100;   // limiti: scoperte del gioco, cose che si possono rompere, giocatori, nuovi all'ora, righe mandate alla pagina

function leggi() {
  var f = SpreadsheetApp.getActive(), s = f.getSheetByName('Classifica');
  if (!s) { s = f.insertSheet('Classifica'); s.getRange(1, 1, 1, COLONNE.length).setValues([COLONNE]); }
  var n = s.getLastRow();
  return { foglio: s, righe: n < 2 ? [] : s.getRange(2, 1, n - 1, COLONNE.length).getValues() };
}
function intero(v, max) { v = Math.floor(Number(v)); return v > 0 ? Math.min(v, max) : 0; }
function nascosto(r) { return /^\s*s/i.test(String(r[5])); }
/* chi ha rotto di più; a pari cose rotte chi ha scoperto di più, poi chi c'è arrivato prima */
function ordinate(righe) {
  return righe.filter(function (r) { return String(r[0]).trim() && !nascosto(r); }).sort(function (a, b) {
    return intero(b[1], ROTTE) - intero(a[1], ROTTE) || intero(b[2], SCOPERTE) - intero(a[2], SCOPERTE) || new Date(a[3]) - new Date(b[3]);
  });
}
function pubblico(righe, codice, altro) {
  var o = ordinate(righe), posto = 0;
  if (codice) o.forEach(function (r, i) { if (r[4] === codice) posto = i + 1; });
  var r = { ok: true, giocatori: o.length, posto: posto, righe: o.slice(0, IN_PAGINA).map(function (x) { return [String(x[0]), intero(x[1], ROTTE), intero(x[2], SCOPERTE)]; }) };
  for (var k in altro || {}) r[k] = altro[k];
  return r;
}
function rispondi(r) { return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON); }
/* «Rosa» e « rosa » sono lo stesso nome */
function pulito(v) { return String(v || '').normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20).trim(); }
function uguale(a, b) { return pulito(a).toLowerCase() === pulito(b).toLowerCase(); }

function doGet() { return rispondi(pubblico(leggi().righe)); }

function doPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return rispondi({ ok: false, errore: 'richiesta' }); }
  if (!q || !/^[0-9a-f]{32}$/.test(String(q.codice))) return rispondi({ ok: false, errore: 'richiesta' });
  /* uno alla volta: due telefoni insieme non si cancellano il punteggio */
  var blocco = LockService.getScriptLock();
  if (!blocco.tryLock(15000)) return rispondi({ ok: false, errore: 'occupato' });
  try {
    var r = q.azione === 'togli' ? togli(q) : q.azione === 'salva' ? salva(q) : { ok: false, errore: 'richiesta' };
    SpreadsheetApp.flush();
    return rispondi(r);
  } finally { blocco.releaseLock(); }
}
function salva(q) {
  var d = leggi(), nome = pulito(q.nome), i = -1;
  if (nome.length < 2) return { ok: false, errore: 'nome' };
  d.righe.forEach(function (r, k) { if (r[4] === q.codice) i = k; });
  if (d.righe.some(function (r, k) { return k !== i && uguale(r[0], nome); })) return { ok: false, errore: 'preso' };
  if (i < 0) {
    var c = CacheService.getScriptCache(), ora = 'nuovi' + Math.floor(Date.now() / 36e5), n = Number(c.get(ora)) || 0;
    if (d.righe.length >= RIGHE || n >= NUOVI) return { ok: false, errore: 'pieno' };
    c.put(ora, String(n + 1), 3600);
  }
  var prima = i < 0 ? ['', 0, 0, '', q.codice, ''] : d.righe[i];
  var rotte = Math.max(intero(prima[1], ROTTE), intero(q.rotte, ROTTE)), scoperte = Math.max(intero(prima[2], SCOPERTE), intero(q.scoperte, SCOPERTE));
  var nuovo = i < 0 || rotte !== intero(prima[1], ROTTE) || scoperte !== intero(prima[2], SCOPERTE);
  /* l'apostrofo davanti fa trattare il nome come testo: «=1+1» non diventa una formula */
  var riga = [nome, rotte, scoperte, nuovo ? new Date() : prima[3], q.codice, prima[5]], scritta = riga.slice(); scritta[0] = "'" + nome;
  if (nuovo || nome !== String(prima[0])) d.foglio.getRange(i < 0 ? d.foglio.getLastRow() + 1 : i + 2, 1, 1, COLONNE.length).setValues([scritta]);
  if (i < 0) d.righe.push(riga); else d.righe[i] = riga;
  return pubblico(d.righe, q.codice, { nome: nome });
}
function togli(q) {
  var d = leggi();
  for (var i = d.righe.length - 1; i >= 0; i--) if (d.righe[i][4] === q.codice) {
    /* un nome nascosto resta nascosto: si toglie solo da sé chi è visibile */
    if (!nascosto(d.righe[i])) { d.foglio.deleteRow(i + 2); d.righe.splice(i, 1); }
  }
  return pubblico(d.righe);
}
