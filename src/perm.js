/* ---------- Usuários, grupos de acesso e permissões (modelo do SIGA: Ver / Criar-editar / Apagar + ações especiais) ---------- */
const PMODS=[['empresas','Cadastros (empresas, vendedores)'],['comercial','Comercial',[['aprovar','Aprovar pedidos'],['relatorios','Ver relatórios (com valores)']]],['compras','Compras',[['receber','Receber compra (entrada no estoque)']]],
  ['producao','Produção',[['relatorios','Ver relatórios (com valores)']]],['laboratorio','Laboratório'],['faturamento','Faturamento',[['faturar','Faturar'],['cancelar','Cancelar OS / fatura']]],
  ['pagar','Contas a pagar',[['parcelar','Parcelar / dividir'],['acrescimos','Acréscimos'],['descontos','Descontos'],['baixar','Baixar'],['estornar','Estornar']]],
  ['receber','Contas a receber',[['parcelar','Parcelar / dividir'],['acrescimos','Acréscimos'],['descontos','Descontos'],['baixar','Baixar'],['estornar','Estornar']]],
  ['tabelas','Bancos, formas, condições, plano e centros de custo'],['indicadores','Indicadores e DRE'],['produtos','Produtos e traços',[['estoque','Ajustar estoque']]],['frota','Frota'],['config','Configurações e usuários']];
const FUNCOES=['Diretor','Gerente','Vendedor','Balanceiro','Financeiro','Laboratorista','Motorista','Outro'];
const P=(v,c,a,x)=>({v:!!v,c:!!c,a:!!a,x:x||{}});
const GRUPOS_PADRAO=[
  {id:'grupo-diretoria',nome:'Diretoria',perm:Object.fromEntries(PMODS.map(([k,,xs])=>[k,P(1,1,1,Object.fromEntries((xs||[]).map(x=>[x[0],true])))]))},
  {id:'grupo-operacional',nome:'Operacional',inicio:'despacho',perm:{comercial:P(1),producao:P(1,1),laboratorio:P(1,1),frota:P(1),produtos:P(1)}},
  {id:'grupo-comercial',nome:'Comercial',perm:{empresas:P(1,1),comercial:P(1,1),producao:P(1),produtos:P(1),receber:P(1)}},
  {id:'grupo-financeiro',nome:'Financeiro',perm:{empresas:P(1,1),comercial:P(1),compras:P(1,1,0,{receber:true}),faturamento:P(1,1,1,{faturar:true,cancelar:true}),pagar:P(1,1,1,{parcelar:true,acrescimos:true,descontos:true,baixar:true,estornar:true}),receber:P(1,1,1,{parcelar:true,acrescimos:true,descontos:true,baixar:true,estornar:true}),tabelas:P(1,1,1),indicadores:P(1),produtos:P(1),frota:P(1,1)}},
  {id:'grupo-motorista',nome:'Motorista',soMotorista:true,perm:{producao:P(1,1)}}];
const PERFIL_GRUPO={producao:'grupo-operacional',operacional:'grupo-operacional',balanceiro:'grupo-operacional',laboratorio:'grupo-operacional',comercial:'grupo-comercial',vendedor:'grupo-comercial',financeiro:'grupo-financeiro',motorista:'grupo-motorista',diretoria:'grupo-diretoria'};
let USRINFO=null,USRAPI=null;
(async()=>{try{const u=await window.claude?.use?.('user');USRAPI=u;if(u?.info){USRINFO=await u.info();if(USRINFO)render()}}catch(e){}})();
const grupos=()=>{const g=tabL('grupo');return g.length?g:GRUPOS_PADRAO.map(x=>({...x,lista:'grupo',padrao:1}))};
const atrib=uid=>S.tab.find(x=>x.id==='usr-'+docId(uid));
/* grupo do usuário atual: null = acesso total (gerente do PocketHost, ou app do Claude) */
function grupoAtual(){if(!USRINFO||USRINFO.gerente||MODE!=='db')return null;const a=atrib(USRINFO.id),gs=grupos();
  if(a?.ativo===false)return {id:'_bloq',nome:'Bloqueado',perm:{},bloq:1};
  const id=a?.grupo||PERFIL_GRUPO[norm(USRINFO.perfil||'')];return gs.find(g=>g.id===id)||{id:'_sem',nome:'Sem grupo',perm:{}}}
