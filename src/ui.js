/* ---------- casca: módulos, abas, listas, formulários ---------- */
const toastEl=document.getElementById('toast');let tt;
const toast=m=>{toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),3200)};
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
const IC={inicio:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',empresas:'M3 21V7l7-4v18M10 21h11V10l-11-3M14 13h3M14 17h3M6 9h1M6 13h1M6 17h1',comercial:'M3 7h18v13H3zM8 7V4h8v3',compras:'M3 4h2l2.5 11h11L21 7H6.5M9 20a1 1 0 100-2 1 1 0 000 2zm9 0a1 1 0 100-2 1 1 0 000 2z',producao:'M4 6l6 6-6 6M12 6l6 6-6 6',laboratorio:'M9 3v6L4 19a2 2 0 002 2h12a2 2 0 002-2L15 9V3M8 3h8',faturamento:'M4 6h16M4 12h10M4 18h16',pagar:'M4 4h16v16H4zM8 9h8M8 13h5',receber:'M12 2a10 10 0 100 20 10 10 0 000-20zM12 6v12M9 9h4.5a2 2 0 010 4H10a2 2 0 000 4h5',indicadores:'M5 20V10M12 20V4M19 20v-7',produtos:'M4 7h16v13H4zM4 7l2-4h12l2 4',frota:'M2 7h11v9H2zm11 3h4l4 4v2h-8M6 19a2 2 0 100-4 2 2 0 000 4zm11 0a2 2 0 100-4 2 2 0 000 4z'};
const FIN=[['formas','Formas de pagamento'],['condicoes','Condições'],['bancos','Bancos'],['plano','Plano de contas'],['centros','Centros de custo']];
const MODS=[
 ['inicio','Início',[['inicio','Início']]],
 ['empresas','Cadastros',[['empresas','Empresas'],['vendedores','Vendedores'],['motoristas','Funcionários'],...FIN,['importar','Importar']]],
 ['comercial','Comercial',[['comercial','Pedidos'],['orcamentos','Orçamentos'],['aprovacao','Aprovação'],['precos','Tabela de preços']]],
 ['compras','Compras',[['compras','Compras']]],
 ['producao','Produção',[['producao','Itens a entregar'],['despacho','Acompanhamento'],['calendario','Calendário'],['motorista','App do motorista']]],
 ['laboratorio','Laboratório',[['laboratorio','Corpos de prova']]],
 ['faturamento','Faturamento',[['faturamento','Faturamento']]],
 ['pagar','Contas a pagar',[['pagar','Contas a pagar']]],
 ['receber','Contas a receber',[['receber','Contas a receber'],['acertos','Encontro de contas'],['fechconta','Fechamento de conta']]],
 ['indicadores','Indicadores',[['indicadores','Indicadores'],['dre','DRE gerencial'],['fechamento','Fechamento']]],
 ['produtos','Produtos',[['produtos','Produtos'],['servicos','Serviços']]],
 ['frota','Frota',[['frota','Frota'],['abastecimentos','Abastecimentos']]]];
let cur='inicio',mod='inicio',REC=null,SEL=new Set(),Q={};
const V={},R={};
const seg=(key,opts,val)=>`<div class="seg">${opts.map(([v,l])=>`<button type="button" class="${val===v?'on':''}" data-act="seg" data-k="${key}" data-id="${v}">${l}</button>`).join('')}</div>`;
const q=(k,d)=>Q[cur+'.'+k]??d;
const chip=s=>{const c={'Inválida':'var(--bad)','Aberto':'var(--warn)','Parcial':'var(--blue)','Baixada':'var(--ok)','Vencido':'var(--bad)','Fechado':'var(--ok)','Cancelado':'var(--bad)','Ativo':'var(--ok)','Inativo':'var(--mute)','Cadastrada':'var(--warn)','Faturada':'var(--ok)','Pedido':'var(--warn)','Recebido':'var(--ok)','Disponível':'var(--ok)','Em rota':'var(--blue)','Manutenção':'var(--bad)','Conforme':'var(--ok)','Não conforme':'var(--bad)','Pendente':'var(--mute)','Romper hoje':'var(--warn)','Atrasado':'var(--bad)','Orçamento':'var(--blue)','Inativo':'var(--mute)','Aguardando aprovação':'var(--warn)','Aprovado':'var(--ok)','Reprovado':'var(--bad)'}[s]||SC[s]||'var(--mute)';return `<span class="chip" style="--c:${c}">${esc(s)}</span>`};
/* lista no padrão do sistema: barra de ações, busca, filtros, tabela com seleção */
/* filtro de período: mês anterior, mês atual, data (de/até) */
const mesIni=off=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off);return ymd(d)};
const mesFim=off=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off+1);d.setDate(0);return ymd(d)};
function perFaixa(def='',da,db){const k=q('per',def);if(k==='ant')return [mesIni(-1),mesFim(-1),k];if(k==='atual')return [mesIni(0),mesFim(0),k];if(k==='data')return [q('pa',da??mesIni(0)),q('pb',db??today()),k];return [null,null,k]}
function perUI(def='',todos=true,da,db){const [a,b,k]=perFaixa(def,da,db);return seg('per',[...(todos?[['','Todos']]:[]),['ant','Mês anterior'],['atual','Mês atual'],['data','Data']],k)+(k==='data'?`<label class="small mute">De <input type="date" class="btn" data-q="pa" value="${a}"></label><label class="small mute">até <input type="date" class="btn" data-q="pb" value="${b}"></label>`:'')}
function list({acts='',filters='',cols,rows,open,sel=true,empty='Nenhum registro.',key=r=>r.id,foot='',per=null}){
  if(per){const [pa,pb]=perFaixa('');if(pa)rows=rows.filter(r=>{const d=String(per(r)||'').slice(0,10);return d&&d>=pa&&d<=pb});filters=perUI('')+filters}
  const todas=cols.map(c=>String(c.h).replace(/<[^>]*>/g,'').trim()).filter(Boolean);try{const oc=colOcultas();if(oc.size)cols=cols.filter(c=>!oc.has(String(c.h).replace(/<[^>]*>/g,'').trim()))}catch(e){}
  const s=q('s','').toLowerCase(),f=s?rows.filter(r=>cols.map(c=>c.t?c.t(r):'').join(' ').toLowerCase().includes(s)):rows;
  const lim=q('lim',50),shown=f.slice(0,lim);
  return `<div class="bar1">${acts}</div><div class="card"><div class="lbar"><label class="srch">${I('M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3')}<input type="search" data-q="s" value="${esc(q('s',''))}" placeholder="Pesquisar" aria-label="Pesquisar"></label><div class="bar1" style="margin:0">${filters}${todas.length>2?`<button type="button" class="btn" data-act="colunas" data-h="${esc(JSON.stringify(todas))}" title="Escolher colunas">${I('M4 6h16M4 12h16M4 18h16')}Colunas</button>`:''}</div></div>
  <div class="scroll"><table class="stack"><thead><tr>${sel?`<th class="ck"><input type="checkbox" data-act="selall" aria-label="Selecionar todos"></th>`:''}${cols.map(c=>`<th class="${c.n?'n':''}">${c.h}</th>`).join('')}</tr></thead><tbody>
  ${shown.map(r=>{const k=key(r);return `<tr class="rw ${SEL.has(k)?'sel':''}" ${open?`data-act="${open}" data-id="${esc(k)}"`:''}>${sel?`<td class="ck"><input type="checkbox" data-act="sel" data-id="${esc(k)}" ${SEL.has(k)?'checked':''} aria-label="Selecionar"></td>`:''}${cols.map(c=>`<td class="${c.n?'n':''}">${c.f(r)}</td>`).join('')}</tr>`}).join('')||`<tr><td colspan="${cols.length+1}" class="empty">${empty}</td></tr>`}
  </tbody></table></div><div class="lfoot">${typeof foot==='function'?foot(f):foot}${f.length>lim?`<button class="btn" data-act="mais">Mostrar mais</button>`:''}<span>${shown.length}/${f.length} registros</span></div></div>`;
}
/* campos de ficha */
function fld(l,k,v,o={}){
  const id='f_'+k.replace(/\W/g,'_');
  let inp;
  if(o.t==='check')return `<label class="swl ${o.w?'w':''}"><input type="checkbox" name="${k}" value="1" ${v?'checked':''}><span>${l}</span></label>`;
  if(o.ro)return `<div class="fv ${o.w?'w':''}"><span>${l}</span><b>${o.html??esc(v)}</b></div>`;
  if(o.opts)inp=`<select id="${id}" name="${k}" ${o.req?'required':''}>${o.blank!==false?'<option value=""></option>':''}${o.opts.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(v??'')?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
  else if(o.t==='area')inp=`<textarea id="${id}" name="${k}" rows="2">${esc(v)}</textarea>`;
  else inp=`<input id="${id}" name="${k}" type="${o.t||'text'}" value="${esc(v??'')}" ${o.t==='number'?'step="any" inputmode="decimal"':''} ${o.req?'required':''} ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.list?`list="${o.list}"`:''} ${o.data||''}>`;
  if(o.btn)inp=`<div class="inl">${inp}<button type="button" class="ib2" data-act="${o.btn}" aria-label="${o.btnl||'Buscar'}">${I(o.ico||'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3')}</button></div>`;
  return `<label class="${o.w?'w':''}" for="${id}"><span>${l}${o.req?' *':''}</span>${inp}${o.msg!==undefined?`<div class="msg" id="m_${k}">${o.msg}</div>`:''}</label>`;
}
const recHead=(t,extra='')=>`<div class="rh"><button type="button" class="ib" data-act="back" aria-label="Voltar">${I('M19 12H5M12 19l-7-7 7-7')}</button><h2>${t}</h2>${extra}</div>`;
const fdata=f=>Object.fromEntries(new FormData(f));
/* diálogo */
const ov=document.getElementById('ov'),dlg=document.getElementById('dlg');let onSave=null;
function form(title,fields,cb,ok='Salvar',extra=''){
  dlg.dataset.conf='form';dlg.innerHTML=`<h3>${esc(title)}</h3><div class="ff">${fields.map(f=>fld(f.l,f.k,f.v,f)).join('')}</div>${extra}<div class="acts"><button type="button" class="btn" data-act="close">Cancelar</button><button class="btn p">${esc(ok)}</button></div>`;
  onSave=cb;ov.classList.add('on');try{parcCampos()}catch(e){}setTimeout(()=>dlg.querySelector('input:not([type=hidden]),select')?.focus(),30);
}
const close=()=>{ov.classList.remove('on');onSave=null;dlg.dataset.conf=''};
function confirmar(msg,cb,ok='Confirmar'){dlg.dataset.conf='1';dlg.innerHTML=`<h3>Confirmar</h3><div class="cb">${msg}</div><div class="acts"><button type="button" class="btn" data-act="close">Voltar</button><button class="btn p">${esc(ok)}</button></div>`;onSave=()=>{cb()};ov.classList.add('on')}
/* campos de parcelamento só aparecem quando valem (Parcelado ou condição de parcela única) */
function parcCampos(){const c=dlg.querySelector('[name=cond]');if(!c)return;const cd=c.value&&c.value!=='__n'?condDias(c.value):[];const on=c.value==='__n'||cd.length<=1;
  ['np','int','p1'].forEach(k=>{const l=dlg.querySelector(`[name=${k}]`)?.closest('label');if(l)l.style.display=on?'':'none'})}
dlg.addEventListener('change',e=>{if(e.target.name==='conta')e.target.dataset.auto='0';if(e.target.name==='cond')parcCampos();if(e.target.name==='cc')ccConta(dlg,e.target.value)});
document.addEventListener('change',e=>{if(e.target.name==='cc'&&e.target.closest('#rf'))ccConta(e.target.closest('#rf'),e.target.value)});
/* centro de custo com conta padrão: preenche a conta se estiver vazia ou se foi preenchida por outro centro de custo */
function ccConta(root,ccNome){const c=tabL('cc').find(x=>x.nome===ccNome),ct=root.querySelector('[name=conta]');if(!ct||!c?.conta)return;
  if(!ct.value||ct.dataset.auto==='1'){ct.value=c.conta;ct.dataset.auto='1';ct.dispatchEvent(new Event('input',{bubbles:true}))}}
/* resumo dos campos para a tela de confirmação */
function rotulo(el){const lb=el.closest('label');const sp=lb?.querySelector('span');if(sp&&sp.textContent.trim())return sp.textContent.replace(/\*/g,'').trim();
  const td=el.closest('td');if(td){const tr=td.closest('tr'),i=[...tr.children].indexOf(td),th=td.closest('table')?.querySelectorAll('thead th')[i];const lin=tr.children[0]?.textContent.trim();return `${lin?lin+' · ':''}${th?.textContent.trim()||''}`.trim()}return el.name}
function valorDe(el){if(el.type==='checkbox')return el.checked?'Sim':'Não';if(el.tagName==='SELECT')return el.selectedIndex>=0?el.options[el.selectedIndex].text:'';if(el.type==='date')return el.value?br(el.value):'';if(el.type==='file')return [...el.files].map(f=>f.name).join(', ');return el.value}
function resumoHTML(els){const ls=els.map(el=>[rotulo(el),valorDe(el)]).filter(([,v])=>String(v).trim()!=='');
  return `<div class="scroll" style="max-height:55vh"><table><tbody>${ls.map(([l,v])=>`<tr><td class="small mute" style="width:42%">${esc(l)}</td><td><b>${esc(v)}</b></td></tr>`).join('')||'<tr><td class="empty">Sem dados preenchidos.</td></tr>'}</tbody></table></div>`}
function camposDe(root){return [...root.querySelectorAll('input[name],select[name],textarea[name],input[type=file]')].filter(el=>el.type!=='hidden'&&!el.closest('#confBox'))}
dlg.addEventListener('submit',e=>{e.preventDefault();const bad=[...dlg.querySelectorAll('[required]')].find(i=>!String(i.value).trim());if(bad){bad.focus();toast('Preencha os campos obrigatórios.');return}
  const conf=dlg.querySelector('#confBox');
  if(dlg.dataset.conf==='form'&&!conf){const tit=dlg.querySelector('h3')?.textContent||'Confirmar';const box=document.createElement('div');box.id='confBox';
    let els=camposDe(dlg),extraP='';const cS=dlg.querySelector('[name=cond]'),vS=dlg.querySelector('[name=valor]');
    if(cS&&vS&&typeof compDias==='function'){const d=fdata(dlg),cd=cS.value&&cS.value!=='__n'?condDias(cS.value):[],usa=cS.value==='__n'||(Math.round(num(d.np))>1&&cd.length<=1);
      if(!usa)els=els.filter(el=>!['np','int','p1'].includes(el.name));const v=num(d.valor);
      if(v>0){const {dias,base}=compDias(d),ps=parcelas(v,dias,base,{});extraP=`<div class="small mute" style="margin:10px 0 4px">PARCELAS QUE SERÃO LANÇADAS</div><table><tbody>${ps.map(p=>`<tr><td>${p.parc}</td><td><b>${br(p.venc)}</b></td><td class="n"><b>${fmt(p.valor)}</b></td></tr>`).join('')}</tbody></table>`}}
    box.innerHTML=`<h3>Confirme: ${esc(tit)}</h3><div class="cb"><div class="small mute" style="margin-bottom:8px">Confira os dados antes de salvar.</div>${resumoHTML(els)}${extraP}</div><div class="acts"><button type="button" class="btn" data-act="confVoltar">Voltar e corrigir</button><button class="btn p">Confirmar e salvar</button></div>`;
    [...dlg.children].forEach(c=>c.style.display='none');dlg.appendChild(box);box.querySelector('.btn.p').focus();return}
  if(conf)conf.remove();[...dlg.children].forEach(c=>c.style.display='');
  const d=fdata(dlg);if(onSave&&onSave(d)!==false){close();save();render()}});
ov.addEventListener('click',e=>{if(e.target===ov)close()});
/* busca de cidade (lupa) */
let cityCb=null;
function cidadeBusca(uf,txt,cb){cityCb=cb;const u=CIDADES[uf]?uf:'';
  dlg.innerHTML=`<h3>Buscar cidade</h3><div class="ff"><label><span>UF</span><select id="cuf"><option value="" ${u?'':'selected'}>Todas</option>${UFS.map(x=>`<option ${x===u?'selected':''}>${x}</option>`).join('')}</select></label><label><span>Cidade</span><input id="ctx" value="${esc(txt||'')}" placeholder="Digite parte do nome" autocomplete="off"></label></div><div class="clist" id="cls"></div><div class="acts"><button type="button" class="btn" data-act="close">Fechar</button></div>`;
  onSave=null;ov.classList.add('on');const draw=()=>{const U=document.getElementById('cuf').value,t=norm(document.getElementById('ctx').value),L=U?CIDADES[U]&&CIDADES[U].map(c=>[c,U]):Object.entries(CIDADES).flatMap(([k,v])=>v.map(c=>[c,k]));
    document.getElementById('cls').innerHTML=L?L.filter(([c])=>norm(c).includes(t)).sort((a,b)=>(norm(a[0]).startsWith(t)?0:1)-(norm(b[0]).startsWith(t)?0:1)).slice(0,60).map(([c,k])=>`<button type="button" data-act="cpick" data-id="${esc(c)}" data-uf="${k}">${esc(c)} <span class="mute">${k}</span></button>`).join('')||'<div class="empty">Nenhuma cidade encontrada.</div>':`<div class="empty">A lista embutida cobre PB, PE, RN e CE. Para ${U}, digite a cidade e use o botão abaixo.<br><br><button type="button" class="btn" data-act="cpick" data-id="__txt" data-uf="${U}">Usar o texto digitado</button></div>`};
  document.getElementById('cuf').onchange=draw;document.getElementById('ctx').oninput=draw;draw();setTimeout(()=>document.getElementById('ctx').focus(),30)}
/* seletor de empresa com busca (datalist) */
const empList=(id,tipo)=>`<datalist id="${id}">${tipo==='Bombista'?S.tab.filter(x=>x.lista==='mot'&&x.st!=='Inativo'&&(/BOMB/i.test(x.func||'')||/^Bomba/.test(S.fro.find(f=>f.id===x.veic)?.tipo||''))).map(m=>`<option value="${esc(m.nome)}"></option>`).join(''):''}${tipo==='Bombista'?'':S.cli.filter(c=>!tipo||c.tipo===tipo).map(c=>`<option value="${esc(c.fant||c.nome)} · ${esc(c.doc||c.id)}"></option>`).join('')}</datalist>`;
/* bombista vem sempre da Equipe (função BOMBISTA) */
const empVal=id=>{const e=emp(id);if(e)return `${e.fant||e.nome} · ${e.doc||e.id}`;const m=eqMem(id);return m?m.nome:''};
/* bombista: procura primeiro na Equipe pelo nome */
const bombFrom=txt=>{const t=String(txt||'').trim();if(!t)return '';const n=t.replace(/ · equipe$/,'');return S.tab.find(x=>x.lista==='mot'&&norm(x.nome)===norm(n))?.id||empFrom(t)};
const empFrom=txt=>{const t=String(txt||'').trim();if(!t)return '';const d=t.split(' · ').pop();const e=(S.cli.find(c=>(c.doc||c.id)===d)||S.cli.find(c=>norm(c.fant||c.nome)===norm(t)))?.id;if(e)return e;const n=d==='equipe'?t.slice(0,-' · equipe'.length):t;return S.tab.find(x=>x.lista==='mot'&&norm(x.nome)===norm(n))?.id||''};

/* sugestões de cidade ao digitar: "Cidade - UF"; ao escolher, separa cidade e UF */
const cidList=()=>`<datalist id="dl_cid">${Object.entries(CIDADES).flatMap(([k,v])=>v.map(c=>`<option value="${esc(c)} - ${k}"></option>`)).join('')}</datalist>`;
document.addEventListener('change',e=>{const t=e.target;if(t.id!=='f_cidade'||t.getAttribute('list')!=='dl_cid')return;const m=/^(.+?) - ([A-Z]{2})$/.exec(t.value.trim());if(m){t.value=m[1];const u=document.getElementById('f_uf');if(u)u.value=m[2]}else{const n=norm(t.value),hits=Object.entries(CIDADES).flatMap(([k,v])=>v.filter(c=>norm(c)===n).map(c=>[c,k]));if(hits.length===1){t.value=hits[0][0];const u=document.getElementById('f_uf');if(u)u.value=hits[0][1]}}});

/* pesquisa que filtra as opções de um select (ex.: traço do pedido) */
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.filt)return;const sel=document.getElementById(t.dataset.filt);if(!sel)return;const ws=norm(t.value).split(/\s+/).filter(Boolean);let vis=[];
  [...sel.options].forEach(o=>{const ok=!o.value||ws.every(w=>norm(o.text).replace(/\s+/g,' ').includes(w));o.hidden=!ok;if(ok&&o.value)vis.push(o)});
  if(vis.length&&!vis.includes(sel.selectedOptions[0])){sel.value=vis[0].value;sel.dispatchEvent(new Event('change',{bubbles:true}))}});
/* pedido: total do concreto e total concreto + bomba atualizam enquanto digita */
function pedTotVivo(){const f=document.getElementById('rf');if(!f||f.dataset.kind!=='ped')return;const g=n=>f.querySelector(`[name="${n}"]`),tc=document.getElementById('tot_conc'),tb=document.getElementById('tot_cb');if(!tc&&!tb)return;
  const pr=g('preco'),vol=num(g('vol')?.value),preco=num(pr?.value)||num(pr?.placeholder),bomba=num(g('b_valor')?.value);let extra=0;f.querySelectorAll('[name^="cc_q_"]').forEach(q=>{const i=q.name.slice(5),pp=g('cc_p_'+i);extra+=num(q.value)*(num(pp?.value)||num(pp?.placeholder))});
  const c=vol*preco+extra;if(tc)tc.textContent=brl(c);if(tb)tb.textContent=brl(c+bomba)}
document.addEventListener('input',e=>{if(/^(vol|preco|b_valor|cc_q_\d+|cc_p_\d+)$/.test(e.target.name||''))pedTotVivo()});
