/* ---------- Recursos trazidos do SIGA: antecipações, limite de crédito, carregamento completo, carta traço, fatura detalhada ---------- */
const XA={};
let RELPRN=null;
XA.relPrint=()=>{const P=RELPRN;if(!P)return;const E=dadosEmpresa(),r='style="text-align:right;white-space:nowrap"';
  printDoc(`<style>@page{size:A4 portrait;margin:12mm}.rel{font:11px Arial,sans-serif;color:#000}.rel table{width:100%;border-collapse:collapse}.rel th{background:#e9ecef;text-align:left;padding:5px 6px;border-bottom:2px solid #333;font-size:10px;text-transform:uppercase}.rel td{padding:4px 6px;border-bottom:1px solid #ddd;vertical-align:top}.rel tr:nth-child(even) td{background:#fafafa}.rel tfoot td{font-weight:bold;border-top:2px solid #333;background:#fff}.rel .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #333;padding-bottom:6px;margin-bottom:8px}.rel .hd b{font-size:15px}</style>
  <div class="rel"><div class="hd"><div>${E.logo?`<img src="${E.logo}" style="max-height:38px;display:block;margin-bottom:4px">`:''}<b>${esc(E.fant||E.nome||'')}</b><div>${esc(P.t)}</div><div>${esc(P.sub)}</div></div><div style="text-align:right">Emitido em ${br(today())} ${hm()}<div>${P.rows.length} linha(s)</div></div></div>
  <table><thead><tr>${P.heads.map((h,i)=>`<th ${i>=P.nk?r:''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${P.rows.map(l=>`<tr>${l.map((v,i)=>`<td ${i>=P.nk?r:''}>${esc(v)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${P.heads.length}">Nada no período.</td></tr>`}</tbody>
  <tfoot><tr><td colspan="${P.nk}">TOTAL</td>${P.tot.map(v=>`<td ${r}>${esc(v)}</td>`).join('')}</tr></tfoot></table></div>`,(P.t+' '+P.sub).replace(/[^\w ]+/g,' ').replace(/\s+/g,' ').trim())};
XA.relGrp=(b,id)=>{Q[cur+'.dk']=id||'';render()};
/* Antecipações: crédito pago adiantado pelo cliente, consumido antes do limite */
const antTits=cli=>S.rec.filter(t=>t.antec&&t.emp===cli&&!t.canc);
const antUsado=t=>(t.uso||[]).reduce((s,u)=>s+u.valor,0);
const antSaldo=cli=>r2(antTits(cli).reduce((s,t)=>s+t.valor-antUsado(t),0));
function credito(cli){const e=emp(cli),ab=S.rec.filter(t=>t.emp===cli&&!t.antec&&tSt(t)!=='Baixada').reduce((s,t)=>s+saldo(t),0),
  pl=S.ped.filter(p=>p.cli===cli&&p.stage==='PED'&&p.st==='Aberto').reduce((s,p)=>s+pedTot(p)-p.cargas.filter(c=>c.fat).reduce((x,c)=>x+c.vol*p.preco,0),0),ant=antSaldo(cli),lim=e?.lim||0;
  return {lim,ab:r2(ab),pl:r2(pl),ant,disp:lim?r2(lim+ant-ab-pl):null}}
function compAntec(cli,ts,numF){let disp=antSaldo(cli),usado=0;if(disp<=0)return 0;
  for(const t of ts){if(disp<=0)break;const v=r2(Math.min(disp,saldo(t)));if(v<=0)continue;
    let resto=v;for(const a of antTits(cli)){const livre=r2(a.valor-antUsado(a));if(livre<=0)continue;const u=r2(Math.min(livre,resto));(a.uso=a.uso||[]).push({fat:numF,tit:t.id,valor:u,...carimbo()});resto=r2(resto-u);
      t.hist.push({id:uid('h'),d:today(),ev:'Compensação de antecipação',forma:'Antecipação',banco:'',valor:u,ant:a.num,...carimbo()});if(resto<=0)break}
    disp=r2(disp-v);usado=r2(usado+v)}
  return usado}
function antecCard(e){const ts=antTits(e.id),cr=credito(e.id);
  return `<div class="card"><div class="ch"><span style="font-size:13px;text-transform:uppercase;color:var(--mute)">Antecipações</span><button type="button" class="btn" data-act="antNova" data-id="${esc(e.id)}">Nova antecipação +</button></div>
  <div class="cb"><div class="fv"><span>Saldo disponível</span><b style="color:${cr.ant?'var(--ok)':'inherit'}">${brl(cr.ant)}</b></div><div class="small mute" style="margin-top:6px">O saldo é usado primeiro, a cada faturamento, antes do limite de crédito.</div></div>
  <table><tbody>${ts.map(t=>`<tr class="rw" data-act="antVer" data-id="${esc(t.id)}"><td><b>${esc(t.num)}</b><div class="small mute">${br(t.emi)} · ${esc(t.forma)}${(t.uso||[]).length?` · usada em ${t.uso.map(u=>esc(u.fat)).join(', ')}`:''}</div></td><td class="n">${brl(t.valor)}<div class="small mute">resta ${brl(t.valor-antUsado(t))}</div></td></tr>`).join('')||'<tr><td class="empty">Nenhuma antecipação.</td></tr>'}</tbody></table></div>`}
function limiteCard(e){const c=credito(e.id),uso=c.lim?(c.ab+c.pl)/(c.lim+c.ant)*100:0;
  return `<div class="card"><div class="ch"><span style="font-size:13px;text-transform:uppercase;color:var(--mute)">Limite de crédito</span><button type="button" class="btn" data-act="limEd" data-id="${esc(e.id)}">Alterar</button></div><div class="cb">
  <div class="fv"><span>Limite</span><b>${c.lim?brl(c.lim):'Sem limite'}</b></div>
  <div class="fv" style="margin-top:8px"><span>Títulos em aberto</span><b>${brl(c.ab)}</b></div><div class="fv" style="margin-top:8px"><span>Pedidos a faturar</span><b>${brl(c.pl)}</b></div>
  ${c.ant?`<div class="fv" style="margin-top:8px"><span>Antecipação</span><b style="color:var(--ok)">+ ${brl(c.ant)}</b></div>`:''}
  ${c.lim?`<div class="fv" style="margin-top:8px"><span>Crédito disponível</span><b style="color:${c.disp<0?'var(--bad)':'var(--ok)'}">${brl(c.disp)}</b><div class="bar" style="--c:${uso>100?'var(--bad)':uso>80?'var(--warn)':'var(--ok)'}"><i style="width:${Math.min(100,uso)}%"></i></div></div>`:''}
  <div class="small mute" style="margin-top:8px">Total permitido para os títulos em aberto; é restituído a cada título pago.</div></div></div>`}
XA.antNova=(b,id)=>{const e=emp(id);form(`Nova antecipação · ${e?.fant||e?.nome}`,[{k:'valor',l:'Valor recebido (R$)',t:'number',req:1},{k:'d',l:'Data do recebimento',t:'date',v:today()},{k:'forma',l:'Forma',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:'PIX',blank:false},{k:'banco',l:'Banco / conta',opts:tabL('banco').map(x=>[x.nome,x.nome])},{k:'obs',l:'Observação',w:1}],d=>{
  const v=num(d.valor);if(v<=0){toast('Informe o valor.');return false}
  const n=nextNum(S.rec.filter(x=>x.antec),'num','ANT ');
  S.rec.push({id:uid('ANT'),tp:'R',antec:true,num:n,emp:id,emi:d.d,venc:d.d,valor:v,desc:0,acr:0,forma:d.forma,banco:d.banco,conta:'',cc:'FINANCEIRO',veic:'',vend:e?.vend||'',obs:d.obs||'Antecipação de cliente',origem:'Antecipação',parc:'1/1',doc:'Antecipação',uso:[],
    hist:[{id:uid('h'),d:d.d,ev:'Recebimento',forma:d.forma,banco:d.banco,valor:v,...carimbo()}],...carimbo()});
  toast(`${n} registrada: ${brl(v)} de crédito para ${e?.fant||e?.nome}.`)},'Registrar antecipação')};
XA.antVer=(b,id)=>{const t=S.rec.find(x=>x.id===id);const F=(l,v)=>`<div class="fv"><span>${l}</span><b>${v}</b></div>`;
  dlg.innerHTML=`<h3>${esc(t.num)} · antecipação</h3><div class="ff">${F('Cliente',esc(empN(t.emp)))}${F('Data',br(t.emi))}${F('Valor',brl(t.valor))}${F('Saldo',brl(t.valor-antUsado(t)))}${F('Forma',esc(t.forma))}${F('Banco',esc(t.banco||'—'))}${F('Registrada por',quem(t.por)||'—')}</div>
  <div class="cb"><table><thead><tr><th>Fatura</th><th>Data</th><th class="n">Usado</th></tr></thead><tbody>${(t.uso||[]).map(u=>`<tr><td>${esc(u.fat)}</td><td>${fmtEm(u.em)}</td><td class="n">${brl(u.valor)}</td></tr>`).join('')||'<tr><td colspan="3" class="empty">Ainda não usada.</td></tr>'}</tbody></table></div>
  <div class="acts">${!(t.uso||[]).length?`<button type="button" class="btn w" data-act="antCanc" data-id="${esc(t.id)}">Estornar</button>`:''}<button type="button" class="btn p" data-act="close">Fechar</button></div>`;onSave=null;ov.classList.add('on');nomes()};
XA.antCanc=(b,id)=>confirmar('Estornar esta antecipação? O crédito sai do saldo do cliente.',()=>{const t=S.rec.find(x=>x.id===id);t.canc={...carimbo()};t.hist.forEach(h=>h.est=1);toast('Antecipação estornada.')},'Estornar');
XA.limEd=(b,id)=>{const e=emp(id);form('Limite de crédito',[{k:'lim',l:'Limite (R$)',t:'number',v:e.lim||'',ph:'0 = sem limite',w:1}],d=>{e.lim=num(d.lim);toast('Limite atualizado.')},'Salvar',
  '<div class="cb small mute">Total permitido para os títulos em aberto. É restituído a cada título pago. O saldo de antecipação soma ao limite.</div>')};

/* Carregamento: umidades, frete, bomba, CP e dados adicionais */
const umid=()=>S.tab.find(x=>x.id==='cfg-umidade')||{areia:0,art:0};
function salvarUmid(a,r){let u=S.tab.find(x=>x.id==='cfg-umidade');if(!u){u={id:'cfg-umidade',lista:'cfg',nome:'Umidades'};S.tab.push(u)}Object.assign(u,{areia:a,art:r,...carimbo()})}
function cargaCampos(p,c,fs){const u=umid();return [
  {k:'vol',l:'Quantidade (m³)',t:'number',v:c.vol,req:1},{k:'umA',l:'Umidade areia (%)',t:'number',v:c.umA??u.areia,req:1},{k:'umAA',l:'Areia artificial (%)',t:'number',v:c.umAA??u.art,req:1},
  {k:'cam',l:'Veículo',opts:fs.map(v=>[v.id,`${v.id} · ${v.placa}`]),v:fs[0]?.id,blank:false,req:1},{k:'mot',l:'Motorista',v:fs[0]?.mot||'',req:1,list:'dl_mot'},{k:'hs',l:'Horário de saída',t:'time',v:hm()},
  {k:'frete',l:'Frete',opts:[['Entrega (CIF)','Entrega (CIF)'],['Retira (FOB)','Retira (FOB)']],v:p.frete||'Entrega (CIF)',blank:false,req:1},
  {k:'bomb',l:'Bombista',v:empVal(p.bomba?.emp)||'',list:'dl_bomb'},{k:'btipo',l:'Tipo bomba',opts:[['','Sem bomba'],['Bomba lança','Bomba lança'],['Bomba estacionária','Bomba estacionária']],v:p.bomba?.tipo||'',blank:false},
  {k:'compl',l:'Liberar saldo do pedido para complemento',t:'check',v:true},{k:'lacre',l:'Lacre',req:1},{k:'cp',l:'Gerar CP / laboratório (marcar só se o cliente pediu)',t:'check',v:!!c.cp},{k:'dadic',l:'Dados adicionais',t:'area',w:1}]}
/* depois da carga montada pelo balanceiro: o saldo do pedido vira as próximas cargas (complemento) */
function rebalCargas(p){const feitas=p.cargas.filter(x=>x.st!=='Programada'),prog=p.cargas.filter(x=>x.st==='Programada');let saldo=r2((p.vol||0)-feitas.reduce((s,x)=>s+(+x.vol||0),0));
  const ficam=[];for(const x of prog){if(saldo<=0.01)break;x.vol=r2(Math.min(x.vol||CAP,saldo));saldo=r2(saldo-x.vol);ficam.push(x)}
  const ult=ficam[ficam.length-1];if(ult&&saldo>0.01&&ult.vol<CAP){const v=r2(Math.min(CAP-ult.vol,saldo));ult.vol=r2(ult.vol+v);saldo=r2(saldo-v)}
  let n=Math.max(0,...p.cargas.map(x=>x.n));while(saldo>0.01){const v=r2(Math.min(CAP,saldo));ficam.push({n:++n,vol:v,st:'Programada',comp:1});saldo=r2(saldo-v)}
  p.cargas=[...feitas,...ficam].sort((a,b)=>a.n-b.n);return ficam.reduce((s,x)=>s+x.vol,0)}
/* Carta traço: dosagem da carga com correção de umidade */
function cartaLinhas(p,c){const t=trc(p.tr);if(!t)return [];let aguaMenos=0;
  const L=S.ins.filter(i=>(t[i.id]||0)>0).map(i=>{const n=norm(i.nome),seco=t[i.id],h=/areia/.test(n)?(/artificial|po de pedra/.test(n)?(c.umAA||0):(c.umA||0)):0;if(h)aguaMenos+=seco*h/100;return {i,seco,h,corr:seco*(1+h/100)}});
  L.forEach(l=>{if(/agua/.test(norm(l.i.nome)))l.corr=Math.max(0,l.seco-aguaMenos)});return L}
function cartaHTML(p,c){const t=trc(p.tr),E=dadosEmpresa(),L=cartaLinhas(p,c),v=c.vol;
  return `<div class="osdoc"><table class="g"><tr><td style="width:60%"><b style="font-size:15px">${esc(E.nome||'')}</b><div>CARTA TRAÇO · ${esc(c.rem||'(antes do carregamento)')}</div></td><td><div>PEDIDO ${esc(p.id)}</div><div>${br(today())} ${esc(c.hs||hm())}</div></td></tr></table>
  <table class="g"><tr><td><b>CLIENTE</b> ${esc(empN(p.cli))}</td><td><b>OBRA</b> ${esc(obraN(p.obraId)||p.obra||'')}</td></tr><tr><td colspan="2"><b>TRAÇO</b> ${esc(t?.cod||'')} · FCK ${fmt0(t?.fck||0)} MPa · SLUMP ${esc(t?.slump||'')}</td></tr>
  <tr><td><b>VOLUME</b> ${fmt0(v)} m³ · <b>VEÍCULO</b> ${esc(c.cam||'')} ${esc(c.placa||'')}</td><td><b>MOTORISTA</b> ${esc(c.mot||'')} · <b>LACRE</b> ${esc(c.lacre||'')}</td></tr>
  <tr><td><b>UMIDADE AREIA</b> ${fmt0(c.umA||0)}%</td><td><b>AREIA ARTIFICIAL</b> ${fmt0(c.umAA||0)}%</td></tr></table>
  <table class="g"><tr><th style="text-align:left">INSUMO</th><th>UN</th><th>SECO / m³</th><th>UMIDADE</th><th>CORRIGIDO / m³</th><th>CARGA ${fmt0(v)} m³</th></tr>
  ${L.map(l=>`<tr><td>${esc(l.i.nome)}</td><td style="text-align:center">${esc(l.i.un)}</td><td style="text-align:right">${fmt0(l.seco,2)}</td><td style="text-align:right">${l.h?fmt0(l.h)+'%':'—'}</td><td style="text-align:right">${fmt0(l.corr,2)}</td><td style="text-align:right"><b>${fmt0(l.corr*v,1)}</b></td></tr>`).join('')}</table>
  <table class="g"><tr><td style="height:34px">OPERADOR DA CENTRAL:</td><td>CONFERIDO POR:</td></tr></table></div>`}
async function printDoc(html,nome){
  if(DESK?.window?.print){let pa=document.getElementById('printarea');if(!pa){pa=document.createElement('div');pa.id='printarea';document.body.appendChild(pa)}
    pa.innerHTML=`<style>${OSCSS}@media print{body>*:not(#printarea){display:none!important}#printarea{display:block!important}}#printarea{display:none}</style>${html}`;
    try{await DESK.window.print();return}catch(e){}finally{setTimeout(()=>{pa.innerHTML=''},1500)}}
  try{const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);const d=f.contentDocument;d.open();d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(nome)}</title><style>${OSCSS}body{margin:0}</style></head><body>${html}</body></html>`);d.close();
    await new Promise(r=>setTimeout(r,400));f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000);return}catch(e){}
  await baixar(nome+'.html',`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(nome)}</title><style>${OSCSS}body{margin:0}</style></head><body onload="print()">${html}</body></html>`)}
XA.carta=(b,id)=>{const p=S.ped.find(x=>x.id===id),c=p.cargas.find(x=>x.n==b.dataset.n)||(p.remCanc||[]).find(x=>x.n==b.dataset.n);
  dlg.innerHTML=`<h3>Carta traço · ${esc(c.rem||'carga '+c.n)}</h3><div class="cb" style="background:#fff;overflow:auto;color:#000"><style>${OSCSS}</style>${cartaHTML(p,c)}</div><div class="acts"><button type="button" class="btn" data-act="close">Fechar</button><button type="button" class="btn p" data-act="cartaPrint" data-id="${esc(p.id)}" data-n="${c.n}">Imprimir carta traço</button></div>`;onSave=null;ov.classList.add('on')};
XA.cartaPrint=(b,id)=>{const p=S.ped.find(x=>x.id===id),c=p.cargas.find(x=>x.n==b.dataset.n);printDoc(cartaHTML(p,c),'Carta traco '+(c.rem||'').replace(/\W+/g,' ').trim())};
XA.umidSalvar=()=>{const a=dlg.querySelector('[name=umA]'),r=dlg.querySelector('[name=umAA]');if(!a)return;salvarUmid(num(a.value),num(r.value));save();toast('Umidades salvas para as próximas cargas.')};

/* Fatura detalhada (como a tela de fatura do SIGA) e cancelamento */
const fatSt=f=>f.canc?'Inválida':'Faturada';
function fatItens(f){const by={},out=[];
  f.rems.forEach(id=>{const r=remList().find(x=>x.id===id)||S.ped.flatMap(p=>p.cargas.filter(c=>c.rem===id).map(c=>({id,p,c})))[0];if(!r)return;const pr=pFat(r.p,r.c),k=r.p.id+'|'+pr;(by[k]=by[k]||{p:r.p,pr,rs:[]}).rs.push(r)});
  Object.values(by).forEach(({p,pr,rs})=>{const t=trc(p.tr),nums=rs.map(r=>r.id.replace(/\D/g,'').replace(/^0+/,'')).join('-'),m3=r2(rs.reduce((s,r)=>s+vFat(r.c),0)),obra=obraN(p.obraId)||p.obra||'';
    out.push({tipo:'P',desc:`${t?.cod||'CONCRETO'} | ${t?.ref||t?.id||''} REM ${nums}${obra?' - '+obra:''}`,un:'m3',qtd:m3,preco:pr,tot:r2(m3*pr)});
    if(p.bomba?.valor&&p.bombaFat===f.num){const d=rs[0]?.c?.sai?brs(ymd(new Date(rs[0].c.sai))):'';out.push({tipo:'S',desc:`TAXA DE BOMBA | TX BOMBA REM ${nums} (DIA ${d} - ${fmt0(m3)} m3 - ${(p.bomba.tipo||'BOMBA').toUpperCase()})`,un:'tx',qtd:1,preco:p.bomba.valor,tot:p.bomba.valor})}
    if(p.itensFat===f.num)(p.itens||[]).forEach(i=>{const s=S.tab.find(x=>x.id===i.s);out.push({tipo:'S',desc:`${(s?.nome||'SERVIÇO').toUpperCase()} REM ${nums}`,un:s?.un||'un',qtd:i.qtd,preco:i.preco,tot:r2(i.qtd*i.preco)})})});
  return out}
XA.fatAbrir=(b,id)=>{const f=S.fat.find(x=>x.id===id||x.num===id);if(!f)return;const e=emp(f.cli),it=fatItens(f),prod=it.filter(x=>x.tipo==='P').reduce((s,x)=>s+x.tot,0),serv=it.filter(x=>x.tipo==='S').reduce((s,x)=>s+x.tot,0);
  const ts=S.rec.filter(t=>f.tit?.includes(t.id)).sort((a,b)=>a.venc.localeCompare(b.venc)),pg=ts.some(t=>t.hist.some(h=>!h.est&&h.forma!=='Antecipação'));
  const peds=f.ped.split(', ').map(x=>S.ped.find(p=>p.id===x)).filter(Boolean),p0=peds[0]||{};const F=(l,v,w)=>`<div class="fv ${w?'w':''}"><span>${l}</span><b>${v}</b></div>`;
  dlg.innerHTML=`<h3>${esc(f.num)} ${chip(fatSt(f))}</h3><div class="ff">${F('Número',esc(f.num))}${F('Empresa',esc(e?.nome||empN(f.cli)),1)}${F('CNPJ / CPF',esc(e?.doc||''))}${F('Inscr. municipal',esc(e?.im||''))}${F('Inscr. estadual / RG',esc(e?.ie||''))}
  ${F('Conta',esc(tabN(p0.conta)||''))}${F('Centro de custo',esc(p0.cc||''))}${F('Total produtos R$',fmt(prod))}${F('Forma pagamento',esc(f.forma||p0.forma||''))}${F('Total serviços R$',fmt(serv))}${F('Pagamento',esc(tabN(f.cond)||''))}
  ${F('Total desconto R$',fmt(f.desc||f.descT||0))}${F('1º vencimento',ts[0]?br(ts[0].venc):f.rasc?br(fatPrev(f)[0]?.venc||f.emi)+' (previsto)':'—')}${F('Total nota R$',fmt(f.valor))}${F('Data saída / comp.',br(f.emi))}${F('Faturado em',fmtEm(f.em))}${F('Referência / pedido',esc(f.ped))}${F('Responsável',quem(f.por)||'—')}${F('Status',fatSt(f))}
  ${f.ret?F(`Impostos retidos (${fmt(f.retPct||0,2)}%)`,brl(f.ret)):''}${f.ret?F('Líquido a receber',brl(r2(f.valor-f.ret))):''}${f.antUsado?F('Antecipação compensada',brl(f.antUsado)):''}${f.canc?F('Justificativa cancelamento',`${esc(f.canc.just)} · ${quem(f.canc.por)} ${fmtEm(f.canc.em)}`,1):''}
  ${F('Endereço',esc([e?.rua,e?.num,e?.bairro,e?.cidade,e?.uf].filter(Boolean).join(', ')||'—'),1)}${F('Entrega',esc(peds.map(p=>[obraN(p.obraId)||p.obra,p.end,p.cidade].filter(Boolean).join(' - ')).join(' | ')||'—'),1)}</div>
  <div class="cb"><div class="small mute" style="margin-bottom:6px">ITENS (${it.length})</div><div class="scroll"><table><thead><tr><th>Discriminação</th><th class="n">Qtd</th><th>Un</th><th class="n">Unitário</th><th class="n">Total</th></tr></thead><tbody>${it.map(x=>`<tr><td class="small">${esc(x.desc)}</td><td class="n">${fmt0(x.qtd)}</td><td>${esc(x.un)}</td><td class="n">${fmt(x.preco)}</td><td class="n">${fmt(x.tot)}</td></tr>`).join('')}</tbody></table></div>
  <div class="small mute" style="margin:10px 0 6px">PARCELAS (${f.rasc?fatPrev(f).length+' previstas':ts.length})</div><table><tbody>${(f.rasc?fatPrev(f):ts).map(t=>`<tr><td>${esc(t.num)} ${esc(t.parc||'')}</td><td>${br(t.venc)}</td><td class="n">${brl(t.valor)}</td><td>${chip(tSt(t))}</td></tr>`).join('')}</tbody></table></div>
  ${f.obs?`<div class="cb"><div class="small mute">OBSERVAÇÃO</div><div style="white-space:pre-wrap">${esc(f.obs)}</div></div>`:''}${f.rasc?`<div class="cb small" style="color:#b45309"><b>Rascunho</b> · ainda não foi para o contas a receber. Pode editar e imprimir; depois de enviar não pode mais editar.</div>`:''}
  <div class="acts">${!f.canc&&!pg?`<button type="button" class="btn w" data-act="fatCanc" data-id="${esc(f.id)}">Cancelar fatura</button>`:''}${f.rasc&&!f.canc?`<button type="button" class="btn" data-act="fatEd" data-id="${esc(f.id)}">Editar</button>`:''}<button type="button" class="btn" data-act="fatPrint" data-id="${esc(f.id)}">Imprimir</button>${f.rasc&&!f.canc?`<button type="button" class="btn p" data-act="fatEnviar" data-id="${esc(f.id)}">Enviar para contas a receber</button>`:''}<button type="button" class="btn${f.rasc?'':' p'}" data-act="close">Fechar</button></div>`;onSave=null;ov.classList.add('on');nomes()};
XA.fatCanc=(b,id)=>{const f=S.fat.find(x=>x.id===id);form(`Cancelar ${f.num}`,[{k:'just',l:'Justificativa do cancelamento',req:1,w:1}],d=>{
  S.rec.filter(t=>f.tit?.includes(t.id)).forEach(t=>{(t.hist||[]).filter(h=>h.ant).forEach(h=>{const a=S.rec.find(x=>x.antec&&x.num===h.ant);if(a)a.uso=(a.uso||[]).filter(u=>u.tit!==t.id)});del('rec',t.id)});
  S.ped.forEach(p=>{let m=0;p.cargas.forEach(c=>{if(c.fat===f.num){c.fat=null;m=1}});if(p.bombaFat===f.num)p.bombaFat=null;if(p.itensFat===f.num)p.itensFat=null;if(m&&p.st==='Fechado')p.st='Aberto'});
  f.canc={just:d.just,...carimbo()};toast(`${f.num} cancelada. As ordens de serviço voltaram para "A faturar".`)},'Cancelar fatura')};
function fatDoc(f){const e=emp(f.cli),E=dadosEmpresa(),it=fatItens(f),ts=f.rasc?fatPrev(f):S.rec.filter(t=>f.tit?.includes(t.id)).sort((a,b)=>a.venc.localeCompare(b.venc));
  const endE=[E.end,E.bairro,E.cidade,E.uf].filter(Boolean).join(', ');
  return `<div class="osdoc"><table class="g" style="border-bottom:2px solid #000"><tr><td style="width:65%;vertical-align:middle">${E.logo?`<img src="${E.logo}" style="max-height:62px;max-width:180px;float:left;margin-right:10px">`:''}<b style="font-size:15px">${esc(E.nome||'')}</b><div>CNPJ ${esc(E.doc||'')}${E.ie?' · IE '+esc(E.ie):''}</div><div>${esc(endE)}</div><div>${esc([E.fone,E.email].filter(Boolean).join(' · '))}</div></td><td style="vertical-align:middle"><b style="font-size:15px">FATURA ${esc(f.num.replace(/\D/g,''))}</b><div>EMISSÃO ${br(f.emi)}</div><div>PEDIDO ${esc(f.ped||'')}</div><div>PAGAMENTO ${esc(tabN(f.cond)||'')}${f.forma?' · '+esc(f.forma):''}</div></td></tr></table>
  <table class="g"><tr><td colspan="2"><b>CLIENTE</b> ${esc(e?.nome||empN(f.cli))} · ${esc(e?.doc||'')}</td></tr><tr><td colspan="2"><b>ENDEREÇO</b> ${esc([e?.rua,e?.num,e?.bairro,e?.cidade,e?.uf].filter(Boolean).join(', '))}</td></tr></table>
  <table class="g"><tr><th style="text-align:left">DISCRIMINAÇÃO</th><th>QTD</th><th>UN</th><th>UNITÁRIO</th><th>TOTAL</th></tr>${it.map(x=>`<tr><td>${esc(x.desc)}</td><td style="text-align:right">${fmt0(x.qtd)}</td><td>${esc(x.un)}</td><td style="text-align:right">${fmt(x.preco)}</td><td style="text-align:right">${fmt(x.tot)}</td></tr>`).join('')}
  ${f.desc?`<tr><td colspan="4" style="text-align:right">DESCONTO</td><td style="text-align:right">- ${fmt(f.desc)}</td></tr>`:''}<tr><td colspan="4" style="text-align:right"><b>TOTAL DA FATURA</b></td><td style="text-align:right"><b>${fmt(f.valor)}</b></td></tr></table>
  <table class="g"><tr><th style="text-align:left">PARCELA</th><th>VENCIMENTO</th><th>VALOR</th></tr>${ts.map(t=>`<tr><td>${esc(t.parc||'1/1')}</td><td style="text-align:center">${br(t.venc)}</td><td style="text-align:right">${fmt(t.valor)}</td></tr>`).join('')}</table>
  <table class="g"><tr><td style="height:60px;vertical-align:top"><b>OBSERVAÇÃO</b><div style="white-space:pre-wrap">${esc(f.obs||'')}</div></td></tr></table>
  <table class="g" style="margin-top:28px"><tr><td style="width:50%;text-align:center;border:0;padding-top:34px"><div style="border-top:1px solid #000;margin:0 18px">${esc(E.nome||'')}</div></td><td style="text-align:center;border:0;padding-top:34px"><div style="border-top:1px solid #000;margin:0 18px">CLIENTE · ${esc(e?.nome||empN(f.cli))}</div><div class="small">Recebi conforme · Data ____/____/______</div></td></tr></table></div>`}
/* parcelas previstas de uma fatura em rascunho (ainda sem títulos) */
function fatPrev(f){return parcelas(r2((+f.valor||0)-(+f.ret||0)),condDias(f.cond),f.emi||today(),{tp:'R',num:f.num.replace(/^FAT /,'')})}
function fatRems(f){return (f.rems||[]).map(id=>remList().find(x=>x.id===id)).filter(Boolean)}
function fatRecalc(f){const rs=fatRems(f);f.m3=r2(rs.reduce((s,r)=>s+vFat(r.c),0));f.valor=r2(rs.reduce((s,r)=>s+r2(vFat(r.c)*pFat(r.p,r.c)),0)+(+f.extra||0)-(+f.desc||0));f.ret=r2(f.valor*(+f.retPct||0)/100)}
XA.fatEd=(b,id)=>{const f=S.fat.find(x=>x.id===id);if(!f||!f.rasc||f.canc){toast('Esta fatura já foi para o contas a receber e não pode mais ser editada.');return}const rs=fatRems(f);
  form(`Editar ${f.num} (rascunho)`,[{k:'emi',l:'Emissão',t:'date',v:f.emi,req:1},{k:'cond',l:'Condição de pagamento',opts:tabL('cond').map(x=>[x.id,x.nome]),v:f.cond,blank:false},{k:'forma',l:'Forma de pagamento',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:f.forma||''},
    ...rs.flatMap((r,i)=>[{k:'vf'+i,l:`${r.id} · volume a faturar (m³) · saiu ${fmt0(r.c.vol,2)}`,t:'number',v:vFat(r.c),req:1},{k:'pf'+i,l:`${r.id} · preço do concreto (R$/m³) · pedido ${fmt(r.p.preco)}`,t:'number',v:pFat(r.p,r.c),req:1}]),
    {k:'extra',l:'Bomba / serviços (R$)',t:'number',v:f.extra||0},{k:'desc',l:'Desconto (R$)',t:'number',v:f.desc||0},{k:'obs',l:'Observação (sai na impressão)',t:'area',w:1,v:f.obs||''}],d=>{
    const N=x=>+String(x??'').replace(',','.')||0;for(let i=0;i<rs.length;i++){if(!(N(d['vf'+i])>0)){toast('Informe o volume de todas as remessas.');return false}if(!(N(d['pf'+i])>0)){toast('Informe o preço do concreto de todas as remessas.');return false}}
    rs.forEach((r,i)=>{const v=N(d['vf'+i]);r.c.volFat=Math.abs(v-(+r.c.vol||0))<0.001?null:v;const pr=N(d['pf'+i]);r.c.precoFat=Math.abs(pr-(+r.p.preco||0))<0.005?null:pr});
    Object.assign(f,{emi:d.emi||f.emi,cond:d.cond||f.cond,forma:d.forma||'',extra:N(d.extra),desc:N(d.desc),obs:d.obs||'',edit:carimbo()});fatRecalc(f);toast(`${f.num} atualizada: ${brl(f.valor)}.`)})};
XA.fatEnviar=(b,id)=>{const f=S.fat.find(x=>x.id===id);if(!f||!f.rasc||f.canc)return;fatRecalc(f);const pv=fatPrev(f);
  if(!confirm(`Enviar ${f.num} para o contas a receber?\n${brl(f.valor)} em ${pv.length} parcela(s).\nDepois de enviada a fatura não pode mais ser editada.`))return;
  const peds=String(f.ped||'').split(', ').map(x=>S.ped.find(p=>p.id===x)).filter(Boolean),p0=peds[0]||{};
  const ts=parcelas(r2((+f.valor||0)-(+f.ret||0)),condDias(f.cond),f.emi,{...carimbo(),tp:'R',num:f.num.replace(/^FAT /,''),emp:f.cli,doc:p0.fat,emi:f.emi,forma:f.forma||p0.forma,banco:'',conta:p0.conta,cc:p0.cc,veic:'',vend:p0.vend,obs:`OS ${(f.rems||[]).map(r=>r.replace('REC ','')).join(', ')} · pedidos ${f.ped}${f.obs?' · '+f.obs:''}`,origem:f.ped});
  S.rec.push(...ts);f.antUsado=compAntec(f.cli,ts,f.num);f.tit=ts.map(t=>t.id);delete f.rasc;f.env=carimbo();save();close();render();toast(`${f.num} enviada para o contas a receber (${ts.length} parcela(s)). Agora está bloqueada para edição.`)};
XA.fatPrint=(b,id)=>{const f=S.fat.find(x=>x.id===id);printDoc(fatDoc(f),'Fatura '+f.num.replace(/\W+/g,' ').trim())};
XA.cartaPrev=(b,id)=>{const box=document.getElementById('cartaBox');if(box.innerHTML){box.innerHTML='';return}
  const p=S.ped.find(x=>x.id===id),c0=p.cargas.find(x=>x.n==b.dataset.n),g=k=>dlg.querySelector(`[name=${k}]`)?.value||'',v=S.fro.find(x=>x.id===g('cam'));
  const c={...c0,vol:num(g('vol'))||c0.vol,umA:num(g('umA')),umAA:num(g('umAA')),cam:v?.id,placa:v?.placa,mot:g('mot'),lacre:g('lacre'),hs:g('hs')};
  box.innerHTML=`<div class="cb" style="background:#fff;color:#000;overflow:auto"><style>${OSCSS}</style>${cartaHTML(p,c)}</div>`};
document.addEventListener('change',e=>{if(e.target.name==='cam'&&dlg.contains(e.target)){const v=S.fro.find(x=>x.id===e.target.value),m=dlg.querySelector('[name=mot]');if(v&&m)m.value=v.mot||''}});
const nomeEu=()=>'';
/* Laboratório no modelo do SIGA: uma ficha por remessa com 4 CPs (2 aos 7 dias, 2 aos 28), prensa em toneladas */
const CP_IDADES=[[7,1],[7,2],[28,1],[28,2]];
function cpGerar(p,c,t){const base=String(c.rem).replace(/\D/g,'').replace(/^0+/,'');
  CP_IDADES.forEach(([id,k],i)=>S.cps.push({id:uid('CP'),ped:p.id,c:c.n,rem:c.rem,mold:today(),idade:id,seq:k,et:`${base}-${i+1}`,ativo:true,fck:t.fck,tr:p.tr,res:null,ton:null}))}
const tonMPa=(ton,d)=>{const dm=(d||100);return r2(ton*1000*9.80665/(Math.PI*(dm/2)**2))};
function labFichas(){const by={};S.cps.forEach(c=>{const k=c.rem||c.ped+'#'+c.c;(by[k]=by[k]||{rem:c.rem,ped:c.ped,c:c.c,mold:c.mold,fck:c.fck,cps:[]}).cps.push(c)});
  return Object.values(by).map(f=>{const at=f.cps.filter(c=>c.ativo!==false),r28=at.filter(c=>c.idade===28&&c.res!=null),feitos=at.filter(c=>c.res!=null);
    f.final=r28.length?Math.max(...r28.map(c=>c.res)):null;f.st=!feitos.length?'Gerado':at.every(c=>c.res!=null)?'Concluído':'Em processo';
    f.conf=f.final==null?null:f.final>=f.fck;f.prox=at.filter(c=>c.res==null).map(c=>addD(c.mold,c.idade)).sort()[0]||'';return f})}
const labSt=f=>f.st==='Concluído'?(f.conf?'Conforme':'Não conforme'):f.prox&&f.prox<today()?'Atrasado':f.prox===today()?'Romper hoje':f.st;
V.laboratorio=()=>{const F=labFichas(),fe=F.filter(f=>f.final!=null),conf=fe.filter(f=>f.conf).length,sg=q('st','Abertos');
  const rows=F.filter(f=>sg==='Todos'||(sg==='Abertos')===(f.st!=='Concluído')).sort((a,b)=>(a.prox||'9').localeCompare(b.prox||'9')||b.mold.localeCompare(a.mold));
  return `<div class="kpis"><div class="kpi"><span>Conformidade aos 28 dias</span><b>${fe.length?fmt0(conf/fe.length*100,0)+'%':'—'}</b><em>${conf} de ${fe.length} remessas</em></div><div class="kpi"><span>Romper hoje</span><b>${S.cps.filter(c=>c.ativo!==false&&cpSt(c)==='Romper hoje').length}</b><em>corpos de prova</em></div><div class="kpi"><span>Atrasados</span><b>${S.cps.filter(c=>c.ativo!==false&&cpSt(c)==='Atrasado').length}</b><em>corpos de prova</em></div><div class="kpi"><span>Em processo</span><b>${F.filter(f=>f.st==='Em processo').length}</b><em>fichas</em></div></div>`+
  list({acts:'<span class="mute small">Cada remessa marcada com "Gerar CP/laboratório" gera 4 corpos de prova: 2 aos 7 dias e 2 aos 28. Digite a leitura da prensa em toneladas ou o fck em MPa.</span>',sel:false,
    filters:seg('st',[['Abertos','Gerado / em processo'],['Concluídos','Concluídos'],['Todos','Todos']],sg),
    cols:[{h:'Documento',f:f=>`<b>${esc(f.rem||f.ped+' · carga '+f.c)}</b>`,t:f=>f.rem||f.ped},{h:'Moldagem',f:f=>br(f.mold),t:f=>f.mold},{h:'Cliente',f:f=>esc(empN(S.ped.find(p=>p.id===f.ped)?.cli)),t:f=>empN(S.ped.find(p=>p.id===f.ped)?.cli)},{h:'Traço',f:f=>`<span class="small">${esc(trc(S.ped.find(p=>p.id===f.ped)?.tr)?.cod||'')}</span>`},
      {h:'Fck projeto',n:1,f:f=>fmt(f.fck)},{h:'7 dias',n:1,f:f=>f.cps.filter(c=>c.idade===7).map(c=>c.res!=null?fmt(c.res):'—').join(' / ')},{h:'28 dias',n:1,f:f=>f.cps.filter(c=>c.idade===28).map(c=>c.res!=null?fmt(c.res):'—').join(' / ')},
      {h:'Fck final',n:1,f:f=>f.final!=null?`<b style="color:${f.conf?'var(--ok)':'var(--bad)'}">${fmt(f.final)}</b>`:'—'},{h:'Próx. rompimento',f:f=>f.prox?br(f.prox):'—'},{h:'Status',f:f=>chip(labSt(f))}],
    rows:rows.map(f=>({...f,id:f.cps[0].id})),open:'labAbrir',per:f=>f.mold})};
XA.labAbrir=(b,id)=>{const c0=S.cps.find(x=>x.id===id);if(!c0)return;const f=labFichas().find(x=>x.cps.includes(c0)),p=S.ped.find(x=>x.id===f.ped),ex=[...f.cps].sort((a,b)=>a.idade-b.idade||(a.seq||0)-(b.seq||0)),usa=new Set(),base=String(f.rem||'').replace(/\D/g,'').replace(/^0+/,'');
  const cps=CP_IDADES.map(([id,k],i)=>{const c=ex.find(x=>!usa.has(x)&&x.idade===id);if(c){usa.add(c);c.seq=c.seq||k;return c}return {id:uid('CP'),ped:f.ped,c:f.c,rem:f.rem,mold:f.mold,idade:id,seq:k,et:base?base+'-'+(i+1):'',ativo:true,fck:f.fck,res:null,ton:null,_novo:1}});ex.filter(x=>!usa.has(x)).forEach(x=>cps.push(x));
  const flds=[{k:'cli',l:'Cliente',ro:1,v:empN(p?.cli)||'—'},{k:'diam',l:'Diâmetro do CP (mm)',opts:[['100','100 mm (10×20 cm)'],['150','150 mm (15×30 cm)']],v:String(c0.diam||100),blank:false},{k:'mold',l:'Moldagem',t:'date',v:f.mold}];
  cps.forEach((c,i)=>flds.push({k:'at'+i,l:`CP ${i+1} · ${c.idade} dias · romper ${br(addD(c.mold,c.idade))}`,t:'check',v:c.ativo!==false},{k:'et'+i,l:`Etiqueta ${i+1}`,v:c.et||''},{k:'ton'+i,l:'Prensa (ton)',t:'number',v:c.ton??''},{k:'res'+i,l:`Fck ${c.idade}D-${c.seq||i%2+1} (MPa)`,t:'number',v:c.res??'',ph:'calcula pela prensa'}));
  flds.push({k:'obs',l:'Observações',t:'area',w:1,v:c0.obs||''});
  form(`${f.rem||f.ped+' · carga '+f.c} · fck ${fmt0(f.fck)} MPa`,flds,d=>{
    cps.forEach((c,i)=>{c.diam=num(d.diam)||100;c.mold=d.mold||c.mold;c.et=d['et'+i];c.ativo=!!d['at'+i];c.ton=d['ton'+i]===''?null:num(d['ton'+i]);
      c.res=d['res'+i]!==''&&d['res'+i]!=null?num(d['res'+i]):c.ton!=null?tonMPa(c.ton,c.diam):null;c.obs=d.obs;if(c._novo){delete c._novo;S.cps.push(c)}});
    const g=labFichas().find(x=>x.cps.includes(c0));toast(`Ficha ${g.st.toLowerCase()}${g.final!=null?` · fck final ${fmt(g.final)} MPa (${g.conf?'conforme':'não conforme'})`:''}.`)},'Salvar',
    '<div class="cb small mute">Ao preencher só a prensa, o fck é calculado: força (t × 9,807 kN) ÷ área do CP. O fck final é o maior resultado aos 28 dias.</div>')};
/* Backup completo: exportar e restaurar (usado na migração para o PocketHost) */
XA.backupExp=()=>{const o={app:'erp-concreteira',v:6,em:new Date().toISOString()};Object.keys(COLS).forEach(k=>o[k]=S[k]||[]);
  baixar(`erp-backup-${today().replace(/-/g,'')}.json`,JSON.stringify(o));toast('Backup gerado com '+Object.keys(COLS).reduce((s,k)=>s+(S[k]||[]).length,0)+' registros.')};
document.addEventListener('change',async e=>{if(e.target.id!=='backupFile'||!e.target.files[0])return;let o;try{o=JSON.parse(await e.target.files[0].text())}catch(x){toast('Arquivo inválido.');return}
  if(o?.app!=='erp-concreteira'){toast('Este arquivo não é um backup do ERP.');return}const n=Object.keys(COLS).reduce((s,k)=>s+(o[k]||[]).length,0);e.target.value='';
  confirmar(`Restaurar ${n} registros do backup de ${fmtEm(o.em)}? Registros com o mesmo código são substituídos; os outros continuam.`,()=>{
    Object.keys(COLS).forEach(k=>(o[k]||[]).forEach(r=>{const i=(S[k]=S[k]||[]).findIndex(x=>x.id===r.id);if(i>=0)Object.assign(S[k][i],r);else S[k].push(k==='ins'?{est:0,min:0,preco:0,...r}:r)}));toast(`${n} registros restaurados.`)},'Restaurar')});


/* Importação com prévia: novos × existentes × possíveis duplicidades (documento + vencimento + valor) */
const dupKey=t=>`${String(t.num||'').replace(/\D/g,'').replace(/^0+/,'')}|${t.parc||'1/1'}|${t.venc}|${Math.round((+t.valor||0)*100)}|${t.tp||''}`;
document.addEventListener('change',async e=>{if(e.target.id!=='importFile'||!e.target.files[0])return;let o;try{o=JSON.parse(await e.target.files[0].text())}catch(x){toast('Arquivo inválido.');return}e.target.value='';
  if(o?.app!=='erp-concreteira'){toast('Formato não reconhecido (esperado arquivo de lançamentos do ERP).');return}
  const lin=[],plano={};Object.entries(COLS).forEach(([k,col])=>{const L=o[k]||[];if(!L.length)return;const ex=S[k]||[],ids=new Set(ex.map(x=>x.id));
    const fin=k==='rec'||k==='pag';const ks=fin?new Set(ex.map(dupKey)):null;const novos=[],exist=[],dup=[];
    L.forEach(r=>{if(ids.has(r.id))exist.push(r);else if(fin&&ks.has(dupKey(r)))dup.push(r);else novos.push(r)});plano[k]={novos,exist,dup};
    const sv=a=>fin?' · '+brl(a.reduce((s,t)=>s+(+t.valor||0),0)):'';
    lin.push(`<tr><td><b>${esc(col)}</b></td><td class="n">${L.length}</td><td class="n" style="color:var(--ok,#1a7f37)">${novos.length}${sv(novos)}</td><td class="n">${exist.length}</td><td class="n" style="color:var(--bad,#c00)">${dup.length}${sv(dup)}</td></tr>`)});
  if(!lin.length)return toast('O arquivo não tem lançamentos.');
  const dups=Object.values(plano).flatMap(x=>x.dup).slice(0,15);
  form('Importar lançamentos · prévia',[{k:'modo',l:'Registros que já existem (mesmo código)',opts:[['manter','Manter como estão no ERP (só importa os novos)'],['atualizar','Atualizar com os dados do arquivo']],v:'manter',blank:false,w:1},
    {k:'dup',l:'Possíveis duplicidades (mesmo documento, parcela, vencimento e valor com outro código)',opts:[['pular','Não importar'],['importar','Importar mesmo assim']],v:'pular',blank:false,w:1}],d=>{
    let n=0;Object.entries(plano).forEach(([k,p])=>{S[k]=S[k]||[];p.novos.forEach(r=>{S[k].push(k==='ins'?{est:0,min:0,preco:0,...r}:r);n++});if(d.dup==='importar')p.dup.forEach(r=>{S[k].push(r);n++});
      if(d.modo==='atualizar')p.exist.forEach(r=>{const x=S[k].find(y=>y.id===r.id);if(x){Object.assign(x,r);n++}})});toast(`${n} registro(s) importado(s)/atualizado(s).`)},'Importar',
    `<div class="cb"><div class="small mute">Arquivo de ${fmtEm(o.em)}. Nada foi gravado ainda.</div><table style="margin-top:8px"><thead><tr><th>Cadastro</th><th class="n">No arquivo</th><th class="n">Novos</th><th class="n">Já existem</th><th class="n">Possível duplicidade</th></tr></thead><tbody>${lin.join('')}</tbody></table>
    ${dups.length?`<div class="small mute" style="margin:10px 0 4px">POSSÍVEIS DUPLICIDADES (primeiras ${dups.length})</div><table><tbody>${dups.map(t=>`<tr><td>${esc(empN(t.emp))}</td><td>${esc(t.num)} ${esc(t.parc||'')}</td><td>${br(t.venc)}</td><td class="n">${fmt(t.valor)}</td></tr>`).join('')}</tbody></table>`:''}</div>`)});
XA.serieCfg=()=>{const c=S.tab.find(x=>x.id==='cfg-geral')||{};form('Numeração própria do ERP',[{k:'serie',l:'Série/prefixo dos pedidos, remessas e faturas criados no ERP',v:c.serie==null?'E':c.serie,ph:'E'}],d=>{let o=S.tab.find(x=>x.id==='cfg-geral');if(!o){o={id:'cfg-geral',lista:'cfg',nome:'Configurações gerais'};S.tab.push(o)}o.serie=String(d.serie||'').trim().toUpperCase();
  toast(o.serie?`Novos documentos: pedido ${o.serie}00001/${String(new Date().getFullYear()).slice(2)}, remessa REC ${o.serie}00001, fatura FAT ${o.serie}00001.`:'Sem série: continua a sequência numérica (use só quando o SIGA não for mais usado).')},'Salvar',
  '<div class="cb small mute">Enquanto o SIGA estiver em uso, a série evita que um número criado no ERP seja igual a um número do SIGA. Deixe vazio para continuar a sequência numérica.</div>')};
/* marca da empresa no menu lateral e no título da aba */
function marca(){const x=S.tab.find(y=>y.id==='cfg-empresa'),el=document.querySelector('nav .logo');if(!el)return;const nm=x?.fant||x?.nome||'',k=(x?.logo||'')+'|'+nm;if(el.dataset.k===k)return;el.dataset.k=k;
  el.innerHTML=x?.logo?`<img src="${x.logo}" alt="${esc(nm)}" style="max-height:40px;max-width:180px;border-radius:3px;background:#fff">`:nm?`${esc(nm.length>14?nm.slice(0,14):nm)}<small>ERP concreto</small>`:'USINA<small>ERP concreto</small>';
  if(nm)document.title=nm+' · ERP Concreteira';try{if(x?.logo)localStorage.setItem('erp.logo',x.logo)}catch(e){}}

/* ---------- Assistente de IA (orientação de uso) ---------- */
const ASSIST_URL='https://saovgdnepweivuzzsvqr.supabase.co/functions/v1/erp-assistente';let ASSIST=[];
const ASSIST_SUG=['Como lanço um pedido de concreto?','Como o balanceiro gera a remessa?','Como faturo as OS de um cliente?','Como dou baixa num título?','Como lanço uma compra parcelada 14/21?','Como vejo o relatório por centro de custo?'];
function assistUI(){let b=document.getElementById('assistBtn');if(b){b.onclick=assistAbrir;return}b=document.createElement('button');b.id='assistBtn';b.type='button';b.title='Path, o assistente: tire dúvidas de como usar o ERP';
  b.style.cssText='position:fixed;right:18px;bottom:18px;z-index:60;border:0;border-radius:24px;padding:12px 16px;background:var(--acc,#1f6f43);color:#fff;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';b.textContent='💬 Path';
  b.onclick=assistAbrir;document.body.appendChild(b)}
function assistMsgs(){return ASSIST.map(m=>`<div style="margin:6px 0;display:flex;justify-content:${m.role==='user'?'flex-end':'flex-start'}"><div style="max-width:85%;white-space:pre-wrap;padding:8px 10px;border-radius:10px;background:${m.role==='user'?'var(--acc,#1f6f43)':'#f1f3f5'};color:${m.role==='user'?'#fff':'#111'}">${esc(m.content).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|\n)#{1,4} ?(.+)/g,'$1<b>$2</b>')}</div></div>`).join('')||`<div class="small mute">Olá! Eu sou o Path. Pergunte como fazer qualquer coisa no ERP. Exemplos:</div>${ASSIST_SUG.map(q=>`<button type="button" class="btn" style="margin:4px 4px 0 0" data-act="assistSug" data-id="${esc(q)}">${esc(q)}</button>`).join('')}`}
function assistAbrir(){dlg.dataset.conf='';dlg.innerHTML=`<h3>Path · assistente do ERP</h3><div class="cb"><div id="assistLog" style="max-height:50vh;overflow:auto">${assistMsgs()}</div>
  <div style="display:flex;gap:6px;margin-top:10px"><input id="assistIn" placeholder="Escreva sua dúvida…" style="flex:1" autocomplete="off"><button type="button" class="btn p" data-act="assistEnviar">Enviar</button></div>
  <div class="small mute" style="margin-top:6px">O Path orienta o uso do sistema; ele não vê nem altera os seus dados.</div></div><div class="acts"><button type="button" class="btn" data-act="assistLimpar">Nova conversa</button><button type="button" class="btn" data-act="close">Fechar</button></div>`;
  onSave=null;ov.classList.add('on');const i=document.getElementById('assistIn');i.focus();i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();XA.assistEnviar()}}}
XA.assistSug=(b,id)=>{const i=document.getElementById('assistIn');if(i){i.value=id;XA.assistEnviar()}};
XA.assistLimpar=()=>{ASSIST=[];assistAbrir()};
XA.assistEnviar=async()=>{const i=document.getElementById('assistIn'),q=(i?.value||'').trim();if(!q)return;i.value='';ASSIST.push({role:'user',content:q});const log=document.getElementById('assistLog');
  const draw=()=>{const l=document.getElementById('assistLog');if(l){l.innerHTML=assistMsgs();l.scrollTop=l.scrollHeight}};draw();log&&(log.innerHTML+='<div class="small mute" id="assistWait">Pensando…</div>');
  let tok='';try{tok=JSON.parse(localStorage.getItem('erp.auth')||'{}').token||''}catch(e){}
  const tela=(document.querySelector('#tabs a.on')?.textContent||cur)+' ('+cur+')';
  try{const r=await fetch(ASSIST_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:tok,tela,nome:USRINFO?.name||'',messages:ASSIST.filter(m=>!String(m.content).startsWith('⚠'))})});const j=await r.json().catch(()=>({}));
    ASSIST.push({role:'assistant',content:j.texto||('⚠ '+(j.erro||'Não foi possível falar com o Path agora.'))})}
  catch(e){ASSIST.push({role:'assistant',content:'⚠ Sem conexão com o Path agora.'})}
  draw()};
setTimeout(assistUI,1500);
XA.empCnpjLote=empCnpjLote;
