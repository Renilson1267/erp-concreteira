# Gera o app para o GitHub Pages (banco no PocketHost). Uso: bash build_web.sh [pasta_destino]
cd "$(dirname "$0")"
DEST=${1:-/home/claude/erp-concreteira}
BUILD=$(date -u +%Y%m%d%H%M%S)
OUT=$DEST/index.html
{ cat head.html; echo "<script>window.__BUILD='$BUILD';</script><script>"; cat pbshim.js; echo '</script><script>'; cat espelho.js; echo '</script><script>'; echo 'new MutationObserver(()=>{for(const c of document.querySelectorAll(".stack td:not([data-l])")){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""}}).observe(document,{childList:true,subtree:true});'; echo '{'; cat cidades.js plano.js data.js ui.js views1.js views2.js views3.js ext.js fluxo.js siga.js perm.js orc.js nfe.js gps.js kmgps.js app.js; echo '}'; echo '</script><script>'; cat versao.js; echo '</script>'; echo '</body></html>'; } > $OUT
sed -i 's#<script type="application/json" id="claude-artifacts-manifest">[^<]*</script>##' $OUT
echo "$BUILD" > $DEST/versao.txt; touch $DEST/.nojekyll
python3 -c "
import re;s=open('$OUT').read();[open('/tmp/w%d.js'%i,'w').write(x) for i,x in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S))]"
for f in /tmp/w*.js; do node --check $f || exit 1; done; echo "WEB OK $BUILD"; wc -c $OUT
