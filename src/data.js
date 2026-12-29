/* volume a faturar de uma remessa: o que saiu (vol), salvo quando o financeiro informa outro (volFat) */
function vFat(c){return c&&c.volFat!=null&&c.volFat!==''?+c.volFat:(+c?.vol||0)}
/* preço do m³ a faturar de uma remessa: o do pedido, salvo quando o financeiro informa outro na fatura (precoFat) */
function pFat(p,c){return c&&c.precoFat!=null&&c.precoFat!==''?+c.precoFat:(+p?.preco||0)}
const KEY='usinaERP.v6';
const pad=n=>String(n).padStart(2,'0');
const ymd=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addD=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return ymd(new Date(y,m-1,d+n))};
const br=s=>{if(!s)return '';const [y,m,d]=s.split('-');return `${d}/${m}/${y}`};
const brs=s=>{if(!s)return '';const [y,m,d]=s.split('-');return `${d}/${m}`};
const hm=()=>{const d=new Date();return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const toMin=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return h*60+m};
const toHM=m=>{m=((Math.round(m)%1440)+1440)%1440;return `${pad(Math.floor(m/60))}:${pad(m%60)}`};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const today=()=>ymd();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=2)=>Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmt0=(n,d=1)=>Number(n||0).toLocaleString('pt-BR',{maximumFractionDigits:d});
const brl=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const r2=n=>Math.round((+n||0)*100)/100;
const uid=p=>p+Date.now().toString(36).slice(-4).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
const norm=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const num=v=>{if(typeof v==='number')return v;const t=String(v??'').trim().replace(/[R$\s]/g,'');if(!t)return 0;return +(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t)||0};
const docId=id=>String(id).replace(/[^A-Za-z0-9_.~:@+-]+/g,'_').slice(0,120);
const CAP=8,LOAD_MIN=15,DESC_MIN=30,LIMITE=150,AVISO=120;
const ST=['Programada','Carregando','Em trânsito','Na obra','Retornando','Concluída'];
const SC={'Programada':'#8a9197','Carregando':'#f26b1d','Em trânsito':'#1e6fb8','Na obra':'#8a5bc2','Retornando':'#2c9a9a','Concluída':'#2e7d32'};

/* ---------- documentos: CNPJ / CPF ---------- */
const dig=s=>String(s||'').replace(/\D/g,'');
function cnpjOk(v){const c=dig(v);if(c.length!==14||/^(\d)\1+$/.test(c))return false;const calc=n=>{let s=0,p=n-7;for(let i=0;i<n;i++){s+=+c[i]*p--;if(p<2)p=9}const r=s%11;return r<2?0:11-r};return calc(12)==+c[12]&&calc(13)==+c[13]}
function cpfOk(v){const c=dig(v);if(c.length!==11||/^(\d)\1+$/.test(c))return false;const calc=n=>{let s=0;for(let i=0;i<n;i++)s+=+c[i]*(n+1-i);const r=(s*10)%11;return r===10?0:r};return calc(9)==+c[9]&&calc(10)==+c[10]}
function fmtDoc(v){const c=dig(v);if(c.length===14)return c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5');if(c.length===11)return c.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4');return v}
const fmtCep=v=>{const c=dig(v);return c.length===8?c.replace(/^(\d{5})(\d{3})$/,'$1-$2'):v};

