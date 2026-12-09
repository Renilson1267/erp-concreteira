# ERP Concreteira

Sistema de gestão para usina de concreto (cadastros, comercial com aprovação, produção e carregamento, OS em 2 vias, carta traço, laboratório, faturamento, contas a pagar e a receber, frota, indicadores e grupos de acesso).

- **App:** publicado pelo GitHub Pages a partir de `index.html` (gerado por `src/build_web.sh`).
- **Banco de dados e login:** PocketBase no PocketHost (`https://gcmix.pockethost.io`). Este repositório não contém senhas nem dados.
- **Atualização:** cada envio para a branch `main` publica a versão nova; quem estiver com o app aberto vê o aviso "Nova versão do sistema disponível".

Para gerar o `index.html` a partir dos fontes: `bash src/build_web.sh .`
