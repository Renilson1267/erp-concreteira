/* ---------- Importar km do rastreador (relatório exportado do SSX / Systemsat ou outro GPS) ---------- */
/* Lê Excel/CSV com placa (ou nome do veículo) e km rodado (ou hodômetro inicial e final), soma por betoneira e guarda o
   período em f.kmGps. O km do veículo (f.km) passa a ser o hodômetro final do relatório, quando ele vier e for maior. */
const KMA={placa:['placa','veiculo','unidade rastreada','unidade','identificacao','descricao','frota','prefixo'],
  km:['distancia percorrida','km rodado','km rodados','km percorrido','km percorridos','distancia','percorrido','quilometragem','km total','total km','km'],
  odoI:['hodometro inicial','odometro inicial','km inicial','hodometro inicio','odometro inicio'],
  odoF:['hodometro final','odometro final','km final','hodometro fim','odometro fim','hodometro','odometro'],
  d1:['data inicial','inicio','data inicio','data','dia','periodo','data/hora'],d2:['data final','fim','data fim']};
const kmCab=h=>{const H=h.map(x=>norm(x).replace(/\(.*?\)/g,'').replace(/[^a-z0-9/ ]/g,' ').replace(/\s+/g,' ').trim()),idx={},usado=new Set();
  /* primeiro nomes exatos, depois "contém"; cada coluna serve a um campo só */
  for(const modo of [0,1])for(const [k,al] of Object.entries(KMA)){if(idx[k]!=null)continue;for(const a of al){const i=H.findIndex((x,j)=>!usado.has(j)&&x&&(modo?x.includes(a):x===a));if(i>=0){idx[k]=i;usado.add(i);break}}}
  return idx};
const kmData=v=>{if(v==null||v==='')return '';if(typeof v==='number'&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}
  const s=String(v).trim(),m=s.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
  const i=s.match(/(\d{4})-(\d{2})-(\d{2})/);return i?i[0]:''};
const kmNum=v=>typeof v==='number'?v:num(String(v||'').replace(/km/i,''));
const alnum=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function kmVeic(txt){const t=alnum(txt);if(!t)return null;return S.fro.find(f=>f.placa&&alnum(f.placa)===t)||S.fro.find(f=>alnum(f.id)===t)||S.fro.find(f=>f.placa&&t.includes(alnum(f.placa)))||S.fro.find(f=>alnum(f.id).length>=4&&t.includes(alnum(f.id)))||null}
function kmLer(rows){let hi=0,best=-1,idx={};rows.slice(0,20).forEach((r,i)=>{const x=kmCab(r),n=(x.placa!=null?2:0)+(x.km!=null||x.odoF!=null?2:0)+Object.keys(x).length;if(n>best&&x.placa!=null&&(x.km!=null||x.odoF!=null)){best=n;hi=i;idx=x}});
  if(best<0)return {lin:[],idx:{},faltam:true};
  const lin=[];rows.slice(hi+1).forEach(r=>{if(!r.some(v=>String(v??'').trim()))return;const pl=String(r[idx.placa]??'').trim();if(!pl||/^total/i.test(norm(pl)))return;
    const oi=idx.odoI!=null?kmNum(r[idx.odoI]):0,of=idx.odoF!=null?kmNum(r[idx.odoF]):0;let km=idx.km!=null?kmNum(r[idx.km]):0;if(!km&&oi&&of>oi)km=of-oi;
    if(km<0||km>5000)km=0;const d1=idx.d1!=null?kmData(r[idx.d1]):'',d2=idx.d2!=null?kmData(r[idx.d2]):'';lin.push({pl,km,of,d1,d2:d2||d1})});
  return {lin,idx}}
function kmAgrupa(lin){const g={};lin.forEach(l=>{const f=kmVeic(l.pl),k=f?f.id:'?'+l.pl;const o=g[k]||(g[k]={f,pl:l.pl,km:0,of:0,de:'',ate:'',n:0});o.km+=l.km;o.n++;if(l.of>o.of)o.of=l.of;if(l.d1&&(!o.de||l.d1<o.de))o.de=l.d1;if(l.d2&&(!o.ate||l.d2>o.ate))o.ate=l.d2});return Object.values(g).map(o=>({...o,km:r2(o.km)}))}

IMPT.kmgps={l:'Km do rastreador',f:{placa:['placa'],km:['km rodado'],odoI:['hodometro inicial'],odoF:['hodometro final'],d1:['data inicial'],d2:['data final']},map:o=>o};
{const _pr=parseRows;parseRows=function(rows){if(IMP.tipo!=='kmgps')return _pr(rows);const {lin,idx}=kmLer(rows);
  const kmAgrupaCache=kmAgrupa(lin),out=kmAgrupaCache.map(o=>({id:o.f?o.f.id:'',veiculo:o.f?o.f.id:'NÃO ENCONTRADO: '+o.pl,placa:o.f?.placa||o.pl,km:fmt0(o.km,1),periodo:o.de?(o.de===o.ate?br(o.de):br(o.de)+' a '+br(o.ate)):'sem data',hodometro:o.of?fmt0(o.of,0):''})).map((x,i)=>Object.defineProperty(x,'_o',{value:kmAgrupaCache[i],enumerable:false}));
  const nomes={placa:'placa/veículo',km:'km rodado',odoI:'hodômetro inicial',odoF:'hodômetro final',d1:'data',d2:'data final'};
  return {out,idx:Object.fromEntries(Object.keys(idx).map(k=>[nomes[k]||k,idx[k]]))}}}
{const _im=importar;importar=function(){if(IMP.tipo!=='kmgps')return _im();const {out}=parseRows(IMP.rows),ok=out.filter(x=>x._o.f&&x._o.km>0),fora=out.filter(x=>!x._o.f);
  if(!ok.length){toast(fora.length?`Nenhuma placa do arquivo corresponde à Frota (${fora.length} não encontrada(s)).`:'Nenhum km encontrado no arquivo.');return}
  const hoje=today();ok.forEach(({_o:o})=>{const f=o.f,de=o.de||hoje,ate=o.ate||hoje,lg=(f.kmGps||[]).filter(x=>!(x.de===de&&x.ate===ate));
    lg.push({de,ate,km:o.km,odo:o.of||0,arq:IMP.nome,em:new Date().toISOString()});lg.sort((a,b)=>a.ate.localeCompare(b.ate));f.kmGps=lg.slice(-60);
    if(o.of&&o.of>(+f.km||0))f.km=Math.round(o.of)});
  save();IMP.rows=null;toast(`Km importado para ${ok.length} veículo(s)${fora.length?` · ${fora.length} placa(s) não encontrada(s) na Frota`:''}.`);render()}}
/* km do rastreador no mês (soma dos períodos que terminam no mês) */
const kmGpsMes=(f,ym)=>(f.kmGps||[]).filter(x=>x.ate.slice(0,7)===ym).reduce((s,x)=>s+(+x.km||0),0);
XA.kmImp=()=>{IMP.tipo='kmgps';IMP.rows=null;location.hash='importar'};
