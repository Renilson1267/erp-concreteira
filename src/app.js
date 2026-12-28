/* ---------- render e navegação ---------- */
let keepRec=false;
const modOf=v=>{const m=MODS.find(([k,,tb])=>k===mod&&tb.some(t=>t[0]===v))||MODS.find(([,,tb])=>tb.some(t=>t[0]===v));return m?m[0]:mod};
function go(view,rec){REC=rec||null;keepRec=true;SEL.clear();if(location.hash.slice(1)!==view)location.hash=view;else{keepRec=false;render()}}
function onboarding(){return `<div class="card"><h3>Banco de dados conectado, ainda sem cadastros</h3><div class="cb"><p>Importe as listas do sistema atual (empresas, frota, insumos e traços) ou carregue dados de exemplo para conhecer o sistema. O plano de contas da concreteira já está instalado.</p><div class="bar1"><a class="btn p" href="#importar">Importar cadastros</a><a class="btn" href="#plano">Ver plano de contas</a><button class="btn" data-act="seedDb">Carregar dados de exemplo</button></div></div></div>`}
function render(){
  if(!viewOk(cur)){const v=viewInicial();if(v!==cur){location.replace('#'+v);return}}
  const m=MODS.find(x=>x[0]===mod)||MODS[0];
  document.getElementById('links').innerHTML=MODS.filter(x=>modOk(x[0])).map(([k,l,tb])=>`<a href="#${(tb.find(t=>viewOk(t[0]))||[k])[0]}" class="${k===mod?'on':''}" ${k===mod?'aria-current="page"':''}>${I(IC[k])}${l}</a>`).join('');
  document.getElementById('tabs').innerHTML=(CFGV.includes(cur)?[['config','Configurações'],['usuarios','Usuários'],['grupos','Grupos de acesso']].filter(t=>viewOk(t[0])):m[2].filter(t=>viewOk(t[0]))).map(([k,l])=>`<a href="#${k}" class="${k===cur?'on':''}">${l}</a>`).join('');
  const u=document.getElementById('unid'),ul=tabL('unid');u.innerHTML=ul.map(x=>`<option>${esc(x.nome)}</option>`).join('')||'<option>Unidade</option>';
  const al=alerts().length,nb=document.getElementById('nb');nb.hidden=!al;nb.textContent=al;
  document.getElementById('foot').textContent=MODE==='db'?'Dados compartilhados com a equipe.':MODE==='demo'?'Demonstração: dados só neste navegador.':'';
  document.getElementById('rb').style.display=MODE==='demo'?'':'none';
  const main=document.getElementById('main');
  main.innerHTML=MODE==='carregando'?'<div class="empty">Carregando dados…</div>':MODE==='erro'?`<div class="empty">${esc(window.__dbErrMsg||'Não foi possível carregar o banco de dados. Recarregue a página.')}</div>`:(MODE==='db'&&!S.cli.length&&!S.tr.length&&!S.fro.length&&cur==='inicio'?onboarding():(V[cur]||V.inicio)());
  nomes();try{aplicaPermissoes()}catch(e){}try{marca()}catch(e){}
}
function route(){document.querySelector('nav').classList.remove('open');document.getElementById('scrim').classList.remove('on');const h=location.hash.slice(1);if(V[h]&&!viewOk(h)){location.replace('#'+viewInicial());return}cur=V[h]&&viewOk(h)?h:viewInicial();mod=modOf(cur);if(!keepRec){REC=null;SEL.clear()}keepRec=false;render();window.scrollTo(0,0)}
window.addEventListener('hashchange',route);
/* ---------- eventos ---------- */
const k2=el=>['fs','fy'].includes(el.dataset.q);
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.q&&el.type==='date'){const k=el.dataset.q;Q[cur+'.'+k]=el.value;clearTimeout(window.__dq);const y=+(el.value||'').slice(0,4);if(el.value&&y<1900)return;
    window.__dq=setTimeout(()=>{const foc=document.activeElement===el;render();const n=document.querySelector(`[data-q="${k}"]`);if(n&&foc)n.focus()},el.value?900:300);return}
  if(el.dataset.q&&el.tagName==='INPUT'&&k2(el)){const k=el.dataset.q;Q[cur+'.'+k]=el.value;clearTimeout(window.__dq);window.__dq=setTimeout(()=>{const pos=el.selectionStart,foc=document.activeElement===el;render();const n=document.querySelector(`[data-q="${k}"]`);if(n&&foc){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}},500);return}
  if(el.dataset.q){const k=el.dataset.q,pos=el.selectionStart;Q[cur+'.'+k]=el.value;if(k==='s')Q[cur+'.lim']=50;if(k==='pd'&&/^(Emissão|Vencimento)$/.test(Q[cur+'.g']||''))Q[cur+'.g']=el.value==='emi'?'Emissão':'Vencimento';render();const n=document.querySelector(`[data-q="${k}"]`);if(n&&k==='s'){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}return}
  const f=el.closest('form.ff-form');if(f)f.dataset.dirty='1';
  if(el.id==='f_doc'){const m=document.getElementById('m_doc');if(m)m.innerHTML=docMsg(el.value,REC?.id);const d=dig(el.value);if(d.length===14&&cnpjOk(d)&&!S.cli.some(c=>c.id!==REC?.id&&dig(c.doc)===d)&&!document.getElementById('f_nome')?.value.trim())cnpjBusca()}
});
document.addEventListener('change',e=>{const el=e.target;
  if(el.id==='mcam'){MEUCAM=el.value;try{localStorage.setItem('usina.cam',MEUCAM)}catch(x){}render();return}
  if(el.id==='f_obraNome'||(el.id==='f_cli'&&el.closest('form')?.dataset.kind==='ped')){const f=el.closest('form');pedCapture(f);render();document.getElementById('rf').dataset.dirty='1';return}
  if(el.id==='logoFile'&&el.files[0]){logoUpload(el.files[0]).catch(()=>toast('Não foi possível ler a imagem.'));return}
  if(el.id==='impFile'&&el.files[0])readFile(el.files[0]).catch(()=>toast('Não foi possível ler o arquivo.'));
  if(el.id==='f_doc'){el.value=fmtDoc(el.value);const f=document.getElementById('f_pessoa');if(f)f.value=dig(el.value).length===11?'F':'J'}
  if(/^f_(\w+_)?cep$/.test(el.id))el.value=fmtCep(el.value);
});
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='rf')return;e.preventDefault();const bad=[...f.querySelectorAll('[required]')].find(i=>!String(i.value).trim());if(bad){bad.focus();toast('Preencha os campos obrigatórios.');return}
  const run=()=>({emp:empSalvar,ped:pedSalvar,tit:titSalvar,obra:obraSalvar})[f.dataset.kind]?.(f);
  const novo=!REC?.id;const mud=novo?camposDe(f).filter(el=>valorDe(el)&&String(valorDe(el)).trim()!==''&&el.type!=='checkbox'||el.checked):camposDe(f).filter(el=>el.type==='checkbox'?el.checked!==el.defaultChecked:el.tagName==='SELECT'?[...el.options].some(o=>o.selected!==o.defaultSelected):el.type==='file'?el.files.length:el.value!==el.defaultValue);
  const tit=f.querySelector('.rec h2,.rec h3,h2')?.textContent?.trim()||'registro';
  confirmar(`<div class="small mute" style="margin-bottom:8px">${mud.length?(novo?'Dados do novo registro:':'Campos alterados:'):(f.dataset.dirty?'Salvar as alterações feitas neste registro?':'Nenhum campo foi alterado. Salvar mesmo assim?')}</div>${mud.length?resumoHTML(mud):''}`,()=>{run()},'Confirmar e salvar');
  const h=dlg.querySelector('h3');if(h)h.textContent='Confirme: salvar '+tit});
