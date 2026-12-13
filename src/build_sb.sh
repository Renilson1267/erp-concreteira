# Gera o app de outra empresa no GitHub Pages com banco no Supabase.
# Uso: bash build_sb.sh <pasta_destino> <ns> <titulo> <supabase_url> <anon_key> <tabela> <membros> <bucket>
cd "$(dirname "$0")"
DEST=$1;NS=$2;TIT=$3;URL=$4;ANON=$5;TAB=$6;MEM=$7;BKT=$8
mkdir -p "$DEST";BUILD=$(date -u +%Y%m%d%H%M%S);OUT=$DEST/index.html
{ sed "s#<title>ERP Concreteira</title>#<title>$TIT</title>#" head.html
  echo "<script>window.__BUILD='$BUILD';window.__SB={url:'$URL',anon:'$ANON',tabela:'$TAB',membros:'$MEM',bucket:'$BKT',ns:'$NS',titulo:'$TIT'};window.__HEALTH='$URL/rest/v1/?apikey=$ANON';</script><script>"; cat sbshim.js; echo '</script><script>'; cat espelho.js; echo '</script><script>'
  echo 'new MutationObserver(()=>{for(const c of document.querySelectorAll(".stack td:not([data-l])")){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""}}).observe(document,{childList:true,subtree:true});'
  echo '{'; cat cidades.js plano.js data.js ui.js views1.js views2.js views3.js ext.js fluxo.js siga.js perm.js orc.js nfe.js app.js | sed "s#'erp\.logo'#'$NS.erp.logo'#g; s#'usina\.cam'#'$NS.usina.cam'#g; s#'usinaERP\.v6'#'$NS.usinaERP.v6'#g"; echo '}'
  echo '</script><script>'; cat versao.js; echo '</script>'; echo '</body></html>'; } > $OUT
sed -i 's#<script type="application/json" id="claude-artifacts-manifest">[^<]*</script>##' $OUT
echo "$BUILD" > $DEST/versao.txt
python3 -c "
import re;s=open('$OUT').read();[open('/tmp/s%d.js'%i,'w').write(x) for i,x in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S))]"
for f in /tmp/s*.js; do node --check $f || exit 1; done; rm -f /tmp/s*.js; echo "SB OK $BUILD"; wc -c $OUT