/* ---------- exemplo ---------- */
function seed(){
  const t=ymd(),nm=nowMin(),h=x=>toHM(Math.max(0,Math.min(23*60,x)));
  const tab=[];const T=(lista,nome,extra={})=>tab.push({id:lista+'-'+docId(norm(nome)),lista,nome,...extra});
  ['Dinheiro','PIX','Depósito','Boleto','Transferência','Cheque','Cartão'].forEach(n=>T('forma',n));
  [['À vista','0'],['28 dias','28'],['28/56 dias','28,56'],['30/60/90 dias','30,60,90'],['Entrada + 30 dias','0,30']].forEach(([n,d])=>T('cond',n,{dias:d}));
  ['Caixa interno','Bradesco 36764-8','Banco do Brasil','Caixa Econômica'].forEach(n=>T('banco',n));
  tab.push(...planoTab());
  CCS.forEach(n=>T('cc',n));
  T('unid','USINA SEDE (SED)');
  [['Complemento de volume mínimo','m³',120],['Hora parada da betoneira','h',180],['Taxa de bombeamento extra','un',350],['Aluguel de usina móvel','dia',1500],['Carregamento de terceiro','m³',30],['Aditivo acelerador','m³',25]].forEach(([n,u,p])=>T('serv',n,{un:u,preco:p}));
  const ins=[
    {id:'CPII',nome:'Cimento CP II F 40',un:'kg',est:142000,min:60000,preco:0.78},
    {id:'A01',nome:'Areia natural',un:'kg',est:610000,min:250000,preco:0.065},
    {id:'B0',nome:'Brita 0',un:'kg',est:180000,min:120000,preco:0.072},
    {id:'B1',nome:'Brita 1',un:'kg',est:690000,min:300000,preco:0.07},
    {id:'AG',nome:'Água potável para concreto',un:'L',est:90000,min:20000,preco:0.012},
    {id:'AD1',nome:'Aditivo plastificante',un:'L',est:420,min:600,preco:11.5}];
  const tr=[
    {id:'T15',cod:'FCK 15 BRITA 0/1 SLUMP 10±2',fck:15,slump:'10±2',CPII:240,A01:900,B0:300,B1:680,AG:190,AD1:1.4,preco:395},
    {id:'T20',cod:'FCK 20 BRITA 0/1 SLUMP 10±2',fck:20,slump:'10±2',CPII:285,A01:860,B0:300,B1:700,AG:188,AD1:1.8,preco:430},
    {id:'T25',cod:'FCK 25 BRITA 0/1 SLUMP 12±2',fck:25,slump:'12±2',CPII:320,A01:830,B0:300,B1:700,AG:185,AD1:2.1,preco:468},
    {id:'T30',cod:'FCK 30 BRITA 0/1 SLUMP 12±2',fck:30,slump:'12±2',CPII:365,A01:790,B0:300,B1:700,AG:190,AD1:2.6,preco:515},
    {id:'T35',cod:'FCK 35 BRITA 1 SLUMP 12±2',fck:35,slump:'12±2',CPII:405,A01:760,B0:0,B1:990,AG:185,AD1:3.0,preco:562}];
  const E=(id,tipo,nome,fant,doc,cidade,uf,extra={})=>({id,tipo,pessoa:dig(doc).length===11?'F':'J',nome,fant,doc,ie:'',contato:'',fone:'',email:'',cep:'',rua:'',num:'',bairro:'Centro',cidade,uf,lim:0,desc:0,vend:'',cond:'',obs:'',st:'Ativo',...extra});
  const cli=[
    E('C1','Cliente','CONSTRUTORA ALICERCE LTDA','ALICERCE','90.381.725/0001-60','Patos','PB',{lim:180000,desc:3,vend:'V1',cond:'cond-28_56_dias',contato:'Paulo',fone:'(83) 99999-0001',rua:'R. das Palmeiras',num:'410'}),
    E('C2','Cliente','ENGEPLAN OBRAS E PROJETOS LTDA','ENGEPLAN','90.492.631/0001-68','Serra Talhada','PE',{lim:120000,vend:'V2',cond:'cond-28_dias'}),
    E('C3','Cliente','CONDOMÍNIO JARDIM DAS ÁGUAS','JARDIM DAS ÁGUAS','90.513.542/0001-50','Afogados da Ingazeira','PE',{lim:40000,vend:'V1',cond:'cond-a_vista'}),
    E('C4','Cliente','PAVIMENTAR ENGENHARIA LTDA','PAVIMENTAR','90.624.453/0001-81','Princesa Isabel','PB',{lim:90000,desc:2,vend:'V3',cond:'cond-28_dias'}),
    E('C5','Cliente','MARCOS RIBEIRO','MARCOS RIBEIRO','529.982.247-25','Tabira','PE',{lim:15000,vend:'V2',cond:'cond-a_vista'}),
    E('F1','Fornecedor','CIMENTEIRA REGIONAL S.A.','CIMENTEIRA','90.735.364/0001-02','Recife','PE'),
    E('F2','Fornecedor','PEDREIRA SERRA AZUL LTDA','SERRA AZUL','90.846.275/0001-33','Monteiro','PB'),
    E('F3','Fornecedor','AUTO PEÇAS AVENIDA','AUTO PEÇAS AVENIDA','90.957.186/0001-64','São José do Egito','PE'),
    E('F4','Fornecedor','POSTO USINA COMBUSTÍVEIS','POSTO USINA','91.068.097/0001-20','São José do Egito','PE'),
    E('B1','Bombista','JÚNIOR BOMBAS','JÚNIOR','91.179.008/0001-12','Tabira','PE')];
  // CNPJs do exemplo: números fictícios gerados só com dígitos verificadores válidos
  const vend=[{id:'V1',nome:'Ana Prado',com:2},{id:'V2',nome:'Bruno Melo',com:2},{id:'V3',nome:'Carla Dias',com:1.5}];
  const reg=[{id:'R1',nome:'Até 15 km',adic:0},{id:'R2',nome:'15 a 40 km',adic:25},{id:'R3',nome:'40 a 80 km',adic:55},{id:'R4',nome:'Acima de 80 km',adic:95}];
  const fro=[['BT-01','PEG6E61','José Almeida',182400,612],['BT-02','PEG6G21','Carlos Souza',95300,580],['BT-03','PEP1D25','Anderson Lima',210700,655],['BT-04','PEX8A95','Rafael Costa',64800,540],['BT-05','PFD6F23','Paulo Nunes',148200,498],['BT-06','PFJ4C40','Edson Rocha',121900,210]]
    .map(([id,placa,mot,km,m3])=>({id,placa,tipo:'Betoneira 8 m³',mot,km,rev:Math.ceil(km/10000)*10000-(id==='BT-03'?400:0),st:'Disponível',m3,obs:'VOLVO VM260'}));
  fro.push({id:'BB-01',placa:'SDF5G48',tipo:'Bomba lança 36 m',mot:'Marcelo Dias',km:88600,rev:90000,st:'Disponível',m3:420,obs:''});
  fro.find(v=>v.id==='BT-06').st='Manutenção';
  const ped=[];let pn=2238;const yy=String(new Date().getFullYear()).slice(2);
  const mk=(cli,obra,end,trc,vol,hora,int,ida,preco,o={})=>{const c=cli,p={id:String(++pn).padStart(6,'0')+'/'+yy,stage:'PED',frete:'Entrega (CIF)',itens:[],st:'Aberto',cli:c,obra,end,cidade:'',uf:'',tr:trc,vol,data:t,hora,int,ida,reg:'R1',preco,vend:'',cond:'',forma:'Boleto',fat:'Nota Fiscal',conta:'conta-1.1.01',cc:'USINA (PRODUÇÃO)',obs:'',bomba:null,cargas:[],criado:t,...o};
    const e=cli_.find(x=>x.id===c),ob=obraDe(c);p.vend=p.vend||e.vend;p.cond=p.cond||e.cond;p.obraId=ob.id;p.cidade=ob.cidade;p.uf=ob.uf;p.aprov=p.aprov||{st:'Aprovado',por:'',em:new Date().toISOString()};
    let r=vol,n=1;while(r>0.01){const v=Math.min(CAP,r);p.cargas.push({n:n++,vol:r2(v),st:'Programada'});r-=v}ped.push(p);return p};
  const cli_=cli;
  const obras=[['OB1','C1','Edifício Aurora','R. das Palmeiras','410','Centro','Patos','PB','R1',30,'Eng. Paulo'],['OB2','C2','Galpão Log Norte','Rod. PE-320','km 18','Distrito Industrial','Serra Talhada','PE','R2',40,'Marcos'],['OB3','C3','Reservatório','Al. dos Ipês','55','Jardim','Afogados da Ingazeira','PE','R1',25,'Síndico Luiz'],['OB4','C4','Calçadas Av. Central','Av. Central','1200','Centro','Princesa Isabel','PB','R1',20,'Rita'],['OB5','C5','Residência','R. Bem-te-vi','88','Bela Vista','Tabira','PE','R1',15,'Marcos Ribeiro']]
    .map(([id,c,nome,rua,num,bairro,cidade,uf,reg,ida,contato])=>({id,cli:c,nome,rua,num,bairro,cidade,uf,reg,ida,contato,fone:'(83) 9 9999-0000',st:'Ativa'}));
  const obraDe=c=>obras.find(o=>o.cli===c);
  const a=mk('C1','Edifício Aurora – laje 7º pav.','R. das Palmeiras, 410','T30',40,h(nm-150),25,30,525,{bomba:{emp:'B1',veic:'BB-01',tipo:'Bomba lança',volMin:20,adic:0,valor:1200},itens:[{s:'serv-hora_parada_da_betoneira',qtd:1,preco:180}]});
  const b=mk('C2','Galpão Log Norte – piso','Rod. PE-320, km 18','T25',24,h(nm-60),30,40,493,{reg:'R2'});
  mk('C3','Reservatório – fundação','Al. dos Ipês, 55','T35',16,h(nm+45),30,25,562,{forma:'PIX',fat:'Recibo'});
  mk('C4','Calçadas – Av. Central','Av. Central, 1200','T20',12,h(nm+120),40,20,421,{origem:a.id});
  mk('C5','Residência – sapatas','R. Bem-te-vi, 88','T15',6.5,h(nm+200),0,15,395,{forma:'PIX',fat:'Recibo'});
  mk('C1','Edifício Aurora – pilares 8º pav.','R. das Palmeiras, 410','T30',32,'07:30',25,30,525,{data:addD(t,1)});
  mk('C2','Ampliação galpão – orçamento','Rod. PE-320, km 18','T25',60,'07:00',30,40,493,{stage:'ORC',data:addD(t,5)});
  mk('C3','Reservatório – laje de cobertura','Al. dos Ipês, 55','T30',24,'08:00',30,25,515,{data:addD(t,1),aprov:{st:'Pendente'}});
  let rem=4830;
  const go=(p,i,s,cam,ago)=>{const c=p.cargas[i],v=fro.find(x=>x.id===cam),k=ST.indexOf(s);Object.assign(c,{st:s,cam,mot:v.mot,placa:v.placa,lacre:String(18100+rem%97),rem:'REC '+String(++rem).padStart(6,'0'),sai:Date.now()-ago*60000,hs:toHM(nm-ago)});
    if(k>=3){c.hChe=toHM(nm-ago+p.ida+LOAD_MIN);c.slumpM=12;c.agua=0;c.receb='Mestre de obras'}if(k>=4)c.hDesc=toHM(nm-ago+p.ida+LOAD_MIN+DESC_MIN-5);if(k>=5)c.hRet=toHM(nm-ago+p.ida*2+LOAD_MIN+DESC_MIN);if(s!=='Concluída')v.st='Em rota'};
  go(a,0,'Concluída','BT-01',140);go(a,1,'Concluída','BT-02',118);go(a,2,'Retornando','BT-03',92);go(a,3,'Na obra','BT-04',64);go(a,4,'Em trânsito','BT-05',22);
  go(b,0,'Na obra','BT-01',48);go(b,1,'Carregando','BT-02',6);fro.find(v=>v.id==='BB-01').st='Em rota';
  const hist=[[-7,168],[-6,142],[-5,0],[-4,96],[-3,188],[-2,176],[-1,154]].map(([d,m])=>({d:addD(t,d),m3:m}));
  const tt=(tp,o)=>({tp,desc:0,acr:0,hist:[],forma:'Boleto',banco:'',conta:'',cc:'',veic:'',vend:'',obs:'',origem:'Manual',parc:'1/1',doc:'',...o});
  const rec=[
    tt('R',{id:'R1',num:'FAT 001290',emp:'C5',emi:addD(t,-140),venc:addD(t,-112),valor:6650,forma:'Depósito',conta:'conta-1.1.01',vend:'V2'}),
    tt('R',{id:'R2',num:'FAT 001301',emp:'C2',emi:addD(t,-75),venc:addD(t,-47),valor:14200,vend:'V2',conta:'conta-1.1.01',hist:[{id:'h1',d:addD(t,-40),ev:'Recebimento',forma:'Depósito',banco:'Bradesco 36764-8',valor:5000}]}),
    tt('R',{id:'R3',num:'FAT 001317',emp:'C1',emi:addD(t,-32),venc:addD(t,-2),valor:8800,vend:'V1',conta:'conta-1.1.01',forma:'Depósito',hist:[{id:'h2',d:addD(t,-20),ev:'Recebimento',forma:'Depósito',banco:'Bradesco 36764-8',valor:5000},{id:'h3',d:addD(t,-5),ev:'Recebimento',forma:'Depósito',banco:'Bradesco 36764-8',valor:2000}]}),
    tt('R',{id:'R4',num:'FAT 001322',emp:'C4',emi:addD(t,-15),venc:addD(t,13),valor:9460,vend:'V3',parc:'1/2',conta:'conta-1.1.01'}),
    tt('R',{id:'R5',num:'FAT 001322',emp:'C4',emi:addD(t,-15),venc:addD(t,41),valor:9460,vend:'V3',parc:'2/2',conta:'conta-1.1.01'}),
    tt('R',{id:'R6',num:'FAT 001270',emp:'C3',emi:addD(t,-40),venc:addD(t,-12),valor:12240,vend:'V1',forma:'PIX',conta:'conta-1.1.01',hist:[{id:'h4',d:addD(t,-12),ev:'Recebimento',forma:'PIX',banco:'Bradesco 36764-8',valor:12240}]})];
  const pag=[
    tt('P',{id:'P1',num:'NFe 793479',emp:'F1',emi:addD(t,-26),venc:addD(t,2),valor:14222.8,parc:'1/2',conta:'conta-3.1.01',cc:'USINA (PRODUÇÃO)',origem:'OC-0249'}),
    tt('P',{id:'P2',num:'NFe 793479',emp:'F1',emi:addD(t,-26),venc:addD(t,30),valor:14222.8,parc:'2/2',conta:'conta-3.1.01',cc:'USINA (PRODUÇÃO)',origem:'OC-0249'}),
    tt('P',{id:'P3',num:'NFe 397',emp:'F2',emi:addD(t,-4),venc:addD(t,4),valor:8280,conta:'conta-3.1.03',cc:'USINA (PRODUÇÃO)',origem:'OC-0250'}),
    tt('P',{id:'P4',num:'489',emp:'F3',emi:addD(t,-30),venc:addD(t,-1),valor:633.33,parc:'2/3',conta:'conta-3.3.03',cc:'FROTA BETONEIRAS',veic:'BT-03'}),
    tt('P',{id:'P5',num:'489',emp:'F3',emi:addD(t,-30),venc:addD(t,29),valor:633.34,parc:'3/3',conta:'conta-3.3.03',cc:'FROTA BETONEIRAS',veic:'BT-03'}),
    ...['BT-01','BT-02','BT-03','BT-04','BT-05'].map((v,i)=>tt('P',{id:'PD'+i,num:'Diesel 11/26',emp:'F4',emi:addD(t,-12),venc:addD(t,-8),valor:[6120,5480,6930,5010,4870][i],conta:'conta-3.3.01',cc:'FROTA BETONEIRAS',veic:v,forma:'PIX',hist:[{id:'hd'+i,d:addD(t,-8),ev:'Pagamento',forma:'PIX',banco:'Bradesco 36764-8',valor:[6120,5480,6930,5010,4870][i]}]})),
    tt('P',{id:'P6',num:'OS 2211',emp:'F3',emi:addD(t,-3),venc:addD(t,10),valor:8900,conta:'conta-3.3.04',cc:'FROTA BETONEIRAS',veic:'BT-06'})];
  const comp=[
    {id:'OC-0252',forn:'F1',ins:'CPII',qtd:64000,valor:49280,data:addD(t,-1),prev:addD(t,1),st:'Pedido',cond:'cond-28_56_dias'},
    {id:'OC-0253',forn:'F2',ins:'AD1',qtd:1000,valor:11300,data:t,prev:addD(t,3),st:'Pedido',cond:'cond-28_dias'},
    {id:'OC-0250',forn:'F2',ins:'B1',qtd:120000,valor:8280,data:addD(t,-5),prev:addD(t,-4),st:'Recebido',cond:'cond-28_dias'}];
  const yy2=yy;const cps=[];const cp=(ped,c,mold,idade,fck,res)=>cps.push({id:uid('CP'),ped,c,mold,idade,fck,res});
  cp('002190/'+yy,1,addD(t,-35),28,25,28.4);cp('002190/'+yy,2,addD(t,-35),28,25,26.9);cp('002201/'+yy,1,addD(t,-28),28,30,33.1);cp('002201/'+yy,3,addD(t,-28),28,30,29.2);
  cp('002210/'+yy,1,addD(t,-21),28,25,null);cp('002216/'+yy,2,addD(t,-7),7,20,17.6);cp('002216/'+yy,2,addD(t,-7),28,20,null);cp('002224/'+yy,1,addD(t,-7),7,30,null);
  return {v:6,ins,tr,cli,vend,reg,fro,ped,fat:[],rec,pag,cps,comp,tab,hist,cons:[],obras};
}