function pode(m,p){const g=grupoAtual();if(!g)return true;const x=g.perm?.[m];if(!x)return false;if(m==='frota'&&p!=='v'&&g.id==='grupo-operacional')return false;/* balanceiro só consulta a frota */return p==='v'?!!x.v:p==='c'?!!x.c:p==='a'?!!x.a:!!x.x?.[p]}
const CFGV=['config','usuarios','grupos'];
const VMOD={acertos:'receber',fechconta:'receber',motoristas:'empresas',abastecimentos:'frota',formas:'tabelas',condicoes:'tabelas',bancos:'tabelas',plano:'tabelas',centros:'tabelas',dre:'indicadores',fechamento:'indicadores',servicos:'produtos',importar:'empresas',usuarios:'config',grupos:'config',config:'config'};
/* relatórios mostram valores: o grupo Operacional (balanceiros) só vê se a opção estiver marcada; os outros grupos veem, a menos que esteja desmarcada */
/* balanceiro (grupo Operacional) vê só as betoneiras na frota */
const soBet=()=>grupoAtual()?.id==='grupo-operacional';
const froVis=()=>soBet()?S.fro.filter(f=>String(f.tipo||'').startsWith('Betoneira')):S.fro;
function relOk(m){const g=grupoAtual();if(!g)return true;const x=g.perm?.[m]?.x||{};return g.id==='grupo-operacional'?x.relatorios===true:x.relatorios!==false}
const modDe=v=>VMOD[v]||MODS.find(([,,tb])=>tb.some(t=>t[0]===v))?.[0];
function viewOk(v){const g=grupoAtual();if(!g)return true;if(v==='inicio'||!v)return !g.soMotorista&&['pagar','receber','indicadores'].some(k=>pode(k,'v'));if(g.soMotorista)return v==='motorista';
  const m=modDe(v);if(!m)return true;if(v==='importar')return pode('empresas','c');if(/^rel-/.test(v)&&!relOk(m))return false;if(soBet()&&(v==='abastecimentos'||v==='produtos'||v==='servicos'||m==='comercial'))return false;return pode(m,'v')}
const modOk=k=>{const m=MODS.find(x=>x[0]===k);return m&&m[2].some(t=>viewOk(t[0]))};
const viewInicial=()=>{const g=grupoAtual();if(!g||viewOk('inicio'))return 'inicio';if(g.inicio&&viewOk(g.inicio))return g.inicio;if(g.soMotorista)return 'motorista';for(const [,,tb] of MODS)for(const [v] of tb)if(viewOk(v))return v;return 'semacesso'};
V.semacesso=()=>{const g=grupoAtual();return `<div class="card"><div class="cb"><h3 style="margin-top:0">${g?.bloq?'Usuário inativo':'Sem permissão de acesso'}</h3>${g?.bloq?'Seu acesso foi desativado.':'Seu usuário ainda não tem um grupo de acesso.'} Peça ao gerente para ajustar em Configurações → Usuários.</div></div>`};
/* ações bloqueadas pelo grupo */
const AMOD=b=>{const tp=b.dataset.id;return cur==='receber'||tp==='R'?'receber':'pagar'};
const GATE={fechAcoes:['indicadores','a'],fechAjRem:['indicadores','a'],obraNova:['comercial','c'],obraNovaDoPed:['comercial','c'],pedDaObra:['comercial','c'],pedNovoM:['comercial','c'],pedNovo:['comercial','c'],orcNovoM:['comercial','c'],orcPed:['comercial','c'],pedCopiar:['comercial','c'],pedCompl:['comercial','c'],pedCanc:['comercial','a'],
  aprovar:['comercial','aprovar'],reprovar:['comercial','aprovar'],aprovarSel:['comercial','aprovar'],empNova:['empresas','c'],empRem:['empresas','a'],empCnpjLote:['empresas','a'],vendNovo:['empresas','c'],vendEd:['empresas','c'],regNova:['comercial','c'],regEd:['comercial','c'],
  ocNova:['compras','c'],compXml:['compras','c'],ocEd:['compras','c'],ocExcluir:['compras','a'],ocCancelar1:['compras','a'],compCod:['compras','c'],ocAprovar:['compras','c'],ocCanc:['compras','a'],ocReceber:['compras','receber'],adv:['producao','c'],carCanc:['producao','c'],carExc:['comercial','c'],acNovo:['receber','c'],remVolFat:['faturamento','c'],fatEd:['faturamento','faturar'],fatEnviar:['faturamento','faturar'],acEd:['receber','c'],acRem:['receber','a'],remNova:['producao','c'],umidSalvar:['producao','c'],remCancel:['faturamento','cancelar'],romper:['laboratorio','c'],labAbrir:['laboratorio','v'],
  faturar:['faturamento','faturar'],fatCliJa:['faturamento','faturar'],fatCanc:['faturamento','cancelar'],osVia:['faturamento','c'],
  titNovo:[AMOD,'c'],titNovoR:['receber','c'],titNovoP:['pagar','c'],nfeXml:['pagar','c'],codLer:['pagar','c'],titRem:[AMOD,'a'],titBaixar:[AMOD,'baixar'],titBaixarSel:[AMOD,'baixar'],titDividir:[AMOD,'parcelar'],estornar:[AMOD,'estornar'],
  antNova:['receber','c'],antCanc:['receber','estornar'],limEd:['empresas','c'],auxNovo:[()=>cur==='motoristas'?'empresas':'tabelas','c'],auxRem:[()=>cur==='motoristas'?'empresas':'tabelas','a'],auxPadrao:['tabelas','c'],planoAplicar:['tabelas','c'],
  insNovo:['produtos','c'],insEd:['produtos','c'],inv:['produtos','estoque'],trNovo:['produtos','c'],veNovo:['frota','c'],unidNova:['config','c'],unidEd:['config','c'],seedDb:['config','c'],anexoRem:[()=>modDe(cur),'a'],
  usrEd:['config','c'],serieCfg:['config','c'],usrNovo:['config','c'],grupoEd:['config','c'],grupoNovo:['config','c'],colunas:['config','c']};
