/* ---------- tabelas auxiliares ---------- */
const AUX={servicos:['serv','Serviço'],formas:['forma','Forma de pagamento'],condicoes:['cond','Condição de pagamento'],bancos:['banco','Banco / caixa'],plano:['conta','Conta'],centros:['cc','Centro de custo'],motoristas:['mot','Funcionário']};
const DREG={RB:'Receita bruta',DED:'Deduções',CMP:'Matéria-prima',CPR:'Custo de produção',CEN:'Custo de entrega',CBO:'Bombeamento',DCO:'Desp. comerciais',DAD:'Desp. administrativas',DTR:'Desp. tributárias',RFR:'Receitas financeiras',DFI:'Despesas financeiras',ORE:'Outras receitas',IRC:'IR e CSLL',INV:'Investimento',MNO:'Não operacional'};
const contasOpt=tp=>tabL('conta').filter(x=>!x.sint&&(!tp||x.tp===tp||(tp==='D'&&x.g==='MNO'))).map(x=>[x.id,x.nome]);
const gDe=x=>x.g||(x.tp==='R'?'RB':'DAD');
function auxView(){const [l,n]=AUX[cur],rows=tabL(l);
  if(l==='conta'){Q[cur+'.lim']=Math.max(q('lim',50),400);return list({acts:`<button class="btn p" data-act="auxNovo">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="auxRem">Remover</button><button class="btn" data-act="planoAplicar">Aplicar plano da concreteira</button><a class="btn" href="#dre">Ver DRE</a>`,
    cols:[{h:'Código',f:x=>`<span style="padding-left:${(String(x.cod||'').split('.').length-1)*14}px">${esc(x.cod||'')}</span>`,t:x=>x.cod},{h:'Conta',f:x=>x.sint?`<b>${esc(x.nome.replace(x.cod+' ',''))}</b>`:esc(x.nome.replace(x.cod+' ','')),t:x=>x.nome},{h:'Tipo',f:x=>x.sint?'':x.tp==='R'?'Receita':'Despesa'},{h:'Linha do DRE',f:x=>x.sint?'':esc(DREG[gDe(x)]||'')},{h:'Lançamentos',n:1,f:x=>x.sint?'':[...S.rec,...S.pag].filter(t=>t.conta===x.id).length}],rows,open:'auxEd'})}
  return list({acts:`<button class="btn p" data-act="auxNovo">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="auxRem">Remover</button>${rows.length?'':'<button class="btn" data-act="auxPadrao">Usar lista padrão</button>'}`,
    cols:[...(l==='conta'?[{h:'Código',f:x=>esc(x.cod),t:x=>x.cod}]:[]),{h:n,f:x=>`<b>${esc(l==='conta'?x.nome.replace(x.cod+' ',''):x.nome)}</b>`,t:x=>x.nome},...(l==='cond'?[{h:'Dias das parcelas',f:x=>esc(x.dias)}]:[]),...(l==='cc'?[{h:'Conta padrão (plano de contas)',f:x=>esc(tabN(x.conta)||'')}]:[]),...(l==='serv'?[{h:'Unidade',f:x=>esc(x.un)},{h:'Preço',n:1,f:x=>fmt(x.preco)}]:[]),...(l==='mot'?[{h:'Função',f:x=>esc(x.func||'')+(x.st==='Inativo'?' <span class="chip">inativo</span>':''),t:x=>x.func},{h:'Telefone',f:x=>esc(x.fone||''),t:x=>x.fone},{h:'Unidade',f:x=>esc(x.unid==='SJE'||x.unid==='MON'?x.unid:'SJE e MON')},{h:'CNH vence',f:x=>{if(!x.cnhVal)return '—';const dd=(new Date(x.cnhVal)-new Date(today()))/864e5;return `<span style="color:${dd<0?'var(--bad)':dd<45?'var(--warn)':'inherit'}">${br(x.cnhVal)}</span>`}},{h:'CPF',f:x=>esc(x.cpf||'')},{h:'Admissão',f:x=>br(x.adm)},{h:'Veículo',f:x=>esc(x.veic?`${x.veic} · ${S.fro.find(v=>v.id===x.veic)?.placa||''}`:'')},{h:'E-mail',f:x=>esc(x.email||S.tab.find(u=>u.lista==='usr'&&u.equipe===x.id)?.email||''),t:x=>x.email},{h:'Acesso ao sistema',f:x=>{const u=S.tab.find(u=>u.lista==='usr'&&(u.equipe===x.id||(x.email&&norm(u.email||'')===norm(x.email))));return u?`<span class="chip">${esc(grupos().find(g=>g.id===u.grupo)?.nome||'usuário')}</span>`:(USRAPI?.criar&&pode('config','c')?`<button class="btn" data-act="usrNovo" data-eq="${esc(x.id)}" onclick="event.stopPropagation()">Criar acesso</button>`:'—')}},{h:'Cargas',n:1,f:x=>S.ped.reduce((s,p)=>s+p.cargas.filter(c=>c.rem&&(norm(c.mot||'')===norm(x.nome)||(p.bomba?.emp===x.id))).length,0)}]:[]),...(l==='conta'?[{h:'Tipo',f:x=>x.tp==='R'?'Receita':'Despesa'}]:[]),{h:'Usos',n:1,f:x=>[...S.rec,...S.pag].filter(t=>t.conta===x.id||t.cc===x.nome||t.forma===x.nome||t.banco===x.nome).length+S.ped.filter(p=>p.cond===x.id).length}],rows,open:'auxEd'})}
Object.keys(AUX).forEach(k=>V[k]=auxView);
function auxForm(x){const [l,n]=AUX[cur];
  form(l==='mot'?(x?'Editar funcionário':'Novo funcionário'):x?`Editar ${n.toLowerCase()}`:`Nova ${n.toLowerCase()}`,[...(l==='conta'?[{k:'cod',l:'Código',v:x?.cod,req:1,ph:'2.1.5'}]:[]),{k:'nome',l:n,v:x?(l==='conta'?x.nome.replace(x.cod+' ',''):x.nome):'',req:1,w:l!=='conta'},...(l==='cond'?[{k:'dias',l:'Dias das parcelas, separados por vírgula',v:x?.dias||'0',ph:'0 = à vista · 28,56 = duas parcelas'}]:[]),...(l==='cc'?[{k:'conta',l:'Conta padrão (preenche sozinha nos lançamentos)',opts:contasOpt('D'),v:x?.conta||'',w:1}]:[]),...(l==='mot'?[{k:'func',l:'Função',opts:['MOTORISTA','BOMBISTA','BALANCEIRO','AJUDANTE','VENDEDOR','ADMINISTRATIVO','FINANCEIRO','VIGILANTE','AUTÔNOMO','OUTRO'].map(f=>[f,f]),v:x?.func||'MOTORISTA',blank:false},{k:'st',l:'Situação',opts:[['Ativo','Ativo'],['Inativo','Inativo (desligado)']],v:x?.st||'Ativo',blank:false},{k:'cpf',l:'CPF',v:x?.cpf||''},{k:'fone',l:'Telefone / WhatsApp',t:'tel',v:x?.fone||''},{k:'email',l:'E-mail (o mesmo do login, se usar o sistema)',t:'email',v:x?.email||S.tab.find(u=>u.lista==='usr'&&u.equipe===x?.id)?.email||''},...(x?[{k:'_usr',l:'Usuário do sistema',ro:1,v:(()=>{const u=S.tab.find(u=>u.lista==='usr'&&(u.equipe===x.id||(x.email&&norm(u.email||'')===norm(x.email))));return u?`${u.email} · ${grupos().find(g=>g.id===u.grupo)?.nome||'sem grupo'}${u.ativo===false?' · inativo':''}`:'Sem acesso neste ERP — use "Criar acesso" na lista'})()}]:[]),{k:'unid',l:'Unidade principal',opts:[['Ambas','SJE e MON'],['SJE','SJE'],['MON','MON']],v:x?.unid||'Ambas',blank:false},{k:'adm',l:'Data de admissão',t:'date',v:x?.adm||''},{k:'veic',l:'Veículo / equipamento que opera',opts:S.fro.map(v=>[v.id,`${v.id} · ${v.placa||v.tipo}`]),v:x?.veic||''},{k:'cnh',l:'CNH (número e categoria)',v:x?.cnh||'',ph:'12345678900 · D'},{k:'cnhVal',l:'Validade da CNH',t:'date',v:x?.cnhVal||''},{k:'aso',l:'Validade do ASO (exame)',t:'date',v:x?.aso||''},{k:'obs',l:'Observações',v:x?.obs||'',w:1}]:[]),...(l==='conta'?[{k:'tp',l:'Tipo',opts:[['R','Receita'],['D','Despesa']],v:x?.tp||'D',blank:false},{k:'g',l:'Linha do DRE (vazio = grupo sintético)',opts:Object.entries(DREG),v:x?(x.sint?'':gDe(x)):'DAD'}]:[]),...(l==='serv'?[{k:'un',l:'Unidade',v:x?.un||'un'},{k:'preco',l:'Preço padrão (R$)',t:'number',v:x?.preco||''}]:[])],d=>{
    const nome=l==='conta'?`${d.cod} ${d.nome}`:d.nome;if(l==='cond'&&!/^\s*\d+(\s*,\s*\d+)*\s*$/.test(d.dias||'')){toast('Dias: use números separados por vírgula.');return false}
    const ex=l==='serv'?{un:d.un,preco:num(d.preco)}:l==='cc'?{conta:d.conta||''}:l==='mot'?{func:d.func||'MOTORISTA',cpf:fmtDoc(dig(d.cpf||'')),adm:d.adm||'',veic:d.veic||'',st:d.st||'Ativo',fone:d.fone||'',email:String(d.email||'').trim().toLowerCase(),unid:d.unid||'Ambas',cnh:d.cnh||'',cnhVal:d.cnhVal||'',aso:d.aso||'',obs:d.obs||''}:{};if(l==='mot'&&d.email){const em=String(d.email).trim().toLowerCase(),mid=x?.id||'mot-'+docId(norm(d.nome));S.tab.forEach(u=>{if(u.lista==='usr'&&norm(u.email||'')===norm(em)&&u.equipe!==mid)u.equipe=mid})}if(l==='mot'){S.fro.forEach(v=>{if(norm(v.mot||'')===norm(x?.nome||d.nome)&&v.id!==d.veic)v.mot=''});const v=S.fro.find(y=>y.id===d.veic);if(v)v.mot=d.nome}const ex2=l==='conta'?{g:d.g||'',sint:!d.g}:{};if(x)Object.assign(x,{nome,dias:d.dias,cod:d.cod,tp:d.tp,...ex,...ex2});else S.tab.push({id:l==='conta'?'conta-'+docId(d.cod):l+'-'+docId(norm(nome)),lista:l,nome,...ex2,...ex,...(l==='cond'?{dias:d.dias.replace(/\s/g,'')}:{}),...(l==='conta'?{cod:d.cod,tp:d.tp}:{})})})}
