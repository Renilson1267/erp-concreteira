/* ---------- Proposta comercial / orçamento para o cliente ---------- */
const ORC_OBS=`1. Preços válidos para descarga em horário comercial (segunda a sexta, 7h às 17h; sábado, 7h às 11h). Fora desse horário, consultar.
2. Programação da concretagem com no mínimo 24 horas de antecedência, confirmando volume, horário e acesso.
3. A obra deve garantir acesso livre e seguro para o caminhão betoneira e para a bomba até o ponto de descarga.
4. Tempo de descarga incluído: 30 minutos por caminhão. O excedente poderá ser cobrado.
5. Carga mínima por caminhão de 3 m³; volumes menores podem ter cobrança de m³ faltante.
6. Água adicionada na obra, por solicitação do cliente, altera a resistência do concreto e é registrada na nota de remessa.
7. Corpos de prova moldados e rompidos pelo laboratório da usina, conforme NBR 5738 e NBR 5739; laudos disponíveis ao cliente.`;
const orcCfg=()=>S.tab.find(x=>x.id==='cfg-orcamento')||{};
function orcDados(p){const t=trc(p.tr),c=emp(p.cli),o=S.obras.find(x=>x.id===p.obraId),E=dadosEmpresa(),cfg=orcCfg();
  const itens=[{desc:`Concreto usinado ${t?.cod||''}`,esp:t?`Fck ${fmt0(t.fck)} MPa · slump ${t.slump||''}${t.ref?' · '+t.ref:''}`:'',qtd:p.vol,un:'m³',pu:p.preco,tot:r2(p.vol*p.preco)}];
  (p.conc||[]).forEach(c=>{const ct=trc(c.tr);if(c.vol>0)itens.push({desc:`Concreto usinado ${ct?.cod||''}`,esp:ct?`Fck ${fmt0(ct.fck)} MPa · slump ${ct.slump||''}${ct.ref?' · '+ct.ref:''}`:'',qtd:c.vol,un:'m³',pu:c.preco,tot:r2(c.vol*c.preco)})});
  if(p.bomba?.valor)itens.push({desc:`Serviço de bombeamento – ${p.bomba.tipo||'bomba'}`,esp:p.bomba.volMin?`volume mínimo ${fmt0(p.bomba.volMin)} m³`:'',qtd:1,un:'serv.',pu:p.bomba.valor,tot:p.bomba.valor});
  (p.itens||[]).forEach(i=>{const s=S.tab.find(x=>x.id===i.s);itens.push({desc:s?.nome||i.desc||'Serviço',esp:'',qtd:i.qtd,un:s?.un||'un',pu:i.preco,tot:r2((i.qtd||0)*(i.preco||0))})});
  const comp=t?S.ins.filter(i=>(t[i.id]||0)>0).map(i=>({nome:i.nome,un:i.un,qm3:t[i.id],qtot:t[i.id]*p.vol,pu:i.preco||0,vm3:r2(t[i.id]*(i.preco||0)),vtot:r2(t[i.id]*(i.preco||0)*p.vol)})):[];
  return {t,c,o,E,cfg,itens,comp,total:r2(itens.reduce((s,x)=>s+x.tot,0))}}
