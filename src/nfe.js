/* ---------- Contas a pagar: importar XML da NF-e e ler QR code / código de barras ---------- */
const xq=(el,path)=>{let n=el;for(const p of path.split('/')){if(!n)return null;n=[...n.children].find(c=>c.localName===p)||null}return n};
const xt=(el,path)=>xq(el,path)?.textContent?.trim()||'';
function lerNFe(txt){const doc=new DOMParser().parseFromString(txt,'application/xml');if(doc.querySelector('parsererror'))throw new Error('XML inválido');
  const inf=[...doc.getElementsByTagName('*')].find(e=>e.localName==='infNFe');if(!inf)throw new Error('não é uma NF-e');
  const emit=xq(inf,'emit'),ee=xq(emit,'enderEmit'),tot=xq(inf,'total/ICMSTot'),cobr=xq(inf,'cobr');
  const dups=cobr?[...cobr.children].filter(c=>c.localName==='dup').map(d=>({n:xt(d,'nDup'),venc:xt(d,'dVenc'),valor:num(xt(d,'vDup'))})):[];
  const itens=[...inf.children].filter(c=>c.localName==='det').map(d=>({nome:xt(d,'prod/xProd'),q:num(xt(d,'prod/qCom')),un:xt(d,'prod/uCom'),v:num(xt(d,'prod/vProd'))}));
  const tp=xt(inf,'pag/detPag/tPag');
  return {chave:(inf.getAttribute('Id')||'').replace(/\D/g,''),nNF:xt(inf,'ide/nNF'),serie:xt(inf,'ide/serie'),emi:(xt(inf,'ide/dhEmi')||xt(inf,'ide/dEmi')).slice(0,10),
    cnpj:xt(emit,'CNPJ')||xt(emit,'CPF'),nome:xt(emit,'xNome'),fant:xt(emit,'xFant'),ie:xt(emit,'IE'),
    end:{rua:xt(ee,'xLgr'),num:xt(ee,'nro'),bairro:xt(ee,'xBairro'),cidade:xt(ee,'xMun'),uf:xt(ee,'UF'),cep:xt(ee,'CEP'),fone:xt(ee,'fone')},
    valor:num(xt(tot,'vNF')),dups,itens,forma:{'01':'Dinheiro','03':'Cartão de crédito','04':'Cartão de débito','15':'Boleto','16':'Depósito','17':'PIX','18':'Transferência'}[tp]||(dups.length?'Boleto':'')}}
function fornecedorDe(d,extra={}){const dg=dig(d);let e=S.cli.find(c=>dig(c.doc)===dg);if(e)return e;
  e={id:'E-'+dg,tipo:'Fornecedor',pessoa:dg.length===11?'F':'J',nome:String(extra.nome||'FORNECEDOR '+fmtDoc(dg)).toUpperCase(),fant:extra.fant||'',doc:fmtDoc(dg),ie:extra.ie||'',
    rua:extra.end?.rua||'',num:extra.end?.num||'',bairro:extra.end?.bairro||'',cidade:extra.end?.cidade||'',uf:extra.end?.uf||'',cep:extra.end?.cep?fmtCep(extra.end.cep):'',fone:extra.end?.fone||'',email:'',st:'Ativo',lim:0,desc:0,obs:extra.obs||'',...carimbo()};
  S.cli.push(e);return e}
/* importar XML */
XA.nfeXml=()=>{const i=document.createElement('input');i.type='file';i.accept='.xml,text/xml,application/xml';i.multiple=true;i.onchange=async()=>{const fs=[...i.files];const notas=[];
  for(const f of fs){try{notas.push({f,n:lerNFe(await f.text())})}catch(e){toast(`${f.name}: ${e.message}.`)}}if(notas.length)nfeConfirmar(notas,0)};i.click()};
