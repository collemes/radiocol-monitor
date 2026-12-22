/**
 * RADIOCOL — fila de aprovação das solicitações das emissoras
 * ------------------------------------------------------------
 * 1. O formulário do site envia para este script (Web App).
 * 2. Cada solicitação vira uma linha na planilha (privada, só você vê),
 *    já com o post encontrado e o stream que está hoje no site, para comparar.
 * 3. Você escolhe "Aprovar" ou "Recusar" na coluna Decisão.
 *    - Aprovar (atualização/remoção): envia para o GitHub, que grava no radios.json
 *      e o site passa a usar os dados novos em poucos minutos.
 *    - Aprovar (novo cadastro): marca para você criar o post no Blogger.
 *    - Recusar: avisa o solicitante com o motivo (opcional).
 * Dados pessoais do solicitante (nome, e-mail, telefone) NUNCA vão para o GitHub.
 *
 * Instalação: veja README (seção "Atualização pelas próprias emissoras").
 */

var CONFIG = {
  GITHUB_REPO: 'collemes/radiocol-monitor',
  PAGES_BASE: 'https://collemes.github.io/radiocol-monitor/',
  ADMIN_EMAIL: 'redecolbrazil@gmail.com',
  SITE: 'https://www.radiocol.com.br',
  SHARDS: 32,
  EMAIL_SOLICITANTE: true,          // avisar quem pediu quando aprovar/recusar
  SHEET_NAME: 'Solicitações',
  MAX_POR_HORA_POR_EMAIL: 5,
  MAX_POR_HORA_TOTAL: 40,           // todos os envios somados (segura robô de spam que troca de e-mail)
  MAX_CAMPO: 2000,                  // tamanho máximo de cada campo
  MAX_CAMPOS: 40
};

// Colunas da planilha (a ordem define a posição)
var COLS = [
  ['recebido', 'Recebido em'], ['protocolo', 'Protocolo'], ['tipo', 'Tipo'], ['radio', 'Rádio'],
  ['pagina', 'Página atual da rádio'], ['post_id', 'Post ID'],
  ['stream', 'Stream solicitado (editável)'], ['stream_atual', 'Stream atual no site'],
  ['situacao_atual', 'Situação do stream atual'],
  ['whatsapp', 'WhatsApp (editável)'], ['telefone', 'Telefone (editável)'], ['outros', 'Outros dados'],
  ['nome', 'Solicitante'], ['relacao', 'Relação com a rádio'], ['email', 'E-mail'],
  ['tel_solicitante', 'Tel./WhatsApp do solicitante'], ['obs', 'Observações'],
  ['decisao', 'Decisão'], ['motivo', 'Motivo (se recusar)'], ['situacao', 'Situação'], ['bruto', 'Dados brutos']
];
var C = {};
COLS.forEach(function (c, i) { C[c[0]] = i + 1; });

// Campos do formulário do Radiocol (name="...") -> coluna da planilha
var CAMPOS = {
  tipo: 'tipo', pagina_atual: 'pagina', nome: 'radio', link_audio: 'stream', link_video: 'video',
  whatsapp: 'whatsapp', telefone: 'telefone', responsavel: 'nome', vinculo: 'relacao', email: 'email',
  telefone_solicitante: 'tel_solicitante', observacoes: 'obs', site_url_extra: 'honeypot'
};
// Rótulos dos demais campos (vão para "Outros dados")
var ROTULOS = {
  emissora: 'Tipo de emissora', frequencia: 'Frequência', genero: 'Gênero', cidade: 'Cidade', uf: 'UF',
  link_logo: 'Logotipo', descricao: 'Sobre a rádio', site: 'Site', redes_sociais: 'Redes sociais',
  comercial: 'Comercial', endereco: 'Endereço', origem: 'Enviado de',
  cnpj_outorga: 'CNPJ / outorga (contestação Anatel)', anatel: 'Verificação Anatel', alerta_webradio: 'ALERTA webradio'
};

