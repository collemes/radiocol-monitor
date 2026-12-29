
(function(){
  /* ---------- modo player para incorporar (?embed=1) ---------- */
  if(/[?&]embed=1(&|$)/.test(location.search)){
    document.documentElement.classList.add('rcemb');
    var EMS=document.createElement('style');EMS.textContent="#rcEmbed{--bg1:#14244a;--bg2:#070f24;--tx:#e8f1ff;--mu:#8fa6cf;--ac:#38bdf8;--ac2:#2563eb;--fr:#9be7ff;--bd:rgba(125,211,252,.22);--ch:rgba(255,255,255,.06)}#rcEmbed.claro{--bg1:#ffffff;--bg2:#eaf1fb;--tx:#0b1630;--mu:#4b5d7d;--ac:#2563eb;--ac2:#1d4ed8;--fr:#1d4ed8;--bd:rgba(37,99,235,.22);--ch:rgba(15,23,42,.05)}#rcEmbed,#rcEmbed *{box-sizing:border-box}html.rcemb,html.rcemb body{height:100%;margin:0!important;padding:0!important;background:transparent!important;overflow:hidden!important;min-width:0!important}html.rcemb body>*:not(#rcEmbed){display:none!important}#rcEmbed{position:fixed;inset:0;z-index:2147483000;font-family:Inter,system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;color:var(--tx);overflow:hidden}#rcEmbed .p{position:relative;height:100%;display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:16px;background:linear-gradient(160deg,var(--bg1),var(--bg2));border:1px solid var(--bd);overflow:hidden}#rcEmbed .top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}#rcEmbed .logo{display:block;height:30px;aspect-ratio:379/110;background:var(--lg) left center/contain no-repeat;flex:none;filter:drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff)}#rcEmbed.claro .logo{filter:none}#rcEmbed .live{display:inline-flex;align-items:center;gap:6px;font:800 10.5px/1 Inter,sans-serif;letter-spacing:.14em;color:var(--mu);padding:5px 9px;border-radius:99px;background:var(--ch);white-space:nowrap}#rcEmbed .live i{width:7px;height:7px;border-radius:50%;background:#64748b}#rcEmbed .p.on .live{color:#ef4444}#rcEmbed .p.on .live i{background:#ef4444;animation:rcebl 1.4s infinite}@keyframes rcebl{50%{opacity:.25}}#rcEmbed .mid{display:flex;align-items:center;gap:14px;min-width:0;flex:1}#rcEmbed .play{flex:none;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;color:#fff;background:linear-gradient(180deg,var(--ac),var(--ac2));box-shadow:0 8px 22px -8px var(--ac)}#rcEmbed .play:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}#rcEmbed .play svg{width:24px;height:24px}#rcEmbed .play .ps{display:none}#rcEmbed .p.on .play .pl{display:none}#rcEmbed .p.on .play .ps{display:block}#rcEmbed .info{min-width:0;flex:1}#rcEmbed .fq{font:800 26px/1 Sora,Inter,sans-serif;color:var(--fr);letter-spacing:-.02em;white-space:nowrap}#rcEmbed .nm{font:700 16px/1.25 Sora,Inter,sans-serif;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#rcEmbed .ct{font-size:12.5px;color:var(--mu);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#rcEmbed .st{font-size:12px;color:var(--mu);margin-top:4px;min-height:15px}#rcEmbed .eq{display:flex;gap:3px;align-items:flex-end;height:22px;flex:none}#rcEmbed .eq b{width:4px;height:25%;border-radius:2px;background:var(--ac);opacity:.5}#rcEmbed .p.on .eq b{opacity:1;animation:rceeq 1s ease-in-out infinite alternate}#rcEmbed .eq b:nth-child(2){animation-delay:-.3s}#rcEmbed .eq b:nth-child(3){animation-delay:-.6s}#rcEmbed .eq b:nth-child(4){animation-delay:-.15s}#rcEmbed .eq b:nth-child(5){animation-delay:-.75s}@keyframes rceeq{from{height:20%}to{height:100%}}#rcEmbed .bot{display:flex;align-items:center;gap:10px;justify-content:space-between;min-width:0}#rcEmbed .vol{display:flex;align-items:center;gap:6px;color:var(--mu);flex:1;max-width:180px}#rcEmbed .vol svg{width:18px;height:18px;flex:none}#rcEmbed .vol input{width:100%;accent-color:var(--ac)}#rcEmbed .go{font:700 12.5px Inter,sans-serif;color:var(--ac);text-decoration:none;white-space:nowrap}#rcEmbed .go:hover{text-decoration:underline}#rcEmbed .sk{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--bd);background:var(--ch);color:var(--tx);cursor:pointer;display:grid;place-items:center;padding:0}#rcEmbed .sk svg{width:16px;height:16px}#rcEmbed .sk:hover{border-color:var(--ac)}#rcEmbed .sk:focus-visible,#rcEmbed .ls:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}#rcEmbed .one .sk,#rcEmbed .one .ls{display:none}#rcEmbed .sw{display:flex;align-items:center;gap:8px;flex:none}#rcEmbed .ls{flex:1;min-width:0;max-width:240px;font:600 12.5px Inter,sans-serif;color:var(--tx);background:var(--ch);border:1px solid var(--bd);border-radius:10px;padding:6px 8px}#rcEmbed .ls option{color:#0b1630;background:#fff}@media (max-width:480px){#rcEmbed .vol{display:none}}@media (max-width:340px){#rcEmbed .sk{width:28px;height:28px}#rcEmbed .sw{gap:5px}}@media (max-height:150px){#rcEmbed .p{flex-direction:row;align-items:center;padding:10px 12px;gap:12px}#rcEmbed .top{order:3;flex-direction:column;align-items:flex-end;gap:6px}#rcEmbed .logo{height:24px}#rcEmbed .mid{order:1}#rcEmbed .sk{width:30px;height:30px}#rcEmbed .bot{display:none}#rcEmbed .play{width:48px;height:48px}#rcEmbed .fq{font-size:20px}#rcEmbed .nm{font-size:14px;margin-top:2px}#rcEmbed .st{display:none}#rcEmbed .top .go2{display:inline}}#rcEmbed .go2{display:none;font:700 11.5px Inter,sans-serif;color:var(--ac);text-decoration:none;white-space:nowrap}@media (max-height:150px) and (max-width:420px){#rcEmbed .top{display:none}#rcEmbed .eq{display:none}}@media (max-width:300px){#rcEmbed .vol{display:none}#rcEmbed .eq{display:none}#rcEmbed .play{width:50px;height:50px}}@media (min-height:230px) and (min-width:520px){#rcEmbed .fq{font-size:34px}#rcEmbed .nm{font-size:18px}#rcEmbed .mid{gap:16px}}#rcEmbed .info{min-width:0}#rcEmbed .go .l2{display:none}#rcEmbed .nm{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}#rcEmbed .st:empty{display:none}#rcEmbed .p.hs .ct{display:none}#rcEmbed .st{min-height:0;margin-top:2px}@media (max-width:519px){#rcEmbed .eq,#rcEmbed .vol{display:none}#rcEmbed .play{width:48px;height:48px}#rcEmbed .play svg{width:20px;height:20px}#rcEmbed .sk{width:30px;height:30px}#rcEmbed .sw{gap:6px}#rcEmbed .mid{gap:12px}#rcEmbed .fq{font-size:22px}#rcEmbed .nm{font-size:15px}#rcEmbed .ct,#rcEmbed .st{font-size:12px}#rcEmbed .go .l1{display:none}#rcEmbed .go .l2{display:inline}#rcEmbed .ls{max-width:none}#rcEmbed .bot{gap:8px}}@media (max-width:519px) and (min-height:151px) and (max-height:229px){#rcEmbed .p{gap:6px;padding:10px 12px}#rcEmbed .mid{flex-direction:column;align-items:stretch;gap:6px}#rcEmbed .info{order:-1;flex:none}#rcEmbed .sw{gap:8px}#rcEmbed .logo{height:24px}#rcEmbed .play{width:40px;height:40px}#rcEmbed .play svg{width:18px;height:18px}#rcEmbed .bot{display:none}#rcEmbed .top .live{display:none}#rcEmbed .top .go2{display:inline}}@media (min-width:520px) and (min-height:151px) and (max-height:229px){#rcEmbed .p{gap:8px;padding:12px 16px}#rcEmbed .nm{-webkit-line-clamp:1}}@media (max-width:519px) and (min-height:230px){#rcEmbed .p{gap:6px;padding:10px 14px}#rcEmbed .mid{flex-direction:column;align-items:stretch;gap:8px}#rcEmbed .info{order:-1;flex:none}#rcEmbed .sw{justify-content:center;gap:14px}#rcEmbed .fq{font-size:24px}#rcEmbed .logo{height:26px}}@media (max-height:150px){#rcEmbed .fq{font-size:20px}#rcEmbed .nm{font-size:14px;margin-top:1px}#rcEmbed .ct{font-size:11.5px}#rcEmbed .p.hs .st{display:block;font-size:11.5px}#rcEmbed .top .live{display:none}}@media (max-height:150px) and (max-width:360px){#rcEmbed .p{padding:8px 10px;gap:10px}#rcEmbed .fq{font-size:18px}#rcEmbed .nm{font-size:13px}#rcEmbed .sk{width:26px;height:26px}#rcEmbed .play{width:44px;height:44px}}@media (prefers-reduced-motion:reduce){#rcEmbed .p.on .eq b,#rcEmbed .p.on .live i{animation:none}}";document.head.appendChild(EMS);
    var EM=document.createElement('div');EM.id='rcEmbed';EM.innerHTML="<div class=\"p\" id=\"rce-p\">\n <div class=\"top\"><a class=\"logo\" id=\"rce-lg\" href=\"https://www.radiocol.com.br/\" target=\"_blank\" rel=\"noopener\" aria-label=\"Radiocol Brasil\"></a><span class=\"live\"><i></i>AO VIVO</span><a class=\"go2\" id=\"rce-go2\" href=\"https://www.radiocol.com.br/\" target=\"_blank\" rel=\"noopener\">Dial completo \u2197</a></div>\n <div class=\"mid\">\n  <div class=\"sw\"><button class=\"sk\" id=\"rce-pv\" type=\"button\" aria-label=\"R\u00e1dio anterior\" title=\"R\u00e1dio anterior\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M6 5h2v14H6zM20 5v14L9 12z\"/></svg></button><button class=\"play\" id=\"rce-pb\" type=\"button\" aria-label=\"Ouvir\"><svg class=\"pl\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M8 5v14l11-7z\"/></svg><svg class=\"ps\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M7 5h4v14H7zM13 5h4v14h-4z\"/></svg></button><button class=\"sk\" id=\"rce-nx\" type=\"button\" aria-label=\"Pr\u00f3xima r\u00e1dio\" title=\"Pr\u00f3xima r\u00e1dio\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M16 5h2v14h-2zM4 5v14l11-7z\"/></svg></button></div>\n  <div class=\"info\"><div class=\"fq\" id=\"rce-fq\"></div><div class=\"nm\" id=\"rce-nm\">Radiocol Brasil</div><div class=\"ct\" id=\"rce-ct\"></div><div class=\"st\" id=\"rce-st\" aria-live=\"polite\"></div></div>\n  <div class=\"eq\" aria-hidden=\"true\"><b></b><b></b><b></b><b></b><b></b></div>\n </div>\n <div class=\"bot\">\n  <label class=\"vol\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13\"/></svg><input id=\"rce-vl\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\" value=\"0.9\" aria-label=\"Volume\"></label>\n  <label class=\"sr\" for=\"rce-ls\" style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)\">Trocar de r\u00e1dio</label><select class=\"ls\" id=\"rce-ls\"></select>\n  <a class=\"go\" id=\"rce-go\" href=\"https://www.radiocol.com.br/\" target=\"_blank\" rel=\"noopener\"><span class=\"l1\">Abrir o dial completo \u2197</span><span class=\"l2\">Dial completo \u2197</span></a>\n </div>\n</div>\n";
    try{var lgv=getComputedStyle(document.querySelector('.rd-root')).getPropertyValue('--lg');if(lgv)EM.style.setProperty('--lg',lgv);}catch(e){}
    document.body.appendChild(EM);
    (function(){
  var SHARD_BASE='https://cdn.jsdelivr.net/gh/collemes/radiocol-monitor@main/docs/r/',SHARDS=32,SITE='https://www.radiocol.com.br';
  var P=new URLSearchParams(location.search);
  function g(k,mx){return (P.get(k)||'').slice(0,mx||120);}
  function cl(v){return String(v||'').replace(/[^0-9A-Za-z_-]/g,'').slice(0,40);}
  var L=[{p:cl(g('r',40)),n:g('n'),f:g('f',20),c:g('c')}];
  P.getAll('o').slice(0,9).forEach(function(v){var a=String(v).slice(0,260).split('|');var p=cl(a[0]);if(p&&!L.some(function(x){return x.p===p;}))L.push({p:p,n:(a[1]||'').slice(0,120),f:(a[2]||'').slice(0,20),c:(a[3]||'').slice(0,120)});});
  var base=location.href.split(/[?#]/)[0];
  var $=function(i){return document.getElementById('rce-'+i);};
  if(g('t')==='claro')EM.classList.add('claro');
  if(L.length<2)$('p').classList.add('one');
  var ls=$('ls');L.forEach(function(s,i){var o=document.createElement('option');o.value=i;o.textContent=(s.f&&s.f!=='WEB'?s.f+' \u00b7 ':'')+(s.n||'R\u00e1dio');ls.appendChild(o);});
  var au=new Audio(),on=false,hls=null,cur=0,U={},T={},gen=0;au.preload='none';
  function S(){return L[cur];}
  function st(t){$('st').textContent=t;$('p').classList.toggle('hs',!!t);}
  function ui(){$('p').classList.toggle('on',on);$('pb').setAttribute('aria-label',on?'Pausar':'Ouvir');}
  function show(){var s=S(),pg=base+(s.p?'?r='+encodeURIComponent(s.p):'');
    $('fq').textContent=s.f;$('nm').textContent=s.n||'Radiocol Brasil';$('ct').textContent=s.c;
    $('go').href=pg;$('go2').href=pg;$('pb').title=s.n?'Ouvir '+s.n:'Ouvir';ls.value=cur;}
  function shardOf(p){var h=0;for(var i=0;i<p.length;i++)h=(Math.imul(h,31)+p.charCodeAt(i))>>>0;return ('0'+(h%SHARDS)).slice(-2);}
  function getStream(p){
    if(!p)return Promise.resolve(null);
    if(T[p])return Promise.resolve(U[p]||null);
    return fetch(SHARD_BASE+shardOf(p)+'.json').then(function(r){return r.ok?r.json():{};}).then(function(m){T[p]=1;var e=m&&m[p];U[p]=e&&e.u?e.u:null;return U[p];},function(){return null;});
  }
  function noStream(){on=false;ui();st('Esta r\u00e1dio toca no dial completo do Radiocol.');}
  function fail(){on=false;ui();st('N\u00e3o deu para tocar agora. Tente de novo.');}
  function stop(){au.pause();if(hls){hls.destroy();hls=null;}au.removeAttribute('src');try{au.load();}catch(e){}}
  function playUrl(u,k){
    if(/^http:/i.test(u)&&location.protocol==='https:'){noStream();return;}
    var m3=/\.m3u8(\?|#|$)/i.test(u),nat=!!au.canPlayType('application/vnd.apple.mpegurl');
    if(m3&&!nat){
      var go=function(){if(k!==gen)return;if(!window.Hls||!window.Hls.isSupported()){noStream();return;}if(hls)hls.destroy();hls=new window.Hls();hls.on(window.Hls.Events.MANIFEST_PARSED,function(){au.play().catch(fail);});hls.on(window.Hls.Events.ERROR,function(e,d){if(d&&d.fatal)fail();});hls.loadSource(u);hls.attachMedia(au);};
      if(window.Hls){go();return;}
      var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.js';s.integrity='sha384-OYXwUsBNRex9vwWB4Qxhv5BJQXmysScivKT6Q/AC3xiCOcczxtUcVMrTZ4DbM7M2';s.crossOrigin='anonymous';s.onload=go;s.onerror=noStream;document.head.appendChild(s);return;
    }
    au.src=u;au.play().catch(fail);
  }
  function start(){
    var s=S(),k=++gen;on=true;ui();st('Conectando\u2026');
    getStream(s.p).then(function(u){if(!on||k!==gen)return;if(!u){noStream();return;}playUrl(u,k);});
    try{if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:s.n||'Radiocol Brasil',artist:(s.f?s.f+' \u00b7 ':'')+'Radiocol Brasil'});}catch(e){}
  }
  function pick(i){var was=on;gen++;stop();on=false;ui();st('');cur=(i+L.length)%L.length;show();if(was)start();}
  au.addEventListener('playing',function(){st('No ar');});
  au.addEventListener('waiting',function(){if(on)st('Carregando\u2026');});
  au.addEventListener('error',function(){if(on&&au.getAttribute('src'))fail();});
  $('pb').addEventListener('click',function(){if(on){on=false;gen++;ui();stop();st('');return;}start();});
  $('pv').addEventListener('click',function(){pick(cur-1);});
  $('nx').addEventListener('click',function(){pick(cur+1);});
  ls.addEventListener('change',function(){pick(+ls.value);});
  try{if(navigator.mediaSession&&L.length>1){navigator.mediaSession.setActionHandler('previoustrack',function(){pick(cur-1);});navigator.mediaSession.setActionHandler('nexttrack',function(){pick(cur+1);});}}catch(e){}
  show();
  $('vl').addEventListener('input',function(){au.volume=+this.value;});
  au.volume=.9;
})();
    return;
  }
  var SAMPLE_ROWS=[
   ["Rádio Massa FM","FM",92.9,"São Paulo","SP","Sertanejo","#1d4ed8"],
   ["Rádio Planalto FM","FM",105.9,"Passo Fundo","RS","Popular","#0f766e"],
   ["Rádio Tropical FM","FM",94.1,"Boa Vista","RR","Popular","#c2410c"],
   ["Rádio Serra dos Cristais FM","FM",89.3,"Cristalina","GO","Sertanejo","#7c3aed"],
   ["Rádio Nova Sertaneja FM","FM",95.3,"Divinópolis","MG","Sertanejo","#15803d"],
   ["Rádio Interativa FM","FM",94.9,"Goiânia","GO","Pop/Rock","#0e7490"],
   ["Rádio UFSCar FM","FM",95.3,"São Carlos","SP","Adultas","#c2410c"],
   ["Rádio Líder FM","FM",88.5,"Itumbiara","GO","Sertanejo","#4338ca"],
   ["Rádio Terra FM","FM",96.5,"Campinas","SP","Popular","#a16207"],
   ["Rádio Energia 97 FM","FM",97.7,"São Paulo","SP","Pop/Rock","#be185d"],
   ["Rádio Dumont FM","FM",104.3,"São Paulo","SP","Jovem","#1e40af"],
   ["Rádio Univali Educativa FM","FM",94.9,"Itajaí","SC","Adultas","#0369a1"],
   ["Rádio Cidade FM","FM",89.9,"Nova América","GO","Popular","#9333ea"],
   ["Rádio Deus é Amor FM","FM",96.5,"Belém","PA","Gospel","#047857"],
   ["Rádio Educativa FM","FM",105.7,"Capanema","PA","MPB","#b91c1c"],
   ["Rádio Cancella FM","FM",103.3,"Ituiutaba","MG","Adultas","#4d7c0f"],
   ["Rádio Atalaia FM","FM",106.1,"Campo Erê","SC","Gospel","#0f766e"],
   ["Rádio Difusora FM","FM",97.3,"Bento Gonçalves","RS","Notícias","#1d4ed8"],
   ["Rádio Jovem Pan News FM","FM",98.1,"Vitória","ES","Notícias","#b45309"],
   ["Rádio Rondônia FM","FM",101.0,"Cacoal","RO","Adultas","#7c3aed"],
   ["Rádio Serra Azul FM","FM",93.5,"Caiapônia","GO","Sertanejo","#0e7490"],
   ["Rádio Difusora AM","AM",1470,"Goiânia","GO","Notícias","#334155"],
   ["Rádio Nacional AM","AM",980,"Brasília","DF","Esportes","#9f1239"],
   ["Rádio Gaúcha AM","AM",600,"Porto Alegre","RS","Esportes","#166534"],
   ["Radiocol Pop Web","Webradio",null,"Belém","PA","Pop/Rock","#2563eb"],
   ["Web Rádio Resgate","Webradio",null,"Brasília","DF","Gospel","#be123c"]
  ].map(function(r){return[r[0],r[1]==='Webradio'?'Webradio':r[1],r[2],r[3],r[4],r[5],'#','']; });
  var GC={"Sertanejo":"#16a34a","Popular":"#f59e0b","Pop/Rock":"#ec4899","Adultas":"#8b5cf6","Gospel":"#06b6d4","Notícias":"#3b82f6","Esportes":"#ef4444","MPB":"#f97316","Jovem":"#14b8a6"};

  var $=function(i){return document.getElementById('rd-'+i)};
  var UFS="AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(' ');
  var GEN={popular:'Popular',evangelica:'Evangélica',esportes:'Esportes',jovem:'Jovem',news:'Notícias',mpb:'MPB',sertanejo:'Sertanejo',catolica:'Católica',adulta:'Adulta',religiosa:'Religiosa',comunitaria:'Comunitária',rock:'Rock',gospel:'Gospel',classica:'Clássica',educativa:'Educativa',funk:'Funk',espiritismo:'Espírita',instrumental:'Instrumental',reggae:'Reggae',gaucha:'Gaúcha'};
  var GC2={"Sertanejo":"#16a34a","Popular":"#f59e0b","Rock":"#ec4899","Adulta":"#8b5cf6","Gospel":"#06b6d4","Evangélica":"#06b6d4","Católica":"#0ea5e9","Religiosa":"#0ea5e9","Notícias":"#3b82f6","Esportes":"#ef4444","MPB":"#f97316","Jovem":"#14b8a6","Funk":"#d946ef","Comunitária":"#84cc16","Gaúcha":"#b45309"};
  function gcol(g){return GC2[g]||GC[g]||'#7dd3fc';}
  var RG={FM:{min:76,max:108,step:.1,unit:'MHz'},AM:{min:530,max:1700,step:10,unit:'kHz'}};
  var DTB=[["AC",[["Rio Branco",[["Rio Branco",["Acrelândia","Bujari","Capixaba","Plácido de Castro","Porto Acre","Rio Branco","Senador Guiomard"]],["Brasiléia",["Assis Brasil","Brasiléia","Epitaciolândia","Xapuri"]],["Sena Madureira",["Manoel Urbano","Santa Rosa do Purus","Sena Madureira"]]]],["Cruzeiro do Sul",[["Cruzeiro do Sul",["Cruzeiro do Sul","Marechal Thaumaturgo","Mâncio Lima","Porto Walter","Rodrigues Alves"]],["Tarauacá",["Feijó","Jordão","Tarauacá"]]]]]],["AL",[["Arapiraca",[["Delmiro Gouveia",["Delmiro Gouveia","Inhapi","Mata Grande","Olho d'Água do Casado","Pariconha","Piranhas","Água Branca"]],["Arapiraca",["Arapiraca","Campo Grande","Coité do Nóia","Craíbas","Feira Grande","Girau do Ponciano","Jaramataia","Junqueiro","Lagoa da Canoa","Limoeiro de Anadia","Maribondo","Olho d'Água Grande","São Sebastião","Tanque d'Arca","Taquarana","Teotônio Vilela","Traipu"]],["Pão de Açúcar - Olho d'Água das Flores ¿ Batalha",["Batalha","Belo Monte","Jacaré dos Homens","Monteirópolis","Olho d'Água das Flores","Palestina","Pão de Açúcar","São José da Tapera"]],["Palmeira dos Índios",["Belém","Cacimbinhas","Estrela de Alagoas","Igaci","Major Isidoro","Minador do Negrão","Palmeira dos Índios","Paulo Jacinto","Quebrangulo"]],["Santana do Ipanema",["Canapi","Carneiros","Dois Riachos","Maravilha","Olivença","Ouro Branco","Poço das Trincheiras","Santana do Ipanema","Senador Rui Palmeira"]]]],["Maceió",[["São Miguel dos Campos",["Anadia","Boca da Mata","Campo Alegre","Jequiá da Praia","Roteiro","São Miguel dos Campos"]],["Atalaia",["Atalaia","Cajueiro","Capela","Chã Preta","Mar Vermelho","Pindoba","Viçosa"]],["Maceió",["Barra de Santo Antônio","Barra de São Miguel","Coqueiro Seco","Flexeiras","Joaquim Gomes","Maceió","Marechal Deodoro","Messias","Paripueira","Pilar","Rio Largo","Santa Luzia do Norte","Satuba"]],["União dos Palmares",["Branquinha","Ibateguara","Murici","Santana do Mundaú","São José da Laje","União dos Palmares"]],["Porto Calvo - São Luís do Quitunde",["Campestre","Colônia Leopoldina","Jacuípe","Japaratinga","Jundiá","Maragogi","Matriz de Camaragibe","Novo Lino","Passo de Camaragibe","Porto Calvo","Porto de Pedras","São Luís do Quitunde","São Miguel dos Milagres"]],["Penedo",["Coruripe","Feliz Deserto","Igreja Nova","Penedo","Piaçabuçu","Porto Real do Colégio","São Brás"]]]]]],["AM",[["Tefé",[["Tefé",["Alvarães","Carauari","Fonte Boa","Japurá","Juruá","Jutaí","Maraã","Tefé","Uarini"]],["Tabatinga",["Amaturá","Atalaia do Norte","Benjamin Constant","Santo Antônio do Içá","São Paulo de Olivença","Tabatinga","Tonantins"]],["Eirunepé",["Eirunepé","Envira","Guajará","Ipixuna","Itamarati"]]]],["Manaus",[["Manacapuru",["Anamã","Caapiranga","Manacapuru","Novo Airão"]],["Coari",["Anori","Beruri","Coari","Codajás"]],["Manaus",["Autazes","Borba","Careiro","Careiro da Várzea","Iranduba","Manaquiri","Manaus","Nova Olinda do Norte","Presidente Figueiredo","Rio Preto da Eva"]],["São Gabriel da Cachoeira",["Barcelos","Santa Isabel do Rio Negro","São Gabriel da Cachoeira"]]]],["Lábrea",[["Manicoré",["Apuí","Humaitá","Manicoré","Novo Aripuanã"]],["Lábrea",["Boca do Acre","Canutama","Lábrea","Pauini","Tapauá"]]]],["Parintins",[["Parintins",["Barreirinha","Boa Vista do Ramos","Maués","Nhamundá","Parintins"]],["Itacoatiara",["Itacoatiara","Itapiranga","Silves","São Sebastião do Uatumã","Urucará","Urucurituba"]]]]]],["AP",[["Oiapoque - Porto Grande",[["Oiapoque",["Amapá","Calçoene","Cutias","Oiapoque","Pracuúba","Tartarugalzinho"]],["Porto Grande",["Ferreira Gomes","Pedra Branca do Amapari","Porto Grande","Serra do Navio"]]]],["Macapá",[["Macapá",["Itaubal","Macapá","Mazagão","Santana"]],["Laranjal do Jari",["Laranjal do Jari","Vitória do Jari"]]]]]],["BA",[["Vitória da Conquista",[["Brumado",["Abaíra","Aracatu","Brumado","Caturama","Dom Basílio","Jussiape","Livramento de Nossa Senhora","Malhada de Pedras","Paramirim","Rio de Contas","Rio do Pires","Érico Cardoso"]],["Jequié",["Aiquara","Apuarema","Cravolândia","Irajuba","Itagi","Itaquara","Itiruçu","Jaguaquara","Jequié","Jitaúna","Lafaiete Coutinho","Lajedo do Tabocal","Manoel Vitorino","Maracás","Planaltino","Santa Inês"]],["Vitória da Conquista",["Anagé","Barra da Estiva","Barra do Choça","Belo Campo","Boa Nova","Bom Jesus da Serra","Caatiba","Caetanos","Caraíbas","Condeúba","Contendas do Sincorá","Cordeiros","Cândido Sales","Encruzilhada","Ibicoara","Iguaí","Iramaia","Itambé","Ituaçu","Maetinga","Mirante","Nova Canaã","Piripá","Planalto","Poções","Presidente Jânio Quadros","Ribeirão do Largo","Tanhaçu","Tremedal","Vitória da Conquista"]],["Ipiaú",["Barra do Rocha","Dário Meira","Gandu","Gongogi","Ibirataia","Ipiaú","Itagibá","Itamari","Nova Ibiá","Piraí do Norte","Teolândia","Ubatã","Wenceslau Guimarães"]],["Itapetinga",["Itapetinga","Itarantim","Itororó","Macarani","Maiquinique","Potiraguá"]]]],["Paulo Afonso",[["Paulo Afonso",["Abaré","Chorrochó","Glória","Macururé","Paulo Afonso","Rodelas","Santa Brígida"]],["Cícero Dantas",["Adustina","Antas","Cícero Dantas","Fátima","Heliópolis","Paripiranga"]],["Ribeira do Pombal",["Banzaê","Cipó","Nova Soure","Olindina","Ribeira do Amparo","Ribeira do Pombal","Tucano"]],["Euclides da Cunha",["Cansanção","Canudos","Euclides da Cunha","Monte Santo","Quijingue"]],["Jeremoabo",["Coronel João Sá","Jeremoabo","Novo Triunfo","Pedro Alexandre","Sítio do Quinto"]]]],["Salvador",[["Alagoinhas",["Acajutiba","Alagoinhas","Aporá","Aramari","Araçás","Cardeal da Silva","Conde","Crisópolis","Entre Rios","Esplanada","Inhambupe","Itapicuru","Jandaíra","Pedrão","Rio Real","Sátiro Dias","Teodoro Sampaio"]],["Salvador",["Camaçari","Candeias","Catu","Dias d'Ávila","Itanagra","Lauro de Freitas","Madre de Deus","Mata de São João","Pojuca","Salvador","Santo Amaro","Saubara","Simões Filho","São Francisco do Conde","São Sebastião do Passé","Terra Nova"]]]],["Feira de Santana",[["Feira de Santana",["Amélia Rodrigues","Anguera","Antônio Cardoso","Baixa Grande","Candeal","Capela do Alto Alegre","Conceição da Feira","Conceição do Jacuípe","Coração de Maria","Feira de Santana","Gavião","Ichu","Ipecaetá","Ipirá","Irará","Lamarão","Macajuba","Mairi","Mundo Novo","Nova Fátima","Ouriçangas","Pintadas","Pé de Serra","Rafael Jambeiro","Riachão do Jacuípe","Santa Bárbara","Santanópolis","Santo Estêvão","Serra Preta","São Gonçalo dos Campos","Tanquinho","Várzea da Roça","Água Fria"]],["Itaberaba",["Andaraí","Boa Vista do Tupim","Iaçu","Ibiquera","Itaberaba","Itaeté","Lajedinho","Marcionílio Souza","Nova Redenção","Ruy Barbosa","Utinga","Wagner"]],["Serrinha",["Araci","Barrocas","Biritinga","Serrinha","Teofilândia"]],["Seabra",["Boninal","Ibitiara","Iraquara","Lençóis","Mucugê","Novo Horizonte","Palmeiras","Piatã","Seabra","Souto Soares"]],["Jacobina",["Caldeirão Grande","Capim Grosso","Caém","Jacobina","Miguel Calmon","Mirangaba","Ourolândia","Piritiba","Quixabeira","Saúde","Serrolândia","São José do Jacuípe","Tapiramutá","Umburanas","Várzea Nova","Várzea do Poço"]],["Conceição do Coité",["Conceição do Coité","Nordestina","Queimadas","Retirolândia","Santaluz","São Domingos","Valente"]]]],["Ilhéus ¿ Itabuna",[["Teixeira de Freitas",["Alcobaça","Caravelas","Ibirapuã","Itamaraju","Itanhém","Jucuruçu","Lajedão","Medeiros Neto","Mucuri","Nova Viçosa","Prado","Teixeira de Freitas","Vereda"]],["Ilhéus ¿ Itabuna",["Almadina","Aurelino Leal","Barro Preto","Buerarema","Coaraci","Firmino Alves","Floresta Azul","Ibicaraí","Ibicuí","Ibirapitanga","Ilhéus","Itabuna","Itacaré","Itaju do Colônia","Itajuípe","Itapitanga","Itapé","Maraú","Santa Cruz da Vitória","São José da Vitória","Ubaitaba","Uruçuca"]],["Camacan",["Arataca","Camacan","Canavieiras","Jussari","Mascote","Pau Brasil","Santa Luzia","Una"]],["Eunápolis - Porto Seguro",["Belmonte","Eunápolis","Guaratinga","Itabela","Itagimirim","Itapebi","Porto Seguro","Santa Cruz Cabrália"]]]],["Santo Antônio de Jesus",[["Santo Antônio de Jesus",["Amargosa","Brejões","Dom Macedo Costa","Elísio Medrado","Jiquiriçá","Laje","Milagres","Muniz Ferreira","Mutuípe","Nova Itarana","Santo Antônio de Jesus","São Miguel das Matas","Ubaíra","Varzedo"]],["Nazaré ¿ Maragogipe",["Aratuípe","Itaparica","Jaguaripe","Maragogipe","Nazaré","Salinas da Margarida","Vera Cruz"]],["Cruz das Almas",["Cabaceiras do Paraguaçu","Cachoeira","Castro Alves","Conceição do Almeida","Cruz das Almas","Governador Mangabeira","Itatim","Muritiba","Santa Terezinha","Sapeaçu","São Felipe","São Félix"]],["Valença",["Cairu","Camamu","Igrapiúna","Ituberá","Nilo Peçanha","Presidente Tancredo Neves","Taperoá","Valença"]]]],["Irecê",[["Irecê",["América Dourada","Barra do Mendes","Barro Alto","Bonito","Cafarnaum","Canarana","Central","Ibipeba","Ibititá","Irecê","Itaguaçu da Bahia","João Dourado","Jussara","Lapão","Morro do Chapéu","Mulungu do Morro","Presidente Dutra","São Gabriel","Uibaí"]],["Xique-Xique ¿ Barra",["Barra","Brotas de Macaúbas","Buritirama","Gentio do Ouro","Ibotirama","Ipupiara","Morpará","Muquém do São Francisco","Oliveira dos Brejinhos","Xique-Xique"]]]],["Juazeiro",[["Senhor do Bonfim",["Andorinha","Antônio Gonçalves","Campo Formoso","Filadélfia","Itiúba","Jaguarari","Pindobaçu","Ponto Novo","Senhor do Bonfim"]],["Juazeiro",["Campo Alegre de Lourdes","Casa Nova","Curaçá","Juazeiro","Pilão Arcado","Remanso","Sento Sé","Sobradinho","Uauá"]]]],["Barreiras",[["Barreiras",["Angical","Baianópolis","Barreiras","Brejolândia","Catolândia","Cotegipe","Cristópolis","Formosa do Rio Preto","Luís Eduardo Magalhães","Mansidão","Riachão das Neves","Santa Rita de Cássia","Santana","Serra Dourada","São Desidério","Tabocas do Brejo Velho","Wanderley"]],["Santa Maria da Vitoria",["Canápolis","Cocos","Coribe","Correntina","Jaborandi","Santa Maria da Vitória","São Félix do Coribe"]]]],["Guanambi",[["Bom Jesus da Lapa",["Bom Jesus da Lapa","Boquira","Ibipitanga","Macaúbas","Paratinga","Serra do Ramalho","Sítio do Mato"]],["Guanambi",["Botuporã","Caculé","Caetité","Candiba","Carinhanha","Feira da Mata","Guajeru","Guanambi","Ibiassucê","Igaporã","Iuiu","Jacaraci","Lagoa Real","Licínio de Almeida","Malhada","Matina","Mortugaba","Palmas de Monte Alto","Pindaí","Riacho de Santana","Rio do Antônio","Sebastião Laranjeiras","Tanque Novo","Urandi"]]]]]],["CE",[["Juazeiro do Norte",[["Brejo Santo",["Abaiara","Barro","Brejo Santo","Jati","Mauriti","Milagres","Penaforte","Porteiras"]],["Juazeiro do Norte",["Aiuaba","Altaneira","Antonina do Norte","Araripe","Assaré","Aurora","Barbalha","Campos Sales","Caririaçu","Crato","Farias Brito","Granjeiro","Jardim","Juazeiro do Norte","Lavras da Mangabeira","Missão Velha","Nova Olinda","Potengi","Salitre","Santana do Cariri","Tarrafas","Várzea Alegre"]]]],["Fortaleza",[["Redenção-Acarape",["Acarape","Aracoiaba","Aratuba","Barreira","Baturité","Capistrano","Guaramiranga","Itapiúna","Mulungu","Ocara","Pacoti","Redenção"]],["Itapipoca",["Amontada","Itapipoca","Miraíma","Trairi","Tururu","Umirim","Uruburetama"]],["Itapagé",["Apuiarés","General Sampaio","Irauçuba","Itapajé","Pentecoste","Tejuçuoca"]],["Fortaleza",["Aquiraz","Beberibe","Cascavel","Caucaia","Chorozinho","Eusébio","Fortaleza","Guaiúba","Horizonte","Itaitinga","Maracanaú","Maranguape","Pacajus","Pacatuba","Palmácia","Paracuru","Paraipaba","Pindoretama","São Gonçalo do Amarante","São Luís do Curu"]],["Canindé",["Boa Viagem","Canindé","Caridade","Itatira","Madalena","Paramoti"]]]],["Sobral",[["Acaraú",["Acaraú","Bela Cruz","Cruz","Itarema","Jijoca de Jericoacoara","Marco"]],["Sobral",["Alcântaras","Cariré","Catunda","Coreaú","Forquilha","Frecheirinha","Graça","Groaíras","Hidrolândia","Martinópole","Massapê","Meruoca","Moraújo","Morrinhos","Mucambo","Pacujá","Reriutaba","Santa Quitéria","Santana do Acaraú","Senador Sá","Sobral","Uruoca","Varjota"]],["Camocim",["Barroquinha","Camocim","Chaval","Granja"]],["São Benedito - Ipu - Guaraciaba do Norte - Tianguá",["Carnaubal","Croatá","Guaraciaba do Norte","Ibiapina","Ipu","Ipueiras","Pires Ferreira","São Benedito","Tianguá","Ubajara","Viçosa do Ceará"]]]],["Iguatu",[["Iguatu",["Acopiara","Cariús","Catarina","Cedro","Iguatu","Jucás","Mombaça","Piquet Carneiro","Quixelô","Saboeiro"]],["Icó",["Baixio","Icó","Ipaumirim","Orós","Umari"]]]],["Quixadá",[["Russas - Limoeiro do Norte",["Alto Santo","Ereré","Iracema","Jaguaretama","Jaguaribara","Jaguaribe","Limoeiro do Norte","Morada Nova","Palhano","Pereiro","Potiretama","Quixeré","Russas","São João do Jaguaribe","Tabuleiro do Norte"]],["Aracati",["Aracati","Fortim","Icapuí","Itaiçaba","Jaguaruana"]],["Quixadá",["Banabuiú","Choró","Deputado Irapuan Pinheiro","Ibaretama","Ibicuitinga","Milhã","Pedra Branca","Quixadá","Quixeramobim","Senador Pompeu","Solonópole"]]]],["Crateús",[["Crateús",["Ararendá","Crateús","Independência","Ipaporanga","Monsenhor Tabosa","Nova Russas","Novo Oriente","Poranga","Quiterianópolis","Tamboril"]],["Tauá",["Arneiroz","Parambu","Tauá"]]]]]],["DF",[["Distrito Federal",[["Distrito Federal",["Brasília"]]]]]],["ES",[["Vitória",[["Afonso Cláudio - Venda Nova do Imigrante - Santa Maria de Jetibá",["Afonso Cláudio","Brejetuba","Conceição do Castelo","Domingos Martins","Itarana","Laranja da Terra","Marechal Floriano","Santa Leopoldina","Santa Maria de Jetibá","Santa Teresa","Venda Nova do Imigrante"]],["Vitória",["Alfredo Chaves","Anchieta","Cariacica","Fundão","Guarapari","Piúma","Serra","Viana","Vila Velha","Vitória"]]]],["Colatina",[["Nova Venécia",["Barra de São Francisco","Ecoporanga","Nova Venécia","Vila Pavão","Água Doce do Norte"]],["Colatina",["Alto Rio Novo","Baixo Guandu","Colatina","Governador Lindenberg","Itaguaçu","Mantenópolis","Marilândia","Pancas","São Domingos do Norte","São Gabriel da Palha","São Roque do Canaã","Vila Valério","Águia Branca"]]]],["Cachoeiro do Itapemirim",[["Alegre",["Alegre","Apiacá","Bom Jesus do Norte","Divino de São Lourenço","Dores do Rio Preto","Guaçuí","Ibatiba","Ibitirama","Irupi","Iúna","Muniz Freire","São José do Calçado"]],["Cachoeiro de Itapemirim",["Atílio Vivácqua","Cachoeiro de Itapemirim","Castelo","Iconha","Itapemirim","Jerônimo Monteiro","Marataízes","Mimoso do Sul","Muqui","Presidente Kennedy","Rio Novo do Sul","Vargem Alta"]]]],["São Mateus",[["Linhares",["Aracruz","Ibiraçu","João Neiva","Linhares","Rio Bananal","Sooretama"]],["São Mateus",["Boa Esperança","Conceição da Barra","Jaguaré","Montanha","Mucurici","Pedro Canário","Pinheiros","Ponto Belo","São Mateus"]]]]]],["GO",[["Goiânia",[["Goiânia",["Abadia de Goiás","Aparecida de Goiânia","Aragoiânia","Bela Vista de Goiás","Bonfinópolis","Brazabrantes","Caldazinha","Caturaí","Goianira","Goiânia","Guapó","Hidrolândia","Nerópolis","Nova Veneza","Santo Antônio de Goiás","Senador Canedo","Terezópolis de Goiás","Trindade","Varjão"]],["Anápolis",["Abadiânia","Alexânia","Anápolis","Campo Limpo de Goiás","Corumbá de Goiás","Gameleira de Goiás","Goianápolis","Jaraguá","Jesúpolis","Leopoldo de Bulhões","Ouro Verde de Goiás","Petrolina de Goiás","Pirenópolis","Santa Rosa de Goiás","Silvânia","São Francisco de Goiás","São Miguel do Passa Quatro","Vianópolis"]],["Inhumas - Itaberaí - Anicuns",["Adelândia","Americano do Brasil","Anicuns","Araçu","Avelinópolis","Damolândia","Heitoraí","Inhumas","Itaberaí","Itaguari","Itaguaru","Itauçu","Taquaral de Goiás"]],["Catalão",["Anhanguera","Campo Alegre de Goiás","Catalão","Cumari","Davinópolis","Goiandira","Ipameri","Nova Aurora","Ouvidor","Três Ranchos"]],["Goiás - Itapuranga",["Araguapaz","Aruanã","Britânia","Faina","Goiás","Guaraíta","Itapirapuã","Itapuranga","Jussara","Matrinchã","Mossâmedes","Mozarlândia","Nova Crixás","Novo Brasil","Santa Fé de Goiás"]],["Pires do Rio",["Orizona","Palmelo","Pires do Rio","Santa Cruz de Goiás","Urutaí"]]]],["São Luís de Montes Belos - Iporá",[["Palmeiras de Goiás",["Acreúna","Campestre de Goiás","Cezarina","Edéia","Firminópolis","Indiara","Jandaia","Nazário","Palmeiras de Goiás","Palminópolis","Paraúna","Santa Bárbara de Goiás","São João da Paraúna","Turvânia"]],["Iporá",["Amorinópolis","Aragarças","Arenópolis","Baliza","Bom Jardim de Goiás","Diorama","Iporá","Israelândia","Jaupaci","Montes Claros de Goiás","Palestina de Goiás","Piranhas"]],["São Luís de Montes Belos",["Aurilândia","Buriti de Goiás","Cachoeira de Goiás","Córrego do Ouro","Fazenda Nova","Ivolândia","Moiporá","Sanclerlândia","São Luís de Montes Belos"]]]],["Luziânia - Águas Lindas de Goiás",[["Flores de Goiás",["Alto Paraíso de Goiás","Cavalcante","Flores de Goiás","São João d'Aliança","Teresina de Goiás","Vila Boa","Água Fria de Goiás"]],["Águas Lindas de Goiás",["Cabeceiras","Cocalzinho de Goiás","Formosa","Mimoso de Goiás","Padre Bernardo","Planaltina","Águas Lindas de Goiás"]],["Posse-Campos Belos",["Alvorada do Norte","Buritinópolis","Campos Belos","Damianópolis","Divinópolis de Goiás","Guarani de Goiás","Iaciara","Mambaí","Monte Alegre de Goiás","Nova Roma","Posse","Simolândia","São Domingos","Sítio d'Abadia"]],["Luziânia",["Cidade Ocidental","Cristalina","Luziânia","Novo Gama","Santo Antônio do Descoberto","Valparaíso de Goiás"]]]],["Itumbiara",[["Caldas Novas-Morrinhos",["Caldas Novas","Corumbaíba","Marzagão","Morrinhos","Rio Quente","Água Limpa"]],["Itumbiara",["Aloândia","Bom Jesus de Goiás","Buriti Alegre","Cachoeira Dourada","Goiatuba","Itumbiara","Joviânia","Panamá"]],["Piracanjuba",["Cristianópolis","Cromínia","Edealina","Mairipotaba","Piracanjuba","Pontalina","Professor Jamil","Vicentinópolis"]]]],["Porangatu - Uruaçu",[["Uruaçu - Niquelândia",["Alto Horizonte","Amaralina","Campinorte","Colinas do Sul","Hidrolina","Mara Rosa","Niquelândia","Nova Iguaçu de Goiás","São Luiz do Norte","Uruaçu"]],["Ceres - Rialma - Goianésia",["Barro Alto","Campos Verdes","Carmo do Rio Verde","Ceres","Crixás","Goianésia","Guarinos","Ipiranga de Goiás","Itapaci","Morro Agudo de Goiás","Nova América","Nova Glória","Pilar de Goiás","Rialma","Rianápolis","Rubiataba","Santa Isabel","Santa Rita do Novo Destino","Santa Terezinha de Goiás","São Patrício","Uirapuru","Uruana","Vila Propício"]],["Porangatu",["Bonópolis","Campinaçu","Estrela do Norte","Formoso","Minaçu","Montividiu do Norte","Mundo Novo","Mutunópolis","Novo Planalto","Porangatu","Santa Tereza de Goiás","São Miguel do Araguaia","Trombas"]]]],["Rio Verde",[["Rio Verde",["Aparecida do Rio Doce","Cachoeira Alta","Castelândia","Caçu","Itajá","Itarumã","Lagoa Santa","Maurilândia","Montividiu","Porteirão","Rio Verde","Santa Helena de Goiás","Santo Antônio da Barra","Turvelândia"]],["Jataí-Mineiros",["Aporé","Caiapônia","Chapadão do Céu","Doverlândia","Jataí","Mineiros","Perolândia","Portelândia","Santa Rita do Araguaia","Serranópolis"]],["Quirinópolis",["Gouvelândia","Inaciolândia","Paranaiguara","Quirinópolis","São Simão"]]]]]],["MA",[["Imperatriz",[["Açailândia",["Açailândia","Bom Jesus das Selvas","Buriticupu","Itinga do Maranhão","São Francisco do Brejão"]],["Balsas",["Alto Parnaíba","Balsas","Carolina","Feira Nova do Maranhão","Fortaleza dos Nogueiras","Loreto","Nova Colinas","Riachão","Sambaíba","São Félix de Balsas","São Raimundo das Mangabeiras","Tasso Fragoso"]],["Imperatriz",["Amarante do Maranhão","Buritirana","Campestre do Maranhão","Cidelândia","Davinópolis","Estreito","Governador Edison Lobão","Imperatriz","João Lisboa","Lajeado Novo","Montes Altos","Porto Franco","Ribamar Fiquene","Senador La Rocque","São João do Paraíso","São Pedro da Água Branca","Vila Nova dos Martírios"]],["Barra do Corda",["Arame","Barra do Corda","Fernando Falcão","Formosa da Serra Negra","Grajaú","Itaipava do Grajaú","Jenipapo dos Vieiras","São Pedro dos Crentes","Sítio Novo"]]]],["Caxias",[["Caxias",["Afonso Cunha","Aldeias Altas","Caxias","Coelho Neto","Duque Bacelar","São João do Soter"]],["Timon",["Buriti Bravo","Matões","Parnarama","Timon"]],["Codó",["Codó","Coroatá","Peritoró","Timbiras"]]]],["São Luís",[["Tutóia - Araioses",["Araioses","Magalhães de Almeida","Paulino Neves","Santana do Maranhão","São Bernardo","Tutóia","Água Doce do Maranhão"]],["São Luís",["Alcântara","Axixá","Bacabeira","Cachoeira Grande","Icatu","Morros","Paço do Lumiar","Presidente Juscelino","Raposa","Rosário","Santa Rita","São José de Ribamar","São Luís"]],["Itapecuru Mirim",["Anajatuba","Cantanhede","Itapecuru Mirim","Matões do Norte","Miranda do Norte","Nina Rodrigues","Pirapemas","Presidente Vargas","Vargem Grande"]],["Chapadinha",["Anapurus","Belágua","Brejo","Buriti","Chapadinha","Mata Roma","Milagres do Maranhão","Santa Quitéria do Maranhão","São Benedito do Rio Preto","Urbano Santos"]],["Cururupu",["Apicum-Açu","Bacuri","Cedral","Central do Maranhão","Cururupu","Guimarães","Mirinzal","Porto Rico do Maranhão","Serrano do Maranhão"]],["Viana",["Arari","Cajapió","Cajari","Matinha","Olinda Nova do Maranhão","Penalva","São João Batista","São Vicente Ferrer","Viana","Vitória do Mearim"]],["Pinheiro",["Bacurituba","Bequimão","Palmeirândia","Pedro do Rosário","Peri Mirim","Pinheiro","Presidente Sarney","Santa Helena","São Bento","Turiaçu","Turilândia"]],["Barreirinhas",["Barreirinhas","Humberto de Campos","Primeira Cruz","Santo Amaro do Maranhão"]]]],["Santa Inês - Bacabal",[["Bacabal",["Altamira do Maranhão","Alto Alegre do Maranhão","Bacabal","Bom Lugar","Brejo de Areia","Conceição do Lago-Açu","Lago Verde","Lago da Pedra","Lagoa Grande do Maranhão","Marajá do Sena","Olho d'Água das Cunhãs","Paulo Ramos","Satubinha","São Luís Gonzaga do Maranhão","São Mateus do Maranhão","Vitorino Freire"]],["Santa Inês",["Alto Alegre do Pindaré","Araguanã","Bela Vista do Maranhão","Bom Jardim","Governador Newton Bello","Igarapé do Meio","Monção","Nova Olinda do Maranhão","Pindaré-Mirim","Pio XII","Santa Inês","Santa Luzia","São João do Carú","Tufilândia","Zé Doca"]],["Governador Nunes Freire",["Amapá do Maranhão","Boa Vista do Gurupi","Carutapera","Centro Novo do Maranhão","Centro do Guilherme","Cândido Mendes","Godofredo Viana","Governador Nunes Freire","Junco do Maranhão","Luís Domingues","Maracaçumé","Maranhãozinho","Presidente Médici","Santa Luzia do Paruá"]],["Pedreiras",["Bernardo do Mearim","Capinzal do Norte","Esperantinópolis","Igarapé Grande","Joselândia","Lago do Junco","Lago dos Rodrigues","Lima Campos","Pedreiras","Poção de Pedras","Santo Antônio dos Lopes","São Raimundo do Doca Bezerra","São Roberto","Trizidela do Vale"]]]],["Presidente Dutra",[["São João dos Patos",["Barão de Grajaú","Benedito Leite","Lagoa do Mato","Nova Iorque","Paraibano","Passagem Franca","Pastos Bons","Sucupira do Riachão","São Domingos do Azeitão","São Francisco do Maranhão","São João dos Patos"]],["Colinas",["Colinas","Jatobá","Mirador","Sucupira do Norte"]],["Presidente Dutra",["Dom Pedro","Fortuna","Gonçalves Dias","Governador Archer","Governador Eugênio Barros","Governador Luiz Rocha","Graça Aranha","Presidente Dutra","Santa Filomena do Maranhão","Senador Alexandre Costa","São Domingos do Maranhão","São José dos Basílios","Tuntum"]]]]]],["MG",[["Uberlândia",[["Monte Carmelo",["Abadia dos Dourados","Douradoquara","Estrela do Sul","Grupiara","Iraí de Minas","Monte Carmelo","Romaria"]],["Uberlândia",["Araguari","Araporã","Campina Verde","Canápolis","Cascalho Rico","Centralina","Indianópolis","Monte Alegre de Minas","Prata","Tupaciguara","Uberlândia"]],["Ituiutaba",["Cachoeira Dourada","Capinópolis","Gurinhatã","Ipiaçu","Ituiutaba","Santa Vitória"]]]],["Divinópolis",[["Abaeté",["Abaeté","Biquinhas","Cedro do Abaeté","Morada Nova de Minas","Paineiras"]],["Divinópolis",["Araújos","Camacho","Carmo da Mata","Carmo do Cajuru","Cláudio","Conceição do Pará","Divinópolis","Itapecerica","Itatiaiuçu","Itaúna","Japaraíba","Lagoa da Prata","Leandro Ferreira","Nova Serrana","Pedra do Indaiá","Perdigão","Pitangui","Santo Antônio do Monte","São Gonçalo do Pará","São Sebastião do Oeste"]],["Formiga",["Arcos","Bambuí","Córrego Danta","Córrego Fundo","Formiga","Iguatama","Medeiros","Pains","Pimenta","Tapiraí"]],["Dores do Indaiá",["Bom Despacho","Dores do Indaiá","Estrela do Indaiá","Luz","Martinho Campos","Moema","Pompéu","Quartel Geral","Serra da Saudade"]],["Oliveira",["Bonfim","Carmópolis de Minas","Crucilândia","Itaguara","Oliveira","Passa Tempo","Piedade dos Gerais","Piracema","Rio Manso","São Francisco de Paula"]],["Pará de Minas",["Igaratinga","Maravilhas","Onça de Pitangui","Papagaios","Pará de Minas","Pequi","São José da Varginha"]]]],["Juíz de Fora",[["Manhuaçu",["Abre Campo","Alto Caparaó","Alto Jequitibá","Caparaó","Caputira","Chalé","Conceição de Ipanema","Durandé","Ipanema","Lajinha","Luisburgo","Manhuaçu","Manhumirim","Martins Soares","Matipó","Mutum","Pocrane","Reduto","Santa Margarida","Santana do Manhuaçu","Simonésia","São José do Mantimento","São João do Manhuaçu","Taparuba"]],["Ponte Nova",["Acaiaca","Alvinópolis","Amparo do Serra","Barra Longa","Diogo de Vasconcelos","Dom Silvério","Guaraciaba","Jequeri","Oratórios","Piedade de Ponte Nova","Ponte Nova","Rio Casca","Rio Doce","Santa Cruz do Escalvado","Santo Antônio do Grama","Sem-Peixe","Sericita","São Pedro dos Ferros","Urucânia"]],["Além Paraíba",["Além Paraíba","Estrela Dalva","Pirapetinga","Santo Antônio do Aventureiro","Volta Grande"]],["Juiz de Fora",["Andrelândia","Aracitaba","Arantina","Belmiro Braga","Bias Fortes","Bocaina de Minas","Bom Jardim de Minas","Chiador","Chácara","Coronel Pacheco","Ewbank da Câmara","Goianá","Juiz de Fora","Liberdade","Lima Duarte","Matias Barbosa","Olaria","Oliveira Fortes","Paiva","Passa Vinte","Pedro Teixeira","Piau","Rio Novo","Rio Preto","Santa Bárbara do Monte Verde","Santa Rita de Jacutinga","Santana do Deserto","Santos Dumont","Simão Pereira"]],["Muriaé",["Antônio Prado de Minas","Barão do Monte Alto","Eugenópolis","Fervedouro","Miradouro","Miraí","Muriaé","Patrocínio do Muriaé","Rosário da Limeira","São Francisco do Glória","São Sebastião da Vargem Alegre","Vieiras"]],["Viçosa",["Araponga","Cajuri","Canaã","Coimbra","Ervália","Paula Cândido","Pedra do Anta","Porto Firme","Presidente Bernardes","São Miguel do Anta","Teixeiras","Viçosa"]],["Cataguases",["Argirita","Astolfo Dutra","Cataguases","Dona Euzébia","Itamarati de Minas","Laranjal","Leopoldina","Palma","Recreio","Santana de Cataguases"]],["São João Nepomuceno - Bicas",["Bicas","Descoberto","Guarará","Mar de Espanha","Maripá de Minas","Pequeri","Rochedo de Minas","Senador Cortes","São João Nepomuceno"]],["Ubá",["Brás Pires","Divinésia","Dores do Turvo","Guarani","Guidoval","Guiricema","Mercês","Piraúba","Rio Pomba","Rodeiro","Senador Firmino","Silveirânia","São Geraldo","Tabuleiro","Tocantins","Ubá","Visconde do Rio Branco"]],["Carangola",["Caiana","Carangola","Divino","Espera Feliz","Faria Lemos","Orizânia","Pedra Bonita","Pedra Dourada","Tombos"]]]],["Ipatinga",[["Ipatinga",["Antônio Dias","Açucena","Belo Oriente","Braúnas","Bugre","Coronel Fabriciano","Dionísio","Dom Cavati","Iapu","Ipaba","Ipatinga","Jaguaraçu","Joanésia","Marliéria","Mesquita","Naque","Periquito","Pingo-d'Água","Santana do Paraíso","São José do Goiabal","São João do Oriente","Timóteo"]],["Caratinga",["Alvarenga","Bom Jesus do Galho","Caratinga","Córrego Novo","Entre Folhas","Imbé de Minas","Inhapim","Piedade de Caratinga","Raul Soares","Santa Bárbara do Leste","Santa Rita de Minas","São Domingos das Dores","São Sebastião do Anta","Ubaporanga","Vargem Alegre","Vermelho Novo"]],["João Monlevade",["Bela Vista de Minas","João Monlevade","Nova Era","Rio Piracicaba","São Domingos do Prata","São Gonçalo do Rio Abaixo"]]]],["Teófilo Otoni",[["Capelinha",["Angelândia","Aricanduva","Capelinha","Chapada do Norte","Itamarandiba","Leme do Prado","Minas Novas","Turmalina","Veredinha","Água Boa"]],["Águas Formosas",["Bertópolis","Crisólita","Fronteira dos Vales","Machacalis","Santa Helena de Minas","Umburatiba","Águas Formosas"]],["Pedra Azul",["Cachoeira de Pajeú","Comercinho","Divisa Alegre","Divisópolis","Medina","Pedra Azul","Águas Vermelhas"]],["Almenara",["Almenara","Bandeira","Felisburgo","Jacinto","Jequitinhonha","Joaíma","Jordânia","Mata Verde","Palmópolis","Rio do Prado","Rubim","Salto da Divisa","Santa Maria do Salto","Santo Antônio do Jacinto"]],["Diamantina",["Alvorada de Minas","Carbonita","Couto de Magalhães de Minas","Datas","Diamantina","Felício dos Santos","Gouveia","Presidente Kubitschek","Santo Antônio do Itambé","Senador Modestino Gonçalves","Serra Azul de Minas","Serro","São Gonçalo do Rio Preto"]],["Araçuaí",["Araçuaí","Berilo","Coronel Murta","Francisco Badaró","Itinga","Jenipapo de Minas","José Gonçalves de Minas","Virgem da Lapa"]],["Teófilo Otoni",["Ataléia","Campanário","Caraí","Carlos Chagas","Catuji","Franciscópolis","Frei Gaspar","Itaipé","Itambacuri","Itaobim","Ladainha","Malacacheta","Monte Formoso","Nanuque","Nova Módica","Novo Cruzeiro","Novo Oriente de Minas","Ouro Verde de Minas","Padre Paraíso","Pavão","Pescador","Ponto dos Volantes","Poté","Serra dos Aimorés","Setubinha","São José do Divino","Teófilo Otoni"]]]],["Uberaba",[["Uberaba",["Campo Florido","Conceição das Alagoas","Conquista","Delta","Nova Ponte","Sacramento","Santa Juliana","Uberaba","Veríssimo","Água Comprida"]],["Araxá",["Araxá","Campos Altos","Ibiá","Pedrinópolis","Perdizes","Pratinha","Santa Rosa da Serra","Tapira"]],["Iturama",["Carneirinho","Iturama","Limeira do Oeste","São Francisco de Sales","União de Minas"]],["Frutal",["Comendador Gomes","Fronteira","Frutal","Itapagipe","Pirajuba","Planura"]]]],["Varginha",[["Campo Belo",["Aguanil","Campo Belo","Candeias","Cristais","Santana do Jacaré"]],["Alfenas",["Alfenas","Alterosa","Areado","Campo do Meio","Campos Gerais","Carvalhópolis","Conceição da Aparecida","Divisa Nova","Fama","Machado","Paraguaçu","Poço Fundo","Serrania"]],["Passos",["Alpinópolis","Bom Jesus da Penha","Capetinga","Carmo do Rio Claro","Claraval","Cássia","Delfinópolis","Fortaleza de Minas","Guapé","Ibiraci","Itaú de Minas","Passos","Pratápolis","São José da Barra","São João Batista do Glória"]],["Guaxupé",["Arceburgo","Cabo Verde","Guaranésia","Guaxupé","Juruaia","Monte Belo","Muzambinho","Nova Resende","São Pedro da União"]],["Três Pontas - Boa Esperança",["Boa Esperança","Coqueiral","Ilicínea","Santana da Vargem","Três Pontas"]],["Lavras",["Bom Sucesso","Cana Verde","Carrancas","Ibituruna","Ijaci","Ingaí","Itumirim","Itutinga","Lavras","Luminárias","Nepomuceno","Perdões","Ribeirão Vermelho","Santo Antônio do Amparo"]],["Três Corações",["Cambuquira","Campanha","Carmo da Cachoeira","São Bento Abade","São Tomé das Letras","Três Corações"]],["Piumhi",["Capitólio","Doresópolis","Piumhi","São Roque de Minas","Vargem Bonita"]],["Varginha",["Cordislândia","Elói Mendes","Monsenhor Paulo","São Gonçalo do Sapucaí","Varginha"]],["São Sebastião do Paraíso",["Itamogi","Jacuí","Monte Santo de Minas","São Sebastião do Paraíso","São Tomás de Aquino"]]]],["Governador Valadares",[["Aimorés - Resplendor",["Aimorés","Cuparaque","Itueta","Resplendor","Santa Rita do Itueto"]],["Governador Valadares",["Alpercata","Capitão Andrade","Conselheiro Pena","Coroaci","Divino das Laranjeiras","Engenheiro Caldas","Fernandes Tourinho","Frei Inocêncio","Galiléia","Goiabeira","Gonzaga","Governador Valadares","Itanhomi","Jampruca","Marilac","Mathias Lobato","Nacip Raydan","Santa Efigênia de Minas","Sardoá","Sobrália","São Geraldo da Piedade","São Geraldo do Baixio","São José da Safira","Tarumirim","Tumiritinga","Virgolândia"]],["Guanhães",["Cantagalo","Coluna","Divinolândia de Minas","Dom Joaquim","Dores de Guanhães","Frei Lagonegro","Guanhães","José Raydan","Materlândia","Paulistas","Peçanha","Rio Vermelho","Sabinópolis","Santa Maria do Suaçuí","Senhora do Porto","São José do Jacuri","São João Evangelista","São Pedro do Suaçuí","São Sebastião do Maranhão","Virginópolis"]],["Mantena",["Central de Minas","Itabirinha","Mantena","Mendes Pimentel","Nova Belém","São Félix de Minas","São João do Manteninha"]]]],["Pouso Alegre",[["Caxambu - Baependi",["Aiuruoca","Baependi","Carvalhos","Caxambu","Cruzília","Minduri","Seritinga","Serranos"]],["São Lourenço",["Alagoa","Carmo de Minas","Conceição do Rio Verde","Cristina","Dom Viçoso","Itamonte","Itanhandu","Jesuânia","Lambari","Olímpio Noronha","Passa Quatro","Pouso Alto","Soledade de Minas","São Lourenço","São Sebastião do Rio Verde","Virgínia"]],["Pouso Alegre",["Albertina","Bom Repouso","Borda da Mata","Bueno Brandão","Cachoeira de Minas","Camanducaia","Cambuí","Careaçu","Conceição dos Ouros","Congonhal","Consolação","Córrego do Bom Jesus","Espírito Santo do Dourado","Estiva","Extrema","Heliodora","Inconfidentes","Ipuiúna","Itapeva","Jacutinga","Monte Sião","Munhoz","Natércia","Ouro Fino","Pouso Alegre","Santa Rita do Sapucaí","Senador Amaral","Senador José Bento","Silvianópolis","São João da Mata","São Sebastião da Bela Vista","Tocos do Moji","Toledo","Turvolândia"]],["Poços de Caldas",["Andradas","Bandeira do Sul","Botelhos","Caldas","Campestre","Ibitiúra de Minas","Poços de Caldas","Santa Rita de Caldas"]],["Itajubá",["Brazópolis","Conceição das Pedras","Delfim Moreira","Gonçalves","Itajubá","Maria da Fé","Marmelópolis","Paraisópolis","Pedralva","Piranguinho","Piranguçu","Sapucaí-Mirim","São José do Alegre","Wenceslau Braz"]]]],["Barbacena",[["Barbacena",["Alfredo Vasconcelos","Alto Rio Doce","Antônio Carlos","Barbacena","Barroso","Cipotânea","Desterro do Melo","Dores de Campos","Ibertioga","Ressaquinha","Santa Bárbara do Tugúrio","Santa Rita de Ibitipoca","Santana do Garambéu","Senhora dos Remédios"]],["Conselheiro Lafaiete",["Belo Vale","Capela Nova","Caranaíba","Carandaí","Casa Grande","Catas Altas da Noruega","Congonhas","Conselheiro Lafaiete","Cristiano Otoni","Desterro de Entre Rios","Entre Rios de Minas","Itaverava","Jeceaba","Lamim","Ouro Branco","Piranga","Queluzito","Rio Espera","Santana dos Montes","Senhora de Oliveira","São Brás do Suaçuí"]],["São João del Rei",["Conceição da Barra de Minas","Coronel Xavier Chaves","Lagoa Dourada","Madre de Deus de Minas","Nazareno","Piedade do Rio Grande","Prados","Resende Costa","Ritápolis","Santa Cruz de Minas","São João del Rei","São Tiago","São Vicente de Minas","Tiradentes"]]]],["Belo Horizonte",[["Sete Lagoas",["Araçaí","Baldim","Cachoeira da Prata","Caetanópolis","Capim Branco","Conceição do Mato Dentro","Congonhas do Norte","Cordisburgo","Fortuna de Minas","Funilândia","Inhaúma","Jequitibá","Matozinhos","Morro do Pilar","Paraopeba","Prudente de Morais","Santana de Pirapama","Santana do Riacho","Sete Lagoas"]],["Curvelo",["Augusto de Lima","Buenópolis","Corinto","Curvelo","Felixlândia","Inimutaba","Monjolos","Morro da Garça","Presidente Juscelino","Santo Hipólito","Três Marias"]],["Santa Bárbara - Ouro Preto",["Barão de Cocais","Catas Altas","Itabirito","Mariana","Ouro Preto","Santa Bárbara"]],["Belo Horizonte",["Belo Horizonte","Betim","Brumadinho","Caeté","Confins","Contagem","Esmeraldas","Florestal","Ibirité","Igarapé","Jaboticatubas","Juatuba","Lagoa Santa","Mateus Leme","Moeda","Mário Campos","Nova Lima","Nova União","Pedro Leopoldo","Raposos","Ribeirão das Neves","Rio Acima","Sabará","Santa Luzia","Sarzedo","São Joaquim de Bicas","São José da Lapa","Taquaraçu de Minas","Vespasiano"]],["Itabira",["Bom Jesus do Amparo","Carmésia","Ferros","Itabira","Itambé do Mato Dentro","Passabém","Santa Maria de Itabira","Santo Antônio do Rio Abaixo","São Sebastião do Rio Preto"]]]],["Patos de Minas",[["Patos de Minas",["Arapuá","Brasilândia de Minas","Carmo do Paranaíba","Guarda-Mor","João Pinheiro","Lagamar","Lagoa Formosa","Lagoa Grande","Matutina","Paracatu","Patos de Minas","Presidente Olegário","Rio Paranaíba","São Gonçalo do Abaeté","São Gotardo","Tiros","Varjão de Minas","Vazante"]],["Unaí",["Arinos","Bonfinópolis de Minas","Buritis","Cabeceira Grande","Dom Bosco","Formoso","Natalândia","Riachinho","Unaí","Uruana de Minas","Urucuia"]],["Patrocínio",["Coromandel","Cruzeiro da Fortaleza","Guimarânia","Patrocínio","Serra do Salitre"]]]],["Montes Claros",[["Salinas",["Berizal","Curral de Dentro","Fruta de Leite","Indaiabira","Ninheira","Novorizonte","Padre Carvalho","Rio Pardo de Minas","Rubelita","Salinas","Santa Cruz de Salinas","São João do Paraíso","Taiobeiras","Vargem Grande do Rio Pardo"]],["Montes Claros",["Bocaiúva","Botumirim","Brasília de Minas","Campo Azul","Capitão Enéas","Claro dos Poções","Coração de Jesus","Cristália","Engenheiro Navarro","Francisco Dumont","Francisco Sá","Glaucilândia","Grão Mogol","Guaraciama","Ibiracatu","Itacambira","Japonvar","Jequitaí","Joaquim Felício","Josenópolis","Juramento","Lagoa dos Patos","Lontra","Luislândia","Mirabela","Montes Claros","Olhos-d'Água","Patis","São João da Lagoa","São João da Ponte","São João do Pacuí","Varzelândia"]],["Januária",["Bonito de Minas","Cônego Marinho","Itacarambi","Januária","Juvenília","Montalvânia","Pedras de Maria da Cruz","São João das Missões"]],["Pirapora",["Buritizeiro","Ibiaí","Lassance","Pirapora","Ponto Chique","Santa Fé de Minas","Várzea da Palma"]],["Espinosa",["Catuti","Espinosa","Gameleiras","Mamonas","Mato Verde","Monte Azul","Montezuma","Santo Antônio do Retiro"]],["São Francisco",["Chapada Gaúcha","Icaraí de Minas","Pintópolis","São Francisco","São Romão","Ubaí"]],["Janaúba",["Janaúba","Jaíba","Manga","Matias Cardoso","Miravânia","Nova Porteirinha","Pai Pedro","Porteirinha","Riacho dos Machados","Serranópolis de Minas","Verdelândia"]]]]]],["MS",[["Campo Grande",[["Três Lagoas",["Bataguassu","Brasilândia","Santa Rita do Pardo","Selvíria","Três Lagoas","Água Clara"]],["Coxim",["Alcinópolis","Costa Rica","Coxim","Figueirão","Pedro Gomes","Rio Verde de Mato Grosso","Sonora"]],["Paranaíba - Chapadão do Sul - Cassilândia",["Aparecida do Taboado","Cassilândia","Chapadão do Sul","Inocência","Paranaíba","Paraíso das Águas"]],["Campo Grande",["Bandeirantes","Camapuã","Campo Grande","Corguinho","Dois Irmãos do Buriti","Jaraguari","Nova Alvorada do Sul","Ribas do Rio Pardo","Rio Negro","Rochedo","Sidrolândia","São Gabriel do Oeste","Terenos"]]]],["Dourados",[["Amambai",["Amambai","Coronel Sapucaia","Paranhos","Sete Quedas","Tacuru"]],["Nova Andradina",["Anaurilândia","Angélica","Batayporã","Ivinhema","Nova Andradina","Novo Horizonte do Sul","Taquarussu"]],["Ponta Porã",["Antônio João","Aral Moreira","Ponta Porã"]],["Dourados",["Caarapó","Deodápolis","Douradina","Dourados","Fátima do Sul","Glória de Dourados","Itaporã","Jateí","Juti","Laguna Carapã","Maracaju","Rio Brilhante","Vicentina"]],["Naviraí - Mundo Novo",["Eldorado","Iguatemi","Itaquiraí","Japorã","Mundo Novo","Naviraí"]]]],["Corumbá",[["Aquidauana - Anastácio",["Anastácio","Aquidauana","Bodoquena","Miranda"]],["Jardim",["Bela Vista","Bonito","Caracol","Guia Lopes da Laguna","Jardim","Nioaque","Porto Murtinho"]],["Corumbá",["Corumbá","Ladário"]]]]]],["MT",[["Cuiabá",[["Cuiabá",["Acorizal","Barão de Melgaço","Campo Verde","Chapada dos Guimarães","Cuiabá","Jangada","Nobres","Nossa Senhora do Livramento","Nova Brasilândia","Planalto da Serra","Poconé","Rosário Oeste","Santo Antônio de Leverger","Várzea Grande"]],["Diamantino",["Alto Paraguai","Arenápolis","Diamantino","Nortelândia","Nova Marilândia","Nova Maringá","Santo Afonso","São José do Rio Claro"]],["Tangará da Serra",["Barra do Bugres","Brasnorte","Campo Novo do Parecis","Denise","Nova Olímpia","Porto Estrela","Sapezal","Tangará da Serra"]]]],["Barra do Garças",[["Água Boa",["Campinápolis","Canarana","Cocalinho","Gaúcha do Norte","Nova Nazaré","Querência","Ribeirão Cascalheira","Água Boa"]],["Confresa - Vila Rica",["Alto Boa Vista","Bom Jesus do Araguaia","Canabrava do Norte","Confresa","Luciara","Novo Santo Antônio","Porto Alegre do Norte","Santa Cruz do Xingu","Santa Terezinha","Serra Nova Dourada","São Félix do Araguaia","São José do Xingu","Vila Rica"]],["Barra do Garças",["Araguaiana","Barra do Garças","General Carneiro","Nova Xavantina","Novo São Joaquim","Pontal do Araguaia","Ponte Branca","Ribeirãozinho","Torixoréu"]]]],["Sinop",[["Alta Floresta",["Alta Floresta","Apiacás","Carlinda","Nova Bandeirantes","Nova Monte Verde","Paranaíta"]],["Juína",["Aripuanã","Castanheira","Colniza","Cotriguaçu","Juruena","Juína","Rondolândia"]],["Sorriso",["Boa Esperança do Norte","Ipiranga do Norte","Itanhangá","Lucas do Rio Verde","Nova Mutum","Nova Ubiratã","Santa Rita do Trivelato","Sorriso","Tapurah","Vera"]],["Sinop",["Cláudia","Colíder","Feliz Natal","Itaúba","Marcelândia","Nova Canaã do Norte","Nova Guarita","Nova Santa Helena","Santa Carmem","Sinop","Terra Nova do Norte","União do Sul"]],["Peixoto de Azevedo - Guarantã do Norte",["Guarantã do Norte","Matupá","Novo Mundo","Peixoto de Azevedo"]],["Juara",["Juara","Novo Horizonte do Norte","Porto dos Gaúchos","Tabaporã"]]]],["Rondonópolis",[["Rondonópolis",["Alto Araguaia","Alto Garças","Alto Taquari","Araguainha","Guiratinga","Itiquira","Pedra Preta","Rondonópolis","São José do Povo","Tesouro"]],["Jaciara",["Dom Aquino","Jaciara","Juscimeira","São Pedro da Cipa"]],["Primavera do Leste",["Paranatinga","Poxoréu","Primavera do Leste","Santo Antônio do Leste"]]]],["Cáceres",[["Mirassol D'oeste",["Araputanga","Figueirópolis D'Oeste","Glória D'Oeste","Indiavaí","Jauru","Mirassol d'Oeste","Porto Esperidião","Reserva do Cabaçal","São José dos Quatro Marcos"]],["Cáceres",["Curvelândia","Cáceres","Lambari D'Oeste","Rio Branco","Salto do Céu"]],["Pontes e Lacerda - Comodoro",["Campos de Júlio","Comodoro","Conquista D'Oeste","Nova Lacerda","Pontes e Lacerda","Vale de São Domingos","Vila Bela da Santíssima Trindade"]]]]]],["PA",[["Belém",[["Abaetetuba",["Abaetetuba","Igarapé-Miri","Moju","Tailândia"]],["Belém",["Acará","Ananindeua","Barcarena","Belém","Benevides","Bujaru","Colares","Concórdia do Pará","Marituba","Santa Bárbara do Pará","Santa Izabel do Pará","Santo Antônio do Tauá","São Caetano de Odivelas","Tomé-Açu","Vigia"]],["Cametá",["Cametá","Limoeiro do Ajuru","Mocajuba","Oeiras do Pará"]]]],["Marabá",[["Marabá",["Abel Figueiredo","Bom Jesus do Tocantins","Brejo Grande do Araguaia","Itupiranga","Jacundá","Marabá","Nova Ipixuna","Palestina do Pará","Piçarra","Rondon do Pará","São Domingos do Araguaia","São Geraldo do Araguaia","São João do Araguaia"]],["Tucuruí",["Baião","Breu Branco","Goianésia do Pará","Novo Repartimento","Pacajá","Tucuruí"]],["Parauapebas",["Canaã dos Carajás","Curionópolis","Eldorado do Carajás","Parauapebas"]]]],["Breves",[["Breves",["Afuá","Anajás","Bagre","Breves","Chaves","Curralinho","Gurupá","Melgaço","Portel","São Sebastião da Boa Vista"]],["Soure-Salvaterra",["Cachoeira do Arari","Muaná","Ponta de Pedras","Salvaterra","Santa Cruz do Arari","Soure"]]]],["Redenção",[["Xinguara",["Rio Maria","Sapucaia","Xinguara","Água Azul do Norte"]],["Redenção",["Bannach","Conceição do Araguaia","Cumaru do Norte","Floresta do Araguaia","Pau D'Arco","Redenção","Santa Maria das Barreiras","Santana do Araguaia"]],["Tucumã - São Félix do Xingu",["Ourilândia do Norte","São Félix do Xingu","Tucumã"]]]],["Santarém",[["Santarém",["Alenquer","Belterra","Mojuí dos Campos","Monte Alegre","Prainha","Santarém"]],["Itaituba",["Aveiro","Itaituba","Jacareacanga","Novo Progresso","Placas","Rurópolis","Trairão"]],["Oriximiná",["Curuá","Faro","Juruti","Oriximiná","Terra Santa","Óbidos"]]]],["Altamira",[["Almeirim - Porto de Moz",["Almeirim","Porto de Moz"]],["Altamira",["Altamira","Anapu","Brasil Novo","Medicilândia","Senador José Porfírio","Uruará","Vitória do Xingu"]]]],["Castanhal",[["Bragança",["Augusto Corrêa","Bragança","Cachoeira do Piriá","Santa Luzia do Pará","Tracuateua","Viseu"]],["Paragominas",["Aurora do Pará","Dom Eliseu","Ipixuna do Pará","Mãe do Rio","Paragominas","Ulianópolis"]],["Capanema",["Bonito","Capanema","Nova Timboteua","Peixe-Boi","Primavera","Quatipuru","Salinópolis","Santarém Novo","São João de Pirabas"]],["Capitão Poço",["Capitão Poço","Garrafão do Norte","Nova Esperança do Piriá","Ourém"]],["Castanhal",["Castanhal","Curuçá","Igarapé-Açu","Inhangapi","Irituia","Magalhães Barata","Maracanã","Marapanim","Santa Maria do Pará","São Domingos do Capim","São Francisco do Pará","São João da Ponta","São Miguel do Guamá","Terra Alta"]]]]]],["PB",[["Patos",[["Patos",["Areia de Baraúnas","Cacimba de Areia","Cacimbas","Catingueira","Coremas","Desterro","Emas","Imaculada","Malta","Maturéia","Mãe d'Água","Olho d'Água","Passagem","Patos","Quixaba","Salgadinho","Santa Luzia","Santa Teresinha","São José de Espinharas","São José do Bonfim","São José do Sabugi","São Mamede","Teixeira","Vista Serrana","Várzea","Água Branca"]],["Itaporanga",["Aguiar","Boa Ventura","Conceição","Curral Velho","Diamante","Ibiara","Igaracy","Itaporanga","Nova Olinda","Pedra Branca","Piancó","Santa Inês","Santana de Mangueira","Santana dos Garrotes","São José de Caiana"]],["Catolé do Rocha - São Bento",["Belém do Brejo do Cruz","Bom Sucesso","Brejo do Cruz","Brejo dos Santos","Catolé do Rocha","Jericó","Mato Grosso","Riacho dos Cavalos","São Bento","São José do Brejo do Cruz"]],["Pombal",["Cajazeirinhas","Condado","Lagoa","Paulista","Pombal","São Bentinho","São Domingos"]],["Princesa Isabel",["Juru","Manaíra","Princesa Isabel","São José de Princesa","Tavares"]]]],["Campina Grande",[["Campina Grande",["Alagoa Grande","Alagoa Nova","Alcantil","Algodão de Jandaíra","Areia","Areial","Aroeiras","Assunção","Barra de Santana","Barra de São Miguel","Boa Vista","Boqueirão","Cabaceiras","Campina Grande","Caraúbas","Caturité","Cubati","Esperança","Fagundes","Gado Bravo","Gurjão","Ingá","Itatuba","Juazeirinho","Junco do Seridó","Lagoa Seca","Massaranduba","Matinhas","Montadas","Olivedos","Pocinhos","Puxinanã","Queimadas","Remígio","Riacho de Santo Antônio","Riachão do Bacamarte","Santa Cecília","Santo André","Serra Redonda","Soledade","São Domingos do Cariri","São João do Cariri","São Sebastião de Lagoa de Roça","São Vicente do Seridó","Taperoá","Tenório","Umbuzeiro"]],["Sumé",["Amparo","Congo","Coxixola","Livramento","Parari","Serra Branca","Sumé","São José dos Cordeiros"]],["Cuité - Nova Floresta",["Baraúna","Barra de Santa Rosa","Cuité","Damião","Frei Martinho","Nova Floresta","Nova Palmeira","Pedra Lavrada","Picuí","Sossêgo"]],["Monteiro",["Camalaú","Monteiro","Ouro Velho","Prata","São João do Tigre","São Sebastião do Umbuzeiro","Zabelê"]]]],["João Pessoa",[["Guarabira",["Alagoinha","Arara","Araruna","Araçagi","Bananeiras","Belém","Borborema","Cacimba de Dentro","Caiçara","Casserengue","Cuitegi","Dona Inês","Duas Estradas","Guarabira","Lagoa de Dentro","Logradouro","Mulungu","Pilões","Pilõezinhos","Pirpirituba","Riachão","Serra da Raiz","Serraria","Sertãozinho","Solânea","Tacima"]],["João Pessoa",["Alhandra","Bayeux","Caaporã","Cabedelo","Caldas Brandão","Conde","Cruz do Espírito Santo","Cuité de Mamanguape","Gurinhém","João Pessoa","Juarez Távora","Juripiranga","Lucena","Mari","Pedras de Fogo","Pilar","Pitimbu","Riachão do Poço","Santa Rita","Sapé","Sobrado","São Miguel de Taipu"]],["Mamanguape - Rio Tinto",["Baía da Traição","Capim","Curral de Cima","Itapororoca","Jacaraú","Mamanguape","Marcação","Mataraca","Pedro Régis","Rio Tinto"]],["Itabaiana",["Itabaiana","Mogeiro","Natuba","Salgado de São Félix","São José dos Ramos"]]]],["Sousa - Cajazeiras",[["Sousa",["Aparecida","Bernardino Batista","Joca Claudino","Lastro","Marizópolis","Nazarezinho","Poço Dantas","Santa Cruz","Sousa","São Francisco","São José da Lagoa Tapada","Uiraúna","Vieirópolis"]],["Cajazeiras",["Bom Jesus","Bonito de Santa Fé","Cachoeira dos Índios","Cajazeiras","Carrapateira","Monte Horebe","Poço de José de Moura","Santa Helena","Serra Grande","São José de Piranhas","São João do Rio do Peixe","Triunfo"]]]]]],["PE",[["Recife",[["Recife",["Abreu e Lima","Araçoiaba","Cabo de Santo Agostinho","Camaragibe","Fernando de Noronha","Igarassu","Ilha de Itamaracá","Ipojuca","Itapissuma","Jaboatão dos Guararapes","Moreno","Olinda","Paudalho","Paulista","Recife","São Lourenço da Mata"]],["Palmares",["Belém de Maria","Catende","Gameleira","Jaqueira","Joaquim Nabuco","Maraial","Palmares","São Benedito do Sul","Xexéu","Água Preta"]],["Goiana ¿ Timbaúba",["Aliança","Camutanga","Condado","Ferreiros","Goiana","Itambé","Itaquitinga","Macaparana","São Vicente Férrer","Timbaúba","Vicência"]],["Escada - Ribeirão",["Amaraji","Cortês","Escada","Primavera","Ribeirão"]],["Barreiros - Sirinhaém",["Barreiros","Rio Formoso","Sirinhaém","São José da Coroa Grande","Tamandaré"]],["Limoeiro",["Bom Jardim","Feira Nova","João Alfredo","Limoeiro","Machados","Orobó","Passira","Salgadinho"]],["Carpina",["Buenos Aires","Carpina","Lagoa de Itaenga","Lagoa do Carro","Nazaré da Mata","Tracunhaém"]],["Surubim",["Casinhas","Frei Miguelinho","Santa Maria do Cambucá","Surubim","Vertente do Lério","Vertentes"]],["Vitória de Santo Antão",["Chã de Alegria","Glória do Goitá","Pombos","Vitória de Santo Antão"]]]],["Serra Talhada",[["Afogados da Ingazeira",["Afogados da Ingazeira","Brejinho","Carnaíba","Iguaracy","Ingazeira","Itapetim","Quixaba","Santa Terezinha","Solidão","São José do Egito","Tabira","Tuparetama"]],["Serra Talhada",["Betânia","Calumbi","Carnaubeira da Penha","Flores","Floresta","Jatobá","Mirandiba","Petrolândia","Santa Cruz da Baixa Verde","Serra Talhada","São José do Belmonte","Tacaratu","Triunfo"]]]],["Petrolina",[["Petrolina",["Afrânio","Dormentes","Lagoa Grande","Orocó","Petrolina","Santa Maria da Boa Vista"]],["Araripina",["Araripina","Bodocó","Exu","Granito","Ipubi","Moreilândia","Ouricuri","Santa Cruz","Santa Filomena","Trindade"]],["Salgueiro",["Belém do São Francisco","Cabrobó","Cedro","Itacuruba","Parnamirim","Salgueiro","Serrita","Terra Nova","Verdejante"]]]],["Caruaru",[["Caruaru",["Agrestina","Altinho","Barra de Guabiraba","Bezerros","Bonito","Brejo da Madre de Deus","Cachoeirinha","Camocim de São Félix","Caruaru","Chã Grande","Cumaru","Cupira","Gravatá","Ibirajuba","Jataúba","Lagoa dos Gatos","Panelas","Riacho das Almas","Sairé","Santa Cruz do Capibaribe","São Caitano","São Joaquim do Monte","Taquaritinga do Norte","Toritama"]],["Garanhuns",["Angelim","Bom Conselho","Brejão","Caetés","Calçado","Canhotinho","Capoeiras","Correntes","Garanhuns","Iati","Jucati","Jupi","Jurema","Lagoa do Ouro","Lajedo","Palmeirina","Paranatama","Quipapá","Saloá","São João","Terezinha","Águas Belas"]],["Belo Jardim ¿ Pesqueira",["Alagoinha","Belo Jardim","Pesqueira","Poção","Sanharó","São Bento do Una","Tacaimbó"]],["Arcoverde",["Arcoverde","Buíque","Custódia","Ibimirim","Inajá","Itaíba","Manari","Pedra","Sertânia","Tupanatinga","Venturosa"]]]]]],["PI",[["Picos",[["Paulistana",["Acauã","Betânia do Piauí","Caridade do Piauí","Curral Novo do Piauí","Jacobina do Piauí","Patos do Piauí","Paulistana","Queimada Nova","Simões"]],["Picos",["Alagoinha do Piauí","Alegrete do Piauí","Aroeiras do Itaim","Belém do Piauí","Bocaina","Caldeirão Grande do Piauí","Campo Grande do Piauí","Dom Expedito Lopes","Francisco Macedo","Francisco Santos","Fronteiras","Geminiano","Isaías Coelho","Itainópolis","Jaicós","Marcolândia","Massapê do Piauí","Monsenhor Hipólito","Padre Marcos","Paquetá","Picos","Pio IX","Santa Cruz do Piauí","Santana do Piauí","Santo Antônio de Lisboa","Sussuapara","São José do Piauí","São João da Canabrava","São Julião","São Luis do Piauí","Vera Mendes","Vila Nova do Piauí","Wall Ferraz"]],["Simplício Mendes",["Bela Vista do Piauí","Campinas do Piauí","Conceição do Canindé","Paes Landim","Simplício Mendes","Socorro do Piauí","São Francisco de Assis do Piauí"]],["Oeiras",["Cajazeiras do Piauí","Colônia do Piauí","Floresta do Piauí","Oeiras","Santa Rosa do Piauí","Santo Inácio do Piauí","São João da Varjota","São Miguel do Fidalgo","Tanque do Piauí"]]]],["Teresina",[["Amarante - Água Branca - Regeneração",["Agricolândia","Amarante","Angical do Piauí","Barro Duro","Elesbão Veloso","Francinópolis","Hugo Napoleão","Jardim do Mulato","Lagoinha do Piauí","Miguel Leão","Olho D'Água do Piauí","Palmeirais","Passagem Franca do Piauí","Prata do Piauí","Regeneração","Santo Antônio dos Milagres","São Félix do Piauí","São Gonçalo do Piauí","São Miguel da Baixa Grande","São Pedro do Piauí","Várzea Grande","Água Branca"]],["Teresina",["Alto Longá","Altos","Beneditinos","Coivaras","Curralinhos","Demerval Lobão","José de Freitas","Lagoa Alegre","Lagoa do Piauí","Miguel Alves","Monsenhor Gil","Nazária","Novo Santo Antônio","Pau D'Arco do Piauí","Teresina","União"]],["Valença do Piauí",["Aroazes","Barra D'Alcântara","Inhuma","Ipiranga do Piauí","Lagoa do Sítio","Novo Oriente do Piauí","Pimenteiras","Santa Cruz dos Milagres","Valença do Piauí"]],["Campo Maior",["Assunção do Piauí","Boqueirão do Piauí","Buriti dos Montes","Campo Maior","Castelo do Piauí","Cocal de Telha","Jatobá do Piauí","Juazeiro do Piauí","Nossa Senhora de Nazaré","Sigefredo Pacheco","São João da Serra","São Miguel do Tapuio"]],["Barras",["Barras","Boa Hora","Cabeceiras do Piauí","Campo Largo do Piauí","Nossa Senhora dos Remédios","Porto"]]]],["Corrente - Bom Jesus",[["Bom Jesus",["Alvorada do Gurguéia","Bom Jesus","Colônia do Gurguéia","Cristino Castro","Currais","Palmeira do Piauí","Redenção do Gurguéia","Santa Luz"]],["Corrente",["Avelino Lopes","Barreiras do Piauí","Corrente","Cristalândia do Piauí","Curimatá","Gilbués","Júlio Borges","Monte Alegre do Piauí","Morro Cabeça no Tempo","Parnaguá","Riacho Frio","Santa Filomena","Sebastião Barros","São Gonçalo do Gurguéia"]]]],["São Raimundo Nonato",[["São Raimundo Nonato",["Anísio de Abreu","Bonfim do Piauí","Caracol","Coronel José Dias","Dirceu Arcoverde","Dom Inocêncio","Fartura do Piauí","Guaribas","Jurema","São Braz do Piauí","São Lourenço do Piauí","São Raimundo Nonato","Várzea Branca"]],["São João do Piauí",["Campo Alegre do Fidalgo","Capitão Gervásio Oliveira","João Costa","Lagoa do Barro do Piauí","Nova Santa Rita","Pedro Laurentino","Ribeira do Piauí","São João do Piauí"]]]],["Floriano",[["Uruçuí",["Antônio Almeida","Baixa Grande do Ribeiro","Bertolínia","Manoel Emídio","Ribeiro Gonçalves","Sebastião Leal","Uruçuí"]],["Floriano",["Arraial","Canavieira","Floriano","Francisco Ayres","Guadalupe","Itaueira","Jerumenha","Landri Sales","Marcos Parente","Nazaré do Piauí","Porto Alegre do Piauí","São Francisco do Piauí","São José do Peixe"]],["Canto do Buriti",["Brejo do Piauí","Canto do Buriti","Eliseu Martins","Flores do Piauí","Pajeú do Piauí","Pavussu","Rio Grande do Piauí","Tamboril do Piauí"]]]],["Parnaíba",[["Esperantina",["Batalha","Esperantina","Joaquim Pires","Joca Marques","Luzilândia","Madeiro","Matias Olímpio","Morro do Chapéu do Piauí","São João do Arraial"]],["Parnaíba",["Bom Princípio do Piauí","Buriti dos Lopes","Cajueiro da Praia","Caraúbas do Piauí","Caxingó","Cocal","Cocal dos Alves","Ilha Grande","Luís Correia","Murici dos Portelas","Parnaíba"]],["Piripiri",["Brasileira","Capitão de Campos","Domingos Mourão","Lagoa de São Francisco","Milton Brandão","Pedro II","Piracuruca","Piripiri","São José do Divino","São João da Fronteira"]]]]]],["PR",[["Londrina",[["Santo Antônio da Platina",["Abatiá","Andirá","Barra do Jacaré","Cambará","Carlópolis","Guapirama","Jacarezinho","Joaquim Távora","Jundiaí do Sul","Quatiguá","Ribeirão Claro","Ribeirão do Pinhal","Salto do Itararé","Santana do Itararé","Santo Antônio da Platina","Siqueira Campos","São José da Boa Vista","Tomazina","Wenceslau Braz"]],["Londrina",["Alvorada do Sul","Arapongas","Assaí","Bela Vista do Paraíso","Cafeara","Cambé","Centenário do Sul","Florestópolis","Guaraci","Ibiporã","Jaguapitã","Jataizinho","Londrina","Lupionópolis","Miraselva","Pitangueiras","Porecatu","Prado Ferreira","Primeiro de Maio","Rolândia","Sabáudia","Sertanópolis","Tamarana"]],["Apucarana",["Apucarana","Bom Sucesso","Borrazópolis","Califórnia","Cambira","Jandaia do Sul","Kaloré","Marilândia do Sul","Marumbi","Mauá da Serra","Novo Itacolomi","Rio Bom","São Pedro do Ivaí"]],["Ivaiporã",["Arapuã","Ariranha do Ivaí","Cruzmaltina","Cândido de Abreu","Faxinal","Godoy Moreira","Grandes Rios","Ivaiporã","Jardim Alegre","Lidianópolis","Lunardelli","Manoel Ribas","Rio Branco do Ivaí","Rosário do Ivaí","São João do Ivaí"]],["Cornélio Procópio ¿ Bandeirantes",["Bandeirantes","Congonhinhas","Cornélio Procópio","Itambaracá","Leópolis","Nova América da Colina","Nova Fátima","Nova Santa Bárbara","Rancho Alegre","Santa Amélia","Santa Cecília do Pavão","Santa Mariana","Santo Antônio do Paraíso","Sapopema","Sertaneja","São Jerônimo da Serra","São Sebastião da Amoreira","Uraí"]],["Ibaiti",["Conselheiro Mairinck","Figueira","Ibaiti","Jaboti","Japira","Pinhalão"]]]],["Curitiba",[["Curitiba",["Adrianópolis","Agudos do Sul","Almirante Tamandaré","Araucária","Balsa Nova","Bocaiúva do Sul","Campina Grande do Sul","Campo Largo","Campo Magro","Campo do Tenente","Cerro Azul","Colombo","Contenda","Curitiba","Doutor Ulysses","Fazenda Rio Grande","Itaperuçu","Lapa","Mandirituba","Pinhais","Piraquara","Piên","Quatro Barras","Quitandinha","Rio Branco do Sul","Rio Negro","São José dos Pinhais","Tijucas do Sul","Tunas do Paraná"]],["Paranaguá",["Antonina","Guaraqueçaba","Guaratuba","Matinhos","Morretes","Paranaguá","Pontal do Paraná"]],["União da Vitória",["Antônio Olinto","Bituruna","Cruz Machado","General Carneiro","Paula Freitas","Paulo Frontin","Porto Vitória","São Mateus do Sul","União da Vitória"]]]],["Maringá",[["Campo Mourão",["Altamira do Paraná","Araruna","Barbosa Ferraz","Boa Esperança","Campina da Lagoa","Campo Mourão","Corumbataí do Sul","Engenheiro Beltrão","Farol","Fênix","Goioerê","Iretama","Janiópolis","Juranda","Luiziana","Mamborê","Moreira Sales","Nova Cantu","Peabiru","Quarto Centenário","Quinta do Sol","Rancho Alegre D'Oeste","Roncador","Ubiratã"]],["Umuarama",["Alto Paraíso","Alto Piquiri","Altônia","Brasilândia do Sul","Cafezal do Sul","Cidade Gaúcha","Cruzeiro do Oeste","Douradina","Esperança Nova","Francisco Alves","Icaraíma","Iporã","Ivaté","Maria Helena","Mariluz","Nova Olímpia","Perobal","Pérola","São Jorge do Patrocínio","Tapira","Umuarama","Xambrê"]],["Paranavaí",["Alto Paraná","Amaporã","Diamante do Norte","Guairaçá","Itaúna do Sul","Marilena","Mirador","Nova Aliança do Ivaí","Nova Londrina","Paranavaí","Paraíso do Norte","Planaltina do Paraná","Santo Antônio do Caiuá","São Carlos do Ivaí","São João do Caiuá","Tamboara","Terra Rica"]],["Maringá",["Astorga","Atalaia","Doutor Camargo","Floraí","Floresta","Flórida","Iguaraçu","Itambé","Ivatuba","Mandaguari","Mandaguaçu","Marialva","Maringá","Munhoz de Melo","Nova Esperança","Ourizona","Paiçandu","Presidente Castelo Branco","Santa Fé","Sarandi","São Jorge do Ivaí","Uniflor","Ângulo"]],["Cianorte",["Cianorte","Guaporema","Indianópolis","Japurá","Jussara","Rondon","São Manoel do Paraná","São Tomé","Tapejara","Terra Boa","Tuneiras do Oeste"]],["Paranacity - Colorado",["Colorado","Cruzeiro do Sul","Inajá","Itaguajé","Jardim Olinda","Lobato","Nossa Senhora das Graças","Paranacity","Paranapoema","Santa Inês","Santo Inácio"]],["Loanda",["Loanda","Porto Rico","Querência do Norte","Santa Cruz de Monte Castelo","Santa Isabel do Ivaí","Santa Mônica","São Pedro do Paraná"]]]],["Cascavel",[["Francisco Beltrão",["Ampére","Barracão","Bela Vista da Caroba","Bom Jesus do Sul","Capanema","Enéas Marques","Flor da Serra do Sul","Francisco Beltrão","Manfrinópolis","Marmeleiro","Nova Esperança do Sudoeste","Pinhal de São Bento","Planalto","Pranchita","Pérola d'Oeste","Realeza","Renascença","Salgado Filho","Santa Izabel do Oeste","Santo Antônio do Sudoeste","Verê"]],["Cascavel",["Anahy","Boa Vista da Aparecida","Braganey","Cafelândia","Campo Bonito","Capitão Leônidas Marques","Cascavel","Catanduvas","Corbélia","Céu Azul","Diamante D'Oeste","Diamante do Sul","Guaraniaçu","Ibema","Iguatu","Lindoeste","Matelândia","Nova Aurora","Ramilândia","Santa Lúcia","Santa Tereza do Oeste","Três Barras do Paraná","Vera Cruz do Oeste"]],["Toledo",["Assis Chateaubriand","Formosa do Oeste","Guaíra","Iracema do Oeste","Jesuítas","Maripá","Ouro Verde do Oeste","Palotina","Santa Helena","São José das Palmeiras","São Pedro do Iguaçu","Terra Roxa","Toledo","Tupãssi"]],["Dois Vizinhos",["Boa Esperança do Iguaçu","Cruzeiro do Iguaçu","Dois Vizinhos","Nova Prata do Iguaçu","Salto do Lontra","São Jorge d'Oeste"]],["Pato Branco",["Bom Sucesso do Sul","Chopinzinho","Clevelândia","Coronel Domingos Soares","Coronel Vivida","Honório Serpa","Itapejara d'Oeste","Mangueirinha","Mariópolis","Palmas","Pato Branco","Saudade do Iguaçu","Sulina","São João","Vitorino"]],["Marechal Cândido Rondon",["Entre Rios do Oeste","Marechal Cândido Rondon","Mercedes","Nova Santa Rosa","Pato Bragado","Quatro Pontes"]],["Laranjeiras do Sul - Quedas do Iguaçu",["Espigão Alto do Iguaçu","Laranjeiras do Sul","Marquinho","Nova Laranjeiras","Porto Barreiro","Quedas do Iguaçu","Rio Bonito do Iguaçu","Virmond"]],["Foz do Iguaçu",["Foz do Iguaçu","Itaipulândia","Medianeira","Missal","Santa Terezinha de Itaipu","Serranópolis do Iguaçu","São Miguel do Iguaçu"]]]],["Ponta Grossa",[["Ponta Grossa",["Arapoti","Carambeí","Castro","Ipiranga","Ivaí","Jaguariaíva","Palmeira","Piraí do Sul","Ponta Grossa","Porto Amazonas","Sengés","São João do Triunfo"]],["Telêmaco Borba",["Curiúva","Imbaú","Ortigueira","Reserva","Telêmaco Borba","Tibagi","Ventania"]],["Irati",["Fernandes Pinheiro","Imbituva","Irati","Mallet","Rebouças","Rio Azul","Teixeira Soares"]]]],["Guarapuava",[["Pitanga",["Boa Ventura de São Roque","Laranjal","Mato Rico","Nova Tebas","Palmital","Pitanga","Santa Maria do Oeste"]],["Guarapuava",["Campina do Simão","Candói","Cantagalo","Foz do Jordão","Goioxim","Guamiranga","Guarapuava","Inácio Martins","Pinhão","Prudentópolis","Reserva do Iguaçu","Turvo"]]]]]],["RJ",[["Rio de Janeiro",[["Angra dos Reis",["Angra dos Reis","Paraty"]],["Rio de Janeiro",["Belford Roxo","Duque de Caxias","Guapimirim","Itaboraí","Itaguaí","Japeri","Magé","Mangaratiba","Maricá","Mesquita","Nilópolis","Niterói","Nova Iguaçu","Paracambi","Queimados","Rio de Janeiro","Saquarema","Seropédica","São Gonçalo","São João de Meriti","Tanguá"]],["Rio Bonito",["Cachoeiras de Macacu","Rio Bonito","Silva Jardim"]]]],["Campos dos Goytacazes",[["Santo Antônio de Pádua",["Aperibé","Cambuci","Itaocara","Miracema","Santo Antônio de Pádua"]],["Itaperuna",["Bom Jesus do Itabapoana","Itaperuna","Laje do Muriaé","Natividade","Porciúncula","São José de Ubá","Varre-Sai"]],["Campos dos Goytacazes",["Campos dos Goytacazes","Cardoso Moreira","Italva","São Fidélis","São Francisco de Itabapoana","São João da Barra"]]]],["Macaé - Rio das Ostras - Cabo Frio",[["Cabo Frio",["Araruama","Armação dos Búzios","Arraial do Cabo","Cabo Frio","Iguaba Grande","São Pedro da Aldeia"]],["Macaé - Rio das Ostras",["Carapebus","Casimiro de Abreu","Conceição de Macabu","Macaé","Quissamã","Rio das Ostras"]]]],["Petrópolis",[["Petrópolis",["Areal","Petrópolis","São José do Vale do Rio Preto","Teresópolis"]],["Nova Friburgo",["Bom Jardim","Cantagalo","Carmo","Cordeiro","Duas Barras","Macuco","Nova Friburgo","Santa Maria Madalena","Sumidouro","São Sebastião do Alto","Trajano de Moraes"]],["Três Rios - Paraíba do Sul",["Comendador Levy Gasparian","Paraíba do Sul","Sapucaia","Três Rios"]]]],["Volta Redonda - Barra Mansa",[["Volta Redonda - Barra Mansa",["Barra Mansa","Barra do Piraí","Engenheiro Paulo de Frontin","Mendes","Pinheiral","Piraí","Rio Claro","Volta Redonda"]],["Resende",["Itatiaia","Porto Real","Quatis","Resende"]],["Valença",["Miguel Pereira","Paty do Alferes","Rio das Flores","Valença","Vassouras"]]]]]],["RN",[["Caicó",[["Currais Novos",["Acari","Bodó","Carnaúba dos Dantas","Cerro Corá","Currais Novos","Florânia","Lagoa Nova","São Vicente","Tenente Laurentino Cruz"]],["Caicó",["Caicó","Cruzeta","Equador","Ipueira","Jardim de Piranhas","Jardim do Seridó","Jucurutu","Ouro Branco","Parelhas","Santana do Seridó","Serra Negra do Norte","São Fernando","São José do Seridó","São João do Sabugi","Timbaúba dos Batistas"]]]],["Mossoró",[["Açu",["Afonso Bezerra","Alto do Rodrigues","Angicos","Assú","Carnaubais","Fernando Pedroza","Guamaré","Ipanguaçu","Itajá","Lajes","Macau","Paraú","Pendências","Porto do Mangue","Santana do Matos","São Rafael","Triunfo Potiguar"]],["Pau dos Ferros",["Alexandria","Almino Afonso","Antônio Martins","Coronel João Pessoa","Doutor Severiano","Encanto","Francisco Dantas","Frutuoso Gomes","José da Penha","João Dias","Lucrécia","Luís Gomes","Major Sales","Marcelino Vieira","Martins","Olho d'Água do Borges","Paraná","Patu","Pau dos Ferros","Pilões","Portalegre","Rafael Fernandes","Rafael Godeiro","Riacho da Cruz","Riacho de Santana","Serrinha dos Pintos","São Francisco do Oeste","São Miguel","Taboleiro Grande","Tenente Ananias","Umarizal","Venha-Ver","Viçosa","Água Nova"]],["Mossoró",["Apodi","Areia Branca","Baraúna","Campo Grande","Caraúbas","Felipe Guerra","Governador Dix-Sept Rosado","Grossos","Itaú","Janduís","Messias Targino","Mossoró","Rodolfo Fernandes","Serra do Mel","Severiano Melo","Tibau","Upanema"]]]],["Natal",[["Canguaretama",["Arez","Baía Formosa","Canguaretama","Espírito Santo","Goianinha","Montanhas","Pedro Velho","Tibau do Sul","Vila Flor"]],["São Paulo do Potengi",["Barcelona","Caiçara do Rio do Vento","Lagoa de Velhos","Riachuelo","Ruy Barbosa","Santa Maria","Senador Elói de Souza","São Paulo do Potengi","São Pedro","São Tomé"]],["Natal",["Bento Fernandes","Bom Jesus","Brejinho","Ceará-Mirim","Extremoz","Ielmo Marinho","Jundiá","Lagoa Salgada","Macaíba","Maxaranguape","Monte Alegre","Natal","Nísia Floresta","Parnamirim","Poço Branco","Pureza","Rio do Fogo","Senador Georgino Avelino","São Gonçalo do Amarante","São José de Mipibu","São Miguel do Gostoso","Taipu","Touros","Vera Cruz"]],["João Câmara",["Caiçara do Norte","Galinhos","Jandaíra","Jardim de Angicos","João Câmara","Parazinho","Pedra Grande","Pedra Preta","Pedro Avelino","São Bento do Norte"]],["Santa Cruz",["Campo Redondo","Coronel Ezequiel","Japi","Jaçanã","Lajes Pintadas","Santa Cruz","São Bento do Trairí","Sítio Novo","Tangará"]],["Santo Antônio - Passa e Fica - Nova Cruz",["Januário Cicco","Lagoa d'Anta","Lagoa de Pedras","Monte das Gameleiras","Nova Cruz","Passa e Fica","Passagem","Santo Antônio","Serra Caiada","Serra de São Bento","Serrinha","São José do Campestre","Várzea"]]]]]],["RO",[["Ji-Paraná",[["Cacoal",["Alta Floresta D'Oeste","Alto Alegre dos Parecis","Cacoal","Castanheiras","Espigão D'Oeste","Ministro Andreazza","Nova Brasilândia D'Oeste","Novo Horizonte do Oeste","Parecis","Pimenta Bueno","Primavera de Rondônia","Rolim de Moura","Santa Luzia D'Oeste","São Felipe D'Oeste"]],["Ji-Paraná",["Alvorada D'Oeste","Costa Marques","Ji-Paraná","Mirante da Serra","Nova União","Ouro Preto do Oeste","Presidente Médici","Seringueiras","São Francisco do Guaporé","São Miguel do Guaporé","Teixeirópolis","Urupá","Vale do Paraíso"]],["Vilhena",["Cabixi","Cerejeiras","Chupinguaia","Colorado do Oeste","Corumbiara","Pimenteiras do Oeste","Vilhena"]]]],["Porto Velho",[["Ariquemes",["Alto Paraíso","Ariquemes","Buritis","Cacaulândia","Campo Novo de Rondônia","Cujubim","Monte Negro","Rio Crespo"]],["Porto Velho",["Candeias do Jamari","Guajará-Mirim","Itapuã do Oeste","Nova Mamoré","Porto Velho"]],["Jaru",["Governador Jorge Teixeira","Jaru","Machadinho D'Oeste","Theobroma","Vale do Anari"]]]]]],["RR",[["Boa Vista",[["Boa Vista",["Alto Alegre","Boa Vista","Bonfim","Cantá","Mucajaí"]],["Pacaraima",["Amajari","Normandia","Pacaraima","Uiramutã"]]]],["Rorainópolis - Caracaraí",[["Caracaraí",["Caracaraí","Iracema"]],["Rorainópolis",["Caroebe","Rorainópolis","São João da Baliza","São Luiz do Anauá"]]]]]],["RS",[["Pelotas",[["Bagé",["Aceguá","Bagé","Candiota","Dom Pedrito","Hulha Negra","Pedras Altas","Pinheiro Machado"]],["Pelotas",["Arroio Grande","Arroio do Padre","Canguçu","Capão do Leão","Cerrito","Chuí","Herval","Jaguarão","Morro Redondo","Pedro Osório","Pelotas","Piratini","Rio Grande","Santa Vitória do Palmar","São José do Norte","São Lourenço do Sul","Turuçu"]]]],["Passo Fundo",[["Tapejara - Sananduva",["Charrua","Ibiaçá","Maximiliano de Almeida","Paim Filho","Sananduva","Santa Cecília do Sul","Santo Expedito do Sul","São João da Urtiga","Tapejara","Vila Lângaro","Água Santa"]],["Carazinho",["Almirante Tamandaré do Sul","Barra Funda","Carazinho","Chapada","Colorado","Constantina","Coqueiros do Sul","Engenho Velho","Nova Boa Vista","Novo Xingu","Não-Me-Toque","Rondinha","Saldanha Marinho","Santo Antônio do Planalto","Sarandi"]],["Nonoai",["Alpestre","Gramado dos Loureiros","Nonoai","Planalto","Rio dos Índios","Trindade do Sul"]],["Passo Fundo",["Alto Alegre","Campos Borges","Coxilha","Ernestina","Espumoso","Lagoa dos Três Cantos","Mato Castelhano","Nicolau Vergueiro","Passo Fundo","Pontão","Ronda Alta","Sertão","Tapera","Tio Hugo","Três Palmeiras","Victor Graeff"]],["Frederico Westphalen",["Ametista do Sul","Boa Vista das Missões","Caiçara","Cristal do Sul","Erval Seco","Frederico Westphalen","Iraí","Jaboticaba","Liberato Salzano","Novo Tiradentes","Palmitinho","Pinhal","Pinheirinho do Vale","Rodeio Bonito","Seberi","Taquaruçu do Sul","Vicente Dutra","Vista Alegre"]],["Erechim",["Aratiba","Barra do Rio Azul","Barão de Cotegipe","Benjamin Constant do Sul","Campinas do Sul","Carlos Gomes","Centenário","Cruzaltense","Entre Rios do Sul","Erebango","Erechim","Erval Grande","Estação","Faxinalzinho","Floriano Peixoto","Gaurama","Getúlio Vargas","Ipiranga do Sul","Itatiba do Sul","Jacutinga","Marcelino Ramos","Mariano Moro","Paulo Bento","Ponte Preta","Quatro Irmãos","Severiano de Almeida","São Valentim","Três Arroios","Viadutos","Áurea"]],["Soledade",["Arvorezinha","Barros Cassal","Fontoura Xavier","Ibirapuitã","Itapuca","Mormaço","Soledade","São José do Herval"]],["Lagoa Vermelha",["Barracão","Cacique Doble","Capão Bonito do Sul","Caseiros","Ibiraiaras","Lagoa Vermelha","Machadinho","São José do Ouro","Tupanci do Sul"]],["Cruz Alta",["Boa Vista do Cadeado","Boa Vista do Incra","Cruz Alta","Fortaleza dos Valos","Ibirubá","Jacuizinho","Quinze de Novembro","Salto do Jacuí","Santa Bárbara do Sul","Selbach","Tupanciretã"]],["Marau",["Camargo","Casca","Ciríaco","David Canabarro","Gentil","Marau","Muliterno","Nova Alvorada","Santo Antônio do Palma","São Domingos do Sul","Vanini","Vila Maria"]],["Palmeira das Missões",["Cerro Grande","Dois Irmãos das Missões","Lajeado do Bugre","Novo Barreiro","Palmeira das Missões","Sagrada Família","São José das Missões","São Pedro das Missões"]]]],["Santa Maria",[["Santa Maria",["Agudo","Cacequi","Dilermando de Aguiar","Dona Francisca","Faxinal do Soturno","Formigueiro","Itaara","Ivorá","Jaguari","Jari","Júlio de Castilhos","Mata","Nova Palma","Pinhal Grande","Quevedos","Restinga Sêca","Santa Maria","Silveira Martins","São Francisco de Assis","São João do Polêsine","São Martinho da Serra","São Pedro do Sul","São Sepé","São Vicente do Sul","Toropi"]],["São Gabriel - Caçapava do Sul",["Caçapava do Sul","Lavras do Sul","Santa Margarida do Sul","Santana da Boa Vista","São Gabriel","Vila Nova do Sul"]],["Cachoeira do Sul",["Cachoeira do Sul","Cerro Branco","Novo Cabrais","Paraíso do Sul"]],["Santiago",["Capão do Cipó","Itacurubi","Nova Esperança do Sul","Santiago","Unistalda"]]]],["Ijuí",[["Ijuí",["Ajuricaba","Augusto Pestana","Bozano","Catuípe","Chiapetta","Condor","Coronel Barros","Coronel Bicaco","Ijuí","Inhacorá","Jóia","Nova Ramada","Panambi","Pejuçara","Santo Augusto","São Valério do Sul"]],["Santa Rosa",["Alecrim","Campina das Missões","Cândido Godói","Novo Machado","Porto Lucena","Porto Mauá","Porto Vera Cruz","Santa Rosa","Santo Cristo","Senador Salgado Filho","Tucunduva","Tuparendi"]],["Três de Maio",["Alegria","Boa Vista do Buricá","Doutor Maurício Cardoso","Horizontina","Independência","Nova Candelária","São José do Inhacorá","Três de Maio"]],["Três Passos",["Barra do Guarita","Bom Progresso","Braga","Campo Novo","Crissiumal","Derrubadas","Esperança do Sul","Humaitá","Miraguaí","Redentora","Sede Nova","São Martinho","Tenente Portela","Tiradentes do Sul","Três Passos","Vista Gaúcha"]],["São Luiz Gonzaga",["Bossoroca","Caibaté","Dezesseis de Novembro","Garruchos","Pirapó","Rolador","Santo Antônio das Missões","São Luiz Gonzaga","São Nicolau"]],["Cerro Largo",["Cerro Largo","Mato Queimado","Porto Xavier","Roque Gonzales","Salvador das Missões","São Paulo das Missões","São Pedro do Butiá","Ubiretama"]],["Santo Ângelo",["Entre-Ijuís","Eugênio de Castro","Giruá","Guarani das Missões","Santo Ângelo","Sete de Setembro","São Miguel das Missões","Vitória das Missões"]]]],["Uruguaiana",[["Uruguaiana",["Alegrete","Barra do Quaraí","Manoel Viana","Uruguaiana"]],["São Borja",["Itaqui","Maçambará","São Borja"]],["Santana do Livramento",["Quaraí","Rosário do Sul","Sant'Ana do Livramento"]]]],["Caxias do Sul",[["Caxias do Sul",["Alto Feliz","Antônio Prado","Cambará do Sul","Campestre da Serra","Canela","Caxias do Sul","Farroupilha","Feliz","Flores da Cunha","Gramado","Ipê","Nova Petrópolis","Nova Pádua","Nova Roma do Sul","Picada Café","São Francisco de Paula","São Marcos","Vale Real"]],["Nova Prata - Guaporé",["André da Rocha","Dois Lajeados","Guabiju","Guaporé","Montauri","Nova Araçá","Nova Bassano","Nova Prata","Paraí","Protásio Alves","Serafina Corrêa","São Jorge","União da Serra","Vista Alegre do Prata"]],["Bento Gonçalves",["Barão","Bento Gonçalves","Boa Vista do Sul","Carlos Barbosa","Coronel Pilar","Cotiporã","Fagundes Varela","Garibaldi","Monte Belo do Sul","Pinto Bandeira","Santa Tereza","São Valentim do Sul","Veranópolis","Vila Flores"]],["Vacaria",["Bom Jesus","Esmeralda","Jaquirana","Monte Alegre dos Campos","Muitos Capões","Pinhal da Serra","São José dos Ausentes","Vacaria"]]]],["Porto Alegre",[["Porto Alegre",["Alvorada","Arroio dos Ratos","Barra do Ribeiro","Barão do Triunfo","Cachoeirinha","Canoas","Capivari do Sul","Caraá","Eldorado do Sul","Esteio","Glorinha","Gravataí","Guaíba","Mariana Pimentel","Mostardas","Nova Santa Rita","Palmares do Sul","Porto Alegre","Santo Antônio da Patrulha","Sapucaia do Sul","Sertão Santana","Tavares","Viamão"]],["Camaquã",["Amaral Ferrador","Arambaré","Camaquã","Cerro Grande do Sul","Chuvisca","Cristal","Dom Feliciano","Sentinela do Sul","Tapes"]],["Novo Hamburgo - São Leopoldo",["Araricá","Bom Princípio","Campo Bom","Capela de Santana","Dois Irmãos","Estância Velha","Harmonia","Ivoti","Lindolfo Collor","Linha Nova","Morro Reuter","Nova Hartz","Novo Hamburgo","Portão","Presidente Lucena","Santa Maria do Herval","Sapiranga","São José do Hortêncio","São Leopoldo","São Sebastião do Caí","São Vendelino","Tupandi"]],["Torres",["Arroio do Sal","Dom Pedro de Alcântara","Mampituba","Morrinhos do Sul","Torres","Três Cachoeiras","Três Forquilhas"]],["Tramandaí - Osório",["Balneário Pinhal","Capão da Canoa","Cidreira","Imbé","Itati","Maquiné","Osório","Terra de Areia","Tramandaí","Xangri-lá"]],["Montenegro",["Brochier","Maratá","Montenegro","Pareci Novo","Salvador do Sul","São José do Sul","São Pedro da Serra"]],["Charqueadas - Triunfo - São Jerônimo",["Butiá","Charqueadas","General Câmara","Minas do Leão","São Jerônimo","Triunfo"]],["Taquara - Parobé - Igrejinha",["Igrejinha","Parobé","Riozinho","Rolante","Taquara","Três Coroas"]]]],["Santa Cruz do Sul - Lajeado",[["Encantado",["Anta Gorda","Doutor Ricardo","Encantado","Ilópolis","Muçum","Nova Bréscia","Putinga","Relvado","Roca Sales","Vespasiano Corrêa"]],["Lajeado",["Arroio do Meio","Bom Retiro do Sul","Boqueirão do Leão","Canudos do Vale","Capitão","Colinas","Coqueiro Baixo","Cruzeiro do Sul","Estrela","Fazenda Vilanova","Forquetinha","Imigrante","Lajeado","Marques de Souza","Paverama","Pouso Novo","Poço das Antas","Progresso","Santa Clara do Sul","Sério","Tabaí","Taquari","Teutônia","Travesseiro","Westfália"]],["Sobradinho",["Arroio do Tigre","Estrela Velha","Ibarama","Lagoa Bonita do Sul","Lagoão","Passa Sete","Segredo","Sobradinho","Tunas"]],["Santa Cruz do Sul",["Candelária","Encruzilhada do Sul","Gramado Xavier","Herveiras","Mato Leitão","Pantano Grande","Passo do Sobrado","Rio Pardo","Santa Cruz do Sul","Sinimbu","Vale Verde","Vale do Sol","Venâncio Aires","Vera Cruz"]]]]]],["SC",[["Chapecó",[["Joaçaba - Herval d'Oeste",["Abdon Batista","Campos Novos","Capinzal","Catanduvas","Celso Ramos","Erval Velho","Herval d'Oeste","Ibicaré","Jaborá","Joaçaba","Lacerdópolis","Luzerna","Ouro","Treze Tílias","Vargem","Vargem Bonita","Zortéa","Água Doce"]],["Xanxerê",["Abelardo Luz","Bom Jesus","Coronel Martins","Entre Rios","Faxinal dos Guedes","Ipuaçu","Ouro Verde","Passos Maia","Ponte Serrada","São Domingos","Vargeão","Xanxerê","Xavantina"]],["Chapecó",["Arvoredo","Caibi","Caxambu do Sul","Chapecó","Cordilheira Alta","Coronel Freitas","Cunhataí","Formosa do Sul","Guatambú","Irati","Jardinópolis","Lajeado Grande","Marema","Modelo","Mondaí","Nova Erechim","Nova Itaberaba","Paial","Palmitos","Pinhalzinho","Planalto Alegre","Quilombo","Riqueza","Santiago do Sul","Saudades","Serra Alta","Sul Brasil","São Carlos","União do Oeste","Xaxim","Águas Frias","Águas de Chapecó"]],["Concórdia",["Alto Bela Vista","Arabutã","Concórdia","Ipira","Ipumirim","Irani","Itá","Lindóia do Sul","Peritiba","Piratuba","Presidente Castello Branco","Seara"]],["São Miguel do Oeste",["Anchieta","Bandeirante","Barra Bonita","Belmonte","Descanso","Dionísio Cerqueira","Flor do Sertão","Guaraciaba","Guarujá do Sul","Iporã do Oeste","Itapiranga","Palma Sola","Paraíso","Princesa","Romelândia","Santa Helena","São José do Cedro","São João do Oeste","São Miguel do Oeste","Tunápolis"]],["Maravilha",["Bom Jesus do Oeste","Cunha Porã","Iraceminha","Maravilha","Saltinho","Santa Terezinha do Progresso","São Miguel da Boa Vista","Tigrinhos"]],["São Lourenço do Oeste",["Campo Erê","Galvão","Jupiá","Novo Horizonte","São Bernardino","São Lourenço do Oeste"]]]],["Blumenau",[["Rio do Sul",["Agrolândia","Agronômica","Atalanta","Aurora","Braço do Trombudo","Laurentino","Lontras","Mirim Doce","Pouso Redondo","Presidente Nereu","Rio do Campo","Rio do Oeste","Rio do Sul","Salete","Santa Terezinha","Taió","Trombudo Central"]],["Blumenau",["Apiúna","Ascurra","Benedito Novo","Blumenau","Doutor Pedrinho","Gaspar","Ilhota","Indaial","Pomerode","Rio dos Cedros","Rodeio","Timbó"]],["Itajaí",["Balneário Camboriú","Balneário Piçarras","Barra Velha","Bombinhas","Camboriú","Itajaí","Itapema","Luiz Alves","Navegantes","Penha","Porto Belo","Tijucas"]],["Brusque",["Botuverá","Brusque","Canelinha","Guabiruba","Major Gercino","Nova Trento","São João Batista"]],["Ituporanga",["Chapadão do Lageado","Imbuia","Ituporanga","Leoberto Leal","Petrolândia","Vidal Ramos"]],["Ibirama - Presidente Getúlio",["Dona Emma","Ibirama","José Boiteux","Presidente Getúlio","Vitor Meireles","Witmarsum"]]]],["Florianópolis",[["Florianópolis",["Alfredo Wagner","Angelina","Anitápolis","Antônio Carlos","Biguaçu","Florianópolis","Garopaba","Governador Celso Ramos","Imbituba","Palhoça","Paulo Lopes","Rancho Queimado","Santo Amaro da Imperatriz","São Bonifácio","São José","São Pedro de Alcântara","Águas Mornas"]]]],["Lages",[["Lages",["Anita Garibaldi","Bocaina do Sul","Bom Jardim da Serra","Bom Retiro","Campo Belo do Sul","Capão Alto","Cerro Negro","Correia Pinto","Lages","Otacílio Costa","Painel","Palmeira","Ponte Alta","Rio Rufino","São Joaquim","São José do Cerrito","Urubici","Urupema"]],["Curitibanos",["Brunópolis","Curitibanos","Frei Rogério","Ponte Alta do Norte","Santa Cecília","São Cristóvão do Sul"]]]],["Joinville",[["Joinville",["Araquari","Balneário Barra do Sul","Corupá","Garuva","Guaramirim","Itapoá","Jaraguá do Sul","Joinville","Massaranduba","Schroeder","São Francisco do Sul","São João do Itaperiú"]],["Mafra",["Bela Vista do Toldo","Canoinhas","Irineópolis","Itaiópolis","Mafra","Major Vieira","Monte Castelo","Papanduva","Porto União","Três Barras"]],["São Bento do Sul - Rio Negrinho",["Campo Alegre","Rio Negrinho","São Bento do Sul"]]]],["Criciúma",[["Araranguá",["Araranguá","Balneário Arroio do Silva","Balneário Gaivota","Ermo","Jacinto Machado","Maracajá","Meleiro","Passo de Torres","Praia Grande","Santa Rosa do Sul","Sombrio","São João do Sul","Timbé do Sul","Turvo"]],["Tubarão",["Armazém","Braço do Norte","Capivari de Baixo","Gravatal","Grão-Pará","Imaruí","Jaguaruna","Laguna","Pedras Grandes","Pescaria Brava","Rio Fortuna","Sangão","Santa Rosa de Lima","São Ludgero","São Martinho","Treze de Maio","Tubarão"]],["Criciúma",["Balneário Rincão","Cocal do Sul","Criciúma","Forquilhinha","Içara","Lauro Müller","Morro Grande","Morro da Fumaça","Nova Veneza","Orleans","Siderópolis","Treviso","Urussanga"]]]],["Caçador",[["Videira",["Arroio Trinta","Fraiburgo","Ibiam","Iomerê","Monte Carlo","Pinheiro Preto","Rio das Antas","Salto Veloso","Tangará","Videira"]],["Caçador",["Calmon","Caçador","Lebon Régis","Macieira","Matos Costa","Timbó Grande"]]]]]],["SE",[["Aracaju",[["Propriá",["Amparo do São Francisco","Aquidabã","Brejo Grande","Canhoba","Cedro de São João","Ilha das Flores","Japoatã","Malhada dos Bois","Muribeca","Neópolis","Nossa Senhora de Lourdes","Pacatuba","Propriá","Santana do São Francisco","São Francisco","Telha"]],["Aracaju",["Aracaju","Barra dos Coqueiros","Capela","Carmópolis","Cumbe","Divina Pastora","General Maynard","Itaporanga d'Ajuda","Japaratuba","Laranjeiras","Maruim","Nossa Senhora das Dores","Nossa Senhora do Socorro","Pirambu","Riachuelo","Rosário do Catete","Santa Rosa de Lima","Santo Amaro das Brotas","Siriri","São Cristóvão"]],["Estância",["Arauá","Boquim","Cristinápolis","Estância","Indiaroba","Itabaianinha","Pedrinhas","Santa Luzia do Itanhy","Tomar do Geru","Umbaúba"]]]],["Itabaiana",[["Itabaiana",["Areia Branca","Campo do Brito","Carira","Frei Paulo","Itabaiana","Macambira","Malhador","Moita Bonita","Nossa Senhora Aparecida","Pedra Mole","Pinhão","Ribeirópolis","São Domingos","São Miguel do Aleixo"]],["Nossa Senhora da Glória",["Canindé de São Francisco","Feira Nova","Gararu","Graccho Cardoso","Itabi","Monte Alegre de Sergipe","Nossa Senhora da Glória","Porto da Folha","Poço Redondo"]],["Lagarto",["Lagarto","Poço Verde","Riachão do Dantas","Salgado","Simão Dias","Tobias Barreto"]]]]]],["SP",[["Presidente Prudente",[["Adamantina - Lucélia",["Adamantina","Flórida Paulista","Inúbia Paulista","Lucélia","Mariápolis","Osvaldo Cruz","Pacaembu","Pracinha","Sagres","Salmourão"]],["Presidente Prudente",["Alfredo Marcondes","Anhumas","Caiabu","Emilianópolis","Estrela do Norte","Euclides da Cunha Paulista","Iepê","Indiana","João Ramalho","Martinópolis","Mirante do Paranapanema","Nantes","Narandiba","Pirapozinho","Presidente Bernardes","Presidente Prudente","Quatá","Rancharia","Regente Feijó","Ribeirão dos Índios","Rosana","Sandovalina","Santo Anastácio","Santo Expedito","Taciba","Tarabai","Teodoro Sampaio","Álvares Machado"]],["Presidente Epitácio-Presidente Venceslau",["Caiuá","Marabá Paulista","Piquerobi","Presidente Epitácio","Presidente Venceslau"]],["Dracena",["Dracena","Flora Rica","Irapuru","Junqueirópolis","Monte Castelo","Nova Guataporanga","Ouro Verde","Panorama","Paulicéia","Santa Mercedes","São João do Pau d'Alho","Tupi Paulista"]]]],["São José do Rio Preto",[["São José do Rio Preto",["Adolfo","Altair","Bady Bassitt","Bálsamo","Cedral","Guapiaçu","Ibirá","Icém","Ipiguá","Irapuã","Jaci","José Bonifácio","Macaubal","Mendonça","Mirassol","Mirassolândia","Monte Aprazível","Neves Paulista","Nipoã","Nova Aliança","Nova Granada","Novo Horizonte","Onda Verde","Orindiúva","Palestina","Paulo de Faria","Planalto","Poloni","Potirendaba","Sales","São José do Rio Preto","Tanabi","Ubarana","Uchoa","União Paulista","Urupês"]],["Votuporanga",["Américo de Campos","Cardoso","Cosmorama","Floreal","Nhandeara","Parisi","Pontes Gestal","Riolândia","Sebastianópolis do Sul","Valentim Gentil","Votuporanga","Álvares Florence"]],["Jales",["Aparecida d'Oeste","Aspásia","Dirce Reis","Dolcinópolis","Jales","Marinópolis","Mesópolis","Palmeira d'Oeste","Paranapuã","Pontalinda","Populina","Santa Albertina","Santa Salete","Suzanápolis","São Francisco","Turmalina","Urânia","Vitória Brasil"]],["Catanduva",["Ariranha","Catanduva","Catiguá","Elisiário","Embaúba","Fernando Prestes","Itajobi","Marapoama","Novais","Palmares Paulista","Paraíso","Pindorama","Pirangi","Santa Adélia","Tabapuã","Vista Alegre do Alto"]],["Fernandópolis",["Estrela d'Oeste","Fernandópolis","Guarani d'Oeste","Indiaporã","Macedônia","Meridiano","Mira Estrela","Ouroeste","Pedranópolis","São João das Duas Pontes","São João de Iracema"]],["Santa Fé do Sul",["Nova Canaã Paulista","Rubinéia","Santa Clara d'Oeste","Santa Fé do Sul","Santa Rita d'Oeste","Santana da Ponte Pensa","Três Fronteiras"]]]],["Campinas",[["São João da Boa Vista",["Aguaí","Casa Branca","Espírito Santo do Pinhal","Santa Cruz das Palmeiras","Santo Antônio do Jardim","São João da Boa Vista","Tambaú","Vargem Grande do Sul","Águas da Prata"]],["Amparo",["Amparo","Lindóia","Monte Alegre do Sul","Serra Negra","Águas de Lindóia"]],["Piracicaba",["Capivari","Charqueada","Laranjal Paulista","Mombuca","Piracicaba","Rafard","Rio das Pedras","Saltinho","Santa Maria da Serra","São Pedro","Águas de São Pedro"]],["Campinas",["Americana","Artur Nogueira","Campinas","Cosmópolis","Elias Fausto","Holambra","Hortolândia","Indaiatuba","Jaguariúna","Monte Mor","Nova Odessa","Paulínia","Pedreira","Santa Bárbara d'Oeste","Santo Antônio de Posse","Sumaré","Valinhos","Vinhedo"]],["Rio Claro",["Analândia","Corumbataí","Ipeúna","Rio Claro","Santa Gertrudes"]],["Araras",["Araras","Conchal","Leme","Santa Cruz da Conceição"]],["Bragança Paulista",["Atibaia","Bom Jesus dos Perdões","Bragança Paulista","Joanópolis","Nazaré Paulista","Pedra Bela","Pinhalzinho","Piracaia","Socorro","Tuiuti","Vargem"]],["Jundiaí",["Cabreúva","Campo Limpo Paulista","Itatiba","Itupeva","Jarinu","Jundiaí","Louveira","Morungaba","Várzea Paulista"]],["São José do Rio Pardo - Mococa",["Caconde","Divinolândia","Itobi","Mococa","São José do Rio Pardo","São Sebastião da Grama","Tapiratiba"]],["Limeira",["Cordeirópolis","Engenheiro Coelho","Iracemápolis","Limeira"]],["Mogi Guaçu",["Estiva Gerbi","Itapira","Mogi Guaçu","Mogi Mirim"]]]],["Sorocaba",[["Avaré",["Arandu","Avaré","Cerqueira César","Coronel Macedo","Iaras","Itaí","Manduri","Paranapanema","Taguaí","Taquarituba","Águas de Santa Bárbara","Óleo"]],["Itapetininga",["Alambari","Angatuba","Campina do Monte Alegre","Guareí","Itapetininga","São Miguel Arcanjo"]],["Sorocaba",["Alumínio","Araçariguama","Araçoiaba da Serra","Boituva","Capela do Alto","Cerquilho","Ibiúna","Iperó","Itu","Jumirim","Mairinque","Piedade","Pilar do Sul","Porto Feliz","Salto","Salto de Pirapora","Sarapuí","Sorocaba","São Roque","Tapiraí","Tietê","Votorantim"]],["Itapeva",["Apiaí","Barra do Chapéu","Barão de Antonina","Bom Sucesso de Itararé","Buri","Capão Bonito","Guapiara","Itaberá","Itaoca","Itapeva","Itapirapuã Paulista","Itaporanga","Itararé","Nova Campina","Ribeira","Ribeirão Branco","Ribeirão Grande","Riversul","Taquarivaí"]],["Registro",["Barra do Turvo","Cajati","Cananéia","Eldorado","Iguape","Ilha Comprida","Iporanga","Jacupiranga","Juquiá","Miracatu","Pariquera-Açu","Registro","Sete Barras"]],["Tatuí",["Cesário Lange","Pereiras","Porangaba","Quadra","Tatuí","Torre de Pedra"]]]],["Bauru",[["Bauru",["Agudos","Arealva","Avaí","Balbinos","Bauru","Borebi","Cabrália Paulista","Duartina","Iacanga","Lençóis Paulista","Lucianópolis","Macatuba","Paulistânia","Pederneiras","Pirajuí","Piratininga","Presidente Alves","Reginópolis","Ubirajara"]],["Botucatu",["Anhembi","Areiópolis","Bofete","Botucatu","Conchas","Itatinga","Pardinho","Pratânia","São Manuel"]],["Jaú",["Bariri","Barra Bonita","Bocaina","Boracéia","Brotas","Dois Córregos","Igaraçu do Tietê","Itaju","Itapuí","Jaú","Mineiros do Tietê","Torrinha"]],["Lins",["Cafelândia","Guaiçara","Guarantã","Lins","Pongaí","Promissão","Sabino","Uru"]]]],["Ribeirão Preto",[["Ribeirão Preto",["Altinópolis","Barrinha","Batatais","Brodowski","Cajuru","Cravinhos","Cássia dos Coqueiros","Dumont","Guariba","Guatapará","Jaboticabal","Jardinópolis","Luís Antônio","Monte Alto","Pitangueiras","Pontal","Pradópolis","Ribeirão Preto","Santa Cruz da Esperança","Santa Ernestina","Santa Rosa de Viterbo","Santo Antônio da Alegria","Serra Azul","Serrana","Sertãozinho","São Simão"]],["Ituverava",["Aramina","Buritizal","Guará","Igarapava","Ituverava","Miguelópolis"]],["Barretos",["Barretos","Bebedouro","Cajobi","Colina","Colômbia","Guaraci","Guaíra","Jaborandi","Monte Azul Paulista","Olímpia","Severínia","Taiaçu","Taiúva","Taquaral","Terra Roxa","Viradouro"]],["Franca",["Cristais Paulista","Franca","Itirapuã","Jeriquara","Patrocínio Paulista","Pedregulho","Restinga","Ribeirão Corrente","Rifaina","São José da Bela Vista"]],["São Joaquim da Barra ¿ Orlândia",["Ipuã","Morro Agudo","Nuporanga","Orlândia","Sales Oliveira","São Joaquim da Barra"]]]],["Araçatuba",[["Birigui - Penápolis",["Alto Alegre","Avanhandava","Barbosa","Bilac","Birigui","Braúna","Brejo Alegre","Buritama","Clementina","Coroados","Gabriel Monteiro","Glicério","Lourdes","Luiziânia","Penápolis","Piacatu","Santópolis do Aguapeí","Turiúba","Zacarias"]],["Andradina",["Andradina","Castilho","Guaraçaí","Ilha Solteira","Itapura","Lavínia","Mirandópolis","Murutinga do Sul","Nova Independência","Pereira Barreto","Sud Mennucci"]],["Araçatuba",["Araçatuba","Auriflama","Bento de Abreu","Gastão Vidigal","General Salgado","Guararapes","Guzolândia","Magda","Monções","Nova Castilho","Nova Luzitânia","Rubiácea","Santo Antônio do Aracanguá","Valparaíso"]]]],["Marília",[["Marília",["Alvinlândia","Campos Novos Paulista","Echaporã","Fernão","Garça","Getulina","Guaimbê","Gália","Júlio Mesquita","Lupércio","Marília","Ocauçu","Oriente","Oscar Bressane","Pompéia","Quintana","Vera Cruz","Álvaro de Carvalho"]],["Tupã",["Arco-Íris","Bastos","Herculândia","Iacri","Parapuã","Queiroz","Rinópolis","Tupã"]],["Assis",["Assis","Borá","Cruzália","Cândido Mota","Florínea","Lutécia","Maracaí","Palmital","Paraguaçu Paulista","Pedrinhas Paulista","Platina","Tarumã"]],["Ourinhos",["Bernardino de Campos","Canitar","Chavantes","Espírito Santo do Turvo","Ibirarema","Ipaussu","Ourinhos","Ribeirão do Sul","Salto Grande","Santa Cruz do Rio Pardo","São Pedro do Turvo"]],["Piraju",["Fartura","Piraju","Sarutaiá","Tejupá","Timburi"]]]],["Araraquara",[["Araraquara",["Américo Brasiliense","Araraquara","Boa Esperança do Sul","Borborema","Cândido Rodrigues","Dobrada","Gavião Peixoto","Ibitinga","Itápolis","Matão","Motuca","Nova Europa","Rincão","Santa Lúcia","Tabatinga","Taquaritinga","Trabiju"]],["São Carlos",["Descalvado","Dourado","Ibaté","Itirapina","Pirassununga","Porto Ferreira","Ribeirão Bonito","Santa Rita do Passa Quatro","São Carlos"]]]],["São José dos Campos",[["Guaratinguetá",["Aparecida","Canas","Cunha","Guaratinguetá","Lorena","Piquete","Potim","Roseira"]],["Cruzeiro",["Arapeí","Areias","Bananal","Cachoeira Paulista","Cruzeiro","Lavrinhas","Queluz","Silveiras","São José do Barreiro"]],["São José dos Campos",["Caçapava","Igaratá","Jacareí","Jambeiro","Monteiro Lobato","Paraibuna","Santa Branca","São José dos Campos"]],["Taubaté - Pindamonhangaba",["Campos do Jordão","Lagoinha","Natividade da Serra","Pindamonhangaba","Redenção da Serra","Santo Antônio do Pinhal","São Bento do Sapucaí","São Luiz do Paraitinga","Taubaté","Tremembé"]],["Caraguatatuba - Ubatuba - São Sebastião",["Caraguatatuba","Ilhabela","São Sebastião","Ubatuba"]]]],["São Paulo",[["São Paulo",["Arujá","Barueri","Biritiba Mirim","Caieiras","Cajamar","Carapicuíba","Cotia","Diadema","Embu das Artes","Embu-Guaçu","Ferraz de Vasconcelos","Francisco Morato","Franco da Rocha","Guararema","Guarulhos","Itapecerica da Serra","Itapevi","Itaquaquecetuba","Jandira","Juquitiba","Mairiporã","Mauá","Mogi das Cruzes","Osasco","Pirapora do Bom Jesus","Poá","Ribeirão Pires","Rio Grande da Serra","Salesópolis","Santa Isabel","Santana de Parnaíba","Santo André","Suzano","São Bernardo do Campo","São Caetano do Sul","São Lourenço da Serra","São Paulo","Taboão da Serra","Vargem Grande Paulista"]],["Santos",["Bertioga","Cubatão","Guarujá","Itanhaém","Itariri","Mongaguá","Pedro de Toledo","Peruíbe","Praia Grande","Santos","São Vicente"]]]]]],["TO",[["Palmas",[["Paraíso do Tocantins",["Abreulândia","Araguacema","Barrolândia","Caseara","Chapada de Areia","Cristalândia","Divinópolis do Tocantins","Lagoa da Confusão","Marianópolis do Tocantins","Monte Santo do Tocantins","Nova Rosalândia","Paraíso do Tocantins","Pium","Pugmil"]],["Palmas",["Aparecida do Rio Negro","Lagoa do Tocantins","Lajeado","Lizarda","Mateiros","Novo Acordo","Palmas","Rio Sono","Santa Tereza do Tocantins","São Félix do Tocantins"]],["Porto Nacional",["Brejinho de Nazaré","Chapada da Natividade","Fátima","Ipueiras","Monte do Carmo","Natividade","Oliveira de Fátima","Pindorama do Tocantins","Ponte Alta do Tocantins","Porto Nacional","Santa Rita do Tocantins","Santa Rosa do Tocantins","Silvanópolis"]],["Miracema do Tocantins",["Dois Irmãos do Tocantins","Miracema do Tocantins","Miranorte","Rio dos Bois","Tocantínia"]]]],["Araguaína",[["Tocantinópolis",["Aguiarnópolis","Cachoeirinha","Luzinópolis","Maurilândia do Tocantins","Nazaré","Palmeiras do Tocantins","Santa Terezinha do Tocantins","Tocantinópolis"]],["Araguaína",["Ananás","Angico","Aragominas","Araguanã","Araguaína","Arapoema","Babaçulândia","Barra do Ouro","Campos Lindos","Carmolândia","Darcinópolis","Filadélfia","Goiatins","Muricilândia","Nova Olinda","Pau D'Arco","Piraquê","Riachinho","Santa Fé do Araguaia","Wanderlândia","Xambioá"]],["Araguatins",["Araguatins","Augustinópolis","Axixá do Tocantins","Buriti do Tocantins","Carrasco Bonito","Esperantina","Itaguatins","Praia Norte","Sampaio","São Bento do Tocantins","São Miguel do Tocantins","São Sebastião do Tocantins","Sítio Novo do Tocantins"]],["Colinas do Tocantins",["Bandeirantes do Tocantins","Bernardo Sayão","Brasilândia do Tocantins","Colinas do Tocantins","Itacajá","Itapiratins","Juarina","Palmeirante","Tupiratins"]],["Guaraí",["Bom Jesus do Tocantins","Centenário","Colméia","Couto Magalhães","Goianorte","Guaraí","Itaporã do Tocantins","Pedro Afonso","Pequizeiro","Presidente Kennedy","Recursolândia","Santa Maria do Tocantins","Tabocão","Tupirama"]]]],["Gurupi",[["Gurupi",["Aliança do Tocantins","Alvorada","Araguaçu","Cariri do Tocantins","Crixás do Tocantins","Dueré","Figueirópolis","Formoso do Araguaia","Gurupi","Jaú do Tocantins","Palmeirópolis","Paranã","Peixe","Sandolândia","Sucupira","São Salvador do Tocantins","São Valério","Talismã"]],["Dianópolis",["Almas","Arraias","Aurora do Tocantins","Combinado","Conceição do Tocantins","Dianópolis","Lavandeira","Novo Alegre","Novo Jardim","Ponte Alta do Bom Jesus","Porto Alegre do Tocantins","Rio da Conceição","Taguatinga","Taipas do Tocantins"]]]]]]];
  var UFN={EX:'Exterior (r\u00e1dios estrangeiras)',AC:'Acre',AL:'Alagoas',AP:'Amap\u00e1',AM:'Amazonas',BA:'Bahia',CE:'Cear\u00e1',DF:'Distrito Federal',ES:'Esp\u00edrito Santo',GO:'Goi\u00e1s',MA:'Maranh\u00e3o',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Par\u00e1',PB:'Para\u00edba',PR:'Paran\u00e1',PE:'Pernambuco',PI:'Piau\u00ed',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rond\u00f4nia',RR:'Roraima',SC:'Santa Catarina',SP:'S\u00e3o Paulo',SE:'Sergipe',TO:'Tocantins'};
  var FEED='/feeds/posts/summary?alt=json&max-results=500&start-index=';
  var SHARD_BASE='https://cdn.jsdelivr.net/gh/collemes/radiocol-monitor@main/docs/r/',SHARDS=32;
  var CACHE_KEY='rcdial-v4-p10',CACHE_TTL=12*3600*1000;

  /* ---------- leitura dos posts ---------- */
  function nrm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
  function findFreq(t){
    var re=/(\d{2,4})(?:[.,](\d))?/g,m,c=[],i;
    while((m=re.exec(t))){c.push({v:parseFloat(m[1]+(m[2]!==undefined?'.'+m[2]:'')),dec:m[2]!==undefined,i:m.index,e:re.lastIndex});}
    for(i=c.length-1;i>=0;i--)if(c[i].dec&&c[i].v>=76&&c[i].v<=108.5)return{tipo:'FM',f:c[i].v,i:c[i].i,e:c[i].e};
    for(i=c.length-1;i>=0;i--)if(!c[i].dec&&c[i].v>=500&&c[i].v<=1800)return{tipo:'AM',f:c[i].v,i:c[i].i,e:c[i].e};
    for(i=c.length-1;i>=0;i--)if(!c[i].dec&&c[i].v>=76&&c[i].v<=108&&/^\s*FM/i.test(t.slice(c[i].e,c[i].e+4)))return{tipo:'FM',f:c[i].v,i:c[i].i,e:c[i].e};
    return null;
  }
  var CITYSET=null;
  function cityset(){if(CITYSET)return;CITYSET={};DTB.forEach(function(u){u[1].forEach(function(it){it[1].forEach(function(im){im[1].forEach(function(n){CITYSET[u[0]+'|'+nrm(n)]=1;});});});});}
  var COUNTRIES=['República Dominicana','Estados Unidos','Reino Unido','Argentina','Uruguai','Paraguai','Portugal','EUA','Itália','Colômbia','França','Chile','Bolívia','Peru','Venezuela','Equador','México','Espanha','Alemanha','Japão','Angola','Moçambique','Cabo Verde','Canadá','Cuba','Haiti','Panamá','Costa Rica','Guiana','Suriname'];
  function parseForeign(title,labels,url,pid){
    var t=String(title||'').replace(/^\s*(?:Ouvir|Assistir)(?:\s+e\s+(?:Ouvir|Assistir))?\s+(?:(?:a|o|as|os)\s+)?/i,'').replace(/\s*[-–]?\s*(?:ao\s+vivo|online).*$/i,'').trim();
    var fr=findFreq(t),web=/web\s*r.dio/i.test(t)||labels.indexOf('Webradio')>=0,tipo,f=null,name,tail='',m;
    if(fr){tipo=fr.tipo;f=fr.f;name=t.slice(0,fr.i).trim();tail=t.slice(fr.e).replace(/^\s*(?:FM|AM)\b\s*/i,'');}
    else if(web){tipo='Webradio';name=t;tail=t;}
    else return null;
    var country='',city='',i;
    for(i=0;i<labels.length&&!country;i++){for(var j=0;j<COUNTRIES.length;j++){if(nrm(labels[i])===nrm(COUNTRIES[j])){country=COUNTRIES[j];break;}}}
    m=tail.match(/(?:^|\s)de\s+(.+)$/i);var cp=m?m[1].trim():'';
    if(cp){
      var parts=cp.split(/\s*[-–]\s*/);
      if(parts.length>=2){city=parts[0].trim();if(!country)country=parts.slice(1).join(' - ').trim();}
      else{
        var hit=null;COUNTRIES.forEach(function(c){var re=new RegExp('\\s+'+c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i');if(!hit&&re.test(cp))hit=c;});
        if(hit){city=cp.replace(new RegExp('\\s+'+hit.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i'),'').trim();if(!country)country=hit;}
        else{city=cp;}
      }
    }
    if(tipo==='Webradio'){var wm=t.match(/^(.*?)\s+de\s+/i);name=wm?wm[1].trim():t;}
    if(!country)country='Exterior';
    if(city&&nrm(city)===nrm(country))city='';
    if(fr&&(name.replace(/[^A-Za-zÀ-ÿ]/g,'').length<7||/^(web\s*)?r.dio$/i.test(name)))name=t.slice(0,fr.e).replace(/\s+$/,'');
    name=name.replace(/\s+de$/i,'').replace(/\s{2,}/g,' ');
    var g='';for(i=0;i<labels.length;i++){var k=nrm(labels[i]);if(GEN[k]){g=GEN[k];break;}}
    return[name,tipo,f,city,'EX',g||'Variada',url||'',pid||'',country];
  }
  function parsePost(title,labels,url,pid){
    labels=labels||[];
    if(labels.indexOf('desativada')>=0)return null;
    if(labels.indexOf('Estrangeira')>=0||labels.indexOf('Internacional')>=0)return parseForeign(title,labels,url,pid);
    var t=String(title||'').replace(/^\s*(?:Ouvir|Assistir)(?:\s+e\s+(?:Ouvir|Assistir))?\s+(?:(?:a|o|as|os)\s+)?/i,'').replace(/\s*[-–]?\s*(?:ao\s+vivo|online).*$/i,'').trim();
    var fr=findFreq(t),web=/web\s*r.dio/i.test(t)||labels.indexOf('Webradio')>=0,tipo=null,f=null,rest,name;
    if(fr){tipo=fr.tipo;f=fr.f;rest=t.slice(fr.e).replace(/^\s*(?:FM|AM)\b\s*/i,'');}
    else if(web){tipo='Webradio';rest=t;}
    else return null;
    var city=null,uf=null,m=null,cands=[],rx=/(?:^|\s)(?:de|do|da|dos|das)\s+/g,pm;
    while((pm=rx.exec(rest))){var tl=rest.slice(rx.lastIndex),mm=tl.match(/^(.+?)(?:\s*[-\u2013\/]\s*|\s+)([A-Z]{2})$/);if(mm&&UFS.indexOf(mm[2])>=0)cands.push({1:mm[1],2:mm[2],index:pm.index});if(rx.lastIndex===pm.index)rx.lastIndex++;}
    var dm=fr?rest.match(/^\s*(.+?)\s+([A-Z]{2})$/):null,direct=dm&&UFS.indexOf(dm[2])>=0?{1:dm[1],2:dm[2],index:0}:null;
    if(direct)cands.push(direct);
    if(cands.length){
      cityset();
      for(var ci=0;ci<cands.length&&!m;ci++){if(CITYSET[cands[ci][2]+'|'+nrm(cands[ci][1])])m=cands[ci];}
      if(!m)m=fr?cands[0]:cands[cands.length-1];
    }
    var cut=-1;
    if(m&&UFS.indexOf(m[2])>=0){city=m[1].trim();uf=m[2];cut=m.index;}
    else if(fr){m=rest.match(/^\s*(.+?)\s+([A-Z]{2})$/);if(m&&UFS.indexOf(m[2])>=0){city=m[1].trim();uf=m[2];cut=0;}}
    if(uf==='DF'&&city){var nc=nrm(city),dfl=['Gama','Taguatinga','Paranoá','Ceilândia','Samambaia','Planaltina','Sobradinho','Brazlândia','Núcleo Bandeirante','Guará','Sudoeste','Lago Sul','Lago Norte','Santa Maria','São Sebastião','Riacho Fundo','Recanto das Emas','Águas Claras','Vicente Pires','Cruzeiro','Itapoã','Varjão'],hit='';dfl.forEach(function(x){if(!hit&&nc.indexOf(nrm(x))>=0)hit=x;});city=hit||'Brasília';}
    if(!uf){for(var i=0;i<labels.length;i++){if(UFS.indexOf(labels[i])>=0&&!(labels[i]==='AM'&&tipo==='AM')){uf=labels[i];break;}}}
    if(fr){name=t.slice(0,fr.i).trim();if(name.replace(/[^A-Za-zÀ-ÿ]/g,'').length<7||/^(web\s*)?r.dio$/i.test(name))name=t.slice(0,fr.e).replace(/\s+$/,'')+(/^\s*FM/i.test(t.slice(fr.e,fr.e+4))?' FM':'');}
    else{name=cut>0?t.slice(0,t.length-rest.length+cut).trim():t;}
    name=name.replace(/\s+de$/i,'').replace(/\s{2,}/g,' ');
    var g='';for(var j=0;j<labels.length;j++){if(nrm(labels[j])==='gaucha'){g=GEN.gaucha;break;}}
    if(!g){for(j=0;j<labels.length;j++){var k=nrm(labels[j]);if(GEN[k]){g=GEN[k];break;}}}
    return[name,tipo,f,city||'',uf||'',g||'Variada',url||'',pid||''];
  }
  function parseFeed(pages){
    var out=[],seen={};
    pages.forEach(function(j){((j.feed&&j.feed.entry)||[]).forEach(function(e){
      var title=e.title&&e.title.$t,labs=(e.category||[]).map(function(c){return c.term;}),url='',pid='',i;
      (e.link||[]).forEach(function(l){if(l.rel==='alternate')url=l.href;});
      var mm=/post-(\d+)/.exec((e.id&&e.id.$t)||'');if(mm)pid=mm[1];
      var r=parsePost(title,labs,url,pid);if(r){r[8]=r[8]||'';r[9]=(e.published&&e.published.$t)||'';}if(r&&!seen[url||title]){seen[url||title]=1;out.push(r);}
    });});
    return out;
  }
  function getPage(n){
    var ctl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctl)ctl.abort();},25000);
    return fetch(FEED+n,ctl?{signal:ctl.signal}:{}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('feed '+r.status);return r.json();},function(e){clearTimeout(t);throw e;});
  }
  function loadProgressive(){
    var pages=[],tot=0;
    function count(){var c=0;pages.forEach(function(j){if(j)c+=((j.feed&&j.feed.entry)||[]).length;});return c;}
    return getPage(1).then(function(j){
      pages[0]=j;
      var n=((j.feed&&j.feed.entry)||[]).length;
      tot=+((j.feed&&j.feed.openSearch$totalResults&&j.feed.openSearch$totalResults.$t)||0);
      var step=Math.max(1,n),st=[];
      for(var s=1+step;s<=tot;s+=step)st.push(s);
      var rows=parseFeed(pages.filter(Boolean));
      if(rows.length<20)throw new Error('vazio');
      useData(rows,false,st.length?'Carregando mais r\u00e1dios\u2026':'');
      if(!st.length){if(count()>=tot*0.98)writeCache(rows);return;}
      var done=0,fail=0,tm=0;
      st.forEach(function(s,i){
        getPage(s).then(function(r){pages[i+1]=r;},function(){fail++;}).then(function(){
          done++;
          clearTimeout(tm);
          if(done===st.length){
            var all=parseFeed(pages.filter(Boolean)),ok=!fail&&count()>=tot*0.98;
            useData(all,false,ok?'':'Carregamento parcial: '+all.length.toLocaleString('pt-BR')+' r\u00e1dios. Recarregue a p\u00e1gina para tentar de novo.');
            if(ok)writeCache(all);
          }else tm=setTimeout(function(){var all=parseFeed(pages.filter(Boolean));useData(all,false,'Carregando mais r\u00e1dios\u2026 '+all.length.toLocaleString('pt-BR'));},500);
        });
      });
    });
  }
  function readCache(){try{var c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(c&&c.d&&c.d.length>50&&Date.now()-c.t<CACHE_TTL)return c.d;}catch(e){}return null;}
  function writeCache(d){try{localStorage.setItem(CACHE_KEY,JSON.stringify({t:Date.now(),d:d}));}catch(e){}}

  /* ---------- estado ---------- */
  var D=[],byKey={FM:{},AM:{}},KEYS={FM:[],AM:[]};
  var band='FM',freq=92.9,raw=92.9,web=null,lockList=[],altI=0,curSt=null,playing=false,vol=.6,loaded=false,sample=false;
  var DOWN={},DOWNN=0,onlyOk=true,OKK='rcdial-onlyok';
  try{onlyOk=localStorage.getItem(OKK)!=='0';}catch(e){}
  var touched=false,EXT={},ENT_IT='GO|Luziânia - Águas Lindas de Goiás',near=false,cityOnly=false,nearSet={},nearInfo=null,lastSig='',uf='',city='',tipo='',genre='',q='',tab='freq',shown=48,favs=[];
  var favInfo={},FKEY='rcdial-fav2';
  function readCookie(){try{var m=document.cookie.match(/(?:^|;\s*)rcdialfav=([^;]*)/);return m?decodeURIComponent(m[1]).split(',').filter(Boolean):[];}catch(e){return [];}}
  (function(){
    try{var o=JSON.parse(localStorage.getItem(FKEY)||'null');if(o&&Array.isArray(o.l)){favs=o.l;favInfo=o.i||{};}}catch(e){}
    if(!favs.length){try{var old=JSON.parse(localStorage.getItem('rcdial-fav')||'[]');if(Array.isArray(old))favs=old;}catch(e){}}
    if(!favs.length)favs=readCookie();
  })();
  function saveFavs(){
    try{localStorage.setItem(FKEY,JSON.stringify({l:favs,i:favInfo}));}catch(e){}
    try{document.cookie='rcdialfav='+encodeURIComponent(favs.filter(function(k){return /^\d+$/.test(k);}).slice(0,40).join(','))+';max-age=31536000;path=/;SameSite=Lax';}catch(e){}
  }
  function favKey(s){return s.pid||s.url||s.name;}
  function favIdx(s){for(var i=0;i<favs.length;i++){var k=favs[i];if(k===s.pid||k===s.url||k===s.name)return i;}return -1;}
  function loc(s){return (s.city||(s.uf==='EX'?(s.pais||'Exterior'):'Brasil'))+(s.uf==='EX'?(s.city&&s.pais?' \u00b7 '+s.pais:''):(s.uf?' \u00b7 '+s.uf:''));}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function fmtF(f,b){return b==='FM'?f.toFixed(1).replace('.',','):String(Math.round(f));}
  function fmt(s){return s.tipo==='FM'?fmtF(s.f,'FM')+' MHz':s.tipo==='AM'?s.f+' kHz':'Webradio';}
  function ini(n){var w=n.replace(/^(Web\s)?R[áa]dio\s/i,'').split(/\s+/);return ((w[0]||'R')[0]+(w[1]?w[1][0]:'')).toUpperCase();}
  function skey(b,f){return b==='FM'?Math.round(f*10):Math.round(f/10);}
  function isFav(s){return favIdx(s)>=0;}
  function favStation(k){
    var r=D.filter(function(s){return s.pid===k||s.url===k||s.name===k;})[0];
    if(r)return r;
    var f=favInfo[k];if(!f)return null;
    return{name:f.name,tipo:f.tipo,f:f.f,city:f.city,uf:f.uf,pais:f.pais,genre:f.genre,url:f.url,pid:f.pid,color:gcol(f.genre),id:-1,ck:(f.uf==='DF'?'DF|brasilia':f.uf+'|'+nrm(f.city||''))};
  }
  function match(s){
    if(onlyOk&&DOWNN&&DOWN[s.pid])return false;
    if(s.uf==='EX'&&uf!=='EX'&&!q)return false;
    if(near){if(!nearSet[s.ck])return false;}
    else if(uf==='DF'){if(s.uf!=='DF'&&!(!city&&EXT[s.ck]))return false;}
    else if((uf&&s.uf!==uf)||(city&&s.city!==city))return false;
    return !genre||s.genre===genre;
  }
  /* ---------- onde o dial comeca ---------- */
  var STK='rcdial-start',LSK='rcdial-last',rawStart=false;
  function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function startOk(s){return !!s&&!(onlyOk&&DOWNN&&DOWN[s.pid]);}
  function byPid(p){return p?D.filter(function(x){return x.pid===p;})[0]:null;}
  function startPref(){var c=lsGet(STK);return(c&&c.m)||(lsGet(LSK)?'last':'default');}
  function pickStart(){
    var m=startPref(),c=m==='fixed'?lsGet(STK):m==='last'?lsGet(LSK):null,s=c&&c.pid?byPid(c.pid):null;
    if(startOk(s))return s;
    var fm=D.filter(function(x){return x.tipo==='FM'&&startOk(x);});
    if(!fm.length)return D.filter(startOk)[0]||D[0];
    return fm[0];
  }
  function saveLast(){if(!loaded||sample)return;var s=web||curSt;if(s&&s.pid)lsSet(LSK,{pid:s.pid,name:s.name,f:s.f,tipo:s.tipo});else if(!web&&raw)lsSet(LSK,{raw:raw,band:band});}
  function useData(rows,isSample,partial){
    var keep=loaded?{b:band,r:raw,w:web&&web.url,u:curSt&&curSt.url}:null;
    D=rows.map(function(r){return{name:r[0],tipo:r[1],f:r[2],city:r[3],uf:r[4],genre:r[5],url:r[6],pid:r[7],pais:r[8]||'',pub:r[9]||'',color:gcol(r[5]),ck:(r[4]==='DF'?'DF|brasilia':r[4]+'|'+nrm(r[3]))};});
    function ord(s){return s.tipo==='FM'?s.f:s.tipo==='AM'?1000+s.f:1e9;}
    D.sort(function(a,b){return ord(a)-ord(b)||a.name.localeCompare(b.name,'pt-BR');});
    D.forEach(function(s,i){s.id=i;});
    byKey={FM:{},AM:{}};
    D.forEach(function(s){if(s.tipo==='Webradio')return;var k=skey(s.tipo,s.f);(byKey[s.tipo][k]=byKey[s.tipo][k]||[]).push(s);});
    KEYS.FM=Object.keys(byKey.FM).map(Number).sort(function(a,b){return a-b;});
    KEYS.AM=Object.keys(byKey.AM).map(Number).sort(function(a,b){return a-b;});
    buildReg();
    loaded=true;sample=!!isSample;
    if(!isSample&&!partial){var ch=false;favs=favs.map(function(k,ix){var st=D.filter(function(x){return x.pid===k||x.url===k||x.name===k;})[0];if(st&&st.pid&&k!==st.pid){ch=true;delete favInfo[k];favInfo[st.pid]={name:st.name,tipo:st.tipo,f:st.f,city:st.city,uf:st.uf,pais:st.pais,genre:st.genre,url:st.url,pid:st.pid};return st.pid;}return k;});if(ch)saveFavs();}
    var n=D.length;$('note').textContent=partial?partial:isSample?'Não foi possível carregar as rádios do site agora. Mostrando exemplos.':n.toLocaleString('pt-BR')+' rádios do Radiocol.';
    buildFilters();buildCityList();renderScale();
    lastSig='';scopeSig='';
    if(keep&&touched){
      if(keep.w){var w0=D.filter(function(s){return s.url===keep.w;})[0];if(w0){tuneTo(w0);return;}}
      band=keep.b;[].forEach.call($('band').children,function(x){x.setAttribute('aria-pressed',x.dataset.b===band);});renderScale();setRaw(keep.r);return;
    }
    var s0=pickStart(),lc=startPref()==='last'?lsGet(LSK):null;
    if(lc&&!lc.pid&&lc.raw&&(lc.band==='FM'||lc.band==='AM')&&(!s0||!byPid(lc.pid))){
      if(lc.band!==band){band=lc.band;[].forEach.call($('band').children,function(x){x.setAttribute('aria-pressed',x.dataset.b===band);});renderScale();}
      rawStart=true;setRaw(lc.raw);return;
    }
    if(s0)tuneTo(s0,false);else setRaw(92.9);
  }

  /* ---------- escala ---------- */
  function pos(f,b){var R=RG[b||band];return (f-R.min)/(R.max-R.min);}
  var lastNarrow=null;
  function renderScale(){
    var R=RG[band],h='',i,narrow=$('scale').clientWidth<480,LS=narrow?4:2;lastNarrow=narrow;
    if(band==='FM'){for(i=760;i<=1080;i+=2){var f=i/10,p=pos(f)*100,mj=(i%10===0),md=(i%5===0);h+='<i class="tk'+(mj?' n':md?' m':'')+'" style="left:'+p+'%"></i>';if(mj&&((i/10)%LS===0))h+='<span class="lb" style="left:'+p+'%">'+(i/10)+'</span>';}}
    else{for(i=530;i<=1700;i+=10){var p2=pos(i)*100,mj2=(i%100===0),md2=(i%50===0);h+='<i class="tk'+(mj2?' n':md2?' m':'')+'" style="left:'+p2+'%"></i>';if(mj2&&(i%(narrow?400:200)===0))h+='<span class="lb" style="left:'+p2+'%">'+i+'</span>';}}
    $('ticks').innerHTML=h;
    $('rMin').textContent=R.min;$('rMax').textContent=R.max;$('rMid').textContent=R.unit;
    renderMarks();
  }
  var binsN=0,DENSE=70;
  function binOf(f,B,N){return Math.max(0,Math.min(N-1,Math.floor(pos(f,B)*N)));}
  function renderMarks(){
    var h='',B=band,R=RG[B],ents=[],total=0,narrow=lastNarrow;
    KEYS[B].forEach(function(k){
      var arr=byKey[B][k],f=B==='FM'?k/10:k*10;if(f<R.min||f>R.max)return;
      var m=filtered()?arr.filter(match):arr;if(!m.length)return;
      ents.push({k:k,f:f,n:m.length,s:m[0]});total+=m.length;
    });
    var sw=$('scale').parentNode;
    if(ents.length<=DENSE){
      binsN=0;sw.classList.remove('dense');
      ents.forEach(function(x){h+='<button type="button" class="mk c'+(x.n>4?3:x.n>1?2:1)+'" data-k="'+x.k+'" style="left:'+pos(x.f)*100+'%;--c:'+x.s.color+'" aria-label="'+fmtF(x.f,B)+' '+R.unit+', '+x.n+(x.n>1?' r\u00e1dios':' r\u00e1dio')+'" title="'+fmtF(x.f,B)+' '+R.unit+' \u00b7 '+x.n+(x.n>1?' r\u00e1dios':' r\u00e1dio')+'"></button>';});
    }else{
      var N=B==='FM'?(narrow?80:160):(narrow?58:117),cnt=[],key=[],best=[],mx=1,i;
      for(i=0;i<N;i++){cnt[i]=0;best[i]=0;key[i]=0;}
      ents.forEach(function(x){var b=binOf(x.f,B,N);cnt[b]+=x.n;if(x.n>best[b]||!key[b]){best[b]=x.n;key[b]=x.k;}});
      cnt.forEach(function(c){if(c>mx)mx=c;});
      binsN=N;sw.classList.add('dense');
      var step=(R.max-R.min)/N;
      for(i=0;i<N;i++){if(!cnt[i])continue;
        var t=Math.sqrt(cnt[i]/mx),lv=t<.3?1:t<.55?2:t<.8?3:4,hh=7+Math.round(23*t),a=R.min+i*step,b2=a+step;
        var lab=B==='FM'?a.toFixed(1).replace('.',',')+'\u2013'+b2.toFixed(1).replace('.',','):Math.round(a)+'\u2013'+Math.round(b2);
        h+='<button type="button" class="db l'+lv+'" data-k="'+key[i]+'" data-i="'+i+'" style="left:'+(i/N*100)+'%;width:'+(100/N)+'%;--h:'+hh+'px" aria-label="'+lab+' '+R.unit+', '+cnt[i]+(cnt[i]>1?' r\u00e1dios':' r\u00e1dio')+'" title="'+lab+' '+R.unit+' \u00b7 '+cnt[i]+(cnt[i]>1?' r\u00e1dios':' r\u00e1dio')+'"></button>';
      }
      var lg=$('dens');if(lg)lg.textContent=total.toLocaleString('pt-BR')+' r\u00e1dios nesta faixa';
    }
    $('marks').innerHTML=h;markCur();
  }
  function markCur(){
    var o=$('marks').querySelectorAll('.cur');for(var i=0;i<o.length;i++)o[i].classList.remove('cur');
    if(curSt&&!web&&curSt.tipo===band){
      var e=binsN?$('marks').querySelector('[data-i="'+binOf(curSt.f,band,binsN)+'"]'):$('marks').querySelector('[data-k="'+skey(band,curSt.f)+'"]');
      if(e)e.classList.add('cur');
    }
  }

  /* ---------- sintonia ---------- */
  function filtered(){return !!(uf||city||genre||near||(onlyOk&&DOWNN));}
  function hitsAt(f){var a=byKey[band][skey(band,f)]||[];a=filtered()?a.filter(match):a.slice();if(a.length>1)a.sort(function(x,y){return (x.city||'').localeCompare(y.city||'','pt-BR')||x.name.localeCompare(y.name,'pt-BR');});return a;}
  function setRaw(v){
    var R=RG[band];
    raw=Math.max(R.min,Math.min(R.max,v));
    var fr=Math.round(raw/R.step)*R.step;fr=Math.round(fr*10)/10;
    web=null;
    var hits=hitsAt(fr);
    if(hits.length){if(!curSt||hits.indexOf(curSt)<0)altI=0;lockList=hits;curSt=hits[Math.min(altI,hits.length-1)];freq=fr;}
    else{lockList=[];curSt=null;altI=0;freq=fr;}
    update();
  }
  function setBand(b){
    if(b===band&&!web)return;
    band=b;web=null;if(tipo&&tipo!==b){tipo='';syncTipo();lastSig='';}
    var R=RG[b];raw=b==='FM'?(freq>=76&&freq<=108?freq:92.9):(freq>=530&&freq<=1700?freq:1000);
    [].forEach.call($('band').children,function(x){x.setAttribute('aria-pressed',x.dataset.b===b);});
    curSt=null;renderScale();setRaw(raw);
  }
  function tuneTo(s,play){
    if(!s)return;
    if(!match(s)){uf=s.uf==='EX'?'EX':'';city='';genre='';near=false;buildFilters();renderMarks();renderNear();}
    if(s.tipo==='Webradio'){web=s;curSt=s;lockList=[s];altI=0;}
    else{
      if(s.tipo!==band){band=s.tipo;[].forEach.call($('band').children,function(x){x.setAttribute('aria-pressed',x.dataset.b===band);});renderScale();}
      web=null;raw=s.f;freq=s.f;lockList=hitsAt(s.f);altI=Math.max(0,lockList.indexOf(s));curSt=s;
    }
    if(play!==undefined)playing=play;
    update();
  }

  /* ---------- áudio real (stream da base do robô) ---------- */
  function playErr(e){if(e&&e.name==='AbortError')return;astat='Toque em ouvir novamente';statText();}
  var hls=null,hlsP=null;
  function killHls(){if(hls){try{hls.destroy();}catch(e){}hls=null;}}
  function loadHls(){
    if(window.Hls)return Promise.resolve();
    if(hlsP)return hlsP;
    hlsP=new Promise(function(ok,no){var sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.js';sc.integrity='sha384-OYXwUsBNRex9vwWB4Qxhv5BJQXmysScivKT6Q/AC3xiCOcczxtUcVMrTZ4DbM7M2';sc.crossOrigin='anonymous';sc.onload=ok;sc.onerror=function(){hlsP=null;no();};document.head.appendChild(sc);});
    return hlsP;
  }
  var auP=new Audio(),auN=null,au=auP,auFor=null,auT=0,astat='',shardCache={},auH=[];
  auP.preload='none';
  function auBind(el,ev,fn){el.addEventListener(ev,function(e){if(el===au)fn.call(el,e);});}
  function auOn(ev,fn){auH.push([ev,fn]);auBind(auP,ev,fn);if(auN)auBind(auN,ev,fn);}
  /* 22/12: volume igual entre as radios. O som passa por um ajuste automatico (Web Audio)
     so quando o servidor da radio permite (CORS). Se nao permitir, toca do jeito normal. */
  var NV={on:false,ok:false,fail:false,ctx:null,src:null,an:null,g:null,ug:null,buf:null,u:'',got:false,n:0,pw:0,pk:0,t0:0,sus:0,tk:0,T:.16,bad:{},mem:{}};
  (function(){
    var ua=navigator.userAgent||'',ios=/iP(hone|ad|od)/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
    NV.ok=!ios&&!!(window.AudioContext||window.webkitAudioContext)&&('crossOrigin' in auP);
    try{if(localStorage.getItem('rdVolEq')==='1')NV.on=true;NV.bad=JSON.parse(localStorage.getItem('rdVolBad')||'{}')||{};NV.mem=JSON.parse(localStorage.getItem('rdVolMem')||'{}')||{};}catch(e){}
  })();
  function nvHost(u){var m=/^https?:\/\/([^\/?#]+)/i.exec(u||'');return m?m[1].toLowerCase():'';}
  function nvSave(){try{localStorage.setItem('rdVolBad',JSON.stringify(NV.bad));var k=Object.keys(NV.mem);if(k.length>400)k.slice(0,k.length-400).forEach(function(x){delete NV.mem[x];});localStorage.setItem('rdVolMem',JSON.stringify(NV.mem));}catch(e){}}
  function nvInit(){
    if(NV.src)return true;if(NV.fail)return false;
    try{
      var C=window.AudioContext||window.webkitAudioContext,ctx;
      try{ctx=new C({latencyHint:'playback'});}catch(x){ctx=new C();}
      var el=new Audio();el.crossOrigin='anonymous';el.preload='none';
      var src=ctx.createMediaElementSource(el),an=ctx.createAnalyser(),g=ctx.createGain(),pre=ctx.createGain(),ws=ctx.createWaveShaper(),ug=ctx.createGain();
      var n=2048,cv=new Float32Array(n);
      for(var i=0;i<n;i++){var x=(i/(n-1)*2-1)*2,a=Math.abs(x),y=a<=.75?a:.75+.25*Math.tanh((a-.75)/.25);cv[i]=x<0?-y:y;}
      an.fftSize=2048;pre.gain.value=.5;ws.curve=cv;ws.oversample='2x';g.gain.value=.8;ug.gain.value=vol;
      src.connect(an);src.connect(g);g.connect(pre);pre.connect(ws);ws.connect(ug);ug.connect(ctx.destination);
      NV.ctx=ctx;NV.src=src;NV.an=an;NV.g=g;NV.ug=ug;NV.buf=new Float32Array(an.fftSize);
      auN=el;auH.forEach(function(h){auBind(el,h[0],h[1]);});
      el.addEventListener('playing',function(){if(el===au)NV.got=true;});
      NV.tk=setInterval(nvTick,250);
      return true;
    }catch(e){NV.fail=true;return false;}
  }
  function auVol(){if(au===auN&&NV.ug){auN.volume=1;try{NV.ug.gain.setTargetAtTime(vol,NV.ctx.currentTime,.03);}catch(e){NV.ug.gain.value=vol;}}else au.volume=vol;}
  function nvUse(u,mse){
    var want=auP;
    var casting=auP.remote&&auP.remote.state&&auP.remote.state!=='disconnected';
    if(NV.ok&&NV.on&&!casting&&(mse||!NV.bad[nvHost(u)])&&nvInit())want=auN;
    if(want!==au){try{au.pause();au.removeAttribute('src');au.load();}catch(e){}au=want;}
    NV.u=u;NV.got=false;NV.n=0;NV.pw=0;NV.pk=0;NV.t0=Date.now();NV.sus=0;
    if(au===auN){
      try{if(NV.ctx.state!=='running')NV.ctx.resume().catch(function(){});}catch(e){}
      var m=NV.mem[u],g0=(m>0)?m:.8;
      try{NV.g.gain.cancelScheduledValues(NV.ctx.currentTime);NV.g.gain.setValueAtTime(g0,NV.ctx.currentTime);}catch(e){NV.g.gain.value=g0;}
    }
    auVol();
  }
  function nvPlain(u){
    var old=au;au=auP;
    try{old.pause();old.removeAttribute('src');old.load();}catch(e){}
    auVol();auP.src=u;auP.play().catch(playErr);
  }
  function nvFail(){
    if(au!==auN||auFor===null||NV.got||!NV.u)return false;
    var cs=au.currentSrc||au.src||'';if(/^blob:/i.test(cs))return false;
    NV.bad[nvHost(NV.u)]=1;nvSave();nvPlain(NV.u);return true;
  }
  function nvTick(){
    if(au!==auN||!NV.ctx||auN.paused)return;
    if(NV.ctx.state!=='running'){
      try{NV.ctx.resume().catch(function(){});}catch(e){}
      if(++NV.sus>16&&NV.u){NV.sus=0;nvPlain(NV.u);}
      return;
    }
    NV.sus=0;
    var b=NV.buf,s=0,p=0,i,v;NV.an.getFloatTimeDomainData(b);
    for(i=0;i<b.length;i++){v=b[i];s+=v*v;if(v<0)v=-v;if(v>p)p=v;}
    var r=Math.sqrt(s/b.length);if(r<.004)return;
    var t=(Date.now()-NV.t0)/1000,al=t<6?.3:.04;
    NV.pw=NV.n?NV.pw+(r*r-NV.pw)*al:r*r;NV.n++;
    NV.pk=Math.max(p,NV.pk*(t<6?.97:.998));
    if(NV.n<3)return;
    var gt=NV.T/Math.sqrt(NV.pw);
    gt=Math.min(gt,1.15/Math.max(NV.pk,.05));
    gt=Math.max(.25,Math.min(4,gt));
    try{NV.g.gain.setTargetAtTime(gt,NV.ctx.currentTime,t<6?.35:2.5);}catch(e){NV.g.gain.value=gt;}
    if(NV.n%40===0&&t>10){NV.mem[NV.u]=Math.round(gt*1000)/1000;nvSave();}
  }
  var rtN=0,rtT=0,wdT=0,wdN=0;
  function reviveAudio(){clearTimeout(rtT);if(!playing)return;var w=web||curSt;if(!w)return;auFor=null;astat='Reconectando\u2026';wdN=0;syncAudio();}
  function schedRetry(){clearTimeout(rtT);if(!playing)return;var d=Math.min(30000,2000*Math.pow(2,rtN++));rtT=setTimeout(function(){if(navigator.onLine===false){schedRetry();return;}reviveAudio();},d);}
  auOn('playing',function(){astat='No ar';rtN=0;statText();saveLast();});
  auOn('waiting',function(){astat='Carregando…';statText();});
  auOn('error',function(){if(nvFail())return;if(auFor!==null){astat=navigator.onLine===false?'Sem internet':'\u00c1udio indispon\u00edvel aqui';statText();schedRetry();}});
  auOn('stalled',function(){schedRetry();});
  auOn('ended',function(){if(auFor!==null)schedRetry();});
  window.addEventListener('online',function(){rtN=0;reviveAudio();});
  window.addEventListener('offline',function(){if(playing&&(web||curSt)){astat='Sem internet';statText();}});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&playing&&(web||curSt)&&navigator.onLine!==false&&(au.paused||au.ended||astat!=='No ar'))reviveAudio();});
  var wdLast=-1;
  setInterval(function(){
    if(!playing||!(web||curSt)||navigator.onLine===false){wdLast=-1;return;}
    if(auFor!==null&&!au.paused&&astat==='No ar'){if(au.currentTime===wdLast){if(++wdN>=2){wdN=0;reviveAudio();}}else wdN=0;wdLast=au.currentTime;}
    else if(auFor!==null&&(astat==='Carregando\u2026'||astat==='Sem internet'||astat==='\u00c1udio indispon\u00edvel aqui'||au.ended)){if(++wdN>=3){wdN=0;reviveAudio();}}
  },5000);
  auOn('playing',function(){wdN=0;});
  function shardOf(p){var h=0;for(var i=0;i<p.length;i++)h=(Math.imul(h,31)+p.charCodeAt(i))>>>0;return ('0'+(h%SHARDS)).slice(-2);}
  function getStream(pid){
    if(!pid)return Promise.resolve(null);
    var sh=shardOf(pid);
    if(!shardCache[sh])shardCache[sh]=fetch(SHARD_BASE+sh+'.json').then(function(r){if(!r.ok){delete shardCache[sh];return {};}return r.json();}).catch(function(){delete shardCache[sh];return {};});
    return shardCache[sh].then(function(m){var e=m[pid];return e&&e.u?e.u:null;});
  }
  function statText(){
    var locked=!!curSt;
    $('lStat').textContent=!loaded?'Carregando…':!locked?(playing?'Procurando…':'Sem sinal'):playing?(astat||'Conectando…'):'Sintonizado';
    $('ledPlay').classList.toggle('on',playing&&locked&&astat==='No ar');
  }
  function syncAudio(){
    var want=(playing&&(web||curSt))?(web||curSt):null;
    try{
      if(AC&&ng)ng.gain.value=(playing&&!want)?.07*vol:0;
      if(playing&&!want&&!AC)noise();
    }catch(e){}
    auVol();
    if(!want){clearTimeout(auT);if(auFor!==null){au.pause();auFor=null;killHls();}astat='';return;}
    if(auFor===want.id){if(au.paused&&astat!=='Áudio indisponível aqui'&&astat!=='Abra a página para ouvir')au.play().catch(function(){});return;}
    auFor=want.id;astat='Conectando…';au.pause();killHls();clearTimeout(auT);
    auT=setTimeout(function(){
      var s=want;
      getStream(s.pid).then(function(u){
        if(auFor!==s.id)return;
        if(!u){astat='Abra a página para ouvir';statText();return;}
        if(/^http:/i.test(u)&&location.protocol==='https:'){astat='Abra a página para ouvir';statText();return;}
        var m3=/\.m3u8(\?|#|$)/i.test(u),nat=!!au.canPlayType('application/vnd.apple.mpegurl');
        function playNative(){killHls();nvUse(u,false);au.src=u;au.play().catch(playErr);}
        function giveUp(){if(nat)playNative();else{astat='\u00c1udio indispon\u00edvel aqui';statText();schedRetry();}}
        if(m3){
          loadHls().then(function(){
            if(auFor!==s.id)return;
            if(window.Hls&&window.Hls.isSupported()){
              killHls();nvUse(u,true);hls=new window.Hls();
              hls.on(window.Hls.Events.ERROR,function(ev,d){if(d&&d.fatal&&auFor===s.id){giveUp();}});
              hls.on(window.Hls.Events.MANIFEST_PARSED,function(){au.play().catch(playErr);});
              hls.loadSource(u);hls.attachMedia(au);
            }else if(nat)playNative();
            else{astat='Abra a p\u00e1gina para ouvir';statText();}
          },function(){if(nat)playNative();else{astat='Abra a p\u00e1gina para ouvir';statText();}});
          return;
        }
        playNative();
      });
    },120);
    statText();
  }
  var AC=null,ng=null;
  function noise(){
    try{
      var C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();
      var len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
      var src=AC.createBufferSource();src.buffer=buf;src.loop=true;
      var bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=.4;
      ng=AC.createGain();ng.gain.value=.07*vol;src.connect(bp);bp.connect(ng);ng.connect(AC.destination);src.start();
      if(AC.state==='suspended')AC.resume();
    }catch(e){}
  }

  /* ---------- visor ---------- */
  /* ---------- avalia\u00e7\u00e3o (5 estrelas) ---------- */
  var RATE_API='https://script.google.com/macros/s/AKfycbwZeUZNUYCP8l6_UvpkI4qafNoQE0U6z8XGVrDGqyysyP9NS5lXqNqLTN8tnLUW5oSJMg/exec',RK='rcdial-rate',RAG='rcdial-rag',mine={},agg={},rv=0,uid='';
  try{mine=JSON.parse(localStorage.getItem(RK)||'{}')||{};}catch(e){mine={};}
  try{uid=localStorage.getItem('rcdial-uid')||'';if(!uid){uid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'u'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('rcdial-uid',uid);}}catch(e){uid='u'+Math.random().toString(36).slice(2)+Date.now().toString(36);}
  function fmtN(n){return (Math.round(n*10)/10).toFixed(1).replace('.',',');}
  function score(s){var id=s&&s.pid;if(!id)return null;var a=agg[id];if(a&&a[1]>0)return a;if(mine[id])return[mine[id],1];return null;}
  function wscore(a){return (a[0]*a[1]+3.6*3)/(a[1]+3);}
  function loadAgg(force){
    if(!RATE_API)return;
    try{var c=JSON.parse(localStorage.getItem(RAG)||'null');if(c&&!force&&Date.now()-c.t<20*60000){agg=c.r||{};rv++;return;}}catch(e){}
    fetch(RATE_API+'?a=agg').then(function(r){return r.json();}).then(function(j){agg=(j&&j.r)||{};try{localStorage.setItem(RAG,JSON.stringify({t:Date.now(),r:agg}));}catch(e){}rv++;lastSig='';renderRate(curSt);renderGrid();}).catch(function(){});
  }
  function renderRate(st){
    var box=$('rate');if(!box)return;
    if(!st||!st.pid){box.hidden=true;return;}
    var my=mine[st.pid]||0,sc=score(st),show=my||(sc?Math.round(sc[0]):0),h='';
    for(var i=1;i<=5;i++)h+='<button type="button" class="rs'+(i<=show?(my?' on':' avg'):'')+'" data-s="'+i+'" role="radio" aria-checked="'+(i===my)+'" aria-label="'+i+(i>1?' estrelas':' estrela')+'">\u2605</button>';
    h+='<span class="rt">'+(sc?'<b>'+fmtN(sc[0])+'</b> \u00b7 '+sc[1]+(sc[1]>1?' votos':' voto'):'Seja o primeiro a avaliar')+(my?' \u00b7 sua nota: '+my:'')+'</span>';
    box.innerHTML=h;box.hidden=false;
  }
  function vote(st,n){
    if(!st||!st.pid)return;var id=st.pid,prev=mine[id]||0,a=agg[id];
    var now=Date.now(),RT='rcdial_rt',tm={},lg=[];
    try{tm=JSON.parse(localStorage.getItem(RT)||'{}')||{};}catch(e){}
    lg=(tm._l||[]).filter(function(t){return now-t<36e5;});
    if(tm[id]&&now-tm[id]<864e5){var hh=Math.ceil((864e5-(now-tm[id]))/36e5);$('qmsg').textContent='Voc\u00ea j\u00e1 avaliou esta r\u00e1dio. Nova avalia\u00e7\u00e3o em cerca de '+hh+(hh>1?' horas.':' hora.');return;}
    if(lg.length>=10){$('qmsg').textContent='Muitas avalia\u00e7\u00f5es em pouco tempo. Tente novamente mais tarde.';return;}
    tm[id]=now;lg.push(now);tm._l=lg;
    for(var kk in tm){if(kk!=='_l'&&now-tm[kk]>864e5)delete tm[kk];}
    try{localStorage.setItem(RT,JSON.stringify(tm));}catch(e){}
    $('qmsg').textContent='Obrigado pela sua avalia\u00e7\u00e3o!';
    if(!n){delete mine[id];if(RATE_API&&a&&a[1]>0&&prev){var c0=a[1]-1;agg[id]=c0>0?[(a[0]*a[1]-prev)/c0,c0]:[0,0];}}else mine[id]=n;try{localStorage.setItem(RK,JSON.stringify(mine));}catch(e){}if(n){try{var ri=JSON.parse(localStorage.getItem('rcx-rated')||'{}')||{};ri[id]={name:st.name,url:st.url,city:st.city,uf:st.uf,pais:st.pais};localStorage.setItem('rcx-rated',JSON.stringify(ri));}catch(e){}}
    if(RATE_API&&n){
      if(a&&a[1]>0){var sum=a[0]*a[1]-prev+n,c=a[1]+(prev?0:1);agg[id]=[sum/c,c];}else agg[id]=[n,1];
      try{fetch(RATE_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a:'vote',id:id,s:n,u:uid,n:String(st.name||'').slice(0,120),h:String(st.url||'').replace(/^https?:\/\/[^\/]+/,'').slice(0,200)}),keepalive:true}).then(function(){setTimeout(function(){loadAgg(true);},1500);}).catch(function(){});}catch(e){}
    }
    rv++;lastSig='';renderRate(st);renderGrid();
  }
  loadAgg();
  function update(){
    if(touched||playing)saveLast();
    var R=RG[band],locked=!!curSt,st=web||curSt,scr=$('screen');
    scr.classList.toggle('isweb',!!web);
    scr.classList.toggle('locked',locked);
    scr.classList.toggle('static',!locked);
    scr.classList.toggle('playing',playing&&astat==='No ar');
    $('radio').classList.toggle('playing',playing&&astat==='No ar');
    $('radio').classList.toggle('locked',locked);
    $('needle').style.left=(web?50:pos(freq)*100)+'%';
    $('lBand').textContent=web?'WEB':band;
    $('lFreq').textContent=web?'WEB':fmtF(freq,band);
    $('lUnit').textContent=web?'':R.unit;
    if(st){
      $('lName').textContent=st.name;
      var home=city&&st.city&&st.ck===(uf==='DF'?'DF|brasilia':uf+'|'+nrm(city));
      if(home)$('lMeta').innerHTML='<b class="homec"><i></i>'+esc(st.city)+'</b>'+(st.uf==='EX'?(st.pais?' · '+esc(st.pais):''):(st.uf?' · '+esc(st.uf):''));
      else $('lMeta').textContent=loc(st);
      var ch='<span class="chip g" style="--c:'+gcol(st.genre)+'">'+esc(st.genre)+'</span>';
      if(st.url&&st.url!=='#')ch+='<a class="chip" href="'+esc(st.url)+'">Abrir página ↗</a>';
      if(lockList.length>1&&!web)ch+='<button type="button" class="chip alt">'+(altI+1)+'/'+lockList.length+' nesta frequência ▸</button>';
      $('lChips').innerHTML=ch;renderRate(st);
    }
    $('lScope').textContent=scopeText();
    [].forEach.call($('band').children,function(x){x.setAttribute('aria-pressed',x.dataset.b==='WEB'?!!web:(!web&&x.dataset.b===band));});
    if(web){var wl2=webList(),wi=wl2.indexOf(web)+1;$('webmsg').innerHTML='<span class="wn"><b>'+wi+'</b> / '+wl2.length+'</span><span class="wc">'+esc(web.city||'Webradio')+(web.uf&&web.uf!=='EX'?' \u00b7 '+esc(web.uf):'')+'</span><span class="wh">Player digital \u00b7 use \u00ab \u00bb para navegar por cidade e nome</span>';}
    var rg=!web&&(city||near);$('fine-').setAttribute('aria-label',rg?'R\u00e1dio anterior da regi\u00e3o':'Sintonia fina, diminuir');$('fine+').setAttribute('aria-label',rg?'Pr\u00f3xima r\u00e1dio da regi\u00e3o':'Sintonia fina, aumentar');$('fine-').title=rg?'Rádio anterior (cidades vizinhas)':'Sintonia fina −';$('fine+').title=rg?'Próxima rádio (cidades vizinhas)':'Sintonia fina +';
    var near=0;
    if(!web&&!locked&&KEYS[band].length){var k0=skey(band,raw),ks=KEYS[band],lo=0,hi=ks.length-1;while(lo<hi){var mid=(lo+hi)>>1;if(ks[mid]<k0)lo=mid+1;else hi=mid;}var dd=Math.min(Math.abs(ks[lo]-k0),lo>0?Math.abs(ks[lo-1]-k0):1e9);near=dd;}
    var lv=web||locked?5:Math.max(0,Math.min(4,4-near));
    [].forEach.call($('sig').children,function(el,i){el.classList.toggle('on',i<lv);});
    statText();
    $('ledLock').classList.toggle('on',locked);
    $('ledSt').classList.toggle('on',locked&&!web&&band==='FM');
    var p=web?.5:pos(freq);
    $('kRot').style.transform='rotate('+(p*900-450)+'deg)';
    var kn=$('knob');kn.setAttribute('aria-valuenow',Math.round(p*100));kn.setAttribute('aria-valuetext',web?'Webradio':fmtF(freq,band)+' '+R.unit);
    $('play').setAttribute('aria-pressed',playing);$('play').setAttribute('aria-label',playing?'Pausar':'Ouvir');
    $('icoPlay').innerHTML=playing?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>';
    $('save').style.color=st&&isFav(st)?'#fbbf24':'';
    markCur();renderPresets();renderGrid();syncAudio();msUpdate();flUpdate();if(svOn)svFill();
  }

  /* ---------- presets ---------- */
  function renderPresets(){
    var h='';
    for(var i=0;i<6;i++){var s=favs[i]?favStation(favs[i]):null;
      if(s)h+='<button type="button" class="pre'+(curSt===s?' act':'')+'" data-n="'+i+'"><small>P'+(i+1)+'</small><b>'+(s.tipo==='Webradio'?'WEB':fmtF(s.f,s.tipo))+'</b><em>'+esc(s.name.replace(/^(Web\s)?R[áa]dio\s/i,''))+'</em></button>';
      else h+='<button type="button" class="pre empty" data-n="'+i+'" disabled><small>P'+(i+1)+'</small><b>—</b><em>vazio</em></button>';}
    var el=$('presets'),sig=h;if(el.getAttribute('data-s')!==sig){el.innerHTML=h;el.setAttribute('data-s',sig);}
  }
  function toggleFav(s){if(!s)return;var i=favIdx(s);if(i>=0){delete favInfo[favs[i]];favs.splice(i,1);}else{var k=favKey(s);favs.push(k);favInfo[k]={name:s.name,tipo:s.tipo,f:s.f,city:s.city,uf:s.uf,pais:s.pais,genre:s.genre,url:s.url,pid:s.pid};}saveFavs();lastSig='';update();}

  /* ---------- filtros e lista ---------- */
  function buildFilters(){
    var ufs=[],cs=[],gs=[];
    D.forEach(function(s){if(s.uf&&ufs.indexOf(s.uf)<0)ufs.push(s.uf);if(uf&&s.uf===uf&&s.city&&cs.indexOf(s.city)<0)cs.push(s.city);if(gs.indexOf(s.genre)<0)gs.push(s.genre);});
    ufs=ufs.filter(function(u){return u!=='EX';}).sort();if(D.some(function(s){return s.uf==='EX';}))ufs.push('EX');cs.sort(function(a,b){return a.localeCompare(b,'pt-BR');});
    gs.sort(function(a,b){return a.localeCompare(b,'pt-BR');});
    $('fUf').innerHTML='<option value="">Todo o Brasil</option>'+ufs.map(function(u){return '<option value="'+u+'"'+(u===uf?' selected':'')+'>'+(u==='EX'?'Exterior \u2013 R\u00e1dios estrangeiras':u+' \u2013 '+esc(UFN[u]||u))+'</option>';}).join('');
    if(cs.indexOf(city)<0)city='';
    $('fCid').disabled=!uf;
    $('fCid').innerHTML=uf?'<option value="">Todas as cidades</option>'+cs.map(function(c){return '<option'+(c===city?' selected':'')+'>'+esc(c)+'</option>';}).join(''):'<option value="">Escolha um estado</option>';
    $('fGen').innerHTML='<option value="">Todos os g\u00eaneros</option>'+gs.map(function(g){return '<option value="'+esc(g)+'"'+(g===genre?' selected':'')+'>'+esc(g)+'</option>';}).join('');
    syncTipo();syncTools();
  }
  function syncTools(){var b=$('cityTg');if(!city){b.hidden=true;return;}b.hidden=false;b.textContent=near?'S\u00f3 '+city:'Incluir vizinhas';}
  function syncTipo(){[].forEach.call($('tseg').children,function(x){x.setAttribute('aria-pressed',x.dataset.t===tipo);});}
  var cityIdx=[];
  function buildCityList(){
    var seen={},h='';cityIdx=[];
    D.forEach(function(s){if(!s.city||!s.uf)return;var k=s.city+'|'+s.uf;if(seen[k])return;seen[k]=1;cityIdx.push({c:s.city,u:s.uf,l:s.uf==='EX'?(s.pais||'Exterior'):s.uf,n:nrm(s.city)});});
    cityIdx.sort(function(a,b){return a.c.localeCompare(b.c,'pt-BR');});
    cityIdx.forEach(function(x){h+='<option value="'+esc(x.c)+' \u00b7 '+esc(x.l)+'"></option>';});
    $('cl').innerHTML=h;
  }
  function pickCity(text){
    var t=String(text||'').trim();if(!t)return false;
    function find(nn,u){var i,x,best=null;
      for(i=0;i<cityIdx.length&&!best;i++){x=cityIdx[i];if(x.n===nn&&(!u||x.u===u))best=x;}
      for(i=0;i<cityIdx.length&&!best;i++){x=cityIdx[i];if(x.n.indexOf(nn)===0&&(!u||x.u===u))best=x;}
      for(i=0;i<cityIdx.length&&!best;i++){x=cityIdx[i];if(x.n.indexOf(nn)>=0&&(!u||x.u===u))best=x;}
      return best;}
    var n0=nrm(t).replace(/\s+/g,' ').trim(),best=null;for(var ei=0;ei<cityIdx.length&&!best;ei++){var ex=cityIdx[ei];if(nrm(ex.c+' \u00b7 '+ex.l)===n0)best=ex;}
    var m=n0.match(/^(.*?)\s*(?:[·\-–,\/]|\s)\s*([a-z]{2})$/);
    if(!best&&m&&UFN[m[2].toUpperCase()])best=find(m[1].trim(),m[2].toUpperCase());
    if(!best)best=find(n0,'');
    if(!best){$('qmsg').textContent='Cidade não encontrada. Confira o nome.';return false;}
    uf=best.u;city=best.c;near=false;cityOnly=false;buildFilters();applyRegion(true);$('fcs').value='';sugHide();$('qmsg').textContent='Mostrando '+best.c+' · '+best.l+'.';return true;
  }
  var sugL=[],sugI=-1;
  function sugHide(){var u=$('sug');u.hidden=true;u.innerHTML='';sugL=[];sugI=-1;$('fcs').setAttribute('aria-expanded','false');}
  function sugShow(){
    var v=nrm($('fcs').value).replace(/\s+/g,' ').trim();
    if(v.length<2){sugHide();return;}
    var a=[],b=[],vn=v.replace(/\s*(?:[·\-–,\/]|\s)\s*[a-z]{2}$/,function(mm,off){return v.slice(0,off).length>=2?'':mm;});
    cityIdx.forEach(function(x){var k=x.n+' '+nrm(x.l);if(x.n.indexOf(vn)===0||x.n.indexOf(v)===0)a.push(x);else if(x.n.indexOf(vn)>0||k.indexOf(v)>=0)b.push(x);});
    sugL=a.concat(b).slice(0,8);sugI=-1;
    var ul=$('sug');
    if(!sugL.length){sugHide();return;}
    ul.innerHTML=sugL.map(function(x,i){return '<li role="option" data-i="'+i+'">'+esc(x.c)+'<small>· '+esc(x.l)+'</small></li>';}).join('');
    ul.hidden=false;$('fcs').setAttribute('aria-expanded','true');
  }
  function sugMark(){[].forEach.call($('sug').children,function(li,i){li.classList.toggle('on',i===sugI);});}
  /* primeira emissora da sele\u00e7\u00e3o (D j\u00e1 est\u00e1 em ordem: FM, AM, web) */
  var REG=null,REGS=null;
  function buildReg(){
    if(REG)return;REG={};REGS={im:{},it:{}};
    DTB.forEach(function(u){var f=u[0];u[1].forEach(function(it){var itk=f+'|'+it[0];REGS.it[itk]={name:it[0],c:[]};it[1].forEach(function(im){var imk=f+'|'+im[0];REGS.im[imk]={name:im[0],c:[]};im[1].forEach(function(m){var ck=f+'|'+nrm(m);REG[ck]={im:imk,it:itk};REGS.im[imk].c.push(ck);REGS.it[itk].c.push(ck);});});});});
    if(REGS.it[ENT_IT])REGS.it[ENT_IT].c.forEach(function(k){EXT[k]=1;});
  }
  function enterNear(quiet){
    buildReg();
    var df=uf==='DF',base=df?'DF|brasilia':uf+'|'+nrm(city),info=REG[base];
    if(!info){if(!quiet)$('qmsg').textContent='N\u00e3o encontrei a regi\u00e3o de '+city+'.';return false;}
    var lv=df?['it']:['im','it'];
    for(var i=0;i<lv.length;i++){
      var R=REGS[lv[i]][info[lv[i]]],set={},n=0,label='';
      R.c.forEach(function(k){set[k]=1;});
      if(df){Object.keys(EXT).forEach(function(k){set[k]=1;});label='Distrito Federal + entorno goiano (Luzi\u00e2nia \u2013 \u00c1guas Lindas)';}
      else if(info.it===ENT_IT){set['DF|brasilia']=1;label=lv[i]==='im'?'Regi\u00e3o Imediata de '+R.name+' + Distrito Federal':'Entorno do DF (Luzi\u00e2nia \u2013 \u00c1guas Lindas) + Distrito Federal';}
      D.forEach(function(s){if(s.tipo!=='Webradio'&&set[s.ck]&&s.ck!==base)n++;});
      if(n>0){near=true;nearSet=set;nearInfo={lv:lv[i],name:R.name,n:n,label:label};return true;}
    }
    if(!quiet)$('qmsg').textContent='Nenhuma outra cidade da regi\u00e3o de '+city+' tem r\u00e1dio cadastrada.';
    return false;
  }
  function renderNear(){
    var nb=$('nearBox');syncTools();
    if(!near||!nearInfo){nb.hidden=true;nb.innerHTML='';return;}
    nb.hidden=false;
    nb.innerHTML='<span>Incluindo cidades vizinhas: '+esc(city)+' e Regi\u00e3o ('+nearInfo.n+' r\u00e1dios em outras cidades)</span><button type="button" class="nearoff">S\u00f3 '+esc(city)+'</button>';
  }
  function nbStep(dir){
    if(!web&&city&&!near){
      cityOnly=false;if(!enterNear())return;
      shown=48;lastSig='';scopeSig='';renderMarks();renderNear();
    }
    if(web||near){seek(dir);return;}
    var R=RG[band];setRaw(Math.round(raw/R.step)*R.step+dir*R.step);
  }
  function goFirst(){
    var c=D.filter(function(s){return match(s)&&(!tipo||s.tipo===tipo);});
    if(!c.length){setRaw(raw);return;}
    if(near&&city){var bk=uf==='DF'?'DF|brasilia':uf+'|'+nrm(city),own=c.filter(function(s){return s.ck===bk;});if(own.length)c=own;}
    if(tipo==='Webradio')c=webList();
    tuneTo(c[0]);
  }
  function applyRegion(go){
    if(city&&!near&&!cityOnly&&!web)enterNear(true);
    shown=48;lastSig='';scopeSig='';buildFilters();renderMarks();renderNear();
    if(go)goFirst();else if(web){update();}else setRaw(raw);
  }
  var scopeSig='',scopeTxt='';
  function scopeText(){
    var sg=[uf,city,genre,band,web?1:0,D.length,onlyOk&&DOWNN?1:0,near?nearInfo.name:''].join('|');
    if(sg===scopeSig)return scopeTxt;scopeSig=sg;
    var n=0;D.forEach(function(s){if(match(s)&&(web?s.tipo==='Webradio':s.tipo===band))n++;});
    var w=near?city+' e Regi\u00e3o':city?(uf==='DF'?(city==='Bras\u00edlia'?'S\u00f3 r\u00e1dios de Bras\u00edlia (DF)':'S\u00f3 r\u00e1dios do Distrito Federal'):'S\u00f3 r\u00e1dios de '+city):uf==='EX'?'Exterior \u00b7 r\u00e1dios estrangeiras':uf?'Estado: '+(UFN[uf]||uf)+' ('+uf+')':'Todo o Brasil';
    if(uf==='DF'&&!near&&!city)w+=' + entorno goiano';
    if(genre)w+=' \u00b7 '+genre;
    scopeTxt=w+' \u00b7 '+n.toLocaleString('pt-BR')+(n===1?' r\u00e1dio ':' r\u00e1dios ')+(web?'web':band);
    return scopeTxt;
  }
  function listAll(){
    var nq=nrm(q);
    return D.filter(function(s){return match(s)&&(!tipo||s.tipo===tipo)&&(!nq||nrm(s.name+' '+s.city+' '+(s.pais||'')).indexOf(nq)>=0);});
  }
  function currentList(){
    if(tab==='freq')return web?[web]:lockList;
    if(tab==='fav'){var nq2=nrm(q);return favs.map(favStation).filter(function(s){return s&&s.id>=0&&(!nq2||nrm(s.name+' '+(s.city||'')).indexOf(nq2)>=0);});}
    if(tab==='top'){return listAll().filter(function(x){return score(x);}).sort(function(a,b){var sa=score(a),sb=score(b);return wscore(sb)-wscore(sa)||sb[1]-sa[1]||a.name.localeCompare(b.name,'pt-BR');});}
    return listAll();
  }
  var STAR='<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="FILL"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  function renderGrid(){
    var sig=[tab,rv,onlyOk&&DOWNN?1:0,curSt?curSt.id:'',web?1:0,band,lockList.length,uf,city,tipo,genre,q,shown,favs.join(','),loaded].join('|');
    if(sig===lastSig)return;lastSig=sig;
    var l=currentList(),h='',vis=l.slice(0,shown);
    vis.forEach(function(s,ix){
      var f=isFav(s),sr=score(s);
      h+='<article class="rc'+(curSt===s?' cur':'')+'" style="--c:'+s.color+'"><div class="av" aria-hidden="true">'+(tab==='top'?'<span class="rk">'+(ix+1)+'\u00ba</span>':ini(s.name))+'</div><div class="in"><strong>'+(s.url&&s.url!=='#'?'<a class="nm" href="'+esc(s.url)+'" data-go="'+s.id+'">'+esc(s.name)+'</a>':esc(s.name))+'</strong><div class="m">'+esc(loc(s))+'</div><div class="pills"><span class="pill">'+(s.tipo==='Webradio'?'Webradio':fmt(s))+'</span>'+(sr?'<span class="pill st" title="'+sr[1]+(sr[1]>1?' votos':' voto')+'">\u2605 '+fmtN(sr[0])+' <small>('+sr[1]+')</small></span>':'')+(s.city?'<button type="button" class="pill o" data-c="'+esc(s.city)+'" data-u="'+s.uf+'">'+esc(s.city)+'</button>':'')+'<button type="button" class="pill o" data-gn="'+esc(s.genre)+'">'+esc(s.genre)+'</button></div></div>'
       +'<button type="button" class="heart" data-fav="'+s.id+'" aria-pressed="'+f+'" aria-label="'+(f?'Remover dos presets':'Guardar nos presets')+'">'+STAR.replace('FILL',f?'currentColor':'none')+'</button>'
       +'<button type="button" class="go" data-go="'+s.id+'" aria-label="Sintonizar '+esc(s.name)+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button></article>';});
    var empty=tab==='freq'?(loaded?'Sem rádio nesta frequência. Gire o dial até uma marca colorida.':'Carregando…'):tab==='fav'?'Você ainda não guardou rádios. Use o coração.':tab==='top'?'Ainda não há rádios avaliadas aqui. Sintonize uma rádio e dê de 1 a 5 estrelas.':'Nenhuma rádio com esses filtros.';
    $('grid').innerHTML=h||'<div class="none">'+empty+'</div>';
    $('more').hidden=l.length<=shown;
    $('count').textContent=l.length.toLocaleString('pt-BR')+(l.length===1?' rádio':' rádios');
    $('nFreq').textContent=lockList.length&&!web?lockList.length:'';
    $('nFav').textContent=favs.length?favs.length:'';
    renderMine();
  }
  /* 28/12: Minhas rádios e Mais votadas, sempre visiveis abaixo do dial */
  function mcCard(s,key,v){
    var rk=score(s),fq=s.tipo==='Webradio'?'<small>WEB</small>WEB':'<small>'+s.tipo+'</small>'+fmtF(s.f,s.tipo);
    return '<button type="button" class="mc'+(curSt===s?' cur':'')+'" style="--c:'+s.color+'" '+key+'="'+v+'" aria-label="Ouvir '+esc(s.name)+'"><span class="mf">'+fq+'</span><span class="mt"><b>'+esc(s.name)+'</b><em>'+(rk?'<i>\u2605 '+rk[0].toFixed(1).replace('.',',')+'</i> \u00b7 ':'')+esc(loc(s))+'</em></span></button>';
  }
  function renderMine(){
    var fl=favs.map(favStation).filter(Boolean),h='';
    fl.forEach(function(s,i){h+=mcCard(s,'data-k',i);});
    $('mnFavRow').innerHTML=h||'<div class="mn-empty">Toque no \u2665 de uma r\u00e1dio ou em \u201cGuardar\u201d no dial para ela ficar aqui, sempre \u00e0 mão. Fica salva neste aparelho.</div>';
    $('mnFavN').textContent=fl.length||'';$('mnFavAll').hidden=fl.length<4;
    var tp=D.filter(function(x){return score(x);}).sort(function(a,b){var sa=score(a),sb=score(b);return wscore(sb)-wscore(sa)||sb[1]-sa[1]||a.name.localeCompare(b.name,'pt-BR');}),th='';
    tp.slice(0,12).forEach(function(s){th+=mcCard(s,'data-t',s.id);});
    $('mnTopRow').innerHTML=th||'<div class="mn-empty">Ainda n\u00e3o h\u00e1 r\u00e1dios avaliadas. Sintonize uma e d\u00ea de 1 a 5 estrelas.</div>';
    $('mnTopAll').hidden=tp.length<4;
  }
  function mcGo(s){if(!s)return;if(s.id<0){var r2=D.filter(function(x){return x.name===s.name&&x.uf===s.uf;})[0];if(r2)s=r2;}tuneTo(s,true);var r=$('radio').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('radio').scrollIntoView({behavior:'smooth',block:'center'});}
  $('mine').addEventListener('click',function(e){
    var b=e.target.closest('.mc');
    if(b){if(b.dataset.k!==undefined)mcGo(favStation(favs[+b.dataset.k]));else mcGo(D[+b.dataset.t]);return;}
  });
  $('mnFavAll').addEventListener('click',function(){setTab('fav');$('lista').scrollIntoView({behavior:'smooth',block:'start'});});
  $('mnTopAll').addEventListener('click',function(){setTab('top');$('lista').scrollIntoView({behavior:'smooth',block:'start'});});
  function setTab(t){tab=t;shown=48;['Freq','All','Fav','Top'].forEach(function(n){$('t'+n).setAttribute('aria-selected',('t'+n)===('t'+t.charAt(0).toUpperCase()+t.slice(1)));});lastSig='';renderGrid();}
  function refilter(){shown=48;lastSig='';renderMarks();renderGrid();}

  /* ---------- interação: escala ---------- */
  var sc=$('scale'),dragging=false;
  function xToRaw(cx){var r=sc.getBoundingClientRect(),R=RG[band],p=Math.max(0,Math.min(1,(cx-r.left)/r.width));return R.min+p*(R.max-R.min);}
  sc.addEventListener('pointerdown',function(e){
    if(e.target.closest('.mk,.db'))return;
    dragging=true;sc.classList.add('dragging');try{sc.setPointerCapture(e.pointerId);}catch(x){}
    setRaw(xToRaw(e.clientX));
  });
  sc.addEventListener('pointermove',function(e){if(dragging)setRaw(xToRaw(e.clientX));});
  function endDrag(){dragging=false;sc.classList.remove('dragging');}
  sc.addEventListener('pointerup',endDrag);sc.addEventListener('pointercancel',endDrag);
  $('marks').addEventListener('click',function(e){var b=e.target.closest('.mk,.db');if(!b)return;var k=+b.dataset.k;setRaw(band==='FM'?k/10:k*10);});

  /* botão de sintonia (gira) */
  var kn=$('knob'),kAng=null;
  function angOf(el,e){var r=el.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;}
  var kX=0,kY=0,kArm=false,kDown=false;
  kn.addEventListener('pointerdown',function(e){kDown=true;kArm=false;kX=e.clientX;kY=e.clientY;kAng=null;try{kn.setPointerCapture(e.pointerId);}catch(x){}if(e.pointerType!=='touch')e.preventDefault();});
  kn.addEventListener('pointermove',function(e){
    if(!kDown)return;
    if(!kArm){var dx=e.clientX-kX,dy=e.clientY-kY,dist=Math.sqrt(dx*dx+dy*dy);if(dist<12)return;if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)*1.3){kDown=false;return;}kArm=true;kAng=angOf(kn,e);sc.classList.add('dragging');return;}
    var a=angOf(kn,e),d=a-kAng;if(d>180)d-=360;if(d<-180)d+=360;kAng=a;
    var R=RG[band];setRaw(raw+d/900*(R.max-R.min));
  });
  function kEnd(){kAng=null;kDown=false;kArm=false;sc.classList.remove('dragging');}
  kn.addEventListener('pointerup',kEnd);kn.addEventListener('pointercancel',kEnd);
  kn.addEventListener('wheel',function(e){e.preventDefault();var R=RG[band];setRaw(raw+(e.deltaY>0?1:-1)*R.step*(e.shiftKey?5:1));},{passive:false});
  kn.addEventListener('keydown',function(e){var R=RG[band],k=e.key,m=e.shiftKey?5:1;
    if(k==='ArrowRight'||k==='ArrowUp'){e.preventDefault();setRaw(Math.round(raw/R.step)*R.step+R.step*m);}
    else if(k==='ArrowLeft'||k==='ArrowDown'){e.preventDefault();setRaw(Math.round(raw/R.step)*R.step-R.step*m);}
    else if(k==='PageUp'){e.preventDefault();seek(1);}else if(k==='PageDown'){e.preventDefault();seek(-1);}});
  /* volume */
  var vo=$('vol'),vA=null;
  function setVol(v){vol=Math.max(0,Math.min(1,v));$('vRot').style.transform='rotate('+(vol*270-135)+'deg)';vo.setAttribute('aria-valuenow',Math.round(vol*100));auVol();if(ng&&playing&&!curSt&&!web)ng.gain.value=.07*vol;}
  vo.addEventListener('pointerdown',function(e){vA=angOf(vo,e);try{vo.setPointerCapture(e.pointerId);}catch(x){}e.preventDefault();});
  vo.addEventListener('pointermove',function(e){if(vA===null)return;var a=angOf(vo,e),d=a-vA;if(d>180)d-=360;if(d<-180)d+=360;vA=a;setVol(vol+d/270);});
  vo.addEventListener('pointerup',function(){vA=null;});vo.addEventListener('pointercancel',function(){vA=null;});
  vo.addEventListener('wheel',function(e){e.preventDefault();setVol(vol+(e.deltaY>0?-.05:.05));},{passive:false});
  vo.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();setVol(vol+.05);}else if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();setVol(vol-.05);}});

  /* botões */
  function webList(){
    var l=D.filter(function(s){return s.tipo==='Webradio'&&match(s);});
    if(web&&l.indexOf(web)<0)l=D.filter(function(s){return s.tipo==='Webradio';});
    return l.sort(function(a,b){return (a.city||'').localeCompare(b.city||'','pt-BR',{sensitivity:'base'})||a.name.localeCompare(b.name,'pt-BR',{sensitivity:'base'});});
  }
  function webStep(dir){
    var l=webList();if(!l.length)return;
    var i=web?l.indexOf(web):-1;
    i=i<0?(dir>0?0:l.length-1):(i+dir+l.length)%l.length;
    tuneTo(l[i]);
  }
  function seek(dir){
    if(web){webStep(dir);return;}
    var ks=KEYS[band].filter(function(k){return byKey[band][k].some(match);});
    if(!ks.length){var any=filtered()?D.filter(function(s){return s.tipo!=='Webradio'&&match(s);})[0]:null;if(any)tuneTo(any);return;}
    if(!web&&curSt&&lockList.length>1){var ni=altI+dir;if(ni>=0&&ni<lockList.length){altI=ni;curSt=lockList[ni];lastSig='';update();return;}}
    var cur=web?skey(band,raw):skey(band,freq),t=null,i;
    if(dir>0){for(i=0;i<ks.length;i++)if(ks[i]>cur){t=ks[i];break;}if(t===null)t=ks[0];}
    else{for(i=ks.length-1;i>=0;i--)if(ks[i]<cur){t=ks[i];break;}if(t===null)t=ks[ks.length-1];}
    setRaw(band==='FM'?t/10:t*10);
    if(dir<0&&lockList.length>1){altI=lockList.length-1;curSt=lockList[altI];lastSig='';update();}
  }

  function pickGenre(g){genre=g;shown=48;applyRegion(true);}
  ['regiao','radio'].forEach(function(i){['pointerdown','keydown'].forEach(function(ev){$(i).addEventListener(ev,function(){touched=true;},{passive:true});});});
  $('fGen').addEventListener('change',function(){pickGenre(this.value);});
  $('cityTg').addEventListener('click',function(){
    if(near){cityOnly=true;near=false;applyRegion(true);}
    else{cityOnly=false;if(!enterNear())return;applyRegion(true);}
  });

  /* ---------- controles do carro / fone (Media Session) ---------- */
  var MS=('mediaSession' in navigator)?navigator.mediaSession:null,msSig='';
  (function(){
    if(!MS)return;
    function h(a,f){try{MS.setActionHandler(a,f);}catch(e){}}
    h('previoustrack',function(){seek(-1);});
    h('nexttrack',function(){seek(1);});
    h('play',function(){if(!playing){playing=true;update();}});
    h('pause',function(){if(playing){playing=false;update();}});
    h('stop',function(){if(playing){playing=false;update();}});
  })();
  function msUpdate(){
    if(!MS)return;
    var st=web||curSt;
    try{
      MS.playbackState=playing?'playing':'paused';
      if(!st)return;
      var sig=st.name+'|'+st.city+'|'+st.f;
      if(sig===msSig)return;msSig=sig;
      var ic=document.querySelector('link[rel~="icon"]'),art=ic&&ic.href?[{src:ic.href,sizes:'192x192'}]:[];
      MS.metadata=new MediaMetadata({title:st.name,artist:st.tipo==='Webradio'?'Webradio':loc(st),album:'Radiocol Brasil'+(st.tipo==='Webradio'?'':' · '+fmtF(st.f,st.tipo)+' '+(st.tipo==='FM'?'MHz':'kHz')),artwork:art});
    }catch(e){}
  }

  /* ---------- player flutuante ---------- */
  var floatOn=false,pipOn=false,pw=null,DPIP=!!(window.documentPictureInPicture&&window.documentPictureInPicture.requestWindow),radioSeen=true,FL=document.createElement('div'),flPos=null;
  try{floatOn=localStorage.getItem('rcdial-float')==='1';}catch(e){}if(DPIP)floatOn=false;
  FL.className='rd-root rd-fl';FL.hidden=true;
  FL.setAttribute('style','position:fixed;z-index:2147482000;width:min(400px,calc(100vw - 16px));');
  var SV=function(p,w){return '<svg width="'+(w||18)+'" height="'+(w||18)+'" viewBox="0 0 24 24" fill="currentColor">'+p+'</svg>';};
  FL.innerHTML='<div class="fl-bar" role="region" aria-label="Player flutuante"><div class="fl-info" title="Arraste para mover · toque para voltar ao dial"><div class="fl-f"></div><div class="fl-t"><b class="fl-n"></b><small class="fl-c"></small></div></div>'
    +'<button type="button" class="fl-b fl-prev" aria-label="Estação anterior">'+SV('<path d="M6 5h2v14H6zM20 5v14L9 12z"/>')+'</button>'
    +'<button type="button" class="fl-b fl-play" aria-label="Ouvir">'+SV('<path d="M8 5v14l11-7z"/>',20)+'</button>'
    +'<button type="button" class="fl-b fl-next" aria-label="Próxima estação">'+SV('<path d="M16 5h2v14h-2zM4 5l11 7-11 7z"/>')+'</button>'
    +'<button type="button" class="fl-b fl-x" aria-label="Fechar player flutuante">'+SV('<path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/>',14)+'</button></div>';
  document.body.appendChild(FL);
  function fq2(c){return FL.querySelector(c);}
  function flPlace(){
    if(flPos){FL.style.left=flPos.x+'px';FL.style.top=flPos.y+'px';FL.style.right='auto';FL.style.bottom='auto';return;}
    var mob=window.matchMedia&&matchMedia('(max-width:768px)').matches;
    FL.style.left=mob?'8px':'auto';FL.style.right=mob?'8px':'16px';FL.style.top='auto';FL.style.bottom=mob?'calc(78px + env(safe-area-inset-bottom,0px))':'16px';
    if(mob)FL.style.width='auto';else FL.style.width='min(400px,calc(100vw - 16px))';
  }
  function flUpdate(){
    $('flBtn').setAttribute('aria-pressed',(floatOn||pipOn)?'true':'false');
    var show=pipOn||(floatOn&&!fsOn&&!radioSeen&&loaded);
    FL.hidden=!show;if(!show)return;
    var st=web||curSt;
    fq2('.fl-f').textContent=st?(st.tipo==='Webradio'?'WEB':fmtF(st.f,st.tipo)):fmtF(freq,band);
    fq2('.fl-n').textContent=st?st.name:'Sem estação';
    fq2('.fl-c').textContent=st?(st.tipo==='Webradio'?'Webradio':loc(st)):'Continue sintonizando no dial';
    var pb=fq2('.fl-play');pb.classList.toggle('on',playing);pb.setAttribute('aria-label',playing?'Pausar':'Ouvir');
    pb.innerHTML=SV(playing?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>',20);
    if(!pipOn)flPlace();
  }
  function flSave(){try{localStorage.setItem('rcdial-float',floatOn?'1':'0');}catch(e){}}
  function pipClose(){
    if(!pw)return;var w=pw;pw=null;pipOn=false;
    try{document.body.appendChild(FL);}catch(e){}
    try{w.close();}catch(e){}
    FL.style.position='fixed';floatOn=false;flSave();flUpdate();
  }
  function pipOpen(){
    window.documentPictureInPicture.requestWindow({width:430,height:96}).then(function(w){
      pw=w;pipOn=true;
      var d=w.document,st=d.createElement('style'),css='';
      [].forEach.call(document.querySelectorAll('style'),function(x){if(x.textContent.indexOf('rd-fl')>-1)css+=x.textContent;});
      st.textContent=css+'\nhtml,body{margin:0;padding:0;background:#0b1430;overflow:hidden;height:100%}.rd-fl{position:static!important;width:100%!important;height:100%;display:flex;align-items:center}.rd-fl .fl-bar{width:100%;box-sizing:border-box;border:0;border-radius:0;box-shadow:none;background:linear-gradient(180deg,#16244a,#0b1430)}.fl-info{cursor:default}';
      d.head.appendChild(st);
      [].forEach.call(document.querySelectorAll('link[rel=stylesheet][href*="fonts.g"]'),function(l){var n=d.createElement('link');n.rel='stylesheet';n.href=l.href;d.head.appendChild(n);});
      d.title='Radiocol · Dial';
      d.body.appendChild(FL);FL.style.position='static';
      w.addEventListener('pagehide',function(){if(pw===w)pipClose();});
      flUpdate();
    },function(){pw=null;pipOn=false;floatOn=true;flSave();flUpdate();$('qmsg').textContent='Seu navegador não abriu a janela flutuante. Usando o mini player da página.';});
  }
  if(DPIP)$('flBtn').title='Player flutuante: abre uma janelinha que fica por cima de outras abas e programas';
  $('flBtn').addEventListener('click',function(){
    if(pw){pipClose();$('qmsg').textContent='Player flutuante desligado.';return;}
    if(DPIP&&!floatOn){floatOn=true;flSave();pipOpen();$('qmsg').textContent='Janela flutuante aberta: ela fica por cima de outras abas e janelas. O som continua nesta aba.';flUpdate();return;}
    floatOn=!floatOn;flSave();
    $('qmsg').textContent=floatOn?'Player flutuante ligado: ele aparece quando você rolar a página para longe do dial.':'Player flutuante desligado.';
    flUpdate();
  });
  fq2('.fl-prev').addEventListener('click',function(){seek(-1);});
  fq2('.fl-next').addEventListener('click',function(){seek(1);});
  fq2('.fl-play').addEventListener('click',function(){$('play').click();});
  fq2('.fl-x').addEventListener('click',function(){if(pw){pipClose();return;}floatOn=false;flSave();flUpdate();});
  (function(){
    var inf=fq2('.fl-info'),sx=0,sy=0,ox=0,oy=0,mv=false,dn=false;
    inf.addEventListener('pointerdown',function(e){if(pipOn)return;dn=true;mv=false;sx=e.clientX;sy=e.clientY;var r=FL.getBoundingClientRect();ox=r.left;oy=r.top;try{inf.setPointerCapture(e.pointerId);}catch(x){}});
    inf.addEventListener('pointermove',function(e){
      if(!dn)return;var dx=e.clientX-sx,dy=e.clientY-sy;
      if(!mv&&Math.abs(dx)+Math.abs(dy)<6)return;mv=true;
      var w=FL.offsetWidth,h=FL.offsetHeight;
      flPos={x:Math.max(4,Math.min(innerWidth-w-4,ox+dx)),y:Math.max(4,Math.min(innerHeight-h-4,oy+dy))};flPlace();
    });
    inf.addEventListener('pointerup',function(){if(dn&&!mv)$('radio').scrollIntoView({behavior:'smooth',block:'center'});dn=false;});
    inf.addEventListener('pointercancel',function(){dn=false;});
  })();
  window.addEventListener('resize',function(){if(flPos){flPos.x=Math.min(flPos.x,Math.max(4,innerWidth-FL.offsetWidth-4));flPos.y=Math.min(flPos.y,Math.max(4,innerHeight-FL.offsetHeight-4));}flUpdate();});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){radioSeen=en[0].intersectionRatio>=.3;flUpdate();},{threshold:[0,.3,.6,1]}).observe($('radio'));
  }else radioSeen=false;

  /* ---------- instalar (mobile) / favoritos (desktop) ---------- */
  var isMob=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!isMob){var xs=document.createElement('style');xs.textContent='#rcapp,#rcapp-sheet{display:none!important}';document.head.appendChild(xs);}
  else $('bmBtn').hidden=true;
  $('bmBtn').addEventListener('click',function(){
    var mac=/Mac|iPhone|iPad/i.test(navigator.platform||navigator.userAgent),k=mac?'\u2318+D':'Ctrl+D';
    try{if(window.external&&window.external.AddFavorite){window.external.AddFavorite(location.href,document.title);return;}}catch(e){}
    $('qmsg').textContent='Para adicionar o Radiocol aos favoritos, pressione '+k+'.';
    $('bmBtn').classList.add('hint');setTimeout(function(){$('bmBtn').classList.remove('hint');},2500);
  });

  /* ---------- tela cheia + protetor de tela ---------- */
  var fsOn=false,idleT=0,wl=null,svOn=false,svRaf=0,svX=20,svY=20,svVx=.55,svVy=.4,svH=210;
  function realFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
  function fsChange(){
    var r=$('radio'),on=realFs()||r.classList.contains('pfs');
    if(!on&&fsOn===false)return;
    fsOn=on;flUpdate();r.classList.toggle('fs',on);$('fsBtn').setAttribute('aria-pressed',on?'true':'false');
    if(on){bump();try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){wl=l;},function(){});}catch(e){}}
    else{clearTimeout(idleT);hideSaver();try{if(wl){wl.release();wl=null;}}catch(e){}document.documentElement.style.overflow='';r.classList.remove('pfs');}
  }
  function pfsOn(){$('radio').classList.add('pfs');document.documentElement.style.overflow='hidden';fsOn=true;fsChange();}
  function enterFs(){
    var r=$('radio'),rq=r.requestFullscreen||r.webkitRequestFullscreen;
    if(!rq){pfsOn();return;}
    try{var p=rq.call(r);if(p&&p.then)p.then(function(){fsOn=true;fsChange();},pfsOn);else{fsOn=true;setTimeout(fsChange,50);}}catch(e){pfsOn();}
  }
  function leaveFs(){
    var r=$('radio');r.classList.remove('pfs');
    if(realFs()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch(e){}}
    fsOn=true;fsChange();
  }
  $('fsBtn').addEventListener('click',function(){if(fsOn)leaveFs();else enterFs();});
  document.addEventListener('fullscreenchange',function(){fsOn=true;fsChange();});
  document.addEventListener('webkitfullscreenchange',function(){fsOn=true;fsChange();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('radio').classList.contains('pfs'))leaveFs();});
  function bump(){clearTimeout(idleT);if(!fsOn||svOn)return;if(svDelay>0)idleT=setTimeout(showSaver,svDelay);}
  ['pointermove','pointerdown','keydown','touchstart','wheel'].forEach(function(ev){$('radio').addEventListener(ev,bump,{passive:true});});
  function svFill(){
    var st=web||curSt;
    $('svFreq').textContent=st?(st.tipo==='Webradio'?'WEB':fmtF(st.f,st.tipo)+' '+(st.tipo==='FM'?'MHz':'kHz')):fmtF(freq,band)+' '+(band==='FM'?'MHz':'kHz');
    $('svName').textContent=st?st.name:'Sem estação';
    $('svCity').textContent=st?(st.tipo==='Webradio'?'Webradio':loc(st)):'';svFillAlt();
    if(svOn&&svMode==='tempo'&&wxKey(wxPlace())!==wxK)wxGet();
  }
  function showSaver(pv){
    if(!fsOn&&pv!==true)return;svOn=true;svFill();svStart();
    if(svMode!=='classico'){$('radio').classList.add('svon');$('radio').scrollTop=0;var sv0=$('saver');sv0.classList.add('on');sv0.setAttribute('aria-hidden','false');return;}$('radio').classList.add('svon');$('radio').scrollTop=0;var sv=$('saver');sv.classList.add('on');sv.setAttribute('aria-hidden','false');
    var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,bx=$('svBox');
    function frame(){
      if(!svOn)return;
      var W=sv.clientWidth,H=sv.clientHeight,w=bx.offsetWidth,h=bx.offsetHeight,hit=false;
      if(rm){svX=(W-w)/2;svY=(H-h)/2;}
      else{
        svX+=svVx;svY+=svVy;
        if(svX<=0){svX=0;svVx=Math.abs(svVx);hit=true;}else if(svX>=W-w){svX=Math.max(0,W-w);svVx=-Math.abs(svVx);hit=true;}
        if(svY<=0){svY=0;svVy=Math.abs(svVy);hit=true;}else if(svY>=H-h){svY=Math.max(0,H-h);svVy=-Math.abs(svVy);hit=true;}
        if(hit){svH=(svH+57)%360;bx.style.setProperty('--sv','hsl('+svH+' 95% 66%)');}
      }
      bx.style.transform='translate('+svX.toFixed(1)+'px,'+svY.toFixed(1)+'px)';
      svRaf=requestAnimationFrame(frame);
    }
    cancelAnimationFrame(svRaf);frame();
  }
  function hideSaver(){
    svOn=false;cancelAnimationFrame(svRaf);clearInterval(svTk);$('radio').classList.remove('svon');var sv=$('saver');sv.classList.remove('on');sv.setAttribute('aria-hidden','true');
  }
  var svLast=null;
  function svWake(e){
    if(e.type==='pointermove'||e.type==='mousemove'){if(svLast&&Math.abs(e.clientX-svLast.x)+Math.abs(e.clientY-svLast.y)<8){return;}if(!svLast){svLast={x:e.clientX,y:e.clientY};return;}}
    svLast=null;e.preventDefault&&e.preventDefault();hideSaver();bump();
  }
  ['pointermove','pointerdown','keydown','touchstart'].forEach(function(ev){$('saver').addEventListener(ev,svWake);});
  $('saver').addEventListener('pointerleave',function(){svLast=null;});

  /* ---------- 18/12: mais protetores, timer, compartilhar, atalhos ---------- */
  var SVM=['classico','relogio','tempo','novas','ondas','motivacao','vinil','espectro','noturno'],svMode='classico',svDelay=30000,svTk=0,svN=0;
  try{var m0=localStorage.getItem('rdSvMode');if(SVM.indexOf(m0)>=0)svMode=m0;var d0=localStorage.getItem('rdSvDelay');if(d0!==null&&d0!==''&&isFinite(+d0))svDelay=+d0;}catch(e){}
  (function(){var b=$('saver').querySelector('.sv-bars');if(!b)return;var h='';for(var i=0;i<40;i++){var c=Math.abs(i-19.5)/20,a=(.06+Math.random()*.14).toFixed(2),bb=Math.min(1,.3+.65*(1-c*c)*(.55+Math.random()*.45)).toFixed(2);h+='<i style="--d:'+(.45+Math.random()*1.1).toFixed(2)+'s;--a:'+a+';--b:'+bb+';animation-delay:-'+(Math.random()*2).toFixed(2)+'s"></i>';}b.innerHTML=h;})();
  function svAll(k,v){[].forEach.call($('saver').querySelectorAll('[data-sv='+k+']'),function(x){if(x.textContent!==v)x.textContent=v;});}
  function svClock(){var n=new Date();svAll('t',('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2));var dt='';try{dt=n.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});}catch(e){}svAll('d',dt);}
  function svFillAlt(){svAll('f',$('svFreq').textContent);svAll('n',$('svName').textContent);svAll('c',$('svCity').textContent);svClock();$('saver').classList.toggle('pl',!!playing);}
  function svMoveAlt(reset){
    var sv=$('saver'),mv=sv.querySelector('.sv-m[data-m='+svMode+'] .sv-mv');if(!mv)return;
    if(reset){mv.style.transform='';return;}
    var W=sv.clientWidth,H=sv.clientHeight,w=mv.offsetWidth,h=mv.offsetHeight,dx=Math.max(0,(W-w)/2-14)*.8,dy=Math.max(0,(H-h)/2-14)*.8;
    if(svMode==='espectro')dy=Math.min(dy,H*.05);
    mv.style.transform='translate('+((Math.random()*2-1)*dx).toFixed(0)+'px,'+((Math.random()*2-1)*dy).toFixed(0)+'px)';
  }
  function svStart(){
    var sv=$('saver');sv.setAttribute('data-s',svMode);clearInterval(svTk);svN=0;
    if(svMode==='classico')return;
    svMoveAlt(true);svFillAlt();
    if(svMode==='tempo')wxGet();if(svMode==='novas'){nvBuild();nvShow();}if(svMode==='motivacao')moShow();
    svTk=setInterval(function(){if(!svOn){clearInterval(svTk);return;}svClock();sv.classList.toggle('pl',!!playing);++svN;
      if(svN%20===0)svMoveAlt();
      if(svMode==='novas'&&svN%7===0)nvShow();
      if(svMode==='motivacao'&&svN>=moAt)moShow();
      if(svMode==='tempo'&&svN%600===0)wxGet();
    },1000);
  }
  /* tempo: hora e temperatura da cidade escolhida no dial (Open-Meteo, sem cadastro) */
  var wxC={},wxBusy=0;
  var WXD=[[0,'C\u00e9u limpo','\u2600'],[2,'Poucas nuvens','\u26c5'],[3,'Nublado','\u2601'],[48,'Nevoeiro','\u2601'],[57,'Garoa','\u2602'],[67,'Chuva','\u2602'],[77,'Neve','\u2744'],[82,'Pancadas de chuva','\u2602'],[86,'Neve','\u2744'],[99,'Trovoadas','\u26a1']];
  /* 22/12: a temperatura segue a radio que esta tocando (cidade da radio); sem radio, usa a cidade escolhida */
  var wxSeq=0,wxK='',wxG={};
  function wxPlace(){
    var s=web||curSt;
    if(s&&s.city){
      if(s.uf&&s.uf!=='EX')return{c:s.uf==='DF'?'Bras\u00edlia':s.city,u:s.uf,x:''};
      if(s.uf==='EX')return{c:s.city,u:'',x:s.pais||''};
    }
    var c=city,u=uf;if(c&&u&&u!=='EX'){if(u==='DF')c='Bras\u00edlia';return{c:c,u:u,x:''};}
    return null;
  }
  function wxKey(p){return p?(p.u||p.x||'?')+'|'+p.c:'';}
  function wxLab(code,day){var lab='',ic='';code=+code;for(var i=0;i<WXD.length;i++){if(code<=WXD[i][0]){lab=WXD[i][1];ic=WXD[i][2];break;}}if(code<=2&&day===0)ic='\u263e';return (ic?ic+' ':'')+lab;}
  function wxSet(t,d,c){var b=$('svWx');b.querySelector('.wx-t').textContent=t;b.querySelector('.wx-d').textContent=d;b.querySelector('.wx-c').textContent=c;b.classList.toggle('nod',!t);}
  function wxShow(o,p){
    var w=o.w,cu=w&&w.current,dl=w&&w.daily,lb=p.c+(p.u?' \u00b7 '+p.u:(p.x?' \u00b7 '+p.x:''));
    if(!cu){wxSet('','Temperatura indispon\u00edvel agora',lb);return;}
    var mx=dl&&dl.temperature_2m_max?Math.round(dl.temperature_2m_max[0]):null,mn=dl&&dl.temperature_2m_min?Math.round(dl.temperature_2m_min[0]):null;
    wxSet(Math.round(cu.temperature_2m)+'\u00b0',wxLab(cu.weather_code,cu.is_day)+(mx!==null&&mn!==null?' \u00b7 m\u00edn. '+mn+'\u00b0 m\u00e1x. '+mx+'\u00b0':''),lb);
  }
  function wxFetch(u){
    var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort();},12000);
    return fetch(u,ac?{signal:ac.signal}:{}).then(function(r){clearTimeout(tm);if(!r.ok)throw new Error('http');return r.json();},function(e){clearTimeout(tm);throw e;});
  }
  function wxGet(){
    wmGet(false);
    var p=wxPlace();
    if(!p){wxK='';wxSet('','Escolha uma r\u00e1dio para ver a temperatura da cidade dela','');return;}
    var k=wxKey(p),c=wxC[k],my=++wxSeq;wxK=k;
    if(c&&Date.now()-c.t<15*60000){wxShow(c,p);return;}
    if(c)wxShow(c,p);else wxSet('','Buscando a temperatura\u2026',p.c);
    var geo=wxG[k]?Promise.resolve(wxG[k]):wxFetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(p.c)+'&count=10&language=pt&format=json'+(p.u?'&countryCode=BR':''))
      .then(function(g){
        var rs=(g&&g.results)||[],best=null,st=p.u?nrm(UFN[p.u]||''):nrm(p.x||'');
        rs.forEach(function(x){if(!best&&st&&nrm((p.u?x.admin1:x.country)||'')===st)best=x;});best=best||rs[0];
        if(!best)throw new Error('cidade');wxG[k]=best;return best;
      });
    geo.then(function(b){return wxFetch('https://api.open-meteo.com/v1/forecast?latitude='+b.latitude+'&longitude='+b.longitude+'&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1');})
    .then(function(w){wxC[k]={t:Date.now(),w:w};if(my===wxSeq)wxShow(wxC[k],p);},function(){if(my===wxSeq&&!c)wxSet('','Temperatura indispon\u00edvel agora',p.c);});
  }
  /* temperatura de onde o visitante esta: so se ele ligar a opcao (pede a localizacao ao navegador) */
  var wmOn=false,wmC=null,wmBusy=0;
  try{wmOn=localStorage.getItem('rdWxMe')==='1';}catch(e){}
  function wmShow(){
    var b=$('wxMeBox'),cu=wmC&&wmC.w&&wmC.w.current;
    if(!wmOn||!cu){b.hidden=true;return;}
    b.hidden=false;b.querySelector('.wm-t').textContent=Math.round(cu.temperature_2m)+'\u00b0';b.querySelector('.wm-d').textContent=wxLab(cu.weather_code,cu.is_day);
  }
  function wmGet(ask){
    if(!wmOn||!navigator.geolocation){wmShow();return;}
    if(wmC&&Date.now()-wmC.t<20*60000){wmShow();return;}
    if(wmBusy)return;wmBusy=1;
    navigator.geolocation.getCurrentPosition(function(pos){
      var la=pos.coords.latitude.toFixed(2),lo=pos.coords.longitude.toFixed(2);
      wxFetch('https://api.open-meteo.com/v1/forecast?latitude='+la+'&longitude='+lo+'&current=temperature_2m,weather_code,is_day&timezone=auto&forecast_days=1')
      .then(function(w){wmBusy=0;wmC={t:Date.now(),w:w};wmShow();},function(){wmBusy=0;wmShow();});
    },function(){
      wmBusy=0;
      if(ask){wmOn=false;try{localStorage.setItem('rdWxMe','0');}catch(e){}$('wxMeCk').checked=false;$('qmsg').textContent='N\u00e3o foi poss\u00edvel saber onde voc\u00ea est\u00e1: a localiza\u00e7\u00e3o n\u00e3o foi permitida neste navegador.';}
      wmShow();
    },{enableHighAccuracy:false,maximumAge:3600000,timeout:20000});
  }
  /* novas radios: pela data de publicacao do post no site */
  var nvL=[],nvI=0,nvPub=false;
  function nvBuild(){
    var a=D.filter(function(s){return s.pub;});nvPub=a.length>0;
    if(nvPub)a.sort(function(x,y){return x.pub<y.pub?1:x.pub>y.pub?-1:0;});else a=D.slice(-12).reverse();
    nvL=a.slice(0,12);nvI=0;
    $('svNv').querySelector('.nv-h').textContent=nvPub?'Novas no Radiocol Brasil':'R\u00e1dios no Radiocol Brasil';
  }
  function nvShow(){
    var b=$('svNv'),cd=b.querySelector('.nv-card');if(!nvL.length){cd.querySelector('.nv-n').textContent='Carregando as r\u00e1dios\u2026';return;}
    var s=nvL[nvI%nvL.length],dt='';nvI++;
    if(s.pub){try{dt='No Radiocol desde '+new Date(s.pub).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});}catch(e){}}
    cd.classList.remove('in');void cd.offsetWidth;
    cd.querySelector('.nv-f').textContent=s.tipo==='Webradio'?'WEB':fmt(s);
    cd.querySelector('.nv-n').textContent=s.name;
    cd.querySelector('.nv-c').textContent=(s.tipo==='Webradio'?'Webradio':loc(s))+(s.genre?' \u00b7 '+s.genre:'');
    cd.querySelector('.nv-d').textContent=dt;
    cd.classList.add('in');
    var nx=[];for(var i=0;i<4&&i<nvL.length-1;i++)nx.push(nvL[(nvI+i)%nvL.length].name);
    b.querySelector('.nv-l').textContent=nx.length?'A seguir: '+nx.join(' \u00b7 '):'';
  }
  /* frases sobre o Radiocol */
  var FR=['R\u00e1dios de todo o Brasil em um s\u00f3 lugar.','FM, AM e webradios: gire o dial e descubra.','Ou\u00e7a a r\u00e1dio da sua cidade e das cidades vizinhas.','Avalie as r\u00e1dios e ajude outros ouvintes a escolher.','Sua r\u00e1dio favorita a um toque, no celular ou no computador.','Instale o dial na tela inicial e ou\u00e7a quando quiser.','Radiocol Brasil: o dial das r\u00e1dios brasileiras.'],frI=0;
  function frShow(){
    var arr=FR.slice();if(D.length>=50)arr.splice(1,0,D.length.toLocaleString('pt-BR')+' r\u00e1dios no dial do Radiocol Brasil.');
    var el=$('svFr');el.classList.remove('in');void el.offsetWidth;el.textContent=arr[frI%arr.length];frI++;el.classList.add('in');
  }
  function svPickSync(){[].forEach.call($('svPick').querySelectorAll('.sv-opt'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-m')===svMode?'true':'false');});$('svDel').value=String(svDelay);var t=new Date(),hm=('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2);[].forEach.call($('svPick').querySelectorAll('.pv-t'),function(x){x.textContent=hm;});}
  function svPickShow(o){$('svPick').hidden=!o;$('svBtn').setAttribute('aria-expanded',o?'true':'false');$('svBtn').setAttribute('aria-pressed',o?'true':'false');if(o)svPickSync();}
  $('svBtn').addEventListener('click',function(){svPickShow($('svPick').hidden);});
  $('svPick').addEventListener('click',function(e){
    var b=e.target.closest('.sv-opt');
    if(b){svMode=b.getAttribute('data-m');try{localStorage.setItem('rdSvMode',svMode);}catch(x){}svPickSync();return;}
    if(e.target.closest('.sv-go')){svLast=null;showSaver(true);return;}
    if(e.target.closest('.sv-x'))svPickShow(false);
  });
  $('svDel').addEventListener('change',function(){svDelay=+this.value;try{localStorage.setItem('rdSvDelay',String(svDelay));}catch(x){}bump();});

  /* timer para desligar */
  var SLO=[0,15,30,60,90],slI=0,slEnd=0,slT=0;
  function slSync(){
    var b=$('slBtn'),s=b.querySelector('span');
    if(!slEnd){b.setAttribute('aria-pressed','false');b.classList.remove('on');s.textContent='Timer';b.title='Desligar o r\u00e1dio sozinho depois de um tempo';return;}
    var m=Math.max(1,Math.ceil((slEnd-Date.now())/60000));b.setAttribute('aria-pressed','true');b.classList.add('on');s.textContent=m+' min';b.title='O r\u00e1dio desliga em '+m+' min. Toque para mudar.';
  }
  function slTick(){
    if(!slEnd)return;
    if(Date.now()>=slEnd){slEnd=0;slI=0;clearInterval(slT);if(playing){playing=false;update();}$('qmsg').textContent='Timer: o r\u00e1dio foi desligado.';slSync();return;}
    slSync();
  }
  $('slBtn').addEventListener('click',function(){
    slI=(slI+1)%SLO.length;clearInterval(slT);
    if(SLO[slI]){slEnd=Date.now()+SLO[slI]*60000;slT=setInterval(slTick,15000);$('qmsg').textContent='Timer ligado: o r\u00e1dio desliga em '+SLO[slI]+' minutos. Toque de novo para mudar.';}
    else{slEnd=0;$('qmsg').textContent='Timer desligado.';}
    slSync();
  });

  /* compartilhar a radio: link e codigo para incorporar (iframe) */
  var EMBED_BASE='https://www.radiocol.com.br/p/dial-radiocol-brasil.html',shSize='resp',shTheme='escuro',shMore=true;
  var SHS={resp:[0,180],card:[300,250],faixa:[320,100],media:[400,180],banner:[728,90],custom:[0,0]};
  function shSt(){return web||curSt;}
  function shLink(st){return dialLink(st);}
  function shText(st){return st?'Ou\u00e7a '+st.name+(st.tipo==='Webradio'?'':' ('+fmt(st)+')')+' no Radiocol Brasil':'Dial Radiocol Brasil: r\u00e1dios de todo o pa\u00eds';}
  function hq(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function embUrl(st){
    var q='embed=1&r='+encodeURIComponent(st.pid)+'&n='+encodeURIComponent(st.name)+'&f='+encodeURIComponent(st.tipo==='Webradio'?'WEB':fmt(st))+'&c='+encodeURIComponent(st.tipo==='Webradio'?'Webradio':loc(st));
    if(shMore)embOthers(st).forEach(function(o){q+='&o='+encodeURIComponent([o.pid,o.name,o.tipo==='Webradio'?'WEB':fmt(o),o.tipo==='Webradio'?'Webradio':loc(o)].join('|'));});
    if(shTheme==='claro')q+='&t=claro';
    return EMBED_BASE+'?'+q;
  }
  /* outras radios para trocar no player: mesma cidade primeiro, depois o mesmo estado */
  function embOthers(st){
    if(!st||!loaded||sample)return [];
    var ok=function(x){return x!==st&&x.pid&&x.pid!==st.pid&&x.tipo!=='Webradio';},a=[],b=[];
    D.forEach(function(x){if(!ok(x))return;if(x.ck===st.ck)a.push(x);else if(st.uf&&st.uf!=='EX'&&x.uf===st.uf)b.push(x);});
    return a.concat(a.length<5?b:[]).slice(0,7);
  }
  function dialLink(st){return EMBED_BASE+(st&&st.pid?'?r='+encodeURIComponent(st.pid):'');}
  function embSize(){
    if(shSize!=='custom')return SHS[shSize];
    var w=Math.max(220,Math.min(1200,+$('shW').value||400)),h=Math.max(80,Math.min(600,+$('shH').value||180));return [w,h];
  }
  function embCode(st){
    var u=embUrl(st),sz=embSize(),t=hq(st.name+' no Radiocol Brasil'),
        lk='<p style="margin:6px 0 0;font:14px/1.4 sans-serif"><a href="'+hq(dialLink(st))+'" target="_blank" rel="noopener">Ou\u00e7a '+hq(st.name)+' no Radiocol Brasil</a></p>';
    if(!sz[0])return '<iframe src="'+hq(u)+'" title="'+t+'" style="width:100%;max-width:560px;height:'+sz[1]+'px;border:0;border-radius:16px" loading="lazy" allow="autoplay"></iframe>\n'+lk;
    return '<iframe src="'+hq(u)+'" title="'+t+'" width="'+sz[0]+'" height="'+sz[1]+'" style="max-width:100%;border:0;border-radius:16px" loading="lazy" allow="autoplay"></iframe>\n'+lk;
  }
  function shRender(){
    var st=shSt(),pk=$('shPick');
    pk.querySelector('.sh-t').textContent=st?st.name+(st.tipo==='Webradio'?' \u00b7 Webradio':' \u00b7 '+fmt(st)):'Dial Radiocol Brasil';
    var ok=!!(st&&st.pid);pk.querySelector('.sh-emb').hidden=!ok;pk.querySelector('.sh-noemb').hidden=ok||!st;
    [].forEach.call(pk.querySelectorAll('[data-sz]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-sz')===shSize?'true':'false');});
    [].forEach.call(pk.querySelectorAll('[data-th]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-th')===shTheme?'true':'false');});
    pk.querySelector('.sh-cu').hidden=shSize!=='custom';
    if(!ok)return;
    var oth=embOthers(st),mo=pk.querySelector('.sh-mo');mo.hidden=!oth.length;$('shMo').checked=shMore;
    if(oth.length){var c0=oth.filter(function(x){return x.ck===st.ck;}).length;mo.querySelector('.sh-mon').textContent=oth.length+(oth.length>1?' outras r\u00e1dios':' outra r\u00e1dio')+(c0===oth.length&&st.tipo!=='Webradio'?' de '+(st.uf==='DF'?'Bras\u00edlia':st.city):' da regi\u00e3o');}
    $('shCode').value=embCode(st);
    var sz=embSize(),fr=$('shPv'),u=embUrl(st);
    if(fr.getAttribute('src')!==u)fr.setAttribute('src',u);
    fr.style.width=sz[0]?sz[0]+'px':'100%';fr.style.maxWidth=sz[0]?'100%':'560px';fr.style.height=sz[1]+'px';
  }
  function shShow(o){$('shPick').hidden=!o;$('shBtn').setAttribute('aria-expanded',o?'true':'false');$('shBtn').setAttribute('aria-pressed',o?'true':'false');if(o){svPickShow(false);shRender();}}
  $('shBtn').addEventListener('click',function(){shShow($('shPick').hidden);});
  $('svBtn').addEventListener('click',function(){if(!$('svPick').hidden)shShow(false);});
  function copyTxt(t,msg){
    function show(){$('qmsg').textContent=t;}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){$('qmsg').textContent=msg;},show);else show();
  }
  $('shPick').addEventListener('click',function(e){
    var st=shSt(),b;
    if((b=e.target.closest('[data-sz]'))){shSize=b.getAttribute('data-sz');shRender();return;}
    if((b=e.target.closest('[data-th]'))){shTheme=b.getAttribute('data-th');shRender();return;}
    if(e.target.closest('.sh-send')){
      var u=shLink(st),t=shText(st);
      if(navigator.share){navigator.share({title:'Radiocol Brasil',text:t,url:u}).catch(function(){});return;}
      copyTxt(t+' '+u,'Link da r\u00e1dio copiado. \u00c9 s\u00f3 colar na conversa.');return;
    }
    if(e.target.closest('.sh-copy')){copyTxt(shLink(st),'Link copiado.');return;}
    if(e.target.closest('.sh-cc')){var ta=$('shCode');try{ta.select();}catch(x){}copyTxt(ta.value,'C\u00f3digo do player copiado. Cole no modo HTML do outro site.');return;}
    if(e.target.closest('.sh-x'))shShow(false);
  });
  ['shW','shH'].forEach(function(i){$(i).addEventListener('input',shRender);});
  $('shMo').addEventListener('change',function(){shMore=this.checked;shRender();});

  /* ---------- 22/12: protetor Motivacao (frases em ordem aleatoria, sem repetir ate passar por todas) ---------- */
  var MO=["Voc\u00ea \u00e9 importante, mesmo nos dias em que n\u00e3o percebe.", "O mundo fica melhor com voc\u00ea nele.", "Seu jeito de ser faz diferen\u00e7a na vida de algu\u00e9m.", "Hoje \u00e9 um bom dia para come\u00e7ar de novo.", "Voc\u00ea j\u00e1 venceu tantos dias dif\u00edceis. Vai vencer este tamb\u00e9m.", "Respire fundo. Voc\u00ea est\u00e1 fazendo o seu melhor.", "Cada passo conta, mesmo os pequenos.", "Voc\u00ea merece o mesmo carinho que d\u00e1 aos outros.", "Tem gente que sorri s\u00f3 de lembrar de voc\u00ea.", "Seu valor n\u00e3o depende da opini\u00e3o de ningu\u00e9m.", "Devagar tamb\u00e9m se chega longe.", "Voc\u00ea \u00e9 mais forte do que imagina.", "Acredite: coisas boas tamb\u00e9m est\u00e3o a caminho.", "Depois da tempestade, o c\u00e9u sempre abre.", "Voc\u00ea n\u00e3o precisa ser perfeito para ser maravilhoso.", "Sua hist\u00f3ria ainda tem muitas p\u00e1ginas bonitas pela frente.", "Cuide de voc\u00ea com a mesma aten\u00e7\u00e3o que cuida de quem ama.", "O seu sorriso ilumina mais do que voc\u00ea imagina.", "Errar faz parte. Recome\u00e7ar tamb\u00e9m.", "Nenhum dia ruim dura para sempre.", "Voc\u00ea \u00e9 capaz de aprender qualquer coisa que quiser.", "A esperan\u00e7a \u00e9 uma luz que ningu\u00e9m consegue apagar.", "Seja gentil com voc\u00ea hoje.", "Voc\u00ea chegou at\u00e9 aqui. Isso j\u00e1 \u00e9 uma vit\u00f3ria.", "Tudo o que voc\u00ea planta com amor um dia floresce.", "Seu esfor\u00e7o de hoje \u00e9 a conquista de amanh\u00e3.", "Voc\u00ea \u00e9 \u00fanico. N\u00e3o existe ningu\u00e9m igual a voc\u00ea.", "Permita-se descansar. Descansar tamb\u00e9m \u00e9 cuidar.", "O melhor de voc\u00ea ainda est\u00e1 por vir.", "Pequenas alegrias tamb\u00e9m merecem ser celebradas.", "A vida fica mais leve quando a gente agradece.", "Voc\u00ea tem um cora\u00e7\u00e3o bonito. N\u00e3o deixe ningu\u00e9m dizer o contr\u00e1rio.", "Hoje pode ser o come\u00e7o de algo muito bom.", "Sua presen\u00e7a \u00e9 um presente para quem est\u00e1 ao seu lado.", "N\u00e3o desista. O caminho est\u00e1 sendo constru\u00eddo enquanto voc\u00ea anda.", "Voc\u00ea faz falta quando n\u00e3o est\u00e1.", "Tenha paci\u00eancia com voc\u00ea. Crescer leva tempo.", "A coragem nem sempre faz barulho. \u00c0s vezes \u00e9 s\u00f3 continuar.", "Voc\u00ea merece paz, amor e dias tranquilos.", "Olhe para tr\u00e1s e veja o quanto voc\u00ea j\u00e1 cresceu.", "Sonhar \u00e9 o primeiro passo. Voc\u00ea j\u00e1 deu.", "Sua voz importa. Suas ideias importam.", "Amanh\u00e3 \u00e9 uma nova chance de fazer diferente.", "Voc\u00ea \u00e9 luz na vida de muita gente.", "Tudo bem n\u00e3o estar bem o tempo todo.", "A felicidade mora nas coisas simples.", "Voc\u00ea \u00e9 digno de amor exatamente como \u00e9.", "Confie no seu tempo. Ele \u00e9 s\u00f3 seu.", "Cada manh\u00e3 traz um recome\u00e7o de presente.", "Voc\u00ea n\u00e3o est\u00e1 sozinho. Sempre h\u00e1 algu\u00e9m que se importa.", "Coisas lindas acontecem com quem n\u00e3o desiste.", "Seja a sua melhor companhia.", "O seu cuidado com os outros diz muito sobre a sua grandeza.", "A gentileza que voc\u00ea espalha volta multiplicada.", "Hoje, escolha acreditar em voc\u00ea.", "Voc\u00ea j\u00e1 superou o que parecia imposs\u00edvel.", "Sua for\u00e7a inspira quem est\u00e1 perto.", "Um dia de cada vez. Um passo de cada vez.", "Voc\u00ea \u00e9 a pessoa certa para cuidar dos seus sonhos.", "\u00c0s vezes, a melhor coisa a fazer \u00e9 respirar e seguir.", "H\u00e1 beleza no seu jeito de ver o mundo.", "Voc\u00ea merece ouvir que est\u00e1 indo bem. Voc\u00ea est\u00e1 indo bem.", "O sol nasce todos os dias, e voc\u00ea tamb\u00e9m pode renascer.", "Ningu\u00e9m tem o seu brilho. Deixe ele aparecer.", "O amor que voc\u00ea d\u00e1 n\u00e3o se perde.", "Voc\u00ea \u00e9 a prova de que \u00e9 poss\u00edvel seguir em frente.", "Os dias dif\u00edceis tamb\u00e9m ensinam.", "Valorize suas conquistas, mesmo as pequenas.", "Voc\u00ea \u00e9 importante para esta cidade, para esta fam\u00edlia, para este mundo.", "Ainda d\u00e1 tempo. Sempre d\u00e1 tempo de recome\u00e7ar.", "Voc\u00ea nasceu para florescer.", "Quem tem esperan\u00e7a encontra caminhos.", "Seu cora\u00e7\u00e3o sabe o caminho. Escute-o.", "Voc\u00ea \u00e9 mais do que os seus problemas.", "A sua bondade faz o mundo girar mais bonito.", "Abrace quem voc\u00ea ama. E abrace voc\u00ea tamb\u00e9m.", "Voc\u00ea n\u00e3o precisa carregar tudo sozinho.", "Tudo passa. E o que \u00e9 bom chega.", "Acredite na for\u00e7a dos seus sonhos.", "O seu valor \u00e9 enorme, mesmo quando ningu\u00e9m diz.", "Voc\u00ea est\u00e1 exatamente onde precisa estar para dar o pr\u00f3ximo passo.", "Sorria: algu\u00e9m est\u00e1 torcendo por voc\u00ea.", "A sua hist\u00f3ria \u00e9 feita de coragem.", "Mesmo cansado, voc\u00ea continua. Isso \u00e9 admir\u00e1vel.", "Seja paciente: as ra\u00edzes crescem antes das flores.", "Voc\u00ea \u00e9 motivo de orgulho para muita gente.", "Os seus sonhos merecem uma chance.", "Uma palavra sua pode mudar o dia de algu\u00e9m.", "O melhor ainda vai acontecer.", "Voc\u00ea tem o direito de ser feliz.", "Por dentro de voc\u00ea existe uma for\u00e7a que nunca acaba.", "D\u00ea a voc\u00ea o perd\u00e3o que daria a um amigo.", "Cada recome\u00e7o \u00e9 uma prova de coragem.", "Voc\u00ea \u00e9 capaz de transformar o seu dia.", "A vida sorri para quem segue com f\u00e9 no amanh\u00e3.", "Sua alegria \u00e9 contagiante. Espalhe por a\u00ed.", "Hoje, fa\u00e7a algo bom por voc\u00ea.", "Voc\u00ea \u00e9 lembrado com carinho por algu\u00e9m neste exato momento.", "N\u00e3o compare o seu caminho com o de ningu\u00e9m.", "Voc\u00ea \u00e9 suficiente.", "Coisas boas levam tempo, e voc\u00ea vale a espera.", "Sua sensibilidade \u00e9 uma qualidade, n\u00e3o uma fraqueza.", "Ainda h\u00e1 muitas m\u00fasicas bonitas para voc\u00ea ouvir.", "Voc\u00ea merece ser tratado com carinho, inclusive por voc\u00ea.", "Toda grande caminhada come\u00e7a com um passo simples.", "A esperan\u00e7a \u00e9 a melodia que toca mesmo no sil\u00eancio.", "Voc\u00ea tem tudo para dar certo.", "O que voc\u00ea faz com amor tem valor.", "Voc\u00ea ilumina os lugares por onde passa.", "Seja leve. A vida tamb\u00e9m \u00e9 para ser aproveitada.", "O seu esfor\u00e7o n\u00e3o passa despercebido.", "Voc\u00ea consegue. J\u00e1 conseguiu antes.", "Cada dia \u00e9 uma p\u00e1gina em branco esperando por voc\u00ea.", "Voc\u00ea \u00e9 a melhor vers\u00e3o de voc\u00ea mesmo que existe.", "H\u00e1 sempre um motivo para agradecer.", "A sua exist\u00eancia \u00e9 um presente.", "N\u00e3o importa a velocidade, importa n\u00e3o parar.", "Voc\u00ea merece tudo de bom que deseja aos outros.", "Os dias nublados tamb\u00e9m passam.", "Voc\u00ea \u00e9 um ponto de luz em muitas vidas.", "Confie: voc\u00ea est\u00e1 construindo algo bonito.", "O seu sorriso pode ser o rem\u00e9dio de algu\u00e9m hoje.", "Tenha orgulho de quem voc\u00ea est\u00e1 se tornando.", "O amanh\u00e3 guarda surpresas boas para voc\u00ea.", "Sua vida tem um prop\u00f3sito lindo.", "Voc\u00ea n\u00e3o precisa provar nada a ningu\u00e9m.", "\u00c9 corajoso pedir ajuda. \u00c9 bonito aceitar ajuda.", "O seu cora\u00e7\u00e3o \u00e9 um lugar seguro para sonhos grandes.", "Voc\u00ea merece um dia tranquilo e cheio de boas not\u00edcias.", "A vida \u00e9 feita de recome\u00e7os, e cada um vale a pena.", "Voc\u00ea \u00e9 mais amado do que imagina.", "Hoje \u00e9 dia de acreditar de novo.", "Suas cicatrizes contam hist\u00f3rias de supera\u00e7\u00e3o.", "Persistir tamb\u00e9m \u00e9 vencer.", "Voc\u00ea \u00e9 capaz de fazer o seu dia valer a pena.", "Mesmo uma chama pequena ilumina o escuro.", "Voc\u00ea \u00e9 o autor da sua pr\u00f3pria hist\u00f3ria.", "Cuide do seu jardim por dentro. Ele floresce por fora.", "Hoje voc\u00ea est\u00e1 mais perto dos seus sonhos do que ontem.", "Seja grato pelo que voc\u00ea j\u00e1 conquistou.", "O mundo precisa da sua bondade.", "O cansa\u00e7o passa. A sua for\u00e7a fica.", "Nada apaga o brilho de quem tem esperan\u00e7a.", "Voc\u00ea \u00e9 importante. N\u00e3o se esque\u00e7a disso.", "O tempo cura, ensina e transforma.", "Seu jeito simples de ser \u00e9 encantador.", "Uma boa m\u00fasica e um cora\u00e7\u00e3o em paz: isso j\u00e1 \u00e9 muito.", "A esperan\u00e7a dan\u00e7a junto com cada can\u00e7\u00e3o.", "Voc\u00ea nunca \u00e9 tarde demais para ser feliz.", "Ser voc\u00ea mesmo \u00e9 o seu maior talento.", "Tem sempre algu\u00e9m feliz por voc\u00ea existir.", "Voc\u00ea aguentou firme. Agora respire e se orgulhe.", "Os seus sonhos cabem no mundo.", "Voc\u00ea tem um lugar especial no cora\u00e7\u00e3o de muita gente.", "Cada amanhecer \u00e9 um convite para recome\u00e7ar.", "A sua coragem silenciosa \u00e9 admir\u00e1vel.", "Fa\u00e7a do seu dia um lugar gostoso de estar.", "Voc\u00ea tem dentro de si tudo o que precisa para seguir.", "O que \u00e9 seu est\u00e1 guardado.", "Os bons ventos sempre voltam.", "Voc\u00ea \u00e9 capaz de grandes coisas, e de pequenas coisas lindas tamb\u00e9m.", "O seu carinho cura mais do que voc\u00ea pensa.", "Hoje, seja gentil com o seu cora\u00e7\u00e3o.", "A alegria volta. Ela sempre volta.", "Voc\u00ea merece se sentir em casa dentro de si.", "N\u00e3o deixe que um dia dif\u00edcil fa\u00e7a voc\u00ea esquecer o seu valor.", "Seus pais, seus amigos, sua gente: voc\u00ea \u00e9 importante para eles.", "O futuro \u00e9 feito de hoje. E hoje voc\u00ea est\u00e1 aqui.", "A paci\u00eancia transforma sementes em \u00e1rvores.", "Voc\u00ea n\u00e3o perdeu tempo. Voc\u00ea aprendeu.", "Ser bom com as pessoas \u00e9 uma forma de ser forte.", "O seu trabalho \u00e9 importante e ajuda muita gente.", "Voc\u00ea faz parte de algo muito maior.", "Tudo come\u00e7a com um pensamento bom.", "Celebre cada pequena vit\u00f3ria.", "O seu riso \u00e9 uma das coisas mais bonitas do mundo.", "Coloque uma m\u00fasica boa e deixe o cora\u00e7\u00e3o respirar.", "Voc\u00ea est\u00e1 aprendendo a ser feliz do seu jeito. Isso \u00e9 lindo.", "Ningu\u00e9m pode ser voc\u00ea melhor do que voc\u00ea.", "A vida tem pressa de te ver sorrindo.", "N\u00e3o se esque\u00e7a de como voc\u00ea \u00e9 especial.", "Voc\u00ea j\u00e1 \u00e9 vitorioso por nunca ter desistido.", "Gratid\u00e3o transforma o que temos em suficiente.", "Voc\u00ea \u00e9 for\u00e7a, coragem e ternura.", "A cada dia, um pouco mais perto.", "O seu esfor\u00e7o vale a pena.", "Toda noite termina em amanhecer.", "A esperan\u00e7a \u00e9 o abra\u00e7o que o futuro nos d\u00e1.", "Sua presen\u00e7a deixa tudo mais bonito.", "Voc\u00ea pode ir mais longe do que imagina.", "Seja o motivo do sorriso de algu\u00e9m hoje.", "Uma atitude gentil sua pode salvar o dia de algu\u00e9m.", "Voc\u00ea sabe mais do que pensa e pode mais do que acredita.", "O que voc\u00ea sente importa.", "Permita-se sonhar alto.", "Tudo vai se ajeitar. Um passo de cada vez.", "A sua luz n\u00e3o diminui quando voc\u00ea ajuda algu\u00e9m a brilhar.", "Voc\u00ea \u00e9 algu\u00e9m que vale a pena conhecer.", "Hoje, escute o seu cora\u00e7\u00e3o com carinho.", "A vida recome\u00e7a a cada manh\u00e3.", "Ningu\u00e9m nasceu sabendo. Continue aprendendo.", "Voc\u00ea \u00e9 um peda\u00e7o bonito deste Brasil.", "O seu amanh\u00e3 pode ser incr\u00edvel.", "Voc\u00ea j\u00e1 fez muito. Agrade\u00e7a a voc\u00ea mesmo.", "\u00c0s vezes o melhor plano \u00e9 ter calma.", "Quem planta esperan\u00e7a colhe dias melhores.", "Voc\u00ea \u00e9 capaz de recome\u00e7ar quantas vezes for preciso.", "Valorize quem voc\u00ea \u00e9 hoje.", "Voc\u00ea \u00e9 inspira\u00e7\u00e3o para algu\u00e9m que voc\u00ea nem conhece.", "Coisas boas gostam de quem persiste.", "Seu sonho \u00e9 poss\u00edvel.", "O amor sempre encontra um caminho.", "Voc\u00ea \u00e9 a raz\u00e3o pela qual algu\u00e9m acredita em dias melhores.", "Hoje, permita-se ser feliz sem culpa.", "O seu jeito de cuidar \u00e9 um dom.", "Siga em frente. O melhor est\u00e1 logo ali.", "Voc\u00ea tem um lugar no mundo que \u00e9 s\u00f3 seu.", "Toda conquista come\u00e7ou com a decis\u00e3o de tentar.", "Que hoje n\u00e3o falte m\u00fasica, paz e esperan\u00e7a.", "A esperan\u00e7a \u00e9 o primeiro raio de sol depois da chuva.", "Voc\u00ea \u00e9 muito mais do que um dia ruim.", "Uma mente tranquila enxerga caminhos.", "Voc\u00ea est\u00e1 fazendo a diferen\u00e7a, mesmo sem perceber.", "Que o seu cora\u00e7\u00e3o encontre motivos para sorrir.", "Voc\u00ea \u00e9 feito de sonhos, coragem e luz.", "Aprenda a se aplaudir.", "O seu melhor de hoje j\u00e1 \u00e9 suficiente.", "Sempre h\u00e1 um novo come\u00e7o esperando por voc\u00ea.", "Voc\u00ea n\u00e3o \u00e9 seus erros. Voc\u00ea \u00e9 o que aprende com eles.", "For\u00e7a. Hoje \u00e9 mais um dia de vit\u00f3ria.", "Algu\u00e9m agradece todos os dias por ter voc\u00ea por perto.", "Mesmo devagar, voc\u00ea est\u00e1 avan\u00e7ando.", "Que a m\u00fasica de hoje traga leveza para o seu cora\u00e7\u00e3o.", "Voc\u00ea \u00e9 a resposta para muitas ora\u00e7\u00f5es de quem te ama.", "Uma nova chance chega com cada amanhecer.", "A felicidade n\u00e3o tem pressa. Aproveite o caminho.", "Seja a sua prioridade de vez em quando.", "O que \u00e9 feito com o cora\u00e7\u00e3o nunca \u00e9 em v\u00e3o.", "Voc\u00ea \u00e9 amado do jeitinho que \u00e9.", "Hoje, seja a pessoa que voc\u00ea precisava ter por perto.", "Tudo o que voc\u00ea passou fez voc\u00ea mais forte.", "Ainda existem muitos motivos para ter esperan\u00e7a.", "Voc\u00ea \u00e9 uma boa pessoa. O mundo precisa de mais gente como voc\u00ea.", "Dias melhores sempre v\u00eam.", "Sinta orgulho da sua caminhada.", "A sua coragem \u00e9 maior que o seu medo.", "Ningu\u00e9m apaga a luz de quem nasceu para brilhar.", "Voc\u00ea tem talentos que o mundo ainda vai conhecer.", "Que a paz encontre voc\u00ea hoje.", "A vida \u00e9 bonita, e voc\u00ea faz parte dela.", "Comece onde voc\u00ea est\u00e1. Use o que voc\u00ea tem.", "Voc\u00ea merece abra\u00e7os demorados e dias leves.", "Toda semente precisa de tempo. Voc\u00ea tamb\u00e9m.", "Lembre-se: voc\u00ea \u00e9 importante.", "O seu cora\u00e7\u00e3o tem espa\u00e7o para recome\u00e7os.", "Hoje vai dar certo.", "O seu valor n\u00e3o diminui por causa de um trope\u00e7o.", "Os seus sonhos est\u00e3o esperando por voc\u00ea.", "A esperan\u00e7a \u00e9 a for\u00e7a que nos faz levantar todos os dias.", "Voc\u00ea \u00e9 especial para quem te conhece de verdade.", "Ser feliz \u00e9 uma escolha que a gente faz todo dia.", "Voc\u00ea \u00e9 capaz de enfrentar o que vier.", "A sua hist\u00f3ria inspira.", "Tente outra vez. Voc\u00ea est\u00e1 mais preparado agora.", "H\u00e1 sempre um motivo para seguir em frente.", "Voc\u00ea merece ser feliz hoje, n\u00e3o s\u00f3 amanh\u00e3.", "O seu cuidado com a fam\u00edlia \u00e9 um gesto de amor enorme.", "Desacelere. A vida tamb\u00e9m acontece nas pausas.", "Cada pessoa que voc\u00ea ajuda carrega um pouco da sua luz.", "Voc\u00ea \u00e9 mais resistente do que qualquer dificuldade.", "O seu trabalho honesto tem um valor enorme.", "Ainda h\u00e1 tanto para viver, sentir e sorrir.", "Voc\u00ea vai olhar para tr\u00e1s e se orgulhar deste momento.", "Ter f\u00e9 no amanh\u00e3 j\u00e1 \u00e9 meio caminho andado.", "Voc\u00ea \u00e9 um presente na vida das pessoas.", "Que hoje seja leve como uma boa can\u00e7\u00e3o.", "A esperan\u00e7a renasce em quem n\u00e3o desiste.", "Voc\u00ea est\u00e1 indo bem. Continue.", "O mundo \u00e9 mais bonito com o seu sorriso.", "Que nunca falte a voc\u00ea a vontade de recome\u00e7ar.", "Voc\u00ea tem tudo para viver dias incr\u00edveis.", "Por mais longa que seja a noite, o sol volta a nascer.", "A sua for\u00e7a vem de dentro e ningu\u00e9m tira.", "Voc\u00ea \u00e9 importante para Deus, para a vida e para n\u00f3s.", "Escolha hoje um pensamento que fa\u00e7a bem.", "Voc\u00ea \u00e9 capaz de tornar o simples extraordin\u00e1rio.", "Que o dia de hoje traga a calma que voc\u00ea merece.", "Voc\u00ea \u00e9 admirado mais do que pensa.", "Nunca \u00e9 tarde para um novo sonho.", "O seu cora\u00e7\u00e3o \u00e9 forte e generoso.", "Siga com esperan\u00e7a. Ela sabe o caminho.", "Voc\u00ea faz a vida de algu\u00e9m ser mais feliz.", "Pare um minuto e reconhe\u00e7a o quanto voc\u00ea j\u00e1 fez.", "Voc\u00ea \u00e9 muito querido. De verdade.", "Tudo tem o seu tempo, e o seu tempo est\u00e1 chegando.", "Voc\u00ea \u00e9 feito de recome\u00e7os. E isso \u00e9 bonito.", "Com f\u00e9 e coragem, tudo se transforma.", "Voc\u00ea \u00e9 um motivo de alegria.", "A m\u00fasica une, conforta e lembra que n\u00e3o estamos sozinhos.", "N\u00e3o h\u00e1 ningu\u00e9m no mundo com o seu brilho.", "Hoje, acredite no seu potencial.", "A gratid\u00e3o abre portas que pareciam fechadas.", "Voc\u00ea \u00e9 capaz de transformar dor em for\u00e7a.", "Que voc\u00ea se sinta abra\u00e7ado por cada can\u00e7\u00e3o.", "A vida \u00e9 curta para n\u00e3o acreditar em voc\u00ea.", "Voc\u00ea \u00e9 parte importante da hist\u00f3ria de muitas pessoas.", "Toda luta tem um fim, e toda vit\u00f3ria um come\u00e7o.", "Voc\u00ea vale muito. Nunca se esque\u00e7a disso.", "Seja a esperan\u00e7a que voc\u00ea quer ver no mundo.", "Coisas maravilhosas come\u00e7am com um simples bom dia.", "Ou\u00e7a, sinta, respire: voc\u00ea est\u00e1 vivo e isso \u00e9 lindo."];
  var moO=null;
  function moRnd(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function moPerm(seed){var r=moRnd(seed),p=[],i,j,x;for(i=0;i<MO.length;i++)p.push(i);for(i=p.length-1;i>0;i--){j=Math.floor(r()*(i+1));x=p[i];p[i]=p[j];p[j]=x;}return p;}
  function moNext(){
    var st=null;try{st=JSON.parse(localStorage.getItem('rdMo')||'null');}catch(e){}
    if(!st||st.n!==MO.length||!(st.i>=0)||!(st.s>0))st={s:1+Math.floor(Math.random()*2e9),i:0,n:MO.length};
    if(st.i>=st.n){var last=moPerm(st.s)[st.n-1];do{st={s:1+Math.floor(Math.random()*2e9),i:0,n:MO.length};}while(moPerm(st.s)[0]===last);}
    if(!moO||moO.s!==st.s)moO={s:st.s,p:moPerm(st.s)};
    var k=moO.p[st.i];st.i++;try{localStorage.setItem('rdMo',JSON.stringify(st));}catch(e){}
    return MO[k];
  }
  /* ---------- 23/12: protetor Motivacao moderno (cenas animadas, frase em destaque, 1.800 frases) ---------- */
  var moAt=0,moSc=-1,moScO=null,moFlip=0,moInit=false,moLoaded=false;
  var MO_KW=['esperan\u00e7a','f\u00e9','for\u00e7a','paz','coragem','gratid\u00e3o','amor','sorriso','luz','sonhos','sonho','vida','alegria','felicidade','confian\u00e7a','gentileza','calma','serenidade','vit\u00f3ria','coragem','recome\u00e7ar','recome\u00e7o','persist\u00eancia','perseveran\u00e7a','disciplina','liberdade','sabedoria','mudan\u00e7a','amanh\u00e3','hoje','agora','voc\u00ea'];
  function moNrm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
  var MO_KN=MO_KW.map(moNrm);
  /* cenas desenhadas em SVG (sem imagens externas): leves, nitidas em qualquer tela */
  function moHills(c1,c2,c3,y){return '<path class="hl h1" d="M-50 '+(y+60)+' C 250 '+(y-60)+', 520 '+(y+30)+', 820 '+(y-20)+' S 1350 '+(y-70)+', 1700 '+(y+20)+' V 900 H -50Z" fill="'+c1+'"/><path class="hl h2" d="M-50 '+(y+130)+' C 300 '+(y+40)+', 600 '+(y+150)+', 900 '+(y+80)+' S 1400 '+(y+20)+', 1700 '+(y+110)+' V 900 H -50Z" fill="'+c2+'"/><path class="hl h3" d="M-50 '+(y+210)+' C 350 '+(y+140)+', 700 '+(y+240)+', 1000 '+(y+170)+' S 1450 '+(y+130)+', 1700 '+(y+200)+' V 900 H -50Z" fill="'+c3+'"/>';}
  function moCloud(x,y,s,o){return '<g class="cl" style="--cx:'+x+'px;--cs:'+(60+Math.round(s*40))+'s" opacity="'+o+'" transform="translate('+x+' '+y+') scale('+s+')"><g fill="#fff"><ellipse cx="0" cy="0" rx="120" ry="38"/><ellipse cx="-70" cy="-14" rx="60" ry="34"/><ellipse cx="30" cy="-30" rx="70" ry="42"/><ellipse cx="90" cy="-8" rx="55" ry="30"/></g></g>';}
  function moGlow(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r*3+'" fill="url(#g'+x+')"/><defs><radialGradient id="g'+x+'"><stop offset="0" stop-color="'+c+'" stop-opacity=".75"/><stop offset=".4" stop-color="'+c+'" stop-opacity=".22"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs><circle class="sun" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fffbe6"/>';}
  function moRays(x,y,c){var h='<g class="rays" style="transform-origin:'+x+'px '+y+'px" opacity=".35">';for(var i=0;i<14;i++){h+='<path d="M'+x+' '+y+' L'+(x-60)+' -900 L'+(x+60)+' -900Z" fill="'+c+'" transform="rotate('+(i*25.7)+' '+x+' '+y+')" opacity=".16"/>';}return h+'</g>';}
  function moStars(n,seed){var r=moRnd(seed),h='';for(var i=0;i<n;i++){h+='<circle class="st" style="animation-delay:'+(r()*5).toFixed(1)+'s" cx="'+(r()*1600).toFixed(0)+'" cy="'+(r()*520).toFixed(0)+'" r="'+(0.8+r()*1.8).toFixed(1)+'" fill="#fff"/>';}return h;}
  var MO_SCENES=[
   /* amanhecer */ function(){return '<defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6bd6"/><stop offset=".45" stop-color="#f5a3b8"/><stop offset=".75" stop-color="#ffd08a"/><stop offset="1" stop-color="#ffe9b0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a1)"/>'+moRays(800,620,'#fff3c4')+moGlow(800,620,70,'#ffe08a')+moCloud(300,260,1.1,.55)+moCloud(1200,200,.9,.45)+moHills('#f3a77f','#c97b7e','#6a4f8c',590);},
   /* ceu azul e nuvens */ function(){return '<defs><linearGradient id="a2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7bd8"/><stop offset=".6" stop-color="#6fc0ff"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a2)"/>'+moGlow(1250,170,55,'#fff6c0')+moCloud(200,300,1.5,.9)+moCloud(700,180,1.1,.8)+moCloud(1100,420,1.7,.75)+moCloud(1500,260,1,.85)+moCloud(450,560,1.3,.6)+moHills('#7fd68b','#4cb36e','#2f8f5c',640);},
   /* mar ao entardecer */ function(){var w='';for(var i=0;i<7;i++){w+='<path class="wv" style="animation-delay:'+(-i*1.1)+'s" d="M-100 '+(560+i*46)+' Q 100 '+(535+i*46)+' 300 '+(560+i*46)+' T 700 '+(560+i*46)+' T 1100 '+(560+i*46)+' T 1500 '+(560+i*46)+' T 1900 '+(560+i*46)+'" fill="none" stroke="#fff" stroke-opacity="'+(0.55-i*0.06).toFixed(2)+'" stroke-width="3"/>';}return '<defs><linearGradient id="a3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3a8f"/><stop offset=".35" stop-color="#ff8a7a"/><stop offset=".62" stop-color="#ffd27a"/><stop offset=".62" stop-color="#1fa6c9"/><stop offset="1" stop-color="#0b4f86"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a3)"/>'+moGlow(800,540,62,'#ffe9a8')+'<rect x="720" y="560" width="160" height="340" fill="#ffe9a8" opacity=".25"/>'+moCloud(320,230,1.2,.4)+moCloud(1250,300,1,.35)+w;},
   /* floresta com luz */ function(){var t='';var r=moRnd(7);for(var i=0;i<16;i++){var x=r()*1600,h=260+r()*320,w=30+r()*40;t+='<path d="M'+x.toFixed(0)+' 900 L'+(x+w/2).toFixed(0)+' '+(900-h).toFixed(0)+' L'+(x+w).toFixed(0)+' 900Z" fill="'+(i%2?'#14532d':'#166534')+'" opacity="'+(0.55+r()*.4).toFixed(2)+'"/>';}return '<defs><linearGradient id="a4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff3c8"/><stop offset=".5" stop-color="#5fc98a"/><stop offset="1" stop-color="#0f5a3a"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a4)"/>'+moRays(1100,-60,'#ffffe0')+moGlow(1100,60,50,'#fff9c4')+t;},
   /* montanhas e lago */ function(){return '<defs><linearGradient id="a5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6fd6"/><stop offset=".55" stop-color="#f3b6d4"/><stop offset="1" stop-color="#ffe3c4"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a5)"/>'+moGlow(1150,330,46,'#fff0c9')+'<path d="M-50 640 L260 360 L470 560 L700 300 L980 600 L1200 420 L1700 660 V900 H-50Z" fill="#8a7bc4"/><path d="M-50 700 L200 520 L420 650 L650 470 L900 690 L1180 540 L1700 720 V900 H-50Z" fill="#5f4f9e"/><rect y="700" width="1600" height="200" fill="#7fb7e6"/><path class="wv" d="M-100 760 Q 100 740 300 760 T 700 760 T 1100 760 T 1500 760" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path class="wv" style="animation-delay:-2s" d="M-100 820 Q 100 800 300 820 T 700 820 T 1100 820 T 1500 820" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>'+moCloud(400,200,1,.5);},
   /* ceu estrelado */ function(){return '<defs><linearGradient id="a6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1140"/><stop offset=".6" stop-color="#2b2f7e"/><stop offset="1" stop-color="#6a4c93"/></linearGradient><radialGradient id="a6m"><stop offset="0" stop-color="#fff7d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#a6)"/>'+moStars(120,5)+'<circle cx="1250" cy="200" r="200" fill="url(#a6m)"/><circle cx="1250" cy="200" r="46" fill="#fff7d6"/><circle cx="1268" cy="190" r="40" fill="#2b2f7e" opacity=".0"/>'+moHills('#2a2466','#1d1950','#120f36',640);},
   /* arco-iris */ function(){var c=['#ff5d5d','#ff9f43','#ffd93d','#5fd68a','#4aa8ff','#8e6bff'],h='';for(var i=0;i<6;i++){h+='<path class="rb" style="animation-delay:'+(i*.25)+'s" d="M '+(180+i*18)+' 820 A '+(620-i*18)+' '+(620-i*18)+' 0 0 1 '+(1420-i*18)+' 820" fill="none" stroke="'+c[i]+'" stroke-width="20" stroke-opacity=".55"/>';}return '<defs><linearGradient id="a8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#e9f7ff"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a8)"/>'+h+moCloud(260,640,1.5,.95)+moCloud(1340,650,1.4,.95)+moCloud(800,180,1,.7)+moHills('#9be08c','#5cc47a','#35a066',700);},
   /* aurora */ function(){return '<defs><linearGradient id="a7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04112b"/><stop offset="1" stop-color="#0b3a4a"/></linearGradient><linearGradient id="a7a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5dffb0" stop-opacity="0"/><stop offset=".5" stop-color="#5dffb0" stop-opacity=".55"/><stop offset="1" stop-color="#8f6bff" stop-opacity="0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a7)"/>'+moStars(90,11)+'<path class="au" d="M-100 420 C 200 120 500 520 800 260 S 1300 100 1700 300 V 560 C 1300 400 1100 600 800 440 S 200 640 -100 520Z" fill="url(#a7a)"/><path class="au" style="animation-delay:-4s" d="M-100 520 C 300 260 600 560 900 340 S 1400 240 1700 400 V 640 C 1300 500 1100 700 800 520 S 300 740 -100 620Z" fill="url(#a7a)" opacity=".6"/>'+moHills('#0d3b3a','#0a2e33','#07222b',700);}
  ];
  var MO_ORD=[],MO_CSS='#rcdial .sv-m[data-m=motivacao]{background:#0b1b3a}#rcdial .mo-bg{position:absolute;inset:0;overflow:hidden}#rcdial .mo-sc{position:absolute;inset:-4%;opacity:0;transition:opacity 2.6s ease;will-change:opacity,transform}#rcdial .mo-sc.on{opacity:1;animation:mokb 46s ease-in-out infinite alternate}#rcdial .mo-sc svg{width:100%;height:100%;display:block}'+
   '@keyframes mokb{from{transform:scale(1.02) translate3d(-1%,0,0)}to{transform:scale(1.12) translate3d(1.2%,-1%,0)}}'+
   '#rcdial .mo-sc .cl{animation:mocl var(--cs,80s) linear infinite alternate}@keyframes mocl{from{translate:-70px 0}to{translate:90px 0}}'+
   '#rcdial .mo-sc .sun{animation:mosun 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes mosun{to{transform:scale(1.08);opacity:.92}}'+
   '#rcdial .mo-sc .rays{animation:morays 120s linear infinite}@keyframes morays{to{transform:rotate(360deg)}}'+
   '#rcdial .mo-sc .st{animation:mostar 4s ease-in-out infinite}@keyframes mostar{0%,100%{opacity:.25}50%{opacity:1}}'+
   '#rcdial .mo-sc .wv{animation:mowv 7s ease-in-out infinite alternate}@keyframes mowv{to{translate:60px 6px}}'+
   '#rcdial .mo-sc .au{animation:moau 14s ease-in-out infinite alternate}@keyframes moau{to{translate:0 -40px;opacity:.7}}'+
   '#rcdial .mo-sc .rb{animation:morb 5s ease-in-out infinite alternate}@keyframes morb{to{stroke-opacity:.8}}'+
   '#rcdial .mo-sc .hl{animation:mohl 30s ease-in-out infinite alternate}@keyframes mohl{to{translate:-24px 0}}'+
   '#rcdial .mo-vg{position:absolute;inset:0;background:radial-gradient(60% 46% at 50% 50%,rgba(6,12,32,.34),rgba(6,12,32,0) 100%),linear-gradient(180deg,rgba(6,12,32,.12),rgba(6,12,32,0) 28%,rgba(6,12,32,.28))}'+
   '#rcdial .mo-p{position:absolute;bottom:-6%;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,255,255,0) 70%);opacity:0;animation:mopt linear infinite}@keyframes mopt{0%{transform:translate3d(0,0,0) scale(.6);opacity:0}15%{opacity:.85}100%{transform:translate3d(var(--dx,30px),-115vh,0) scale(1.2);opacity:0}}'+
   '#rcdial .sv-m[data-m=motivacao] .sv-mv{position:relative;z-index:2;max-width:min(92%,1100px)}'+
   '#rcdial .mo-brand{display:flex;align-items:center;gap:10px;padding:7px 16px 7px 10px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:800 clamp(11px,2.2cqmin,15px) Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#fff}#rcdial .mo-brand i{width:9px;height:9px;border-radius:50%;background:#fde68a;box-shadow:0 0 12px #fde68a}'+
   '#rcdial .sv-m[data-m=motivacao] .sv-logo-m{--sv:rgba(255,255,255,.55);width:min(52cqw,300px);filter:drop-shadow(1.4px 0 0 #fff) drop-shadow(-1.4px 0 0 #fff) drop-shadow(0 1.4px 0 #fff) drop-shadow(0 -1.4px 0 #fff) drop-shadow(0 6px 16px rgba(6,12,32,.45)) drop-shadow(0 0 26px rgba(255,255,255,.45))}'+
   '#rcdial .sv-m[data-m=motivacao] .sv-mo-k{margin-top:3.2cqmin;color:#fff;opacity:.95;text-shadow:0 2px 12px rgba(0,0,0,.35)}'+
   '#rcdial .sv-m[data-m=motivacao] .sv-mo{margin-top:2.4cqmin;display:block;max-width:min(92cqw,1040px);font:800 clamp(26px,7.4cqmin,74px)/1.18 Sora,Inter,sans-serif;letter-spacing:-.01em;text-wrap:balance;color:#fff;opacity:1;animation:none;text-shadow:0 3px 26px rgba(0,0,0,.5),0 1px 2px rgba(0,0,0,.35)}'+
   '#rcdial .sv-mo .w{display:inline-block;opacity:0;transform:translate3d(0,.55em,0) scale(.96);animation:mow .8s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i)*.075s + .15s);margin:0 .12em}@keyframes mow{to{opacity:1;transform:none}}'+
   '#rcdial .sv-mo mark{background:linear-gradient(100deg,#ffe66d,#ffb347 55%,#ff8a5c);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45)) drop-shadow(0 0 14px rgba(255,190,80,.5));font-weight:900}'+
   '#rcdial .mo-bar{position:relative;width:min(240px,46cqw);height:4px;margin-top:3.4cqmin;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden}#rcdial .mo-bar i{position:absolute;inset:0;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#ffe66d,#ff9f6b);border-radius:3px}#rcdial .mo-bar.run i{animation:mobar var(--d,12s) linear forwards}@keyframes mobar{to{transform:scaleX(1)}}'+
   '#rcdial .sv-m[data-m=motivacao] .sv-ft{margin-top:2.6cqmin;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.4)}#rcdial .sv-m[data-m=motivacao] .sv-ft em{color:#fff;opacity:.85}#rcdial .sv-m[data-m=motivacao] .sv-ln b{color:#fff}'+
   '#rcdial.tv .mo-sc.on{animation:none}#rcdial.tv .mo-sc,#rcdial.tv .mo-sc *{animation:none!important}#rcdial.tv .mo-sc{transition:opacity 1.2s linear;will-change:auto}#rcdial.tv .mo-p,#rcdial.tv .mo-vg{display:none}'+
   '#rcdial.tv .sv-m[data-m=motivacao] .sv-logo-m{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 4px 12px rgba(6,12,32,.5))}#rcdial.tv .sv-m[data-m=motivacao] .sv-mo{text-shadow:0 2px 10px rgba(0,0,0,.55)}#rcdial.tv .sv-mo mark{filter:none}#rcdial.tv .mo-brand{backdrop-filter:none;-webkit-backdrop-filter:none}#rcdial.tv .sv-mo .w{animation-duration:.5s;animation-delay:calc(var(--i)*.05s + .1s)}'+
   '@media (prefers-reduced-motion:reduce){#rcdial .mo-sc,#rcdial .mo-sc *,#rcdial .mo-p,#rcdial .sv-mo .w,#rcdial .mo-bar i{animation:none!important}#rcdial .sv-mo .w{opacity:1;transform:none;filter:none}}';
  function moBuild(){
    if(moInit)return;moInit=true;
    var pn=$('saver').querySelector('.sv-m[data-m=motivacao]');if(!pn)return;
    var st=document.createElement('style');st.textContent=MO_CSS;document.head.appendChild(st);
    var bg=document.createElement('div');bg.className='mo-bg';bg.id='rd-moBg';bg.setAttribute('aria-hidden','true');
    bg.innerHTML='<div class="mo-sc" id="rd-moA"></div><div class="mo-sc" id="rd-moB"></div><div class="mo-vg"></div><div id="rd-moP"></div>';
    pn.insertBefore(bg,pn.firstChild);
    var mo=$('svMo');if(mo&&!pn.querySelector('.mo-bar')){var br=document.createElement('div');br.className='mo-bar';br.id='rd-moBar';br.innerHTML='<i></i>';mo.parentNode.insertBefore(br,mo.nextSibling);}
    var pp='',r=moRnd(99);for(var i=0;i<22;i++){var s=(3+r()*7).toFixed(1);pp+='<span class="mo-p" style="left:'+(r()*100).toFixed(1)+'%;width:'+s+'px;height:'+s+'px;--dx:'+((r()*2-1)*80).toFixed(0)+'px;animation-duration:'+(11+r()*14).toFixed(1)+'s;animation-delay:'+(-r()*20).toFixed(1)+'s"></span>';}
    $('moP').innerHTML=pp;
    fetch(SHARD_BASE+'frases.json').then(function(x){return x.ok?x.json():null;}).then(function(a){
      if(!Array.isArray(a))return;a=a.filter(function(t){return typeof t==='string'&&t.length>=8&&t.length<=180;});
      if(a.length>=300){MO=a;moO=null;moLoaded=true;}
    }).catch(function(){});
  }
  function moNextScene(){
    if(!MO_ORD.length){MO_ORD=MO_SCENES.map(function(_,i){return i;});for(var i=MO_ORD.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=MO_ORD[i];MO_ORD[i]=MO_ORD[j];MO_ORD[j]=x;}if(MO_ORD[0]===moSc&&MO_ORD.length>1){MO_ORD.push(MO_ORD.shift());}}
    return MO_ORD.shift();
  }
  function moPaint(){
    var i=moNextScene(),a=$('moA'),b=$('moB');if(!a||!b)return;moSc=i;
    var nx=moFlip?a:b,pv=moFlip?b:a;moFlip=1-moFlip;
    nx.innerHTML='<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+MO_SCENES[i]()+'</svg>';
    nx.classList.add('on');pv.classList.remove('on');
  }
  function moWords(el,txt){
    el.textContent='';var ws=txt.split(/\s+/),hl=-1,best=-1,i;
    for(i=0;i<ws.length;i++){var n=moNrm(ws[i].replace(/[^\p{L}]/gu,''));var k=MO_KN.indexOf(n);if(k>=0&&k<MO_KN.length-3){hl=i;break;}}
    if(hl<0){for(i=0;i<ws.length;i++){var L=ws[i].replace(/[^\p{L}]/gu,'').length;if(L>best&&L>=6){best=L;hl=i;}}}
    ws.forEach(function(w,ix){var s=document.createElement('span');s.className='w';s.style.setProperty('--i',ix);if(ix===hl){var m=document.createElement('mark');m.textContent=w;s.appendChild(m);}else s.textContent=w;el.appendChild(s);el.appendChild(document.createTextNode(' '));});
  }
  function moShow(){
    moBuild();
    var el=$('svMo'),h=new Date().getHours(),txt=moNext();
    $('svMoK').textContent=h<5?'Boa noite':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
    el.setAttribute('aria-label',txt);moWords(el,txt);moPaint();
    var dur=Math.max(10,Math.min(22,Math.round(6+txt.length/7)));moAt=svN+dur;
    var bar=$('moBar');if(bar){bar.classList.remove('run');void bar.offsetWidth;bar.style.setProperty('--d',dur+'s');bar.classList.add('run');}
  }

  /* opcao: temperatura de onde estou (no protetor Hora e tempo) */
  $('wxMeCk').checked=wmOn;
  $('wxMeCk').addEventListener('change',function(){
    wmOn=this.checked;try{localStorage.setItem('rdWxMe',wmOn?'1':'0');}catch(e){}
    if(wmOn){wmC=null;wmGet(true);$('qmsg').textContent='No protetor Hora e tempo, aparece tamb\u00e9m a temperatura de onde voc\u00ea est\u00e1.';}else wmShow();
  });

  /* botao Volume igual */
  (function(){
    var b=$('veBtn');if(!NV.ok){b.hidden=true;return;}
    b.hidden=false;
    function sync(){b.setAttribute('aria-pressed',NV.on?'true':'false');b.title=NV.on?'Volume igual ligado: as r\u00e1dios tocam com volume parecido (nas r\u00e1dios que permitem)':'Volume igual desligado: cada r\u00e1dio toca no volume original';}
    sync();
    b.addEventListener('click',function(){
      NV.on=!NV.on;try{localStorage.setItem('rdVolEq',NV.on?'1':'0');}catch(e){}sync();
      dialMsg(NV.on?'Volume igual ligado: as r\u00e1dios passam a tocar com volume parecido, nem alto nem baixo demais (s\u00f3 nas r\u00e1dios que permitem esse ajuste).':'Volume igual desligado: cada r\u00e1dio toca no volume original.');
      if(playing&&(web||curSt)){auFor=null;syncAudio();}
    });
  })();

  /* ---------- 22/12: TV (controle remoto, modo TV) e transmitir ---------- */
  var TVUA=/SMART-?TV|SmartTV|Tizen|Web0S|WebOS|NetCast|HbbTV|BRAVIA|\bAFT[A-Z]|Android TV|GoogleTV|Google TV|CrKey|Roku|VIDAA|Viera|PhilipsTV|Opera TV|TV Safari/i.test(navigator.userAgent||''),tvOn=false;
  try{tvOn=localStorage.getItem('rdTv')==='1';}catch(e){}if(TVUA)tvOn=true;
  function tvSync(){var r=document.getElementById('rcdial');if(r)r.classList.toggle('tv',tvOn);$('tvBtn').setAttribute('aria-pressed',tvOn?'true':'false');}
  tvSync();
  if(TVUA)setTimeout(function(){if(!fsOn)pfsOn();setTimeout(function(){try{$('play').focus();}catch(e){}},300);},700);
  $('tvBtn').addEventListener('click',function(){
    tvOn=!tvOn;try{localStorage.setItem('rdTv',tvOn?'1':'0');}catch(e){}tvSync();
    if(tvOn){
      dialMsg('Modo TV ligado: setas do controle andam pelos bot\u00f5es, OK escolhe, CH+ e CH\u2212 trocam de r\u00e1dio e os n\u00fameros sintonizam a frequ\u00eancia (ex.: 929).',10000);
      if(!fsOn)enterFs();setTimeout(function(){try{$('play').focus();}catch(e){}},400);
    }else dialMsg('Modo TV desligado.');
  });
  var TVK={MediaPlayPause:'pp',MediaPlay:'play',MediaPause:'pause',MediaStop:'pause',MediaTrackNext:'next',MediaTrackPrevious:'prev',MediaFastForward:'next',MediaRewind:'prev',ChannelUp:'next',ChannelDown:'prev',GoBack:'back',BrowserBack:'back'};
  var TVC={179:'pp',10252:'pp',415:'play',19:'pause',413:'pause',176:'next',177:'prev',427:'next',428:'prev',10009:'back',461:'back'};
  var tvDg='',tvDgT=0;
  function tvVis(el){if(!el||el.disabled||el.hidden||el.closest('[hidden]'))return false;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;var cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none';}
  function tvMove(dir){
    var root=svOn?$('saver'):(fsOn?$('radio'):document.body),cur=document.activeElement;
    var list=[].filter.call(root.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'),function(x){return x!==cur&&tvVis(x);});
    if(!cur||cur===document.body||!root.contains(cur)){var p0=$('play');if(tvVis(p0)){p0.focus();return true;}if(list[0]){list[0].focus();return true;}return false;}
    var a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2,best=null,bs=1e9;
    list.forEach(function(x){
      var b=x.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,d,o;
      if(dir==='r'){if(b.left<a.right-4&&bx<=ax+4)return;d=Math.max(0,b.left-a.right);o=Math.abs(by-ay);}
      else if(dir==='l'){if(b.right>a.left+4&&bx>=ax-4)return;d=Math.max(0,a.left-b.right);o=Math.abs(by-ay);}
      else if(dir==='d'){if(b.top<a.bottom-4&&by<=ay+4)return;d=Math.max(0,b.top-a.bottom);o=Math.abs(bx-ax);}
      else{if(b.bottom>a.top+4&&by>=ay-4)return;d=Math.max(0,a.top-b.bottom);o=Math.abs(bx-ax);}
      var sc=d+o*2;if(sc<bs){bs=sc;best=x;}
    });
    if(!best)return false;
    best.focus({preventScroll:true});try{best.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}
    return true;
  }
  document.addEventListener('keydown',function(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target||{},tg=t.tagName||'',typing=/^(INPUT|TEXTAREA)$/.test(tg)||t.isContentEditable,k=e.key||'';
    if(!k||k==='Unidentified'){var kc=e.keyCode;k={37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown'}[kc]||((kc>=48&&kc<=57)?String(kc-48):((kc>=96&&kc<=105)?String(kc-96):''));}
    else{k={Left:'ArrowLeft',Right:'ArrowRight',Up:'ArrowUp',Down:'ArrowDown'}[k]||k;}
    var act=TVK[k]||((!k||k==='Unidentified'||tvOn)?TVC[e.keyCode]:null);
    if(!act&&tvOn&&!typing&&(k==='PageUp'||k==='PageDown'))act=k==='PageUp'?'next':'prev';
    if(act){
      if(svOn&&act!=='back'){hideSaver();bump();}
      if(act==='pp')$('play').click();
      else if(act==='play'){if(!playing)$('play').click();}
      else if(act==='pause'){if(playing)$('play').click();}
      else if(act==='next'||act==='prev')seek(act==='next'?1:-1);
      else if(act==='back'){
        if(svOn){hideSaver();bump();}
        else if(!$('svPick').hidden)svPickShow(false);
        else if(!$('shPick').hidden)$('shBtn').click();
        else if(fsOn)leaveFs();
        else return;
      }
      e.preventDefault();e.stopPropagation();return;
    }
    if(!tvOn)return;
    if(/^[0-9]$/.test(k)&&!typing&&tg!=='SELECT'){
      e.preventDefault();e.stopPropagation();if(svOn){hideSaver();bump();}
      tvDg=(tvDg+k).slice(-4);$('qmsg').textContent='Frequ\u00eancia: '+tvDg+'\u2026';clearTimeout(tvDgT);
      tvDgT=setTimeout(function(){var f=$('quick');$('qin').value=tvDg;tvDg='';if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event('submit',{cancelable:true}));},1500);
      return;
    }
    var dir={ArrowRight:'r',ArrowLeft:'l',ArrowDown:'d',ArrowUp:'u'}[k];
    if(!dir)return;
    if(svOn){hideSaver();bump();e.preventDefault();e.stopPropagation();return;}
    if(typing&&(dir==='l'||dir==='r'))return;
    if((t===$('knob')||t===$('vol'))&&(dir==='l'||dir==='r'))return;
    if(tvMove(dir)){e.preventDefault();e.stopPropagation();return;}
    if(dir==='u'||dir==='d'){var sc=fsOn?$('radio'):(document.scrollingElement||document.documentElement);sc.scrollTop+=(dir==='d'?1:-1)*Math.round(window.innerHeight*.6);e.preventDefault();e.stopPropagation();}
  },true);

  /* aviso dentro do dial (visivel tambem em tela cheia) */
  var dTo=document.createElement('div'),dToT=0;dTo.className='rd-toast';dTo.setAttribute('role','status');dTo.setAttribute('aria-live','polite');$('radio').appendChild(dTo);
  function dialMsg(t,ms){$('qmsg').textContent=t;dTo.textContent=t;dTo.classList.add('on');clearTimeout(dToT);dToT=setTimeout(function(){dTo.classList.remove('on');},ms||7000);}
  dTo.addEventListener('click',function(){dTo.classList.remove('on');});



  /* atalhos de teclado (computador) */
  document.addEventListener('keydown',function(e){
    if(svOn&&!$('saver').contains(e.target)){hideSaver();bump();}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target||{},tg=t.tagName||'';
    if(/INPUT|SELECT|TEXTAREA/.test(tg)||t.isContentEditable)return;
    if(!fsOn&&!(t.closest&&t.closest('#rcdial')))return;
    if(t===$('knob')||t===$('vol'))return;
    var k=e.key;
    if(k===' '&&tg!=='BUTTON'){e.preventDefault();$('play').click();}
    else if(k==='f'||k==='F'){e.preventDefault();$('fsBtn').click();}
    else if(fsOn&&(k==='ArrowRight'||k==='ArrowLeft')){e.preventDefault();seek(k==='ArrowRight'?1:-1);}
  });
  $('prev').addEventListener('click',function(){seek(-1);});
  $('next').addEventListener('click',function(){seek(1);});
  $('fine-').addEventListener('click',function(){nbStep(-1);});
  $('fine+').addEventListener('click',function(){nbStep(1);});
  $('nearBox').addEventListener('click',function(e){if(!e.target.closest('.nearoff'))return;cityOnly=true;near=false;applyRegion(true);});
  $('play').addEventListener('click',function(){playing=!playing;if(playing&&astat==='Áudio indisponível aqui'||astat==='Toque em ouvir novamente'){astat='';auFor=null;}update();});
  $('save').addEventListener('click',function(){var s=web||curSt;if(!s){$('qmsg').textContent='Sintonize uma rádio para guardá-la nos presets.';return;}toggleFav(s);$('qmsg').textContent=isFav(s)?s.name+' guardada nos presets.':s.name+' removida dos presets.';});
  $('tseg').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var t=b.dataset.t;tipo=t;touched=true;syncTipo();lastSig='';
    if((t==='FM'||t==='AM')&&(web||band!==t)){web=null;band=t;[].forEach.call($('band').children,function(x){x.setAttribute('aria-pressed',x.dataset.b===band);});curSt=null;renderScale();}
    var c=D.filter(function(x){return match(x)&&(!tipo||x.tipo===tipo);});
    if(!c.length){$('qmsg').textContent='Nenhuma emissora '+(t||'')+' nesta sele\u00e7\u00e3o.';renderMarks();renderGrid();return;}
    $('qmsg').textContent='';
    if(!tipo&&!web)setRaw(raw);else goFirst();
    renderMarks();renderGrid();
  });
  $('band').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.b==='WEB'){$('tseg').querySelector('[data-t="Webradio"]').click();return;}setBand(b.dataset.b);});
  $('presets').addEventListener('click',function(e){var b=e.target.closest('.pre');if(!b||b.disabled)return;var s=favStation(favs[+b.dataset.n]);if(!s)return;if(s.id<0){var r2=D.filter(function(x){return x.name===s.name&&x.uf===s.uf;})[0];if(r2)s=r2;}tuneTo(s);});
  $('rate').addEventListener('click',function(e){var b=e.target.closest('.rs');if(!b||!curSt)return;var n=+b.dataset.s;vote(curSt,mine[curSt.pid]===n?0:n);});
  $('lChips').addEventListener('click',function(e){if(!e.target.closest('.alt'))return;altI=(altI+1)%lockList.length;curSt=lockList[altI];lastSig='';update();});

  function qHay(s){var f=s.f,x=' ';if(s.tipo==='FM'&&isFinite(f)){var t=Number(f).toFixed(1);x+=t+' '+t.replace('.',',')+' '+t.replace('.','');}else if(s.tipo==='AM'&&isFinite(f))x+=String(Math.round(f));return nrm(s.name+' '+(s.city||'')+' '+(s.pais||'')+x);}
  var qLast='';
  function qFind(t){
    var nq=nrm(t).replace(/\s+/g,' ').trim(),w=nq.split(' '),out=[];
    D.forEach(function(s){
      if(onlyOk&&DOWNN&&DOWN[s.pid])return;
      var nn=nrm(s.name),h=qHay(s),sc=0;
      if(nn.indexOf(nq)===0)sc=6;else if(nn.indexOf(nq)>=0)sc=5;else if(h.indexOf(nq)>=0)sc=3;
      else if(w.every(function(k){return h.indexOf(k)>=0;}))sc=w.every(function(k){return nn.indexOf(k)>=0;})?2:1;
      if(!sc)return;if(match(s))sc+=0.5;out.push([sc,s]);
    });
    out.sort(function(a,b){return b[0]-a[0]||a[1].name.localeCompare(b[1].name,'pt-BR');});
    return out.map(function(x){return x[1];});
  }
  $('quick').addEventListener('submit',function(e){
    e.preventDefault();
    var r0=$('qin').value.trim(),r=r0.replace(',','.');if(!r)return;
    var v=Number(r);
    if(!/^\d+(\.\d+)?$/.test(r)){
      var hs=qFind(r0);
      if(!hs.length){$('qmsg').textContent='Nenhuma r\u00e1dio encontrada para \u201c'+r0+'\u201d. Tente outro nome ou a frequ\u00eancia.';return;}
      var s1=hs[0];tuneTo(s1);
      var q0=q,ml=false;if(hs.length>1){q=r0;ml=listAll().length>1;}
      if(ml){$('fq').value=r0;qLast=r0;setTab('all');}
      else{q=(q0&&q0===qLast)?'':q0;if(q0&&q0===qLast){$('fq').value='';qLast='';refilter();}}
      $('qmsg').textContent='Sintonizado: '+s1.name+' ('+fmt(s1)+') \u00b7 '+loc(s1)+(ml?'. Veja os outros resultados na lista abaixo.':'.');
      $('qin').value='';return;
    }
    if(!isFinite(v)||v<=0){$('qmsg').textContent='Digite uma frequência válida, como 929 ou 1470, ou o nome da rádio.';return;}
    var fm=(v>=760&&v<=1080)?v/10:(v>=76&&v<=108?v:null);
    if(fm!==null){if(band!=='FM')setBand('FM');setRaw(fm);$('qmsg').textContent=curSt?'Sintonizado: '+curSt.name+' ('+fmt(curSt)+')'+(lockList.length>1?' e mais '+(lockList.length-1)+' nesta frequência.':'.'):'Nenhuma rádio em '+fmtF(freq,'FM')+' MHz.';}
    else if(v>=530&&v<=1700){if(band!=='AM')setBand('AM');setRaw(v);$('qmsg').textContent=curSt?'Sintonizado: '+curSt.name+' ('+fmt(curSt)+')'+(lockList.length>1?' e mais '+(lockList.length-1)+' nesta frequência.':'.'):'Nenhuma rádio em '+Math.round(freq)+' kHz.';}
    else{$('qmsg').textContent='Fora da faixa: FM de 76 a 108 MHz e AM de 530 a 1700 kHz.';return;}
    $('qin').value='';
  });

  /* lista */
  $('fUf').addEventListener('change',function(){uf=this.value;city='';near=false;cityOnly=false;applyRegion(true);});
  $('fCid').addEventListener('change',function(){city=this.value;near=false;cityOnly=false;applyRegion(true);});
  function findCity(){var el=$('fcs'),ok=pickCity(el.value);el.parentNode.classList.toggle('bad',!ok&&!!el.value.trim());}
  $('fcs').addEventListener('input',function(){this.parentNode.classList.remove('bad');sugShow();});
  $('fcs').addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'&&sugL.length){e.preventDefault();sugI=(sugI+1)%sugL.length;sugMark();}
    else if(e.key==='ArrowUp'&&sugL.length){e.preventDefault();sugI=(sugI<=0?sugL.length:sugI)-1;sugMark();}
    else if(e.key==='Escape'){sugHide();}
    else if(e.key==='Enter'){e.preventDefault();if(sugI>=0&&sugL[sugI])pickCity(sugL[sugI].c+' \u00b7 '+sugL[sugI].l);else findCity();}
  });
  $('fcs').addEventListener('blur',function(){setTimeout(sugHide,160);});
  $('fcs').addEventListener('focus',function(){if(this.value)sugShow();});
  $('sug').addEventListener('mousedown',function(e){var li=e.target.closest('li');if(!li)return;e.preventDefault();var x=sugL[+li.dataset.i];if(x)pickCity(x.c+' \u00b7 '+x.l);});
  var qT=0;$('fq').addEventListener('input',function(){var v=this.value;clearTimeout(qT);qT=setTimeout(function(){q=v.trim();if(tab==='freq')setTab('all');else refilter();},180);});
  $('tFreq').addEventListener('click',function(){setTab('freq');});
  $('tAll').addEventListener('click',function(){setTab('all');});
  $('tFav').addEventListener('click',function(){setTab('fav');});
  $('tTop').addEventListener('click',function(){setTab('top');});
  $('more').addEventListener('click',function(){shown+=48;lastSig='';renderGrid();});
  $('grid').addEventListener('click',function(e){
    var el=e.target.closest('[data-go],[data-fav],[data-c],[data-gn]');if(!el)return;
    if(el.dataset.go!==undefined){if(el.tagName==='A'){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();}tuneTo(D[+el.dataset.go],true);var r=$('radio').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('radio').scrollIntoView({behavior:'smooth',block:'center'});}
    else if(el.dataset.fav!==undefined)toggleFav(D[+el.dataset.fav]);
    else if(el.dataset.c!==undefined){uf=el.dataset.u;city=el.dataset.c;near=false;cityOnly=false;applyRegion(true);}
    else if(el.dataset.gn!==undefined){pickGenre(el.dataset.gn);}
  });
  addEventListener('resize',function(){var n=$('scale').clientWidth<480;if(n!==lastNarrow&&loaded)renderScale();});

  /* ---------- início ---------- */
  setVol(.6);renderPresets();$('lFreq').textContent='--,-';
  function syncOk(){var b=$('okTg');if(!b)return;b.hidden=!DOWNN;b.setAttribute('aria-pressed',onlyOk);}
  (function(){fetch(SHARD_BASE+'down.json').then(function(r){return r.ok?r.json():[];}).then(function(a){if(!Array.isArray(a))return;a.forEach(function(k){DOWN[k]=1;});DOWNN=a.length;syncOk();if(loaded&&onlyOk&&DOWNN){if(!touched&&!playing&&!rawStart&&curSt&&DOWN[curSt.pid]){var n0=pickStart();if(n0&&n0!==curSt)tuneTo(n0,false);}lastSig='';scopeSig='';buildFilters();renderMarks();if(web)update();else setRaw(raw);}}).catch(function(){});})();
  $('okTg').addEventListener('click',function(){onlyOk=!onlyOk;try{localStorage.setItem(OKK,onlyOk?'1':'0');}catch(e){}syncOk();applyRegion(!!onlyOk&&(!curSt||!match(curSt)));$('qmsg').textContent=onlyOk?'Mostrando só rádios com áudio funcionando ('+DOWNN+' ocultadas).':'Mostrando também as rádios sem áudio.';});
  (function(){var m=/[?&]r=([0-9A-Za-z_-]{1,40})/.exec(location.search);if(!m)return;var n=0,t=setInterval(function(){if(++n>180){clearInterval(t);return;}if(!loaded||sample)return;var s=D.filter(function(x){return x.pid===m[1];})[0];if(s){clearInterval(t);tuneTo(s);try{$('radio').scrollIntoView({block:'start'});}catch(e){}}},500);})();
  /* lista pronta publicada pelo robo (1 requisicao); se falhar, cai no feed do Blogger */
  function loadFast(){
    var ctl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctl)ctl.abort();},8000);
    return fetch(SHARD_BASE+'dial.json',ctl?{signal:ctl.signal}:{}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('dial '+r.status);return r.json();}).then(function(j){
      var rows=(j&&j.d)||[];if(rows.length<20)throw new Error('vazio');
      /* valida cada linha: so aceita caminho do proprio site, id numerico e tipos esperados */
      rows=rows.filter(function(r){return Array.isArray(r)&&typeof r[0]==='string'&&(r[1]==='FM'||r[1]==='AM'||r[1]==='Webradio')&&(r[1]==='Webradio'||(typeof r[2]==='number'&&r[2]>0&&r[2]<2000))&&/^\/\d{4}\/\d{2}\/[\w.-]+\.html$/.test(r[6]||'')&&/^\d{6,25}$/.test(r[7]||'');}).map(function(r){r=r.slice(0,10);r[0]=r[0].slice(0,120);r[3]=String(r[3]||'').slice(0,80);r[6]='https://www.radiocol.com.br'+r[6];return r;});
      if(rows.length<20)throw new Error('invalido');
      useData(rows,false);writeCache(rows);
    });
  }
  (function(){
    var ok=$('okTg');if(!ok||!ok.parentNode)return;
    var st=document.createElement('style');st.textContent='.rd-st{margin-top:12px;padding:14px;border-radius:16px;background:linear-gradient(180deg,rgba(20,32,62,.96),rgba(10,18,40,.96));border:1px solid rgba(125,211,252,.25);color:#dbe6ff}.rd-st[hidden]{display:none}.rd-st b{display:block;font:700 14px Inter,system-ui,sans-serif}.rd-st small{display:block;margin:2px 0 10px;opacity:.75;font:400 12.5px/1.4 Inter,system-ui,sans-serif}.rd-st .o{display:flex;flex-direction:column;gap:8px}.rd-st button.o1{display:flex;align-items:center;gap:10px;text-align:left;min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid rgba(125,211,252,.25);background:rgba(255,255,255,.04);color:inherit;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}.rd-st button.o1[aria-pressed=true]{border-color:#34d399;background:rgba(52,211,153,.12)}.rd-st button.o1 span{opacity:.7;font-weight:400;font-size:12px;display:block}';
    document.head.appendChild(st);
    var b=document.createElement('button');b.type='button';b.className='tl-b';b.id='rd-stBtn';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','rd-stPick');b.title='Escolher onde o dial começa';
    b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span>Início</span>';
    ok.parentNode.insertBefore(b,ok.nextSibling);
    var pk=document.createElement('div');pk.className='rd-st';pk.id='rd-stPick';pk.hidden=true;
    var tools=ok.parentNode;tools.parentNode.insertBefore(pk,tools.nextSibling);
    function nm(c){if(c&&c.raw&&!c.pid)return (c.band==='AM'?c.raw+' kHz':String(c.raw).replace('.',',')+' MHz');return c&&c.name?c.name+(c.tipo==='Webradio'?'':' · '+(c.tipo==='AM'?c.f+' kHz':String(c.f).replace('.',',')+' MHz')):'';}
    function draw(){
      var m=startPref(),fx=lsGet(STK),la=lsGet(LSK),cur=curSt&&curSt.pid?curSt:null;
      pk.innerHTML='<b>Onde o dial começa</b><small>Vale a partir da próxima visita neste aparelho.</small><div class="o">'+
       '<button type="button" class="o1" data-m="last" aria-pressed="'+(m==='last')+'">Última frequência que sintonizei<span>'+(la?nm(la):'Aparece depois que você sintonizar')+'</span></button>'+
       '<button type="button" class="o1" data-m="fixed" aria-pressed="'+(m==='fixed')+'"'+(cur||(fx&&fx.pid)?'':' disabled')+'>'+(cur?'Sempre nesta rádio':'Sempre na mesma rádio')+'<span>'+(cur?nm(cur):fx&&fx.pid?nm(fx):'Sintonize uma rádio e volte aqui')+'</span></button>'+
       '<button type="button" class="o1" data-m="default" aria-pressed="'+(m==='default')+'">Padrão do Radiocol<span>A menor frequência com uma rádio no ar</span></button></div>';
    }
    b.addEventListener('click',function(){var o=pk.hidden;pk.hidden=!o;b.setAttribute('aria-expanded',String(o));if(o)draw();});
    pk.addEventListener('click',function(e){
      var x=e.target.closest&&e.target.closest('.o1');if(!x||x.disabled)return;var m=x.getAttribute('data-m');
      if(m==='fixed'){var c=curSt&&curSt.pid?curSt:null,old=lsGet(STK);if(c)lsSet(STK,{m:'fixed',pid:c.pid,name:c.name,f:c.f,tipo:c.tipo});else if(old&&old.pid)lsSet(STK,{m:'fixed',pid:old.pid,name:old.name,f:old.f,tipo:old.tipo});else return;}
      else{var o2=lsGet(STK)||{};o2.m=m;lsSet(STK,o2);}
      draw();$('qmsg').textContent=m==='last'?'O dial vai abrir na última frequência que você sintonizou.':m==='fixed'?'O dial vai abrir sempre na rádio escolhida.':'O dial vai abrir no padrão do Radiocol.';
    });
  })();

  /* 28/12: auto play. Toca a radio inicial quando o dial carrega. O Chrome costuma bloquear som sem toque: nesse caso o primeiro toque, clique ou tecla em qualquer lugar da pagina liga a radio */
  (function(){
    try{if(localStorage.getItem('rdAuto')==='0')return;}catch(e){}
    var n=0,sent=false,armed=false,EV=['mousedown','pointerup','touchend','keydown'];
    function off(){EV.forEach(function(x){document.removeEventListener(x,arm,true);});armed=false;}
    function arm(e){
      if(e.type==='keydown'&&(e.key==='Escape'||e.key==='Tab'||e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta'))return;
      off();
      if(playing||!(web||curSt))return;
      if(e.target&&e.target.closest&&e.target.closest('#rd-play'))return;
      $('play').click();
    }
    function listen(){if(armed)return;armed=true;EV.forEach(function(x){document.addEventListener(x,arm,true);});}
    var iv=setInterval(function(){
      if(++n>80){clearInterval(iv);return;}
      if(!loaded||!(web||curSt)){if(touched)clearInterval(iv);return;}
      if(!sent){
        if(touched||playing){clearInterval(iv);return;}
        sent=true;$('play').click();return;
      }
      if(playing&&astat==='No ar'){clearInterval(iv);off();return;}
      if(playing&&au&&au.paused&&astat==='Toque em ouvir novamente'){
        clearInterval(iv);playing=false;astat='';auFor=null;update();listen();
      }
    },500);
  })();
  var cached=readCache();
  if(cached)useData(cached,false);
  else loadFast().catch(function(){return loadProgressive();}).catch(function(e){if(!loaded)useData(SAMPLE_ROWS,true);});
  setTimeout(function(){if(!loaded){useData(SAMPLE_ROWS,true);}},30000);
})();
