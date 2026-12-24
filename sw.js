// Service worker mínimo: torna o app instalável. Não guarda cache de dados:
// todas as requisições seguem direto para a rede, para o ERP sempre mostrar dados atuais.
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => { /* sem cache: deixa o navegador buscar normalmente */ });