// Para campos com outros nomes: reconhece pelo nome (name="...") — sem acento, minúsculo.
// A primeira regra que casar vence. Ajuste se algum campo não for reconhecido.
var REGRAS = [
  ['honeypot', /(nao_preencha|honeypot|^hp$|_hp$|website2)/],
  ['tipo', /(tipo_de_solicitacao|solicitacao|^acao$|^tipo_pedido|^pedido)/],
  ['pagina', /(pagina|url_post|link_post|post_url|link_atual)/],
  ['stream', /(stream|audio|transmissao_em_audio|link_transmissao)/],
  ['video', /(video|m3u8_video)/],
  ['tel_solicitante', /(seu_telefone|telefone_solicitante|seu_whats|contato_solicitante)/],
  ['whatsapp', /whats|zap/],
  ['telefone', /(telefone|fone|celular)/],
  ['nome', /(seu_nome|nome_solicitante|solicitante)/],
  ['relacao', /relacao/],
  ['email', /e?_?mail/],
  ['radio', /(nome_da_radio|nome_radio|^radio$|nome_da_emissora|^nome$)/],
  ['obs', /(observa|mensagem|comentario)/],
  ['termo', /(termo|aceite|consent|concordo)/]
];

function norm_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function mapear_(params) {
  var out = { outros: {} };
  Object.keys(params).slice(0, CONFIG.MAX_CAMPOS).forEach(function (k) {
    k = String(k).slice(0, 80);
    var v = String(params[k] || '').trim().slice(0, CONFIG.MAX_CAMPO);
    if (!v) return;
    var n = norm_(k), campo = CAMPOS[k] || null;
    if (!campo && !ROTULOS[k]) {
      for (var i = 0; i < REGRAS.length; i++) if (REGRAS[i][1].test(n)) { campo = REGRAS[i][0]; break; }
    }
    if (campo && !out[campo]) out[campo] = v;
    else out.outros[ROTULOS[k] || k] = v;
  });
  return out;
}