/* ---------- Indicadores ---------- */
V.indicadores=()=>{const t=today();const k=q('per','atual');
  const R={'30':[addD(t,-29),t],atual:[mesIni(0),mesFim(0)],ant:[mesIni(-1),mesFim(-1)],tri:[mesIni(-2),mesFim(0)],ano:[t.slice(0,4)+'-01-01',t.slice(0,4)+'-12-31'],data:[q('pa',mesIni(0)),q('pb',t)]};
  const [A,B]=R[k]||R.atual;const dentro=d=>!!d&&d.slice(0,10)>=A&&d.slice(0,10)<=B;const ate=B<t?B:t;
  const nd=Math.max(1,Math.round((new Date(ate)-new Date(A))/864e5)+1);const per=`${brs(A)} a ${brs(B)}`;
  const box=(tt,body,open)=>`<details class="card acc" ${open?'open':''}><summary>${tt}</summary><div class="cb">${body}</div></details>`;
  const hb=(arr,f=brl)=>{const m=Math.max(...arr.map(a=>a[1]),1);return arr.length?arr.map(([n,v])=>`<div class="hbar"><span>${esc(n)}</span><div class="bar"><i style="width:${v/m*100}%"></i></div><b>${f(v)}</b></div>`).join(''):'<div class="empty">Sem dados no período.</div>'};
  const grp=(L,kf,vf)=>{const o={};L.forEach(x=>{const k=kf(x);o[k]=(o[k]||0)+vf(x)});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
  const dias=nd<=62?[...Array(nd)].map((_,i)=>{const d=addD(A,i);return [brs(d).slice(0,5),prod(d)]}):null;
  const mesesP=[];{let d=new Date(A+'T12:00');const fim=new Date(B+'T12:00');while(d<=fim&&mesesP.length<36){mesesP.push(`${d.getFullYear()}-${pad(d.getMonth()+1)}`);d.setMonth(d.getMonth()+1)}}
  const vol=dias||mesesP.map(m=>[mes(m+'-01'),S.ped.flatMap(p=>p.cargas.filter(c=>c.sai&&ymd(new Date(c.sai)).slice(0,7)===m)).reduce((s,c)=>s+c.vol,0)+(S.hist||[]).filter(h=>h.d.slice(0,7)===m).reduce((s,h)=>s+h.m3,0)]);
  const volTot=vol.reduce((s,x)=>s+x[1],0);
  const pagas=grp(S.pag.flatMap(x=>(x.hist||[]).filter(h=>!h.est&&dentro(h.d)).map(h=>({c:tabN(x.conta)||'Sem conta',v:h.valor}))),x=>x.c,x=>x.v);
  const pagasCC=grp(S.pag.flatMap(x=>(x.hist||[]).filter(h=>!h.est&&dentro(h.d)).map(h=>({c:x.cc||'Sem centro de custo',v:h.valor}))),x=>x.c,x=>x.v);
  const recP=grp(S.rec.flatMap(x=>(x.hist||[]).filter(h=>!h.est&&dentro(h.d)).map(h=>({c:h.forma||'—',v:h.valor}))),x=>x.c,x=>x.v);
  const totRec=recP.reduce((s,x)=>s+x[1],0),totPag=pagas.reduce((s,x)=>s+x[1],0);
  const cargasP=S.ped.flatMap(p=>p.cargas.filter(c=>c.sai&&dentro(ymd(new Date(c.sai)))));
  const volCam=grp(cargasP,c=>c.cam||'—',c=>c.vol);
  const bts=S.fro.filter(f=>String(f.tipo||'').startsWith('Betoneira')).map(f=>{const c=S.pag.filter(p=>p.veic===f.id&&dentro(p.emi)).reduce((s,p)=>s+p.valor,0),v=cargasP.filter(x=>x.cam===f.id).reduce((s,x)=>s+x.vol,0);return [f.id,v?c/v:0]});
  const mg=S.tr.map(x=>[x.cod,x.preco?(x.preco-custo(x))/x.preco*100:0]);
  const ar=S.rec.filter(x=>tSt(x)!=='Baixada').reduce((s,x)=>s+saldo(x),0),ap=S.pag.filter(x=>tSt(x)!=='Baixada').reduce((s,x)=>s+saldo(x),0);
  const ar30=S.rec.filter(x=>tSt(x)!=='Baixada'&&x.venc<=addD(t,30)).reduce((s,x)=>s+saldo(x),0),ap30=S.pag.filter(x=>tSt(x)!=='Baixada'&&x.venc<=addD(t,30)).reduce((s,x)=>s+saldo(x),0);
  const meses=mesesP.length>=2?mesesP:[...Array(6)].map((_,i)=>{const d=new Date(B+'T12:00');d.setMonth(d.getMonth()-5+i);return `${d.getFullYear()}-${pad(d.getMonth()+1)}`});
  const pedM=m=>S.ped.filter(p=>p.stage==='PED'&&p.st!=='Cancelado'&&String(p.data||'').slice(0,7)===m);
  const evol=meses.map(m=>{const ps=pedM(m),v=ps.reduce((s,p)=>s+p.vol,0);return [mes(m+'-01'),v?ps.reduce((s,p)=>s+p.vol*p.preco,0)/v:0]});
  const mgM=meses.map(m=>{const ps=pedM(m),rv=ps.reduce((s,p)=>s+p.vol*p.preco,0),cs=ps.reduce((s,p)=>s+p.vol*custo(trc(p.tr)),0);return [mes(m+'-01'),rv?(rv-cs)/rv*100:0]});
  const pedP=S.ped.filter(p=>p.stage==='PED'&&p.st!=='Cancelado'&&dentro(p.data));
  const mp={};pedP.forEach(p=>{const k=trc(p.tr)?.cod||p.tr;mp[k]=mp[k]||[0,0];mp[k][0]+=p.vol*p.preco;mp[k][1]+=p.vol});
  const viag={};cargasP.forEach(c=>{viag[c.cam]=viag[c.cam]||[0,0];viag[c.cam][0]+=c.vol;viag[c.cam][1]++});
  const filtro=`<div class="card" style="padding:10px 12px;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">${seg('per',[['30','Últimos 30 dias'],['atual','Mês atual'],['ant','Mês anterior'],['tri','Últimos 3 meses'],['ano','Ano atual'],['data','Data']],k)}${k==='data'?`<label class="small mute">De <input type="date" class="btn" data-q="pa" value="${A}"></label><label class="small mute">até <input type="date" class="btn" data-q="pb" value="${B}"></label>`:''}<span class="small mute">Período: <b>${per}</b></span></div>`;
  return `${filtro}<div class="grid2"><div>
  ${box(`Volume produzido ${dias?'por dia':'por mês'} · ${per}`,`<div class="vbars">${vol.map(([d,v],i)=>`<div><i class="${dias&&addD(A,i)===t?'t':''}" style="height:${v/Math.max(...vol.map(x=>x[1]),1)*100}%" title="${esc(d)}: ${fmt0(v,1)} m³"></i>${!dias||vol.length<=12||i%5===4?d:''}</div>`).join('')}</div><div class="small mute">Total ${fmt0(volTot,0)} m³ · média ${fmt0(volTot/(dias?nd:Math.max(vol.length,1)))} m³/${dias?'dia':'mês'}</div>`,1)}
  ${box('Principais clientes · faturado no período',hb(grp(S.fat.filter(f=>dentro(f.emi)),f=>empN(f.cli),f=>f.valor).slice(0,10)))}
  ${box('Principais vendedores · pedidos no período',hb(grp(pedP,p=>vendN(p.vend)||'Sem vendedor',p=>pedTot(p))))}
  ${box('Margens de venda por traço (preço de tabela)',hb(mg,v=>fmt0(v,0)+'%'))}
  ${box('Média de preços por traço no período (R$/m³)',hb(Object.entries(mp).map(([k,[r,q]])=>[k,q?r/q:0]),v=>brl(v)))}
  ${box('Evolução dos preços · média R$/m³ por mês',hb(evol,v=>v?brl(v):'—'))}
  ${box('Margens de venda por mês',hb(mgM,v=>fmt0(v,0)+'%'))}
  ${box('Volume por viagem (m³ médio por carga)',hb(Object.entries(viag).map(([k,[v,n]])=>[k,n?v/n:0]),v=>fmt0(v,1)+' m³'))}
  ${box('Volume por caminhão no período (m³)',hb(volCam,v=>fmt0(v,0)+' m³'))}
  </div><div>
  ${box('Resumo financeiro',`<div class="kpis" style="margin:0"><div class="kpi"><span>Recebido no período</span><b>${brl(totRec)}</b></div><div class="kpi"><span>Pago no período</span><b>${brl(totPag)}</b></div><div class="kpi"><span>Resultado de caixa</span><b style="color:${totRec-totPag<0?'var(--bad)':'inherit'}">${brl(totRec-totPag)}</b></div></div><div class="kpis" style="margin:8px 0 0"><div class="kpi"><span>A receber (hoje)</span><b>${brl(ar)}</b></div><div class="kpi"><span>A pagar (hoje)</span><b>${brl(ap)}</b></div><div class="kpi"><span>Saldo previsto 30 dias</span><b style="color:${ar30-ap30<0?'var(--bad)':'inherit'}">${brl(ar30-ap30)}</b></div></div>`,1)}
  ${box('Contas pagas por conta · período',hb(pagas))}
  ${box('Contas pagas por centro de custo · período',hb(pagasCC))}
  ${box('Recebimentos por forma · período',hb(recP))}
  ${box('Custo por betoneira no período (R$/m³)',hb(bts,v=>brl(v)))}
  ${box('Estoques (hoje)',hb(S.ins.map(i=>[i.nome,i.est*i.preco])))}
  ${box('Principais fornecedores · lançados no período',hb(grp(S.pag.filter(x=>dentro(x.emi)),x=>empN(x.emp),x=>x.valor).slice(0,10)))}
  </div></div>`};
/* ---------- Produtos ---------- */
V.produtos=()=>{const sg=q('sg','VENDA');
  if(sg==='COMPRA')return list({acts:`<button class="btn p" data-act="insNovo">${I('M12 5v14M5 12h14')}Adicionar</button><span class="small mute">Saída automática pelo traço a cada carga; entrada pelo recebimento em Compras. Sem saldo, a carga não é liberada.</span>`,filters:seg('sg',[['VENDA','Venda (traços)'],['COMPRA','Compra (insumos)']],sg),sel:false,
    cols:[{h:'Código',f:i=>esc(i.id)},{h:'Descrição',f:i=>`<b>${esc(i.nome)}</b>`,t:i=>i.nome},{h:'Quantidade',n:1,f:i=>`<span style="color:${i.min&&i.est<i.min?'var(--bad)':'inherit'}">${fmt(i.est)}</span>`},{h:'Unidade',f:i=>esc(i.un)},{h:'Mínimo',n:1,f:i=>fmt0(i.min,0)},{h:'Densidade',n:1,f:i=>i.dens?fmt0(i.dens,0)+' kg/m³':''},{h:'Custo',n:1,f:i=>fmt(i.preco,4)},{h:'Valor em estoque',n:1,f:i=>fmt(i.est*i.preco)},{h:'',f:i=>`<button class="btn" data-act="inv" data-id="${esc(i.id)}">Inventário</button>`}],rows:S.ins,open:'insEd'});
  return list({acts:`<button class="btn p" data-act="trNovo">${I('M12 5v14M5 12h14')}Adicionar</button>`,filters:seg('sg',[['VENDA','Venda (traços)'],['COMPRA','Compra (insumos)']],sg)+seg('sa',[['Ativo','Ativos'],['Inativo','Inativos'],['Todos','Todos']],q('sa','Ativo')),sel:false,
    cols:[{h:'Descrição',f:x=>`<b>${esc(x.cod)}</b>`,t:x=>x.cod},{h:'Referência',f:x=>esc(x.ref||''),t:x=>x.ref},{h:'Fck',n:1,f:x=>x.fck},{h:'Slump',f:x=>esc(x.slump)},...S.ins.map(i=>({h:esc(i.id),n:1,f:x=>fmt0(x[i.id]||0)})),{h:'Custo/m³',n:1,f:x=>fmt(custo(x))},{h:'Preço/m³',n:1,f:x=>fmt(x.preco)},{h:'Margem',n:1,f:x=>{const m=x.preco?(x.preco-custo(x))/x.preco*100:0;return `<span style="color:${m<25?'var(--bad)':'var(--ok)'}">${fmt0(m,0)}%</span>`}},{h:'Status',f:x=>chip(x.st||'Ativo')}],rows:S.tr.filter(x=>q('sa','Ativo')==='Todos'||(x.st||'Ativo')===q('sa','Ativo')).sort((a,b)=>String(a.ref||'~'+a.cod).localeCompare(String(b.ref||'~'+b.cod),'pt-BR',{numeric:true})),open:'trEd'})};
/* ---------- Frota ---------- */
V.frota=()=>{const cst=id=>S.pag.filter(p=>p.veic===id).reduce((s,p)=>s+p.valor,0);
  return list({acts:`${soBet()?'':`<button class="btn p" data-act="veNovo">${I('M12 5v14M5 12h14')}Adicionar</button>`}${soBet()||typeof kmGpsMes!=='function'?'':'<button class="btn" data-act="kmImp">Importar km do rastreador</button>'}<span class="small mute">Custo por m³ vem das contas a pagar lançadas no veículo.</span>`,sel:false,
    cols:[{h:'Descrição',f:f=>`<b>${esc(f.id)}</b>`,t:f=>f.id},{h:'Tipo',f:f=>esc(f.tipo)},{h:'Placa',f:f=>esc(f.placa),t:f=>f.placa},{h:'Marca / modelo',f:f=>esc(f.obs)},{h:'Motorista',f:f=>esc(f.mot),t:f=>f.mot},{h:'Km',n:1,f:f=>`${fmt0(f.km,0)}<div class="small mute">revisão ${fmt0(f.rev,0)}</div>`},{h:'Km rastreador',n:1,f:f=>{const u=(f.kmGps||[]).slice(-1)[0];if(!u||typeof kmGpsMes!=='function')return '<span class="small mute">—</span>';const m=kmGpsMes(f,today().slice(0,7));return `${fmt0(m,0)} <span class="small mute">no mês</span><div class="small mute">últ. ${br(u.de)}${u.ate!==u.de?' a '+br(u.ate):''}: ${fmt0(u.km,0)} km</div>`}},{h:'m³ mês',n:1,f:f=>fmt0(f.m3||0,0)},{h:'Custos',n:1,f:f=>fmt(cst(f.id))},{h:'R$/m³',n:1,f:f=>f.m3?fmt(cst(f.id)/f.m3):'—'},{h:'Status',f:f=>chip(f.st)}],rows:froVis(),open:soBet()?'':'veEd'})};
/* ---------- Abastecimentos (vindos do GH; o valor pago continua no contas a pagar) ---------- */
const abL=x=>+x.l||0,abDiesel=x=>/diesel|s10|s500|arla/i.test(x.comb||'');
V.abastecimentos=()=>{const rows=(S.ab||[]).slice().sort((a,b)=>(b.d+(b.hora||'')).localeCompare(a.d+(a.hora||'')));const [pa,pb]=perFaixa('');const f=pa?rows.filter(r=>r.d>=pa&&r.d<=pb):rows;
  const m={};f.forEach(x=>{const k=x.veic||x.eq||'—';m[k]=m[k]||{n:0,l:0,v:0};m[k].n++;m[k].l+=abL(x);m[k].v+=+x.valor||0});
  const tl=f.reduce((s,x)=>s+abL(x),0),tv=f.reduce((s,x)=>s+(+x.valor||0),0);
  const res=Object.entries(m).sort((a,b)=>b[1].v-a[1].v).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="n">${v.n}</td><td class="n">${fmt(v.l,1)}</td><td class="n">${fmt(v.v)}</td><td class="n">${v.l?fmt(v.v/v.l,3):'—'}</td></tr>`).join('');
  return `<div class="card" style="margin-bottom:10px"><h3>Resumo por veículo no período</h3><div class="scroll"><table><thead><tr><th>Veículo</th><th class="n">Abast.</th><th class="n">Litros</th><th class="n">Valor</th><th class="n">R$/L</th></tr></thead><tbody>${res||'<tr><td colspan="5" class="empty">Nenhum abastecimento no período.</td></tr>'}</tbody><tfoot><tr><th>Total</th><th class="n">${f.length}</th><th class="n">${fmt(tl,1)}</th><th class="n">${fmt(tv)}</th><th class="n">${tl?fmt(tv/tl,3):'—'}</th></tr></tfoot></table></div><div class="cb small mute">Importados do Gestão Heavy. Servem para litros e consumo por veículo; o valor pago continua vindo do contas a pagar, sem contar em dobro.</div></div>`+
  list({acts:'',sel:false,per:r=>r.d,cols:[{h:'Código',f:x=>esc(x.num),t:x=>x.num},{h:'Data',f:x=>br(x.d)+(x.hora?' '+esc(x.hora):''),t:x=>br(x.d)},{h:'Veículo',f:x=>`<b>${esc(x.veic||x.eq)}</b><div class="small mute">${esc(x.desc||'')}</div>`,t:x=>(x.veic||'')+' '+(x.eq||'')+' '+(x.desc||'')},{h:'Posto',f:x=>esc(x.posto),t:x=>x.posto},{h:'Combustível',f:x=>esc(String(x.comb||'').replace(/_/g,' ')),t:x=>x.comb},{h:'Litros',n:1,f:x=>fmt(abL(x),1)},{h:'Valor',n:1,f:x=>fmt(+x.valor||0)},{h:'R$/L',n:1,f:x=>abL(x)?fmt((+x.valor||0)/abL(x),3):'—'}],rows,foot:f2=>`<span>Litros: <b>${fmt(f2.reduce((s,x)=>s+abL(x),0),1)}</b> · Valor: <b>${brl(f2.reduce((s,x)=>s+(+x.valor||0),0))}</b></span>`})};
/* ---------- Despacho: avançar carga e remessa ---------- */
function nextRem(){const se=SERIE();let m=se?0:4830;S.ped.forEach(p=>[...p.cargas,...(p.remCanc||[])].forEach(c=>{if(c.rem&&(se?c.rem.startsWith('REC '+se):/^REC \d+$/.test(c.rem)))m=Math.max(m,+c.rem.replace(/\D/g,''))}));return 'REC '+se+String(m+1).padStart(se?5:6,'0')}
function advance(pid,n){
  const p=S.ped.find(x=>x.id===pid),c=p.cargas.find(x=>x.n==n),i=ST.indexOf(c.st);
  if(i===0){
    if(p.cargas.some(x=>x.n<c.n&&x.st==='Programada')){toast('Carregue as cargas anteriores primeiro.');return}
    const fs=S.fro.filter(v=>v.tipo.startsWith('Betoneira')&&v.st==='Disponível');if(!fs.length){toast('Nenhuma betoneira disponível.');return}
    const t=trc(p.tr),falta=S.ins.find(x=>(t[x.id]||0)*c.vol>x.est);if(falta){if(cfgGet('estBloq')==='1'){toast(`Estoque insuficiente de ${falta.nome}. Receba a compra antes de carregar.`);return}setTimeout(()=>toast(`Atenção: estoque de ${falta.nome} ficará negativo nesta carga. Lance a compra para acertar o saldo.`),300)}
    return form(`Remessa · carga ${c.n} de ${p.cargas.length} · ${p.id}`,cargaCampos(p,c,fs),d=>{
      const v=S.fro.find(x=>x.id===d.cam);c.vol=num(d.vol)||c.vol;S.ins.forEach(x=>x.est=Math.max(0,x.est-(t[x.id]||0)*c.vol));
      v.st='Em rota';v.m3=(v.m3||0)+c.vol;if(d.mot&&d.mot!==v.mot)v.mot=d.mot;
      Object.assign(c,{cam:v.id,mot:d.mot||v.mot,placa:v.placa,lacre:d.lacre,rem:nextRem(),sai:Date.now(),hs:d.hs||hm(),umA:num(d.umA),umAA:num(d.umAA),dadic:d.dadic||'',cp:!!d.cp,st:'Carregando',...carimbo()});
      p.frete=d.frete;salvarUmid(c.umA,c.umAA);if(d.btipo){p.bomba=p.bomba||{};p.bomba.tipo=d.btipo;const be=bombFrom(d.bomb);if(be)p.bomba.emp=be}
      if(p.bomba?.veic){const b=S.fro.find(x=>x.id===p.bomba.veic);if(b&&b.st==='Disponível')b.st='Em rota'}
      if(d.cp)cpGerar(p,c,t);
      if(d.compl){const sd=rebalCargas(p);if(sd>0)setTimeout(()=>toast(`Saldo de ${fmt0(sd)} m³ liberado para complemento (${p.cargas.filter(x=>x.st==='Programada').length} carga(s)).`),1200)}
      toast(`${c.rem} emitida: carga ${c.n} em ${v.id}. Insumos baixados com umidade da areia ${fmt0(c.umA)}%.`);setTimeout(()=>osAbrir(p.id,c.n),350)},'Gerar recibo',
      `${empList('dl_bomb','Bombista')}<datalist id="dl_mot">${tabL('mot').filter(m=>m.st!=='Inativo'&&(!m.func||m.func==='MOTORISTA')).map(m=>`<option value="${esc(m.nome)}">`).join('')}</datalist><div class="acts" style="justify-content:flex-start;padding-top:0"><button type="button" class="btn" data-act="cartaPrev" data-id="${esc(p.id)}" data-n="${c.n}">Carta traço</button><button type="button" class="btn" data-act="umidSalvar">Salvar umidades</button></div><div id="cartaBox"></div>`)}
  if(ST[i+1]==='Na obra')return form(`Chegada na obra · ${c.rem}`,[{k:'h',l:'Hora de chegada',t:'time',v:hm()},{k:'s',l:`Slump medido (cm) · traço ${trc(p.tr)?.slump||''}`,t:'number'},{k:'a',l:'Água adicionada na obra (L)',t:'number',v:0},{k:'r',l:'Quem recebeu na obra'}],d=>{
      Object.assign(c,{hChe:d.h,slumpM:d.s===''?null:num(d.s),agua:num(d.a),receb:d.r,st:'Na obra'});if(typeof gpsMarcaObra==='function')gpsMarcaObra(p);if(c.agua>0)toast(`Água adicionada registrada na remessa (${fmt0(c.agua)} L).`)},'Registrar chegada');
  c.st=ST[i+1];if(c.st==='Retornando')c.hDesc=hm();
  if(c.st==='Concluída'){c.hRet=hm();const f=S.fro.find(v=>v.id===c.cam);if(f){f.st='Disponível';f.km+=c.km>0?Math.round(c.km):Math.round(p.ida*0.7*2)}
    if(p.cargas.every(x=>x.st==='Concluída')){if(p.bomba?.veic){const b=S.fro.find(v=>v.id===p.bomba.veic);if(b)b.st='Disponível'}toast(`${p.id}: todas as cargas concluídas. Fature as remessas em Faturamento.`)}}
  save();render();
}
function dadosAdic(p,c){const e=emp(p.cli);return `${p.id} - VENDEDOR: ${vendN(p.vend)||'-'} - CONTRATANTE: ${empN(p.cli)} - CNPJ/CPF: ${e?.doc||'-'} - ENDEREÇO: ${p.end||'-'} - ${p.cidade||''}${p.uf?', '+p.uf:''} - MOTORISTA: ${c.mot||'-'} - LACRE: ${c.lacre||'-'} - PLACA: ${c.placa||'-'}${p.bomba?` - ${(p.bomba.tipo||'BOMBA').toUpperCase()}: ${empN(p.bomba.emp)||p.bomba.veic||''}`:''}${c.agua?` - ÁGUA ADICIONADA NA OBRA: ${fmt0(c.agua)} L`:''}${c.dadic?' - '+c.dadic:''}`.toUpperCase()}
function remessa(pid,n,rem){const p=S.ped.find(x=>x.id===pid),canc=rem?(p.remCanc||[]).find(x=>x.rem===rem):null,c=canc||p.cargas.find(x=>x.n==n),t=trc(p.tr),e=emp(p.cli),st=canc?'Cancelada':c.fat?'Faturada':'Cadastrada';
  const F=(l,v,w)=>`<div class="fv ${w?'w':''}"><span>${l}</span><b>${v}</b></div>`;
  dlg.innerHTML=`<h3>${c.rem} · carga ${c.n} de ${p.cargas.length} ${chip(st)}</h3><div class="ff">${F('Número',esc(c.rem))}${F('Empresa',esc(e?.nome||empN(p.cli)),1)}${F('CNPJ / CPF',esc(e?.doc||''))}${F('Inscr. estadual / RG',esc(e?.ie||''))}${F('Conta',esc(tabN(p.conta)))}${F('Centro de custo',esc(p.cc||''))}
  ${F('Produto',`${esc(t?.cod||'')} · ${fmt0(c.vol)} m³`,1)}${F('Total produtos R$',fmt(c.vol*p.preco))}${F('Forma de pagamento',esc(p.forma||''))}${F('Condição',esc(tabN(p.cond)))}${F('Pagamento frete',esc(p.frete||'Entrega (CIF)'))}${F('E-mail NF-e',esc(e?.email_nfe||e?.email||'—'))}${F('Referência / pedido','PED '+esc(p.id))}
  ${F('Betoneira',`${esc(c.cam)} · ${esc(c.placa)}`)}${F('Motorista',esc(c.mot))}${F('Lacre',esc(c.lacre||'—'))}${F('Umidade areia / artificial',`${fmt0(c.umA||0)}% / ${fmt0(c.umAA||0)}%`)}${F('Frete',esc(p.frete||''))}${F('Saída da usina',esc(c.hs))}${F('Chegada na obra',esc(c.hChe||'—'))}${F('Fim da descarga',esc(c.hDesc||'—'))}${F('Slump medido',c.slumpM!=null?fmt0(c.slumpM)+' cm':'—')}${F('Água adicionada',c.agua?fmt0(c.agua)+' L':'nenhuma')}${F('Recebido por',esc(c.receb||'—'))}
  ${F('Responsável',quem(c.por)||'—')}${F('Status',st)}${F('Faturado em',esc(c.fat||'—'))}${canc?F('Justificativa do cancelamento',`${esc(canc.canc.just)} · ${quem(canc.canc.por)} ${fmtEm(canc.canc.em)}`,1):''}
  ${F('Dados adicionais',`<span class="small" id="dadic">${esc(dadosAdic(p,c))}</span>`,1)}</div>
  <div class="acts">${!canc?`<button type="button" class="btn" data-act="carta" data-id="${esc(p.id)}" data-n="${c.n}">Carta traço</button><button type="button" class="btn" data-act="os" data-id="${esc(p.id)}" data-n="${c.n}">OS 2 vias</button>`:''}${!canc&&!c.fat?`<button type="button" class="btn w" data-act="remCancel" data-id="${esc(p.id)}" data-n="${c.n}">Cancelar remessa</button>`:''}<button type="button" class="btn" data-act="copyRem">Copiar</button><button type="button" class="btn p" data-act="close">Fechar</button></div>`;
  onSave=null;ov.classList.add('on');nomes()}
/* ---------- Importar ---------- */
let IMP={tipo:'cli',rows:null,nome:''};
const IMPT={
  cli:{l:'Empresas',f:{nome:['razao social','nome','cliente','name'],fant:['nome fantasia','fantasia','nick'],doc:['cnpj / cpf','cnpj','cpf','documento'],cidade:['cidade','municipio'],uf:['uf','estado'],tipo:['tipo'],lim:['limite','limite de credito'],vend:['vendedor','proprietario','representante'],fone:['telefone','fone'],email:['e-mail','email']},
    map(r){const nome=String(r.nome||r.fant||'').trim();if(!nome)return null;const t=norm(r.tipo),tipo=/fornec/.test(t)?'Fornecedor':/bomb/.test(t)?'Bombista':/transp/.test(t)?'Transportadora':'Cliente';const d=dig(r.doc);
      return {id:'E-'+(d||docId(norm(nome))),tipo,pessoa:d.length===11?'F':'J',nome:nome.toUpperCase(),fant:String(r.fant||'').trim(),doc:d?fmtDoc(d):'',cidade:String(r.cidade||''),uf:String(r.uf||'').toUpperCase().slice(0,2),lim:num(r.lim),desc:0,fone:String(r.fone||''),email:String(r.email||''),st:'Ativo',vendNome:String(r.vend||'').trim()}}},
  fro:{l:'Frota',f:{nome:['descricao','prefixo','nome','veiculo'],placa:['placa'],tipo:['tipo'],marca:['marca'],modelo:['modelo'],km:['km','hodometro','quilometragem'],mot:['motorista']},
    map(r){const placa=String(r.placa||r.nome||'').trim().toUpperCase();if(!placa)return null;const t=norm(r.tipo),km=num(r.km);return {id:docId(String(r.nome||placa).trim()),placa,tipo:/bomba/.test(t)?'Bomba':/betoneira|^2$/.test(t)?'Betoneira 8 m³':'Veículo de apoio',mot:String(r.mot||''),km,rev:Math.ceil((km+1)/10000)*10000,st:'Disponível',m3:0,obs:[r.marca,r.modelo].filter(Boolean).join(' ')}}},
  ins:{l:'Insumos',f:{cod:['codigo','cod'],nome:['descricao','nome','produto'],un:['unidade','un'],est:['quantidade','saldo','estoque'],preco:['preco','custo','valor']},
    map(r){const nome=String(r.nome||'').trim(),un=norm(r.un);if(!nome||un==='m3'||/^fck|concreto/i.test(nome))return null;return {id:docId(r.cod||nome),nome,un:un==='l'?'L':(un||'kg'),est:Math.max(0,num(r.est)),min:0,preco:num(r.preco)}}},
  tr:{l:'Traços',f:{cod:['codigo','cod','referencia'],nome:['descricao','nome','produto'],un:['unidade','un'],preco:['preco','valor','preco de venda']},
    map(r){const nome=String(r.nome||r.cod||'').trim(),un=norm(r.un);if(!nome||(un&&un!=='m3'))return null;return {id:'T-'+docId(norm(nome)),cod:nome,fck:+(nome.match(/fck\s*(\d+)/i)||[])[1]||0,slump:((nome.match(/slump\s*([\d+\-±]+)/i)||[])[1]||'').replace('+-','±'),preco:num(r.preco)}}}};
function parseRows(rows){const H=rows[0].map(norm),def=IMPT[IMP.tipo],idx={};Object.entries(def.f).forEach(([k,al])=>{const i=al.map(a=>H.indexOf(a)).find(i=>i>=0);if(i!=null)idx[k]=i});
  const out=[];rows.slice(1).forEach(r=>{if(!r.some(v=>String(v??'').trim()))return;const o={};Object.entries(idx).forEach(([k,i])=>o[k]=r[i]);const m=def.map(o);if(m)out.push(m)});return {out,idx}}
function csvRows(t){const l0=t.split('\n')[0],sep=(l0.match(/;/g)||[]).length>=(l0.match(/,/g)||[]).length?';':',',rows=[];let row=[],f='',qq=false;
  for(let i=0;i<t.length;i++){const ch=t[i];if(qq){if(ch==='"'&&t[i+1]==='"'){f+='"';i++}else if(ch==='"')qq=false;else f+=ch}else if(ch==='"')qq=true;else if(ch===sep){row.push(f);f=''}else if(ch==='\n'){row.push(f.replace(/\r$/,''));rows.push(row);row=[];f=''}else f+=ch}
  if(f||row.length){row.push(f);rows.push(row)}return rows}
function loadXLSX(){return window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function readFile(f){IMP.nome=f.name;let rows;
  if(/\.xlsx?$/i.test(f.name)){toast('Lendo planilha…');await loadXLSX();const wb=XLSX.read(await f.arrayBuffer());rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''});const hi=rows.findIndex(r=>r.filter(v=>String(v).trim()).length>=2);rows=rows.slice(Math.max(0,hi))}
  else rows=csvRows(await f.text());IMP.rows=rows;render()}
V.importar=()=>{const def=IMPT[IMP.tipo];let prev='';
  if(IMP.rows&&IMP.rows.length>1){const {out,idx}=parseRows(IMP.rows),cols=Object.keys(idx);
    prev=`<div class="card"><h3>${out.length} registros prontos <span class="small mute">${esc(IMP.nome)}</span></h3><div class="cb small mute">Colunas reconhecidas: ${cols.join(', ')||'nenhuma'}</div><div class="scroll"><table><thead><tr>${Object.keys(out[0]||{}).filter(k=>k!=='id').map(k=>`<th>${esc(k)}</th>`).join('')}</tr></thead><tbody>${out.slice(0,8).map(o=>`<tr>${Object.entries(o).filter(([k])=>k!=='id').map(([,v])=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="acts"><button class="btn" data-act="impLimpar">Trocar arquivo</button>${out.length?`<button class="btn p" data-act="impOk">Importar ${out.length}</button>`:''}</div></div>`}
  return `<div class="card"><h3>Importar cadastros do sistema atual</h3><div class="cb"><div class="bar1">${Object.entries(IMPT).map(([k,v])=>`<button class="btn ${IMP.tipo===k?'p':''}" data-act="impTipo" data-id="${k}">${v.l}</button>`).join('')}</div>
  ${IMP.tipo==='kmgps'?`<p class="small mute">No site do rastreador (SSX), gere o relatório de distância percorrida / km rodado por veículo do período e exporte em Excel ou CSV. O arquivo precisa ter a placa (ou o nome do veículo) e o km rodado, ou o hodômetro inicial e final; pode ser um total por veículo ou uma linha por dia. Importar o mesmo período de novo substitui, não soma duas vezes.</p>`:''}<p class="small mute" ${IMP.tipo==='kmgps'?'hidden':''}>No sistema atual, abra Relatórios da lista e exporte em Excel ou CSV. Colunas aceitas: ${Object.values(def.f).map(a=>esc(a[0])).join(', ')}. Registros com o mesmo CNPJ, placa ou código são atualizados, não duplicados.${IMP.tipo==='ins'?' Saldos negativos entram como zero.':''}</p>
  <label class="drop"><input type="file" id="impFile" accept=".csv,.xlsx,.xls,.txt"><b>Escolher arquivo</b><span class="small mute">ou arraste para cá</span></label></div></div>${prev}`};
function importar(){const {out}=parseRows(IMP.rows),k=IMP.tipo;
  if(k==='cli'){[...new Set(out.map(o=>o.vendNome).filter(Boolean))].forEach(n=>{if(!S.vend.find(v=>norm(v.nome)===norm(n)))S.vend.push({id:'V-'+docId(norm(n)),nome:n,com:0})});out.forEach(o=>{o.vend=S.vend.find(v=>norm(v.nome)===norm(o.vendNome))?.id||'';delete o.vendNome})}
  if(!S.reg.length)S.reg.push({id:'R1',nome:'Região padrão',adic:0});
  let novos=0;out.forEach(o=>{const i=S[k].findIndex(x=>x.id===o.id);if(i>=0)S[k][i]={...S[k][i],...o,...(k==='fro'?{st:S[k][i].st,m3:S[k][i].m3}:{}),...(k==='ins'?{min:S[k][i].min}:{})};else{S[k].push(o);novos++}});
  save();IMP.rows=null;toast(`${out.length} registros importados (${novos} novos).`);render()}
V.config=()=>`<div class="grid2"><div class="card"><h3>Consultas de CNPJ</h3><div class="cb" id="servbox">${servBox()}</div></div><div class="card"><h3>Unidades</h3><table><tbody>${tabL('unid').map(u=>`<tr class="rw" data-act="unidEd" data-id="${u.id}"><td>${esc(u.nome)}</td></tr>`).join('')}</tbody></table><div class="acts"><button class="btn" data-act="unidNova">Adicionar unidade</button></div></div>
 <div class="card"><h3>Dados</h3><div class="cb">${MODE==='db'?'Os dados ficam no banco compartilhado do aplicativo. Quem tem acesso de edição ao artefato vê e altera os mesmos registros.':'Modo demonstração: os dados ficam só neste navegador.'}<div class="bar1" style="margin-top:12px"><button class="btn" data-act="empresaCfg">Dados da empresa (cabeçalho da OS)</button><a class="btn" href="#importar">Importar cadastros</a><button class="btn" data-act="backupExp">Exportar backup (JSON)</button><label class="btn" style="cursor:pointer">Restaurar backup<input type="file" accept=".json,application/json" hidden id="backupFile"></label><label class="btn" style="cursor:pointer" title="Mostra antes o que é novo, o que já existe e possíveis duplicidades">Importar lançamentos (com prévia)<input type="file" accept=".json,application/json" hidden id="importFile"></label><button class="btn" data-act="serieCfg">Numeração própria do ERP</button>${MODE==='db'&&!S.cli.length?'<button class="btn" data-act="seedDb">Carregar dados de exemplo</button>':''}</div></div></div></div>`;
function servBox(){const pend=(S.cons||[]).filter(x=>x.st==='pendente').length,ok=(S.cons||[]).filter(x=>x.st==='ok').length;
  const base=`<p class="small mute">${MCP?'<b>Supabase conectado nesta conta:</b> as consultas de CNPJ e CEP saem direto pelo seu projeto. ':''}Sem o Supabase, no celular e no navegador o CNPJ é consultado por um computador da usina com o app instalado e aberto. Ele recebe o pedido, consulta a Receita (BrasilAPI) e devolve os dados em segundos. ${ok} CNPJ(s) já consultados ficam guardados por 30 dias.</p>`;
  if(MODE!=='db')return base+'<p>Disponível quando os dados estão no banco compartilhado.</p>';
  if(!temRede())return base+`<p>Este aparelho <b>não</b> atende consultas.${pend?` ${pend} pedido(s) aguardando.`:''}</p><div class="bar1"><button class="btn" data-act="instalar">Instalar como app neste computador</button></div>`;
  return base+`<p id="servst">Este computador pode atender as consultas.${servCount?` Já atendeu ${servCount} nesta sessão.`:''}</p><div class="bar1"><button class="btn p" data-act="servAtivar">Ativar neste computador</button></div>`}
/* ---------- App do motorista (celular) ---------- */
let MEUCAM='';try{MEUCAM=localStorage.getItem('usina.cam')||''}catch(e){}
function meuCamPadrao(){if(MEUCAM)return;try{const me=typeof ME!=='undefined'?ME:'';const r=S.tab.find(u=>u.lista==='usr'&&u.uid===me);const m=r&&S.tab.find(x=>x.lista==='mot'&&x.id===r.equipe);if(m?.veic)MEUCAM=m.veic}catch(e){}}
V.motorista=()=>{meuCamPadrao();
  const bts=S.fro.filter(f=>f.tipo.startsWith('Betoneira'));
  const sel=`<label class="srch" style="max-width:420px"><span class="small mute">Minha betoneira</span><select data-act-change="cam" id="mcam" style="border:0;background:none;min-height:44px;flex:1;font-size:17px"><option value="">Escolher…</option>${bts.map(f=>`<option value="${esc(f.id)}" ${f.id===MEUCAM?'selected':''}>${esc(f.id)} · ${esc(f.placa)} · ${esc(f.mot)}</option>`).join('')}</select></label>`;
  if(!MEUCAM)return `<div class="card"><div class="cb">${sel}<p class="mute">Escolha a sua betoneira para ver a carga atual e registrar saída, chegada e descarga pelo celular.</p></div></div>`;
  const f=S.fro.find(x=>x.id===MEUCAM);
  const minhas=S.ped.filter(aprovado).flatMap(p=>p.cargas.filter(c=>c.cam===MEUCAM&&c.sai&&ymd(new Date(c.sai))===today()).map(c=>({p,c})));
  const at=minhas.find(x=>x.c.st!=='Concluída'),feitas=minhas.filter(x=>x.c.st==='Concluída');
  let corpo;
  if(at){const {p,c}=at,i=ST.indexOf(c.st),e=elapsed(c),late=['Carregando','Em trânsito','Na obra'].includes(c.st)&&e>=AVISO,t=trc(p.tr),ce=emp(p.cli),dest=encodeURIComponent([p.end,p.cidade,p.uf].filter(Boolean).join(', '));
    const nxt={Carregando:'Saí da usina','Em trânsito':'Cheguei na obra','Na obra':'Descarga concluída',Retornando:'Voltei para a usina'}[c.st];
    corpo=`<div class="card" style="border-top:4px solid ${SC[c.st]}"><div class="cb" style="display:grid;gap:10px">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:20px">${esc(c.rem)}</b>${chip(c.st)}</div>
     <div style="font-size:${late?'34':'28'}px;font-weight:500;color:${late?'var(--bad)':'inherit'}">${e} min <span class="small mute" style="font-weight:400">desde a mistura · limite ${LIMITE}</span></div>
     <div><div class="small mute">CLIENTE</div><b style="font-size:17px">${esc(empN(p.cli))}</b></div>
     <div><div class="small mute">OBRA</div>${esc(p.obra)}<br>${esc(p.end)} · ${esc(p.cidade)}/${esc(p.uf)}</div>
     <div><div class="small mute">CARGA</div>${fmt0(c.vol)} m³ · ${esc(t?.cod||'')} · slump ${esc(t?.slump||'')} · lacre ${esc(c.lacre||'—')}</div>
     ${p.contato||ce?.fone?`<div><div class="small mute">CONTATO</div>${esc(p.contato||ce?.contato||'')} ${ce?.fone?`· <a href="tel:${esc(dig(ce.fone))}">${esc(ce.fone)}</a>`:''}</div>`:''}
     <a class="btn" style="justify-content:center" href="https://www.google.com/maps/search/?api=1&query=${dest}" target="_blank" rel="noopener">Abrir rota no mapa ↗</a>
     ${nxt?`<button class="btn p" style="min-height:64px;font-size:18px;justify-content:center" data-act="adv" data-id="${esc(p.id)}" data-n="${c.n}">${nxt}</button>`:''}
     <div class="small mute">Saída ${esc(c.hs)}${c.hChe?' · chegada '+esc(c.hChe):''}${c.hDesc?' · descarga '+esc(c.hDesc):''}${c.km?' · '+fmt0(c.km,1)+' km':''}</div></div></div>`}
  else corpo=`<div class="card"><div class="empty" style="font-size:16px">${f?.st==='Manutenção'?'Betoneira em manutenção.':'Nenhuma carga em andamento.<br>Aguardando carregamento na usina.'}</div></div>`;
  return `<div class="card"><div class="cb">${sel}</div></div>${corpo}
   <div class="card"><h3>Hoje · ${feitas.length} viagem(ns) · ${fmt0(feitas.reduce((s,x)=>s+x.c.vol,0))} m³</h3><table><tbody>${feitas.map(({p,c})=>`<tr><td>${esc(c.rem)}<div class="small mute">${esc(empN(p.cli))}</div></td><td class="n">${fmt0(c.vol)} m³<div class="small mute">${esc(c.hs)}–${esc(c.hRet||'')}</div></td></tr>`).join('')||'<tr><td class="empty">Nenhuma viagem concluída hoje.</td></tr>'}</tbody></table></div>`;
};

/* ---------- DRE gerencial ---------- */
V.dre=()=>{
  const reg=q('rg','COMP'),dp=q('dper','atual'),_t=today(),_P={atual:[mesIni(0),mesFim(0)],ant:[mesIni(-1),mesFim(-1)],tri:[mesIni(-2),mesFim(0)],ano:[_t.slice(0,4)+'-01-01',_t.slice(0,4)+'-12-31']};
  const a=_P[dp]?_P[dp][0]:q('a',mesIni(0)),b=_P[dp]?_P[dp][1]:q('b',_t);
  const conta=id=>S.tab.find(x=>x.id===id);
  const L=[];const add=(t,v,d)=>{if(d>=a&&d<=b){const c=conta(t.conta);L.push({g:c?gDe(c):(t.tp==='R'?'RB':'DAD'),c:c?c.nome:'Sem conta',v})}};
  if(reg==='COMP'){S.rec.forEach(t=>add(t,t.valor,t.emi));S.pag.forEach(t=>add(t,t.valor,t.emi))}else{[...S.rec,...S.pag].forEach(t=>(t.hist||[]).filter(h=>!h.est).forEach(h=>add(t,h.valor,h.d)))}
  if(reg==='COMP'){S.rec.forEach(t=>{if(t.desc&&t.emi>=a&&t.emi<=b)L.push({g:'DED',c:'2.2.02 Descontos concedidos a clientes',v:t.desc})})}
  const G=k=>L.filter(x=>x.g===k).reduce((s,x)=>s+x.v,0);
  const m3=S.ped.flatMap(p=>p.cargas.filter(c=>c.sai)).filter(c=>{const d=ymd(new Date(c.sai));return d>=a&&d<=b}).reduce((s,c)=>s+c.vol,0)+(S.hist||[]).filter(h=>h.d>=a&&h.d<=b).reduce((s,h)=>s+h.m3,0);
  const rb=G('RB'),rl=rb-G('DED'),cmp=G('CMP'),mc=rl-cmp-G('CEN')-G('CBO'),lb=mc-G('CPR'),op=lb-G('DCO')-G('DAD')-G('DTR')+G('ORE'),fin=G('RFR')-G('DFI'),lai=op+fin,ll=lai-G('IRC');
  const det=k=>{const o={};L.filter(x=>x.g===k).forEach(x=>o[x.c]=(o[x.c]||0)+x.v);return Object.entries(o).sort((x,y)=>y[1]-x[1])};
  const pct=v=>rl?fmt0(v/rl*100,1)+'%':'—',pm3=v=>m3?fmt(v/m3):'—';
  const par=(s,on)=>on?'('+s+')':s;
  const row=(l,v,o={})=>`<tr style="${o.tot?'background:var(--accs);font-weight:500':''}"><td style="padding-left:${o.sub?28:10}px">${o.sub?'<span class="mute">'+esc(l)+'</span>':l}</td><td class="n" style="color:${!o.neg&&v<0?'var(--bad)':'inherit'}">${o.neg?par(fmt(v),v):fmt(v)}</td><td class="n">${o.neg?par(pct(v),v):pct(v)}</td><td class="n">${o.neg?par(pm3(v),v):pm3(v)}</td></tr>`;
  const bloco=(l,k)=>{const v=G(k);return row(l,v,{neg:1})+det(k).map(([c,x])=>row(c,x,{sub:1,neg:1})).join('')};
  return `<div class="card"><div class="lbar"><div class="bar1" style="margin:0">${seg('rg',[['COMP','Competência (emissão)'],['CAIXA','Caixa (baixas)']],reg)}</div><div class="bar1" style="margin:0">${seg('dper',[['atual','Mês atual'],['ant','Mês anterior'],['tri','Últimos 3 meses'],['ano','Ano atual'],['data','Data']],dp)}${dp==='data'?`<label class="small mute">De <input type="date" class="btn" data-q="a" value="${a}"></label><label class="small mute">até <input type="date" class="btn" data-q="b" value="${b}"></label>`:`<span class="small mute">${brs(a)} a ${brs(b)}</span>`}<button class="btn" data-act="imprimir">Imprimir</button></div></div>
  <div class="kpis" style="padding:12px;margin:0"><div class="kpi"><span>Receita líquida</span><b>${brl(rl)}</b><em>${m3?fmt0(m3)+' m³ · '+pm3(rl)+' R$/m³':''}</em></div><div class="kpi"><span>Margem de contribuição</span><b>${brl(mc)}</b><em>${pct(mc)}</em></div><div class="kpi"><span>Resultado operacional</span><b style="color:${op<0?'var(--bad)':'inherit'}">${brl(op)}</b><em>${pct(op)}</em></div><div class="kpi"><span>Lucro líquido</span><b style="color:${ll<0?'var(--bad)':'inherit'}">${brl(ll)}</b><em>${pct(ll)}</em></div></div>
  <div class="scroll"><table><thead><tr><th>DRE gerencial</th><th class="n">R$</th><th class="n">% receita líquida</th><th class="n">R$/m³</th></tr></thead><tbody>
  ${row('Receita bruta',rb)}${det('RB').map(([c,x])=>row(c,x,{sub:1})).join('')}
  ${bloco('(-) Deduções e impostos sobre vendas','DED')}${row('= Receita líquida',rl,{tot:1})}
  ${bloco('(-) Matéria-prima','CMP')}${bloco('(-) Custo de entrega (frota)','CEN')}${bloco('(-) Bombeamento','CBO')}${row('= Margem de contribuição',mc,{tot:1})}
  ${bloco('(-) Custo de produção (usina)','CPR')}${row('= Lucro bruto',lb,{tot:1})}
  ${bloco('(-) Despesas comerciais','DCO')}${bloco('(-) Despesas administrativas','DAD')}${bloco('(-) Despesas tributárias','DTR')}${row('(+) Outras receitas operacionais',G('ORE'))}${row('= Resultado operacional',op,{tot:1})}
  ${row('(+) Receitas financeiras',G('RFR'))}${bloco('(-) Despesas financeiras','DFI')}${row('= Resultado antes do IR',lai,{tot:1})}
  ${bloco('(-) IRPJ e CSLL','IRC')}${row('= Lucro líquido',ll,{tot:1})}
  </tbody></table></div><div class="cb small mute">Fora do DRE no período: investimentos ${brl(G('INV'))} · movimentos não operacionais ${brl(G('MNO'))}. ${reg==='COMP'?'Competência usa a data de emissão dos títulos.':'Caixa usa as datas de recebimento e pagamento.'} R$/m³ divide pelo volume produzido no período (${fmt0(m3)} m³).</div></div>`};

/* ---------- Fechamento (folha única, modelo da planilha Fec. Caixa) ---------- */
const FECH_ITENS=['ADITIVO','ALUGUÉIS','AREIA','BRITAS','CIMENTO','COMBUSTÍVEL ADM','COMBUSTÍVEL OPERACIONAL','DESPESAS GERAIS / ADMINISTRATIVO','ENERGIA/ÁGUA/SISTEMA/CELULAR/INTERNET','FOLHA DE PAGAMENTO','IMPOSTOS','INVESTIMENTO','JUROS','LUBRIFICANTES','PEÇAS (BETONEIRA)','PNEUS','PÓ DE PEDRA','REFEIÇÃO','SERVIÇO BT.(MECÂNICA/ELÉTRICA)','USINA'];
const fechKey=s=>{const n=norm(s).replace(/[^a-z0-9]/g,'');if(/^pecas/.test(n))return 'pecasbetoneira';if(/^servico/.test(n))return 'servicobtmecanicaeletrica';if(/^usina$/.test(n))return 'usina';return n};
function fechDados(a,b){
  const meses=Math.max(1,(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7))+1);
  const isMon=x=>/MONTEIRO/i.test(x?.cc||'');const fatBy={P:0,M:0},m3By={P:0,M:0};
  const fatur=(S.rec||[]).filter(t=>!t.antec&&t.emi>=a&&t.emi<=b).reduce((s,t)=>{fatBy[isMon(t)?'M':'P']+=+t.valor||0;return s+(+t.valor||0)},0);/* faturamento = títulos do contas a receber emitidos no período (igual ao relatório Contas a receber por emissão), sem antecipações */
  const cons={CPII:0,A01:0,B0:0,B1:0,AD1:0};let m3=0;
  S.ped.forEach(p=>{const t=trc(p.tr);(p.cargas||[]).forEach(c=>{if(!c.sai||!c.rem)return;const d=ymd(new Date(c.sai));if(d<a||d>b)return;m3+=+c.vol||0;m3By[isMon(p)?'M':'P']+=+c.vol||0;if(t)Object.keys(cons).forEach(k=>cons[k]+=(+t[k]||0)*(+c.vol||0))})});
  m3+=(S.hist||[]).filter(h=>h.d>=a&&h.d<=b).reduce((s,h)=>s+(+h.m3||0),0);
  const dens=id=>+(insN(id)?.dens)||({A01:1500,B0:1380,B1:1440}[id]||1000);
  const it={};FECH_ITENS.forEach(n=>it[fechKey(n)]={nome:n,v:0,r:0});const outros={};
  S.pag.forEach(t=>{const k=fechKey(t.cc||'');let o=it[k];if(!o){const nm=(t.cc||'Sem centro de custo').trim();o=outros[nm]=outros[nm]||{nome:nm,v:0,r:0,outro:1}}
    const d=t.venc||t.emi;if(d>=a&&d<=b)o.v+=(+t.valor||0)-(+t.desc||0)+(+t.acr||0);
    (t.hist||[]).filter(h=>!h.est&&!h.estornado).forEach(h=>{if(h.d>=a&&h.d<=b)o.r+=+h.valor||0})});
  /* VALORES = títulos a pagar com vencimento no período (como o relatório Contas a pagar e o HV); DESPESA REAL = pagamentos (baixas) feitos no período */
  const linhas=[...Object.values(it),...Object.values(outros).sort((x,y)=>y.v-x.v)];
  const g=k=>it[k]||{v:0,r:0};
  const consumo={aditivo:cons.AD1?fmt(cons.AD1,2)+' l':'',areia:cons.A01?fmt(cons.A01/dens('A01'),1)+' m³':'',britas:(cons.B0+cons.B1)?fmt(cons.B0/dens('B0')+cons.B1/dens('B1'),1)+' m³':'',cimento:cons.CPII?fmt(cons.CPII/1000,1)+' t':''};
  /* combustível: até set/2026 vem do contas a pagar (SIGA); no GH o diesel é controlado pelos abastecimentos, sem título. Mês sem título de combustível usa o valor dos abastecimentos (nunca os dois no mesmo mês). */
  const mComb=new Set();S.pag.forEach(t=>{const k=fechKey(t.cc||'');if(k==='combustiveladm'||k==='combustiveloperacional'){const d=t.venc||t.emi;if(d>=a&&d<=b)mComb.add(String(d).slice(0,7))}});
  (S.ab||[]).forEach(x=>{if(x.d<a||x.d>b||mComb.has(x.d.slice(0,7)))return;const o=it[abDiesel(x)?'combustiveloperacional':'combustiveladm'];o.v+=+x.valor||0;o.r+=+x.valor||0;o.ab=1});
  const abP=(S.ab||[]).filter(x=>x.d>=a&&x.d<=b),litD=abP.filter(abDiesel).reduce((s,x)=>s+abL(x),0),litG=abP.filter(x=>!abDiesel(x)).reduce((s,x)=>s+abL(x),0);
  if(litD)consumo.combustiveloperacional=fmt(litD,1)+' l';if(litG)consumo.combustiveladm=fmt(litG,1)+' l';
  const tv=linhas.reduce((s,x)=>s+x.v,0),tr=linhas.reduce((s,x)=>s+x.r,0),inv=g('investimento');
  return {a,b,meses,fatur,fatBy,m3By,m3,cons,consumo,litD,litG,linhas,tv,tr,inv,comb:g('combustiveladm').v+g('combustiveloperacional').v,agreg:g('cimento').v+g('britas').v+g('areia').v};
}
/* ajustes manuais do fechamento (botão Ações): trocam o valor de uma linha num período, com motivo; a linha aparece marcada como ajustada */
const fechAjustes=(a,b)=>(S.tab||[]).filter(x=>x.lista==='fechaj'&&x.a===a&&x.b===b);
function fechAplicaAj(D){const aj=fechAjustes(D.a,D.b);if(!aj.length)return D;const linhas=D.linhas.map(x=>({...x}));
  aj.forEach(j=>{let l=linhas.find(x=>fechKey(x.nome)===fechKey(j.linha));if(!l){l={nome:j.linha,v:0,r:0,outro:1};linhas.push(l)}if(j.col!=='r')l.v=+j.valor||0;if(j.col!=='v')l.r=+j.valor||0;l.aj=1});
  const g=k=>linhas.find(x=>fechKey(x.nome)===k)||{v:0,r:0};
  return {...D,linhas,tv:linhas.reduce((s,x)=>s+x.v,0),tr:linhas.reduce((s,x)=>s+x.r,0),inv:{v:g('investimento').v,r:g('investimento').r},comb:g('combustiveladm').v+g('combustiveloperacional').v,
    agreg:D.matGrp?['aditivo','areia','britas','cimento'].reduce((s,k)=>s+g(k).r,0):['cimento','britas','areia'].reduce((s,k)=>s+g(k).v,0),ajustes:aj}}
function fechHTML(D){const {fatur,m3}=D;const pc=v=>fatur?fmt(v/fatur*100,2)+'%':'—';const R=v=>'R$ '+fmt(v);const vm=m3?fatur/m3:0;
  const mesN=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];const per=D.a.slice(0,7)===D.b.slice(0,7)?`${mesN[+D.a.slice(5,7)-1]}-${D.a.slice(0,4)}`:`${mesN[+D.a.slice(5,7)-1]}${D.a.slice(0,4)!==D.b.slice(0,4)?'-'+D.a.slice(0,4):''} A ${mesN[+D.b.slice(5,7)-1]}-${D.b.slice(0,4)}`;
  const un=D.un||(tabL('unid')[0]?.nome||'SJ EGITO').toUpperCase();
  const saldoV=fatur-D.tv,saldoR=fatur-D.tr,apV=saldoV+D.inv.v,apR=saldoR+D.inv.r;
  let rows='';D.linhas.forEach(x=>{const k=fechKey(x.nome);if(x.outro&&!x.v&&!x.r)return;const mat=['aditivo','areia','britas','cimento'].includes(k);
    const pcCell=k==='combustiveladm'?`<td class="pc" rowspan="2">${pc(D.comb)}</td>`:k==='combustiveloperacional'?'':`<td class="pc">${pc(x.v)}</td>`;
    rows+=`<tr><td>${esc(x.nome)}${x.grp?' <span style="font-size:9px">(SJE+MON)</span>':''}${x.aj?' <span style="font-size:9px;color:#c00">(ajustado)</span>':''}</td><td class="n">${R(x.v)}</td><td class="n${mat?' red':''}">${R(x.r)}</td><td class="n">${D.consumo[k]||'—'}</td>${pcCell}</tr>`});
  const kg=v=>m3?fmt(v/m3,2):'0';
  return `<div class="fech"><table class="ft">
<tr><th colspan="5" class="blue">RELATÓRIO ${esc(un)} - ${per}</th></tr>
<tr class="hd"><td colspan="1">FATURAMENTO</td><td colspan="2">PRODUÇÃO M³</td><td colspan="2">VALOR MÉDIO M³</td></tr>
${D.fatBy&&(D.fatBy.M||D.m3By?.M)?[['PRODUÇÃO','P'],['PRODUÇÃO MONTEIRO','M']].map(([l,k])=>`<tr><td>${R(D.fatBy[k])} <span style="font-size:9px">${l}</span></td><td colspan="2">${fmt0(D.m3By[k],1)}</td><td colspan="2">${D.m3By[k]?fmt(D.fatBy[k]/D.m3By[k]):'—'}</td></tr>`).join(''):''}<tr class="big"${D.fatBy&&(D.fatBy.M||D.m3By?.M)?' style="background:#e00;color:#fff"':''}><td>${R(fatur)}</td><td colspan="2">${fmt0(m3,1)}</td><td colspan="2">${fmt(vm)}</td></tr>
<tr><th colspan="5" class="blue">DESPESAS</th></tr>
<tr class="hd"><td>ITENS</td><td>VALORES</td><td>DESPESA REAL</td><td>CONSUMO NO PERÍODO</td><td>%</td></tr>
${rows}
<tr class="tot"><td>TOTAL DESPESAS</td><td class="n">${R(D.tv)}</td><td class="n">${R(D.tr)}</td><td></td><td class="pc blue">${pc(saldoV)}</td></tr>
<tr><th colspan="5" class="blue">RESUMO</th></tr>
<tr><td>TOTAL GERAL DE VENDAS</td><td class="n bluec">${R(fatur)}</td><td class="n bluec">${R(fatur)}</td><td></td><td></td></tr>
<tr><td>TOTAL GERAL DE DESPESAS</td><td class="n redc">${R(D.tv)}</td><td class="n redc">${R(D.tr)}</td><td></td><td></td></tr>
<tr><td>SALDO</td><td class="n bluec">${R(saldoV)}</td><td class="n bluec">${R(saldoR)}</td><td></td><td></td></tr>
<tr><td>INVESTIMENTO</td><td class="n">${R(D.inv.v)}</td><td class="n">${R(D.inv.r)}</td><td></td><td></td></tr>
<tr><td>LOCAÇÕES</td><td></td><td></td><td></td><td></td></tr>
<tr><td>DESPESAS EQUIPAMENTO EXTERNO</td><td></td><td></td><td></td><td></td></tr>
<tr><td>SALDO APÓS INVESTIMENTO</td><td class="n bluec">${R(apV)}</td><td class="n bluec">${R(apR)}</td><td></td><td></td></tr>
</table>
<div class="fb"><table class="ft sm"><tr><th colspan="2" class="blue"><i>Média de agregados utilizados por m³</i></th></tr>
<tr><td>Cimento</td><td class="b">${kg(D.box?D.box.cim:D.cons.CPII)} kg</td></tr><tr><td>Brita</td><td class="b">${kg(D.box?D.box.brita:D.cons.B0+D.cons.B1)} kg</td></tr><tr><td>Areia</td><td class="b">${kg(D.box?D.box.areia:D.cons.A01)} kg</td></tr><tr><td>Aditivo</td><td class="b">${kg(D.box?D.box.adit:D.cons.AD1)} l</td></tr>
${D.litD?`<tr><td>Diesel por m³</td><td class="b">${kg(D.litD)} l</td></tr>`:''}<tr><td>Custo do agregado</td><td class="b">R$ ${m3?fmt(D.agreg/m3):'0,00'}</td></tr><tr><td>Custo combustível</td><td class="b">R$ ${m3?fmt(D.comb/m3):'0,00'}</td></tr>
<tr><td>MÉDIA DE CONCRETO POR MÊS</td><td class="b">${fmt(m3/D.meses,2)} m³</td></tr></table>
<table class="ft sm2"><tr><th class="lblue">MÉDIA MENSAL DO SALDO</th></tr><tr><td class="b">R$ ${fmt(apV/D.meses)}</td></tr></table></div>
<div class="nota">${D.ajustes?.length?'<b>Ajustes manuais:</b> '+D.ajustes.map(j=>esc(j.linha)+' = R$ '+fmt(+j.valor||0)+(j.col==='v'?' (só valores)':j.col==='r'?' (só despesa real)':'')+', '+esc(j.motivo)).join('; ')+'. ':''}Faturamento: títulos do contas a receber emitidos no período (sem antecipações). ${D.matGrp===3?`Cimento, aditivo, britas e areia: VALORES = títulos com vencimento no período; DESPESA REAL e CONSUMO = consumo real desta usina no app de consumo de agregados (${fmt0(D.consM3,1)} m³) × preço de compra cadastrado no app; médias por m³ e custo do agregado também vêm do app. `:D.matGrp?`Consolidado SJE + Monteiro: todas as linhas somam os dois ERPs. ${D.matGrp===2?`Cimento, aditivo, britas e areia: VALORES = títulos com vencimento no período; DESPESA REAL e CONSUMO = consumo real do app de consumo de agregados (${fmt0(D.consM3,1)} m³ nas duas usinas) × preço de compra cadastrado no app; médias por m³ e custo do agregado também vêm do app. `:''}`:''}Produção: remessas com saída no período. Valores: títulos a pagar com vencimento no período, por centro de custo (pagos ou não). Despesa real: pagamentos (baixas) feitos no período. Consumo: produção × composição do traço de cada pedido; combustível em litros vem dos abastecimentos (diesel no operacional, gasolina no ADM); nos meses sem título de combustível no contas a pagar, o valor também vem dos abastecimentos. %: valores ÷ faturamento; no total, saldo ÷ faturamento. Emitido em ${br(today())}.</div></div>`}
const FECHCSS=`.fech{font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;max-width:760px;margin:0 auto;font-size:11px}
.fech .ft{width:100%;border-collapse:collapse}.fech .ft td,.fech .ft th{border:1px solid #000;padding:1px 4px;text-align:center;line-height:1.25}
.fech .n{text-align:center;white-space:nowrap}.fech .blue{background:#1a1aff;color:#fff;font-weight:700}.fech .lblue{background:#4a86e8;color:#fff;font-weight:700;font-size:10px}
.fech .hd td{font-weight:700}.fech .big td{background:#ff0000;color:#fff;font-weight:700;font-size:13px}
.fech .pc{background:#ff0000;color:#fff}.fech .red{color:#ff0000;font-weight:700}.fech .redc{background:#ff0000;color:#fff;font-weight:700}.fech .bluec{background:#1a1aff;color:#fff;font-weight:700}
.fech .tot td{font-weight:700}.fech .fb{display:flex;gap:40px;align-items:flex-start;margin-top:12px}.fech .sm{width:58%}.fech .sm2{width:32%}.fech .sm2 td{border:0}.fech .b{font-weight:700}
.fech .nota{font-size:9px;color:#555;margin-top:10px}
.fech.fc .ft td,.fech.fc .ft th{padding:1px 3px;font-size:9.5px}.fech.fc .l{text-align:left}.fech.fc .n{text-align:right}.fech.fc .p{color:#555}.fech.fc .hl td{font-weight:700;background:#eef0ff}.fech.fc .v.ok{color:#0a7a2a;font-weight:700}.fech.fc .v.ko{color:#d00;font-weight:700}.fech.fc .fb{gap:14px}.fech.fc .sm{width:55%}
@media print{@page{size:A4 portrait;margin:8mm}.fech{max-width:none;font-size:10px}}`;

