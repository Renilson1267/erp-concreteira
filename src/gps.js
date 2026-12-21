/* ---------- GPS do celular do motorista: posição, status automático, horários reais e km ---------- */
/* Funciona com o App do motorista aberto no celular. A posição da usina fica em Config (cfg-geral: usLat, usLng, gpsRaio);
   a posição de cada obra é aprendida na 1ª chegada registrada pelo botão "Cheguei na obra" e depois o status muda sozinho. */
const GPS={w:null,fix:null,ult:0,wl:null,err:'',on:false};
const gRad=x=>x*Math.PI/180;
function gDist(a,b){if(!a||!b||a.lat==null||b.lat==null)return Infinity;const R=6371000,dLa=gRad(b.lat-a.lat),dLo=gRad(b.lng-a.lng),s=Math.sin(dLa/2)**2+Math.cos(gRad(a.lat))*Math.cos(gRad(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(s))}
const gUsina=()=>{const a=num(cfgGet('usLat')),b=num(cfgGet('usLng'));return a&&b?{lat:a,lng:b}:null};
const gRaio=()=>num(cfgGet('gpsRaio'))||300;
const gObra=p=>{const o=S.obras.find(x=>x.id===p.obraId);return o&&o.lat?{lat:+o.lat,lng:+o.lng,o}:null};
function gCargaAtual(){if(!MEUCAM)return null;const m=S.ped.filter(aprovado).flatMap(p=>p.cargas.filter(c=>c.cam===MEUCAM&&c.sai&&ymd(new Date(c.sai))===today()).map(c=>({p,c})));return m.find(x=>x.c.st!=='Concluída')||null}
function gCfgSet(o){let c=S.tab.find(x=>x.id==='cfg-geral');if(!c){c={id:'cfg-geral',lista:'cfg',nome:'Configurações gerais'};S.tab.push(c)}Object.assign(c,o);save()}
/* liga o GPS só quando há carga em andamento na betoneira escolhida */
function gpsTick(){const at=gCargaAtual();if(at&&!GPS.on)gpsLiga();else if(!at&&GPS.on)gpsDesliga();gpsMostra()}
function gpsLiga(){if(!navigator.geolocation){GPS.err='Este aparelho não tem GPS disponível no navegador.';return}
  GPS.on=true;GPS.err='';GPS.w=navigator.geolocation.watchPosition(gpsFix,e=>{GPS.err=e.code===1?'Permissão de localização negada. Libere a localização para este site nas configurações do celular.':'Sem sinal de GPS no momento.';gpsMostra()},{enableHighAccuracy:true,maximumAge:10000,timeout:30000});
  try{navigator.wakeLock?.request('screen').then(l=>GPS.wl=l).catch(()=>{})}catch(e){}}
function gpsDesliga(){GPS.on=false;if(GPS.w!=null)navigator.geolocation.clearWatch(GPS.w);GPS.w=null;try{GPS.wl?.release()}catch(e){}GPS.wl=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&GPS.on&&!GPS.wl)try{navigator.wakeLock?.request('screen').then(l=>GPS.wl=l).catch(()=>{})}catch(e){}});
function gpsMostra(){const el=document.getElementById('gpsst');if(!el)return;const at=gCargaAtual(),f=GPS.fix;
  el.innerHTML=!at?'GPS desligado: nenhuma carga em andamento.':GPS.err?`<b style="color:var(--bad)">${esc(GPS.err)}</b>`:!f?'Procurando sinal de GPS…':`<b style="color:var(--ok,#2e7d32)">GPS ativo</b> · precisão ${fmt0(f.acc,0)} m · ${fmt0(at.c.km||0,1)} km nesta viagem${gUsina()?'':' · <b style="color:var(--warn)">posição da usina não configurada</b>'}${gObra(at.p)?'':' · obra ainda sem localização (registre a chegada pelo botão)'}<br><span class="small">Mantenha esta tela aberta durante a viagem.</span>`}
