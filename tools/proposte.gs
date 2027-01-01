/**
 * @OnlyCurrentDoc
 * Archivio delle proposte per la sala Lab (giro 208). Va incollato in un Foglio Google: Estensioni → Apps Script. Istruzioni in docs/PROPOSTE-LAB.md.
 * La riga qui sopra limita il permesso a questo foglio soltanto.
 * Il foglio «Proposte» ha una riga per proposta, salvata da sola mentre la si fa. La colonna Link la apre.
 * Stato: «bozza» la vede solo chi apre questo foglio, «mandata» è nell'elenco della pagina, «eliminata» l'ha tolta chi l'ha fatta (qui resta).
 * Per toglierne una dall'elenco scrivi «sì» nella colonna Nascosta.
 */
var COLONNE = ['Proposta', 'Di', 'Perché così', 'Cose aggiunte', 'Spesa stimata', 'Stato', 'Aggiornata il', 'Link', 'Numero', 'Codice', 'Nascosta'];
var PAGINA = 'https://ex-convento.github.io/mappa-ex-convento/arreda/#p=';
var RIGHE = 3000, NUOVE = 150, IN_PAGINA = 100, LUNGA = 40000;   // limiti: proposte, nuove all'ora, righe mandate alla pagina, lettere di una proposta

function leggi() {
  var f = SpreadsheetApp.getActive(), s = f.getSheetByName('Proposte');
  if (!s) { s = f.insertSheet('Proposte'); s.getRange(1, 1, 1, COLONNE.length).setValues([COLONNE]); s.setFrozenRows(1); }
  var n = s.getLastRow();
  return { foglio: s, righe: n < 2 ? [] : s.getRange(2, 1, n - 1, COLONNE.length).getValues() };
}
function rispondi(r) { return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON); }
function intero(v, max) { v = Math.floor(Number(v)); return v > 0 ? Math.min(v, max) : 0; }
function pulito(v, max, righe) {
  v = String(v || '').normalize('NFKC').replace(righe ? /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]+/g : /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]+/g, ' ');
  return v.trim().slice(0, max).trim();
}
/* l'apostrofo davanti fa trattare tutto come testo: un nome che comincia con «=» non diventa una formula */
function testo(v) { return v ? "'" + v : ''; }
function visibile(r) { return r[5] === 'mandata' && !/^\s*s/i.test(String(r[10])); }
function codiceDi(r) { var m = String(r[7]).match(/LAB[01]\.[\w-]+/); return m ? m[0] : ''; }
function scheda(r) { return { id: String(r[8]), nome: String(r[0]), chi: String(r[1]), nota: String(r[2]), aggiunte: intero(r[3], 999), spesa: intero(r[4], 1e6), quando: new Date(r[6]).getTime() || 0 }; }
function elenco(righe) { return righe.filter(visibile).sort(function (a, b) { return new Date(b[6]) - new Date(a[6]); }).slice(0, IN_PAGINA).map(scheda); }

function doGet(e) {
  var id = e && e.parameter && e.parameter.id, d = leggi();
  if (!id) return rispondi({ ok: true, proposte: elenco(d.righe) });
  var r = d.righe.filter(function (x) { return String(x[8]) === String(id) && visibile(x); })[0];
  return rispondi(r ? { ok: true, proposta: codiceDi(r) } : { ok: false, errore: 'nessuna' });
}

function doPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return rispondi({ ok: false, errore: 'richiesta' }); }
  if (!q || !/^[0-9a-f]{32}$/.test(String(q.codice))) return rispondi({ ok: false, errore: 'richiesta' });
  /* una alla volta: due telefoni insieme non si scrivono sopra */
  var blocco = LockService.getScriptLock();
  if (!blocco.tryLock(15000)) return rispondi({ ok: false, errore: 'occupato' });
  try {
    var r = q.azione === 'elimina' ? elimina(q) : q.azione === 'salva' ? salva(q) : { ok: false, errore: 'richiesta' };
    SpreadsheetApp.flush();
    return rispondi(r);
  } finally { blocco.releaseLock(); }
}
function posizione(d, codice) { for (var i = 0; i < d.righe.length; i++) if (d.righe[i][9] === codice) return i; return -1; }
function salva(q) {
  if (!/^LAB[01]\.[\w-]+$/.test(String(q.proposta)) || String(q.proposta).length > LUNGA) return { ok: false, errore: 'richiesta' };
  var d = leggi(), i = posizione(d, q.codice), prima = i < 0 ? null : d.righe[i], n = prima ? i + 2 : d.foglio.getLastRow() + 1;
  if (!prima) {
    var c = CacheService.getScriptCache(), ora = 'nuove' + Math.floor(Date.now() / 36e5), k = Number(c.get(ora)) || 0;
    if (d.righe.length >= RIGHE || k >= NUOVE) return { ok: false, errore: 'pieno' };
    c.put(ora, String(k + 1), 3600);
  }
  var id = prima ? String(prima[8]) : 'p' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  d.foglio.getRange(n, 1, 1, COLONNE.length).setValues([[testo(pulito(q.nome, 50) || 'Senza nome'), testo(pulito(q.chi, 50)), testo(pulito(q.nota, 500, true)), intero(q.aggiunte, 999), intero(q.spesa, 1e6),
    q.mandata === true ? 'mandata' : 'bozza', new Date(), PAGINA + q.proposta, id, q.codice, prima ? prima[10] : '']]);
  return { ok: true, id: id };
}
function elimina(q) {
  var d = leggi(), i = posizione(d, q.codice);
  if (i >= 0) d.foglio.getRange(i + 2, 6).setValue('eliminata');
  return { ok: true };
}