// ---------------------------------------------------------------- Plano Básico (Anatel)
// Base: PAGES_BASE + 'r/anatel.json'  ->  {"v":"AAAA-MM-DD","d":{"SP":{"campinas":[[FM em décimos de MHz],[AM em kHz]]}}}
function anatelBase_() {
  try {
    var resp = UrlFetchApp.fetch(CONFIG.PAGES_BASE + 'r/anatel.json', { muteHttpExceptions: true });
    if (resp.getResponseCode() === 200) return JSON.parse(resp.getContentText());
  } catch (e) {}
  return null;
}
function anatelNrm_(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function anatel_(emis, uf, cidade, freq) {
  var db = anatelBase_();
  if (!db || !db.d) return 'sem_base';
  var n = parseFloat(String(freq || '').replace(',', '.').match(/\d+(\.\d+)?/) || 0);
  var v = emis === 'FM' ? (n >= 760 ? Math.round(n) : Math.round(n * 10)) : (n <= 2 ? Math.round(n * 1000) : Math.round(n));
  var u = db.d[String(uf || '')], e = u && (u[anatelNrm_(cidade)] || (uf === 'DF' ? u['brasilia'] : null));
  if (!e || !v) return 'nao_encontrada';
  var lst = emis === 'FM' ? e[0] : e[1];
  return lst && lst.indexOf(v) >= 0 ? 'ok' : 'nao_encontrada';
}

function tipoNormal_(t) {
  var n = norm_(t);
  if (/cadastr|nova/.test(n)) return 'Cadastrar nova rádio';
  if (/remo[vc]|exclu|corre/.test(n)) return 'Remover / corrigir';
  return 'Atualizar dados';
}

// ---------------------------------------------------------------- recebimento
function doPost(e) {
  if (e && e.parameter && e.parameter.rc === 'tocou') return tocou_(e.parameter);   // aviso do player (visitante)
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var params = (e && e.parameter) || {};
    if (e && e.postData && e.postData.length > 60000) return json_({ ok: false, erro: 'Envio muito grande.' });
    if (e && e.postData && /^\s*\{/.test(e.postData.contents || '')) {
      try { params = JSON.parse(e.postData.contents) || {}; } catch (x) {}
    }
    var d = mapear_(params);
    if (d.honeypot) return json_({ ok: true });                       // robô de spam: ignora em silêncio
    if (!d.radio && !d.pagina) return json_({ ok: false, erro: 'Informe a rádio.' });
    if (!limiteTotal_() || (d.email && !limite_(d.email))) return json_({ ok: false, erro: 'Muitas solicitações. Tente mais tarde.' });

    d.tipo = tipoNormal_(d.tipo || (d.pagina ? 'atualizar' : 'cadastrar'));

    // Plano Básico da Anatel: novo cadastro FM/AM precisa constar na base (ou ser contestado com CNPJ/outorga)
    if (d.tipo === 'Cadastrar nova rádio') {
      var emis = String(params.emissora || '');
      if (emis === 'FM' || emis === 'AM') {
        var st = anatel_(emis, params.uf, params.cidade, params.frequencia);
        var contestou = String(params.cnpj_outorga || '').replace(/\W/g, '').length >= 5;
        if (st === 'nao_encontrada' && !contestou)
          return json_({ ok: false, erro: 'A frequência informada não foi encontrada no Plano Básico de Radiodifusão da Anatel para esta localidade.' });
        if (st === 'nao_encontrada') d.outros['ALERTA Anatel'] = 'Frequência NÃO consta no Plano Básico; solicitante contesta (rádio nova?). Conferir no Spectrum: https://sistemas.anatel.gov.br/se/public/view/b/srd.php';
        else if (st === 'sem_base') d.outros['Anatel'] = 'Base do Plano Básico indisponível: conferir no Spectrum.';
        else d.outros['Anatel'] = 'Frequência confirmada no Plano Básico.';
      }
    }
    d.protocolo = 'R-' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd') + '-' +
                  Math.floor(1000 + Math.random() * 9000);
    d.recebido = new Date();
    if (d.video) d.outros['Vídeo'] = d.video;

    // Localiza o post e o que está hoje no site
    if (d.pagina) {
      var info = situacaoAtual_(d.pagina);
      d.post_id = info.id || 'não encontrado';
      d.stream_atual = info.u || '';
      d.situacao_atual = info.situacao || '';
    }

    var sh = planilha_();
    var linha = COLS.map(function (c) {
      var k = c[0];
      if (k === 'outros') return Object.keys(d.outros).map(function (x) { return x + ': ' + d.outros[x]; }).join('\n');
      if (k === 'decisao') return 'Pendente';
      if (k === 'bruto') return JSON.stringify(params).slice(0, 45000);
      return d[k] || '';
    }).map(celula_);
    sh.appendRow(linha);

    MailApp.sendEmail({
      to: CONFIG.ADMIN_EMAIL,
      subject: linha_('Radiocol: ' + d.tipo + ' — ' + (d.radio || d.pagina) + ' (' + d.protocolo + ')'),
      htmlBody: '<p><b>' + esc_(d.tipo) + '</b> — ' + esc_(d.radio || '') + '</p>' +
        '<p>Página: ' + esc_(d.pagina || '—') + '<br>Stream pedido: ' + esc_(d.stream || '—') +
        '<br>Stream atual: ' + esc_(d.stream_atual || '—') + ' (' + esc_(d.situacao_atual || '') + ')' +
        '</p>' +
        '<p>Solicitante: ' + esc_(d.nome || '') + ' (' + esc_(d.relacao || '') + ') — ' + esc_(d.email || '') + '</p>' +
        '<p><a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Abrir a planilha para aprovar</a></p>'
    });
    return json_({ ok: true, protocolo: d.protocolo });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.acao === 'tocou') return json_(relatorioTocou_());   // lido pelo robô
  return json_({ ok: true, servico: 'radiocol-solicitacoes' });
}

// ---------------------------------------------------------------------------
// "Tocou no Brasil": o script do tema avisa quando o áudio de um post realmente toca
// (ou falha) para um visitante. O robô roda nos EUA e alguns servidores brasileiros
// não respondem a ele; esses avisos são a confirmação feita de dentro do Brasil.
// Guarda um resumo pequeno por post nas Propriedades do script (últimos 10 dias).
// ---------------------------------------------------------------------------
function tocou_(p) {
  var pid = String(p.p || '').replace(/\D/g, '').slice(0, 25);
  var u = String(p.u || '').slice(0, 400);
  if (!pid || !/^https?:\/\//i.test(u)) return json_({ ok: false });
  // só aceita aviso de post que existe e do endereço que está publicado agora (impede aviso falso e lotar as Propriedades)
  if (!avisoValido_(pid, u)) return json_({ ok: false });
  var cache = CacheService.getScriptCache();
  if (String(p.ok) !== '1') {                                    // falhas: no máximo 1 por post a cada 30 min
    if (cache.get('er_' + pid)) return json_({ ok: true });
    cache.put('er_' + pid, '1', 1800);
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json_({ ok: false, ocupado: true });
  try {
    var props = PropertiesService.getScriptProperties();
    var chave = 't_' + pid, dia = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
    var r = {};
    try { r = JSON.parse(props.getProperty(chave) || '{}'); } catch (x) { r = {}; }
    if (r.u !== u) r = { u: u, ok: {}, er: {} };                 // endereço mudou: começa de novo
    var tipo = String(p.ok) === '1' ? 'ok' : 'er';
    r[tipo][dia] = Math.min((r[tipo][dia] || 0) + 1, 999);
    var limite = Utilities.formatDate(new Date(Date.now() - 10 * 864e5), 'America/Sao_Paulo', 'yyyy-MM-dd');
    ['ok', 'er'].forEach(function (k) { Object.keys(r[k]).forEach(function (d) { if (d < limite) delete r[k][d]; }); });
    props.setProperty(chave, JSON.stringify(r));
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function avisoValido_(pid, u) {
  var n = shard_(pid), cache = CacheService.getScriptCache(), txt = cache.get('shard_' + n);
  try {
    if (!txt) {
      var r = UrlFetchApp.fetch(CONFIG.PAGES_BASE + 'r/' + n + '.json', { muteHttpExceptions: true });
      if (r.getResponseCode() !== 200) return false;
      txt = r.getContentText();
      try { cache.put('shard_' + n, txt, 600); } catch (x) {}     // grande demais para o cache: segue sem ele
    }
    var e = JSON.parse(txt)[pid];
    return !!e && (e.u === u || e.o === u);
  } catch (err) { return false; }
}

function relatorioTocou_() {
  var todas = PropertiesService.getScriptProperties().getProperties(), out = {};
  Object.keys(todas).forEach(function (k) {
    if (k.indexOf('t_') !== 0) return;                         // nunca devolve outras propriedades (ex.: GITHUB_TOKEN)
    try { out[k.slice(2)] = JSON.parse(todas[k]); } catch (x) {}
  });
  return { ok: true, posts: out };
}

function situacaoAtual_(pagina) {
  var path = String(pagina).replace(/^https?:\/\/[^\/]+/i, '').split('?')[0].split('#')[0];
  try {
    var paths = JSON.parse(UrlFetchApp.fetch(CONFIG.PAGES_BASE + 'paths.json', { muteHttpExceptions: true }).getContentText());
    var id = paths[path];
    if (!id) return {};
    var mapa = JSON.parse(UrlFetchApp.fetch(CONFIG.PAGES_BASE + 'r/' + shard_(id) + '.json',
                                            { muteHttpExceptions: true }).getContentText());
    var e = mapa[id] || {};
    var sit = !e.u ? 'sem stream' : e.s === 0 ? 'FORA DO AR' : e.h ? 'ok (só http)' : 'ok';
    return { id: id, u: e.u, situacao: sit };
  } catch (err) {
    return {};
  }
}

function shard_(p) {               // igual ao robô e ao script do tema
  var h = 0;
  for (var i = 0; i < p.length; i++) h = (Math.imul(h, 31) + p.charCodeAt(i)) >>> 0;
  return ('0' + (h % CONFIG.SHARDS)).slice(-2);
}

function limite_(email) {
  var cache = CacheService.getScriptCache(), k = 'lim_' + norm_(email);
  var n = Number(cache.get(k) || 0);
  if (n >= CONFIG.MAX_POR_HORA_POR_EMAIL) return false;
  cache.put(k, String(n + 1), 3600);
  return true;
}

function limiteTotal_() {
  var cache = CacheService.getScriptCache(), k = 'lim_total_' + Math.floor(Date.now() / 36e5);   // conta por hora cheia
  var n = Number(cache.get(k) || 0);
  if (n >= CONFIG.MAX_POR_HORA_TOTAL) return false;
  cache.put(k, String(n + 1), 3700);
  return true;
}

// Texto do formulário que começa com = + - @ viraria FÓRMULA na planilha (ex.: =IMPORTXML(...) enviando os
// dados dos outros solicitantes para fora). O apóstrofo faz a planilha tratar como texto comum.
function celula_(v) {
  return typeof v === 'string' && /^[\s\u0000-\u001f]*[=+\-@]/.test(v) ? "'" + v : v;
}
function linha_(s) { return String(s).replace(/[\r\n]+/g, ' ').slice(0, 200); }

// ---------------------------------------------------------------- decisão
function aoEditar(e) {
  var sh = e.range.getSheet();
  if (sh.getName() !== CONFIG.SHEET_NAME || e.range.getColumn() !== C.decisao || e.range.getRow() < 2) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    processarLinha_(sh, e.range.getRow());
  } finally {
    lock.releaseLock();
  }
}

function processarLinha_(sh, row) {
  var v = sh.getRange(row, 1, 1, COLS.length).getValues()[0];
  var get = function (k) { return String(v[C[k] - 1] || '').trim(); };
  var decisao = get('decisao'), situacao = get('situacao'), quando = agora_();
  if (/^(Enviado|Recusado|Aprovado)/.test(situacao)) return;  // já processada (apague a Situação para reenviar)

  if (decisao === 'Recusar') {
    setSit_(sh, row, 'Recusado em ' + quando);
    avisar_(get('email'), 'Sua solicitação ' + get('protocolo') + ' não foi aprovada',
      'Olá ' + get('nome') + ',\n\nAnalisamos sua solicitação para "' + get('radio') + '" e ela não foi aprovada.' +
      (get('motivo') ? '\nMotivo: ' + get('motivo') : '') + '\n\nEquipe Radiocol');
    return;
  }
  if (decisao !== 'Aprovar' && decisao !== 'Aprovar remoção') return;
  var remover = decisao === 'Aprovar remoção';

  var tipo = get('tipo');
  if (/Cadastrar/.test(tipo) && !remover) {
    setSit_(sh, row, 'Aprovado em ' + quando + ' — criar o post no Blogger');
    avisar_(get('email'), 'Sua rádio foi aprovada no Radiocol (' + get('protocolo') + ')',
      'Olá ' + get('nome') + ',\n\nO cadastro de "' + get('radio') + '" foi aprovado e será publicado em breve.\n\nEquipe Radiocol');
    return;
  }
  if (!get('post_id') || get('post_id') === 'não encontrado') {
    setSit_(sh, row, 'ERRO: post não encontrado — corrija a coluna "Página atual da rádio" e aprove de novo');
    sh.getRange(row, C.decisao).setValue('Pendente');
    return;
  }
  // "Aprovar" = atualizar/corrigir dados ; "Aprovar remoção" = parar de monitorar a rádio
  var payload = { id: get('protocolo'), tipo: remover ? 'remover' : 'atualizar', post: get('pagina'), post_id: get('post_id') };
  if (!remover) {
    if (get('stream') && get('stream') !== get('stream_atual')) payload.stream = get('stream');
    // LGPD: telefone/WhatsApp das emissoras não são mais enviados ao site nem ao GitHub
    if (!payload.stream) {
      setSit_(sh, row, 'Nada para enviar ao site (stream igual ao atual) — outros dados: atualizar no post');
      return;
    }
  }
  var token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) { setSit_(sh, row, 'ERRO: falta GITHUB_TOKEN nas propriedades do script'); return; }
  var resp = UrlFetchApp.fetch('https://api.github.com/repos/' + CONFIG.GITHUB_REPO + '/dispatches', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
               'X-GitHub-Api-Version': '2022-11-28' },
    payload: JSON.stringify({ event_type: 'aplicar-solicitacao', client_payload: payload })
  });
  if (resp.getResponseCode() !== 204) {
    setSit_(sh, row, 'ERRO GitHub ' + resp.getResponseCode() + ': ' + resp.getContentText().slice(0, 200));
    sh.getRange(row, C.decisao).setValue('Pendente');
    return;
  }
  setSit_(sh, row, 'Enviado ao site em ' + quando + ' (confira em GitHub → Actions)');
  avisar_(get('email'), 'Atualização aprovada: ' + get('radio') + ' (' + get('protocolo') + ')',
    'Olá ' + get('nome') + ',\n\nSua solicitação foi aprovada. Em até 15 minutos as informações novas aparecem em:\n' +
    get('pagina') + '\n\nObrigado por manter sua emissora atualizada!\nEquipe Radiocol');
}

// ---------------------------------------------------------------- utilitários
function setSit_(sh, row, txt) { sh.getRange(row, C.situacao).setValue(txt); }
function agora_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm'); }
function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function avisar_(email, assunto, texto) {
  if (!CONFIG.EMAIL_SOLICITANTE || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '')) return;
  MailApp.sendEmail({ to: email, subject: linha_(assunto), body: texto, replyTo: CONFIG.ADMIN_EMAIL, name: 'Radiocol' });
}

