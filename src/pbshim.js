/* Adaptador PocketBase (PocketHost): oferece ao app as mesmas funções da plataforma do Claude (db, user, downloads, impressão, anexos) usando a API REST e o realtime do PocketBase. */
(()=>{
const qs=new URLSearchParams(location.search);
const normPB=u=>{u=String(u||'').trim().replace(/\s+/g,'');if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u;try{return new URL(u).origin}catch(e){return ''}};
if(qs.get('pb'))try{localStorage.setItem('erp.pb',normPB(qs.get('pb')))}catch(e){}
const LOCAL=!location.protocol.startsWith('http');
const PB_PADRAO='https://gcmix.pockethost.io',salvo=(()=>{try{return localStorage.getItem('erp.pb')}catch(e){return ''}})();
const PB=(window.__PB_MESMA_ORIGEM&&!LOCAL)||/\.pockethost\.io$/.test(location.hostname)?location.origin:(normPB(salvo)||PB_PADRAO);
const COL='erp_docs',ARQ='erp_arquivos';
let token='',user=null;try{const a=JSON.parse(localStorage.getItem('erp.auth')||'null');if(a){token=a.token;user=a.record}}catch(e){}
const guarda=()=>{try{localStorage.setItem('erp.auth',JSON.stringify(token?{token,record:user}:null))}catch(e){}};
async function api(path,opt={}){const h={...(opt.headers||{})};if(token)h.Authorization=token;if(opt.json!==undefined){h['Content-Type']='application/json';opt.body=JSON.stringify(opt.json)}
  const r=await fetch(PB+path,{method:opt.method||'GET',headers:h,body:opt.body});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok){const e=new Error(j?.message||('Erro '+r.status));e.status=r.status;e.data=j;throw e}return j}
/* id fixo de 15 caracteres [a-z0-9] calculado de coleção/chave: o mesmo registro sempre cai no mesmo id */
function rid(s){let h1=0x811c9dc5,h2=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=Math.imul(h2^c,2654435761)>>>0}
  return (h1.toString(36)+h2.toString(36)+'0000000000').slice(0,15).padStart(15,'0').replace(/[^a-z0-9]/g,'0')}
/* ---------- tela de login ---------- */
function login(msg){return new Promise(res=>{const d=document.createElement('div');d.id='pblogin';
  d.innerHTML=`<style>#pblogin{position:fixed;inset:0;z-index:9999;background:#2b2e31;display:grid;place-items:center;font-family:Roboto,Arial,sans-serif}#pblogin form{background:#fff;border-radius:8px;padding:28px;width:min(92vw,360px);display:grid;gap:14px}#pblogin h1{margin:0;font-size:22px}#pblogin label{display:grid;gap:4px;font-size:12px;color:#666;text-transform:uppercase}#pblogin input{font-size:16px;padding:10px;border:1px solid #ccc;border-radius:6px}#pblogin button{background:#43a047;color:#fff;border:0;border-radius:6px;padding:12px;font-size:15px;font-weight:500;cursor:pointer}#pblogin .m{color:#c62828;font-size:13px;min-height:16px}#pblogin small{color:#888}</style>
  <form>${(()=>{let lg='';try{lg=localStorage.getItem('erp.logo')||''}catch(e){}const src=lg||(LOCAL?'':'logo.jpg');return src?`<img src="${src}" alt="" style="width:100%;max-height:110px;object-fit:contain;border-radius:6px" onerror="this.remove();document.getElementById('pbtit').style.display=''"><h1 id="pbtit" style="display:none">USINA <small>ERP concreto</small></h1>`:'<h1>USINA <small>ERP concreto</small></h1>'})()}${LOCAL?`<label>Servidor<input name="srv" value="${PB}" placeholder="https://gcmix.pockethost.io" required></label>`:''}<label>E-mail<input name="email" type="email" autocomplete="username" required></label><label>Senha<input name="senha" type="password" autocomplete="current-password" required></label><div class="m">${msg||''}</div><button>Entrar</button><small>Acesso criado pelo administrador no painel do PocketHost.</small></form>`;
  document.body.appendChild(d);d.querySelector('input').focus();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),m=d.querySelector('.m');m.textContent='Entrando…';
    try{if(LOCAL&&normPB(f.get('srv'))!==PB){localStorage.setItem('erp.pb',normPB(f.get('srv')));location.replace(location.href.split('?')[0]);return}
      const j=await api('/api/collections/users/auth-with-password',{method:'POST',json:{identity:f.get('email'),password:f.get('senha')}});token=j.token;user=j.record;guarda();d.remove();res()}
    catch(x){m.textContent=x.status===400?'E-mail ou senha incorretos.':`Não foi possível conectar ao servidor ${PB||'(sem endereço)'}${x.status?' (erro '+x.status+')':' ('+(x.message||'rede')+')'}.`}}})}