const ORCCSS=`.orc{font:12px/1.45 Roboto,Arial,sans-serif;color:#222;background:#fff;max-width:780px;margin:0 auto;padding:28px 32px}
.orc h1{font-size:20px;margin:0;color:#2b2e31;letter-spacing:.5px}.orc h2{font-size:12px;text-transform:uppercase;letter-spacing:.6px;color:#43a047;margin:18px 0 6px;border-bottom:2px solid #43a047;padding-bottom:3px}
.orc .top{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;border-bottom:3px solid #2b2e31;padding-bottom:12px}.orc .top img{max-height:64px;max-width:170px}
.orc .emp{font-size:11px;color:#555}.orc .num{text-align:right}.orc .num b{display:block;font-size:16px;color:#2b2e31}.orc .num span{display:block;font-size:11px;color:#555}
.orc .grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}.orc .grid div{font-size:12px}.orc .grid i{font-style:normal;color:#777;font-size:10px;text-transform:uppercase;display:block}
.orc table{width:100%;border-collapse:collapse;font-size:12px}.orc th{background:#2b2e31;color:#fff;text-align:left;padding:6px 8px;font-weight:500;font-size:11px}.orc td{padding:6px 8px;border-bottom:1px solid #ddd;vertical-align:top}
.orc td.n,.orc th.n{text-align:right;white-space:nowrap}.orc tr.tot td{border-top:2px solid #2b2e31;border-bottom:0;font-weight:700;font-size:14px}.orc .esp{color:#666;font-size:11px}
.orc .comp th{background:#eef5ee;color:#2b2e31}.orc .obs{white-space:pre-wrap;font-size:11px;color:#333}.orc .cond{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.orc .cond div{background:#f5f6f6;border-radius:4px;padding:8px}.orc .cond i{font-style:normal;color:#777;font-size:10px;text-transform:uppercase;display:block}
.orc .fim{break-inside:avoid;page-break-inside:avoid}.orc .ass{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:34px;text-align:center;font-size:11px}.orc .ass div{border-top:1px solid #333;padding-top:4px}
.orc .rod{margin-top:22px;font-size:10px;color:#888;text-align:center;border-top:1px solid #ddd;padding-top:6px}
@media print{.orc{padding:0;max-width:none}@page{size:A4;margin:14mm}}`;
function orcHTML(p,op){const d=orcDados(p),{t,c,o,E}=d,emi=today(),val=addD(emi,num(op.validade)||7),vend=S.vend.find(v=>v.id===p.vend);
  const end=o?[o.rua,o.num,o.bairro].filter(Boolean).join(', '):p.end,cid=o?.cidade||p.cidade,uf=o?.uf||p.uf;
  return `<div class="orc"><div class="top"><div style="display:flex;gap:14px;align-items:center">${E.logo?`<img src="${esc(E.logo)}" alt="">`:''}<div><h1>${esc(E.nome)}</h1><div class="emp">${E.doc?'CNPJ '+esc(E.doc)+' · ':''}${esc([E.end,E.cidade&&E.cidade+(E.uf?'/'+E.uf:'')].filter(Boolean).join(' · '))}${E.fone?'<br>'+esc(E.fone):''}</div></div></div>
  <div class="num"><b>PROPOSTA COMERCIAL</b><span>Nº ${esc(p.id)}</span><span>Emissão: ${br(emi)}</span><span>Válida até: <b style="display:inline;font-size:12px">${br(val)}</b></span></div></div>
  <h2>Cliente e obra</h2><div class="grid"><div><i>Cliente</i>${esc(c?.nome||empN(p.cli))}</div><div><i>CNPJ / CPF</i>${esc(c?.doc||'—')}</div>
  <div><i>Contato</i>${esc(p.contato||c?.contato||'—')}${c?.fone?' · '+esc(c.fone):''}</div><div><i>E-mail</i>${esc(c?.email||'—')}</div>
  <div><i>Obra</i>${esc(o&&p.obra&&!norm(p.obra).includes(norm(o.nome))?o.nome+' – '+p.obra:(p.obra||o?.nome||'—'))}</div><div><i>Endereço de entrega</i>${esc([end,cid&&cid+(uf?'/'+uf:'')].filter(Boolean).join(' – ')||'—')}</div>
  <div><i>Data prevista</i>${p.data?br(p.data):'a programar'}${p.hora?' · '+esc(p.hora):''}</div><div><i>Vendedor</i>${esc(vend?.nome||'—')}</div></div>
  <h2>Itens da proposta</h2><table><thead><tr><th>#</th><th>Descrição</th><th class="n">Qtd</th><th>Un.</th><th class="n">R$ unitário</th><th class="n">R$ total</th></tr></thead><tbody>
  ${d.itens.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.desc)}${op.espec&&x.esp?`<div class="esp">${esc(x.esp)}</div>`:''}</td><td class="n">${fmt0(x.qtd)}</td><td>${esc(x.un)}</td><td class="n">${fmt(x.pu)}</td><td class="n">${fmt(x.tot)}</td></tr>`).join('')}
  <tr class="tot"><td colspan="5">VALOR TOTAL DA PROPOSTA</td><td class="n">${brl(d.total)}</td></tr></tbody></table>
  ${op.comp&&d.comp.length?`<h2>Composição do traço${op.valores?' e valores dos insumos':''}</h2><table class="comp"><thead><tr><th>Insumo</th><th class="n">Por m³</th><th class="n">Total (${fmt0(p.vol)} m³)</th>${op.valores?'<th class="n">R$ unitário</th><th class="n">R$ por m³</th><th class="n">R$ total</th>':''}</tr></thead><tbody>
   ${d.comp.map(x=>`<tr><td>${esc(x.nome)}</td><td class="n">${fmt0(x.qm3,2)} ${esc(x.un)}</td><td class="n">${fmt0(x.qtot,1)} ${esc(x.un)}</td>${op.valores?`<td class="n">${fmt(x.pu)}</td><td class="n">${fmt(x.vm3)}</td><td class="n">${fmt(x.vtot)}</td>`:''}</tr>`).join('')}
   ${op.valores?`<tr class="tot"><td colspan="4" style="font-size:12px">Total dos insumos</td><td class="n" style="font-size:12px">${fmt(d.comp.reduce((s,x)=>s+x.vm3,0))}</td><td class="n" style="font-size:12px">${fmt(d.comp.reduce((s,x)=>s+x.vtot,0))}</td></tr>`:''}</tbody></table>
   <div class="esp" style="margin-top:4px">Quantidades de referência por m³ de concreto, em material seco. A dosagem final é ajustada pela umidade dos agregados no carregamento.</div>`:''}
  <h2>Condições comerciais</h2><div class="cond"><div><i>Pagamento</i>${esc(tabN(p.cond)||'a combinar')}</div><div><i>Forma</i>${esc(p.forma||'—')}</div><div><i>Frete</i>${esc(p.frete||'Entrega (CIF)')}</div>
   <div><i>Faturamento</i>${esc(p.fat||'Nota Fiscal')}</div><div><i>Validade</i>${fmt0(num(op.validade)||7,0)} dias (até ${br(val)})</div><div><i>Volume</i>${fmt0(p.vol+(p.conc||[]).reduce((s,c)=>s+(c.vol||0),0))} m³${p.int?` · cargas a cada ${p.int} min`:''}</div></div>
  ${op.obs?`<h2>Observações</h2><div class="obs">${esc(op.obs)}</div>`:''}
  <div class="fim"><div class="ass"><div>${esc(c?.nome||empN(p.cli))}<br>De acordo – data: ____/____/______</div><div>${esc(E.nome)}<br>${esc(vend?.nome||'')}</div></div>
  <div class="rod">Proposta gerada em ${fmtEm(new Date().toISOString())} · ${esc(E.nome)}${E.fone?' · '+esc(E.fone):''}</div></div></div>`}
function orcTexto(p,op){const d=orcDados(p),E=d.E;
  return [`*${E.nome}*`,`Proposta comercial Nº ${p.id}`,`Cliente: ${d.c?.nome||empN(p.cli)}`,`Obra: ${d.o?.nome||p.obra||''}`,'',...d.itens.map(x=>`• ${x.desc}: ${fmt0(x.qtd)} ${x.un} × ${brl(x.pu)} = ${brl(x.tot)}`),'',`*Total: ${brl(d.total)}*`,
    `Pagamento: ${tabN(p.cond)||'a combinar'} · ${p.forma||''}`,`Validade: ${fmt0(num(op.validade)||7,0)} dias`].join('\n')}
let ORCOP=null;
XA.orcDoc=(b,id)=>{const p=S.ped.find(x=>x.id===id);if(!p)return toast('Salve o orçamento antes de gerar a proposta.');const cfg=orcCfg();
  form(`Proposta para o cliente · ${p.id}`,[{k:'espec',l:'Mostrar especificações técnicas (fck, slump)',t:'check',v:cfg.espec??true},{k:'comp',l:'Mostrar composição do traço (insumos por m³)',t:'check',v:!!p.insumos},
    {k:'valores',l:'Mostrar valores dos insumos (R$)',t:'check',v:p.insumos==='val'},{k:'validade',l:'Validade da proposta (dias)',t:'number',v:cfg.validade??7},{k:'obs',l:'Observações / condições técnicas (deste orçamento)',t:'area',w:1,v:p.obsOrc??cfg.obs??ORC_OBS},{k:'padrao',l:'Usar estas observações como padrão nos próximos orçamentos',t:'check',v:false}],d=>{
    ORCOP={espec:!!d.espec,comp:!!d.comp||!!d.valores,valores:!!d.valores,validade:num(d.validade)||7,obs:d.obs};
    let c=S.tab.find(x=>x.id==='cfg-orcamento');if(!c){c={id:'cfg-orcamento',lista:'cfg',nome:'Proposta'};S.tab.push(c)}Object.assign(c,{espec:ORCOP.espec,validade:ORCOP.validade});if(d.padrao)c.obs=ORCOP.obs;p.obsOrc=ORCOP.obs;save();
    setTimeout(()=>orcVer(p.id),50)},'Ver proposta',
    `<div class="cb small mute">"Valores dos insumos" mostra o custo de cada material: use só quando quiser abrir a composição de preço para o cliente. Os insumos vêm do campo "Insumos no orçamento e na OS" do pedido (padrão: não incluir).</div>`)};
function orcVer(id){const p=S.ped.find(x=>x.id===id),op=ORCOP,c=emp(p.cli),fone=dig(c?.fone||'');
  dlg.innerHTML=`<h3>Proposta ${esc(p.id)} · ${esc(empN(p.cli))}</h3><div class="cb" style="background:#e9ebec;overflow:auto;max-height:62vh;padding:12px"><style>${ORCCSS}</style><div style="box-shadow:0 1px 6px rgba(0,0,0,.2)">${orcHTML(p,op)}</div></div>
  <div class="acts"><button type="button" class="btn" data-act="close">Fechar</button><button type="button" class="btn" data-act="orcDoc" data-id="${esc(p.id)}">Opções</button><button type="button" class="btn" data-act="orcZap" data-id="${esc(p.id)}" data-f="${esc(fone)}">WhatsApp</button><button type="button" class="btn" data-act="orcBaixar" data-id="${esc(p.id)}">Baixar</button><button type="button" class="btn p" data-act="orcPrint" data-id="${esc(p.id)}">${I('M6 9V2h12v7M6 18H4v-7h16v7h-2M6 14h12v8H6z')}Imprimir / PDF</button></div>`;
  onSave=null;ov.classList.add('on')}
XA.orcPrint=async(b,id)=>{const p=S.ped.find(x=>x.id===id),h=orcHTML(p,ORCOP);
  if(DESK?.window?.print||window.__BUILD){let pa=document.getElementById('printarea');if(!pa){pa=document.createElement('div');pa.id='printarea';document.body.appendChild(pa)}
    pa.innerHTML=`<style>${ORCCSS}@media print{body>*:not(#printarea){display:none!important}#printarea{display:block!important}}#printarea{display:none}</style>${h}`;
    try{if(DESK?.window?.print)await DESK.window.print();else window.print();return}catch(e){}finally{setTimeout(()=>{pa.innerHTML=''},1500)}}
  XA.orcBaixar(b,id)};
