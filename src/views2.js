/* ---------- Compras ---------- */
V.compras=()=>{const st=q('st','Pedido'),rows=S.comp.filter(c=>st==='Todos'||c.st===st).slice().reverse();
  return list({acts:`<button class="btn p" data-act="ocNova">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="ocAprovar">Aprovar orçamento</button><button class="btn" data-act="ocReceber">${I('M20 6L9 17l-5-5')}Receber</button><button class="btn" data-act="ocCanc">${I('M18 6L6 18M6 6l12 12')}Cancelar</button>`,
    filters:seg('st',[['Orçamento','Orçamento'],['Pedido','Pedido'],['Recebido','Recebimento'],['Cancelado','Cancelado'],['Todos','Todos']],st),
    cols:[{h:'Número',f:c=>`<b>${c.id}</b>`,t:c=>c.id},{h:'Fornecedor',f:c=>esc(empN(c.forn)),t:c=>empN(c.forn)},{h:'Insumo',f:c=>esc(insN(c.ins)?.nome),t:c=>insN(c.ins)?.nome},{h:'Quantidade',n:1,f:c=>`${fmt0(c.qtd,0)} ${insN(c.ins)?.un||''}`},{h:'Total',n:1,f:c=>fmt(c.valor)},{h:'Criado em',f:c=>br(c.data)},{h:'Previsão',f:c=>br(c.prev)},{h:'Condição',f:c=>esc(tabN(c.cond))},{h:'Nota fiscal',f:c=>esc(c.nf||'')},{h:'Criado por',f:c=>quem(c.por)},{h:'Status',f:c=>chip(c.st==='Orçamento'?'Orçamento':c.st)}],rows,per:c=>c.data});
};
/* ---------- Produção ---------- */
V.producao=()=>{const d=q('d',today()),rows=S.ped.filter(p=>p.stage==='PED'&&aprovado(p)&&p.data===d&&p.st!=='Cancelado').sort((a,b)=>a.hora.localeCompare(b.hora));
  const prev=rows.reduce((s,p)=>s+p.vol,0),lib=rows.reduce((s,p)=>s+pedEnt(p),0);
  return list({acts:`<input type="date" class="btn" data-q="d" value="${d}" aria-label="Data"><span class="mute">Total previsto: <b>${fmt0(prev)} m³</b> · liberado: <b>${fmt0(lib)} m³</b></span>`,
    cols:[{h:'Pedido',f:p=>`<b>${p.id}</b>`,t:p=>p.id},{h:'Cliente',f:p=>esc(empN(p.cli)),t:p=>empN(p.cli)},{h:'Previsão',f:p=>`${brs(p.data)} - ${p.hora}`},{h:'Quantidade',n:1,f:p=>fmt(p.vol)},{h:'Qtd. entregue',n:1,f:p=>fmt(pedEnt(p))},{h:'Produto',f:p=>esc(trc(p.tr)?.cod),t:p=>trc(p.tr)?.cod},{h:'Especificações',f:p=>`<span class="small">${esc(p.end)}, ${esc(p.cidade)}/${esc(p.uf)} · Vendedor: ${esc(vendN(p.vend))}${p.bomba?' · Bomba '+esc(p.bomba.veic||empN(p.bomba.emp)):''}</span>`}],rows,open:'selp',sel:false});
};
V.despacho=()=>{
  const t=today(),tp=S.ped.filter(p=>p.stage==='PED'&&aprovado(p)&&p.data===t&&p.st!=='Cancelado'),pend=S.ped.filter(p=>p.stage==='PED'&&p.st==='Aberto'&&p.aprov?.st==='Pendente').length;
  let sp=q('p');if(!sp||!tp.find(p=>p.id===sp))sp=(tp.find(p=>p.cargas.some(c=>c.rem&&c.st!=='Concluída'))||tp[0])?.id;
  const p=tp.find(x=>x.id===sp);let det='<div class="empty">Nenhum pedido hoje.</div>';
  if(p){const tc=trc(p.tr);det=`<div class="ch"><span>${p.id} · ${esc(empN(p.cli))}</span><button class="btn" data-act="pedAbrir" data-id="${p.id}">Abrir pedido</button></div><div class="cb small">${esc(p.obra)} · ${esc(p.end)} · ${esc(tc?.cod)} · início ${p.hora} · intervalo ${p.int} min · ida ${p.ida} min${p.bomba?' · bomba '+esc(p.bomba.veic||''):''}</div>
   ${p.cargas.map(c=>{const e=elapsed(c),act=['Carregando','Em trânsito','Na obra'].includes(c.st),late=act&&e>=AVISO,i=ST.indexOf(c.st);
    return `<div class="load${late?' late':''}"><div class="num">${c.n}</div><div><b>${fmt0(c.vol)} m³</b> ${chip(c.st)} ${c.cam?`<span class="small">${c.cam} · ${esc(c.mot)}</span>`:''}<div class="small mute">${c.sai?`${c.rem} · saída ${c.hs}${c.hChe?` · chegada ${c.hChe}`:''}${c.hDesc?` · fim descarga ${c.hDesc}`:''}${c.slumpM!=null?` · slump ${fmt0(c.slumpM)} cm`:''}${c.agua?` · <b style="color:var(--warn)">+${fmt0(c.agua)} L água</b>`:''}${act?` · <b style="color:${late?'var(--bad)':'inherit'}">${e} min</b> desde a mistura`:''}`:`Previsto ${toHM(plan(p,c))}`}</div></div><div class="bar1" style="grid-column:2">${c.rem?`<button class="btn" data-act="os" data-id="${esc(p.id)}" data-n="${c.n}">${I('M6 9V2h12v7M6 18H4v-7h16v7h-2M6 14h12v8H6z')}OS 2 vias</button><button class="btn" data-act="rem" data-id="${p.id}" data-n="${c.n}">Remessa</button>`:''}${i<ST.length-1?`<button class="btn ${i===0?'p':'w'}" data-act="adv" data-id="${p.id}" data-n="${c.n}">${i===0?'Carregar':'→ '+ST[i+1]}</button>`:''}</div></div>`}).join('')}`}
  return `<div class="card"><h3>Acompanhamento de hoje <span class="small mute">Concreto tem ${LIMITE} min da mistura ao lançamento; alerta aos ${AVISO}.${pend?` · <a href="#aprovacao">${pend} pedido(s) aguardando aprovação</a>`:''}</span></h3><div class="cb">${gantt(tp)}</div></div>
  <div class="grid2"><div class="card">${det}</div><div class="card"><h3>Frota agora</h3><table class="stack"><thead><tr><th>Veículo</th><th>Motorista</th><th>Status</th></tr></thead><tbody>${S.fro.map(f=>`<tr><td><b>${esc(f.id)}</b> <span class="small mute">${esc(f.placa)}</span></td><td>${esc(f.mot)}</td><td>${chip(f.st)}</td></tr>`).join('')}</tbody></table></div></div>`;
};
V.calendario=()=>{const base=q('w',today()),[y,m,d]=base.split('-').map(Number),dt=new Date(y,m-1,d),mon=addD(base,-((dt.getDay()+6)%7)),days=[...Array(7)].map((_,i)=>addD(mon,i));
  const nm=['seg','ter','qua','qui','sex','sáb','dom'];
  return `<div class="bar1"><button class="btn" data-act="semana" data-id="-7">‹ Anterior</button><b>${br(days[0])} – ${br(days[6])}</b><button class="btn" data-act="semana" data-id="7">Próxima ›</button><button class="btn" data-act="semana" data-id="0">Hoje</button><span class="legend" style="padding:0"><span><i style="--c:var(--blue)"></i>Orçamentos</span><span><i style="--c:var(--acc)"></i>Pedidos</span></span></div>
  <div class="card scroll"><div style="display:grid;grid-template-columns:repeat(7,minmax(130px,1fr))">${days.map((x,i)=>{const ps=S.ped.filter(p=>p.data===x&&p.st!=='Cancelado').sort((a,b)=>a.hora.localeCompare(b.hora)),v=ps.filter(p=>p.stage==='PED').reduce((s,p)=>s+p.vol,0);
    return `<div style="border-right:1px solid var(--line);min-height:300px"><div class="ch" style="${x===today()?'background:var(--accs)':''}"><span>${nm[i]} ${brs(x)}</span><span class="small">${v?fmt0(v)+' m³':''}</span></div><div style="padding:6px;display:grid;gap:6px">${ps.map(p=>`<button type="button" data-act="pedAbrir" data-id="${p.id}" style="text-align:left;border:1px solid var(--line);border-left:4px solid ${p.stage==='ORC'?'var(--blue)':'var(--acc)'};background:var(--card);border-radius:4px;padding:6px;cursor:pointer;font-size:12px"><b>${p.hora}</b> · ${fmt0(p.vol)} m³<br>${esc(empN(p.cli))}</button>`).join('')}</div></div>`}).join('')}</div></div>`};
