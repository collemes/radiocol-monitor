/* Gera docs/dial.json: lista compacta das radios para o Dial (1 requisicao em vez de ~21).
   Linha: [nome, tipo, freq, cidade, UF, genero, caminho, id, pais, publicado]  */
const fs = require('fs'), path = require('path');
const { parsePost } = require('./dial_parse.js');
const root = path.join(__dirname, '..');
const posts = JSON.parse(fs.readFileSync(path.join(root, 'data', 'state.json'), 'utf8')).posts;
const rows = [], seen = {};
Object.values(posts).forEach(p => {
  if (!p.title || !p.path) return;
  const r = parsePost(p.title, p.labels || [], p.path, p.id);
  if (!r || seen[p.path]) return;
  if (!/^\/\d{4}\/\d{2}\/[\w.-]+\.html$/.test(p.path) || !/^\d{6,25}$/.test(String(p.id))) return;
  seen[p.path] = 1;
  const m = /^\/(\d{4})\/(\d{2})\//.exec(p.path);
  r[8] = r[8] || '';
  r[9] = m ? m[1] + '-' + m[2] + '-01' : '';
  rows.push(r);
});
const out = path.join(root, 'docs', 'r', 'dial.json');
fs.writeFileSync(out, JSON.stringify({ v: 1, n: rows.length, d: rows }));
console.log('dial.json:', rows.length, 'radios,', fs.statSync(out).size, 'bytes');
