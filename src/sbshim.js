/* Adaptador Supabase: oferece ao app as mesmas funções da plataforma do Claude (db, user, downloads, impressão, anexos) usando a API REST do Supabase (PostgREST, Auth e Storage). Usado pelos ERPs de outras empresas (ex.: G. C. Concreto). */
(()=>{
const CFG=window.__SB||{};const SB=CFG.url,KEYA=CFG.anon,T=CFG.tabela||'gcc_docs',TM=CFG.membros||'gcc_membros',BK=CFG.bucket||'gcc-arquivos',NS=CFG.ns||'gcc';
const LS=k=>NS+'.'+k;
let ses=null,user=null;try{ses=JSON.parse(localStorage.getItem(LS('auth'))||'null')}catch(e){}
const guarda=()=>{try{localStorage.setItem(LS('auth'),JSON.stringify(ses))}catch(e){}};
async function req(path,opt={}){const h={apikey:KEYA,...(opt.headers||{})};h.Authorization='Bearer '+(opt.anon||!ses?KEYA:ses.access_token);
  if(opt.json!==undefined){h['Content-Type']='application/json';opt.body=JSON.stringify(opt.json)}
  const r=await fetch(SB+path,{method:opt.method||'GET',headers:h,body:opt.body});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok){const e=new Error(j?.msg||j?.message||j?.error_description||j?.error||('Erro '+r.status));e.status=r.status;e.data=j;throw e}return j}
function rid(s){let h1=0x811c9dc5,h2=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=Math.imul(h2^c,2654435761)>>>0}
  return (h1.toString(36)+h2.toString(36)+'0000000000').slice(0,15).padStart(15,'0').replace(/[^a-z0-9]/g,'0')}
const salvaSes=j=>{ses={access_token:j.access_token,refresh_token:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user?.id,email:j.user?.email};guarda()};
const lerSes=()=>{try{return JSON.parse(localStorage.getItem(LS('auth'))||'null')}catch(e){return null}};
window.addEventListener('storage',e=>{if(e.key===LS('auth')){const s=lerSes();if(s&&s.access_token)ses=s}});
/* várias abas abertas: só uma renova; as outras aproveitam a sessão nova gravada no navegador */
async function renovar(){const s2=lerSes();if(s2?.access_token&&s2.access_token!==ses?.access_token&&s2.exp-Date.now()>5*60000){ses=s2;return}
  if(!ses?.refresh_token)throw Object.assign(new Error('sem sessão'),{status:401});
  try{const j=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',anon:1,json:{refresh_token:ses.refresh_token}});salvaSes(j)}
  catch(e){await new Promise(r=>setTimeout(r,800));const s3=lerSes();if(s3?.access_token&&s3.access_token!==ses?.access_token&&s3.exp>Date.now()){ses=s3;return}throw e}}
/* se o login acabou (ex.: "Sair" em outro app da mesma conta), mostra a tela de entrar por cima, sem perder o que está aberto */
setInterval(()=>{if(ses&&ses.exp-Date.now()<10*60000)renovar().catch(e=>{if((e.status===400||e.status===401)&&!document.getElementById('pblogin')){const em=ses?.email;login().then(()=>{if(em&&ses?.email!==em)location.reload()})}})},60000);
/* ---------- tela de login ---------- */
function tela(html,onsub){return new Promise(res=>{let d=document.getElementById('pblogin');if(d)d.remove();d=document.createElement('div');d.id='pblogin';
  d.innerHTML=`<style>#pblogin{position:fixed;inset:0;z-index:9999;background:#2b2e31;display:grid;place-items:center;font-family:Roboto,Arial,sans-serif}#pblogin form{background:#fff;border-radius:8px;padding:28px;width:min(92vw,360px);display:grid;gap:14px}#pblogin h1{margin:0;font-size:20px}#pblogin label{display:grid;gap:4px;font-size:12px;color:#666;text-transform:uppercase}#pblogin input{font:inherit;font-size:15px;padding:10px;border:1px solid #ccc;border-radius:4px}#pblogin button{font:inherit;padding:11px;border:0;border-radius:4px;background:#43a047;color:#fff;font-weight:500;cursor:pointer}#pblogin .m{font-size:13px;color:#c62828;min-height:16px}#pblogin .lk{background:none;color:#1565c0;padding:0;font-weight:400;text-align:left}</style>
  <form><h1>${(CFG.titulo||'ERP').replace(/[<>&]/g,'')}</h1>${html}<div class="m"></div></form>`;
  document.body.appendChild(d);const f=d.querySelector('form');f.querySelector('input')?.focus();onsub(d,f,res)})}
function login(){return tela(`<label>E-mail<input name="email" type="email" required autocomplete="username"></label><label>Senha<input name="senha" type="password" required autocomplete="current-password"></label><button type="submit">Entrar</button><button type="button" class="lk" data-a="novo">Primeiro acesso? Criar minha conta</button><button type="button" class="lk" data-a="esq">Esqueci a senha</button>`,(d,f,res)=>{const m=d.querySelector('.m');
  f.onsubmit=async e=>{e.preventDefault();const x=new FormData(f);m.textContent='Entrando…';
    try{const j=await req('/auth/v1/token?grant_type=password',{method:'POST',anon:1,json:{email:x.get('email'),password:x.get('senha')}});salvaSes(j);d.remove();res()}
    catch(er){m.textContent=er.status===400?'E-mail ou senha incorretos (ou e-mail ainda não confirmado).':'Não foi possível conectar ('+(er.message||'rede')+').'}};
  f.querySelector('[data-a="novo"]').onclick=()=>{d.remove();cadastro().then(res)};
  f.querySelector('[data-a="esq"]').onclick=async()=>{const em=f.email.value;if(!em){m.textContent='Digite seu e-mail acima.';return}try{await req('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',anon:1,json:{email:em}});m.style.color='#2e7d32';m.textContent='Enviamos um link para redefinir a senha.'}catch(er){m.textContent='Não foi possível enviar ('+er.message+').'}}})}
