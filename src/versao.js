/* aviso de versão nova (publicação automática pelo GitHub) */
(()=>{const B=window.__BUILD;if(!B||!location.protocol.startsWith('http'))return;
  const ver=async()=>{try{const r=await fetch('versao.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();
    if(v&&v!==B&&!document.getElementById('novaver')){const d=document.createElement('div');d.id='novaver';d.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9998;background:#2b2e31;color:#fff;padding:10px 14px;border-radius:8px;font:14px Roboto,Arial;box-shadow:0 4px 16px rgba(0,0,0,.3);display:flex;gap:12px;align-items:center';
      d.innerHTML='Nova versão do sistema disponível.<button style="background:#43a047;color:#fff;border:0;border-radius:6px;padding:7px 12px;cursor:pointer;font-weight:500">Atualizar agora</button>';d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d)}}catch(e){}};
  setTimeout(ver,15000);setInterval(ver,5*60000)})();