function nfeConfirmar(notas,k){if(k>=notas.length)return;const {f,n}=notas[k];
  const ja=n.chave&&S.pag.some(t=>t.chave===n.chave);if(ja){toast(`NF-e ${n.nNF} já foi lançada.`);return nfeConfirmar(notas,k+1)}
  const ex=S.cli.find(c=>dig(c.doc)===dig(n.cnpj)),pars=n.dups.length?n.dups:[{n:'001',venc:addD(n.emi||today(),30),valor:n.valor}];
  const tab=`<div class="cb"><div class="small mute" style="margin-bottom:6px">PARCELAS ${n.dups.length?'DA NOTA':'(a nota não traz duplicatas: 1 parcela em 30 dias, ajuste se precisar)'}</div><table><thead><tr><th>Parcela</th><th>Vencimento</th><th class="n">Valor</th></tr></thead><tbody>${pars.map((p,i)=>`<tr><td>${i+1}/${pars.length}${p.n?' · '+esc(p.n):''}</td><td><input type="date" name="v_${i}" value="${esc(p.venc)}" style="border:0;border-bottom:1px solid var(--line);background:none;min-height:32px"></td><td class="n"><input type="number" step="any" name="p_${i}" value="${p.valor}" style="width:110px;text-align:right;border:0;border-bottom:1px solid var(--line);background:none;min-height:32px"></td></tr>`).join('')}</tbody></table>
   ${n.itens.length?`<div class="small mute" style="margin:10px 0 4px">ITENS (${n.itens.length})</div><div class="small">${n.itens.slice(0,8).map(x=>`${esc(x.nome)} · ${fmt0(x.q)} ${esc(x.un)} · ${fmt(x.v)}`).join('<br>')}${n.itens.length>8?`<br>… e mais ${n.itens.length-8}`:''}</div>`:''}
   <div class="small mute" style="margin-top:8px">${ex?'Fornecedor já cadastrado.':'Fornecedor novo: será cadastrado com os dados do XML.'} O XML fica anexado às parcelas.${notas.length>1?` Nota ${k+1} de ${notas.length}.`:''}</div></div>`;
  form(`NF-e ${n.nNF}${n.serie?'/'+n.serie:''} · ${n.fant||n.nome}`,[{k:'forn',l:'Credor',v:`${n.nome} · ${fmtDoc(n.cnpj)}`,ro:1,w:1},{k:'num',l:'Nº documento',v:'NFe '+n.nNF,req:1},{k:'emi',l:'Emissão',t:'date',v:n.emi},{k:'total',l:'Valor da nota',v:brl(n.valor),ro:1},
    {k:'conta',l:'Conta',opts:contasOpt('D'),v:ex?.conta||''},{k:'cc',l:'Centro de custo',opts:tabL('cc').map(x=>[x.nome,x.nome]),v:ex?.cc||''},{k:'forma',l:'Forma de pagamento',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:n.forma||'Boleto'},
    {k:'veic',l:'Veículo',opts:S.fro.map(v=>[v.id,`${v.id} · ${v.placa}`])},{k:'obs',l:'Observações',v:`Chave ${n.chave}`,w:1}],d=>{
    const e=fornecedorDe(n.cnpj,{nome:n.nome,fant:n.fant,ie:n.ie,end:n.end,obs:'Cadastrado pelo XML da NF-e'});const N=pars.length;
    const ts=pars.map((p,i)=>({...carimbo(),id:uid('P'),tp:'P',num:d.num,emp:e.id,doc:'Nota Fiscal',comp:'',emi:d.emi||today(),forma:d.forma,banco:'',conta:d.conta,cc:d.cc,veic:d.veic||'',vend:'',obs:d.obs,origem:'XML NF-e',chave:n.chave,
      valor:r2(num(d['p_'+i])),venc:d['v_'+i]||p.venc,parc:`${i+1}/${N}`,desc:0,acr:0,hist:[]}));
    if(ts.some(t=>!(t.valor>0)||!t.venc)){toast('Confira vencimentos e valores das parcelas.');return false}
    S.pag.push(...ts);toast(`NF-e ${n.nNF}: ${N} parcela(s) lançada(s) para ${e.fant||e.nome}.`);if(ASSETS)anexarEm(ts,[f]);
    setTimeout(()=>nfeConfirmar(notas,k+1),400)},'Lançar no contas a pagar',tab)}