/* ---------- dados ---------- */
const COLS={ins:'insumos',tr:'tracos',cli:'empresas',vend:'vendedores',reg:'regioes',fro:'frota',ped:'pedidos',fat:'faturas',rec:'receber',pag:'pagar',cps:'cps',comp:'compras',tab:'tabelas',cons:'consultas',obras:'obras',ab:'abastecimentos',ac:'acertos'};
const empty=()=>{const o={v:6,hist:[]};Object.keys(COLS).forEach(k=>o[k]=[]);return o};
let S=empty(),MODE='carregando',DB=null;const last={};let wq=Promise.resolve();
function demo(){MODE='demo';let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}S=d&&d.v===6?d:seed();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function save(){
  if(MODE==='demo'){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}return}
  if(MODE!=='db')return;
  const ops=[];Object.entries(COLS).forEach(([k,col])=>(S[k]||[]).forEach(o=>{const key=col+'/'+docId(o.id),j=JSON.stringify(o);if(last[key]!==j){last[key]=j;const data=JSON.parse(j);ops.push(()=>DB.collection(col).doc(docId(o.id)).set(data).catch(e=>{delete last[key];throw e}))}}));
  if(ops.length)wq=wq.then(()=>Promise.all(ops.map(f=>f()))).catch(e=>toast('Não foi possível salvar: '+(e?.message||'sem permissão para editar')));
}
function del(k,id){S[k]=S[k].filter(x=>x.id!==id);if(MODE==='db'){const col=COLS[k],key=col+'/'+docId(id);delete last[key];wq=wq.then(()=>DB.collection(col).doc(docId(id)).delete()).catch(()=>toast('Não foi possível remover.'))}else save()}
async function connect(){
  let db=null,dbErr=null;try{db=await window.claude?.use?.('db')}catch(e){dbErr=e}
  if(!db&&dbErr){MODE='erro';window.__dbErrMsg=(dbErr.status===429||/429|Too Many/i.test(String(dbErr.message||'')))?'O servidor está temporariamente ocupado (limite de acessos por hora). Aguarde alguns minutos; a página tenta de novo sozinha.':'Sem conexão com o servidor do ERP. A página tenta de novo sozinha a cada 3 minutos.';render();const PBU=(window.__PBURL||'https://gcmix.pockethost.io');const tenta=()=>fetch(window.__HEALTH||PBU+'/api/health').then(r=>{if(r.ok)location.reload();else setTimeout(tenta,180000)}).catch(()=>setTimeout(tenta,180000));setTimeout(tenta,180000);return}
  if(!db){demo();render();return}
  DB=db;let got=0;const n=Object.keys(COLS).length,tm=setTimeout(()=>{if(MODE==='carregando'){MODE='erro';render()}},45000);
  Object.entries(COLS).forEach(([k,col])=>{let first=true;db.collection(col).onSnapshot(q=>{
    const prev=new Map((S[k]||[]).map(o=>[o.id,o]));const uni=new Map();q.docs.forEach(d=>{const o={...d.data(),id:d.data().id??d.id},c=uni.get(o.id);if(!c||(c.k!==docId(o.id)&&d.id===docId(o.id)))uni.set(o.id,{o,k:d.id})});/* um registro por id: se houver cópia com chave fora do padrão (ex. 000107/24 e 000107_24), vale a do padrão */S[k]=[...uni.values()].map(({o,k:dk})=>{if(dk===docId(o.id))last[col+'/'+dk]=JSON.stringify(o);const p=prev.get(o.id);if(p){Object.keys(p).forEach(x=>delete p[x]);return Object.assign(p,o)}return o});
    if(first){first=false;if(++got===n){clearTimeout(tm);MODE='db';render()}}
    else if(MODE==='db'&&!ov.classList.contains('on')&&!editing())render();
  },()=>{clearTimeout(tm);MODE='erro';render()})});
}
const editing=()=>!!document.querySelector('main form.ff-form[data-dirty]');