/* ---------- Fechamento comparativo por ano (folha única) ---------- */
function fechCompHTML(Ds,O={}){const N=Ds.length;const R=v=>'R$ '+fmt(v);const P=(v,b)=>b?fmt(v/b*100,2)+'%':'—';const VAR=(a,b)=>a?((b-a)/Math.abs(a)*100>=0?'+':'')+fmt((b-a)/Math.abs(a)*100,1)+'%':'—';
  const un=(tabL('unid')[0]?.nome||'SJ EGITO').toUpperCase();const anos=Ds.map(D=>D.rot||D.a.slice(0,4));const SV=!!O.semVar;
  const k=D=>{const sV=D.fatur-D.tv,sR=D.fatur-D.tr;return {fat:D.fatur,m3:D.m3,vm:D.m3?D.fatur/D.m3:0,tv:D.tv,tr:D.tr,sV,sR,inv:D.inv.v,ap:sV+D.inv.v,mm:(sV+D.inv.v)/D.meses,m3m:D.m3/D.meses,cm3:D.m3?D.tv/D.m3:0}};const K=Ds.map(k);
  const vcls=(a,b,bom)=>{if(!a)return '';const up=b>a;return (bom?up:!up)?'ok':'ko'};
  const lin=(t,f,fm,bom,cls='')=>`<tr class="${cls}"><td class="l">${t}</td>${K.map(x=>`<td class="n">${fm(x[f])}</td>`).join('')}${N>1&&!SV?`<td class="n v ${vcls(K[N-2][f],K[N-1][f],bom)}">${VAR(K[N-2][f],K[N-1][f])}</td>`:''}</tr>`;
  const resumo=lin('Faturamento','fat',R,1,'hl')+lin('Produção (m³)','m3',v=>fmt(v,1),1)+lin('Valor médio por m³','vm',R,1)+lin('Custo total por m³','cm3',R,0)+lin('Total de despesas (lançadas)','tv',R,0)+lin('Total de despesas (pagas)','tr',R,0)+lin('Saldo','sV',R,1,'hl')+lin('Investimento','inv',R,0)+lin('Saldo após investimento','ap',R,1,'hl')+lin('Média mensal do saldo','mm',R,1)+lin('Média de concreto por mês (m³)','m3m',v=>fmt(v,1),1);
  const nomes=[];Ds.forEach(D=>D.linhas.forEach(x=>{if((x.v||x.r||!x.outro)&&!nomes.includes(x.nome))nomes.push(x.nome)}));
  const val=(D,n)=>D.linhas.find(x=>x.nome===n)?.v||0;
  const desp=nomes.filter(n=>Ds.some(D=>val(D,n))).map(n=>`<tr><td class="l">${esc(n)}</td>${Ds.map(D=>{const v=val(D,n);return `<td class="n">${fmt(v)}</td><td class="n p">${P(v,D.fatur)}</td><td class="n p">${D.m3?fmt(v/D.m3):'—'}</td>`}).join('')}${N>1&&!SV?`<td class="n v ${vcls(val(Ds[N-2],n),val(Ds[N-1],n),0)}">${VAR(val(Ds[N-2],n),val(Ds[N-1],n))}</td>`:''}</tr>`).join('');
  const tot=`<tr class="tot"><td class="l">TOTAL DESPESAS</td>${Ds.map(D=>`<td class="n">${fmt(D.tv)}</td><td class="n p">${P(D.tv,D.fatur)}</td><td class="n p">${D.m3?fmt(D.tv/D.m3):'—'}</td>`).join('')}${N>1&&!SV?`<td class="n v">${VAR(Ds[N-2].tv,Ds[N-1].tv)}</td>`:''}</tr>`;
  const ag=(t,f,u)=>`<tr><td class="l">${t}</td>${Ds.map(D=>`<td class="n">${f(D)}${u}</td>`).join('')}</tr>`;const pm=(D,v)=>D.m3?fmt(v/D.m3,2):'0';
  const agreg=ag('Cimento por m³',D=>pm(D,D.cons.CPII),' kg')+ag('Brita por m³',D=>pm(D,D.cons.B0+D.cons.B1),' kg')+ag('Areia por m³',D=>pm(D,D.cons.A01),' kg')+ag('Aditivo por m³',D=>pm(D,D.cons.AD1),' l')+ag('Consumo de cimento',D=>fmt(D.cons.CPII/1000,1),' t')+ag('Consumo de areia',D=>D.consumo.areia||'0',' ')+ag('Consumo de brita',D=>D.consumo.britas||'0',' ')+ag('Consumo de aditivo',D=>D.consumo.aditivo||'0',' ')+ag('Custo do agregado por m³',D=>'R$ '+(D.m3?fmt(D.agreg/D.m3):'0,00'),'')+ag('Custo combustível por m³',D=>'R$ '+(D.m3?fmt(D.comb/D.m3):'0,00'),'')+(Ds.some(D=>D.litD)?ag('Diesel consumido',D=>fmt(D.litD||0,1),' l')+ag('Diesel por m³',D=>pm(D,D.litD||0),' l'):'');
  const per=D=>D.rot?D.rot:D.a.slice(5)==='01-01'&&D.b.slice(5)==='12-31'?D.a.slice(0,4):`${br(D.a)} a ${br(D.b)}`;
  return `<div class="fech fc"><table class="ft"><tr><th colspan="${1+N+(N>1&&!SV?1:0)}" class="blue">${O.titulo?esc(O.titulo):`FECHAMENTO ${esc(un)} · ${anos.join(' × ')}`}</th></tr>
<tr class="hd"><td class="l">RESUMO</td>${Ds.map(D=>`<td>${per(D)}</td>`).join('')}${N>1&&!SV?'<td>VARIAÇÃO</td>':''}</tr>${resumo}</table>
<table class="ft" style="margin-top:6px"><tr><th colspan="${1+3*N+(N>1&&!SV?1:0)}" class="blue">DESPESAS POR CENTRO DE CUSTO</th></tr>
<tr class="hd"><td class="l" rowspan="2">ITENS</td>${Ds.map(D=>`<td colspan="3">${per(D)}</td>`).join('')}${N>1&&!SV?'<td rowspan="2">VAR.</td>':''}</tr><tr class="hd">${Ds.map(()=>'<td>R$</td><td>% fat.</td><td>R$/m³</td>').join('')}</tr>${desp}${tot}</table>
<div class="fb"><table class="ft sm"><tr><th colspan="${1+N}" class="blue"><i>Consumo e agregados</i></th></tr><tr class="hd"><td class="l"></td>${Ds.map(D=>`<td>${per(D)}</td>`).join('')}</tr>${agreg}</table>
<div class="nota" style="flex:1">Faturamento: faturas emitidas no período. Produção: remessas com saída no período. Despesas lançadas: títulos a pagar com vencimento no período, por centro de custo; pagas: baixas no período. % sobre o faturamento; R$/m³ sobre a produção. ${SV?'Grupo: soma de SJE e MON. ':'Variação: último período contra o anterior (verde = melhora, vermelho = piora). '}Consumo: produção × composição do traço de cada pedido. Emitido em ${br(today())}.</div></div></div>`}
function fechOutro(a,b){const R=window.__GRUPOF.raw;if(!R)return null;const bak={fat:S.fat,ped:S.ped,pag:S.pag,tr:S.tr,ins:S.ins,hist:S.hist,ab:S.ab,rec:S.rec};
  try{Object.assign(S,{fat:R.fat,ped:R.ped,pag:R.pag,tr:R.tr,ins:R.ins,hist:[],ab:R.ab||[],rec:R.rec||[]});return fechDados(a,b)}finally{Object.assign(S,bak)}}