const PNOME={c:'criar/editar',a:'apagar',v:'ver'};
function bloqueado(a,b){const r=GATE[a];if(!r)return false;const m=typeof r[0]==='function'?r[0](b):r[0];if(pode(m,r[1]))return false;
  const x=PMODS.find(z=>z[0]===m);toast(`Seu grupo (${grupoAtual().nome}) não tem permissão para ${PNOME[r[1]]||(x?.[2]||[]).find(y=>y[0]===r[1])?.[1]?.toLowerCase()||r[1]} em ${x?.[1]||m}.`);return true}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(bloqueado(b.dataset.act,b)){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='rf')return;const m=modDe(cur);if(m&&!pode(m,'c')){e.preventDefault();e.stopImmediatePropagation();toast('Seu grupo só pode consultar este módulo.')}},true);
/* desconto e acréscimo na baixa conforme o grupo */
new MutationObserver(()=>{if(!ov.classList.contains('on'))return;const m=cur==='receber'?'receber':'pagar';if(!['receber','pagar'].includes(cur))return;
  [['desc','descontos'],['acr','acrescimos']].forEach(([n,p])=>{const i=dlg.querySelector(`[name=${n}]`);if(i&&!pode(m,p)&&!i.disabled){i.disabled=true;i.placeholder='sem permissão'}})}).observe(document.getElementById('dlg'),{childList:true});
/* consulta: esconde botões de criação quando o grupo só pode ver */
function aplicaPermissoes(){const g=grupoAtual(),m=modDe(cur);document.body.classList.toggle('so-ver',!!(g&&m&&!pode(m,'c')));
  const novo=!g||['comercial','empresas','compras','pagar','receber'].some(k=>pode(k,'c'));document.querySelectorAll('[data-act=plus],#fab').forEach(el=>el.style.display=novo?'':'none');
  document.querySelectorAll('a[href="#config"]').forEach(el=>el.style.display=!g||pode('config','v')?'':'none');
  const f=document.getElementById('pbsair');if(f&&g&&!f.dataset.g){f.dataset.g=1;f.insertAdjacentHTML('afterbegin',`<div class="small">${esc(g.nome)}</div>`)}}