function cadastro(){return tela(`<label>Nome<input name="nome" required></label><label>E-mail<input name="email" type="email" required></label><label>Senha (mín. 8)<input name="senha" type="password" minlength="8" required autocomplete="new-password"></label><button type="submit">Criar conta</button><button type="button" class="lk" data-a="v">Voltar</button>`,(d,f,res)=>{const m=d.querySelector('.m');
  f.querySelector('[data-a="v"]').onclick=()=>{d.remove();login().then(res)};
  f.onsubmit=async e=>{e.preventDefault();const x=new FormData(f);m.textContent='Criando…';
    try{const j=await req('/auth/v1/signup',{method:'POST',anon:1,json:{email:x.get('email'),password:x.get('senha'),data:{name:x.get('nome')}}});
      if(j.access_token){salvaSes(j);try{await req('/rest/v1/'+TM,{method:'POST',json:{user_id:j.user.id,email:j.user.email,nome:x.get('nome'),ativo:false,gerente:false},headers:{Prefer:'return=minimal'}})}catch(er){}d.remove();res()}
      else{m.style.color='#2e7d32';m.textContent='Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.'}}
    catch(er){m.style.color='#c62828';m.textContent='Não foi possível criar ('+er.message+').'}}})}
async function membro(){const r=await req(`/rest/v1/${TM}?user_id=eq.${ses.uid}&select=*`);let mb=r[0];
  if(!mb){try{await req('/rest/v1/'+TM,{method:'POST',json:{user_id:ses.uid,email:ses.email,nome:ses.email,ativo:false,gerente:false},headers:{Prefer:'return=minimal'}})}catch(e){}mb={ativo:false}}
  return mb}