function gpsFix(pos){const k=pos.coords,f={lat:k.latitude,lng:k.longitude,acc:k.accuracy||999,v:k.speed,t:Date.now()};GPS.fix=f;GPS.err='';
  const at=gCargaAtual();if(!at){gpsMostra();return}if(f.acc>150){gpsMostra();return}
  const {p,c}=at,fr=S.fro.find(x=>x.id===MEUCAM);let tela=false;
  /* km da viagem: soma os trechos a cada 40 m andados (guarda só o último ponto, para o pedido não crescer) */
  const ul=c.gl?{lat:c.gl[0],lng:c.gl[1]}:null,d=gDist(ul,f);
  if(!ul||d>=40){if(ul&&d<5000)c.km=r2((c.km||0)+d/1000);c.gl=[+f.lat.toFixed(5),+f.lng.toFixed(5)]}
  /* status automático pelas cercas */
  const us=gUsina(),ob=gObra(p),R=gRaio(),dU=gDist(us,f),dO=ob?gDist(ob,f):Infinity;let fim=false;
  if(c.st==='Carregando'&&us&&dU>R+100){c.st='Em trânsito';c.hSaiU=hm();c.autoT=1;tela=true;toast('Saída da usina registrada pelo GPS.')}
  else if(c.st==='Em trânsito'&&ob&&dO<=R){c.st='Na obra';c.hChe=hm();c.autoC=1;tela=true;toast('Chegada na obra registrada pelo GPS. Informe o slump e a água, se houver.')}
  else if(c.st==='Na obra'&&ob&&dO>R+150){c.st='Retornando';c.hDesc=c.hDesc||hm();c.hSaiO=hm();c.autoR=1;tela=true;toast('Saída da obra registrada pelo GPS.')}
  else if(c.st==='Retornando'&&us&&dU<=R){c.autoU=1;fim=true}
  /* posição atual da betoneira para o mapa do Acompanhamento */
  if(fr)fr.gps={lat:+f.lat.toFixed(5),lng:+f.lng.toFixed(5),t:f.t,acc:Math.round(f.acc),v:f.v!=null?Math.round(f.v*3.6):null,rem:c.rem||'',st:fim?'Concluída':c.st};
  if(fim){GPS.ult=f.t;advance(p.id,c.n);toast('Retorno à usina registrado pelo GPS. Viagem concluída.');return}
  /* grava no banco no máximo a cada 30 s, ou na hora quando o status muda */
  if(tela||f.t-GPS.ult>=30000){GPS.ult=f.t;save()}
  if(tela)render();else gpsMostra()}
/* aprende a localização da obra quando o motorista registra a chegada pelo botão */
function gpsMarcaObra(p){const f=GPS.fix;if(!f||Date.now()-f.t>180000||f.acc>120)return;const o=S.obras.find(x=>x.id===p.obraId);if(!o||o.lat)return;o.lat=+f.lat.toFixed(5);o.lng=+f.lng.toFixed(5);o.gpsEm=new Date().toISOString();toast('Localização da obra gravada: nas próximas viagens a chegada e a saída serão automáticas.')}

/* App do motorista: acrescenta a faixa de GPS e o botão de slump/água após chegada automática */
{const _vm=V.motorista;V.motorista=()=>{const h=_vm();setTimeout(gpsTick,0);const at=gCargaAtual();
  const inf=at&&at.c.st==='Na obra'&&at.c.autoC&&at.c.slumpM==null?`<button class="btn" style="min-height:52px;justify-content:center;width:100%" data-act="gpsCheg" data-id="${esc(at.p.id)}" data-n="${at.c.n}">Informar slump, água e quem recebeu</button>`:'';
  const g=at?`<div class="card"><div class="cb" style="display:grid;gap:8px"><div id="gpsst" class="small"></div>${inf}</div></div>`:'',k=h.lastIndexOf('<div class="card"><h3>Hoje');return k>=0?h.slice(0,k)+g+h.slice(k):h+g}}
XA.gpsCheg=(b,id)=>{const p=S.ped.find(x=>x.id===id),c=p?.cargas.find(x=>x.n==b.dataset.n);if(!c)return;
  form(`Chegada na obra · ${c.rem}`,[{k:'s',l:`Slump medido (cm) · traço ${trc(p.tr)?.slump||''}`,t:'number'},{k:'a',l:'Água adicionada na obra (L)',t:'number',v:0},{k:'r',l:'Quem recebeu na obra'}],d=>{Object.assign(c,{slumpM:d.s===''?null:num(d.s),agua:num(d.a),receb:d.r});save();render()},'Salvar')};