/* ---------- telas de Configurações: Usuários e Grupos de acesso ---------- */
async function carregaUsuarios(){const reg=(await USRAPI.lista().catch(()=>[]))||[],tod=USRAPI.todos?await USRAPI.todos():null;const m=new Map(reg.map(u=>[u.id,u]));(tod||[]).forEach(u=>m.set(u.id,{...m.get(u.id),...u}));window.__usrLista=[...m.values()];window.__usrTodos=!!tod&&tod.length>1;render()}
V.usuarios=()=>{const lst=window.__usrLista||[];if(!window.__usrLista&&USRAPI?.lista)carregaUsuarios();
  if(!USRAPI?.lista)return `<div class="card"><div class="cb">Os usuários e grupos de acesso funcionam na versão do PocketHost, onde cada funcionário entra com e-mail e senha. Aqui no Claude, o acesso é definido pelo compartilhamento do artefato.</div></div>`;
  const gs=grupos(),rows=lst.map(u=>({...u,a:atrib(u.id)}));
  return list({acts:`${USRAPI?.criar&&pode('config','c')?`<button class="btn p" data-act="usrNovo">${I('M12 5v14M5 12h14')}Novo usuário</button>`:''}<span class="small mute">${window.__usrTodos?'':'Para criar usuários por aqui, o gerente precisa da permissão na coleção users do PocketHost (veja o LEIA-ME). '}Quem tem "gerente" marcado tem acesso total.</span>`,sel:false,
    cols:[{h:'Nome',f:u=>`<b>${esc(u.name||'')}</b>`,t:u=>u.name},{h:'E-mail',f:u=>esc(u.email||''),t:u=>u.email},{h:'Grupo de acesso',f:u=>u.gerente?'<b>Gerente (acesso total)</b>':esc(gs.find(g=>g.id===(u.a?.grupo||PERFIL_GRUPO[norm(u.perfil||'')]))?.nome||'Sem grupo')},{h:'Função',f:u=>esc(u.a?.funcao||'')},{h:'Status',f:u=>chip(u.a?.ativo===false?'Inativo':'Ativo')}],rows,open:'usrEd'})};
XA.usrEd=(b,id)=>{const u=(window.__usrLista||[]).find(x=>x.id===id);if(!u)return;const a=atrib(id)||{};
  form(`Usuário · ${u.name||u.email}`,[{k:'nome',l:'Nome',v:u.name||'',ro:1},{k:'email',l:'E-mail',v:u.email||'',ro:1},{k:'senha',l:'Nova senha (deixe em branco para manter)',t:'password'},{k:'grupo',l:'Grupo de acesso',opts:grupos().map(g=>[g.id,g.nome]),v:a.grupo||PERFIL_GRUPO[norm(u.perfil||'')]||'',req:1},{k:'funcao',l:'Função',opts:FUNCOES.map(x=>[x,x]),v:a.funcao||''},{k:'equipe',l:'Funcionário (Cadastros → Funcionários)',opts:tabL('mot').map(m=>[m.id,`${m.nome} · ${m.func||''}${m.veic?' · '+m.veic:''}`]),v:a.equipe||tabL('mot').find(m=>m.email&&norm(m.email)===norm(u.email||''))?.id||''},{k:'ativo',l:'Ativo',t:'check',v:a.ativo!==false}],d=>{
    if(d.senha){if(d.senha.length<8){toast('A senha precisa ter pelo menos 8 caracteres.');return false}USRAPI.alterar(id,{password:d.senha,passwordConfirm:d.senha}).then(()=>toast('Senha alterada.')).catch(e=>setTimeout(()=>erroDlg('Não foi possível trocar a senha',e),300))}
    let r=atrib(id);if(!r){r={id:'usr-'+docId(id),lista:'usr',uid:id};S.tab.push(r)}Object.assign(r,{nome:u.name||u.email,email:u.email,grupo:d.grupo,funcao:d.funcao,equipe:d.equipe||'',ativo:!!d.ativo,...carimbo()});/* liga os dois lados: o funcionário escolhido recebe o e-mail do login */S.tab.forEach(x=>{if(x.lista==='usr'&&x!==r&&d.equipe&&x.equipe===d.equipe)x.equipe=''});const fm=tabL('mot').find(m=>m.id===d.equipe);if(fm&&!fm.email)fm.email=u.email;sincAdmin(id,d.grupo,u.gerente);toast('Usuário atualizado.')},'Salvar',
    '<div class="cb small mute">Grupos com "Configurações e usuários: criar/editar" marcado (como a Diretoria) podem criar usuários e trocar senhas; o app libera isso no servidor ao salvar.</div>')};