function fechSoma(A,B){const linhas=[];[...A.linhas,...B.linhas].forEach(x=>{const o=linhas.find(y=>y.nome===x.nome);if(o){o.v+=x.v;o.r+=x.r}else linhas.push({...x})});
  const cons={};Object.keys(A.cons).forEach(k=>cons[k]=(A.cons[k]||0)+(B.cons[k]||0));const f=(x,u,d)=>x?fmt(x/d,1)+u:'';
  return {...A,fatur:A.fatur+B.fatur,m3:A.m3+B.m3,cons,consumo:{aditivo:cons.AD1?fmt(cons.AD1,2)+' l':'',areia:f(cons.A01,' m³',1500),britas:(cons.B0+cons.B1)?fmt(cons.B0/1380+cons.B1/1440,1)+' m³':'',cimento:f(cons.CPII,' t',1000),...((A.litD||B.litD)?{combustiveloperacional:fmt((A.litD||0)+(B.litD||0),1)+' l'}:{}),...((A.litG||B.litG)?{combustiveladm:fmt((A.litG||0)+(B.litG||0),1)+' l'}:{})},litD:(A.litD||0)+(B.litD||0),litG:(A.litG||0)+(B.litG||0),linhas,tv:A.tv+B.tv,tr:A.tr+B.tr,inv:{v:A.inv.v+B.inv.v,r:A.inv.r+B.inv.r},comb:A.comb+B.comb,agreg:A.agreg+B.agreg}}
