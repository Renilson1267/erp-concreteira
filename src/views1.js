/* ---------- Início ---------- */
function plan(p,c){return toMin(p.hora)+(c.n-1)*p.int}
function cycle(p){return LOAD_MIN+p.ida*2+DESC_MIN}
function alerts(){
  const a=[];
  S.ped.forEach(p=>p.cargas.forEach(c=>{if(['Carregando','Em trânsito','Na obra'].includes(c.st)){const e=elapsed(c);if(e>=AVISO)a.push(['var(--bad)',`${p.id} carga ${c.n}: ${e} min desde a mistura (limite ${LIMITE}).`,'despacho'])}}));
  S.ins.forEach(i=>{if(i.min&&i.est<i.min)a.push(['var(--warn)',`${i.nome} abaixo do mínimo: ${fmt0(i.est,0)} ${i.un}.`,'produtos'])});
  const rh=S.cps.filter(c=>['Romper hoje','Atrasado'].includes(cpSt(c)));if(rh.length)a.push(['var(--warn)',`${rh.length} corpo(s) de prova para romper hoje ou atrasados.`,'laboratorio']);
  const vr=S.rec.filter(venc);if(vr.length)a.push(['var(--bad)',`${vr.length} conta(s) a receber vencida(s): ${brl(vr.reduce((s,t)=>s+saldo(t),0))}.`,'receber']);
  const vp=S.pag.filter(t=>tSt(t)!=='Baixada'&&t.venc<=addD(today(),2));if(vp.length)a.push(['var(--warn)',`${vp.length} conta(s) a pagar vencendo até ${brs(addD(today(),2))}.`,'pagar']);
  tabL('mot').filter(m=>m.st!=='Inativo').forEach(m=>{[['cnhVal','CNH'],['aso','ASO']].forEach(([k,n])=>{if(!m[k])return;const dd=Math.round((new Date(m[k])-new Date(today()))/864e5);if(dd<=30)a.push([dd<0?'var(--bad)':'var(--warn)',`${n} de ${m.nome} ${dd<0?'venceu em':'vence em'} ${br(m[k])}.`,'motoristas'])})});
  S.fro.forEach(f=>{if(f.km>=f.rev-1000)a.push(['var(--warn)',`${f.id} perto da revisão (${fmt0(f.km,0)} de ${fmt0(f.rev,0)} km).`,'frota'])});
  const pa=S.ped.filter(p=>p.stage==='PED'&&p.st==='Aberto'&&p.aprov?.st==='Pendente').length;if(pa)a.push(['var(--warn)',`${pa} pedido(s) aguardando aprovação do gerente.`,'aprovacao']);
  const nr=S.ped.flatMap(p=>p.cargas.filter(c=>c.rem&&!c.fat&&c.st!=='Carregando')).length;if(nr)a.push(['var(--blue)',`${nr} remessa(s) aguardando faturamento.`,'faturamento']);
  const n7=S.ped.flatMap(p=>p.cargas.filter(c=>c.rem&&!c.fat&&c.sai&&c.sai<Date.now()-7*864e5)).length;if(n7)a.push(['var(--bad)',`${n7} remessa(s) entregue(s) há mais de 7 dias sem fatura.`,'faturamento']);
  return a;
}
function gantt(list){
  const n=nowMin(),st=[],en=[n];
  list.forEach(p=>p.cargas.forEach(c=>{const s=c.sai&&c.hs?toMin(c.hs):plan(p,c);st.push(s);en.push(s+cycle(p))}));
  let T0=Math.max(0,Math.floor((Math.min(n,...st,420)-30)/60)*60),T1=Math.min(1440,Math.max(Math.ceil((Math.max(...en,1080)+20)/60)*60,T0+480));
  const span=T1-T0,x=m=>Math.max(0,Math.min(100,(m-T0)/span*100)),hrs=span/60,step=hrs>14?2:1;
  let ax='';for(let h=T0/60;h<=T1/60;h+=step)ax+=`<span style="left:${x(h*60)}%">${h%24}h</span>`;
  const nl=n>=T0&&n<=T1?`<div class="now" style="left:${x(n)}%"></div>`:'';
  return `<div class="gantt"><div class="gh"><div></div><div class="ax">${ax}</div></div>${list.map(p=>`<div class="gr"><div class="lb"><b>${p.id} · ${fmt0(p.vol)} m³</b><span class="mute">${esc(empN(p.cli))}</span></div><div class="tr" style="background-size:calc(100% / ${hrs}) 100%">${nl}${p.cargas.map(c=>{const s=c.sai&&c.hs?toMin(c.hs):plan(p,c),w=cycle(p)/span*100;return `<button type="button" class="blk" data-act="selp" data-id="${p.id}" style="left:${x(s)}%;width:${Math.max(1.6,Math.min(w,100-x(s)))}%;--c:${SC[c.st]}" title="${p.id} carga ${c.n} · ${c.st} · ${toHM(s)}">${c.n}${c.cam?' · '+c.cam:''}</button>`}).join('')}</div></div>`).join('')||'<div class="empty">Nenhum pedido programado para hoje.</div>'}</div><div class="legend">${ST.map(s=>`<span><i style="--c:${SC[s]}"></i>${s}</span>`).join('')}</div>`;
}
const prod=d=>(S.hist||[]).filter(h=>h.d===d).reduce((s,h)=>s+h.m3,0)+S.ped.flatMap(p=>p.cargas.filter(c=>c.sai&&ymd(new Date(c.sai))===d)).reduce((s,c)=>s+c.vol,0);
V.inicio=()=>{
  const t=today(),tp=S.ped.filter(p=>p.stage==='PED'&&aprovado(p)&&p.data===t&&p.st!=='Cancelado'),cs=tp.flatMap(p=>p.cargas);
  const prog=tp.reduce((s,p)=>s+p.vol,0),ent=cs.filter(c=>['Na obra','Retornando','Concluída'].includes(c.st)).reduce((s,c)=>s+c.vol,0);
  const bts=S.fro.filter(f=>f.tipo.startsWith('Betoneira')),disp=bts.filter(f=>f.st==='Disponível').length;
  const ar=S.rec.filter(x=>tSt(x)!=='Baixada').reduce((s,x)=>s+saldo(x),0),ap=S.pag.filter(x=>tSt(x)!=='Baixada').reduce((s,x)=>s+saldo(x),0);
  const nd=+q('nd',14),hist=[...Array(nd)].map((_,i)=>{const d=addD(t,i-nd+1);return {d,m3:prod(d),t:i===nd-1}}),mx=Math.max(...hist.map(h=>h.m3),1),tv=hist.reduce((s,h)=>s+h.m3,0);
  const d30=addD(t,-nd),fc={};S.fat.filter(f=>f.emi>=d30).forEach(f=>fc[f.cli]=(fc[f.cli]||0)+f.valor);
  const top=Object.entries(fc).sort((a,b)=>b[1]-a[1]).slice(0,8),tmx=top[0]?.[1]||1;
  const al=alerts();
  return `<div class="kpis">
   <div class="kpi"><span>Entregue hoje</span><b>${fmt0(ent)} m³</b><em>de ${fmt0(prog)} m³ programados</em></div>
   <div class="kpi"><span>Cargas em operação</span><b>${cs.filter(c=>['Carregando','Em trânsito','Na obra','Retornando'].includes(c.st)).length}</b><em>${cs.filter(c=>c.st==='Programada').length} aguardando</em></div>
   <div class="kpi"><span>Betoneiras livres</span><b>${disp} / ${bts.length}</b><em>${S.fro.filter(f=>f.st==='Manutenção').length} em manutenção</em></div>
   <div class="kpi"><span>A receber</span><b>${brl(ar)}</b><em>${S.rec.filter(venc).length} vencida(s)</em></div>
   <div class="kpi"><span>A pagar</span><b>${brl(ap)}</b><em>${S.pag.filter(venc).length} vencida(s)</em></div></div>
  <div class="card"><h3>Programação de hoje <a class="btn" href="#despacho">Acompanhamento</a></h3><div class="cb">${gantt(tp)}</div></div>
  <div class="grid2"><div class="card"><h3>Volume produzido por dia ${seg('nd',[['7','7 dias'],['14','14 dias'],['30','30 dias']],String(nd))}</h3><div class="cb"><div class="small mute">Total ${fmt0(tv,0)} m³ · média ${fmt0(tv/nd)} m³/dia</div><div class="vbars">${hist.map((h,i)=>`<div><b>${h.m3&&nd<=14?fmt0(h.m3,0):''}</b><i class="${h.t?'t':''}" style="height:${h.m3/mx*100}%"></i>${h.t?'hoje':nd>14&&i%5?'':brs(h.d)}</div>`).join('')}</div></div></div>
  ${(()=>{const L=[];S.pag.forEach(x=>(x.hist||[]).filter(h=>!h.est&&h.d>=d30).forEach(h=>L.push([tabN(x.conta)||'Sem conta',h.valor])));const g={};L.forEach(([k,v])=>g[k]=(g[k]||0)+v);const E=Object.entries(g).sort((a,b)=>b[1]-a[1]),tot=E.reduce((s,e)=>s+e[1],0),cores=['#43a047','#1e6fb8','#f26b1d','#8a5bc2','#2c9a9a','#b26a00','#8a9197'];let acc=0;
   const arcs=E.map(([k,v],i)=>{const a0=acc/tot*Math.PI*2,a1=(acc+=v)/tot*Math.PI*2,big=a1-a0>Math.PI?1:0,p=(a)=>[60+50*Math.sin(a),60-50*Math.cos(a)];const [x0,y0]=p(a0),[x1,y1]=p(a1-0.0001);return `<path d="M${x0},${y0} A50,50 0 ${big} 1 ${x1},${y1}" stroke="${cores[i%7]}" stroke-width="18" fill="none"/>`}).join('');
   return `<div class="card"><h3>Contas pagas · ${nd} dias</h3><div class="cb" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${tot?`<svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Contas pagas por conta">${arcs}<text x="60" y="56" text-anchor="middle" font-size="9" fill="currentColor">TOTAL</text><text x="60" y="70" text-anchor="middle" font-size="11" font-weight="500" fill="currentColor">${fmt0(tot,0)}</text></svg><div style="flex:1;min-width:180px">${E.slice(0,7).map(([k,v],i)=>`<div style="display:flex;gap:8px;align-items:center;font-size:12.5px;padding:3px 0"><i style="width:10px;height:10px;border-radius:2px;background:${cores[i%7]};flex:none"></i><span style="flex:1">${esc(k)}</span><b>${brl(v)}</b><span class="mute">${fmt0(v/tot*100,0)}%</span></div>`).join('')}</div>`:'<div class="empty">Nenhum pagamento no período.</div>'}</div></div>`})()}
  <div class="card"><h3>Atenção</h3><div class="cb">${al.length?al.map(([c,m,l])=>`<a href="#${l}" style="display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);color:inherit;text-decoration:none"><i style="width:8px;height:8px;border-radius:50%;background:${c};margin-top:6px;flex:none"></i>${esc(m)}</a>`).join(''):'<div class="empty">Nada pendente.</div>'}</div></div>
  <div class="card"><h3>Principais clientes · faturado em ${nd} dias</h3><div class="cb">${top.length?top.map(([c,v])=>`<div class="hbar"><span>${esc(empN(c))}</span><div class="bar"><i style="width:${v/tmx*100}%"></i></div><b>${brl(v)}</b></div>`).join(''):`<div class="empty">Sem faturamento nos últimos ${nd} dias.</div>`}</div></div></div>`;
};