/* ---------- consultas ---------- */
const emp=id=>S.cli.find(c=>c.id===id);
const eqMem=id=>S.tab.find(x=>x.lista==='mot'&&x.id===id);
const empN=id=>{const e=emp(id);if(e)return e.fant||e.nome;const m=eqMem(id);return m?m.nome:(id||'—')};
const trc=id=>S.tr.find(t=>t.id===id);
const insN=id=>S.ins.find(i=>i.id===id);
const vendN=id=>S.vend.find(v=>v.id===id)?.nome||'';
/* comissão escalonada por mês: cada parte da venda paga o % da sua faixa (ex.: 250 mil = 100k×2,5% + 100k×2% + 50k×1,5%) */
const faixasTxt=v=>(v.faixas||[]).map(f=>`${f.de}:${String(f.pct).replace('.',',')}`).join('; ');
const faixasParse=t=>String(t||'').split(/[;\n]+/).map(x=>x.trim()).filter(Boolean).map(x=>{const [a,b]=x.split(':');return {de:num(String(a).replace(/[^\d,.-]/g,'').replace(/\.(?=\d{3})/g,'')),pct:num(b)}}).filter(f=>!isNaN(f.de)&&f.pct>=0).sort((a,b)=>a.de-b.de);
const comVal=(v,base)=>{if(!v)return 0;const fx=v.faixas||[];if(!fx.length)return base*(v.com||0)/100;let c=0;fx.forEach((f,i)=>{const fim=i+1<fx.length?fx[i+1].de:Infinity;const parte=Math.max(0,Math.min(base,fim)-f.de);c+=parte*f.pct/100});return r2(c)};
const comResumo=v=>v.faixas&&v.faixas.length?v.faixas.map(f=>String(f.pct).replace('.',',')+'%').join(' → ')+' (progressiva)':fmt0(v.com)+'%';
/* comissão: base = faturas emitidas no mês (padrão) ou valores recebidos no mês; a faixa escalonada soma SJE + MON */
const comBase=()=>(S.tab.find(t=>t.id==='cfg-comissao')?.base)||'emissao';
/* a partir deste mês (AAAA-MM) a comissão passa a ser pelo recebimento; títulos emitidos antes continuam pela emissão (não pagam duas vezes) */
const comDesde=()=>(S.tab.find(t=>t.id==='cfg-comissao')?.desde)||'';
let COMDESDE='';
function comItens(D,base){COMDESDE=comDesde();const ped={};(D.ped||[]).forEach(p=>ped[p.id]=p);const out=[];const fb={};(D.fat||[]).forEach(f=>fb[String(f.num||'').replace(/\D/g,'')]=f);
  /* fatura sem pedido ligado: usa o vendedor mais frequente dos pedidos do cliente */
  const vc={};(D.ped||[]).forEach(p=>{if(p.vend&&p.cli){const m=(vc[p.cli]=vc[p.cli]||{});m[p.vend]=(m[p.vend]||0)+1}});const vendCli=c=>{const m=vc[c];return m?Object.entries(m).sort((a,b)=>b[1]-a[1])[0][0]:''};
  (D.rec||[]).forEach(t=>{const f=fb[String(t.num||'').replace(/\D/g,'')];const p=f&&ped[f.ped];const vend=p?.vend||vendCli(f?.cli)||vendCli(t.emp);if(!vend)return;
    const em=String(t.emi||'').slice(0,7),rb=base==='recebimento'||(base==='emissao'&&COMDESDE&&em>=COMDESDE);
    if(rb)(t.hist||[]).filter(h=>!h.est&&!h.estornado&&+h.valor>0).forEach(h=>out.push({vend,mes:String(h.d||'').slice(0,7),d:h.d,valor:+h.valor,doc:t.num,cli:t.emp||f?.cli,ref:t.id+'/'+h.id}));
    else out.push({vend,mes:String(t.emi||'').slice(0,7),d:t.emi,valor:+t.valor||0,doc:t.num,cli:t.emp||f?.cli,ref:t.id})});
  return out}