/* consumo real (app de consumo de agregados, Supabase): cargas da usina SJ do Egito e Monteiro no período, valorizadas pelo preço de compra de cada material */
const CONS_EMP={sje:'22222222-2222-2222-2222-222222222222',mon:'11111111-1111-1111-1111-111111111111'};
window.__CONSR=window.__CONSR||{};
function consApp(a,b){const k=a+'|'+b,C=window.__CONSR;const x=C[k];if(x&&(x.ok||x.carregando||(x.erro&&Date.now()-x.t<60000)))return x;
  const o=C[k]={carregando:1,t:Date.now()};(async()=>{try{const U=MONU+'/rest/v1/';
    const ids=Object.values(CONS_EMP).join(',');const mats=await monGet(U+'materiais?select=empresa_id,codigo,densidade,preco_compra&empresa_id=in.('+ids+')');if(!Array.isArray(mats))throw new Error('sem acesso ao app de consumo');
    const cg=[];for(let i=0;i<20000;i+=1000){const j=await monGet(U+'cargas?select=empresa_id,volume_m3,consumo_cimento,consumo_brita12,consumo_brita19,consumo_areia,consumo_aditivo,cancelada,carga_zerada&empresa_id=in.('+ids+')&data=gte.'+a+'&data=lte.'+b+'&order=id&limit=1000&offset='+i);if(!Array.isArray(j))throw new Error('sem acesso às cargas do app de consumo');cg.push(...j);if(j.length<1000)break}
    const R={};for(const [u,id] of Object.entries(CONS_EMP)){const M=c=>mats.find(m=>m.empresa_id===id&&m.codigo===c)||{};const pr=c=>+M(c).preco_compra||0,de=c=>+M(c).densidade||1;
      const s={m3:0,cim:0,b12:0,b19:0,are:0,adi:0};cg.filter(c=>c.empresa_id===id&&!c.cancelada).forEach(c=>{s.m3+=+c.volume_m3||0;s.cim+=+c.consumo_cimento||0;s.b12+=+c.consumo_brita12||0;s.b19+=+c.consumo_brita19||0;s.are+=+c.consumo_areia||0;s.adi+=+c.consumo_aditivo||0});
      const b12=s.b12/(de('brita12')*1000),b19=s.b19/(de('brita19')*1000),are=s.are/(de('areia')*1000);
      R[u]={m3:s.m3,cimKg:s.cim,britaKg:s.b12+s.b19,areiaKg:s.are,cimT:s.cim/1000,britaM3:b12+b19,areiaM3:are,aditL:s.adi,cimento:s.cim*pr('cimento'),britas:b12*pr('brita12')+b19*pr('brita19'),areia:are*pr('areia'),aditivo:s.adi*pr('aditivo')}}
    Object.assign(o,{ok:1,carregando:0,R})}catch(e){Object.assign(o,{carregando:0,erro:e.message||'falha',t:Date.now()})}finally{setTimeout(()=>{try{render()}catch(e){}},0)}})();return o}
