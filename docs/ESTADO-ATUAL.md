# Estado atual — revisão 30/12/2026

Produção anterior: main 7959b6a, Vercel. Nesta revisão: home turística na raiz, alias antigo preservado e Observatório com referências locais. Catálogo e mapas demonstrativos são arquivos locais. Dados de cadastro e demandas continuam no Supabase por padrão; nenhum dado real consultado/migrado. Escrita em previews bloqueada.
- Novo adaptador de persistência: interface isolada para futura migração, timeout, falha 503, sem retorno de protocolo quando armazenamento não confirma.
- Rascunho de demanda permanece na memória; exportação/cópia local continua.
- Guaiamu: integração futura apenas por catálogo público/links estáveis. Não é reserva nem transferência de dados.
- Auditoria de segurança: baseline 31 achados (25 instalações classificadas runtime + 6 moderados de lint). Next.js 16.5.3 e eslint-config-next 16.5.3, lock resolvido por npm e candidato validado em CI isolado. Candidate audit caiu para 22 runtime-classificados (2 críticos transitivos). Ver docs/SEGURANCA-DEPENDENCIAS.md. Nenhuma confirmação de publicação.
- Pendente: CI final desta revisão com lock atualizado, revisão visual mobile e autorização de merge; backup seguro, avaliação do plano de armazenamento, migração e cutover posteriores.
