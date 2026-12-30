/* ---------- recursos da plataforma: app instalado, usuários, anexos, downloads ---------- */
let DESK=null,USR=null,ME='',ASSETS=null,DL=null,MCP=null;const SUPA_PROJ='saovgdnepweivuzzsvqr';const NAMES={};
(async()=>{
  const use=n=>(window.claude?.use?.(n)||Promise.resolve(null)).catch(()=>null);
  [DESK,USR,ASSETS,DL,MCP]=await Promise.all(['desktop','user','assets','downloads','mcp'].map(use));
  try{ME=USR?(await USR.id())||'':''}catch(e){}
  if(DESK?.app?.dock){try{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2b2e31';x.fillRect(0,0,256,256);x.fillStyle='#43a047';x.beginPath();x.ellipse(118,112,74,50,-0.3,0,Math.PI*2);x.fill();x.strokeStyle='#2b2e31';x.lineWidth=10;x.beginPath();x.moveTo(60,100);x.lineTo(170,66);x.moveTo(70,136);x.lineTo(180,102);x.stroke();x.fillStyle='#d7dadc';x.fillRect(30,170,196,22);x.fillStyle='#fff';[70,186].forEach(cx=>{x.beginPath();x.arc(cx,206,22,0,Math.PI*2);x.fill()});DESK.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{})}catch(e){}}
  render();
})();
const temRede=()=>!!DESK?.childProcess;
async function getJSON(url){
  if(!/^https:\/\/[a-z0-9.\/_-]+$/i.test(url))throw new Error('url');
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);const r=await fetch(url,{signal:c.signal});clearTimeout(t);if(r.ok)return await r.json();if(r.status===404)throw new Error('404')}catch(e){if(e.message==='404')throw e;if(!temRede())throw new Error('sem_rede')}
  const win=(await DESK.os.platform())==='win32',r=await DESK.childProcess.exec(win?`curl.exe -s -m 15 "${url}"`:`curl -s -m 15 '${url}'`,{timeout:20000});
  if(!r.stdout.trim())throw new Error('vazio');return JSON.parse(r.stdout);
}
async function instalarMsg(){const st=await DESK?.install?.state?.().catch(()=>'unavailable');
  return st==='available'?' <button type="button" class="btn" data-act="instalar">Instalar como app</button>':st==='installed'?' <button type="button" class="btn" data-act="abrirApp">Abrir o app</button>':''}
function normCnpj(j,src){return src==='b'?{nome:j.razao_social,fant:j.nome_fantasia,cep:j.cep,rua:[j.descricao_tipo_de_logradouro,j.logradouro].filter(Boolean).join(' '),num:j.numero,comp:j.complemento,bairro:j.bairro,cidade:j.municipio,uf:j.uf,fone:j.ddd_telefone_1,email:j.email,sit:j.descricao_situacao_cadastral,ativ:j.cnae_fiscal_descricao}
  :{nome:j.nome,fant:j.fantasia,cep:j.cep,rua:j.logradouro,num:j.numero,comp:j.complemento,bairro:j.bairro,cidade:j.municipio,uf:j.uf,fone:j.telefone,email:j.email,sit:j.situacao,ativ:j.atividade_principal?.[0]?.text}}
async function supaSQL(fn,arg){if(!MCP)throw new Error('sem_supa');
  const r=await MCP.callTool('Supabase','execute_sql',{project_id:SUPA_PROJ,query:`select ${fn}('${arg}') as j`});
  const pl=r?.payload;let txt=typeof pl==='string'?pl:(typeof pl?.result==='string'?pl.result:JSON.stringify(pl));
  const m=txt.match(/<untrusted-data-[^>]+>\s*([\s\S]*?)\s*<\/untrusted-data/);const rows=JSON.parse(m?m[1]:txt);const j=rows?.[0]?.j;if(!j)throw new Error('resposta vazia');if(j.erro)throw new Error(j.erro);return j}
async function consultaSupa(d){const j=await supaSQL('erp.consulta_cnpj',d);return normCnpj(j.dados,j.fonte)}
async function consultaRede(d){let j;try{j=await getJSON('https://brasilapi.com.br/api/cnpj/v1/'+d);return normCnpj(j,'b')}catch(e){if(e.message==='sem_rede')throw e;j=await getJSON('https://receitaws.com.br/v1/cnpj/'+d);if(j.status==='ERROR')throw new Error(j.message||'não encontrado');return normCnpj(j,'r')}}
const limpaG=g=>{const o={};Object.entries(g||{}).forEach(([k,v])=>{if(v!=null&&v!=='')o[k]=String(v).slice(0,300)});return o};
function preencher(g){
  const tc=s=>String(s||'').toLowerCase().replace(/(^|\s|-)(\p{L})/gu,(a,b,c)=>b+c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g,w=>w.toLowerCase());
  const set=(k,v,f)=>{const i=document.getElementById('f_'+k);if(i&&v&&!String(i.value).trim())i.value=f?f(v):v};
  const n=document.getElementById('f_nome');if(n&&g.nome)n.value=String(g.nome).toUpperCase();
  set('fant',g.fant);set('cep',g.cep,fmtCep);set('rua',g.rua&&tc(g.rua));set('num',g.num);set('comp',g.comp);set('bairro',g.bairro&&tc(g.bairro));set('cidade',g.cidade&&tc(g.cidade));set('fone',g.fone);set('email',g.email&&String(g.email).toLowerCase());
  const u=document.getElementById('f_uf');if(u&&g.uf)u.value=String(g.uf).toUpperCase();const p=document.getElementById('f_pessoa');if(p)p.value='J';const f=document.getElementById('rf');if(f)f.dataset.dirty='1';
  return `<span class="ok">Dados preenchidos pela Receita.</span> Situação: <b style="color:${/ativa/i.test(g.sit||'')?'var(--ok)':'var(--bad)'}">${esc(g.sit||'—')}</b>${g.ativ?` · <span class="mute">${esc(g.ativ)}</span>`:''}`}
