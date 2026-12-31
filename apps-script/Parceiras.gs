/**
 * RADIOCOL — webradios parceiras (arquivo SEPARADO do Code.gs; não altera nada dele)
 * ------------------------------------------------------------------------------
 * Instalação (uma vez): no Apps Script da planilha "Radiocol — Solicitações", clique em
 *   + (Adicionar arquivo) > Script, dê o nome "Parceiras", cole este arquivo e salve.
 *   Depois escolha a função "parceirasConfigurar" e clique em Executar.
 *   Não precisa reimplantar o Web App.
 *
 * O que faz (a cada 10 minutos):
 * 1. Linha que veio do cadastro de webradio parceira (página /p/cadastrar-radio.html, seção Parceria)
 *    ganha a marcação "webradio-parceira" e o endereço do site com o banner, nas colunas novas.
 * 2. Quando a linha está aprovada (Decisão = Aprovar) e a coluna "Página atual da rádio" tem o endereço
 *    do post no Radiocol, envia ao GitHub. O robô passa a conferir o banner 1 vez por semana.
 *    Para marcar uma rádio que já está no site: crie uma linha com "Página atual da rádio",
 *    "webradio-parceira" e "Site com o banner" (Decisão pode ficar vazia).
 * 3. Para tirar uma parceira da conferência: escreva "remover" na coluna "Webradio parceira".
 * Para reenviar uma linha: apague a célula "Parceria no GitHub".
 *
 * Segurança: o token do GitHub fica só nas Propriedades do script (GITHUB_TOKEN, o mesmo do Code.gs),
 * nunca neste código. Ao GitHub (repositório público) vão só o endereço do post, o site com o banner e o
 * protocolo: nome, e-mail e telefone de quem cadastrou nunca saem da planilha.
 */
var PARC = {
  REPO: 'collemes/radiocol-monitor',
  ABA: 'Solicitações',
  MARCA: 'webradio-parceira',
  COL_MARCA: 'Webradio parceira',
  COL_BANNER: 'Site com o banner',
  COL_ENVIO: 'Parceria no GitHub',
  // campos que o formulário de parceria envia (ficam em "Dados brutos")
  CAMPO_MARCA: 'Webradio parceira',
  CAMPO_BANNER: 'Site com o banner'
};

/** Rode UMA vez: cria as 3 colunas novas no fim do cabeçalho e o gatilho de 10 em 10 minutos. */
function parceirasConfigurar() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PARC.ABA);
  if (!sh) throw new Error('Aba "' + PARC.ABA + '" não encontrada');
  var cols = parcColunas_(sh);
  [PARC.COL_MARCA, PARC.COL_BANNER, PARC.COL_ENVIO].forEach(function (nome) {
    if (cols[nome]) return;
    var ult = sh.getLastColumn();
    if (sh.getMaxColumns() <= ult) sh.insertColumnsAfter(sh.getMaxColumns(), 1);
    sh.getRange(1, ult + 1).setValue(nome).setFontWeight('bold').setBackground('#e8f5e9');
    cols = parcColunas_(sh);
  });
  sh.setColumnWidth(cols[PARC.COL_BANNER], 260);
  sh.setColumnWidth(cols[PARC.COL_ENVIO], 260);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'parceirasSincronizar') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('parceirasSincronizar').timeBased().everyMinutes(10).create();
  parceirasSincronizar();
}

function parceirasSincronizar() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PARC.ABA);
    if (!sh || sh.getLastRow() < 2) return;
    var c = parcColunas_(sh);
    if (!c[PARC.COL_MARCA] || !c[PARC.COL_BANNER] || !c[PARC.COL_ENVIO]) return;   // rode parceirasConfigurar
    var n = sh.getLastRow() - 1, larg = sh.getLastColumn();
    var dados = sh.getRange(2, 1, n, larg).getValues();
    for (var i = 0; i < n; i++) {
      var v = dados[i], row = i + 2;
      var get = function (nome) { return c[nome] ? String(v[c[nome] - 1] || '').trim() : ''; };
      var marca = get(PARC.COL_MARCA), banner = get(PARC.COL_BANNER), envio = get(PARC.COL_ENVIO);

      // 1) cadastro vindo do formulário de parceria: preenche a marcação e o site com o banner
      if (!marca) {
        var bruto = {};
        try { bruto = JSON.parse(get('Dados brutos') || '{}') || {}; } catch (x) { bruto = {}; }
        if (String(bruto[PARC.CAMPO_MARCA] || '').trim() !== PARC.MARCA) continue;
        marca = PARC.MARCA;
        banner = banner || String(bruto[PARC.CAMPO_BANNER] || '').trim();
        sh.getRange(row, c[PARC.COL_MARCA]).setValue(marca);
        if (banner) sh.getRange(row, c[PARC.COL_BANNER]).setValue(parcCelula_(banner));
      }

      var m = marca.toLowerCase(), decisao = get('Decisão'), pagina = get('Página atual da rádio');
      if (m === 'remover') {
        if (/^Enviad/.test(envio)) parcEnviar_(sh, row, c, { tipo: 'parceira-remover', post: pagina, id: (get('Protocolo') || 'linha-' + row).slice(0, 40) }, 'Retirada no GitHub em');
        continue;
      }
      if (m !== PARC.MARCA || /^(Enviad|Retirad)/.test(envio)) continue;
      if (decisao && decisao !== 'Aprovar') continue;              // Pendente, Recusar, Aprovar remoção: não envia
      pagina = pagina.split('#')[0].split('?')[0];
      if (pagina.length > 300 || !/^https?:\/\/(www\.)?radiocol\.com\.br\/[^\s"'<>]+\.html$/i.test(pagina)) {
        if (decisao === 'Aprovar') parcSit_(sh, row, c, 'Aguardando: cole o endereço do post em "Página atual da rádio"');
        continue;
      }
      if (banner.length > 400 || !/^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(banner)) {
        parcSit_(sh, row, c, 'Falta o endereço do site com o banner');
        continue;
      }
      parcEnviar_(sh, row, c, { tipo: 'parceira', post: pagina, banner: banner, id: (get('Protocolo') || 'linha-' + row).slice(0, 40) }, 'Enviada ao GitHub em');
    }
  } finally {
    lock.releaseLock();
  }
}

function parcEnviar_(sh, row, c, payload, verbo) {
  var token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) { parcSit_(sh, row, c, 'ERRO: falta GITHUB_TOKEN nas propriedades do script'); return; }
  var resp = UrlFetchApp.fetch('https://api.github.com/repos/' + PARC.REPO + '/dispatches', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    payload: JSON.stringify({ event_type: 'aplicar-solicitacao', client_payload: payload })
  });
  if (resp.getResponseCode() !== 204) {
    parcSit_(sh, row, c, 'ERRO GitHub ' + resp.getResponseCode() + ' (apague esta célula para tentar de novo)');
    return;
  }
  parcSit_(sh, row, c, verbo + ' ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm'));
}

function parcSit_(sh, row, c, txt) {
  var cel = sh.getRange(row, c[PARC.COL_ENVIO]);
  if (String(cel.getValue()) !== txt && !/^ERRO/.test(String(cel.getValue()))) cel.setValue(txt);
}

function parcColunas_(sh) {
  var cab = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0], out = {};
  cab.forEach(function (t, i) { t = String(t || '').trim(); if (t && !out[t]) out[t] = i + 1; });
  return out;
}

// texto começando com = + - @ viraria fórmula na planilha
function parcCelula_(v) { return /^[\s\u0000-\u001f]*[=+\-@]/.test(v) ? "'" + v : v; }