async function trataLink(){const h=new URLSearchParams(location.hash.replace(/^#/,''));const at=h.get('access_token');
  if(h.get('error_description')){history.replaceState(null,'',location.pathname);await tela(`<p style="margin:0;font-size:14px">O link do e-mail expirou ou já foi usado. Peça um novo em "Esqueci a senha".</p><button type="submit">Voltar</button>`,(d,f,res)=>{f.onsubmit=e=>{e.preventDefault();d.remove();res()}});return}
  if(!at)return;const tipo=h.get('type');ses={access_token:at,refresh_token:h.get('refresh_token'),exp:Date.now()+(+h.get('expires_in')||3600)*1000};
  try{const u=await req('/auth/v1/user');ses.uid=u.id;ses.email=u.email}catch(e){ses=null;guarda();history.replaceState(null,'',location.pathname);return}guarda();history.replaceState(null,'',location.pathname);
  if(tipo==='recovery'||tipo==='invite')await tela(`<p style="margin:0;font-size:14px">Defina a nova senha de <b>${String(ses.email).replace(/[<>&]/g,'')}</b>.</p><label>Nova senha (mín. 8)<input name="s1" type="password" minlength="8" required autocomplete="new-password"></label><label>Repita a senha<input name="s2" type="password" minlength="8" required autocomplete="new-password"></label><button type="submit">Salvar senha</button>`,(d,f,res)=>{const m=d.querySelector('.m');
    f.onsubmit=async e=>{e.preventDefault();if(f.s1.value!==f.s2.value){m.textContent='As senhas não conferem.';return}m.textContent='Salvando…';try{await req('/auth/v1/user',{method:'PUT',json:{password:f.s1.value}});d.remove();res()}catch(er){m.textContent='Não foi possível salvar ('+er.message+').'}}})}
async function garantirLogin(){await trataLink();
  for(;;){if(!ses){await login();continue}
    try{if(ses.exp-Date.now()<5*60000)await renovar();const mb=await membro();
      if(!mb.ativo){await tela(`<p style="margin:0;font-size:14px;line-height:1.5">Sua conta <b>${String(ses.email).replace(/[<>&]/g,'')}</b> foi criada e está aguardando liberação de um gerente.</p><button type="submit">Tentar de novo</button><button type="button" class="lk" data-a="s">Sair</button>`,(d,f,res)=>{f.onsubmit=e=>{e.preventDefault();d.remove();res()};f.querySelector('[data-a="s"]').onclick=()=>{ses=null;guarda();d.remove();res()}});continue}
      user={id:ses.uid,email:mb.email||ses.email,name:mb.nome||ses.email,gerente:!!mb.gerente,perfil:mb.perfil||'',fin:!!mb.fin};return}
    catch(e){if(e.status===401||e.status===400||e.status===403){const s4=lerSes();if(s4?.access_token&&s4.access_token!==ses?.access_token){ses=s4;continue}ses=null;guarda();continue}throw e}}}
function sair(){ses=null;user=null;guarda();location.reload()}
/* ---------- banco: coleções com onSnapshot, doc().set() e doc().delete() ---------- */
const store={},ouv={};let carregado=null,ultAtu='';
function avisa(col){(ouv[col]||[]).forEach(f=>{clearTimeout(f.t);f.t=setTimeout(()=>f.cb({docs:Object.values(store[col]||{}).map(r=>({id:r.chave,data:()=>r.data||{}}))}),40)})}
const aplica=r=>{const s=(store[r.col]=store[r.col]||{});if(r.del)delete s[r.chave];else s[r.chave]=r;if(r.updated>ultAtu)ultAtu=r.updated};
async function pagina(filtro){const out=[];for(let i=0;;i+=1000){const j=await req(`/rest/v1/${T}?select=id,col,chave,data,del,updated&${filtro}&order=id`,{headers:{Range:`${i}-${i+999}`,'Range-Unit':'items'}});out.push(...j);if(j.length<1000)break}return out}
async function carregar(){(await pagina('del=is.false')).forEach(aplica)}
async function puxar(){if(!ultAtu||document.hidden)return;const cols=new Set();(await pagina('updated=gt.'+encodeURIComponent(ultAtu))).forEach(r=>{aplica(r);cols.add(r.col)});cols.forEach(avisa)}
function tempoReal(){setInterval(()=>puxar().catch(()=>{}),15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)puxar().catch(()=>{})})}
let fila=[],tmr=null,enviando=false;
function enfileirar(row){return new Promise((res,rej)=>{fila.push({row,res,rej});clearTimeout(tmr);tmr=setTimeout(enviar,250)})}
async function enviar(){if(enviando)return;enviando=true;try{while(fila.length){const lote=fila.splice(0,200);const m=new Map();lote.forEach(it=>m.set(it.row.id,it.row));
  try{const j=await req(`/rest/v1/${T}?on_conflict=id`,{method:'POST',json:[...m.values()],headers:{Prefer:'resolution=merge-duplicates,return=representation'}});j.forEach(aplica);lote.forEach(it=>it.res())}
  catch(e){if(e.status===401){try{await renovar();fila.unshift(...lote);continue}catch(x){}}lote.forEach(it=>it.rej(e))}}}finally{enviando=false}}
const db={collection(col){return {
  onSnapshot(cb,err){(ouv[col]=ouv[col]||[]).push({cb});(carregado=carregado||carregar().then(r=>{tempoReal();return r})).then(()=>avisa(col)).catch(e=>{console.error(e);err&&err(e)});return ()=>{ouv[col]=ouv[col].filter(x=>x.cb!==cb)}},
  doc(chave){const id=rid(col+'/'+chave);return {
    set(data){return enfileirar({id,col,chave,data,del:false}).then(r=>{try{window.__espelho?.(col,chave,data)}catch(e){}return r})},
    async delete(){await enfileirar({id,col,chave,data:null,del:true});if(store[col])delete store[col][chave];try{window.__espelho?.(col,chave,null)}catch(e){}}}}}}};