/* QR code, código de barras, linha digitável, PIX copia e cola, chave da NF-e */
function lerCodigo(raw){const s=String(raw||'').trim();
  if(/^000201/.test(s)){const tlv=(t)=>{const o={};let i=0;while(i+4<=t.length){const id=t.substr(i,2),l=+t.substr(i+2,2);o[id]=t.substr(i+4,l);i+=4+l}return o};const o=tlv(s),m=tlv(o['26']||'');
    return {tipo:'PIX',nome:o['59']||'',cidade:o['60']||'',valor:num(o['54']||0),chavePix:m['01']||'',forma:'PIX'}}
  const ch=(s.match(/\d{44}/)||[])[0];
  if(ch&&/^(5[0-3]|1[1-7]|2[1-9]|3[1-5]|4[1-3])\d{4}\d{14}(55|65)/.test(ch))return {tipo:'NF-e',chave:ch,cnpj:ch.slice(6,20),nNF:String(+ch.slice(25,34)),emi:`20${ch.slice(2,4)}-${ch.slice(4,6)}-01`};
  const d=dig(s);let bar='';
  if(d.length===47)bar=d.slice(0,4)+d.slice(32,47)+d.slice(4,9)+d.slice(10,20)+d.slice(21,31);
  else if(d.length===48)bar=d.slice(0,11)+d.slice(12,23)+d.slice(24,35)+d.slice(36,47);
  else if(d.length===44)bar=d;
  if(bar){if(bar[0]==='8'){const v=['6','7','8','9'].includes(bar[2])?num(bar.slice(4,15))/100:0;return {tipo:'Convênio / concessionária',valor:v,codigo:d,forma:'Boleto'}}
    const fator=+bar.slice(5,9),valor=num(bar.slice(9,19))/100;let venc='';
    if(fator){const a=addD('1997-10-07',fator),b=addD('2025-02-22',fator-1000),hoje=today(),dd=x=>Math.abs((new Date(x)-new Date(hoje))/864e5);venc=fator>=1000&&dd(b)<dd(a)?b:a}
    return {tipo:'Boleto',valor,venc,banco:bar.slice(0,3),codigo:d,forma:'Boleto'}}
  return null}
let CAM=null;
function camParar(){try{CAM?.stream?.getTracks().forEach(t=>t.stop())}catch(e){}if(CAM)CAM.on=false;CAM=null}
XA.codLer=()=>{dlg.innerHTML=`<h3>Ler QR code ou código de barras</h3><div class="cb"><div id="camBox" style="background:#000;border-radius:6px;overflow:hidden;display:none;margin-bottom:10px"><video id="camV" playsinline muted style="width:100%;max-height:300px;display:block"></video></div>
  <div class="bar1" style="margin-bottom:10px"><button type="button" class="btn p" data-act="camAbrir">${I('M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2zM12 17a4 4 0 100-8 4 4 0 000 8z')}Usar a câmera</button><span class="small mute" id="camMsg">QR code do PIX ou da NFC-e, código de barras do boleto.</span></div>
  <label style="display:grid;gap:4px"><span class="small mute">OU COLE / DIGITE: linha digitável do boleto, PIX copia e cola ou chave da NF-e (44 números)</span><textarea id="codTxt" rows="3" style="width:100%" placeholder="Com a pistola leitora, é só ler o código aqui"></textarea></label></div>
  <div class="acts"><button type="button" class="btn" data-act="camFechar">Cancelar</button><button type="button" class="btn p" data-act="codUsar">Usar código</button></div>`;onSave=null;ov.classList.add('on');setTimeout(()=>document.getElementById('codTxt')?.focus(),50)};
XA.camFechar=()=>{camParar();close()};
XA.codUsar=()=>{const v=document.getElementById('codTxt')?.value;codAplicar(v)};
XA.camAbrir=async()=>{const msg=document.getElementById('camMsg');try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error('sem câmera');const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    const v=document.getElementById('camV');v.srcObject=stream;await v.play();document.getElementById('camBox').style.display='block';CAM={stream,on:true};
    let det=null;if('BarcodeDetector' in window){try{det=new BarcodeDetector({formats:['qr_code','itf','code_128','ean_13']})}catch(e){}}
    if(!det&&!window.jsQR){msg.textContent='Carregando leitor…';await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
    msg.textContent=det?'Aponte para o QR code ou o código de barras.':'Aponte para o QR code (código de barras de boleto: digite a linha digitável).';
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
    const loop=async()=>{if(!CAM?.on)return;try{let val='';if(det){const r=await det.detect(v);val=r[0]?.rawValue||''}else if(v.videoWidth){cv.width=v.videoWidth;cv.height=v.videoHeight;cx.drawImage(v,0,0);const im=cx.getImageData(0,0,cv.width,cv.height),r=window.jsQR(im.data,im.width,im.height);val=r?.data||''}
      if(val){camParar();codAplicar(val);return}}catch(e){}setTimeout(loop,250)};loop()}
  catch(e){msg.textContent='Não foi possível abrir a câmera neste aparelho. Digite ou cole o código abaixo.'}};