function titSalvar(f){const L=cur==='receber'?S.rec:S.pag,t=L.find(x=>x.id===REC.id),d=fdata(f);
  ['num','emi','venc','banco','forma','doc','conta','cc','vend','veic','obs'].forEach(k=>{if(d[k]!==undefined)t[k]=d[k]});if(d.valor!==undefined&&!(t.hist||[]).length)t.valor=r2(num(d.valor));save();toast('Título salvo.');render()}
['dragover','drop'].forEach(ev=>document.addEventListener(ev,e=>{if(!e.target.closest?.('.drop'))return;e.preventDefault();if(ev==='drop'&&e.dataTransfer.files[0])readFile(e.dataTransfer.files[0]).catch(()=>toast('Não foi possível ler o arquivo.'))}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(ov.classList.contains('on'))close();document.getElementById('menu').classList.remove('on')}});
const selRows=()=>[...SEL];
function copiar(txt,ok){navigator.clipboard?.writeText(txt).then(()=>toast(ok),()=>toast('Não foi possível copiar aqui.'))}
document.addEventListener('click',e=>{
  const menu=document.getElementById('menu');if(!e.target.closest('#menu')&&!e.target.closest('[data-act=plus],[data-act=bell]'))menu.classList.remove('on');
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  if(b.tagName==='A'&&a!=='empAbrir')e.preventDefault();
  const A={
    obraNova:()=>{menu.classList.remove('on');go('obras',{v:'obra',id:'',cli:id||''})},
    obraAbrir:()=>go('obras',{v:'obra',id}),
    obraNovaDoPed:()=>{const f=document.getElementById('rf'),{p}=pedCapture(f);if(!p.cli){toast('Escolha o cliente primeiro.');return}go('obras',{v:'obra',id:'',cli:p.cli})},
    pedDaObra:()=>{const o=S.obras.find(x=>x.id===id);pedNovo('PED');setTimeout(()=>{const p=REC.novo;if(o.bomb||o.bveic)p.bomba={emp:o.bomb||'',veic:o.bveic||'',tipo:S.fro.find(f=>f.id===o.bveic)?.tipo||'Bomba estacionária',volMin:0,adic:0,valor:0};Object.assign(p,{cli:o.cli,obraId:o.id,end:[[o.rua,o.num].filter(Boolean).join(', '),o.bairro].filter(Boolean).join(' - '),cidade:o.cidade,uf:o.uf,reg:o.reg||p.reg,ida:o.ida||30,contato:o.contato,cond:emp(o.cli)?.cond||'',vend:emp(o.cli)?.vend||''});render()},0)},
    aprovar:()=>{if(!ehGerente())return toast('Só o gerente aprova.');const p=S.ped.find(x=>x.id===id);form(`Aprovar ${p.id} · ${empN(p.cli)}`,[{k:'obs',l:'Observação (opcional)',w:1}],d=>{p.aprov={st:'Aprovado',obs:d.obs,...carimbo()};toast(`${p.id} aprovado: já aparece na produção de ${brs(p.data)}.`)},'Aprovar')},
    reprovar:()=>{if(!ehGerente())return toast('Só o gerente reprova.');const p=S.ped.find(x=>x.id===id);form(`Reprovar ${p.id}`,[{k:'obs',l:'Motivo',req:1,w:1}],d=>{p.aprov={st:'Reprovado',obs:d.obs,...carimbo()};toast(`${p.id} reprovado.`)},'Reprovar')},
    aprovarSel:()=>{if(!ehGerente())return toast('Só o gerente aprova.');const ps=S.ped.filter(p=>SEL.has(p.id)&&p.aprov?.st==='Pendente');if(!ps.length)return toast('Selecione pedidos aguardando aprovação.');ps.forEach(p=>p.aprov={st:'Aprovado',...carimbo()});SEL.clear();save();toast(`${ps.length} pedido(s) aprovado(s).`);render()},
    os:()=>osAbrir(id,b.dataset.n),osPrint:()=>osImprimir(id,b.dataset.n),empresaCfg:()=>empresaForm(),
    menuNav:()=>{document.querySelector('nav').classList.toggle('open');document.getElementById('scrim').classList.toggle('on')},
    close,back:()=>{REC=null;SEL.clear();render()},
    reset:()=>{S=seed();save();toast('Dados de exemplo restaurados.');render()},
    seedDb:()=>{const d=seed();Object.keys(COLS).forEach(k=>{S[k]=k==='tab'?[...S.tab,...d.tab.filter(x=>!S.tab.some(y=>y.id===x.id))]:d[k]});save();toast('Dados de exemplo gravados.');render()},
    plus:()=>{menu.innerHTML='<div>Novo</div>'+[['empNova','Cliente / empresa'],['obraNova','Obra'],['pedNovoM','Pedido'],['orcNovoM','Orçamento'],['titNovoR','Conta a receber'],['titNovoP','Conta a pagar'],['ocNova','Ordem de compra']].filter(([x])=>{const r=GATE[x];if(!r)return true;const m=typeof r[0]==='function'?r[0]():r[0];return pode(m,r[1])}).map(([x,l])=>`<a href="#" data-act="${x}">${l}</a>`).join('');menu.classList.toggle('on')},
    bell:()=>{const al=alerts();menu.innerHTML='<div>Alertas</div>'+(al.map(([c,m,l])=>`<a href="#${l}" data-act="goto" data-id="${l}"><span style="color:${c}">●</span> ${esc(m)}</a>`).join('')||'<a>Nada pendente.</a>');menu.classList.toggle('on')},
    goto:()=>{menu.classList.remove('on');go(id)},
    pedNovoM:()=>{menu.classList.remove('on');close();pedNovo('PED')},orcNovoM:()=>{menu.classList.remove('on');close();pedNovo('ORC')},
    titNovoR:()=>{menu.classList.remove('on');titNovo('R')},titNovoP:()=>{menu.classList.remove('on');titNovo('P')},
    seg:()=>{Q[cur+'.'+b.dataset.k]=id;Q[cur+'.lim']=50;SEL.clear();render()},
    mais:()=>{Q[cur+'.lim']=q('lim',50)+100;render()},
    sel:()=>{e.stopPropagation();SEL.has(id)?SEL.delete(id):SEL.add(id);b.closest('tr').classList.toggle('sel',SEL.has(id))},
    selall:()=>{const on=b.checked;document.querySelectorAll('main [data-act=sel]').forEach(c=>{c.checked=on;on?SEL.add(c.dataset.id):SEL.delete(c.dataset.id);c.closest('tr').classList.toggle('sel',on)})},
    cidade:()=>{const p=b.parentElement.querySelector('input'),pre=(p.dataset.p??'');const ufEl=document.getElementById('f_'+pre+'uf');cidadeBusca(ufEl?.value,p.value,(c,uf)=>{p.value=c;if(ufEl)ufEl.value=uf;p.closest('form').dataset.dirty='1'})},
    cpick:()=>{const v=id==='__txt'?document.getElementById('ctx').value:id;const cb=cityCb;close();cb&&cb(v,b.dataset.uf)},
    docBusca:()=>cnpjBusca(),
    cep:()=>cepBusca(b.parentElement.querySelector('input').dataset.p||''),
    servAtivar:async()=>{try{const r=await DESK.permissions.request(['full-access']);toast(r['full-access']==='granted'?'Este computador vai atender as consultas de CNPJ enquanto o app estiver aberto.':'Permissão não concedida.')}catch(x){toast('Não foi possível ativar: '+x.message)}render()},
    instalar:()=>DESK?.install?.request().then(r=>{if(r==='installed')toast('Instalando o app. Abra-o pelo Claude ou pelos seus aplicativos.')}).catch(()=>toast('Não foi possível instalar aqui.')),
    abrirApp:()=>DESK?.install?.open?.().catch(()=>{}),
    anexoRem:()=>{const r=recAtual(id),x=r.anexos[+b.dataset.n];confirmar(`Remover o anexo ${esc(x.nome)}?`,()=>{r.anexos.splice(+b.dataset.n,1);ASSETS?.delete?.(x.id).catch(()=>{})},'Remover')},
    relCsv:()=>baixar(`${document.querySelector('.tabs a.on')?.textContent||'Relatório'} ${mod} ${today()}.csv`,'\ufeff'+RELCSV),
    imprimir,
    empNova:()=>{menu.classList.remove('on');go('empresas',{v:'emp',id:'',tipo:q('tp','Cliente')==='Todos'?'Cliente':Q['empresas.tp']||'Cliente'})},
    empAbrir:()=>{if(ov.classList.contains('on'))close();go('empresas',{v:'emp',id})},
    empRem:()=>{const ids=selRows();if(!ids.length)return toast('Selecione empresas na lista.');const uso=ids.filter(x=>S.ped.some(p=>p.cli===x)||[...S.rec,...S.pag].some(t=>t.emp===x));
      confirmar(`Remover ${ids.length-uso.length} empresa(s)?${uso.length?` ${uso.length} com pedidos ou títulos serão marcadas como inativas.`:''}`,()=>{ids.forEach(x=>{if(uso.includes(x)){emp(x).st='Inativo'}else del('cli',x)});SEL.clear()})},
    vendNovo:()=>form('Novo vendedor',[{k:'nome',l:'Nome',req:1},{k:'com',l:'Comissão (%)',t:'number',v:2},{k:'faixas',l:'Faixas progressivas por mês (opcional) — valor inicial:% separados por ;  ex.: 0:2,5; 100000:2; 200000:1,5; 300000:1',w:1,v:''}],d=>{S.vend.push({id:'V-'+docId(norm(d.nome)),nome:d.nome,com:num(d.com),faixas:faixasParse(d.faixas)})}),
    vendEd:()=>{const v=S.vend.find(x=>x.id===id);form('Vendedor',[{k:'nome',l:'Nome',v:v.nome,req:1},{k:'com',l:'Comissão (%)',t:'number',v:v.com},{k:'faixas',l:'Faixas progressivas por mês (opcional) — valor inicial:% separados por ;  ex.: 0:2,5; 100000:2; 200000:1,5; 300000:1',w:1,v:faixasTxt(v)}],d=>{v.nome=d.nome;v.com=num(d.com);v.faixas=faixasParse(d.faixas)})},
    pedNovo:()=>{dlg.dataset.conf='1';dlg.innerHTML=`<h3>Adicionar</h3><div class="cb">O que você quer criar?</div><div class="acts"><button type="button" class="btn" data-act="close">Voltar</button><button type="button" class="btn" data-act="orcNovoM">Orçamento</button><button type="button" class="btn p" data-act="pedNovoM">Pedido</button></div>`;onSave=null;ov.classList.add('on')},
    pedAbrir:()=>{if(ov.classList.contains('on'))close();go(S.ped.find(x=>x.id===id)?.stage==='ORC'?'orcamentos':'comercial',{v:'ped',id})},
    pedCanc:()=>{const ids=selRows().filter(x=>{const p=S.ped.find(y=>y.id===x);return p&&p.st==='Aberto'&&!p.cargas.some(c=>c.rem)});if(!ids.length)return toast('Selecione pedidos abertos sem remessa.');confirmar(`Cancelar ${ids.length} pedido(s)/orçamento(s)?`,()=>{ids.forEach(x=>S.ped.find(y=>y.id===x).st='Cancelado');SEL.clear()},'Cancelar pedidos')},
    pedCanc1:()=>{const p=S.ped.find(x=>x.id===REC.id);confirmar(`Cancelar ${p.id}?`,()=>{p.st='Cancelado'},'Cancelar pedido')},
    orcPed:()=>{const p=S.ped.find(x=>x.id===REC.id);p.stage='PED';p.aprov={st:'Pendente'};p.data=p.data<today()?today():p.data;
      const extras=(p.conc||[]).filter(c=>c.tr&&c.vol>0),novos=[];delete p.conc;
      extras.forEach(c=>{const n=JSON.parse(JSON.stringify(p));Object.assign(n,{id:nextPed(),origem:p.id,tr:c.tr,vol:c.vol,preco:c.preco,itens:[],bomba:null,anexos:[],remCanc:[],bombaFat:null,itensFat:null,cargas:[]},carimbo());
        let r=c.vol,k=1;while(r>0.01){const v=Math.min(CAP,r);n.cargas.push({n:k++,vol:r2(v),st:'Programada'});r-=v}S.ped.push(n);novos.push(n.id)});
      save();toast(`${p.id} virou pedido${novos.length?` e os outros concretos viraram os pedidos ${novos.join(', ')}`:''}; tudo foi para a aprovação do gerente.`);render()},
    pedCopiar:()=>{const p=S.ped.find(x=>x.id===REC.id),t=trc(p.tr);copiar(`${p.stage==='ORC'?'Orçamento':'Pedido'} ${p.id}\nCliente: ${empN(p.cli)}\nObra: ${p.obra} · ${p.end} ${p.cidade}/${p.uf}\nEntrega: ${br(p.data)} ${p.hora}\nProduto: ${t?.cod} · ${fmt0(p.vol)} m³ × ${brl(p.preco)}\n${p.bomba?`Bomba: ${brl(p.bomba.valor)}\n`:''}Total: ${brl(pedTot(p))}\nPagamento: ${tabN(p.cond)} · ${p.forma}`,'Resumo copiado.')},
    regNova:()=>form('Nova região',[{k:'nome',l:'Nome',req:1},{k:'adic',l:'Adicional por m³ (R$)',t:'number',v:0}],d=>{S.reg.push({id:uid('R'),nome:d.nome,adic:num(d.adic)})}),
    regEd:()=>{const r=S.reg.find(x=>x.id===id);form('Região',[{k:'nome',l:'Nome',v:r.nome,req:1},{k:'adic',l:'Adicional por m³ (R$)',t:'number',v:r.adic}],d=>{r.nome=d.nome;r.adic=num(d.adic)})},
    ocNova:()=>{menu.classList.remove('on');compNova()},
    ocAprovar:()=>{const cs=S.comp.filter(x=>SEL.has(x.id)&&x.st==='Orçamento');if(!cs.length)return toast('Selecione orçamentos de compra.');cs.forEach(c=>{c.st='Pedido';c.aprov=carimbo()});SEL.clear();save();toast(`${cs.length} orçamento(s) aprovado(s) como pedido.`);render()},
    ocCanc:()=>{const cs=S.comp.filter(x=>SEL.has(x.id)&&['Orçamento','Pedido'].includes(x.st));if(!cs.length)return toast('Selecione orçamentos ou pedidos em aberto.');confirmar(`Cancelar ${cs.length} compra(s)?`,()=>{cs.forEach(c=>c.st='Cancelado');SEL.clear()},'Cancelar')},
    ocReceber:()=>{const c=S.comp.find(x=>SEL.has(x.id)&&x.st==='Pedido');if(!c)return toast(S.comp.some(x=>SEL.has(x.id)&&x.st==='Orçamento')?'Aprove o orçamento antes de receber.':'Selecione uma ordem de compra em aberto.');const i=insN(c.ins);
      form(`Receber ${c.id} · ${i?.nome}`,[{k:'qtd',l:`Quantidade recebida (${i?.un})`,t:'number',v:c.qtd,req:1},{k:'nf',l:'Nº da nota fiscal',req:1},{k:'emi',l:'Emissão da nota',t:'date',v:today()},{k:'cond',l:'Condição de pagamento',opts:tabL('cond').map(x=>[x.id,x.nome]),v:c.cond,blank:false}],d=>{
        const qn=num(d.qtd),un=c.valor/c.qtd;i.est+=qn;i.preco=+un.toFixed(4);c.st='Recebido';c.qtd=qn;c.valor=r2(un*qn);c.nf=d.nf;
        const nn=norm(i.nome),cod=/cimento/.test(nn)?'3.1.01':/areia/.test(nn)?'3.1.02':/brita|pedrisco/.test(nn)?'3.1.03':/aditivo/.test(nn)?'3.1.04':/agua/.test(nn)?'3.1.06':'3.1.05';const conta=(S.tab.find(x=>x.id==='conta-'+cod)||tabL('conta').find(x=>x.tp==='D'&&!x.sint&&norm(x.nome).includes(nn.split(' ')[0])))?.id||'';
        const ts=parcelas(c.valor,condDias(d.cond),d.emi,{tp:'P',num:'NFe '+d.nf,emp:c.forn,doc:'',emi:d.emi,forma:'Boleto',banco:'',conta,cc:'USINA (PRODUÇÃO)',veic:'',vend:'',obs:c.id,origem:c.id});S.pag.push(...ts);SEL.clear();
        toast(`Estoque +${fmt0(qn,0)} ${i.un}. ${ts.length} parcela(s) lançada(s) no contas a pagar.`)},'Confirmar recebimento')},
    selp:()=>{Q['despacho.p']=id;go('despacho')},
    remNova:()=>{const p=S.ped.find(x=>x.id===id);if(!p)return;const ult=p.cargas[p.cargas.length-1];form(`Nova remessa · ${p.id}`,[{k:'vol',l:'Quantidade (m³)',t:'number',v:ult?.vol||8,req:1}],d=>{const v=num(d.vol);if(!(v>0)){toast('Informe a quantidade.');return false}p.cargas.push({n:Math.max(0,...p.cargas.map(c=>c.n||0))+1,vol:v,st:'Programada',extra:true});/* a quantidade do pedido fica a que o cliente pediu; o entregue soma o que realmente saiu */save();toast(`Carga ${p.cargas.length} de ${fmt(v)} m³ incluída. Clique em Carregar.`);render()},'Incluir')},
    adv:()=>advance(id,b.dataset.n),rem:()=>remessa(id,b.dataset.n),remAbrir:()=>{const r=remList().find(x=>x.id===id);if(r)remessa(r.p.id,r.c.n,r.canc?r.id:null)},
    remCancel:()=>{const p=S.ped.find(x=>x.id===id),c=p.cargas.find(x=>x.n==b.dataset.n);form(`Cancelar ${c.rem}`,[{k:'just',l:'Justificativa do cancelamento',req:1,w:1}],d=>{(p.remCanc=p.remCanc||[]).push({...c,canc:{just:d.just,...carimbo()}});const v=S.fro.find(x=>x.id===c.cam);if(v&&v.st==='Em rota'&&!S.ped.some(pp=>pp.cargas.some(cc=>cc!==c&&cc.cam===v.id&&cc.rem&&!['Concluída'].includes(cc.st))))v.st='Disponível';const k=p.cargas.indexOf(c);p.cargas[k]={n:c.n,vol:c.vol,st:'Programada',...(c.extra?{extra:true}:{})};S.cps=S.cps.filter(x=>x.rem!==c.rem||x.res!=null);toast(`${c.rem} cancelada. A carga ${c.n} voltou para programada.`)},'Cancelar remessa')},
    carExc:()=>{const p=S.ped.find(x=>x.id===id),c=p&&p.cargas.find(x=>x.n==b.dataset.n);if(!c||c.st!=='Programada'||c.rem)return toast('Só dá para cancelar uma carga que ainda está programada.');if(p.cargas.length<2)return toast('Esta é a única carga do pedido. Para desistir do pedido inteiro, cancele o pedido em Comercial.');
      form(`Cancelar carga ${c.n} · ${p.id} · ${fmt0(c.vol)} m³`,[{k:'just',l:'Motivo do cancelamento',req:1,w:1}],d=>{
        if(!String(d.just||'').trim()){toast('Informe o motivo do cancelamento.');return false}
        (p.cargaExc=p.cargaExc||[]).push({n:c.n,vol:c.vol,just:d.just,...carimbo()});
        const exc0=Math.max(0,p.cargas.reduce((s,x)=>s+(+x.vol||0),0)-(p.vol||0));/* parte das cargas que já passava do pedido (complemento ou importação) não reduz o pedido */p.cargas=p.cargas.filter(x=>x!==c);if(!c.extra)p.vol=r2(Math.max(0,(p.vol||0)-Math.max(0,c.vol-exc0)));
        if(p.cargas.length&&p.cargas.every(x=>x.fat))p.st='Fechado';
        toast(`Carga ${c.n} cancelada. ${c.extra?'':`O pedido ficou com ${fmt0(p.vol)} m³.`}`)},'Cancelar carga')},
    carCanc:()=>{const p=S.ped.find(x=>x.id===id),c=p&&p.cargas.find(x=>x.n==b.dataset.n);if(!c||c.st!=='Carregando'||!c.rem||c.fat)return toast('Só dá para cancelar o carregamento enquanto a carga está em Carregando.');const t=trc(p.tr)||{};
      form(`Cancelar carregamento · ${c.rem} · carga ${c.n}`,[{k:'just',l:'Motivo do cancelamento',req:1,w:1},{k:'est',l:`Devolver ao estoque os insumos baixados nesta carga (${fmt0(c.vol)} m³). Desmarque se o concreto já foi dosado.`,t:'check',v:1,w:1}],d=>{
        if(!String(d.just||'').trim()){toast('Informe o motivo do cancelamento.');return false}
        (p.remCanc=p.remCanc||[]).push({...c,canc:{just:d.just,tipo:'Carregamento',estDev:!!d.est,...carimbo()}});
        if(d.est)S.ins.forEach(x=>{const qq=(t[x.id]||0)*c.vol;if(qq)x.est=(x.est||0)+qq});
        const v=S.fro.find(x=>x.id===c.cam);if(v){v.m3=Math.max(0,(v.m3||0)-c.vol);if(v.st==='Em rota'&&!S.ped.some(pp=>pp.cargas.some(cc=>cc!==c&&cc.cam===v.id&&cc.rem&&cc.st!=='Concluída')))v.st='Disponível'}
        const k=p.cargas.indexOf(c);p.cargas[k]={n:c.n,vol:c.vol,st:'Programada',...(c.extra?{extra:true}:{})};
        if(p.bomba?.veic){const bb=S.fro.find(x=>x.id===p.bomba.veic);if(bb&&bb.st==='Em rota'&&!S.ped.some(pp=>pp.bomba?.veic===bb.id&&pp.cargas.some(cc=>cc.rem&&cc.st!=='Concluída')))bb.st='Disponível'}
        S.cps=S.cps.filter(x=>x.rem!==c.rem||x.res!=null);
        toast(`Carregamento cancelado. ${c.rem} fica registrada como cancelada e a carga ${c.n} voltou para programada.`)},'Cancelar carregamento')},
    itemAdd:()=>{const f=document.getElementById('rf');const {p}=pedCapture(f);const sv=tabL('serv')[0];(p.itens=p.itens||[]).push({s:sv.id,qtd:1,preco:sv.preco||0});render();document.getElementById('rf').dataset.dirty='1'},
    concAdd:()=>{const f=document.getElementById('rf');const {p}=pedCapture(f);const n=+b.dataset.fck||0,lst=trOpts('');const t=n?lst.find(x=>+x.fck===n):(lst.find(x=>x.id!==p.tr)||lst[0]);if(!t)return toast(n?`Nenhum traço ativo com fck ${n}.`:'Cadastre um traço primeiro.');(p.conc=p.conc||[]).push({tr:t.id,vol:8,preco:p.cli?precoTab(t.id,p.reg,p.cli):0});render();document.getElementById('rf').dataset.dirty='1'},
    concRem0:()=>{const f=document.getElementById('rf');const {p}=pedCapture(f);if(!(p.conc||[]).length)return toast('O orçamento precisa de pelo menos um concreto. Troque o traço na linha 1 ou use Cancelar para desistir do orçamento.');const c=p.conc.shift();Object.assign(p,{tr:c.tr,vol:c.vol,preco:c.preco,cargas:cargasDe(c.vol)});p.precoDig=String(c.preco||'');render();document.getElementById('rf').dataset.dirty='1';toast('Item 1 removido. O próximo concreto passou a ser o item 1.')},
    concRem:()=>{const f=document.getElementById('rf');const {p}=pedCapture(f);p.conc.splice(+b.dataset.n,1);render();document.getElementById('rf').dataset.dirty='1'},
    itemRem:()=>{const f=document.getElementById('rf');const {p}=pedCapture(f);p.itens.splice(+b.dataset.n,1);render();document.getElementById('rf').dataset.dirty='1'},
    pedCompl:()=>{const p=S.ped.find(x=>x.id===REC.id),n=JSON.parse(JSON.stringify(p));Object.assign(n,{id:'',origem:p.id,stage:'PED',st:'Aberto',vol:p.cargas.length?Math.min(CAP,p.vol):8,data:today(),hora:toHM(Math.min(1020,Math.ceil((nowMin()+30)/15)*15)),cargas:[],itens:[],bomba:null,anexos:[],remCanc:[],bombaFat:null,itensFat:null,por:'',em:''});n.cargas=[];go('comercial',{v:'ped',id:'',novo:n});toast('Complemento criado a partir de '+p.id+'. Ajuste o volume e salve.')},
    copyRem:()=>copiar([dlg.querySelector('h3').innerText,...[...dlg.querySelectorAll('.fv')].map(x=>x.children[0].innerText+': '+x.children[1].innerText)].join('\n'),'Remessa copiada.'),
    semana:()=>{Q['calendario.w']=+id?addD(q('w',today()),+id):today();render()},
    romper:()=>{const c=S.cps.find(x=>x.id===id);form(`Ruptura · ${c.ped} carga ${c.c} · ${c.idade} dias`,[{k:'r',l:'Resistência (MPa)',t:'number',req:1}],d=>{c.res=num(d.r);toast(`Resultado: ${cpSt(c)}.`)})},
    faturar:()=>faturar(),
    fatCli:()=>{Q['faturamento.cf']=id;Q['faturamento.st']='Cadastrada';SEL.clear();if(id)remList().filter(r=>r.p.cli===id&&!r.canc&&!r.c.fat&&r.c.st!=='Carregando').forEach(r=>SEL.add(r.id));render()},
    fatCliJa:()=>{e.stopPropagation();const ids=new Set(remList().filter(r=>r.p.cli===id&&!r.canc&&!r.c.fat&&r.c.st!=='Carregando').map(r=>r.id));const tot=remList().filter(r=>ids.has(r.id)).reduce((s,r)=>s+r.valor,0);confirmar(`Faturar ${ids.size} ordem(ns) de serviço de <b>${esc(empN(id))}</b> (${brl(tot)} + bomba e serviços pendentes)? As parcelas vão para o contas a receber.`,()=>faturar(ids),'Faturar')},
    osVia:()=>{e.stopPropagation();const p=S.ped.find(x=>x.id===id),c=p.cargas.find(x=>x.n==b.dataset.n);c.via2=c.via2?null:carimbo();save();render();toast(c.via2?'2ª via assinada registrada.':'Marcação removida.')},
    titNovo:()=>titNovo(id),
    titAbrir:()=>go(cur,{v:'tit',id}),
    titRem:()=>{const L=id==='R'?S.rec:S.pag,sel=selRows(),ids=sel.filter(x=>{const t=L.find(y=>y.id===x);return t&&!(t.hist||[]).filter(h=>!h.est).length}),pg=sel.length-ids.length;if(!ids.length)return toast(pg?`Os ${pg} título(s) selecionado(s) já têm baixa. Estorne a baixa antes de remover.`:'Selecione títulos sem baixa.');confirmar(`Remover ${ids.length} título(s)?${pg?`<div class="small" style="margin-top:8px"><b>${pg} título(s) com baixa serão mantidos</b> (estorne a baixa antes, se quiser removê-los).</div>`:''}`,()=>{ids.forEach(x=>del(id==='R'?'rec':'pag',x));SEL.clear()},'Remover')},
    titBaixarSel:()=>{const L=id==='R'?S.rec:S.pag,ts=L.filter(t=>SEL.has(t.id)&&tSt(t)!=='Baixada');if(!ts.length)return toast('Selecione títulos em aberto.');if(ts.length===1)return titBaixar(ts[0],id);
      const tot=ts.reduce((s,t)=>s+saldo(t),0);form(`Baixar ${ts.length} títulos · ${brl(tot)}`,[{k:'d',l:'Data',t:'date',v:today()},{k:'forma',l:'Forma',opts:tabL('forma').map(x=>[x.nome,x.nome])},{k:'banco',l:'Banco / caixa',opts:tabL('banco').map(x=>[x.nome,x.nome]),v:tabL('banco')[0]?.nome}],d=>{ts.forEach(t=>(t.hist=t.hist||[]).push({id:uid('h'),d:d.d,ev:id==='R'?'Recebimento':'Pagamento',forma:d.forma,banco:d.banco,valor:saldo(t),...carimbo()}));SEL.clear();toast(`${ts.length} títulos baixados.`)},'Baixar todos')},
    titPrintCC:()=>titPrintCC(id),
    titContaCC:()=>{const L=id==='R'?S.rec:S.pag,sel=selRows(),ts=sel.length?L.filter(t=>SEL.has(t.id)):titFiltrados(id);if(!ts.length)return toast('Nenhum título no filtro atual.');
      form(`Alterar conta e centro de custo · ${ts.length} título(s)${sel.length?' selecionado(s)':' do filtro atual'}`,[{k:'conta',l:'Conta (plano de contas)',opts:[['','— manter —'],...contasOpt(id==='R'?'R':'D')]},{k:'cc',l:'Centro de custo',opts:[['','— manter —'],...tabL('cc').map(x=>[x.nome,x.nome])]}],d=>{if(!d.conta&&!d.cc)return toast('Escolha a conta e/ou o centro de custo.');
        ts.forEach(t=>{if(d.conta)t.conta=d.conta;if(d.cc)t.cc=d.cc});SEL.clear();toast(`${ts.length} título(s) atualizado(s).`)},'Aplicar')},
    confVoltar:()=>{dlg.querySelector('#confBox')?.remove();[...dlg.children].forEach(c=>c.style.display='')},
    titCopiar:()=>{const L=id==='R'?S.rec:S.pag;copiar(['Pessoa\tDocumento\tVencimento\tValor\tSaldo\tStatus',...L.filter(t=>tSt(t)!=='Baixada').map(t=>[empN(t.emp),t.num+' '+t.parc,br(t.venc),fmt(t.valor),fmt(saldo(t)),venc(t)?'Vencido':tSt(t)].join('\t'))].join('\n'),'Lista copiada; cole numa planilha.')},
    titBaixar:()=>{const tp=cur==='receber'?'R':'P';titBaixar((tp==='R'?S.rec:S.pag).find(x=>x.id===id),tp)},
    titDividir:()=>{const tp=cur==='receber'?'R':'P';titDividir((tp==='R'?S.rec:S.pag).find(x=>x.id===id))},
    estornar:()=>{const t=[...S.rec,...S.pag].find(x=>x.id===id),h=t.hist.find(x=>x.id===b.dataset.n);confirmar(`Estornar ${h.ev.toLowerCase()} de ${brl(h.valor)} em ${br(h.d)}?`,()=>{h.est=true;t.desc=r2((t.desc||0)-(h.desc||0));t.acr=r2((t.acr||0)-(h.acr||0));t.hist.push({id:uid('h'),d:today(),ev:'Estorno',forma:h.forma,banco:h.banco,valor:0,obs:`de ${br(h.d)} · ${fmt(h.valor)}`,est:true,...carimbo()})},'Estornar')},
    auxNovo:()=>auxForm(null),auxEd:()=>auxForm(S.tab.find(x=>x.id===id)),
    auxRem:()=>{const ids=selRows();if(!ids.length)return toast('Selecione itens.');confirmar(`Remover ${ids.length} item(ns)? Títulos já lançados mantêm o texto.`,()=>{ids.forEach(x=>del('tab',x));SEL.clear()},'Remover')},
    auxPadrao:()=>{const l=AUX[cur][0];seed().tab.filter(x=>x.lista===l).forEach(x=>{if(!S.tab.some(y=>y.id===x.id))S.tab.push(x)});save();render()},
    planoAplicar:()=>{const novos=planoTab().filter(x=>!S.tab.some(y=>y.id===x.id)),cc=CCS.filter(n=>!S.tab.some(y=>y.lista==='cc'&&y.nome===n));confirmar(`Aplicar o plano de contas da concreteira? Entram ${novos.length} contas e ${cc.length} centros de custo. Nada é apagado: contas antigas continuam e podem ser removidas depois.`,()=>{S.tab.push(...novos);cc.forEach(n=>S.tab.push({id:'cc-'+docId(norm(n)),lista:'cc',nome:n}));toast('Plano de contas da concreteira aplicado.')},'Aplicar')},
    insNovo:()=>form('Novo insumo',[{k:'id',l:'Código',req:1},{k:'nome',l:'Descrição',req:1,w:1},{k:'un',l:'Unidade',opts:[['kg','kg'],['L','L'],['un','un'],['m3','m³']],blank:false},{k:'preco',l:'Custo por unidade',t:'number'},{k:'min',l:'Estoque mínimo',t:'number'},{k:'dens',l:'Densidade (kg/m³) – areia, brita, pó',t:'number'}],d=>{if(insN(docId(d.id))){toast('Código já existe.');return false}S.ins.push({id:docId(d.id),nome:d.nome,un:d.un,est:0,min:num(d.min),preco:num(d.preco),dens:num(d.dens)||0})}),
    insEd:()=>{const i=insN(id);form(`Insumo ${i.id}`,[{k:'nome',l:'Descrição',v:i.nome,req:1,w:1},{k:'preco',l:'Custo por unidade',t:'number',v:i.preco},{k:'min',l:'Estoque mínimo',t:'number',v:i.min},{k:'dens',l:'Densidade (kg/m³) – areia, brita, pó',t:'number',v:i.dens||''}],d=>{i.nome=d.nome;i.preco=num(d.preco);i.min=num(d.min);i.dens=num(d.dens)||0})},
    inv:()=>{const i=insN(id);form(`Inventário · ${i.nome}`,[{k:'q',l:`Contagem física (${i.un})`,t:'number',v:Math.round(i.est),req:1}],d=>{const dif=num(d.q)-i.est;i.est=Math.max(0,num(d.q));toast(Math.abs(dif)>0.5?`Ajuste de inventário: ${dif>0?'+':''}${fmt0(dif,0)} ${i.un}.`:'Estoque confere.')})},
    trNovo:()=>trForm(null),trEd:()=>trForm(trc(id)),
    veNovo:()=>veForm(null),veEd:()=>veForm(S.fro.find(x=>x.id===id)),
    impTipo:()=>{IMP.tipo=id;IMP.rows=null;render()},impLimpar:()=>{IMP.rows=null;render()},impOk:importar,
    unidNova:()=>form('Nova unidade',[{k:'nome',l:'Nome',req:1,ph:'USINA SEDE (SED)'}],d=>{S.tab.push({id:'unid-'+docId(norm(d.nome)),lista:'unid',nome:d.nome})}),
    unidEd:()=>{const u=S.tab.find(x=>x.id===id);form('Unidade',[{k:'nome',l:'Nome',v:u.nome,req:1}],d=>{u.nome=d.nome})}
  };
  if(A[a]){if(b.type!=='checkbox'&&a!=='sel')e.preventDefault();A[a]()}else if(XA[a]){e.preventDefault();XA[a](b,id)}
});
function trForm(t){form(t?`Traço ${t.cod}`:'Novo traço',[{k:'cod',l:'Descrição',v:t?.cod||'FCK 25 BRITA 0/1 SLUMP 12±2',req:1,w:1},{k:'ref',l:'Referência / código',v:t?.ref||''},{k:'st',l:'Status',opts:[['Ativo','Ativo'],['Inativo','Inativo']],v:t?.st||'Ativo',blank:false},{k:'fck',l:'Fck (MPa)',t:'number',v:t?.fck??25},{k:'slump',l:'Slump',v:t?.slump||'12±2'},...S.ins.map(i=>({k:'i_'+i.id,l:`${i.nome} (${i.un}/m³)`,t:'number',v:t?.[i.id]||''})),{k:'preco',l:'Preço de venda (R$/m³)',t:'number',v:t?.preco||''}],d=>{
  const o=t||{id:'T-'+docId(norm(d.cod))};Object.assign(o,{cod:d.cod,ref:d.ref,st:d.st,fck:num(d.fck),slump:d.slump,preco:num(d.preco)});S.ins.forEach(i=>o[i.id]=num(d['i_'+i.id]));if(!t)S.tr.push(o);toast(`Custo ${brl(custo(o))}/m³ · margem ${o.preco?fmt0((o.preco-custo(o))/o.preco*100,0):0}%.`)})}