let consTimer=null;
async function cnpjBusca(){
  const el=document.getElementById('f_doc'),m=document.getElementById('m_doc'),d=dig(el.value);el.value=fmtDoc(el.value);
  if(d.length!==14||!cnpjOk(d)||S.cli.find(c=>c.id!==REC?.id&&dig(c.doc)===d)){m.innerHTML=docMsg(el.value,REC?.id)||'<span class="bad">Digite o CNPJ ou CPF.</span>';return}
  const cache=(S.cons||[]).find(x=>x.id===d&&x.st==='ok'&&Date.now()-new Date(x.em).getTime()<30*864e5);
  if(cache){m.innerHTML=preencher(cache.g)+' <span class="small mute">(consulta de '+fmtEm(cache.em)+')</span>';return}
  m.innerHTML='<span class="mute">Consultando a Receita Federal…</span>';
  try{const g=await consultaRede(d);m.innerHTML=preencher(g);if(MODE==='db'||MODE==='demo'){const o=(S.cons||(S.cons=[])).find(x=>x.id===d);const rec={id:d,st:'ok',g:limpaG(g),em:new Date().toISOString(),por:ME};o?Object.assign(o,rec):S.cons.push(rec);save()}return}
  catch(e){if(e.message!=='sem_rede'){m.innerHTML=`<span class="bad">CNPJ não encontrado na consulta (${esc(e.message)}).</span>`;return}}
  if(MCP){m.innerHTML='<span class="mute">Consultando a Receita pelo Supabase…</span>';try{const g=await consultaSupa(d);m.innerHTML=preencher(g);if(MODE==='db'||MODE==='demo'){const o=(S.cons||(S.cons=[])).find(x=>x.id===d);const rec={id:d,st:'ok',g:limpaG(g),em:new Date().toISOString(),por:ME};o?Object.assign(o,rec):S.cons.push(rec);save()}return}
    catch(e){if(/não encontrado|nao encontrado|invalido/i.test(e.message)){m.innerHTML=`<span class="bad">CNPJ não encontrado na consulta (${esc(e.message)}).</span>`;return}}}
  if(MODE!=='db'){m.innerHTML=`<span class="ok">CNPJ válido.</span> Para buscar os dados aqui, deixe o app instalado aberto num computador da usina.${await instalarMsg()} <a href="https://solucoes.receita.fazenda.gov.br/Servicos/cnpjreva/Cnpjreva_Solicitacao.aspx" target="_blank" rel="noopener">Consultar na Receita ↗</a>`;return}
  const o=S.cons.find(x=>x.id===d),pedido={id:d,st:'pendente',pedido:new Date().toISOString(),pedPor:ME,g:null,erro:''};o?Object.assign(o,pedido):S.cons.push(pedido);save();
  m.innerHTML='<span class="mute">Consulta enviada ao computador da usina. Aguardando resposta…</span>';
  clearInterval(consTimer);const t0=Date.now();consTimer=setInterval(()=>{const x=S.cons.find(y=>y.id===d),mm=document.getElementById('m_doc');if(!mm||dig(document.getElementById('f_doc')?.value)!==d){clearInterval(consTimer);return}
    if(x?.st==='ok'){clearInterval(consTimer);mm.innerHTML=preencher(x.g)}
    else if(x?.st==='erro'){clearInterval(consTimer);mm.innerHTML=`<span class="bad">CNPJ não encontrado (${esc(x.erro)}).</span>`}
    else if(Date.now()-t0>45000){clearInterval(consTimer);mm.innerHTML=`<span class="bad">Nenhum computador da usina respondeu.</span> Abra o app instalado em um computador (Configurações → Consultas de CNPJ) e tente de novo. <a href="https://solucoes.receita.fazenda.gov.br/Servicos/cnpjreva/Cnpjreva_Solicitacao.aspx" target="_blank" rel="noopener">Consultar na Receita ↗</a>`}},1000);
}
/* computador da usina: atende as consultas pedidas pelo celular e pelo navegador */
let servindo=false,ultimoServ=0,servCount=0;
async function servidorPronto(){if(!temRede()||MODE!=='db')return false;try{return (await DESK.permissions.state('full-access'))==='granted'}catch(e){return false}}
setInterval(async()=>{if(servindo||!(await servidorPronto()))return;const pend=(S.cons||[]).filter(x=>x.st==='pendente'&&Date.now()-new Date(x.pedido).getTime()<5*60000);if(!pend.length)return;servindo=true;
  for(const x0 of pend.slice(0,3)){const id=x0.id,cur=()=>S.cons.find(y=>y.id===id);Object.assign(cur(),{st:'processando',proc:ME});save();let r;try{const g=await consultaRede(id);r={st:'ok',g:limpaG(g),em:new Date().toISOString(),por:ME}}catch(e){r={st:'erro',erro:String(e.message||e).slice(0,120)}}const c=cur();if(c)Object.assign(c,r);else S.cons.push({id,...r});save();servCount++;ultimoServ=Date.now()}
  servindo=false},3000);
async function cepBusca(p){
  const el=document.getElementById('f_'+p+'cep'),d=dig(el.value);if(d.length!==8){toast('Digite um CEP com 8 números.');return}el.value=fmtCep(d);
  let j;try{j=await getJSON('https://brasilapi.com.br/api/cep/v1/'+d)}catch(e){if(e.message==='sem_rede'){if(MCP){try{j=(await supaSQL('erp.consulta_cep',d)).dados}catch(x){toast('CEP não encontrado.');return}}else{toast('A busca de CEP funciona no app instalado no computador ou com o Supabase conectado. Use a lupa da cidade.');return}}else try{const v=await getJSON('https://viacep.com.br/ws/'+d+'/json/');if(v.erro)throw 0;j={street:v.logradouro,neighborhood:v.bairro,city:v.localidade,state:v.uf}}catch(e2){toast('CEP não encontrado.');return}}
  const s=(k,v)=>{const i=document.getElementById('f_'+p+k);if(i&&v)i.value=v};if(!document.getElementById('f_'+p+'rua')&&document.getElementById('f_'+p+'end')){const en=document.getElementById('f_'+p+'end');const t=[j.street,j.neighborhood].filter(Boolean).join(' - ');if(t&&!en.value.trim())en.value=t}s('rua',j.street);s('bairro',j.neighborhood);s('cidade',j.city);s('uf',j.state);{const fm=el.closest('form');if(fm)fm.dataset.dirty='1'}toast('Endereço preenchido pelo CEP.')}
/* nomes de usuários */
const quem=id=>id?`<span data-uid="${esc(id)}">…</span>`:'';
async function nomes(){if(!USR)return;const els=[...document.querySelectorAll('[data-uid]')];if(!els.length)return;const ids=[...new Set(els.map(e=>e.dataset.uid))];
  try{const ps=await USR.profiles(ids);els.forEach(e=>e.textContent=(ps?.[e.dataset.uid]?.name)||'Usuário')}catch(e){els.forEach(x=>x.textContent='Usuário')}}