function codAplicar(v){const r=lerCodigo(v);if(!r){toast('Código não reconhecido. Confira a linha digitável, o PIX copia e cola ou a chave da NF-e.');return}camParar();close();
  const modo=window.__codModo;window.__codModo='';
  if(modo==='compras'&&r.tipo==='NF-e'){const e=fornecedorDe(r.cnpj);save();setTimeout(()=>{XA.ocNovaNF?.(e,r)},150);return}
  let e=null;if(r.cnpj){e=fornecedorDe(r.cnpj);save()}
  setTimeout(()=>{titNovo('P');const s=(k,x)=>{const i=dlg.querySelector(`[name=${k}]`);if(i&&x!==undefined&&x!=='')i.value=x};
    if(e)s('emp',empVal(e.id));else if(r.nome)s('emp',r.nome);
    if(r.tipo==='NF-e')s('num','NFe '+r.nNF);if(r.valor)s('valor',r.valor);if(r.forma)s('forma',r.forma);
    if(r.venc){s('cond','__n');s('np',1);s('p1',r.venc)}
    s('obs',[r.tipo,r.chave&&'chave '+r.chave,r.codigo&&'código '+r.codigo,r.chavePix&&'chave PIX '+r.chavePix,r.cidade].filter(Boolean).join(' · '));
    toast(`${r.tipo} lido${r.valor?': '+brl(r.valor):''}${r.venc?' · vence '+br(r.venc):''}.${!e&&r.nome?' Escolha o credor na lista (cadastre se for novo).':''}`)},150)}
/* pistola leitora (leitor USB/Bluetooth que digita o código e aperta Enter) */
(()=>{let buf='',ult=0;document.addEventListener('keydown',e=>{const t=e.target,campo=t.closest?.('input,textarea,select');
  if(t.id==='codTxt'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();XA.codUsar();return}
  if(campo||!['pagar','compras'].includes(cur)||REC||ov.classList.contains('on'))return;const ag=Date.now();if(ag-ult>80)buf='';ult=ag;
  if(e.key==='Enter'){if(buf.replace(/\D/g,'').length>=40||/^000201/.test(buf)){e.preventDefault();const v=buf;buf='';if(cur==='compras'){window.__codModo='compras';codAplicar(v)}else if(pode('pagar','c'))codAplicar(v);else toast('Seu grupo não pode lançar contas a pagar.')}buf='';return}
  if(e.key.length===1)buf+=e.key})})();
/* ---------- Compras: importar XML da NF-e (entrada de insumos + contas a pagar) e ler código ---------- */
function insSug(nome){const n=norm(nome),w=n.split(/\s+/);const r=[[/cimento|cp ?ii|cpii|cp ?v/,/cimento|cp/],[/areia|po de pedra/,/areia|po de pedra/],[/brita|pedrisco|cascalh/,/brita|pedrisco/],[/aditiv|plastific|superplast|polifunc/,/aditiv/],[/agua/,/agua/]];
  for(const [a,b] of r)if(a.test(n)){const c=S.ins.filter(i=>b.test(norm(i.nome)));if(c.length===1)return c[0].id;if(c.length){const m=/brita ?(\d)/.exec(n);if(m){const x=c.find(i=>norm(i.nome).includes('brita '+m[1])||norm(i.nome).includes('b'+m[1]));if(x)return x.id}return c[0].id}}
  return S.ins.find(i=>w.some(p=>p.length>3&&norm(i.nome).includes(p)))?.id||''}
/* converte a quantidade da nota para a unidade do insumo (saco 50 kg → kg, tonelada → kg) */
const DENS_PADRAO=[[/po de pedra|\bpo\b|areia artificial/,1500],[/areia/,1500],[/brita ?0|brita ?12|b0\b|pedrisco/,1380],[/brita ?1|brita ?19|b1\b/,1440]];
function densDe(I_){if(+I_?.dens)return +I_.dens;const n=norm(I_?.nome||'');return (DENS_PADRAO.find(([r])=>r.test(n))||[])[1]||0}
/* unidade → kg (massa) ou m³ (volume); converte entre elas pela densidade do insumo (kg/m³) */
function paraBase(q,u){u=norm(u||'').replace('³','3');if(/^(kg|quilo)/.test(u))return {m:q};if(/^(t|ton|tn|tonelada)/.test(u))return {m:q*1000};if(/^(m3|mt3|metro)/.test(u))return {v:q};if(/^(l|lt|litro)$/.test(u))return {v:q/1000};return null}
function converte(q,de,para,dens){const b=paraBase(q,de),t=paraBase(1,para);if(!b||!t)return null;let m=b.m,v=b.v;
  if(t.m!==undefined){if(m===undefined){if(!dens)return null;m=v*dens}return m/t.m}if(v===undefined){if(!dens)return null;v=m/dens}return v/t.v}