async function garantirLogin(){
  if(token){try{const j=await api('/api/collections/users/auth-refresh',{method:'POST'});token=j.token;user=j.record;guarda();return}catch(e){if(e.status!==401&&e.status!==403&&e.status!==404)throw e;token='';user=null;guarda()}}
  await login()}
function sair(){token='';user=null;guarda();location.reload()}
/* ---------- banco: coleções com onSnapshot, doc().set() e doc().delete() ---------- */
const store={},ouv={},prontos=new Set();let carregado=null;
function avisa(col){(ouv[col]||[]).forEach(f=>{clearTimeout(f.t);f.t=setTimeout(()=>f.cb({docs:Object.values(store[col]||{}).map(r=>({id:r.chave,data:()=>r.data||{}}))}),40)})}
/* cópia local (IndexedDB): o app abre na hora com a última cópia e atualiza em segundo plano */
const IDBK=()=>'snap2:'+PB+'|'+COL;/* v2: descarta cópias incompletas de 14/12 *//* mesma cópia para qualquer usuário do aparelho: os dados são os mesmos */
function idb(){return new Promise((ok,er)=>{try{const r=indexedDB.open('erp-cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>er(r.error)}catch(e){er(e)}})}
async function idbGet(k){try{const d=await idb();return await new Promise(ok=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})}catch(e){return null}}
async function idbSet(k,v){try{const d=await idb();await new Promise(ok=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;t.onerror=ok;t.onabort=ok})}catch(e){}}
let sujo=false,tFull=0;function salvarCopia(){sujo=false;const recs=[];Object.values(store).forEach(m=>Object.values(m).forEach(r=>recs.push({id:r.id,col:r.col,chave:r.chave,data:r.data,updated:r.updated})));window.__erpCache='salvando '+recs.length;return idbSet(IDBK(),{t:Date.now(),tFull,ult:ultAtu,recs}).then(()=>{window.__erpCache='salvo '+recs.length})}
setInterval(()=>{if(sujo&&ultCarga)salvarCopia()},180000);
/* exclusão 'macia': o registro apagado fica com data._del, assim todo aparelho (até os com cópia local) fica sabendo */
function poe(st,r){if(r?.data&&r.data._del){if(st[r.col])delete st[r.col][r.chave]}else (st[r.col]=st[r.col]||{})[r.chave]=r}
async function carregar(){/* páginas em sequência (o PocketHost recusa pedidos simultâneos), com nova tentativa em falha de rede */
  const pg=async p=>{for(let t=0;;t++){try{return await api(`/api/collections/${COL}/records?page=${p}&perPage=500&skipTotal=1&sort=col`)}catch(e){if(t>=2||e.status===401||e.status===403)throw e;await new Promise(r=>setTimeout(r,1500*(t+1)))}}};
  const todos=[];for(let p=1;;p++){const j=await pg(p);todos.push(...j.items);if(!j.items.length||j.items.length<500)break}/* só para quando vier página incompleta (o servidor limita a 500) */
  const novo={};let ult='';todos.forEach(r=>{poe(novo,r);if(r.updated>ult)ult=r.updated});
  Object.keys(store).forEach(k=>delete store[k]);Object.assign(store,novo);if(ult>ultAtu)ultAtu=ult;ultCarga=Date.now();tFull=Date.now();salvarCopia()}
async function inicial(){const c=await idbGet(IDBK());
  window.__erpCache=c?'achado '+(c.recs||[]).length:'sem cópia';if(c&&c.recs&&Date.now()-c.t<3*864e5){c.recs.forEach(r=>poe(store,r));ultAtu=c.ult||'';
    /* abre já com a cópia; a carga completa roda em segundo plano e corrige o que mudou ou foi apagado */
    tFull=c.tFull||0;const inc=Date.now()-tFull<20*3600e3;
    /* até 20 h depois da última carga completa, busca só o que mudou; passado isso, recarrega tudo em segundo plano (pega exclusões) */
    setTimeout(()=>(inc?(ultCarga=Date.now(),atualizar().then(()=>{sujo=true;salvarCopia()})):carregar()).then(()=>Object.keys(ouv).forEach(avisa)).catch(e=>console.warn('recarga',e)),300);return}
  return carregar()}
/* ao reconectar: busca só o que mudou (economiza o limite de acessos); recarga completa no máximo a cada 2 h */
let ultAtu='',ultCarga=0;
async function atualizar(){if(!ultAtu||Date.now()-ultCarga>120*60000)return carregar();let page=1;const f=encodeURIComponent(`updated>="${ultAtu}"`);
  for(;;){const j=await api(`/api/collections/${COL}/records?page=${page}&perPage=500&skipTotal=1&filter=${f}`);j.items.forEach(r=>{poe(store,r);if(r.updated>ultAtu)ultAtu=r.updated});if(j.items.length<500)break;page++}}
let espera=5000;
async function tempoReal(){if(window.__pbES&&window.__pbES.readyState!==2)return;
  const es=new EventSource(PB+'/api/realtime');
  es.addEventListener('PB_CONNECT',async ev=>{espera=5000;const id=JSON.parse(ev.data).clientId;
    try{await api('/api/realtime',{method:'POST',json:{clientId:id,subscriptions:[COL+'/*']}})}catch(e){console.warn('realtime',e)}
    if(prontos.has('reconectar'))atualizar().then(()=>Object.keys(ouv).forEach(avisa)).catch(()=>{});prontos.add('reconectar')});
  es.addEventListener(COL+'/*',ev=>{const {action,record:r}=JSON.parse(ev.data);const s=(store[r.col]=store[r.col]||{});
    if(action==='delete'||r.data?._del)delete s[r.chave];else{s[r.chave]=r}if(r.updated>ultAtu)ultAtu=r.updated;sujo=true;avisa(r.col)});
  es.onerror=()=>{if(es.readyState===2){setTimeout(tempoReal,espera);espera=Math.min(espera*2,300000)}};
  window.__pbES=es}
/* gravação em lote: junta as alterações e envia num só pedido (Batch API do PocketBase), para não estourar o limite de pedidos por hora */
let fila=[],tmr=null,loteOk=true;
function enfileirar(col,chave,id,data){return new Promise((res,rej)=>{fila.push({col,chave,id,data,res,rej});clearTimeout(tmr);tmr=setTimeout(enviar,250)})}
async function umPorUm(it){const s=(store[it.col]=store[it.col]||{}),body={col:it.col,chave:it.chave,data:it.data},
  patch=()=>api(`/api/collections/${COL}/records/${it.id}`,{method:'PATCH',json:body}),post=()=>api(`/api/collections/${COL}/records`,{method:'POST',json:{id:it.id,...body}});
  let r;if(s[it.chave]){try{r=await patch()}catch(e){if(e.status!==404)throw e;r=await post()}}else{try{r=await post()}catch(e){if(e.status!==400)throw e;r=await patch()}}poe(store,r)}
let enviando=false;
async function enviar(){if(enviando)return;enviando=true;try{while(fila.length)await enviarLote(fila.splice(0,50))}finally{enviando=false}}
async function enviarLote(lote){
  if(loteOk&&lote.length>1){try{const j=await api('/api/batch',{method:'POST',json:{requests:lote.map(it=>({method:'PUT',url:`/api/collections/${COL}/records`,body:{id:it.id,col:it.col,chave:it.chave,data:it.data}}))}});
      lote.forEach((it,k)=>{const r=j?.[k]?.body;if(r&&r.id)poe(store,r);it.res()});return}
    catch(e){if(e.status===429){lote.forEach(it=>it.rej(new Error('limite de pedidos do servidor atingido; tente em alguns minutos')));return}
      if(e.status===400||e.status===403||e.status===404)loteOk=false;else{lote.forEach(it=>it.rej(e));return}}}
  for(const it of lote){try{await umPorUm(it);it.res()}catch(e){it.rej(e)}}}
const db={collection(col){return {
  onSnapshot(cb,err){(ouv[col]=ouv[col]||[]).push({cb});(carregado=carregado||inicial().then(r=>{tempoReal();return r})).then(()=>avisa(col)).catch(e=>{console.error(e);err&&err(e)});return ()=>{ouv[col]=ouv[col].filter(x=>x.cb!==cb)}},
  doc(chave){const id=rid(col+'/'+chave);return {
    set(data){return enfileirar(col,chave,id,data).then(r=>{try{window.__espelho?.(col,chave,data)}catch(e){}return r})},
    async delete(){const old=store[col]?.[chave]?.data;await enfileirar(col,chave,id,{_del:true,em:new Date().toISOString()});if(store[col])delete store[col][chave];try{window.__espelho?.(col,chave,null,old)}catch(e){}}}}}}};
/* ---------- usuários: nome de quem lançou e perfil de gerente ---------- */
const usuario={id:async()=>user?.id||'',
  canEdit:async()=>!!(user?.gerente||user?.perfil==='gerente'||user?.perfil==='admin'),
  perfil:async()=>user?.gerente?'':String(user?.perfil||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),
  info:async()=>user?{id:user.id,name:user.name||user.email,email:user.email,gerente:!!user.gerente,perfil:String(user.perfil||'')}:null,
  criar:async d=>api('/api/collections/users/records',{method:'POST',json:{email:d.email,password:d.senha,passwordConfirm:d.senha,name:d.nome,emailVisibility:true}}),
  alterar:async(id,d)=>api('/api/collections/users/records/'+id,{method:'PATCH',json:d}),
  todos:async()=>{try{const j=await api('/api/collections/users/records?perPage=500&sort=name');return j.items.map(u=>({id:u.id,name:u.name||u.email,email:u.email,gerente:!!u.gerente,perfil:String(u.perfil||'')}))}catch(e){return null}},
  lista:async()=>Object.values(store.usuarios||{}).map(r=>r.data).filter(Boolean),
  profiles:async ids=>{const o={};ids.forEach(i=>{const r=store.usuarios?.[i]?.data;o[i]={name:r?.name||(i===user?.id?(user?.name||user?.email):'Usuário')}});return o}};
async function registrarUsuario(){try{await db.collection('usuarios').doc(user.id).set({id:user.id,name:user.name||user.email,email:user.email,gerente:!!user.gerente,perfil:String(user.perfil||'')})}catch(e){}}
/* ---------- anexos no PocketBase ---------- */
const anexos={async upload(f){const fd=new FormData();fd.append('arquivo',f);fd.append('nome',f.name);
  const r=await fetch(PB+`/api/collections/${ARQ}/records`,{method:'POST',headers:{Authorization:token},body:fd});const j=await r.json();if(!r.ok)throw new Error(j?.message||'upload');
  return {id:`${j.id}/${j.arquivo}`,contentType:f.type}}};
window.__blobUrl=id=>`${PB}/api/files/${ARQ}/${id}`;
/* ---------- downloads e impressão no navegador ---------- */
const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:/\.json$/.test(filename)?'application/json':/\.html?$/.test(filename)?'text/html':'text/plain'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};
const desktop={window:{print:async()=>{window.print()}}};
/* ---------- ponto de entrada usado pelo app ---------- */
let pronto=null;
const iniciar=()=>pronto=pronto||(async()=>{if(!PB){await login();return}await garantirLogin();await registrarUsuario();botaoSair()})();
function botaoSair(){const f=document.querySelector('nav .foot');if(!f||document.getElementById('pbsair'))return;const rb=document.getElementById('rb');if(rb)rb.style.display='none';
  const b=document.createElement('div');b.id='pbsair';b.style.cssText='margin-top:6px;font-size:12px';b.innerHTML=`${(user.name||user.email).replace(/[<>&"]/g,'')}${user.gerente?' · gerente':user.perfil?' · '+String(user.perfil).replace(/[<>&"]/g,''):''}<br><button type="button" style="margin-top:6px">Sair</button>`;
  b.querySelector('button').onclick=sair;b.querySelector('button').className=rb?.className||'';f.appendChild(b)}
window.addEventListener('pagehide',()=>{try{window.__pbES?.close()}catch(e){}});
window.claude={use:async n=>{await iniciar();return {db,user:usuario,downloads,desktop,assets:anexos}[n]||null}};
})();