const carimbo=()=>({por:ME,em:new Date().toISOString()});
const fmtEm=s=>{if(!s)return '';const d=new Date(s);return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} - ${pad(d.getHours())}:${pad(d.getMinutes())}`};
/* anexos */
const blobUrl=id=>(window.__blobUrl||(i=>'/_blob/'+i))(id);
async function anexarEm(recs,arqs){toast('Enviando documento…');const lst=[];for(const f of arqs){try{const a=await ASSETS.upload(f);lst.push({id:a.id,nome:f.name,tipo:a.contentType||f.type,...carimbo()})}catch(x){toast('Não foi possível anexar '+f.name+'.')}}
  if(lst.length){recs.forEach(r=>{r.anexos=[...(r.anexos||[]),...lst]});save();render();toast(`${lst.length} documento(s) anexado(s)${recs.length>1?` às ${recs.length} parcelas`:''}.`)}}
function anexosCard(rec,kind){const L=rec.anexos||[];
  return `<div class="card"><div class="ch"><span style="font-size:13px;text-transform:uppercase;color:var(--mute)">${kind==='tit'?'Documentos (anexos)':'Anexos'}</span>${ASSETS&&rec.id?`<label class="btn" style="cursor:pointer">Adicionar +<input type="file" hidden data-anexo="${kind}" multiple></label>`:''}</div>
  <div class="cb">${L.map((a,i)=>`<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)">${/^image\//.test(a.tipo||'')?`<img src="${esc(blobUrl(a.id))}" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:4px">`:'<span class="ib2">'+I('M6 2h9l5 5v15H6zM14 2v6h6')+'</span>'}<div style="flex:1"><a href="${esc(blobUrl(a.id))}" target="_blank" rel="noopener">${esc(a.nome)}</a><div class="small mute">${quem(a.por)} · ${fmtEm(a.em)}</div></div><button type="button" class="ib" data-act="anexoRem" data-id="${kind}" data-n="${i}" aria-label="Remover anexo">${I('M18 6L6 18M6 6l12 12')}</button></div>`).join('')||`<div class="small mute">${ASSETS?(rec.id?'Comprovantes, notas e fotos do registro.':'Salve o registro para anexar arquivos.'):'Anexos disponíveis para quem tem acesso de edição ao aplicativo.'}</div>`}</div></div>`}
function recAtual(kind){return kind==='emp'?emp(REC.id):kind==='ped'?S.ped.find(x=>x.id===REC.id):(cur==='receber'?S.rec:S.pag).find(x=>x.id===REC.id)}
document.addEventListener('change',async e=>{const el=e.target;if(!el.dataset?.anexo||!el.files.length)return;const kind=el.dataset.anexo,r=recAtual(kind);if(!r||!ASSETS)return;
  toast('Enviando anexo…');for(const f of el.files){try{const a=await ASSETS.upload(f);(r.anexos=r.anexos||[]).push({id:a.id,nome:f.name,tipo:a.contentType||f.type,...carimbo()})}catch(x){toast('Não foi possível anexar '+f.name+'.')}}save();render();toast('Anexo salvo.')});
/* exportar e imprimir */
async function baixar(nome,txt){if(!DL){copiar(txt,'Este ambiente não permite baixar arquivos; conteúdo copiado.');return}try{await DL.save({filename:nome,data:txt});}catch(e){if(e?.code!=='declined')toast('Não foi possível baixar: '+(e?.message||e?.code||''))}}
async function imprimir(){if(DESK?.window?.print){try{await DESK.window.print();return}catch(e){}}
  const main=document.getElementById('main').cloneNode(true);main.querySelectorAll('button,input,select,.bar1,.lbar').forEach(x=>x.remove());
  const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
  await baixar(`${document.querySelector('.tabs a.on')?.textContent||'relatorio'} ${today()}.html`,`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Impressão</title><style>${css}body{background:#fff}main{padding:0}</style></head><body onload="print()"><main>${main.innerHTML}</main></body></html>`);toast('Abra o arquivo baixado: ele já abre a janela de impressão.')}
/* ---------- relatórios por módulo ---------- */
const mes=d=>d?d.slice(0,7).split('-').reverse().join('/'):'—';
const relPlaca=c=>c.placa||S.fro.find(f=>f.id===c.cam)?.placa||c.cam||'—';
const relBomb=p=>{const b=p.bomba||{};return b.op||(b.emp?(eqMem(b.emp)?.nome||empN(b.emp)):'')||b.bombista||(b.veic?(S.fro.find(f=>f.id===b.veic)?.placa||b.veic):'')||'Sem bomba'};
const relEnd=p=>p?((p.obra||p.end||'—')+(p.cidade?' · '+p.cidade:'')):'—';
const relPedFat=f=>S.ped.find(p=>p.id===f.ped);
/* Valor de cada remessa igual ao que foi faturado: remessa faturada recebe a parte dela na fatura (inclui bomba e serviços);
   remessa ainda não faturada vale m³ × preço + parte da bomba do pedido. Assim pedidos, produção e faturamento somam o mesmo. */
let RVM={k:'',m:null};
function remVals(){const k=S.ped.length+'|'+S.fat.length+'|'+Math.floor(Date.now()/3000);if(RVM.k===k&&RVM.m)return RVM.m;
  const byNum=new Map(S.fat.map(f=>[f.num,f])),rems=new Map();S.ped.forEach(p=>(p.cargas||[]).forEach(c=>{if(c.rem)rems.set(c.rem,{p,c})}));
  const m=new Map();S.fat.forEach(f=>{const rs=(f.rems||[]).map(r=>rems.get(r)).filter(Boolean);const tv=rs.reduce((x,y)=>x+vFat(y.c),0);rs.forEach(({c})=>m.set(c,(m.get(c)||0)+(tv?(+f.valor||0)*vFat(c)/tv:(+f.valor||0)/rs.length)))});
  S.ped.forEach(p=>(p.cargas||[]).forEach(c=>{if(m.has(c))return;const f=c.fat&&byNum.get(c.fat);if(f&&!(f.rems||[]).length){const irm=(p.cargas||[]).filter(x=>x.fat===c.fat),tv=irm.reduce((x,y)=>x+(+y.vol||0),0);m.set(c,tv?(+f.valor||0)*(+c.vol||0)/tv:0)}}));
  RVM={k,m};return m}
const remValor=(p,c)=>{const m=remVals();if(m.has(c))return m.get(c);const v=vFat(c);return v*pFat(p,c)+((+p.bomba?.valor||0)*(p.vol?v/p.vol:0))};
const pedValor=p=>{const cs=(p.cargas||[]).filter(c=>c.st!=='cancelada'&&c.st!=='Cancelada');if(!cs.length)return pedTot(p);const m=remVals();const vf=cs.filter(c=>m.has(c));const volF=vf.reduce((x,c)=>x+(+c.vol||0),0);return vf.reduce((x,c)=>x+m.get(c),0)+Math.max(0,(+p.vol||0)-volF)*(+p.preco||0)+(vf.length?0:(+p.bomba?.valor||0))+(vf.length?0:itTot(p)+concTot(p))};
const relAtraso=t=>Math.max(0,Math.round((new Date(today())-new Date(t.venc))/864e5));
const relFaixa=t=>{const d=relAtraso(t);return d<=30?'1 a 30 dias':d<=60?'31 a 60 dias':d<=90?'61 a 90 dias':'Mais de 90 dias'};
let COMPROP={};
/* data do período: agrupar por Emissão usa a emissão; por Vencimento usa o vencimento; nos demais vale a escolha da caixa */
/* bombista do pedido: nome, '?' quando tem bomba sem bombista, '' sem bomba */
const bombN=p=>{const b=p&&p.bomba;if(!b)return '';const n=b.op||(b.emp?(eqMem(b.emp)?.nome||empN(b.emp)):'')||b.bombista||'';return n||(+b.valor>0||b.veic?'?':'')};
const bombCel=p=>{const n=bombN(p);return !n?'<span class="small mute">—</span>':n==='?'?'<b style="color:var(--warn)">Sem bombista</b>':esc(n)};
const relPDk=()=>{const g=q('g','');return g==='Emissão'?'emi':g==='Vencimento'?'venc':q('pd','venc')};
const relPD=t=>relPDk()==='emi'?(t.emi||t.venc):t.venc;
const REL={
  comissoes:{t:'Comissões',src:(a,b)=>{const its=comItens({ped:S.ped,fat:S.fat,rec:S.rec},comBase());COMPROP=comTot(its);return its.filter(x=>x.d>=a&&x.d<=b)},dt:x=>x.d,
    g:{Vendedor:x=>vendN(x.vend)||'—','Mês':x=>mes(x.d),Cliente:x=>empN(x.cli)},
    v:[['Documentos',()=>1,fmt0],['Base',x=>x.valor,fmt],['Comissão',x=>comItem(x,COMPROP),fmt]],det:x=>[x.doc,br(x.d),empN(x.cli),vendN(x.vend)]},
  cobranca:{t:'Cobrança (vencidos)',src:()=>S.rec.filter(t=>saldo(t)>=1&&t.venc<today()),dt:t=>t.venc,so:{},
    g:{Cliente:t=>empN(t.emp),'Faixa de atraso':t=>relFaixa(t),'Mês de vencimento':t=>mes(t.venc),Vendedor:t=>{const p=S.ped.find(x=>(x.cargas||[]).some(c=>c.fat&&String(c.fat).replace(/\D/g,'')===String(t.num||'').replace(/\D/g,'')));return vendN(p?.vend)||'—'}},
    v:[['Títulos',()=>1,fmt0],['Saldo vencido',t=>saldo(t),fmt],['Média de dias em atraso',t=>relAtraso(t),v=>fmt0(v,0)+' dias']],det:t=>[t.num,br(t.venc),empN(t.emp),relAtraso(t)+' dias']},
  remessas:{t:'Produção (remessas)',src:(a,b)=>S.ped.flatMap(p=>(p.cargas||[]).filter(c=>c.sai&&c.rem).map(c=>({p,c,d:ymd(new Date(c.sai))}))).filter(x=>x.d>=a&&x.d<=b),dt:x=>x.d,
    g:{Empresa:x=>empN(x.p.cli),'Endereço':x=>relEnd(x.p),Data:x=>br(x.d),'Mês':x=>mes(x.d),Forma:x=>tabN(x.p.forma)||x.p.forma||'—','CFOP / tipo':x=>x.c.cfop||x.p.cfop||x.p.fat||'—',Motorista:x=>x.c.mot||'—',Placa:x=>relPlaca(x.c),Vendedor:x=>vendN(x.p.vend)||'Sem vendedor',Bombista:x=>relBomb(x.p),'Traço':x=>trc(x.p.tr)?.cod||x.p.tr||'—','Centro de custo':x=>x.p.cc||'—',Pedido:x=>x.p.id,'Situação':x=>x.c.fat?'Faturada':'A faturar'},
    v:[['Remessas',()=>1,fmt0],['m³',x=>+x.c.vol||0,v=>fmt(v,1)],['Valor',x=>remValor(x.p,x.c),fmt]],det:x=>[x.c.rem,br(x.d),empN(x.p.cli),relEnd(x.p),trc(x.p.tr)?.cod||'',x.c.mot||'',relPlaca(x.c),x.c.fat||'A faturar']},
  conferencia:{t:'Conferência do mês',src:(a,b)=>{const out=[],dentro=d=>d&&d>=a&&d<=b,F=new Map(S.fat.map(f=>[f.num,f])),tf=t=>S.fat.find(f=>(f.tit||[]).includes(t.id));
      S.ped.filter(p=>p.stage==='PED'&&p.st!=='Cancelado'&&dentro(p.data)).forEach(p=>out.push({e:'1. Pedidos (data do pedido)',doc:p.id,d:p.data,cli:p.cli,m3:+p.vol||0,v:pedValor(p)}));
      S.ped.forEach(p=>(p.cargas||[]).forEach(c=>{if(!c.sai||!c.rem)return;const d=ymd(new Date(c.sai));if(!dentro(d))return;out.push({e:'2. Remessas (saída da usina)',doc:c.rem,d,cli:p.cli,m3:+c.vol||0,v:remValor(p,c)});if(!c.fat||!F.has(c.fat))out.push({e:'7. Pendência: remessa sem fatura',doc:c.rem,d,cli:p.cli,m3:+c.vol||0,v:remValor(p,c)})}));
      S.fat.filter(f=>dentro(f.emi)).forEach(f=>{out.push({e:'3. Faturas (emissão)',doc:f.num,d:f.emi,cli:f.cli,m3:+f.m3||0,v:+f.valor||0});if(!(f.rems||[]).length&&!S.ped.some(p=>(p.cargas||[]).some(c=>c.fat===f.num)))out.push({e:'8. Pendência: fatura sem remessa',doc:f.num,d:f.emi,cli:f.cli,m3:+f.m3||0,v:+f.valor||0})});
      S.rec.forEach(t=>{if(dentro(t.emi)){out.push({e:'4. Títulos a receber (emissão)',doc:t.num+' '+(t.parc||''),d:t.emi,cli:t.emp,m3:0,v:+t.valor||0});const f=tf(t);if(f&&f.emi!==t.emi)out.push({e:'9. Pendência: título com data diferente da fatura',doc:t.num+' (fatura '+br(f.emi)+')',d:t.emi,cli:t.emp,m3:0,v:+t.valor||0})}
        if(dentro(t.venc))out.push({e:'5. Títulos a receber (vencimento)',doc:t.num+' '+(t.parc||''),d:t.venc,cli:t.emp,m3:0,v:+t.valor||0});
        (t.hist||[]).filter(h=>!h.est&&!h.ant&&dentro(h.d)).forEach(h=>out.push({e:'6. Recebimentos (caixa)',doc:t.num,d:h.d,cli:t.emp,m3:0,v:+h.valor||0}))});
      return out},dt:x=>x.d,
    g:{Etapa:x=>x.e,Cliente:x=>empN(x.cli),'Mês':x=>mes(x.d)},
    v:[['Pedidos R$',x=>x.e[0]==='1'?x.v:0,fmt],['Produção m³',x=>x.e[0]==='2'?x.m3:0,v=>fmt(v,1)],['Produção R$',x=>x.e[0]==='2'?x.v:0,fmt],['Faturado R$',x=>x.e[0]==='3'?x.v:0,fmt],['Títulos emitidos R$',x=>x.e[0]==='4'?x.v:0,fmt],['Títulos a vencer R$',x=>x.e[0]==='5'?x.v:0,fmt],['Recebido R$',x=>x.e[0]==='6'?x.v:0,fmt],['Pendências',x=>/^[789]/.test(x.e)?1:0,fmt0]],det:x=>[x.e,x.doc,br(x.d),empN(x.cli)]},
  comercial:{t:'Vendas (pedidos)',src:(a,b)=>S.ped.filter(p=>p.stage==='PED'&&p.st!=='Cancelado'&&p.data>=a&&p.data<=b),dt:p=>p.data,
    g:{Cliente:p=>empN(p.cli),Vendedor:p=>vendN(p.vend)||'Sem vendedor','Traço':p=>trc(p.tr)?.cod||p.tr,Cidade:p=>`${p.cidade||'—'}/${p.uf||''}`,Dia:p=>br(p.data),'Mês':p=>mes(p.data)},
    v:[['Pedidos',()=>1,fmt0],['m³',p=>p.vol,fmt0],['Valor',p=>pedValor(p),fmt]],det:p=>[p.id,br(p.data),empN(p.cli),trc(p.tr)?.cod,vendN(p.vend)]},
  orcamentos:{t:'Orçamentos',src:(a,b)=>S.ped.filter(p=>p.stage==='ORC'&&p.data>=a&&p.data<=b),dt:p=>p.data,g:{Cliente:p=>empN(p.cli),Vendedor:p=>vendN(p.vend)||'Sem vendedor',Status:p=>p.st},v:[['Orçamentos',()=>1,fmt0],['m³',p=>p.vol,fmt0],['Valor',p=>pedTot(p),fmt]],det:p=>[p.id,br(p.data),empN(p.cli),p.st]},
  producao:{t:'Remessas produzidas',src:(a,b)=>S.ped.flatMap(p=>p.cargas.filter(c=>c.sai).map(c=>({p,c,d:ymd(new Date(c.sai))}))).filter(x=>x.d>=a&&x.d<=b),dt:x=>x.d,
    g:{Dia:x=>br(x.d),Betoneira:x=>x.c.cam,Motorista:x=>x.c.mot||'—',Cliente:x=>empN(x.p.cli),'Traço':x=>trc(x.p.tr)?.cod,'Mês':x=>mes(x.d)},
    v:[['Remessas',()=>1,fmt0],['m³',x=>x.c.vol,fmt0],['Água na obra (L)',x=>x.c.agua||0,fmt0],['Valor',x=>remValor(x.p,x.c),fmt]],det:x=>[x.c.rem,br(x.d)+' '+x.c.hs,empN(x.p.cli),x.c.cam,x.c.mot]},
  faturamento:{t:'Faturas emitidas',src:(a,b)=>S.fat.filter(f=>f.emi>=a&&f.emi<=b),dt:f=>f.emi,g:{Empresa:f=>empN(f.cli),'Endereço':f=>relEnd(relPedFat(f)),Data:f=>br(f.emi),'Mês':f=>mes(f.emi),Forma:f=>{const p=relPedFat(f);return tabN(p?.forma)||p?.forma||'—'},'Condição':f=>tabN(f.cond)||'—',Vendedor:f=>vendN(relPedFat(f)?.vend)||'Sem vendedor',Bombista:f=>{const p=relPedFat(f);return p?relBomb(p):'—'},'Traço':f=>{const p=relPedFat(f);return trc(p?.tr)?.cod||'—'},'Centro de custo':f=>relPedFat(f)?.cc||'—',Pedido:f=>f.ped||'—'},v:[['Faturas',()=>1,fmt0],['m³',f=>f.m3,fmt0],['Valor',f=>f.valor,fmt]],det:f=>[f.num,br(f.emi),empN(f.cli),f.ped]},
  receber:{t:'Contas a receber',src:(a,b)=>S.rec.filter(t=>{const d=relPD(t);return d>=a&&d<=b}),dt:t=>relPD(t),
    g:{Cliente:t=>empN(t.emp),Vendedor:t=>vendN(t.vend)||'—',Conta:t=>tabN(t.conta)||'—',Forma:t=>t.forma||'—',Status:t=>venc(t)?'Vencido':tSt(t),'Emissão':t=>br(t.emi),'Vencimento':t=>br(t.venc),'Mês':t=>mes(relPD(t))},
    v:[['Títulos',()=>1,fmt0],['Valor',t=>t.valor,fmt],['Recebido',t=>pago(t),fmt],['Saldo',t=>saldo(t),fmt]],det:t=>[t.num+' '+t.parc,br(t.venc),empN(t.emp),venc(t)?'Vencido':tSt(t)]},
  recebimentos:{t:'Recebimentos (caixa)',src:(a,b)=>S.rec.flatMap(t=>(t.hist||[]).filter(h=>!h.est&&!h.ant&&h.d>=a&&h.d<=b).map(h=>({t,h}))),dt:x=>x.h.d,g:{Dia:x=>br(x.h.d),Forma:x=>x.h.forma||'—',Banco:x=>x.h.banco||'—',Cliente:x=>empN(x.t.emp),'Emissão':x=>br(x.t.emi),'Vencimento':x=>br(x.t.venc),'Mês':x=>mes(x.h.d)},v:[['Lançamentos',()=>1,fmt0],['Valor',x=>x.h.valor,fmt],['Descontos',x=>x.h.desc||0,fmt],['Juros/multa',x=>x.h.acr||0,fmt]],det:x=>[x.t.num+' '+x.t.parc,br(x.h.d),empN(x.t.emp),x.h.forma]},
  pagar:{t:'Contas a pagar',src:(a,b)=>S.pag.filter(t=>{const d=relPD(t);return d>=a&&d<=b}),dt:t=>relPD(t),
    g:{Credor:t=>empN(t.emp),Conta:t=>tabN(t.conta)||'—','Centro de custo':t=>t.cc||'—','Veículo':t=>t.veic,Status:t=>venc(t)?'Vencido':tSt(t),'Emissão':t=>br(t.emi),'Vencimento':t=>br(t.venc),'Mês':t=>mes(relPD(t))},so:{'Veículo':t=>!!t.veic},
    v:[['Títulos',()=>1,fmt0],['Valor',t=>t.valor,fmt],['Pago',t=>pago(t),fmt],['Saldo',t=>saldo(t),fmt]],det:t=>[t.num+' '+t.parc,br(t.venc),empN(t.emp),venc(t)?'Vencido':tSt(t)]},
  pagamentos:{t:'Pagamentos (caixa)',src:(a,b)=>S.pag.flatMap(t=>(t.hist||[]).filter(h=>!h.est&&h.d>=a&&h.d<=b).map(h=>({t,h}))),dt:x=>x.h.d,g:{Conta:x=>tabN(x.t.conta)||'—','Centro de custo':x=>x.t.cc||'—',Dia:x=>br(x.h.d),Banco:x=>x.h.banco||'—',Credor:x=>empN(x.t.emp),'Emissão':x=>br(x.t.emi),'Vencimento':x=>br(x.t.venc)},v:[['Lançamentos',()=>1,fmt0],['Valor',x=>x.h.valor,fmt]],det:x=>[x.t.num+' '+x.t.parc,br(x.h.d),empN(x.t.emp),x.h.forma]},
  compras:{t:'Compras',src:(a,b)=>S.comp.filter(c=>c.data>=a&&c.data<=b),dt:c=>c.data,g:{Fornecedor:c=>empN(c.forn),Insumo:c=>insN(c.ins)?.nome||c.ins,Status:c=>c.st,'Mês':c=>mes(c.data)},v:[['Ordens',()=>1,fmt0],['Quantidade',c=>c.qtd,fmt0],['Valor',c=>c.valor,fmt]],det:c=>[c.id,br(c.data),empN(c.forn),insN(c.ins)?.nome]},
  frota:{t:'Custo da frota',src:(a,b)=>S.pag.filter(t=>t.veic&&t.emi>=a&&t.emi<=b),dt:t=>t.emi,g:{'Veículo':t=>t.veic,Conta:t=>tabN(t.conta)||'—',Fornecedor:t=>empN(t.emp)},v:[['Lançamentos',()=>1,fmt0],['Valor',t=>t.valor,fmt]],det:t=>[t.num,br(t.emi),t.veic,tabN(t.conta)]},
  laboratorio:{t:'Corpos de prova',src:(a,b)=>S.cps.filter(c=>c.mold>=a&&c.mold<=b),dt:c=>c.mold,g:{Status:c=>cpSt(c),Idade:c=>c.idade+' dias',Pedido:c=>c.ped,'Fck':c=>'fck '+c.fck},v:[['CPs',()=>1,fmt0],['Rompidos',c=>c.res!=null?1:0,fmt0],['Conformes',c=>cpSt(c)==='Conforme'?1:0,fmt0]],det:c=>[c.ped+' · '+c.c,br(c.mold),c.idade+' d',c.res??'—']}
};
const RELDH={conferencia:['Etapa','Documento','Data','Cliente'],comercial:['Pedido','Data','Cliente','Traço','Vendedor'],orcamentos:['Orçamento','Data','Cliente','Status'],producao:['Remessa','Saída','Cliente','Betoneira','Motorista'],remessas:['Remessa','Data','Empresa','Endereço','Traço','Motorista','Placa','Fatura'],faturamento:['Fatura','Emissão','Cliente','Pedido'],receber:['Título','Vencimento','Cliente','Status'],cobranca:['Título','Vencimento','Cliente','Atraso'],comissoes:['Documento','Data','Cliente','Vendedor'],recebimentos:['Título','Data','Cliente','Forma'],pagar:['Título','Vencimento','Credor','Status'],pagamentos:['Título','Data','Credor','Forma'],compras:['Ordem','Data','Fornecedor','Insumo'],frota:['Documento','Emissão','Veículo','Conta'],laboratorio:['Pedido · carga','Moldagem','Idade','MPa']};
const RELMOD={comercial:['comercial','comissoes','orcamentos','conferencia'],producao:['producao','remessas'],faturamento:['conferencia','remessas','faturamento'],receber:['cobranca','receber','recebimentos','conferencia'],pagar:['pagar','pagamentos'],compras:['compras'],frota:['frota'],laboratorio:['laboratorio']};
/* relatórios financeiros cruzados: quem vê os dois módulos acha pagar e receber na mesma aba */
const RELCRUZ={};/* cada módulo mostra só os próprios relatórios */
Object.entries(RELMOD).forEach(([m,rs0])=>{const M=MODS.find(x=>x[0]===m);if(M&&!M[2].some(t=>t[0]==='rel-'+m)){let i=M[2].findIndex(t=>t[0]===m);if(i>=0&&M[2][i+1]?.[0]==='orcamentos')i++;M[2].splice(i>=0?i+1:1,0,['rel-'+m,'Relatórios'])}
  V['rel-'+m]=()=>{
    const rs=[...rs0,...(RELCRUZ[m]||[]).filter(([mm])=>pode(mm,'v')).flatMap(([,l])=>l)],k0=q('r',rs[0]),k=rs.includes(k0)?k0:rs[0],R0=REL[k],da=addD(today(),-30),db=addD(today(),k==='receber'||k==='pagar'?60:0),[a,b,pk]=perFaixa('data',da,db),gs=Object.keys(R0.g),gk=q('g',gs[0]),fs=norm(q('fs',''));let rows=R0.src(a,b).filter(r=>!R0.so?.[gk]||R0.so[gk](r));if(fs){const fx=Object.values(R0.g);rows=rows.filter(r=>fx.some(f=>{try{return norm(String(f(r)??'')).includes(fs)}catch(e){return false}}))}
    const [dg,dkey]=q('dk','').split('\u0001'),drill=gk!=='Detalhado'&&dg===gk&&dkey!=null?dkey:null;if(drill!=null)rows=rows.filter(r=>String(R0.g[gk](r)??'—')===drill);const det=gk==='Detalhado'||drill!=null;
    const grp={};if(!det)rows.forEach(r=>{const key=R0.g[gk](r)??'—';(grp[key]=grp[key]||R0.v.map(()=>0)).forEach((_,i)=>grp[key][i]+=R0.v[i][1](r)||0)});
    const tot=R0.v.map(([,f])=>rows.reduce((s,r)=>s+(f(r)||0),0));
    const isMedia=R0.v.map(([l])=>/^Média/.test(l));
    const lines=det?rows.sort((x,y)=>drill!=null?String(R0.dt(x)).localeCompare(String(R0.dt(y))):String(R0.dt(y)).localeCompare(String(R0.dt(x)))).map(r=>[...R0.det(r),...R0.v.map(([,f])=>f(r))]):Object.entries(grp).sort(/^(Dia|Emissão|Vencimento|Mês|Etapa)$/.test(gk)?((x,y)=>{const iso=s=>String(s).split('/').reverse().join('-');return iso(x[0]).localeCompare(iso(y[0]))}):((x,y)=>y[1][y[1].length>2?2:1]-x[1][x[1].length>2?2:1])).map(([key,vs])=>[key,...vs]);
    const nk=det?R0.det(rows[0]||{p:{},c:{},t:{},h:{}}).length:1;
    const heads=det?RELDH[k].slice(0,nk):[gk];
    const fv=(i,v,cnt)=>{const [l,,f]=R0.v[i];return isMedia[i]&&!det?f(cnt?v/cnt:0):f(v)};
    const mx=Math.max(...lines.map(l=>Math.abs(l[nk+(R0.v.length>2?2:1)])||0),1);
    RELPRN={t:R0.t+(k==='receber'||k==='pagar'?(relPDk()==='emi'?' (por emissão)':' (por vencimento)'):''),sub:`${br(a)} a ${br(b)} · ${gk}${drill!=null?': '+drill+' (por data)':''}`,heads:[...heads,...R0.v.map(x=>x[0])],nk,rows:lines.map(l=>[...l.slice(0,nk).map(v=>String(v??'')),...l.slice(nk).map((v,i)=>fv(i,v,l[nk]))]),tot:tot.map((v,i)=>isMedia[i]?'':R0.v[i][2](v))};
    RELCSV=[[...heads,...R0.v.map(x=>x[0])].join(';'),...lines.map(l=>l.map((v,i)=>i<nk?`"${String(v??'').replace(/"/g,'""')}"`:String(r2(v)).replace('.',',')).join(';'))].join('\n');
    return `<div class="card"><div class="lbar"><div class="bar1" style="margin:0">${rs.length>1?seg('r',rs.map(x=>[x,REL[x].t]),k):`<b>${R0.t}</b>`}</div><div class="bar1" style="margin:0">${perUI('data',false,da,db)}${k==='receber'||k==='pagar'?`<select class="btn" data-q="pd" aria-label="Período por"><option value="venc">Período por vencimento</option><option value="emi" ${relPDk()==='emi'?'selected':''}>Período por emissão</option></select>`:''}
     <input class="btn" style="width:190px" data-q="fs" placeholder="Filtrar: empresa, motorista, placa…" value="${esc(q('fs',''))}"><select class="btn" data-q="g" aria-label="Agrupar por">${[...gs,'Detalhado'].map(x=>`<option ${x===gk?'selected':''}>${x}</option>`).join('')}</select><button class="btn" data-act="relCsv">Exportar CSV</button><button class="btn" data-act="relPrint">Imprimir</button></div></div>
     ${drill!=null?`<div class="lbar" style="background:var(--bg2,#f4f6f8)"><div class="bar1" style="margin:0"><button type="button" class="btn" data-act="relGrp" data-id="">← Voltar</button><b>${esc(gk)}: ${esc(drill)}</b><span class="small mute">relação por data · ${rows.length} lançamento(s)</span></div></div>`:''}${k==='comissoes'?`<div class="lbar" style="padding:6px 12px"><div class="bar1" style="margin:0"><span class="small mute">Base da comissão:</span>${comDesde()?`<b class="small">títulos emitidos até ${(([y,m])=>{const d=new Date(+y,+m-2,1);return String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()})(comDesde().split('-'))} pela emissão; emitidos a partir de ${comDesde().slice(5)}/${comDesde().slice(0,4)} pelo recebimento</b>`:[['emissao','Faturas emitidas no mês'],['recebimento','Valores recebidos no mês']].map(([id,l])=>`<button type="button" class="btn${comBase()===id?' p':''}" data-act="comBase" data-id="${id}">${l}</button>`).join('')}</div><span class="small mute">${S.vend.some(v=>(v.faixas||[]).length)?'Faixa escalonada soma SJE + MON'+(window.__GRUPO.ok?'.':window.__GRUPO.erro?' — <b style="color:var(--bad)">sem dados da outra empresa: '+esc(window.__GRUPO.erro)+'</b>':' — carregando a outra empresa…'):''}</span></div>`:''}<div class="soimp"><b>${esc(R0.t)}</b> · ${br(a)} a ${br(b)} · ${esc(gk)}${drill!=null?': '+esc(drill)+' (por data)':''}</div><div class="kpis" style="padding:12px;margin:0">${R0.v.map(([l,,f],i)=>`<div class="kpi"><span>${l}</span><b>${isMedia[i]?f(rows.filter(r=>R0.v[i][1](r)).length?tot[i]/rows.filter(r=>R0.v[i][1](r)).length:0):f(tot[i])}</b></div>`).join('')}</div>
     <div class="scroll"><table class="stack"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}${R0.v.map(x=>`<th class="n">${x[0]}</th>`).join('')}${!det?'<th>Participação</th>':''}</tr></thead><tbody>
     ${lines.slice(0,500).map(l=>`<tr${!det?` class="rw" style="cursor:pointer" title="Ver a relação por data" data-act="relGrp" data-id="${esc(gk+'\u0001'+l[0])}"`:''}>${l.slice(0,nk).map((v,j)=>`<td>${j===0&&det&&(k==='orcamentos'||k==='comercial')&&S.ped.some(p=>p.id===v)?`${esc(v)} <button type="button" class="btn" data-act="orcDoc" data-id="${esc(v)}" title="Imprimir ${k==='orcamentos'?'orçamento':'proposta'}">${I('M6 9V2h12v7M6 18H4v-7h16v7h-2M6 14h12v8H6z')}Imprimir</button>`:esc(v)}</td>`).join('')}${l.slice(nk).map((v,i)=>`<td class="n">${fv(i,v,l[nk])}</td>`).join('')}${!det?`<td><div class="bar"><i style="width:${Math.abs(l[nk+(R0.v.length>2?2:1)])/mx*100}%"></i></div></td>`:''}</tr>`).join('')||`<tr><td colspan="9" class="empty">Nada no período.</td></tr>`}
     </tbody><tfoot><tr><td colspan="${nk}"><b>Total</b></td>${tot.map((v,i)=>`<td class="n"><b>${isMedia[i]?'':R0.v[i][2](v)}</b></td>`).join('')}${!det?'<td></td>':''}</tr></tfoot></table></div></div>`}});
let RELCSV='';
/* Completar cadastros pelo CNPJ (em lote): faz em todos o mesmo que "confirmar o CNPJ" faz na tela da empresa */
function cnpjLoteMudancas(e,g){
  const tc=s=>String(s||'').toLowerCase().replace(/(^|\s|-)(\p{L})/gu,(a,b,c)=>b+c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g,w=>w.toLowerCase());
  const ch={},vazio=k=>!String(e[k]??'').trim(),set=(k,v,f)=>{if(v&&String(v).trim()&&vazio(k))ch[k]=f?f(v):String(v)};
  if(g.nome){const n=String(g.nome).toUpperCase().trim();if(!n.includes('*')&&n!==String(e.nome||'').trim())ch.nome=n}
  set('fant',g.fant);set('cep',g.cep,fmtCep);set('rua',g.rua,tc);set('num',g.num);set('comp',g.comp);set('bairro',g.bairro,tc);set('cidade',g.cidade,tc);set('fone',g.fone);set('email',g.email,x=>String(x).toLowerCase());
  if(g.uf){const u=String(g.uf).toUpperCase();if(u!==String(e.uf||''))ch.uf=u}
  if(e.pessoa!=='J')ch.pessoa='J';
  return ch}
async function cnpjLoteConsulta(d){
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);const r=await fetch('https://minhareceita.org/'+d,{signal:c.signal});clearTimeout(t);
    if(r.ok)return normCnpj(await r.json(),'b');if(r.status===404||r.status===400)throw new Error('não encontrado')}
  catch(e){if(e.message==='não encontrado')throw e}
  try{return await consultaRede(d)}catch(e){if(e.message!=='sem_rede')throw e}
  if(MCP)return await consultaSupa(d);
  throw new Error('sem acesso à consulta')}