XA.orcBaixar=(b,id)=>{const p=S.ped.find(x=>x.id===id);baixar(`Proposta ${p.id.replace(/\W+/g,'-')} ${(empN(p.cli)||'').replace(/[^\w\s-]/g,'').trim()}.html`,`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Proposta ${esc(p.id)}</title><style>body{margin:0;background:#fff}${ORCCSS}</style></head><body onload="print()">${orcHTML(p,ORCOP)}</body></html>`)};
XA.orcZap=(b,id)=>{const p=S.ped.find(x=>x.id===id),txt=orcTexto(p,ORCOP),f=b.dataset.f;copiar(txt,'Resumo copiado. Anexe o PDF da proposta na conversa.');
  const n=f?(f.length<=11?'55'+f:f):'';try{window.open(`https://wa.me/${n}?text=${encodeURIComponent(txt)}`,'_blank','noopener')}catch(e){}};

XA.fechPrint=async()=>{const h=window.__FECHC?fechCompHTML(window.__FECHC,window.__FECHG||{}):fechHTML(window.__FECH);let pa=document.getElementById('printarea');if(!pa){pa=document.createElement('div');pa.id='printarea';document.body.appendChild(pa)}
  pa.innerHTML=`<style>${FECHCSS}@media print{body>*:not(#printarea){display:none!important}#printarea{display:block!important}}#printarea{display:none}</style>${h}`;
  try{if(DESK?.window?.print)await DESK.window.print();else window.print()}catch(e){}finally{setTimeout(()=>{pa.innerHTML=''},1500)}};