/* ---------- Empresas ---------- */
const TIPOS=['Cliente','Fornecedor','Bombista','Transportadora'];
V.empresas=()=>{
  if(REC)return empRec();
  const tp=q('tp','Cliente'),sa=q('sa','Ativo'),rows=S.cli.filter(c=>(tp==='Todos'||c.tipo===tp)&&(sa==='Todos'||(c.st||'Ativo')===sa)).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  return list({acts:`<button class="btn p" data-act="empNova">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="empRem">${I('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3')}Remover</button><a class="btn" href="#importar">${I('M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3')}Importar</a><button class="btn" data-act="empCnpjLote" title="Consulta na Receita os cadastros com CNPJ sem endereço e mostra o que muda antes de gravar">${I('M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z')}Completar pelo CNPJ</button>`,
    filters:seg('tp',[['Cliente','Clientes'],['Fornecedor','Fornecedores'],['Bombista','Bombista'],['Transportadora','Transportadora'],['Todos','Todos']],tp)+seg('sa',[['Ativo','Ativos'],['Inativo','Inativos'],['Todos','Todos']],sa),
    cols:[{h:'Razão social',f:c=>`<b>${esc(c.nome)}</b>`,t:c=>c.nome},{h:'Nome fantasia',f:c=>esc(c.fant),t:c=>c.fant},{h:'CNPJ / CPF',f:c=>esc(c.doc),t:c=>c.doc},{h:'Tipo',f:c=>esc(c.tipo)},{h:'Cidade',f:c=>c.cidade?`${esc(c.cidade)}${c.uf?'/'+esc(c.uf):''}`:'',t:c=>c.cidade},{h:'Vendedor',f:c=>esc(vendN(c.vend)),t:c=>vendN(c.vend)},{h:'Status',f:c=>chip(c.st||'Ativo')},{h:'Proprietário',f:c=>quem(c.por)}],
    rows,open:'empAbrir'});
};
function docMsg(v,self){const d=dig(v);if(!d)return '';const ok=d.length===14?cnpjOk(d):d.length===11?cpfOk(d):false;if(!ok)return `<span class="bad">${d.length===14?'CNPJ':d.length===11?'CPF':'Documento'} inválido. Confira os números.</span>`;
  const dup=S.cli.find(c=>c.id!==self&&dig(c.doc)===d);if(dup)return `<span class="bad">Já cadastrado: <a href="#empresas" data-act="empAbrir" data-id="${esc(dup.id)}">${esc(dup.fant||dup.nome)}</a></span>`;
  return `<span class="ok">${d.length===14?'CNPJ':'CPF'} válido.</span>${d.length===14?` <a href="https://solucoes.receita.fazenda.gov.br/Servicos/cnpjreva/Cnpjreva_Solicitacao.aspx" target="_blank" rel="noopener">Consultar na Receita Federal ↗</a>`:''}`}