/* grupos que administram usuários recebem a marca "gerente" no PocketHost, que é o que o servidor confere */
/* acesso financeiro no servidor (campo "fin" do usuário, se existir no PocketBase): grupos que veem pagar/receber/faturamento/DRE */
function sincFin(id,grupoId){const g=grupos().find(x=>x.id===grupoId)?.perm||{};const fin=!!(g.pagar?.v||g.receber?.v||g.faturamento?.v||g.indicadores?.v||g.config?.c);if(!USRAPI?.alterar||id===USRINFO?.id)return;USRAPI.alterar(id,{fin}).catch(()=>{})}
function sincAdmin(id,grupoId,atual){sincFin(id,grupoId);const quer=!!grupos().find(g=>g.id===grupoId)?.perm?.config?.c;if(quer===!!atual||id===USRINFO?.id||!USRAPI?.alterar)return;
  USRAPI.alterar(id,{gerente:quer}).then(()=>{window.__usrLista=null;render()}).catch(e=>setTimeout(()=>erroDlg('O grupo foi salvo, mas não foi possível ajustar a permissão no servidor',e),300))}
V.grupos=()=>list({acts:`<button class="btn p" data-act="grupoNovo">${I('M12 5v14M5 12h14')}Novo grupo</button><span class="small mute">Defina o que cada grupo pode ver, criar/editar e apagar em cada módulo, como no SIGA.</span>`,sel:false,
  cols:[{h:'Grupo',f:g=>`<b>${esc(g.nome)}</b>${g.padrao?' <span class="small mute">(padrão)</span>':''}`,t:g=>g.nome},{h:'Módulos que vê',f:g=>`<span class="small">${g.soMotorista?'Só o App do motorista':PMODS.filter(([k])=>g.perm?.[k]?.v).map(m=>m[1].split(' ')[0]).join(', ')||'—'}</span>`},{h:'Usuários',n:1,f:g=>S.tab.filter(x=>x.lista==='usr'&&x.grupo===g.id).length}],rows:grupos(),open:'grupoEd'});
XA.grupoNovo=()=>XA.grupoEd(null,'');
XA.grupoEd=(b,id)=>{const g=grupos().find(x=>x.id===id)||{id:'',nome:'',perm:{}};
  const ck=(n,v)=>`<input type="checkbox" name="${n}" value="1" ${v?'checked':''}>`;
  const tb=`<div class="cb"><div class="scroll"><table class="pm"><thead><tr><th>Módulo</th><th>Ver</th><th>Criar/editar</th><th>Apagar</th></tr></thead><tbody>${PMODS.map(([k,l,xs])=>{const p=g.perm?.[k]||{};
    return `<tr><td><b>${esc(l)}</b>${(xs||[]).length?`<div class="small" style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px 12px">${xs.map(([x,xl])=>`<label style="display:inline-flex;gap:4px;align-items:center">${ck(`p_${k}_x_${x}`,p.x?.[x])}${esc(xl)}</label>`).join('')}</div>`:''}</td><td>${ck(`p_${k}_v`,p.v)}</td><td>${ck(`p_${k}_c`,p.c)}</td><td>${ck(`p_${k}_a`,p.a)}</td></tr>`}).join('')}</tbody></table></div></div>`;
  form(g.id?`Grupo ${g.nome}`:'Novo grupo',[{k:'nome',l:'Nome do grupo',v:g.nome,req:1},{k:'soMot',l:'Só App do motorista',t:'check',v:g.soMotorista}],d=>{
    const perm={};PMODS.forEach(([k,,xs])=>{perm[k]={v:!!d[`p_${k}_v`],c:!!d[`p_${k}_c`],a:!!d[`p_${k}_a`],x:Object.fromEntries((xs||[]).map(([x])=>[x,!!d[`p_${k}_x_${x}`]]))};if(perm[k].c||perm[k].a)perm[k].v=true});
    if(!tabL('grupo').length)GRUPOS_PADRAO.forEach(x=>S.tab.push({...x,lista:'grupo',perm:JSON.parse(JSON.stringify(x.perm))}));
    let r=S.tab.find(x=>x.lista==='grupo'&&x.id===g.id);if(!r){r={id:'grupo-'+docId(norm(d.nome).replace(/\s+/g,'-'))+(S.tab.some(x=>x.id==='grupo-'+docId(norm(d.nome)))?'-'+uid(''):''),lista:'grupo'};S.tab.push(r)}
    Object.assign(r,{nome:d.nome.trim(),perm,soMotorista:!!d.soMot,...carimbo()});toast(`Grupo ${r.nome} salvo.`)},'Salvar',tb)};