/* botão Ações do Fechamento: ajustar o valor de uma linha no período mostrado, com motivo (fica gravado e marcado na folha) */
XA.fechAcoes=()=>{const D=window.__FECH;if(!D){toast('Abra o fechamento primeiro.');return}const a=D.a,b=D.b,aj=fechAjustes(a,b);
  const nomes=[...new Set([...FECH_ITENS,...D.linhas.map(x=>x.nome)])];const cur=n=>D.linhas.find(x=>fechKey(x.nome)===fechKey(n))||{v:0,r:0};
  const lista=aj.length?`<div class="cb small"><b>Ajustes de ${br(a)} a ${br(b)}</b>${aj.map(j=>`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:6px"><span>${esc(j.linha)}: R$ ${fmt(+j.valor||0)}${j.col==='v'?' (só valores)':j.col==='r'?' (só despesa real)':''} · ${esc(j.motivo)} · ${esc(j.por||'')}</span><button type="button" class="btn" data-act="fechAjRem" data-id="${esc(j.id)}">Remover</button></div>`).join('')}</div>`:'';
  form(`Ações · ajustar valor de uma linha (${br(a)} a ${br(b)})`,[
    {k:'linha',l:'Linha',opts:nomes.map(n=>{const c=cur(n);return [n,`${n} (hoje: R$ ${fmt(c.v)} / R$ ${fmt(c.r)})`]}),req:1,w:1},
    {k:'col',l:'Coluna',opts:[['vr','Valores e despesa real'],['v','Só valores'],['r','Só despesa real']],v:'vr',blank:false},
    {k:'valor',l:'Novo valor (R$)',t:'number',req:1},{k:'motivo',l:'Motivo do ajuste',req:1,w:1}],d=>{
      const v=num(d.valor);if(isNaN(v)){toast('Digite o novo valor.');return false}if(!String(d.motivo||'').trim()){toast('Escreva o motivo do ajuste.');return false}
      let o=aj.find(j=>fechKey(j.linha)===fechKey(d.linha)&&j.col===d.col);if(!o){o={id:'fechaj-'+Date.now().toString(36),lista:'fechaj',nome:'Ajuste do fechamento',a,b};S.tab.push(o)}
      Object.assign(o,{linha:d.linha,col:d.col,valor:r2(v),motivo:String(d.motivo).trim(),...carimbo()});toast('Ajuste salvo. A linha aparece como ajustada na folha.')},'Salvar ajuste',lista)};