/* converte a quantidade da nota para a unidade do insumo (saco 50 kg → kg, t ↔ kg, m³ ↔ kg/t pela densidade) */
function qtdConv(x,insId){const I_=S.ins.find(y=>y.id===insId);if(!I_)return x.q;const u=norm(I_.un||''),un=norm(x.un||''),nm=norm(x.nome||'');
  if(/^(sc|saco)/.test(un)&&u==='kg'){const m=/(\d+)\s*kg/.exec(nm);return x.q*(m?+m[1]:50)}
  const c=converte(x.q,un,u,densDe(I_));return c==null?x.q:c}
XA.compXml=()=>{const i=document.createElement('input');i.type='file';i.accept='.xml,text/xml,application/xml';i.multiple=true;i.onchange=async()=>{const notas=[];
  for(const f of [...i.files]){try{notas.push({f,n:lerNFe(await f.text())})}catch(e){toast(`${f.name}: ${e.message}.`)}}if(notas.length)compNfe(notas,0)};i.click()};
function compNfe(notas,k){if(k>=notas.length)return;const {f,n}=notas[k];
  if(n.chave&&(S.comp.some(c=>c.chave===n.chave)||S.pag.some(t=>t.chave===n.chave))){toast(`NF-e ${n.nNF} já foi lançada.`);return compNfe(notas,k+1)}
  const ex=S.cli.find(c=>dig(c.doc)===dig(n.cnpj)),pars=n.dups.length?n.dups:[{n:'001',venc:addD(n.emi||today(),30),valor:n.valor}];
  const insOpts=`<option value="">— não dá entrada no estoque —</option>`+S.ins.map(x=>`<option value="${esc(x.id)}">${esc(x.nome)} (${esc(x.un)})</option>`).join('');
  const itens=`<div class="cb"><div class="small mute" style="margin-bottom:6px">ITENS DA NOTA → INSUMO DO ESTOQUE (confira a quantidade na unidade do insumo)</div><div class="scroll"><table><thead><tr><th>Item da nota</th><th class="n">Qtd nota</th><th class="n">Valor</th><th>Insumo</th><th class="n">Qtd entrada</th></tr></thead><tbody>
    ${n.itens.map((x,i)=>{const s=insSug(x.nome);return `<tr><td style="max-width:220px">${esc(x.nome)}</td><td class="n">${fmt0(x.q,3)} ${esc(x.un)}</td><td class="n">${fmt(x.v)}</td><td><select name="i_${i}" class="btn">${insOpts.replace(`value="${esc(s)}"`,`value="${esc(s)}" selected`)}</select></td><td class="n"><input type="number" step="any" name="q_${i}" value="${+qtdConv(x,s).toFixed(3)}" style="width:100px"></td></tr>`}).join('')}</tbody></table></div>
    <div class="small mute" style="margin:10px 0 4px">PARCELAS ${n.dups.length?'DA NOTA':'(sem duplicatas na nota: 1 parcela em 30 dias, ajuste se precisar)'}</div><table><tbody>${pars.map((p,i)=>`<tr><td>${i+1}/${pars.length}</td><td><input type="date" name="v_${i}" value="${p.venc}"></td><td class="n"><input type="number" step="0.01" name="p_${i}" value="${p.valor}" style="width:120px"></td></tr>`).join('')}</tbody></table>
    <div class="small mute" style="margin-top:8px">${ex?'Fornecedor já cadastrado.':'Fornecedor novo: será cadastrado com os dados do XML.'} Gera a compra como recebida, dá entrada no estoque dos itens ligados a um insumo e lança as parcelas no contas a pagar. O XML fica anexado.${notas.length>1?` Nota ${k+1} de ${notas.length}.`:''}</div></div>`;
  form(`Compra · NF-e ${n.nNF}${n.serie?'/'+n.serie:''} · ${n.fant||n.nome}`,[{k:'forn',l:'Fornecedor',v:`${n.nome} · ${fmtDoc(n.cnpj)}`,ro:1,w:1},{k:'emi',l:'Emissão',t:'date',v:n.emi},{k:'total',l:'Valor da nota',v:brl(n.valor),ro:1},
    {k:'conta',l:'Conta',opts:contasOpt('D'),v:ex?.conta||''},{k:'cc',l:'Centro de custo',opts:tabL('cc').map(x=>[x.nome,x.nome]),v:ex?.cc||'USINA (PRODUÇÃO)'},{k:'forma',l:'Forma de pagamento',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:n.forma||'Boleto'}],d=>{
    const e=fornecedorDe(n.cnpj,{nome:n.nome,fant:n.fant,ie:n.ie,end:n.end,obs:'Cadastrado pelo XML da NF-e'});const N=pars.length;
    const ts=pars.map((p,i)=>({...carimbo(),id:uid('P'),tp:'P',num:'NFe '+n.nNF,emp:e.id,doc:'Nota Fiscal',comp:'',emi:d.emi||today(),forma:d.forma,banco:'',conta:d.conta,cc:d.cc,veic:'',vend:'',obs:`Compra NF-e ${n.nNF} · chave ${n.chave}`,origem:'Compra XML NF-e',chave:n.chave,
      valor:r2(num(d['p_'+i])),venc:d['v_'+i]||p.venc,parc:`${i+1}/${N}`,desc:0,acr:0,hist:[]}));
    if(ts.some(t=>!(t.valor>0)||!t.venc)){toast('Confira vencimentos e valores das parcelas.');return false}
    const ocs=[];n.itens.forEach((x,i)=>{const ins=d['i_'+i]||'',q=num(d['q_'+i]);const id=nextNum([...S.comp,...ocs],'id','OC-',4);
      const oc={...carimbo(),id,forn:e.id,ins,item:x.nome,qtd:q||x.q,valor:r2(x.v),data:d.emi||today(),prev:d.emi||today(),st:'Recebido',cond:'',nf:n.nNF,chave:n.chave,origem:'XML NF-e'};ocs.push(oc);
      const I_=S.ins.find(y=>y.id===ins);if(I_&&q>0){oc.precoAnt=+I_.preco||0;I_.est=(+I_.est||0)+q;I_.preco=+(x.v/q).toFixed(4)}});
    S.comp.push(...ocs);ts.forEach(t=>t.obs+=` · ${ocs.map(o=>o.id).join(', ')}`);S.pag.push(...ts);
    toast(`NF-e ${n.nNF}: ${ocs.length} item(ns) em compras, ${ocs.filter(o=>o.ins).length} com entrada no estoque, ${N} parcela(s) no contas a pagar.`);if(ASSETS)anexarEm(ts,[f]);
    setTimeout(()=>compNfe(notas,k+1),400)},'Lançar compra',itens)}
