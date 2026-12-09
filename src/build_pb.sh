cd /home/claude/src
OUT=/home/claude/pockethost/pb_public/index.html
{ cat head.html; echo '<script>window.__PB_MESMA_ORIGEM=1;'; cat pbshim.js; echo '</script><script>'; echo 'new MutationObserver(()=>{for(const c of document.querySelectorAll(".stack td:not([data-l])")){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""}}).observe(document,{childList:true,subtree:true});'; echo '{'; cat cidades.js plano.js data.js ui.js views1.js views2.js views3.js ext.js fluxo.js siga.js perm.js app.js; echo '}'; echo '</script>'; echo '</body></html>'; } > $OUT
sed -i 's#<script type="application/json" id="claude-artifacts-manifest">[^<]*</script>##' $OUT
python3 -c "
import re;s=open('$OUT').read();[open('/tmp/p%d.js'%i,'w').write(x) for i,x in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S))]"
node --check /tmp/p0.js && node --check /tmp/p1.js && echo PB OK; wc -c $OUT
