/* Espelho SJE <-> MON: equipe (tabelas/mot), frota e vendedores são os mesmos nas duas empresas.
   Cada gravação desses cadastros num ERP é repetida no outro, usando o login do outro ERP salvo neste navegador.
   Sem login do outro ERP, a alteração fica numa fila local e é reenviada a cada minuto. */
(()=>{
const SBU='https://saovgdnepweivuzzsvqr.supabase.co',SBK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNhb3ZnZG5lcHdlaXZ1enpzdnFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzODM1NDYsImV4cCI6MjEwNTk1OTU0Nn0.0aguR6_QWjPYN8GW2hBNrdlHwF_Jz4Pgfg_zdwmmGVw',PBU='https://gcmix.pockethost.io';
const NOSB=!!window.__SB; /* true = este app é o MON (Supabase); o destino é o SJE (PocketBase) */
const QK='espelho.fila.'+(NOSB?'mon':'sje');
function rid(s){let h1=0x811c9dc5,h2=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=Math.imul(h2^c,2654435761)>>>0}return (h1.toString(36)+h2.toString(36)+'0000000000').slice(0,15).padStart(15,'0').replace(/[^a-z0-9]/g,'0')}
const vale=(col,data,chave)=>col==='frota'||col==='vendedores'||(col==='tabelas'&&(data?.lista==='mot'||/^mot-/.test(chave)));
const ler=()=>{try{return JSON.parse(localStorage.getItem(QK)||'[]')}catch(e){return []}},grava=f=>{try{localStorage.setItem(QK,JSON.stringify(f.slice(-500)))}catch(e){}};
async function envia(itens){if(!itens.length)return true;
  if(NOSB){const a=JSON.parse(localStorage.getItem('erp.auth')||'null');if(!a?.token)return false;
    const r=await fetch(PBU+'/api/batch',{method:'POST',headers:{Authorization:a.token,'Content-Type':'application/json'},body:JSON.stringify({requests:itens.map(x=>x.data?{method:'PUT',url:'/api/collections/erp_docs/records',body:{id:rid(x.col+'/'+x.chave),col:x.col,chave:x.chave,data:x.data}}:{method:'DELETE',url:'/api/collections/erp_docs/records/'+rid(x.col+'/'+x.chave)})})});
    if(r.ok)return true;if(r.status===400){/* exclusão de algo que não existe lá: ignora */return true}return false}
  const g=JSON.parse(localStorage.getItem('gcc.auth')||'null');if(!g?.access_token||g.exp<Date.now())return false;
  const r=await fetch(SBU+'/rest/v1/gcc_docs?on_conflict=id',{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+g.access_token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(itens.map(x=>({id:rid(x.col+'/'+x.chave),col:x.col,chave:x.chave,data:x.data||null,del:!x.data})))});
  return r.ok}
let rodando=false;
async function drena(){if(rodando)return;rodando=true;try{const f=ler();if(!f.length)return;const ok=await envia(f).catch(()=>false);if(ok)grava(ler().slice(f.length))}finally{rodando=false}}
window.__espelho=(col,chave,data)=>{if(!vale(col,data,chave))return;const f=ler();f.push({col,chave,data:data?JSON.parse(JSON.stringify(data)):null});grava(f);setTimeout(drena,300)};
setInterval(drena,60000);setTimeout(drena,5000);
})();