function baixarArquivo(nome,txt){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}catch(e){baixar(nome,txt)}}
async function empCnpjLote(){
  const alvo=S.cli.filter(c=>dig(c.doc).length===14&&cnpjOk(dig(c.doc))&&!(String(c.cidade||'').trim()&&String(c.uf||'').trim()&&String(c.cep||'').trim()));
  if(!alvo.length)return toast('Todos os cadastros com CNPJ já têm cidade, UF e CEP.');
  let para=false;dlg.dataset.conf='1';
  dlg.innerHTML=`<h3>Completar cadastros pelo CNPJ</h3><div class="cb"><p>Consultando na Receita <b>${alvo.length}</b> cadastro(s) com CNPJ sem cidade, UF ou CEP. Nada é gravado nesta etapa.</p><p id="loteProg" class="mute">0 de ${alvo.length}</p></div><div class="acts"><button type="button" class="btn" id="loteParar">Parar</button></div>`;
  onSave=()=>false;ov.classList.add('on');dlg.querySelector('#loteParar').onclick=()=>{para=true;close()};
  const res={};let i=0,feitos=0;
  const work=async()=>{while(!para&&i<alvo.length){const e=alvo[i++];try{res[e.id]={g:await cnpjLoteConsulta(dig(e.doc))}}catch(x){res[e.id]={erro:String(x.message||x)}}feitos++;const p=document.getElementById('loteProg');if(p)p.textContent=`${feitos} de ${alvo.length}`;await new Promise(z=>setTimeout(z,150))}};
  await Promise.all([work(),work(),work()]);if(para)return toast('Consulta interrompida. Nada foi gravado.');
  const plano=[],desf=[],falhas=[],cont={endereco:0,fant:0,fone:0,email:0,nome:0},nomes=[],sit={};
  alvo.forEach(e=>{const r=res[e.id];if(!r?.g){falhas.push(`${esc(e.nome)} (${esc(e.doc)}): ${esc(r?.erro||'sem resposta')}`);return}
    const ch=cnpjLoteMudancas(e,r.g);if(!Object.keys(ch).length)return;
    if(['cep','rua','num','comp','bairro','cidade','uf'].some(k=>k in ch))cont.endereco++;['fant','fone','email','nome'].forEach(k=>{if(k in ch)cont[k]++});
    if(ch.nome)nomes.push(`${esc(e.nome)} → ${esc(ch.nome)}`);if(r.g.sit&&!/ativa/i.test(r.g.sit))sit[r.g.sit]=(sit[r.g.sit]||0)+1;
    plano.push({e,ch});const u={id:e.id};Object.keys(ch).forEach(k=>u[k]=e[k]??'');desf.push(u)});
  if(!plano.length){close();return toast(falhas.length?`Nenhuma mudança. ${falhas.length} CNPJ não encontrados.`:'Nenhuma mudança a fazer.')}
  const li=a=>a.length?`<ul class="small">${a.slice(0,15).map(x=>`<li>${x}</li>`).join('')}${a.length>15?`<li>… e mais ${a.length-15}</li>`:''}</ul>`:'';
  confirmar(`<p>Gravar os dados da Receita em <b>${plano.length}</b> cadastro(s)? É o mesmo que confirmar o CNPJ na tela de cada empresa.</p>
    <ul><li>Endereço (CEP, rua, número, complemento, bairro, cidade, UF): <b>${cont.endereco}</b>. Rua, número, complemento e bairro só onde estão vazios.</li>
    <li>Nome fantasia onde está vazio: <b>${cont.fant}</b></li><li>Telefone onde está vazio: <b>${cont.fone}</b></li><li>E-mail onde está vazio: <b>${cont.email}</b></li>
    <li>Razão social trocada pela da Receita: <b>${cont.nome}</b></li></ul>${li(nomes)}
    ${Object.keys(sit).length?`<p class="small">Situação na Receita: ${Object.entries(sit).map(([k,v])=>`${v} ${esc(k)}`).join(', ')}.</p>`:''}
    ${falhas.length?`<p class="small"><b>${falhas.length}</b> não encontrados (ficam como estão):</p>${li(falhas)}`:''}
    <p class="small mute">Antes de gravar, o ERP baixa um arquivo com os valores atuais desses campos. Para desfazer, use Config → Restaurar backup com esse arquivo. Nomes da Receita com parte do CPF escondida (***) não são usados.</p>`,
    ()=>{baixarArquivo(`desfazer-cadastros-cnpj-${today()}.json`,JSON.stringify({app:'erp-concreteira',v:6,em:new Date().toISOString(),cli:desf}));
      plano.forEach(({e,ch})=>Object.assign(e,ch));toast(`${plano.length} cadastro(s) completados pela Receita.`)},'Gravar');
}