function endFields(p,e){return `${fld('CEP',p+'cep',e[p+'cep'],{ph:'00000-000',btn:'cep',btnl:'Buscar CEP',data:`data-p="${p}" inputmode="numeric"`})}${fld('Rua',p+'rua',e[p+'rua'],{w:1})}${fld('Número',p+'num',e[p+'num'])}${fld('Bairro',p+'bairro',e[p+'bairro'])}${fld('Complemento',p+'comp',e[p+'comp'])}${fld('Cidade',p+'cidade',e[p+'cidade'],{btn:'cidade',btnl:'Buscar cidade',data:`data-p="${p}"`})}${fld('UF',p+'uf',e[p+'uf'],{opts:UFS.map(u=>[u,u])})}`}
function empRec(){
  const e=REC.id?emp(REC.id):{id:'',tipo:REC.tipo||'Cliente',pessoa:'J',st:'Ativo',uf:'PB'};if(!e)return '<div class="empty">Empresa não encontrada.</div>';
  const ab=S.rec.filter(t=>t.emp===e.id&&tSt(t)!=='Baixada'),sab=ab.reduce((s,t)=>s+saldo(t),0),sv=ab.filter(venc).reduce((s,t)=>s+saldo(t),0);
  const peds=S.ped.filter(p=>p.cli===e.id).sort((a,b)=>b.data.localeCompare(a.data)).slice(0,6);
  const pl=S.ped.filter(p=>p.cli===e.id&&p.stage==='PED'&&p.st==='Aberto').reduce((s,p)=>s+p.vol*p.preco,0);
  return `<form class="ff-form" id="rf" data-kind="emp">${empList('dl_transp','Transportadora')}<div class="rec"><div class="card">${recHead(e.id?esc(e.fant||e.nome):'Nova empresa',`<button class="btn p">Salvar</button>`)}
  <div class="ff">${fld('Tipo','tipo',e.tipo,{opts:TIPOS.map(t=>[t,t]),blank:false})}${fld('Pessoa','pessoa',e.pessoa,{opts:[['J','Jurídica'],['F','Física']],blank:false})}
  ${fld('CNPJ / CPF','doc',e.doc,{btn:'docBusca',btnl:'Validar documento',ico:'M20 6L9 17l-5-5',msg:docMsg(e.doc,e.id),data:'inputmode="numeric" autocomplete="off"'})}
  ${fld('Razão social / nome','nome',e.nome,{req:1,w:1})}${fld('Nome fantasia','fant',e.fant)}${fld('Inscrição estadual / RG','ie',e.ie)}${fld('Inscrição municipal','im',e.im)}${fld('Retenção de impostos na fatura (%) — ISS/INSS retidos pelo cliente','ret',e.ret||'',{t:'number',ph:'0'})}
  ${fld('Contato','contato',e.contato)}${fld('Telefone','fone',e.fone,{t:'tel'})}${fld('E-mail','email',e.email,{t:'email'})}${fld('E-mail para NF-e','email_nfe',e.email_nfe,{t:'email'})}
  ${fld('Telefone comercial','fone2',e.fone2,{t:'tel'})}${fld('Fax','fax',e.fax,{t:'tel'})}${fld('Atividade','ativ',e.ativ)}${fld('SUFRAMA','suframa',e.suframa)}${fld('Responsável','resp',e.resp)}
  ${fld('Status','st',e.st||'Ativo',{opts:[['Ativo','Ativo'],['Inativo','Inativo']],blank:false})}</div>
  <div class="sec"><div class="ch">Fiscal e financeiro</div><div class="ff">${fld('Conta','conta',e.conta,{opts:contasOpt(e.tipo==='Cliente'?'R':'D')})}${fld('Centro de custo','cc',e.cc,{opts:tabL('cc').map(x=>[x.nome,x.nome])})}${fld('Transportadora','transp',empVal(e.transp),{list:'dl_transp'})}
  ${fld('Simples Nacional','simples',e.simples,{t:'check'})}${fld('Não contribuinte ICMS','ncont',e.ncont,{t:'check'})}${fld('Consumidor final','consf',e.consf,{t:'check'})}${fld('Descrição','descr',e.descr,{t:'area',w:1})}</div></div>
  <div class="sec"><div class="ch">Endereço</div><div class="ff">${endFields('',e)}</div></div>
  <div class="sec"><div class="ch">Comercial</div><div class="ff">${fld('Vendedor','vend',e.vend,{opts:S.vend.map(v=>[v.id,v.nome])})}${fld('Condição de pagamento','cond',e.cond,{opts:tabL('cond').map(c=>[c.id,c.nome])})}${fld('Limite de crédito (R$)','lim',e.lim||'',{t:'number',ph:'0 = sem limite'})}${fld('Desconto na tabela (%)','desc',e.desc||'',{t:'number'})}${fld('Observações','obs',e.obs,{t:'area',w:1})}</div></div></div>
  <div class="side">
   ${e.id&&e.tipo==='Cliente'?`<div class="card"><div class="ch"><span style="font-size:13px;text-transform:uppercase;color:var(--mute)">Obras</span><button type="button" class="btn" data-act="obraNova" data-id="${esc(e.id)}">Nova obra +</button></div><table><tbody>${obrasDo(e.id).map(o=>`<tr class="rw" data-act="obraAbrir" data-id="${esc(o.id)}"><td><b>${esc(o.nome)}</b><div class="small mute">${esc(obraEnd(o))} · ${esc(o.cidade||'')}</div></td></tr>`).join('')||'<tr><td class="empty">Nenhuma obra cadastrada.</td></tr>'}</tbody></table></div>`:''}
   ${e.id&&e.tipo==='Cliente'?limiteCard(e)+antecCard(e):''}
   ${anexosCard(e,'emp')}
   <div class="card"><h3>Informações</h3>${e.em?`<div class="cb small mute">Cadastrado por ${quem(e.por)} em ${fmtEm(e.em)}</div>`:''}
    <details class="acc"><summary>Entrega</summary><div class="ff">${endFields('ent_',e)}</div></details>
    <details class="acc"><summary>Cobrança</summary><div class="ff">${endFields('cob_',e)}</div></details></div>
   ${e.id?`<div class="card"><h3>Financeiro</h3><div class="cb"><div class="fv"><span>Em aberto</span><b>${brl(sab)}</b></div><div class="fv" style="margin-top:8px"><span>Vencido</span><b style="color:${sv?'var(--bad)':'inherit'}">${brl(sv)}</b></div><div class="fv" style="margin-top:8px"><span>Pedidos abertos</span><b>${brl(pl)}</b></div>${e.lim?`<div class="fv" style="margin-top:8px"><span>Uso do limite</span><div class="bar" style="--c:${(sab+pl)/e.lim>1?'var(--bad)':'var(--ok)'}"><i style="width:${Math.min(100,(sab+pl)/e.lim*100)}%"></i></div><span class="small mute">${fmt0((sab+pl)/e.lim*100,0)}% de ${brl(e.lim)}</span></div>`:''}</div></div>
   <div class="card"><h3>Pedidos recentes</h3><table><tbody>${peds.map(p=>`<tr class="rw" data-act="pedAbrir" data-id="${p.id}"><td>${p.id}<div class="small mute">${brs(p.data)} · ${fmt0(p.vol)} m³</div></td><td class="n">${brl(p.vol*p.preco)}</td></tr>`).join('')||'<tr><td class="empty">Nenhum pedido.</td></tr>'}</tbody></table></div>`:''}
  </div></div></form>`;
}
function empSalvar(f){
  const d=fdata(f),docD=dig(d.doc);
  if(docD&&!(docD.length===14?cnpjOk(docD):docD.length===11&&cpfOk(docD))){toast('CNPJ/CPF inválido.');return}
  if(docD&&S.cli.find(c=>c.id!==REC.id&&dig(c.doc)===docD)){toast('Este CNPJ/CPF já está cadastrado.');return}
  const e=REC.id?emp(REC.id):{id:'E-'+(docD||uid('')),...carimbo()};
  ['simples','ncont','consf'].forEach(k=>d[k]=!!d[k]);d.transp=empFrom(d.transp)||'';
  Object.assign(e,d,{doc:fmtDoc(d.doc),cep:fmtCep(d.cep),ent_cep:fmtCep(d.ent_cep),cob_cep:fmtCep(d.cob_cep),lim:num(d.lim),desc:num(d.desc),ret:Math.max(0,Math.min(30,num(d.ret)||0)),nome:d.nome.trim().toUpperCase()});
  if(!REC.id){S.cli.push(e);REC={v:'emp',id:e.id}}save();toast('Empresa salva.');render();
}
V.vendedores=()=>list({acts:`<button class="btn p" data-act="vendNovo">${I('M12 5v14M5 12h14')}Adicionar</button>`,sel:false,
  cols:[{h:'Vendedor',f:v=>`<b>${esc(v.nome)}</b>`,t:v=>v.nome},{h:'Comissão',n:1,f:v=>comResumo(v)},{h:'Clientes',n:1,f:v=>S.cli.filter(c=>c.vend===v.id).length},{h:'Vendido em pedidos',n:1,f:v=>brl(S.ped.filter(p=>p.vend===v.id&&p.stage==='PED'&&p.st!=='Cancelado').reduce((s,p)=>s+p.vol*p.preco,0))},{h:'Vencido da carteira',n:1,f:v=>{const x=S.rec.filter(t=>venc(t)&&(t.vend===v.id||emp(t.emp)?.vend===v.id)).reduce((s,t)=>s+saldo(t),0);return `<span style="color:${x?'var(--bad)':'inherit'}">${brl(x)}</span>`}}],
  rows:S.vend,open:'vendEd'});