/* Fechamento do SJE consolidado (SJE + MON), como a planilha Fec. Caixa:
   todas as linhas somam as duas empresas; nas linhas vermelhas (cimento, aditivo, britas, areia) VALORES = pagamentos do período
   e DESPESA REAL / CONSUMO = consumo real do app de consumo × preço de compra; o quadro de médias usa o consumo do app. */
function fechMatGrupo(D,O,CA){if(!O)return D;const K=['aditivo','areia','britas','cimento'];const linhas=D.linhas.map(x=>({...x}));
  O.linhas.forEach(o=>{const k=fechKey(o.nome);let l=linhas.find(x=>fechKey(x.nome)===k);if(!l){if(!o.v&&!o.r)return;l={...o,v:0,r:0};linhas.push(l)}
    if(K.includes(k)){const nv=l.r+o.r,nr=CA?(CA.sje[k]||0)+(CA.mon[k]||0):l.r+o.r;l.v=nv;l.r=nr;l.grp=1}else{l.v+=o.v;l.r+=o.r}});
  const cs={...D.consumo},litD=(D.litD||0)+(O.litD||0),litG=(D.litG||0)+(O.litG||0);if(litD)cs.combustiveloperacional=fmt(litD,1)+' l';if(litG)cs.combustiveladm=fmt(litG,1)+' l';
  const S2=f=>CA?(CA.sje[f]||0)+(CA.mon[f]||0):0;if(CA){cs.cimento=fmt(S2('cimT'),1)+' t';cs.britas=fmt(S2('britaM3'),1)+' m³';cs.areia=fmt(S2('areiaM3'),1)+' m³';cs.aditivo=fmt(S2('aditL'),2)+' l'}
  const g=k=>linhas.find(x=>fechKey(x.nome)===k)||{v:0,r:0};const m3=D.m3+(O.m3||0);
  const box=CA?{cim:S2('cimKg'),brita:S2('britaKg'),areia:S2('areiaKg'),adit:S2('aditL')}:null;
  return {...D,un:'GC MIX MONTEIRO / SJ DO EGITO',fatur:D.fatur+(O.fatur||0),fatBy:{P:(D.fatBy?.P||0),M:(D.fatBy?.M||0)+(O.fatur||0)},m3By:{P:(D.m3By?.P||0),M:(D.m3By?.M||0)+(O.m3||0)},m3,linhas,consumo:cs,litD,litG,tv:linhas.reduce((s,x)=>s+x.v,0),tr:linhas.reduce((s,x)=>s+x.r,0),inv:{v:g('investimento').v,r:g('investimento').r},
    comb:g('combustiveladm').v+g('combustiveloperacional').v,agreg:CA?K.reduce((s,k)=>s+g(k).r,0):g('cimento').v+g('britas').v+g('areia').v,box,matGrp:CA?2:1,consM3:CA?S2('m3'):0}}