XA.compCod=()=>{XA.codLer();window.__codModo='compras'};
/* NF-e lida pelo código de barras do DANFE: abre a ordem de compra com o fornecedor e o nº da nota */
XA.ocNovaNF=(e,r)=>{compNova({emp:empVal(e.id),num:'NFe '+r.nNF,chave:r.chave});setTimeout(()=>{
  toast(`NF-e ${r.nNF} de ${e.fant||e.nome}. Para trazer os itens e o valor automaticamente, use "Importar XML NF-e".`)},150)};
/* dias das parcelas: condição escolhida; se informar Nº de parcelas > 1, parcela nesse número (intervalo informado ou o da condição) */
function compDias(d){const np=Math.round(num(d.np));const cd=d.cond&&d.cond!=='__n'?condDias(d.cond):[];
  if(d.cond==='__n'||(np>1&&cd.length<=1)){const n=Math.max(1,np||1),iv=num(d.int)||cd[0]||30;return {dias:[...Array(n)].map((_,i)=>i*iv),base:d.cond==='__n'&&d.p1?d.p1:addD(d.emi||today(),cd[0]??iv)}}
  const c=cd.length?cd:[0];return {dias:c.map(x=>x-c[0]),base:addD(d.emi||today(),c[0])}}
/* Nova compra: mesmos campos do lançamento do contas a pagar; grava a compra e lança as parcelas */
function compNova(pre={}){
  form('Nova compra',[
    {k:'emp',l:'Credor',list:'dl_t',req:1,w:1,ph:'Digite nome ou CNPJ',v:pre.emp||''},{k:'num',l:'Nº documento',req:1,v:pre.num||''},{k:'emi',l:'Emissão',t:'date',v:pre.emi||today()},
    {k:'valor',l:'Valor total (R$)',t:'number',req:1,v:pre.valor||''},{k:'qtd',l:'Quantidade',t:'number',v:''},{k:'un',l:'Unidade',opts:[['m³','m³'],['t','t (tonelada)'],['kg','kg'],['L','L (litro)'],['sc','sc (saco)'],['un','un (unidade)']],v:'m³',blank:false},{k:'cond',l:'Condição / parcelas',opts:[...tabL('cond').map(c=>[c.id,`${c.nome} (${c.dias})`]),['__n','Parcelado: informar abaixo']],v:tabL('cond')[0]?.id,blank:false},
    {k:'np',l:'Nº de parcelas (parcelado)',t:'number',v:''},{k:'int',l:'Intervalo em dias (parcelado)',t:'number',v:30},{k:'p1',l:'1º vencimento',t:'date',v:addD(today(),30)},
    {k:'conta',l:'Conta',opts:contasOpt('D')},{k:'cc',l:'Centro de custo',opts:tabL('cc').map(x=>[x.nome,x.nome])},
    {k:'forma',l:'Forma de pagamento',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:'Boleto'},{k:'doc',l:'Tipo faturamento',opts:['Nota Fiscal','Recibo','Boleto','Fatura','Outros'].map(x=>[x,x]),v:'Nota Fiscal',blank:false,req:1},
    {k:'banco',l:'Banco',opts:tabL('banco').map(x=>[x.nome,x.nome])}],d=>{
    const e=empFrom(d.emp);if(!e){toast('Escolha da lista um cadastro de Empresas.');return false}
    const total=num(d.valor);if(!(total>0)){toast('Informe o valor.');return false}
    const {dias,base}=compDias(d);const id=nextNum(S.comp,'id','OC-',4);
    const ts=parcelas(total,dias,base,{...carimbo(),tp:'P',num:d.num,emp:e,doc:d.doc||'',comp:nomeEu(),emi:d.emi||today(),forma:d.forma,banco:d.banco||'',conta:d.conta,cc:d.cc,veic:'',vend:'',obs:'Compra '+id,origem:id,chave:pre.chave||undefined});
    S.comp.push({...carimbo(),id,forn:e,ins:'',item:'',qtd:num(d.qtd)||0,un:d.un||'',valor:total,data:d.emi||today(),prev:d.emi||today(),st:'Recebido',cond:d.cond,np:num(d.np)||0,int:num(d.int)||0,p1:d.p1||'',nf:d.num,doc:d.doc,conta:d.conta,cc:d.cc,forma:d.forma,banco:d.banco||'',tit:ts.map(t=>t.id),chave:pre.chave||''});
    S.pag.push(...ts);toast(`Compra ${id} registrada: ${ts.length} parcela(s) no contas a pagar (${ts.map(x=>brs(x.venc)+' '+fmt(x.valor)).join(' · ')}).`)},'Lançar compra',empList('dl_t',''))}