/* ---------- Laboratório ---------- */
const cpSt=c=>{const due=addD(c.mold,c.idade);if(c.res==null)return due<today()?'Atrasado':due===today()?'Romper hoje':'Pendente';return c.idade===28?(c.res>=c.fck?'Conforme':'Não conforme'):(c.res>=c.fck*0.7?'Conforme':'Não conforme')};
V.laboratorio=()=>{const r28=S.cps.filter(c=>c.idade===28&&c.res!=null),conf=r28.filter(c=>c.res>=c.fck).length;
  return `<div class="kpis"><div class="kpi"><span>Conformidade aos 28 dias</span><b>${r28.length?fmt0(conf/r28.length*100,0)+'%':'—'}</b><em>${conf} de ${r28.length} ensaios</em></div><div class="kpi"><span>Romper hoje</span><b>${S.cps.filter(c=>cpSt(c)==='Romper hoje').length}</b></div><div class="kpi"><span>Atrasados</span><b>${S.cps.filter(c=>cpSt(c)==='Atrasado').length}</b></div></div>`+
  list({acts:'<span class="mute small">Os corpos de prova são programados sozinhos na 1ª carga e a cada 3 cargas de cada pedido (7 e 28 dias).</span>',sel:false,
    cols:[{h:'Documento',f:c=>esc(c.rem||'—'),t:c=>c.rem},{h:'Pedido / carga',f:c=>`<b>${esc(c.ped)}</b> · ${c.c}`,t:c=>c.ped},{h:'Cliente',f:c=>esc(empN(S.ped.find(p=>p.id===c.ped)?.cli)),t:c=>empN(S.ped.find(p=>p.id===c.ped)?.cli)},{h:'Moldagem',f:c=>br(c.mold)},{h:'Idade',f:c=>c.idade+' dias'},{h:'Rompimento',f:c=>br(addD(c.mold,c.idade))},{h:'Fck projeto',n:1,f:c=>fmt(c.fck)},{h:'Fck final',n:1,f:c=>c.res!=null?fmt(c.res):'—'},{h:'Status',f:c=>chip(cpSt(c))},{h:'',f:c=>c.res==null?`<button class="btn" data-act="romper" data-id="${c.id}">Registrar</button>`:''}],
    rows:[...S.cps].sort((a,b)=>addD(b.mold,b.idade).localeCompare(addD(a.mold,a.idade)))});};