/* ---------- Colunas das listagens (Configurações gerais do SIGA) ---------- */
const colCfg=()=>S.tab.find(x=>x.id==='cfg-colunas');
const colChave=()=>cur+':'+(Q[cur+'.sg']||'');
const colOcultas=()=>new Set(colCfg()?.[colChave()]||[]);
XA.colunas=(b)=>{const hs=JSON.parse(b.dataset.h||'[]'),oc=colOcultas();
  form('Colunas desta listagem',hs.map((h,i)=>({k:'c'+i,l:h,t:'check',v:!oc.has(h)})),d=>{let c=colCfg();if(!c){c={id:'cfg-colunas',lista:'cfg',nome:'Colunas'};S.tab.push(c)}c[colChave()]=hs.filter((h,i)=>!d['c'+i]);toast('Colunas atualizadas para todos os usuários.')},'Salvar',
  '<div class="cb small mute">Vale para todos os usuários. Desmarque as colunas que não quer ver.</div>')};

XA.usrNovo=(b)=>{const eq=b?.dataset?.eq||'',fm=eq?tabL('mot').find(m=>m.id===eq):null,FG={BALANCEIRO:'grupo-operacional',MOTORISTA:'grupo-motorista',BOMBISTA:'grupo-motorista',FINANCEIRO:'grupo-financeiro',VENDEDOR:'grupo-comercial'};form('Novo usuário',[{k:'nome',l:'Nome',req:1,w:1,v:fm?.nome||''},{k:'email',l:'E-mail (login)',t:'email',req:1,v:fm?.email||''},{k:'senha',l:'Senha inicial (mín. 8) — a própria pessoa digita',t:'password',req:1},{k:'grupo',l:'Grupo de acesso',opts:grupos().map(g=>[g.id,g.nome]),req:1,v:FG[fm?.func]||''},{k:'funcao',l:'Função',opts:FUNCOES.map(x=>[x,x]),v:FUNCOES.find(x=>norm(x)===norm(fm?.func||''))||''},{k:'equipe',l:'Funcionário (Cadastros → Funcionários)',opts:tabL('mot').map(m=>[m.id,m.nome]),v:fm?.id||''}],d=>{
  if(d.senha.length<8){toast('A senha precisa ter pelo menos 8 caracteres.');return false}
  USRAPI.criar(d).then(u=>{S.tab.push({id:'usr-'+docId(u.id),lista:'usr',uid:u.id,nome:d.nome,email:d.email,grupo:d.grupo,funcao:d.funcao,equipe:d.equipe||'',ativo:true,...carimbo()});{const m=tabL('mot').find(x=>x.id===d.equipe);if(m&&!m.email)m.email=d.email}save();window.__usrLista=null;sincAdmin(u.id,d.grupo,false);toast(`Usuário ${d.nome} criado. Login: ${d.email}.`);render()})
    .catch(e=>erroDlg('Não foi possível criar o usuário',e))},'Criar usuário')};
function erroDlg(t,e){const campos=Object.entries(e?.data?.data||{}).map(([k,v])=>`<li><b>${esc(k)}</b>: ${esc(v?.message||JSON.stringify(v))}</li>`).join('');
  dlg.innerHTML=`<h3>${esc(t)}</h3><div class="cb"><p>${esc(e?.message||String(e))}${e?.status?` <span class="small mute">(código ${e.status})</span>`:''}</p>${campos?`<ul>${campos}</ul>`:''}${e?.status===403||e?.status===404?'<p class="small">O servidor recusou: confira se o seu usuário tem "gerente" marcado e se as regras da coleção users foram salvas. Depois saia e entre de novo no app.</p>':''}</div><div class="acts"><button type="button" class="btn p" data-act="close">Fechar</button></div>`;onSave=null;ov.classList.add('on')}