/* ---------- Comercial ---------- */
const concTot=p=>(p.conc||[]).reduce((s,c)=>s+(c.vol||0)*(c.preco||0),0);
const pedTot=p=>r2(p.vol*p.preco+concTot(p)+(p.bomba?.valor||0)+itTot(p));
const trOpts=sel=>S.tr.filter(x=>(x.st||'Ativo')==='Ativo'||x.id===sel).sort((a,b)=>String(a.ref||'~'+a.cod).localeCompare(String(b.ref||'~'+b.cod),'pt-BR',{numeric:true}));
const FCK_RAP=[10,15,20,25,30];
const cargasDe=vol=>{const out=[];let r=vol,n=1;while(r>0.01){const v=Math.min(CAP,r);out.push({n:n++,vol:r2(v),st:'Programada'});r-=v}return out};
const pedEnt=p=>p.cargas.filter(c=>c.rem).reduce((s,c)=>s+c.vol,0);
V.orcamentos=()=>V.comercial();
V.comercial=()=>{
  if(REC)return pedRec();
  const sg=cur==='orcamentos'?'ORC':'PED',ab=q('ab','Aberto'),rows=S.ped.filter(p=>p.stage===sg&&(ab==='Todos'||p.st===ab)).sort((a,b)=>(b.data+b.hora).localeCompare(a.data+a.hora));
  return list({acts:`<button class="btn p" data-act="pedNovo">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="pedCanc">${I('M18 6L6 18M6 6l12 12')}Cancelar</button><button class="btn" data-act="imprimir">${I('M6 9V2h12v7M6 18H4v-7h16v7h-2M6 14h12v8H6z')}Imprimir</button>`,
    filters:seg('ab',[['Aberto','Aberto'],['Fechado','Fechado'],['Cancelado','Cancelado'],['Todos','Todos']],ab),
    cols:[{h:'Número',f:p=>`<b>${p.id}</b>`,t:p=>p.id},{h:'Cliente',f:p=>esc(empN(p.cli)),t:p=>empN(p.cli)},{h:'Obra',f:p=>esc(obraN(p.obraId)||p.obra),t:p=>obraN(p.obraId)||p.obra},{h:'Bombista',f:p=>bombCel(p),t:p=>bombN(p)},{h:'Total',n:1,f:p=>fmt(pedTot(p))},{h:'Origem',f:p=>p.origem?`PED ${esc(p.origem)}`:'',t:p=>p.origem},{h:'Criado em',f:p=>(p.em&&!/^Importado do SIGA/.test(p.obs||''))?fmtEm(p.em):br(p.criado||p.data),t:p=>p.criado||p.em},{h:'Entrega',f:p=>`${brs(p.data)} ${p.hora}`},{h:'Entregue',n:1,f:p=>p.stage==='PED'?`${fmt0(pedEnt(p))} / ${fmt0(p.vol)} m³`:`${fmt0(p.vol)} m³`},{h:'Vendedor',f:p=>esc(vendN(p.vend)),t:p=>vendN(p.vend)},{h:'Tipo faturamento',f:p=>esc(p.fat)},{h:'Status',f:p=>chip(p.st==='Aberto'?aprSt(p):p.st)}],
    rows,open:'pedAbrir',per:p=>p.data});
};
function pedRec(){
  const p=REC.id?S.ped.find(x=>x.id===REC.id):REC.novo;if(!p)return '<div class="empty">Pedido não encontrado.</div>';
  const t=trc(p.tr),c=emp(p.cli),started=p.cargas.some(x=>x.rem),locked=started||p.st!=='Aberto';
  const ab=c?S.rec.filter(x=>x.emp===c.id&&tSt(x)!=='Baixada').reduce((s,x)=>s+saldo(x),0):0,vc=c?S.rec.filter(x=>x.emp===c.id&&venc(x)).length:0;
  const tot=pedTot(p),cst=custo(t)*p.vol,mg=tot?(p.vol*p.preco-cst)/(p.vol*p.preco)*100:0;
  return `<form class="ff-form" id="rf" data-kind="ped">${empList('dl_cli','Cliente')}${empList('dl_bomb','Bombista')}<div class="rec"><div class="card">${recHead(`${p.stage==='ORC'?'ORÇAMENTO':'PEDIDO'} ${REC.id?p.id:'(novo)'}`,`${chip(p.st==='Aberto'?aprSt(p):p.st)}${REC.id&&p.aprov?.st==='Pendente'&&ehGerente()?`<button type="button" class="btn p" data-act="aprovar" data-id="${esc(p.id)}">Aprovar</button><button type="button" class="btn w" data-act="reprovar" data-id="${esc(p.id)}">Reprovar</button>`:''}${REC.id?`<button type="button" class="btn" data-act="orcDoc" data-id="${esc(p.id)}">${I('M6 2h9l5 5v15H6zM14 2v6h6')}Proposta</button>`:''}${p.st==='Aberto'?'<button class="btn p">Salvar</button>':''}`)}
  <div class="ff">${fld('Cliente','cli',empVal(p.cli),{list:'dl_cli',req:1,w:1,ph:'Digite nome ou CNPJ'})}
  <datalist id="dl_obras">${(p.cli?obrasDo(p.cli):[]).map(o=>`<option value="${esc(o.nome)}">${esc(o.cidade||'')}</option>`).join('')}</datalist>${fld('Obra','obraNome',obraN(p.obraId)||p.obraNome||'',{req:p.stage!=='ORC'?1:0,list:'dl_obras',ph:'Nome da obra (as já usadas pelo cliente aparecem na lista)'})}${fld('Referência / peça','obra',p.obra,{req:1,ph:'Ex.: laje 7º pavimento'})}${fld('Contato na obra','contato',p.contato)}
  ${fld('Data de entrega','data',p.data,{t:'date',req:1})}${fld('Hora da 1ª carga','hora',p.hora,{t:'time',req:1})}
  ${fld('Condição de pagamento','cond',p.cond,{opts:tabL('cond').map(x=>[x.id,x.nome])})}${fld('Forma de pagamento','forma',p.forma,{opts:tabL('forma').map(x=>[x.nome,x.nome])})}
  ${fld('Tipo faturamento','fat',p.fat,{opts:[['Nota Fiscal','Nota Fiscal'],['Recibo','Recibo']],blank:false})}${fld('Vendedor','vend',p.vend,{opts:S.vend.map(v=>[v.id,v.nome])})}
  ${fld('Pagamento do frete','frete',p.frete||'Entrega (CIF)',{opts:[['Entrega (CIF)','Entrega (CIF)'],['Retira (FOB)','Retira (FOB)']],blank:false})}${fld('Origem','',p.origem?'PED '+p.origem:'—',{ro:1})}${fld('Conta','conta',p.conta,{opts:contasOpt('R')})}${fld('Centro de custo','cc',p.cc,{opts:tabL('cc').map(x=>[x.nome,x.nome])})}
  ${fld('Insumos no orçamento e na OS','insumos',p.insumos||'',{opts:[['','Não incluir'],['qtd','Sim – quantidades'],['val','Sim – quantidades e valores']],blank:false})}${fld('Observações','obs',p.obs,{t:'area',w:1})}${p.stage==='ORC'?fld('Observações da proposta (saem no orçamento impresso — pode digitar ou corrigir)','obsOrc',p.obsOrc??(orcCfg().obs??ORC_OBS),{t:'area',w:1}):''}</div>
  <div class="sec"><div class="ch">Entrega</div><div class="ff">${fld('CEP','cep',p.cep,{ph:'00000-000',btn:'cep',btnl:'Buscar CEP',data:'data-p="" inputmode="numeric"'})}${fld('Cidade','cidade',p.cidade,{btn:'cidade',data:'data-p="" autocomplete="off"',list:'dl_cid'})}${cidList()}${fld('UF','uf',p.uf,{opts:UFS.map(u=>[u,u])})}${fld('Endereço','end',p.end,{w:1})}${fld('Tempo até a obra (min)','ida',p.ida,{t:'number'})}</div></div>
  <div class="sec"><div class="ch">Itens (${1+(p.conc||[]).length+(p.itens||[]).length}) ${locked?'<span class="small">bloqueado após a 1ª remessa</span>':''}</div><div class="ff">
   ${p.stage==='ORC'&&!locked?fld('Intervalo entre cargas (min)','int',p.int,{t:'number'}):locked?fld('Produto','',t?.cod,{ro:1,w:1})+fld('Quantidade','',fmt0(p.vol)+' m³',{ro:1})+fld('R$ unitário','',fmt(p.preco),{ro:1})+fld('Intervalo entre cargas','',p.int+' min',{ro:1}):
   `${fld('Pesquisar traço','',' ',{html:'<input id="f_trq" data-filt="f_tr" placeholder="Digite para pesquisar (ex.: fck 30, brita 1, slump)" autocomplete="off" style="width:100%;border:0;border-bottom:1px solid var(--line);background:none;min-height:36px">',ro:1,w:1})}${fld('Produto (traço)','tr',p.tr,{opts:S.tr.filter(x=>(x.st||'Ativo')==='Ativo'||x.id===p.tr).sort((a,b)=>String(a.ref||'~'+a.cod).localeCompare(String(b.ref||'~'+b.cod),'pt-BR',{numeric:true})).map(x=>[x.id,x.cod+(x.ref?' | '+x.ref:'')]),req:1,w:1})}${fld('Quantidade (m³)','vol',p.vol,{t:'number',req:1})}${fld('R$ unitário (vazio = tabela)','preco',REC.id?p.preco:'',{t:'number',ph:t?fmt(precoTab(p.tr,p.reg,p.cli)):''})}${fld('Intervalo entre cargas (min)','int',p.int,{t:'number'})}`}
   ${fld('Total do concreto','',`<span id="tot_conc">${brl(p.vol*p.preco+concTot(p))}</span>`,{ro:1,html:`<span id="tot_conc">${brl(p.vol*p.preco+concTot(p))}</span>`})}${fld('Total concreto + bomba','',' ',{ro:1,html:`<span id="tot_cb" style="font-size:16px">${brl(p.vol*p.preco+concTot(p)+(+p.bomba?.valor||0))}</span>`})}${fld('Custo dos insumos','',`${brl(cst)} · margem ${fmt0(mg,0)}%`,{ro:1})}</div>
   <div class="scroll" style="padding:0 20px 14px"><table><thead><tr><th>Item</th><th>Produto / serviço</th><th class="n">Quantidade</th><th>Un.</th><th class="n">R$ unitário</th><th class="n">Total</th><th></th></tr></thead><tbody>
   ${p.stage==='ORC'&&!locked?(()=>{const est='min-height:36px;border:0;border-bottom:1px solid var(--line);background:none';return `<tr><td>1</td><td><select name="tr" aria-label="Concreto" style="${est};width:100%">${trOpts(p.tr).map(x=>`<option value="${esc(x.id)}" ${x.id===p.tr?'selected':''}>${esc(x.cod+(x.ref?' | '+x.ref:''))}</option>`).join('')}</select></td><td class="n"><input name="vol" type="number" step="any" value="${p.vol}" style="width:80px;text-align:right;${est}"></td><td>m³</td><td class="n"><input name="preco" type="number" step="any" value="${REC.id||p.precoDig?p.preco:''}" placeholder="${t?fmt(precoTab(p.tr,p.reg,p.cli)):''}" style="width:100px;text-align:right;${est}"></td><td class="n">${fmt(p.vol*p.preco)}</td><td><button type="button" class="ib" data-act="concRem0" aria-label="Remover item 1">${I('M18 6L6 18M6 6l12 12')}</button></td></tr>`})():`<tr><td>1</td><td>${esc(t?.cod||'')}</td><td class="n">${fmt0(p.vol)}</td><td>m³</td><td class="n">${fmt(p.preco)}</td><td class="n">${fmt(p.vol*p.preco)}</td><td class="small mute">concreto</td></tr>`}
   ${(p.conc||[]).map((c,i)=>{const ct=trc(c.tr),est='min-height:36px;border:0;border-bottom:1px solid var(--line);background:none';return `<tr><td>${i+2}</td><td><select name="cc_t_${i}" aria-label="Concreto" style="${est};width:100%">${trOpts(c.tr).map(x=>`<option value="${esc(x.id)}" ${x.id===c.tr?'selected':''}>${esc(x.cod+(x.ref?' | '+x.ref:''))}</option>`).join('')}</select></td><td class="n"><input name="cc_q_${i}" type="number" step="any" value="${c.vol}" style="width:80px;text-align:right;${est}"></td><td>m³</td><td class="n"><input name="cc_p_${i}" type="number" step="any" value="${c.preco||''}" placeholder="${ct?fmt(precoTab(c.tr,p.reg,p.cli)):''}" style="width:100px;text-align:right;${est}"></td><td class="n">${fmt((c.vol||0)*(c.preco||0))}</td><td><button type="button" class="ib" data-act="concRem" data-n="${i}" aria-label="Remover concreto">${I('M18 6L6 18M6 6l12 12')}</button></td></tr>`}).join('')}
   ${(p.itens||[]).map((it,i)=>{const sv=S.tab.find(x=>x.id===it.s),nn=i+2+(p.conc||[]).length;return p.itensFat?`<tr><td>${nn}</td><td>${esc(sv?.nome||it.desc||'')}</td><td class="n">${fmt0(it.qtd)}</td><td>${esc(sv?.un||'')}</td><td class="n">${fmt(it.preco)}</td><td class="n">${fmt(it.qtd*it.preco)}</td><td class="small mute">faturado</td></tr>`:
     `<tr><td>${nn}</td><td><select name="it_s_${i}" aria-label="Serviço" style="min-height:36px;border:0;border-bottom:1px solid var(--line);background:none;width:100%">${tabL('serv').map(x=>`<option value="${esc(x.id)}" ${x.id===it.s?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></td><td class="n"><input name="it_q_${i}" type="number" step="any" value="${it.qtd}" style="width:80px;text-align:right;border:0;border-bottom:1px solid var(--line);background:none;min-height:36px"></td><td>${esc(sv?.un||'')}</td><td class="n"><input name="it_p_${i}" type="number" step="any" value="${it.preco}" style="width:100px;text-align:right;border:0;border-bottom:1px solid var(--line);background:none;min-height:36px"></td><td class="n">${fmt(it.qtd*it.preco)}</td><td><button type="button" class="ib" data-act="itemRem" data-n="${i}" aria-label="Remover item">${I('M18 6L6 18M6 6l12 12')}</button></td></tr>`}).join('')}
   </tbody></table>${p.stage==='ORC'&&p.st==='Aberto'?`<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><button type="button" class="btn" data-act="concAdd">+ Adicionar concreto</button><span class="small mute">ou rápido:</span>${FCK_RAP.map(n=>`<button type="button" class="btn" data-act="concAdd" data-fck="${n}"${S.tr.some(x=>(x.st||'Ativo')==='Ativo'&&+x.fck===n)?'':' disabled title="Nenhum traço ativo com este fck"'}>fck ${n}</button>`).join('')}</div>`:''}${p.st==='Aberto'&&!p.itensFat&&tabL('serv').length?'<button type="button" class="btn" data-act="itemAdd" style="margin-top:8px">+ Adicionar item (serviço)</button>':''}</div></div>
  <div class="sec"><div class="ch">Bombeamento</div><div class="ff">${fld('Bombista','b_emp',empVal(p.bomba?.emp),{list:'dl_bomb',ph:'Sem bomba'})}${fld('Equipamento','b_veic',p.bomba?.veic,{opts:S.fro.filter(f=>f.tipo.startsWith('Bomba')).map(f=>[f.id,`${f.id} · ${f.tipo}`])})}${fld('Tipo','b_tipo',p.bomba?.tipo,{opts:[['Bomba lança','Bomba lança'],['Bomba estacionária','Bomba estacionária']]})}${fld('Volume mínimo (m³)','b_volMin',p.bomba?.volMin||'',{t:'number'})}${fld('Adicional ao cliente (R$/m³)','b_adic',p.bomba?.adic||'',{t:'number'})}${fld('Valor total bomba (R$)','b_valor',p.bomba?.valor||'',{t:'number'})}</div></div>
  ${REC.id&&p.stage==='PED'?`<div class="sec"><div class="ch">Cargas e remessas <a class="btn" href="#despacho" data-act="selp" data-id="${p.id}">Abrir no acompanhamento</a></div>${p.cargas.map(x=>`<div class="load"><div class="num">${x.n}</div><div><b>${fmt0(x.vol)} m³</b> ${chip(x.st)} ${x.rem?`<span class="small">${x.rem} · ${x.cam} · ${esc(x.mot)}${x.fat?' · '+chip('Faturada'):''}</span>`:`<span class="small mute">previsto ${toHM(plan(p,x))}</span>`}</div>${x.rem?`<div class="bar1"><button type="button" class="btn" data-act="rem" data-id="${p.id}" data-n="${x.n}">Remessa</button></div>`:''}</div>`).join('')}</div>`:''}
  </div><div class="side">
   <div class="card"><h3>Resumo</h3><div class="cb"><div class="fv"><span>Total do pedido</span><b style="font-size:22px">${brl(tot)}</b></div>${p.bomba?.valor||itTot(p)||concTot(p)?`<div class="small mute">concreto ${brl(p.vol*p.preco+concTot(p))}${p.bomba?.valor?' · bomba '+brl(p.bomba.valor):''}${itTot(p)?' · serviços '+brl(itTot(p)):''}</div>`:''}<div class="fv" style="margin-top:10px"><span>Cargas</span><b>${p.cargas.length} de até ${CAP} m³</b></div>${p.stage==='PED'?`<div class="fv" style="margin-top:10px"><span>Entregue / faturado</span><b>${fmt0(pedEnt(p))} m³ / ${fmt0(p.cargas.filter(x=>x.fat).reduce((s,x)=>s+x.vol,0))} m³</b></div>`:''}</div>
   <div class="acts" style="justify-content:flex-start">${REC.id&&p.stage==='ORC'&&p.st==='Aberto'?'<button type="button" class="btn p" data-act="orcPed">Gerar pedido</button>':''}${REC.id&&p.st==='Aberto'&&!started?'<button type="button" class="btn" data-act="pedCanc1">Cancelar</button>':''}${REC.id&&p.stage==='PED'&&p.st!=='Cancelado'?'<button type="button" class="btn" data-act="pedCompl">Gerar complemento</button>':''}${REC.id?'<button type="button" class="btn" data-act="pedCopiar">Copiar resumo</button>':''}</div></div>
   ${anexosCard(p,'ped')}${p.em?`<div class="small mute" style="margin:-6px 0 12px">Criado por ${quem(p.por)} em ${fmtEm(p.em)}</div>`:''}
   ${c?`<div class="card"><h3>Cliente</h3><div class="cb"><b>${esc(c.nome)}</b><div class="small mute">${esc(c.doc)} · ${esc(c.cidade)}/${esc(c.uf)}</div><div class="fv" style="margin-top:8px"><span>Em aberto</span><b>${brl(ab)}</b></div>${vc?`<div class="msg bad">${vc} título(s) vencido(s)</div>`:''}${c.lim&&ab+tot>c.lim?`<div class="msg bad">Passa do limite de crédito (${brl(c.lim)}).</div>`:''}</div></div>`:''}
  </div></div></form>`;
}
function pedCapture(f){
  const d=fdata(f),p=REC.id?S.ped.find(x=>x.id===REC.id):REC.novo,cli=empFrom(d.cli)||p.cli,ce=emp(cli),started=p.cargas.some(x=>x.rem);
  /* obra dentro do pedido, como no SIGA: digita o nome; se já existir no cliente, reaproveita (e puxa o endereço) */
  if(cli!==p.cli&&d.obraNome===undefined)d.obraNome='';
  const on=String(d.obraNome??(obraN(p.obraId)||p.obraNome||'')).trim(),ob=on?obrasDo(cli).find(o=>norm(o.nome)===norm(on)):null,trocou=(ob?.id||'')!==(p.obraId||'');p.obraId=ob?.id||'';p.obraNome=on;
  if(ob&&trocou){d.end=[[ob.rua,ob.num].filter(Boolean).join(', '),ob.bairro].filter(Boolean).join(' - ');d.cidade=ob.cidade;d.uf=ob.uf;d.reg=ob.reg||d.reg;d.ida=ob.ida||d.ida;d.contato=d.contato||ob.contato}
  Object.assign(p,{cli,obra:d.obra??p.obra,contato:d.contato,data:d.data,hora:d.hora,cond:d.cond||ce?.cond||'',forma:d.forma,fat:d.fat,frete:d.frete,vend:d.vend||ce?.vend||'',conta:d.conta,cc:d.cc,obs:d.obs,insumos:d.insumos||'',end:d.end||[ce?.ent_rua||ce?.rua,ce?.ent_num||ce?.num].filter(Boolean).join(', '),cidade:d.cidade||ce?.ent_cidade||ce?.cidade||'',uf:d.cidade?d.uf:(ce?.ent_uf||ce?.uf||d.uf),reg:d.reg??p.reg,cep:d.cep??p.cep,ida:num(d.ida)||30});
  if(!started&&p.st==='Aberto'&&d.tr!==undefined){p.tr=d.tr;p.int=num(d.int);p.precoDig=d.preco;const vol=num(d.vol);
    if(vol>0&&(vol!==p.vol||!p.cargas.length)){p.vol=vol;p.cargas=[];let r=vol,n=1;while(r>0.01){const v=Math.min(CAP,r);p.cargas.push({n:n++,vol:r2(v),st:'Programada'});r-=v}}
    p.preco=num(d.preco)||(cli?precoTab(d.tr,d.reg,cli):0)}
  if(p.stage==='ORC')p.conc=(p.conc||[]).map((c,i)=>d['cc_t_'+i]!==undefined?{tr:d['cc_t_'+i],vol:num(d['cc_q_'+i]),preco:num(d['cc_p_'+i])||(cli?precoTab(d['cc_t_'+i],d.reg,cli):0)}:c);
  if(d.obsOrc!==undefined)p.obsOrc=d.obsOrc;
  if(!p.itensFat)p.itens=(p.itens||[]).map((it,i)=>d['it_s_'+i]!==undefined?{s:d['it_s_'+i],qtd:num(d['it_q_'+i]),preco:num(d['it_p_'+i])}:it);
  const be=bombFrom(d.b_emp)||(d.b_veic?S.tab.find(x=>x.lista==='mot'&&x.veic===d.b_veic)?.id||'':'');p.bomba=be||d.b_veic||num(d.b_valor)?{emp:be,veic:d.b_veic,tipo:d.b_tipo,volMin:num(d.b_volMin),adic:num(d.b_adic),valor:num(d.b_valor)}:null;
  return {p,cli,vol:num(d.vol)};
}
function pedSalvar(f){
  const {p,cli}=pedCapture(f);
  if(!cli){toast('Escolha um cliente da lista.');return}
  if(!(p.vol>0)){toast('Informe a quantidade.');return}
  if(p.stage!=='ORC'&&!p.cond){toast('Escolha a condição de pagamento.');return}
  if(p.stage!=='ORC'&&!p.vend&&S.vend.length){toast('Escolha o vendedor.');return}
  if(p.stage!=='ORC'&&!p.obraId&&!p.obraNome){toast('Informe a obra.');return}
  if(p.stage!=='ORC'&&!p.end&&!p.cidade){toast('Informe o endereço de entrega (endereço ou cidade).');return}
  if(!p.obraId&&p.obraNome){const o={id:'OB-'+Date.now().toString(36),cli,nome:p.obraNome,rua:p.end||'',cidade:p.cidade||'',uf:p.uf||'',contato:p.contato||'',reg:p.reg||'',ida:p.ida||30,st:'Ativa',...carimbo()};S.obras.push(o);p.obraId=o.id}
  delete p.precoDig;p.itens=(p.itens||[]).filter(i=>i.qtd>0);if(p.conc)p.conc=p.conc.filter(c=>c.tr&&c.vol>0);
  if(p.ida+DESC_MIN>LIMITE)toast(`Atenção: trajeto passa de ${LIMITE} min de vida útil do concreto.`);
  if(!REC.id){p.id=nextPed();Object.assign(p,carimbo());if(p.stage==='PED')p.aprov={st:'Pendente'};S.ped.push(p);REC={v:'ped',id:p.id};delete REC.novo}
  save();const ce=emp(p.cli),fal=ce?[!ce.cidade&&'cidade',!dig(ce.doc||'')&&'CNPJ/CPF',!(ce.fone||ce.fone2)&&'telefone'].filter(Boolean):[];toast(`${p.id} salvo · ${p.cargas.length} cargas · ${brl(pedTot(p))}.${p.aprov?.st==='Pendente'?' Aguardando aprovação do gerente.':''}${fal.length?` Atenção: cadastro de ${ce.nome} sem ${fal.join(', ')}, necessário para a nota fiscal.`:''}`);render();
}
function pedNovo(stage){const c=S.cli.find(x=>x.tipo==='Cliente');go(stage==='ORC'?'orcamentos':'comercial',{v:'ped',id:'',novo:{id:'',stage,st:'Aberto',cli:'',obra:'',end:'',cidade:'',uf:'',tr:S.tr[0]?.id||'',vol:8,data:today(),hora:toHM(Math.min(1020,Math.ceil((nowMin()+60)/15)*15)),int:30,ida:30,reg:S.reg[0]?.id||'',preco:0,vend:'',cond:'',forma:'Boleto',fat:'Nota Fiscal',conta:(S.tab.find(x=>x.id==='conta-1.1.01')||tabL('conta').find(x=>x.tp==='R'&&!x.sint))?.id||'',cc:'USINA (PRODUÇÃO)',obs:'',bomba:null,frete:'Entrega (CIF)',itens:[],cargas:[],criado:today()}})}
V.precos=()=>`<div class="grid2"><div class="card"><h3>Adicional por região de entrega <button class="btn" data-act="regNova">Adicionar</button></h3><table><thead><tr><th>Região</th><th class="n">Adicional/m³</th></tr></thead><tbody>${S.reg.map(r=>`<tr class="rw" data-act="regEd" data-id="${r.id}"><td>${esc(r.nome)}</td><td class="n">${brl(r.adic)}</td></tr>`).join('')||'<tr><td class="empty" colspan="2">Nenhuma região.</td></tr>'}</tbody></table><div class="cb small mute">Um traço só, com adicional por distância e desconto por cliente (no cadastro da empresa). Não precisa cadastrar o mesmo traço várias vezes para mudar o preço.</div></div>
  <div class="card"><h3>Preço final por traço e região</h3><div class="scroll"><table><thead><tr><th>Traço</th>${S.reg.map(r=>`<th class="n">${esc(r.nome)}</th>`).join('')}</tr></thead><tbody>${S.tr.map(t=>`<tr><td>${esc(t.cod)}</td>${S.reg.map(r=>`<td class="n">${fmt(t.preco+r.adic)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div>`;
