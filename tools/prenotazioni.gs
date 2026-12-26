/* Archivio delle prenotazioni della serata (giro 128). Va incollato in un Foglio Google: Estensioni → Apps Script. Istruzioni in docs/PRENOTAZIONI.md.
   Il foglio «Prenotazioni» ha una riga per posto. Si può correggere a mano: cancellando una riga il posto torna libero,
   aggiungendone una (basta la sigla) il posto risulta occupato. Nel foglio «Impostazioni» si aprono e chiudono le prenotazioni.
   La pagina riceve solo le sigle occupate: mai nomi, telefoni o codici. */
var FILE = { A: 6, B: 6, C: 7, D: 7, E: 5, F: 5, G: 5 };   // posti per fila, come in serata/serata.js
var COLONNE = ['Posto', 'Nome', 'Telefono', 'Prenotato il', 'Codice'];

function foglio(nome, righe) {
  var f = SpreadsheetApp.getActive(), s = f.getSheetByName(nome);
  if (!s) { s = f.insertSheet(nome); s.getRange(1, 1, righe.length, righe[0].length).setValues(righe); }
  return s;
}
function leggi() {
  var s = foglio('Prenotazioni', [COLONNE]), n = s.getLastRow();
  var righe = n < 2 ? [] : s.getRange(2, 1, n - 1, COLONNE.length).getValues();
  var imp = foglio('Impostazioni', [['Prenotazioni aperte (sì / no)', 'sì'], ['Posti al massimo per ogni prenotazione', 6]]).getRange(1, 2, 2, 1).getValues();
  return {
    foglio: s, righe: righe,
    occupati: righe.map(function (r) { return String(r[0]).trim().toUpperCase(); }).filter(valido),
    aperte: /^s/i.test(String(imp[0][0]).trim()), massimo: Number(imp[1][0]) || 6
  };
}
function valido(p) { return /^[A-G][1-9]$/.test(p) && Number(p[1]) <= FILE[p[0]]; }
function pubblico(d, altro) {
  var r = { ok: true, occupati: d.occupati, aperte: d.aperte, massimo: d.massimo };
  for (var k in altro || {}) r[k] = altro[k];
  return r;
}
function rispondi(r) { return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON); }
/* l'apostrofo davanti fa trattare tutto come testo: un nome che comincia con «=» non diventa una formula, un telefono con «+» non diventa un numero */
function testo(v, max) { return "'" + String(v || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max); }

function doGet() { return rispondi(pubblico(leggi())); }

function doPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return rispondi({ ok: false, errore: 'richiesta' }); }
  if (!q || !/^[\w-]{20,60}$/.test(String(q.codice))) return rispondi({ ok: false, errore: 'richiesta' });
  /* una prenotazione alla volta: due persone sulla stessa sedia non passano insieme */
  var blocco = LockService.getScriptLock();
  if (!blocco.tryLock(15000)) return rispondi({ ok: false, errore: 'occupato' });
  try {
    var r = q.azione === 'disdici' ? disdici(q) : prenota(q);
    SpreadsheetApp.flush();
    return rispondi(r);
  } finally { blocco.releaseLock(); }
}
function prenota(q) {
  var d = leggi(), posti = [].concat(q.posti || []).map(String).filter(function (p, i, a) { return a.indexOf(p) === i; });
  var mie = d.righe.filter(function (r) { return r[4] === q.codice; }).map(function (r) { return r[0]; });
  /* la stessa richiesta ripetuta perché la risposta si era persa: è già a posto */
  if (mie.length) return pubblico(d, { posti: mie });
  if (!d.aperte) return pubblico(d, { ok: false, errore: 'chiuse' });
  if (!posti.length || !posti.every(valido) || !String(q.nome || '').trim()) return pubblico(d, { ok: false, errore: 'richiesta' });
  if (posti.length > d.massimo) return pubblico(d, { ok: false, errore: 'troppi' });
  var presi = posti.filter(function (p) { return d.occupati.indexOf(p) >= 0; });
  if (presi.length) return pubblico(d, { ok: false, errore: 'presi', presi: presi });
  var ora = new Date(), righe = posti.map(function (p) { return [p, testo(q.nome, 80), testo(q.telefono, 30), ora, q.codice]; });
  d.foglio.getRange(d.foglio.getLastRow() + 1, 1, righe.length, COLONNE.length).setValues(righe);
  d.occupati = d.occupati.concat(posti);
  return pubblico(d, { posti: posti });
}
function disdici(q) {
  var d = leggi();
  for (var i = d.righe.length - 1; i >= 0; i--) if (d.righe[i][4] === q.codice) d.foglio.deleteRow(i + 2);
  SpreadsheetApp.flush();
  return pubblico(leggi());
}
