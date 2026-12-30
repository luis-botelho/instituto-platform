# Comece aqui

1. Leia AGENTS.md, ESTADO-ATUAL.md e HANDOFF.md. Confira `git status --short --branch`, `git log -5 --oneline`.
2. Escopo corrente: portal turístico independente e formulários com persistência isolada.
3. Dependências: `npm ci`. Valide `npm run lint`, `npx tsc --noEmit --incremental false`, `npm run build`. O CI executa smoke de rotas e falhas controladas de API sem credenciais.
4. Antes de editar API, leia `lib/intake-storage.ts`, `lib/api-validation.ts`, `supabase/migrations/20260801000000_create_intake_tables.sql`. Não use formulário de produção para testar.
5. Antes de alterar integração, leia `docs/decisions/2026-12-independencia.md`. Apenas planejamento de Neon/Guaiamu; nenhuma infraestrutura nova foi criada.
6. Workflow: branch semântica, commits pequenos, PR draft, CI, revisão humana, só então autorização de publicação. Não tente recuperar cotas trocando para modelos pagos sem permissão.

Checkpoint: data, branch, SHA, resumo, comandos/resultados, bloqueios, próxima ação.