const comTot=its=>{const v={};its.forEach(x=>{const k=x.vend+'|'+x.mes;v[k]=(v[k]||0)+x.valor});return v};
/* login do ERP MON salvo neste navegador (gcc.auth): o acesso dura 1 h; aqui ele é renovado quando vence e, se o login tiver acabado, a mensagem diz o que fazer */
const MONK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNhb3ZnZG5lcHdlaXZ1enpzdnFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzODM1NDYsImV4cCI6MjEwNTk1OTU0Nn0.0aguR6_QWjPYN8GW2hBNrdlHwF_Jz4Pgfg_zdwmmGVw',MONU='https://saovgdnepweivuzzsvqr.supabase.co',MONLOGIN='o login do ERP MON neste navegador acabou. Abra o ERP MON, entre de novo e volte aqui';
async function monToken(forca){const ler=()=>{try{return JSON.parse(localStorage.getItem('gcc.auth')||'null')}catch(e){return null}};const g=ler();if(!g?.access_token)throw new Error('entre também no ERP MON neste navegador');
  if(!forca&&!(g.exp&&g.exp-Date.now()<2*60000))return g.access_token;if(!g.refresh_token)throw new Error(MONLOGIN);
  const r=await fetch(MONU+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:MONK,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:g.refresh_token})});
  if(!r.ok){await new Promise(x=>setTimeout(x,800));const g2=ler();if(g2?.access_token&&g2.access_token!==g.access_token&&g2.exp>Date.now()+60000)return g2.access_token;throw new Error(MONLOGIN)}
  const j=await r.json();const n={...g,access_token:j.access_token,refresh_token:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000};try{localStorage.setItem('gcc.auth',JSON.stringify(n))}catch(e){}return n.access_token}