/* ---------- usuários ---------- */
const mapU=u=>({id:u.user_id,name:u.nome||u.email,email:u.email,gerente:!!u.gerente,perfil:String(u.perfil||''),ativo:!!u.ativo});
const usuario={id:async()=>user?.id||'',
  canEdit:async()=>!!(user?.gerente||user?.perfil==='gerente'||user?.perfil==='admin'),
  perfil:async()=>user?.gerente?'':String(user?.perfil||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim(),
  info:async()=>user?{id:user.id,name:user.name,email:user.email,gerente:!!user.gerente,perfil:String(user.perfil||'')}:null,
  criar:async d=>{const j=await req('/auth/v1/signup',{method:'POST',anon:1,json:{email:d.email,password:d.senha,data:{name:d.nome}}});const uid=j.user?.id||j.id;if(!uid)throw new Error('O servidor não devolveu o usuário criado.');
    await req('/rest/v1/'+TM+'?on_conflict=user_id',{method:'POST',json:{user_id:uid,email:d.email,nome:d.nome,ativo:true,gerente:false},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});return {id:uid}},
  alterar:async(id,d)=>{if(d.password){if(id!==user?.id){const u=(await req(`/rest/v1/${TM}?user_id=eq.${id}&select=email`))[0];await req('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',anon:1,json:{email:u?.email}});throw new Error('Por segurança, a senha de outro usuário não pode ser trocada aqui. Enviamos a ele um e-mail para redefinir a senha.')}await req('/auth/v1/user',{method:'PUT',json:{password:d.password}});return}
    const b={};if('gerente' in d)b.gerente=!!d.gerente;if('perfil' in d)b.perfil=d.perfil||'';if('fin' in d)b.fin=!!d.fin;if('name' in d)b.nome=d.name;if('ativo' in d)b.ativo=!!d.ativo;if('verified' in d)b.ativo=!!d.verified;
    if(Object.keys(b).length)await req(`/rest/v1/${TM}?user_id=eq.${id}`,{method:'PATCH',json:b,headers:{Prefer:'return=minimal'}})},
  todos:async()=>{try{return (await req(`/rest/v1/${TM}?select=*&order=nome`)).map(mapU)}catch(e){return null}},
  lista:async()=>Object.values(store.usuarios||{}).map(r=>r.data).filter(Boolean),
  profiles:async ids=>{const o={};ids.forEach(i=>{const r=store.usuarios?.[i]?.data;o[i]={name:r?.name||(i===user?.id?user?.name:'Usuário')}});return o}};
async function registrarUsuario(){try{await db.collection('usuarios').doc(user.id).set({id:user.id,name:user.name,email:user.email,gerente:!!user.gerente,perfil:String(user.perfil||'')})}catch(e){}}
/* ---------- anexos no Storage ---------- */
const anexos={async upload(f){const id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2))+'/'+String(f.name||'arquivo').replace(/[^\w.-]+/g,'_');
  const r=await fetch(`${SB}/storage/v1/object/${BK}/${id}`,{method:'POST',headers:{apikey:KEYA,Authorization:'Bearer '+ses.access_token,'Content-Type':f.type||'application/octet-stream'},body:f});
  if(!r.ok){let j=null;try{j=await r.json()}catch(e){}throw new Error(j?.message||'upload')}return {id,contentType:f.type}}};
window.__blobUrl=id=>`${SB}/storage/v1/object/public/${BK}/${id}`;
/* ---------- downloads e impressão ---------- */
const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:/\.json$/.test(filename)?'application/json':/\.html?$/.test(filename)?'text/html':'text/plain'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};
const desktop={window:{print:async()=>{window.print()}}};
let pronto=null;
const iniciar=()=>pronto=pronto||(async()=>{await garantirLogin();await registrarUsuario();botaoSair()})();
function botaoSair(){const f=document.querySelector('nav .foot');if(!f||document.getElementById('pbsair'))return;const rb=document.getElementById('rb');if(rb)rb.style.display='none';
  const b=document.createElement('div');b.id='pbsair';b.style.cssText='margin-top:6px;font-size:12px';b.innerHTML=`${String(user.name||user.email).replace(/[<>&"]/g,'')}${user.gerente?' · gerente':user.perfil?' · '+String(user.perfil).replace(/[<>&"]/g,''):''}<br><button type="button">Sair</button>`;
  b.querySelector('button').onclick=sair;b.querySelector('button').className=rb?.className||'';f.appendChild(b)}
window.claude={use:async n=>{await iniciar();return {db,user:usuario,downloads,desktop,assets:anexos}[n]||null}};
})();