/* folha única SJE + MON: nas linhas de cimento, aditivo, britas e areia, DESPESA REAL e CONSUMO = consumo real do app de consumo × preço de compra (VALORES continuam = pagamentos do período) */
function fechAplicaConsumo(D,CA,so){const K=['aditivo','areia','britas','cimento'],S2=f=>so?(CA[so][f]||0):(CA.sje[f]||0)+(CA.mon[f]||0),gp=so?0:1;
  const linhas=D.linhas.map(x=>{const k=fechKey(x.nome);return K.includes(k)?{...x,r:S2(k),grp:gp,mat:1}:x});
  K.forEach(k=>{if(!linhas.some(x=>fechKey(x.nome)===k)&&S2(k))linhas.push({nome:FECH_ITENS.find(n=>fechKey(n)===k)||k.toUpperCase(),v:0,r:S2(k),grp:gp,mat:1})});
  const cs={...D.consumo,cimento:fmt(S2('cimT'),1)+' t',britas:fmt(S2('britaM3'),1)+' m³',areia:fmt(S2('areiaM3'),1)+' m³',aditivo:fmt(S2('aditL'),2)+' l'};
  return {...D,linhas,consumo:cs,tr:linhas.reduce((s,x)=>s+x.r,0),agreg:K.reduce((s,k)=>s+S2(k),0),box:{cim:S2('cimKg'),brita:S2('britaKg'),areia:S2('areiaKg'),adit:S2('aditL')},matGrp:so?3:2,consM3:S2('m3')}}
V.fechamento=()=>{const t=today(),y=+t.slice(0,4),m=+t.slice(5,7),fp=q('fp','atual');
  const semA=m<=6?`${y}-01-01`:`${y}-07-01`,semB=m<=6?`${y}-06-30`:`${y}-12-31`,semAntA=m<=6?`${y-1}-07-01`:`${y}-01-01`,semAntB=m<=6?`${y-1}-12-31`:`${y}-06-30`;
  const P={atual:[mesIni(0),mesFim(0)],ant:[mesIni(-1),mesFim(-1)],tri:[mesIni(-2),mesFim(0)],sem:[semA,semB],semant:[semAntA,semAntB],ano:[y+'-01-01',y+'-12-31']};
  const a=P[fp]?P[fp][0]:q('fa',mesIni(0)),b=P[fp]?P[fp][1]:q('fb',mesFim(0));
  const fgv=q('fg',''),fg=(fgv==='1'||fgv==='2')&&fp!=='anos';let gMsg='';if(fg){grupoFull();const G=window.__GRUPOF;gMsg=G.raw?'':G.erro?'Não deu para ler o outro ERP: '+G.erro+'.':'Carregando os dados do outro ERP…'}
  window.__FECHC=fp==='anos'?String(q('fy',(y-2)+','+(y-1))).split(/[^0-9]+/).filter(x=>x.length===4).slice(0,4).map(x=>fechDados(x+'-01-01',x+'-12-31')):null;window.__FECH=fechAplicaAj(fechDados(a,b));if(fg&&window.__GRUPOF.raw){const eu=window.__FECH,ou=fechOutro(a,b),mon=!!window.__SB;const pr=(D,r)=>({...D,rot:r});const sje=pr(mon?ou:eu,'SJE'),mo=pr(mon?eu:ou,'MON');if(fgv==='2'){let U={...fechSoma(sje,mo),un:'GRUPO SJE + MON'};const CA=consApp(a,b);if(CA.ok)U=fechAplicaConsumo(U,CA.R);else gMsg=CA.erro?'Consumo real (app de consumo) indisponível: '+CA.erro+'. Despesa real mostra os pagamentos.':'Carregando o consumo real do app de consumo…';window.__FECH=U;window.__FECHC=null;window.__FECHG=null}else{window.__FECHC=[sje,mo,pr(fechSoma(sje,mo),'GRUPO')];window.__FECHG={titulo:`FECHAMENTO SJE × MON · ${br(a)} A ${br(b)}`,semVar:1}}}else window.__FECHG=null;
  /* Só esta empresa: números só desta empresa; em cimento, aditivo, britas e areia, DESPESA REAL e CONSUMO = consumo real da própria usina no app de consumo × preço de compra */
  if(!fg&&fp!=='anos'){const CA=consApp(a,b);if(CA.ok)window.__FECH=fechAplicaAj(fechAplicaConsumo(window.__FECH,CA.R,window.__SB?'mon':'sje'));else gMsg=CA.erro?'Consumo real (app de consumo) indisponível: '+CA.erro+'. Despesa real mostra os pagamentos.':'Carregando o consumo real do app de consumo…'}
  return `<div class="card"><div class="lbar"><div class="bar1" style="margin:0">${seg('fp',[['atual','Mês atual'],['ant','Mês anterior'],['tri','Últimos 3 meses'],['sem','Semestre atual'],['semant','Semestre anterior'],['ano','Ano'],['data','Data'],['anos','Comparar anos']],fp)}${fp==='anos'?`<label class="small mute">Anos <input class="btn" style="width:130px" data-q="fy" value="${esc(q('fy',(y-2)+','+(y-1)))}"></label>`:fp==='data'?`<label class="small mute">De <input type="date" class="btn" data-q="fa" value="${a}"></label><label class="small mute">até <input type="date" class="btn" data-q="fb" value="${b}"></label>`:`<span class="small mute">${br(a)} a ${br(b)}</span>`}</div><div class="bar1" style="margin:0">${fp!=='anos'?`<select class="btn" data-q="fg" aria-label="Empresas"><option value="">Só esta empresa</option><option value="1" ${q('fg','')==='1'?'selected':''}>SJE × MON lado a lado</option><option value="2" ${q('fg','')==='2'?'selected':''}>SJE + MON unidos (folha única)</option></select>`:''}${fp!=='anos'?'<button class="btn" data-act="fechAcoes">Ações</button>':''}<button class="btn p" data-act="fechPrint">Imprimir folha única</button></div></div>
  <div class="cb" style="background:#e9ebec;overflow:auto"><style>${FECHCSS}</style><div style="background:#fff;padding:14px;box-shadow:0 1px 6px rgba(0,0,0,.2);max-width:800px;margin:0 auto">${gMsg?`<div class="cb small mute" style="text-align:center">${esc(gMsg)}${!window.__SB&&/ERP MON/.test(gMsg)?` <a href="gcconcreto/" target="_blank" rel="noopener">Abrir o ERP MON</a>`:''}</div>`:''}${window.__FECHC?fechCompHTML(window.__FECHC,window.__FECHG||{}):fechHTML(window.__FECH)}</div></div></div>`};