window.__monToken=monToken;
async function monGet(url){const h=t=>({headers:{apikey:MONK,Authorization:'Bearer '+t}});let r=await fetch(url,h(await monToken()));if(r.status===401)r=await fetch(url,h(await monToken(true)));if(r.status===401)throw new Error(MONLOGIN);if(!r.ok)throw new Error('MON '+r.status);return r.json()}
window.__GRUPO=window.__GRUPO||{raw:null,t:0,ok:false,erro:''};
function grupoCarregar(){const G=window.__GRUPO;if(G.carregando||(G.t&&Date.now()-G.t<10*60000))return;G.carregando=true;G.t=Date.now();
  (async()=>{try{const D={ped:[],fat:[],rec:[]};
    if(window.__SB){const a=JSON.parse(localStorage.getItem('erp.auth')||'null');if(!a?.token)throw new Error('entre também no ERP SJE neste navegador');
      for(const [col,k] of [['pedidos','ped'],['faturas','fat'],['receber','rec']])for(let pg=1;pg<=20;pg++){const r=await fetch('https://gcmix.pockethost.io/api/collections/erp_docs/records?perPage=500&skipTotal=1&fields=data&page='+pg+'&filter='+encodeURIComponent('col="'+col+'"'),{headers:{Authorization:a.token}});if(!r.ok)throw new Error('SJE '+r.status);const j=await r.json();D[k].push(...j.items.map(x=>x.data).filter(d=>d&&!d._del));if(j.items.length<500)break}}
    else{for(const [col,k] of [['pedidos','ped'],['faturas','fat'],['receber','rec']])for(let i=0;i<60000;i+=1000){const j=await monGet(MONU+'/rest/v1/gcc_docs?select=data&col=eq.'+col+'&del=is.false&order=id&limit=1000&offset='+i);D[k].push(...j.map(x=>x.data));if(j.length<1000)break}}
    G.raw=D;G.ok=true;G.erro=''}catch(e){G.ok=false;G.erro=e.message||'falha'}finally{G.carregando=false;try{render()}catch(e){}}})()}