function veForm(f){form(f?`Veículo ${f.id}`:'Novo veículo',[{k:'id',l:'Descrição / prefixo',v:f?.id||'',req:1},{k:'placa',l:'Placa',v:f?.placa||'',req:1},{k:'tipo',l:'Tipo',opts:['Betoneira 8 m³','Betoneira 10 m³','Bomba lança 36 m','Bomba estacionária','Veículo de apoio'].map(x=>[x,x]),v:f?.tipo,blank:false},{k:'obs',l:'Marca / modelo',v:f?.obs||''},{k:'mot',l:'Motorista',v:f?.mot||''},{k:'km',l:'Hodômetro (km)',t:'number',v:f?.km||0},{k:'rev',l:'Próxima revisão (km)',t:'number',v:f?.rev||''},{k:'st',l:'Status',opts:[['Disponível','Disponível'],['Manutenção','Manutenção'],['Inativo','Inativo']],v:f?.st==='Em rota'?'Disponível':f?.st,blank:false},{k:'uf',l:'Estado',opts:UFS.map(u=>[u,u]),v:f?.uf||'PE'},{k:'cracha',l:'Nº crachá',v:f?.cracha||''},{k:'chassi',l:'Chassi',v:f?.chassi||''},{k:'ano',l:'Ano',v:f?.ano||''},{k:'renavam',l:'Renavam',v:f?.renavam||''},{k:'gps',l:'GPS ID / IMEI',v:f?.gps||''},{k:'terc',l:'Terceirizado',t:'check',v:f?.terc},{k:'nota',l:'Observações',t:'area',w:1,v:f?.nota||''}],d=>{
  if(!f&&S.fro.find(x=>x.id===d.id)){toast('Descrição já existe.');return false}const o=f||{id:docId(d.id),m3:0};Object.assign(o,{uf:d.uf,cracha:d.cracha,chassi:d.chassi.toUpperCase(),ano:d.ano,renavam:d.renavam,gps:d.gps,terc:!!d.terc,nota:d.nota,placa:d.placa.toUpperCase(),tipo:d.tipo,obs:d.obs,mot:d.mot,km:num(d.km),rev:num(d.rev)||Math.ceil((num(d.km)+1)/10000)*10000});if(!f||f.st!=='Em rota')o.st=d.st;if(!f)S.fro.push(o)})}
setInterval(()=>{if(!ov.classList.contains('on')&&!editing()&&['inicio','despacho','motorista'].includes(cur))render()},30000);
route();connect();