/* ---------- Compras: ações por linha (editar, excluir, cancelar) ---------- */
const compTits=c=>S.pag.filter(t=>(c.tit||[]).includes(t.id)||t.origem===c.id||(c.chave&&t.chave===c.chave));
const compPago=c=>compTits(c).some(t=>(t.hist||[]).some(h=>!h.est));
function compEstorno(c){const I_=insN(c.ins);if(I_&&c.st==='Recebido'&&c.qtd>0&&(c.origem==='XML NF-e'||c.nf)){I_.est=Math.max(0,(+I_.est||0)-c.qtd);if(c.precoAnt!=null&&Math.abs((+I_.preco||0)-c.valor/c.qtd)<0.0001)I_.preco=c.precoAnt}}
XA.ocEd=(b,id)=>{const c=S.comp.find(x=>x.id===id);if(!c)return;const ts=compTits(c),pg=compPago(c),t0=ts[0]||{};
  const condOpts=[...tabL('cond').map(x=>[x.id,`${x.nome} (${x.dias})`]),['__n','Parcelado: informar abaixo']];
  form(`Editar compra ${c.id}`,[{k:'emp',l:'Credor',list:'dl_t',req:1,w:1,v:empVal(c.forn)},{k:'num',l:'Nº documento',req:1,v:c.nf||t0.num||''},{k:'emi',l:'Emissão',t:'date',v:c.data||''},
    {k:'valor',l:`Valor total (R$)${pg?' – já tem pagamento, não muda':''}`,t:'number',v:c.valor,ro:pg},{k:'qtd',l:'Quantidade',t:'number',v:c.qtd||''},{k:'un',l:'Unidade',opts:[['m³','m³'],['t','t (tonelada)'],['kg','kg'],['L','L (litro)'],['sc','sc (saco)'],['un','un (unidade)']],v:c.un||insN(c.ins)?.un||'m³',blank:false},
    ...(pg?[]:[{k:'cond',l:'Condição / parcelas',opts:condOpts,v:c.cond||(ts.length>1?'__n':tabL('cond')[0]?.id),blank:false},{k:'np',l:'Nº de parcelas (parcelado)',t:'number',v:c.np||(ts.length>1?ts.length:'')},{k:'int',l:'Intervalo em dias (parcelado)',t:'number',v:c.int||30},{k:'p1',l:'1º vencimento',t:'date',v:c.p1||t0.venc||addD(today(),30)}]),
    {k:'conta',l:'Conta',opts:contasOpt('D'),v:c.conta||t0.conta||''},{k:'cc',l:'Centro de custo',opts:tabL('cc').map(x=>[x.nome,x.nome]),v:c.cc||t0.cc||''},
    {k:'forma',l:'Forma de pagamento',opts:tabL('forma').map(x=>[x.nome,x.nome]),v:c.forma||t0.forma||''},{k:'doc',l:'Tipo faturamento',opts:['Nota Fiscal','Recibo','Boleto','Fatura','Outros'].map(x=>[x,x]),v:c.doc||t0.doc||'Nota Fiscal',blank:false},
    {k:'banco',l:'Banco',opts:tabL('banco').map(x=>[x.nome,x.nome]),v:c.banco||t0.banco||''}],d=>{
    const e=empFrom(d.emp);if(!e){toast('Escolha o credor da lista de Empresas.');return false}
    const nv=pg?c.valor:num(d.valor);if(!(nv>0)){toast('Informe o valor.');return false}
    Object.assign(c,{forn:e,nf:d.num,data:d.emi||c.data,prev:d.emi||c.prev,valor:r2(nv),qtd:num(d.qtd)||0,un:d.un,conta:d.conta,cc:d.cc,forma:d.forma,doc:d.doc,banco:d.banco||'',ed:carimbo()});
    const comum={emp:e,num:d.num,emi:d.emi||c.data,conta:d.conta,cc:d.cc,forma:d.forma,doc:d.doc,banco:d.banco||''};
    if(pg){ts.forEach(t=>Object.assign(t,comum));toast(`Compra ${c.id} atualizada. Como já tem pagamento, valor e parcelas não mudaram; os demais dados foram atualizados no contas a pagar.`);return}
    Object.assign(c,{cond:d.cond,np:num(d.np)||0,int:num(d.int)||0,p1:d.p1||''});
    const {dias,base}=compDias(d);const anexos=ts.flatMap(t=>t.anexos||[]);ts.forEach(t=>del('pag',t.id));
    const novos=parcelas(nv,dias,base,{...carimbo(),tp:'P',...comum,comp:t0.comp||nomeEu(),veic:t0.veic||'',vend:'',obs:t0.obs||('Compra '+c.id),origem:c.id,chave:c.chave||undefined,...(anexos.length?{anexos}:{})});
    S.pag.push(...novos);c.tit=novos.map(t=>t.id);
    toast(`Compra ${c.id} atualizada: ${novos.length} parcela(s) no contas a pagar (${novos.map(x=>brs(x.venc)+' '+fmt(x.valor)).join(' · ')}).`)},'Salvar',empList('dl_t',''))};