async function grupoLer(cols){const D={};cols.forEach(([,k])=>D[k]=[]);
  if(window.__SB){const a=JSON.parse(localStorage.getItem('erp.auth')||'null');if(!a?.token)throw new Error('entre também no ERP SJE neste navegador');
    for(const [col,k] of cols)for(let pg=1;pg<=40;pg++){const r=await fetch('https://gcmix.pockethost.io/api/collections/erp_docs/records?perPage=500&skipTotal=1&fields=data&page='+pg+'&filter='+encodeURIComponent('col="'+col+'"'),{headers:{Authorization:a.token}});if(!r.ok)throw new Error('SJE '+r.status);const j=await r.json();D[k].push(...j.items.map(x=>x.data).filter(d=>d&&!d._del));if(j.items.length<500)break}}
  else{for(const [col,k] of cols)for(let i=0;i<60000;i+=1000){const j=await monGet(MONU+'/rest/v1/gcc_docs?select=data&col=eq.'+col+'&del=is.false&order=id&limit=1000&offset='+i);D[k].push(...j.map(x=>x.data));if(j.length<1000)break}}
  return D}
/* dados completos do outro ERP para o fechamento lado a lado (cache de 10 min) */
window.__GRUPOF=window.__GRUPOF||{raw:null,t:0,erro:''};
function grupoFull(){const G=window.__GRUPOF;if(G.carregando||(G.t&&Date.now()-G.t<10*60000))return;G.carregando=true;G.t=Date.now();
  (async()=>{try{G.raw=await grupoLer([['pedidos','ped'],['faturas','fat'],['pagar','pag'],['receber','rec'],['tracos','tr'],['insumos','ins'],['abastecimentos','ab']]);G.erro=''}catch(e){G.raw=null;G.erro=e.message||'falha';G.t=Date.now()-9*60000/* tenta de novo em 1 min, sem laço */}finally{G.carregando=false;setTimeout(()=>{try{render()}catch(e){}},0)}})()}