XA.fechAjRem=(b,id)=>{const j=(S.tab||[]).find(x=>x.id===id&&x.lista==='fechaj');if(!j)return;if(!confirm(`Remover o ajuste de ${j.linha} (R$ ${fmt(+j.valor||0)})?`))return;del('tab',id);close();render();toast('Ajuste removido.')};
XA.comBase=(b,id)=>{if(!['emissao','recebimento'].includes(id))return;let c=S.tab.find(t=>t.id==='cfg-comissao');if(!c){c={id:'cfg-comissao',lista:'cfg',nome:'Comissão'};S.tab.push(c)}c.base=id;Object.assign(c,carimbo());if(window.__GRUPO)window.__GRUPO.v=null;save();render();toast(id==='emissao'?'Comissão pelas faturas emitidas no mês.':'Comissão pelos valores recebidos no mês.')};

XA.acNovo=()=>acForm();
XA.acEd=(b,id)=>{const x=acLista().find(y=>y.id===id);if(x)acForm(x)};
XA.acRem=()=>{const ids=selRows();if(!ids.length){toast('Selecione os abatimentos.');return}if(!confirm(`Apagar ${ids.length} abatimento(s)?`))return;S.ac=(S.ac||[]).filter(x=>!ids.includes(x.id));save();render()};
XA.fcPrint=async()=>{if(!window.__FC)return;let pa=document.getElementById('printarea');if(!pa){pa=document.createElement('div');pa.id='printarea';document.body.appendChild(pa)}
  pa.innerHTML=`<style>${FCCSS}@media print{body>*:not(#printarea){display:none!important}#printarea{display:block!important}}#printarea{display:none}</style>${fcHTML(window.__FC)}`;
  try{if(DESK?.window?.print)await DESK.window.print();else window.print()}catch(e){}finally{setTimeout(()=>{pa.innerHTML=''},1500)}};

/* volume a faturar diferente do que saiu (ex.: cliente pediu 8,5 e saiu 9) */
XA.remVolFat=(b,id)=>{const r=remList().find(x=>x.id===id);if(!r||r.c.fat)return;form(`Volume a faturar · ${r.id}`,[{k:'vf',l:`Volume a faturar (m³) · saiu ${fmt0(r.c.vol,2)} m³ · pedido ${fmt0(r.p.vol,2)} m³`,t:'number',v:vFat(r.c),req:1}],d=>{const v=+String(d.vf).replace(',','.');if(!(v>0)){toast('Informe o volume.');return false}r.c.volFat=Math.abs(v-(+r.c.vol||0))<0.001?null:v;r.c.volFatPor=carimbo()})};
