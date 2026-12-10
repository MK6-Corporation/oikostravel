/**
 * Oikos Travel — Lista de espera 2027 → Google Sheets
 * 1. Crie uma planilha no Google Sheets.
 * 2. Extensões > Apps Script. Apague o conteúdo e cole este arquivo. Salve.
 * 3. Implantar > Nova implantação > tipo "App da Web".
 *    Executar como: Eu | Quem pode acessar: Qualquer pessoa. Implantar e autorizar.
 * 4. Copie a URL que termina em /exec e cole em assets/js/config.js (APPS_SCRIPT_URL).
 */
var ABA = 'Lista 2027';
var CAMPOS = ['nome','whatsapp','email','cidade','experiencias','pessoas','companhia','passaporte','visto_eua',
  'investimento','pagamento','prazo','cliente_oikos','origem','perfil_lead',
  'utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','pagina'];

function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
    if (sh.getLastRow() === 0) { sh.appendRow(['data_hora'].concat(CAMPOS)); sh.setFrozenRows(1); }
    var p = e.parameters || {};
    if (p.website && p.website[0]) return out({ ok: false });           // anti-spam
    var linha = [new Date()].concat(CAMPOS.map(function (c) { return p[c] ? p[c].join(', ') : ''; }));
    sh.appendRow(linha);
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