XA.ocExcluir=(b,id)=>{const c=S.comp.find(x=>x.id===id);if(!c)return;if(compPago(c))return toast('Esta compra já tem pagamento no contas a pagar. Estorne o pagamento antes de excluir, ou use Cancelar.');
  const ts=compTits(c);confirmar(`Excluir a compra ${c.id}${ts.length?` e as ${ts.length} parcela(s) dela no contas a pagar`:''}?${insN(c.ins)&&c.st==='Recebido'?' A entrada no estoque é desfeita.':''} Não dá para desfazer.`,()=>{compEstorno(c);ts.forEach(t=>del('pag',t.id));del('comp',c.id);SEL.delete(c.id)},'Excluir')};
XA.ocCancelar1=(b,id)=>{const c=S.comp.find(x=>x.id===id);if(!c)return;if(c.st==='Cancelado')return toast('Compra já cancelada.');if(compPago(c))return toast('Esta compra já tem pagamento. Estorne o pagamento no contas a pagar antes de cancelar.');
  const ts=compTits(c);form(`Cancelar compra ${c.id}`,[{k:'just',l:'Motivo do cancelamento',req:1,w:1}],d=>{compEstorno(c);ts.forEach(t=>del('pag',t.id));c.st='Cancelado';c.canc={just:d.just,...carimbo()};toast(`Compra ${c.id} cancelada${ts.length?`; ${ts.length} parcela(s) retirada(s) do contas a pagar`:''}.`)},'Cancelar compra')};
