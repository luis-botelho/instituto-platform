# Estado atual — revisão 30/12/2026

Produção anterior: main 7959b6a, Vercel. Nesta revisão: home turística na raiz, alias antigo preservado e Observatório com referências locais. Catálogo e mapas demonstrativos são arquivos locais. Dados de cadastro e demandas continuam no Supabase por padrão; nenhum dado real consultado/migrado. Escrita em previews bloqueada.
- Novo adaptador de persistência: interface isolada para futura migração, timeout, falha 503, sem retorno de protocolo quando armazenamento não confirma.
- Rascunho de demanda permanece na memória; exportação/cópia local continua.
- Guaiamu: integração futura apenas por catálogo público/links estáveis. Não é reserva nem transferência de dados.
- Auditoria inicial do CI: npm ci, lint, typecheck e build (39 páginas) passaram. Smoke detectou redirect ausente; corrigido em 4f7fe57 e nova execução necessária. npm ci reportou 31 advisories (15 moderadas, 13 altas, 3 críticas); triagem runtime/dev, dependência direta/transitiva e atualização direcionada antes do merge, sem npm audit fix --force.
- Pendente: CI final desta revisão, revisão visual mobile e autorização de merge; backup seguro, avaliação do plano de armazenamento, migração e cutover posteriores.