function planilha_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(CONFIG.SHEET_NAME) || configurar();
}

/** Rode UMA vez (menu Executar > configurar): cria a aba, o menu de decisão e o gatilho. */
function configurar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME);
  sh.getRange(1, 1, 1, COLS.length).setValues([COLS.map(function (c) { return c[1]; })])
    .setFontWeight('bold').setBackground('#f3f3f3');
  sh.setFrozenRows(1);
  // garante linhas e colunas suficientes (uma aba nova vem com 1000 linhas e 26 colunas)
  var LINHAS = 5000;
  if (sh.getMaxRows() < LINHAS) sh.insertRowsAfter(sh.getMaxRows(), LINHAS - sh.getMaxRows());
  if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());
  var regra = SpreadsheetApp.newDataValidation().requireValueInList(['Pendente', 'Aprovar', 'Aprovar remoção', 'Recusar'], true).build();
  sh.getRange(2, C.decisao, LINHAS - 1, 1).setDataValidation(regra).setBackground('#fff8e1');
  sh.setColumnWidth(C.stream, 280); sh.setColumnWidth(C.stream_atual, 280); sh.setColumnWidth(C.situacao, 300);
  sh.hideColumns(C.bruto);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'aoEditar') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('aoEditar').forSpreadsheet(ss).onEdit().create();
  return sh;
}
