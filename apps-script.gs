/**
 * Oikos Travel — Lista de espera 2027 → Google Sheets
 *
 * COMO PUBLICAR (uma vez só):
 * 1. Abra a planilha de destino:
 *    https://docs.google.com/spreadsheets/d/1vpl-wV1eu25khyp3gFkxXKpjv4vof9jsMbmnKOBZ6QM/edit
 * 2. Menu Extensões > Apps Script. Apague o que estiver lá e cole este arquivo. Salve (disquete).
 * 3. Implantar > Nova implantação > engrenagem > "App da Web".
 *    - Executar como: Eu (seu e-mail)
 *    - Quem pode acessar: Qualquer pessoa
 *    Clique em Implantar e autorize o acesso (tela do Google — pode aparecer
 *    "app não verificado": Avançado > Acessar o projeto).
 * 4. Copie a URL que termina em /exec e cole em assets/js/config.js, no campo
 *    APPS_SCRIPT_URL. Pronto: cada envio do formulário vira uma linha na planilha.
 *
 * Obs.: o ID da planilha já está fixo abaixo (SHEET_ID), então o script grava
 * sempre nessa planilha, mesmo que seja criado como projeto avulso.
 */
var SHEET_ID = '1vpl-wV1eu25khyp3gFkxXKpjv4vof9jsMbmnKOBZ6QM';
var ABA = 'Lista 2027';
var CAMPOS = ['nome', 'whatsapp', 'email', 'cidade', 'experiencias', 'pessoas', 'companhia',
  'visto_eua', 'investimento', 'pagamento', 'prazo', 'perfil_lead', 'lgpd',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'pagina'];

function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sh = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
    if (sh.getLastRow() === 0) { sh.appendRow(['data_hora'].concat(CAMPOS)); sh.setFrozenRows(1); }
    var p = (e && e.parameters) || {};
    if (p.website && p.website[0]) return out({ ok: false });            // anti-spam (honeypot)
    var linha = [new Date()].concat(CAMPOS.map(function (c) { return p[c] ? p[c].join(', ') : ''; }));
    sh.appendRow(linha);
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}

/* Permite testar a implantação abrindo a URL /exec no navegador */
function doGet() { return out({ ok: true, msg: 'Oikos Lista 2027 — endpoint ativo' }); }

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