/* Acompanhamento: mapa com a última posição de cada betoneira */
let GMAP=null,GMV=null;
function loadLeaflet(){if(window.L)return Promise.resolve();return new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(c);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
const gIdade=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'agora':m<60?`há ${m} min`:`há ${Math.floor(m/60)} h ${m%60} min`};
function gpsMapa(){const el=document.getElementById('gpsmap');if(!el)return;loadLeaflet().then(()=>{if(!document.body.contains(el))return;
  if(GMAP){try{GMV={c:GMAP.getCenter(),z:GMAP.getZoom()};GMAP.remove()}catch(e){}}
  const us=gUsina(),pts=S.fro.filter(f=>f.gps&&Date.now()-f.gps.t<12*3600000);
  GMAP=L.map(el,{scrollWheelZoom:false});L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(GMAP);
  const b=[];if(us){L.circle([us.lat,us.lng],{radius:gRaio(),color:'#f26b1d',weight:1,fillOpacity:.08}).addTo(GMAP).bindTooltip('Usina');b.push([us.lat,us.lng])}
  pts.forEach(f=>{const g=f.gps,st=g.st&&Date.now()-g.t<20*60000?g.st:'Sem atualização',cor=SC[st]||'#8a9197';
    L.circleMarker([g.lat,g.lng],{radius:9,color:'#fff',weight:2,fillColor:cor,fillOpacity:1}).addTo(GMAP).bindTooltip(`<b>${esc(f.id)}</b> ${esc(f.placa||'')}<br>${esc(f.mot||'')}<br>${esc(st)}${g.rem?' · '+esc(g.rem):''}<br>${g.v!=null?g.v+' km/h · ':''}${gIdade(g.t)}`,{permanent:false});b.push([g.lat,g.lng])});
  if(GMV)GMAP.setView(GMV.c,GMV.z);else if(b.length>1)GMAP.fitBounds(b,{padding:[30,30],maxZoom:15});else if(b.length)GMAP.setView(b[0],14);else GMAP.setView([-7.12,-34.86],10);
}).catch(()=>{el.innerHTML='<div class="empty">Não foi possível carregar o mapa.</div>'})}
{const _vd=V.despacho;V.despacho=()=>{const h=_vd();setTimeout(gpsMapa,0);const pts=S.fro.filter(f=>f.gps&&Date.now()-f.gps.t<12*3600000);
  const lista=pts.map(f=>`<tr><td><b>${esc(f.id)}</b> <span class="small mute">${esc(f.placa||'')}</span></td><td>${chip(f.gps.st&&Date.now()-f.gps.t<20*60000?f.gps.st:'Sem atualização')}</td><td class="small">${gIdade(f.gps.t)}${f.gps.v!=null?' · '+f.gps.v+' km/h':''}</td><td><a class="small" href="https://www.google.com/maps/search/?api=1&query=${f.gps.lat},${f.gps.lng}" target="_blank" rel="noopener">mapa ↗</a></td></tr>`).join('');
  return h+`<div class="card"><h3>Betoneiras no mapa <span class="small mute">posição enviada pelo App do motorista${gUsina()?'':' · configure a posição da usina em Config'}</span></h3><div id="gpsmap" style="height:380px;border-radius:8px;overflow:hidden"></div>${lista?`<table class="stack" style="margin-top:8px"><tbody>${lista}</tbody></table>`:'<div class="empty small">Nenhuma betoneira enviou posição nas últimas 12 horas.</div>'}</div>`}}

/* Config: posição da usina e raio das cercas */
{const _vc=V.config;V.config=()=>{const us=gUsina();return _vc()+`<div class="card" style="margin-top:12px"><h3>GPS do App do motorista</h3><div class="cb">
  <p class="small">Posição da usina: ${us?`<b>${fmt0(us.lat,5)}, ${fmt0(us.lng,5)}</b> · <a href="https://www.google.com/maps/search/?api=1&query=${us.lat},${us.lng}" target="_blank" rel="noopener">ver no mapa ↗</a>`:'<b style="color:var(--warn)">não configurada</b>'} · raio das cercas ${fmt0(gRaio(),0)} m</p>
  <p class="small mute">Com a usina configurada, o app do motorista muda o status sozinho: em trânsito ao sair da usina, na obra ao chegar, retornando ao sair da obra e concluída ao voltar. A localização de cada obra é gravada na primeira chegada registrada pelo botão "Cheguei na obra".</p>
  <div class="bar1"><button class="btn p" data-act="gpsUsAqui">Usar a posição deste aparelho (estando na usina)</button><button class="btn" data-act="gpsUsEd">Digitar coordenadas / raio</button></div></div></div>`}}
XA.gpsUsAqui=()=>{if(!navigator.geolocation){toast('Este aparelho não tem GPS disponível.');return}toast('Lendo a posição…');navigator.geolocation.getCurrentPosition(p=>{if(p.coords.accuracy>200){toast(`Precisão baixa (${Math.round(p.coords.accuracy)} m). Tente de novo ao ar livre ou pelo celular.`);return}gCfgSet({usLat:+p.coords.latitude.toFixed(6),usLng:+p.coords.longitude.toFixed(6)});toast('Posição da usina gravada.');render()},()=>toast('Não foi possível ler a posição. Verifique a permissão de localização.'),{enableHighAccuracy:true,timeout:20000})};
XA.gpsUsEd=()=>form('Posição da usina',[{k:'lat',l:'Latitude (ex.: -7,12345)',v:cfgGet('usLat')||''},{k:'lng',l:'Longitude (ex.: -34,86543)',v:cfgGet('usLng')||''},{k:'r',l:'Raio das cercas (m)',t:'number',v:gRaio()}],d=>{const a=num(d.lat),b=num(d.lng);if(d.lat&&(!a||Math.abs(a)>90||!b||Math.abs(b)>180)){toast('Coordenadas inválidas.');return}gCfgSet({usLat:a||'',usLng:b||'',gpsRaio:Math.max(100,num(d.r)||300)});render()},'Salvar');