const grupoTot=base=>{const G=window.__GRUPO;if(!G.raw)return {};if(G.base!==base||!G.v){G.v=comTot(comItens(G.raw,base));G.base=base}return G.v};
/* comissão de um item (fatura ou recebimento) */
function comItem(x,proprio){const v=S.vend.find(y=>y.id===x.vend);if(!v)return 0;if(!(v.faixas||[]).length)return x.valor*(v.com||0)/100;grupoCarregar();const k=x.vend+'|'+x.mes;const T=(proprio[k]||0)+(grupoTot(comBase())[k]||0);return T?comVal(v,T)*x.valor/T:0}
const comPed=p=>0;
const tabL=l=>S.tab.filter(x=>x.lista===l).sort((a,b)=>String(a.cod||a.nome).localeCompare(String(b.cod||b.nome),'pt-BR',{numeric:true}));
const tabN=id=>S.tab.find(x=>x.id===id)?.nome||id||'';
const regN=id=>S.reg.find(r=>r.id===id)?.nome||'';
const custo=t=>t?S.ins.reduce((s,i)=>s+(t[i.id]||0)*i.preco,0):0;
const precoTab=(tid,rid,cid)=>{const t=trc(tid),r=S.reg.find(x=>x.id===rid),c=emp(cid);return r2(((t?.preco||0)+(r?.adic||0))*(1-(c?.desc||0)/100))};
const elapsed=c=>c.sai?Math.round((Date.now()-c.sai)/60000):0;
const pago=t=>(t.hist||[]).filter(h=>!h.est).reduce((s,h)=>s+h.valor,0);
/* contas a pagar: diferença só de centavos (menos de R$ 1,00) conta como quitado */
const saldo=t=>{const s=r2(t.valor-(t.desc||0)+(t.acr||0)-pago(t));return t.tp==='P'&&Math.abs(s)<1&&pago(t)>0?0:s};
const tSt=t=>saldo(t)<=0.004?'Baixada':pago(t)>0?'Parcial':'Aberto';
const venc=t=>tSt(t)!=='Baixada'&&t.venc<today();
const condDias=id=>{const c=S.tab.find(x=>x.id===id);return c?String(c.dias||'0').split(',').map(x=>+x.trim()||0):[0]};
function parcelas(total,dias,base,o){const n=dias.length,v=r2(total/n);return dias.map((d,i)=>({...o,id:uid(o.tp),valor:i===n-1?r2(total-v*(n-1)):v,venc:addD(base,d),parc:`${i+1}/${n}`,desc:0,acr:0,hist:[]}))}
/* série própria do ERP (padrão "E") para não colidir com a numeração do SIGA enquanto ele estiver em uso; vazia = continua a sequência */
const SERIE=()=>{const v=cfgGet('serie');return v==null?'E':String(v)};
function nextPed(){const yy=String(new Date().getFullYear()).slice(2),se=SERIE();let m=0;const re=new RegExp('^'+se+'(\\d+)\\/(\\d{2})$');S.ped.forEach(p=>{const x=String(p.id).match(re);if(x&&x[2]===yy)m=Math.max(m,+x[1])});return se+String(m+1).padStart(se?5:6,'0')+'/'+yy}
const itTot=p=>(p.itens||[]).reduce((s,i)=>s+(i.qtd||0)*(i.preco||0),0);
function nextNum(list,f,prefix,w=6){let m=0;list.forEach(x=>{const k=+String(x[f]||'').replace(/\D/g,'');if(k>m)m=k});return prefix+String(m+1).padStart(w,'0')}
const cfgGet=k=>(S.tab.find(x=>x.id==='cfg-geral')||{})[k];