/* ---------- Encontro de contas (diesel, cimento e outros abatimentos do cliente) e Fechamento de conta ---------- */
const cfgEmp=()=>S.tab.find(t=>t.id==='cfg-empresa')||{};
const AC_TIPOS=['Diesel','Cimento','Outro'];
const acLista=()=>(S.ac||[]).filter(x=>!x._del);
function acForm(x){const n=!x;x=x||{tipo:'Diesel',data:today(),sit:'Abatido',un:'L'};
  form(n?'Novo abatimento (encontro de contas)':'Editar abatimento',[
    {k:'cli',l:'Cliente',v:x.cli?empVal(x.cli):'',list:'dl_cli',req:1,w:1},
    {k:'tipo',l:'Tipo',opts:AC_TIPOS.map(t=>[t,t]),v:x.tipo,blank:false},{k:'data',l:'Data',t:'date',v:x.data,req:1},
    {k:'doc',l:'NF / recibo',v:x.doc||'',req:1},{k:'forn',l:'Fornecedor',v:x.forn||''},
    {k:'qtd',l:'Quantidade (L, sacos…)',t:'number',v:x.qtd??''},{k:'unit',l:'Valor unitário',t:'number',v:x.unit??''},
    {k:'valor',l:'Valor total (R$)',t:'number',v:x.valor??'',req:1},{k:'sit',l:'Situação',opts:[['Abatido','Abatido'],['Em aberto','Em aberto (abatido no fechamento)']],v:x.sit||'Abatido',blank:false},
    {k:'obs',l:'Observações',v:x.obs||'',w:1}],d=>{const cli=empFrom(d.cli);if(!cli){toast('Escolha o cliente da lista.');return false}
      const o=x.id?x:{id:'AC-'+Date.now().toString(36)};Object.assign(o,{cli,tipo:d.tipo,data:d.data,doc:d.doc.trim(),forn:d.forn.trim(),qtd:num(d.qtd)||0,unit:num(d.unit)||0,valor:num(d.valor)||r2((num(d.qtd)||0)*(num(d.unit)||0)),sit:d.sit,obs:d.obs,...carimbo()});
      if(!x.id){S.ac=S.ac||[];S.ac.push(o)}save();render();toast('Abatimento salvo.')})}
V.acertos=()=>list({acts:`<button class="btn p" data-act="acNovo">${I('M12 5v14M5 12h14')}Adicionar</button><button class="btn" data-act="acRem">Remover</button><span class="small mute">Diesel, cimento e outros valores que o cliente forneceu e que são abatidos no fechamento de conta.</span>`,
  per:x=>x.data,rows:acLista().slice().sort((a,b)=>b.data.localeCompare(a.data)),open:'acEd',
  cols:[{h:'Data',f:x=>br(x.data),t:x=>br(x.data)},{h:'Cliente',f:x=>esc(empN(x.cli)),t:x=>empN(x.cli)},{h:'Tipo',f:x=>esc(x.tipo)},{h:'NF / recibo',f:x=>esc(x.doc),t:x=>x.doc},{h:'Fornecedor',f:x=>esc(x.forn||''),t:x=>x.forn},{h:'Qtd',n:1,f:x=>x.qtd?fmt(x.qtd,0):''},{h:'Valor',n:1,f:x=>fmt(x.valor)},{h:'Situação',f:x=>esc(x.sit||'')}],
  foot:f=>`<span>Total: <b>${brl(f.reduce((s,x)=>s+(+x.valor||0),0))}</b></span>`});

function fcDados(cli,a,b){const fat=S.fat.filter(f=>f.cli===cli&&f.emi>=a&&f.emi<=b).sort((x,y)=>(x.emi+x.num).localeCompare(y.emi+y.num));
  const ped=id=>S.ped.find(p=>p.id===id),ac=acLista().filter(x=>x.cli===cli&&x.data<=b).sort((x,y)=>x.data.localeCompare(y.data));
  const tf=fat.reduce((s,f)=>s+(+f.valor||0),0),tm=fat.reduce((s,f)=>s+(+f.m3||0),0),g=t=>ac.filter(x=>x.tipo===t),sm=L=>L.reduce((s,x)=>s+(+x.valor||0),0);
  return {cli,a,b,fat:fat.map(f=>({num:String(f.num||'').replace(/^FAT\s*/,''),emi:f.emi,tr:trc(ped(f.ped)?.tr)?.cod||trc(ped(f.ped)?.tr)?.ref||'',m3:+f.m3||0,v:+f.valor||0})),tf,tm,die:g('Diesel'),cim:g('Cimento'),out:g('Outro'),td:sm(g('Diesel')),tc:sm(g('Cimento')),to:sm(g('Outro'))}}
function fcHTML(D){const un=(tabL('unid')[0]?.nome||'').toUpperCase(),emp=cfgEmp(),obra=D.obra||'';
  const sec=(t,head,rows,foot)=>`<h4>${t}</h4><table><thead><tr>${head.map(h=>`<th${/VALOR|TOTAL|m3|SACOS|UNIT/.test(h)?' class="n"':''}>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>${foot?`<tfoot>${foot}</tfoot>`:''}</table>`;
  const saldo=D.tf-D.td-D.tc-D.to;
  return `<div class="fc"><div class="fct"><div><b>${esc(emp?.nome||'G C MIX')}</b><div class="small">CONCRETO USINADO${un?' • '+esc(un):''}</div></div><div style="text-align:right"><b>FECHAMENTO DE CONTA</b><div class="small">Emitido em ${br(today())}</div></div></div>
  <table class="fch"><tr><td><b>Contratante:</b> ${esc(empN(D.cli))}</td><td><b>Período das vendas:</b> ${br(D.a)} a ${br(D.b)}</td></tr><tr><td><b>Obra:</b> ${esc(obra||'—')}</td><td><b>Data do fechamento:</b> ${br(D.b)}</td></tr></table>
  ${sec(`VENDAS FATURADAS (${D.fat.length} notas)`,['NOTA','EMISSÃO','TRAÇO','m3','TOTAL'],D.fat.map(f=>`<tr><td>${esc(f.num)}</td><td>${br(f.emi)}</td><td>${esc(f.tr)}</td><td class="n">${fmt(f.m3)}</td><td class="n">${brl(f.v)}</td></tr>`).join(''),`<tr><th colspan="3">TOTAL FATURADO</th><th class="n">${fmt(D.tm)}</th><th class="n">${brl(D.tf)}</th></tr>`)}
  ${D.die.length?sec(`DESCONTOS DE COMBUSTÍVEL – DIESEL (${D.die.length} NFs)`,['NF','DATA','FORNECEDOR','LITROS','VALOR'],D.die.map(x=>`<tr><td>${esc(x.doc)}</td><td>${br(x.data)}</td><td>${esc(x.forn||'')}</td><td class="n">${x.qtd?fmt(x.qtd,0):''}</td><td class="n">${brl(x.valor)}</td></tr>`).join(''),`<tr><th colspan="4">TOTAL DIESEL</th><th class="n">${brl(D.td)}</th></tr>`):''}
  ${D.cim.length?sec('CIMENTO UTILIZADO',['DATA','RECIBO','SACOS','VLR UNIT','VLR TOTAL','SITUAÇÃO'],D.cim.map(x=>`<tr><td>${br(x.data)}</td><td>${esc(x.doc)}</td><td class="n">${fmt(x.qtd,0)}</td><td class="n">${brl(x.unit)}</td><td class="n">${brl(x.valor)}</td><td>${esc((x.sit||'').toUpperCase())}</td></tr>`).join(''),`<tr><th colspan="4">Total (abatido)</th><th class="n">${brl(D.tc)}</th><th></th></tr>`):''}
  ${D.out.length?sec('OUTROS ABATIMENTOS',['DATA','DOCUMENTO','DESCRIÇÃO','VALOR'],D.out.map(x=>`<tr><td>${br(x.data)}</td><td>${esc(x.doc)}</td><td>${esc(x.obs||x.forn||'')}</td><td class="n">${brl(x.valor)}</td></tr>`).join(''),`<tr><th colspan="3">TOTAL OUTROS</th><th class="n">${brl(D.to)}</th></tr>`):''}
  ${sec('RESUMO DO FECHAMENTO',['DESCRIÇÃO','VALOR'],`<tr><td>(+) Vendas faturadas (${fmt(D.tm)} m3)</td><td class="n">${brl(D.tf)}</td></tr>${D.td?`<tr><td>(−) Diesel</td><td class="n">- ${brl(D.td)}</td></tr>`:''}${D.tc?`<tr><td>(−) Cimento utilizado</td><td class="n">- ${brl(D.tc)}</td></tr>`:''}${D.to?`<tr><td>(−) Outros abatimentos</td><td class="n">- ${brl(D.to)}</td></tr>`:''}`,`<tr><th>(=) SALDO ${saldo>=0?'A RECEBER':'A PAGAR'} ${esc(empN(D.cli))}</th><th class="n">${brl(Math.abs(saldo))}</th></tr>`)}
  <p class="small">Obs.: vendas conforme faturamento do sistema; diesel, cimento e outros conforme o Encontro de contas do cliente. Não foram considerados outros pagamentos recebidos além dos abatimentos listados.</p>
  <div class="ass"><div>${esc(emp?.nome||'G C MIX')}</div><div>${esc(empN(D.cli))}</div></div></div>`}
const FCCSS=`.fc{font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;max-width:760px;margin:0 auto;padding:14px;font-size:11px}.fc .fct{display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:6px}.fc h4{margin:10px 0 3px;font-size:11px;background:#1f3c88;color:#fff;padding:3px 6px}.fc table{width:100%;border-collapse:collapse}.fc td,.fc th{border:1px solid #999;padding:2px 5px;text-align:left}.fc .n{text-align:right}.fc tfoot th{background:#eef}.fc .fch td{border:none;padding:2px 0}.fc .small{font-size:10px}.fc .ass{display:flex;justify-content:space-around;margin-top:38px}.fc .ass div{border-top:1px solid #000;padding-top:3px;min-width:240px;text-align:center}`;
V.fechconta=()=>{const cv=q('fcc',''),cli=cv?empFrom(cv):'';const f0=cli?(S.fat.filter(f=>f.cli===cli).map(f=>f.emi).sort()[0]||today()):today();const fk=q('fck',''),a=(fk===cli&&q('fca',''))||f0,b=(fk===cli&&q('fcb',''))||today();Q[cur+'.fck']=cli;
  const ctl=`<div class="card"><div class="bar1" style="flex-wrap:wrap;gap:8px;padding:10px"><input class="btn" style="min-width:280px" list="dl_cli" data-q="fcc" value="${esc(cv)}" placeholder="Cliente">${cli?`<label class="small mute">Vendas de <input type="date" class="btn" data-q="fca" value="${a}"></label><label class="small mute">até <input type="date" class="btn" data-q="fcb" value="${b}"></label><input class="btn" style="min-width:260px" data-q="fco" value="${esc(q('fco',''))}" placeholder="Obra (texto do fechamento)">`:''}${cli?'<button class="btn p" data-act="fcPrint">Imprimir folha</button>':''}<a class="btn" href="#acertos">Encontro de contas</a></div>${empList('dl_cli')}</div>`;
  if(!cli)return ctl+'<div class="card"><div class="empty">Escolha o cliente para montar o fechamento de conta.</div></div>';
  window.__FC=fcDados(cli,a,b);window.__FC.obra=q('fco','');return ctl+`<div class="card"><style>${FCCSS}</style>${fcHTML(window.__FC)}</div>`};