/* ---------- Faturamento ---------- */
const remList=()=>S.ped.flatMap(p=>[...p.cargas.filter(c=>c.rem).map(c=>({id:c.rem,p,c,valor:r2(c.vol*p.preco)})),...(p.remCanc||[]).map(c=>({id:c.rem,p,c,valor:r2(c.vol*p.preco),canc:1}))]);
const remSt=r=>r.canc?'Cancelada':r.c.fat?'Faturada':r.c.st==='Carregando'?'Carregando':'Cadastrada';
V.faturamento=()=>{const sg=q('sg','REM');
  if(sg==='FAT'){const fs=q('fs','Faturada'),rows=[...S.fat].reverse().filter(f=>fs==='Todas'||fatSt(f)===fs),stF=f=>{if(f.canc)return 'Inválida';const ts=S.rec.filter(t=>f.tit?.includes(t.id));return !ts.length?'Aberto':ts.every(t=>tSt(t)==='Baixada')?'Baixada':ts.some(t=>pago(t)>0)?'Parcial':'Aberto'};
    return list({filters:seg('sg',[['REM','Ordens de serviço'],['FAT','Faturas']],sg)+seg('fs',[['Faturada','Faturadas'],['Inválida','Inválidas'],['Todas','Todas']],fs),sel:false,open:'fatAbrir',
      cols:[{h:'Número',f:f=>`<b>${f.num}</b>`,t:f=>f.num},{h:'Cliente',f:f=>esc(empN(f.cli)),t:f=>empN(f.cli)},{h:'Emissão',f:f=>br(f.emi)},{h:'Pedidos',f:f=>`<span class="small">${esc(f.ped)}</span>`},{h:'OS',f:f=>`<span class="small">${f.rems.length} · ${fmt0(f.m3)} m³</span>`},{h:'Total nota R$',n:1,f:f=>fmt(f.valor)},{h:'Parcelas',f:f=>esc(tabN(f.cond))},{h:'Status',f:f=>chip(stF(f))}],rows,per:f=>f.emi})}
  const st=q('st','Cadastrada'),cf=q('cf',''),todas=remList().filter(r=>st==='Todas'||remSt(r)===st||(st==='Cadastrada'&&remSt(r)==='Carregando')),rows=todas.filter(r=>!cf||r.p.cli===cf).sort((a,b)=>b.id.localeCompare(a.id));
  const pend={};remList().filter(r=>!r.canc&&!r.c.fat&&r.c.st!=='Carregando').forEach(r=>{const k=r.p.cli;pend[k]=pend[k]||{n:0,v:0,m3:0};pend[k].n++;pend[k].v+=r.valor;pend[k].m3+=r.c.vol});
  const resumo=Object.entries(pend).sort((a,b)=>b[1].v-a[1].v);
  return `<div class="card"><h3>Ordens de serviço a faturar por cliente <span class="small mute">clique no cliente para selecionar todas as OS dele</span></h3><div class="scroll"><table><thead><tr><th>Cliente</th><th class="n">OS</th><th class="n">Volume</th><th class="n">Valor das OS</th><th>Condição</th><th></th></tr></thead><tbody>${resumo.map(([k,x])=>`<tr class="rw ${cf===k?'sel':''}" data-act="fatCli" data-id="${esc(k)}"><td><b>${esc(empN(k))}</b></td><td class="n">${x.n}</td><td class="n">${fmt0(x.m3)} m³</td><td class="n">${fmt(x.v)}</td><td class="small">${esc(tabN(emp(k)?.cond)||'do pedido')}</td><td><button class="btn p" data-act="fatCliJa" data-id="${esc(k)}">Faturar cliente</button></td></tr>`).join('')||'<tr><td class="empty" colspan="6">Nenhuma ordem de serviço aguardando faturamento.</td></tr>'}</tbody></table></div></div>`+
  list({acts:`<button class="btn p" data-act="faturar">${I('M20 6L9 17l-5-5')}Faturar selecionadas</button>${cf?`<button class="btn" data-act="fatCli" data-id="">Todos os clientes</button>`:''}<span class="small mute">Gera uma fatura por cliente, com as parcelas da condição de pagamento, e lança no contas a receber.</span>`,
    filters:seg('sg',[['REM','Ordens de serviço'],['FAT','Faturas']],sg)+seg('st',[['Cadastrada','A faturar'],['Faturada','Faturadas'],['Cancelada','Canceladas'],['Todas','Todas']],st),
    cols:[{h:'OS / remessa',f:r=>`<b>${r.id}</b>`,t:r=>r.id},{h:'Cliente',f:r=>esc(empN(r.p.cli)),t:r=>empN(r.p.cli)},{h:'Obra',f:r=>esc(obraN(r.p.obraId)||r.p.obra),t:r=>obraN(r.p.obraId)},{h:'Data',f:r=>`${br(ymd(new Date(r.c.sai)))} - ${r.c.hs}`},{h:'Pedido',f:r=>r.p.id,t:r=>r.p.id},{h:'Volume',n:1,f:r=>fmt0(r.c.vol)+' m³'},{h:'Valor R$',n:1,f:r=>fmt(r.valor)},{h:'Placa / motorista',f:r=>`<span class="small">${esc(r.c.placa)} · ${esc(r.c.mot)}</span>`},{h:'2ª via assinada',f:r=>r.canc?'':`<button class="btn" data-act="osVia" data-id="${esc(r.p.id)}" data-n="${r.c.n}" title="Marcar devolução da 2ª via assinada">${r.c.via2?'✔ '+brs(r.c.via2.em.slice(0,10)):'Pendente'}</button>`},{h:'Status',f:r=>chip(remSt(r))}],rows,open:'remAbrir',per:r=>r.c.sai?ymd(new Date(r.c.sai)):''});
};
function faturar(ids){
  const rs=remList().filter(r=>(ids||SEL).has(r.id)&&!r.canc&&!r.c.fat&&r.c.st!=='Carregando');if(!rs.length){toast('Selecione ordens de serviço a faturar (já saídas da usina).');return}
  const by={};rs.forEach(r=>(by[r.p.cli]=by[r.p.cli]||[]).push(r));const feitas=[];
  Object.entries(by).forEach(([cli,g])=>{
    const peds=[...new Set(g.map(r=>r.p))],p0=peds[0],e=emp(cli);
    let extra=0;const det=[];peds.forEach(p=>{if(p.bomba?.valor&&!p.bombaFat){extra+=p.bomba.valor;det.push('bomba '+p.id)}if(!p.itensFat&&itTot(p)){extra+=itTot(p);det.push('serviços '+p.id)}});
    const valor=r2(g.reduce((s,r)=>s+r.valor,0)+extra),numF=nextNum([...S.fat,...S.rec.filter(x=>/^FAT/.test(x.num))],'num','FAT '),cond=e?.cond||p0.cond;
    const ts=parcelas(valor,condDias(cond),today(),{...carimbo(),tp:'R',num:numF,emp:cli,doc:p0.fat,emi:today(),forma:p0.forma,banco:'',conta:p0.conta,cc:p0.cc,veic:'',vend:p0.vend,obs:`OS ${g.map(r=>r.id.replace('REC ','')).join(', ')} · pedidos ${peds.map(p=>p.id).join(', ')}`,origem:peds.map(p=>p.id).join(', ')});
    S.rec.push(...ts);const antU=compAntec(cli,ts,numF);S.fat.push({id:docId(numF),num:numF,cli,antUsado:antU,ped:peds.map(p=>p.id).join(', '),rems:g.map(r=>r.id),m3:g.reduce((s,r)=>s+r.c.vol,0),valor,extra,...carimbo(),emi:today(),cond,tit:ts.map(t=>t.id)});
    g.forEach(r=>r.c.fat=numF);peds.forEach(p=>{if(p.bomba?.valor)p.bombaFat=p.bombaFat||numF;if(itTot(p))p.itensFat=p.itensFat||numF;if(p.cargas.every(c=>c.fat))p.st='Fechado'});
    feitas.push(`${numF} ${empN(cli)} ${brl(valor)} (${ts.length}x)${antU?` · ${brl(antU)} compensado da antecipação`:''}`)});
  SEL.clear();Q['faturamento.cf']='';save();toast(`Faturado e lançado no contas a receber: ${feitas.join(' · ')}.`);render();
}
/* ---------- Contas a pagar / receber ---------- */
function titList(tp){
  const L=tp==='R'?S.rec:S.pag,st=q('st','AB'),rows=L.filter(t=>st==='TODAS'||(st==='AB')===(tSt(t)!=='Baixada')).sort((a,b)=>a.venc.localeCompare(b.venc));
  const ab=L.filter(t=>tSt(t)!=='Baixada'),dias=t=>Math.round((new Date(today())-new Date(t.venc))/864e5);
  const B=[['A vencer',t=>dias(t)<=0,'var(--ok)'],['1–30 dias',t=>dias(t)>0&&dias(t)<=30,'var(--warn)'],['31–60',t=>dias(t)>30&&dias(t)<=60,'#d9731f'],['61–90',t=>dias(t)>60&&dias(t)<=90,'var(--bad)'],['+90 dias',t=>dias(t)>90,'#7a1f18']];
  const k=`<div class="kpis">${B.map(([l,f,c])=>{const v=ab.filter(f).reduce((s,t)=>s+saldo(t),0);return `<div class="kpi" style="border-left:4px solid ${c}"><span>${l}</span><b>${brl(v)}</b><em>${ab.filter(f).length} título(s)</em></div>`}).join('')}</div>`;
  return k+list({acts:`<button class="btn p" data-act="titNovo" data-id="${tp}">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="titRem" data-id="${tp}">${I('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3')}Remover</button><button class="btn" data-act="titBaixarSel" data-id="${tp}">${I('M20 6L9 17l-5-5')}Baixar</button><button class="btn" data-act="titCopiar" data-id="${tp}">Copiar lista</button><button class="btn" data-act="imprimir">${I('M6 9V2h12v7M6 18H4v-7h16v7h-2M6 14h12v8H6z')}Imprimir</button>`,
    filters:seg('st',[['AB','Aberta/Parcial'],['BX','Baixada'],['TODAS','Todas']],st),
    cols:[{h:tp==='R'?'Devedor':'Credor',f:t=>`<b>${esc(empN(t.emp))}</b>`,t:t=>empN(t.emp)},{h:'Nº documento',f:t=>`${esc(t.num)}${t.parc&&t.parc!=='1/1'?'-'+t.parc:''}`,t:t=>t.num},{h:'Conta',f:t=>`<span class="small">${esc(tabN(t.conta))}</span>`,t:t=>tabN(t.conta)},...(tp==='P'?[{h:'Centro de custo',f:t=>esc(t.cc)+(t.veic?` <span class="small mute">${esc(t.veic)}</span>`:''),t:t=>t.cc+' '+t.veic}]:[]),{h:'Emissão',f:t=>br(t.emi)},{h:'Vencimento',f:t=>`<span style="color:${venc(t)?'var(--bad)':'inherit'}">${br(t.venc)}</span>`},{h:'Baixa',f:t=>br((t.hist||[]).filter(h=>!h.est).slice(-1)[0]?.d)},{h:'Valor devido',n:1,f:t=>fmt(t.valor)},{h:'Valor efetivo',n:1,f:t=>fmt(pago(t))},{h:'Saldo',n:1,f:t=>fmt(saldo(t))},{h:'Forma',f:t=>esc(t.forma)},{h:'Status',f:t=>chip(venc(t)?'Vencido':tSt(t))}],
    rows,open:'titAbrir',per:t=>t.venc,foot:`<span>Saldo filtrado: <b>${brl(rows.reduce((s,t)=>s+saldo(t),0))}</b></span>`});
}
V.receber=()=>REC?titRec():titList('R');
V.pagar=()=>REC?titRec():titList('P');
function titRec(){
  const tp=cur==='receber'?'R':'P',L=tp==='R'?S.rec:S.pag,t=L.find(x=>x.id===REC.id);if(!t)return '<div class="empty">Título não encontrado.</div>';
  const sts=tSt(t),h=t.hist||[],irmaos=L.filter(x=>x.num===t.num&&x.emp===t.emp&&x.id!==t.id);
  return `<form class="ff-form" id="rf" data-kind="tit">${t.em?'':''}<div class="rec"><div class="card">${recHead(`${esc(t.num)}${t.parc!=='1/1'?' - '+t.parc:''}`,`${chip(venc(t)?'Vencido':sts)}<button class="btn p">Salvar</button>`)}
  <div class="ff">${fld(tp==='R'?'Devedor':'Credor','',empN(t.emp),{ro:1,w:1})}${fld('Nº documento','num',t.num)}${fld('Emissão','emi',t.emi,{t:'date'})}
  ${h.length?fld('Valor devido','',fmt(t.valor),{ro:1}):fld('Valor devido','valor',t.valor,{t:'number'})}${fld('Vencimento','venc',t.venc,{t:'date'})}
  ${fld('Desconto','',fmt(t.desc||0),{ro:1})}${fld('Acréscimos','',fmt(t.acr||0),{ro:1})}${fld('Valor efetivo','',fmt(pago(t)),{ro:1})}${fld('Saldo','',`<b style="font-size:18px">${fmt(saldo(t))}</b>`,{ro:1,html:`<b style="font-size:18px">${fmt(saldo(t))}</b>`})}
  ${fld('Baixa','',br(h.filter(x=>!x.est).slice(-1)[0]?.d),{ro:1})}${fld('Banco','banco',t.banco,{opts:tabL('banco').map(x=>[x.nome,x.nome])})}
  ${fld('Forma pagamento','forma',t.forma,{opts:tabL('forma').map(x=>[x.nome,x.nome])})}${fld('Tipo faturamento','doc',t.doc,{opts:['Nota Fiscal','Recibo','Boleto','Fatura','Outros'].map(x=>[x,x])})}${tp==='P'?fld('Comprador','comp',t.comp):''}
  ${fld('Conta','conta',t.conta,{opts:contasOpt(tp==='R'?'R':'D')})}${fld('Centro de custo','cc',t.cc,{opts:tabL('cc').map(x=>[x.nome,x.nome])})}
  ${tp==='R'?fld('Vendedor','vend',t.vend,{opts:S.vend.map(v=>[v.id,v.nome])}):fld('Veículo','veic',t.veic,{opts:S.fro.map(f=>[f.id,`${f.id} · ${f.placa}`])})}${fld('Origem','',t.origem,{ro:1})}
  ${fld('Observações','obs',t.obs,{t:'area',w:1})}</div></div>
  <div class="side"><div class="card"><h3>Ações</h3><div class="acts" style="justify-content:flex-start;border:0">${sts!=='Baixada'?`<button type="button" class="btn p" data-act="titBaixar" data-id="${t.id}">${tp==='R'?'Receber':'Pagar'}</button><button type="button" class="btn" data-act="titDividir" data-id="${t.id}">Dividir</button>`:''}</div></div>
  <div class="card"><h3>Histórico</h3><div class="scroll"><table class="hist"><thead><tr><th>Data</th><th>Evento</th><th>Forma</th><th>Banco</th><th class="n">Valor</th><th></th></tr></thead><tbody>${h.map(x=>`<tr class="${x.est?'est':''}"><td>${brs(x.d)}</td><td>${esc(x.ev)}${x.obs?`<div class="small mute">${esc(x.obs)}</div>`:''}${x.por?`<div class="small mute">${quem(x.por)}</div>`:''}</td><td>${esc(x.forma)}</td><td>${esc(x.banco)}</td><td class="n">${fmt(-x.valor)}${x.desc?`<div class="small mute">desc. ${fmt(x.desc)}</div>`:''}${x.acr?`<div class="small mute">acr. ${fmt(x.acr)}</div>`:''}</td><td>${x.est?'':`<button type="button" class="btn" data-act="estornar" data-id="${t.id}" data-n="${x.id}" title="Estornar">↺</button>`}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">Sem movimentos.</td></tr>'}</tbody></table></div></div></div>
  ${anexosCard(t,'tit')}
  ${irmaos.length?`<div class="card"><h3>Outras parcelas</h3><table><tbody>${irmaos.map(x=>`<tr class="rw" data-act="titAbrir" data-id="${x.id}"><td>${esc(x.parc)}</td><td>${br(x.venc)}</td><td class="n">${fmt(x.valor)}</td><td>${chip(tSt(x))}</td></tr>`).join('')}</tbody></table></div>`:''}</div></div></form>`;
}
function titNovo(tp){
  const tipos=tp==='R'?['Cliente']:['Fornecedor','Bombista','Transportadora'];
  form(tp==='R'?'Nova conta a receber':'Nova conta a pagar',[
    {k:'emp',l:tp==='R'?'Devedor':'Credor',list:'dl_t',req:1,w:1,ph:'Digite nome ou CNPJ'},{k:'num',l:'Nº documento',req:1},{k:'emi',l:'Emissão',t:'date',v:today()},
    {k:'valor',l:'Valor total (R$)',t:'number',req:1},{k:'cond',l:'Condição / parcelas',opts:[...tabL('cond').map(c=>[c.id,`${c.nome} (${c.dias})`]),['__n','Parcelado: informar abaixo']],v:tabL('cond')[0]?.id,blank:false},
    {k:'np',l:'Nº de parcelas (parcelado)',t:'number',v:''},{k:'int',l:'Intervalo em dias (parcelado)',t:'number',v:30},{k:'p1',l:'1º vencimento',t:'date',v:addD(today(),30)},
    {k:'conta',l:'Conta',opts:contasOpt(tp==='R'?'R':'D')},{k:'cc',l:'Centro de custo',opts:tabL('cc').map(x=>[x.nome,x.nome])},
    {k:'forma',l:'Forma de pagamento',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:'Boleto'},{k:'doc',l:'Tipo faturamento',opts:['Nota Fiscal','Recibo','Boleto','Fatura','Outros'].map(x=>[x,x]),v:'Nota Fiscal',blank:false,req:1},{k:'banco',l:'Banco',opts:tabL('banco').map(x=>[x.nome,x.nome])},...(tp==='P'?[{k:'comp',l:'Comprador',v:nomeEu()}]:[]),...(tp==='P'?[{k:'veic',l:'Veículo',opts:S.fro.map(f=>[f.id,`${f.id} · ${f.placa}`])}]:[]),{k:'obs',l:'Observações',w:1}],d=>{
    const e=empFrom(d.emp);if(!e){toast('Escolha da lista um cadastro de Empresas.');return false}
    const total=num(d.valor);if(!(total>0)){toast('Informe o valor.');return false}
    let dias,base=d.p1||today();if(d.cond==='__n'){const n=Math.max(1,Math.round(num(d.np))),iv=num(d.int)||30;dias=[...Array(n)].map((_,i)=>i*iv)}else{const cd=condDias(d.cond);dias=cd.map(x=>x-cd[0]);base=addD(d.emi||today(),cd[0])}
    const ts=parcelas(total,dias,base,{...carimbo(),tp,num:d.num,emp:e,doc:d.doc||'',comp:d.comp||'',emi:d.emi||today(),forma:d.forma,banco:d.banco||'',conta:d.conta,cc:d.cc,veic:d.veic||'',vend:emp(e)?.vend||'',obs:d.obs,origem:'Manual'});
    (tp==='R'?S.rec:S.pag).push(...ts);toast(`${ts.length} parcela(s) lançada(s): ${ts.map(x=>brs(x.venc)+' '+fmt(x.valor)).join(' · ')}.`)},'Lançar',empList('dl_t',''));
}
function titBaixar(t,tp){const s=saldo(t);
  form(`${tp==='R'?'Recebimento':'Pagamento'} · ${t.num} ${t.parc}`,[{k:'d',l:'Data',t:'date',v:today()},{k:'valor',l:`Valor ${tp==='R'?'recebido':'pago'} (saldo ${fmt(s)})`,t:'number',v:s,req:1},{k:'desc',l:'Desconto concedido',t:'number',v:''},{k:'acr',l:'Juros / multa',t:'number',v:''},{k:'forma',l:'Forma',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:t.forma},{k:'banco',l:'Banco / caixa',opts:tabL('banco').map(x=>[x.nome,x.nome]),v:t.banco||tabL('banco')[0]?.nome},{k:'obs',l:'Observação',w:1}],d=>{
    const v=num(d.valor),de=num(d.desc),ac=num(d.acr);if(v<=0&&de<=0){toast('Informe o valor.');return false}
    if(v-0.004>s-de+ac){toast(`Valor maior que o saldo (${fmt(s-de+ac)}).`);return false}
    t.desc=r2((t.desc||0)+de);t.acr=r2((t.acr||0)+ac);(t.hist=t.hist||[]).push({id:uid('h'),d:d.d,ev:tp==='R'?'Recebimento':'Pagamento',forma:d.forma,banco:d.banco,valor:r2(v),desc:de,acr:ac,obs:d.obs,...carimbo()});
    toast(saldo(t)>0.004?`Baixa parcial registrada. Saldo: ${brl(saldo(t))}.`:'Título baixado.')},tp==='R'?'Receber':'Pagar')}
function titDividir(t){const s=saldo(t);
  form(`Dividir ${t.num} ${t.parc} · saldo ${fmt(s)}`,[{k:'n',l:'Dividir em quantas parcelas',t:'number',v:2,req:1},{k:'int',l:'Intervalo (dias)',t:'number',v:30},{k:'p1',l:'1º vencimento',t:'date',v:t.venc<today()?today():t.venc}],d=>{
    const n=Math.max(2,Math.round(num(d.n))),iv=num(d.int)||30;const base={...t};delete base.id;
    const novos=parcelas(s,[...Array(n)].map((_,i)=>i*iv),d.p1,{...base,hist:[],obs:(t.obs?t.obs+' · ':'')+`dividido de ${t.parc}`});
    novos.forEach((x,i)=>x.parc=t.parc==='1/1'?`${i+1}/${n}`:`${t.parc}.${i+1}`);
    if(pago(t)>0){t.valor=r2(pago(t)+(t.desc||0)-(t.acr||0));t.obs=(t.obs?t.obs+' · ':'')+`saldo dividido em ${n}`}else{del(tp2k(t),t.id)}
    S[tp2k(t)].push(...novos);REC=null;toast(`Saldo dividido em ${n} parcelas.`)},'Dividir')}
const tp2k=t=>t.tp==='R'?'rec':'pag';
