# Backend de formulários PostgreSQL (compatível com Neon)

**Estado:** preparado para testes; Supabase continua padrão. O provedor acessível na conta foi identificado pelo histórico como SafeAnchor, não Caminhos; não foi restaurado, lido ou migrado. Obter identificação inequívoca do banco correto antes de qualquer operação real.

## Contrato
`INTAKE_STORAGE_PROVIDER=postgres` opta pela camada server-only com `pg`; configure `INTAKE_DATABASE_URL` exclusivamente no servidor, pooled Neon com `sslmode=verify-full`. A conexão só é criada durante escrita, com pool pequeno, timeouts e sem logs de valores nem credenciais. Não use `NEXT_PUBLIC_`. O default `supabase` não muda. Provider inválido, faltante ou falha retorna 503; jamais confirma protocolo fictício ou faz fallback entre bancos. Vercel Preview permanece sem escrita mesmo com variáveis configuradas. JSON limitado a 64 KiB com validação antes da camada de persistência.

## Preparação e dados
1. Aprovar projeto/custos Neon ou outro Postgres. Usar conexão direta do proprietário somente para schema/migração; preservar a conexão pooled para a aplicação.
2. Criar role `caminhos_intake` LOGIN não proprietária, sem privilégios herdados ou senha em Git. Aplicar `postgres/migrations/001_intake_tables.sql` e `002_intake_role.sql` em banco novo e isolado. A role só insere campos específicos e lê a coluna protocolo (necessária para RETURNING); não pode ler nomes, emails ou relatos, editar/deletar. A role tem limite de statement_timeout configurado no banco. A política permite retornar protocolos, não oferece endpoint de leitura. Não compartilhar role com painel de gestão.
3. Testar com banco descartável PostgreSQL e fixtures fictícias, validar grants e RLS. Confirmar suporte do pooler/TLS em homologação Neon autorizada (não testado no serviço real). Não ligar serviços externos para provar este teste.
4. Backup da origem correta e restauração de teste; congelar entrada durante migração real; conservar IDs, protocolos, timestamps, consentimento, status e unicidade. Comparar contagens, checksums controlados e consistência sem logs de PII.
5. Aprovar corte; configurar `INTAKE_STORAGE_PROVIDER=postgres`/URL só no ambiente de produção no momento controlado. Manter caminho de rollback; evitar dual writes. Não desligar banco anterior até validar e obter autorização.

## Verificação
O CI de revisão usa serviço PostgreSQL 17 descartável, sem credenciais reais. Testa ambos POST, confirmação do protocolo, valores e status persistidos, consentimento inválido, corpo maior que 64 KiB, ausência de leitura de PII e ausência de UPDATE/DELETE pelo papel da API. Browser desktop/mobile executa com escrita bloqueada e rede externa bloqueada, para observar formulários sem confirmação falsa.

Ainda pendentes antes de produção: política anti-abuso/rate limit, idempotência para retentativa de conexão incerta, triagem de dados existentes, custo e plano de retenção/backup, validação do pooler Neon, testes de desligamento do banco e autorização (sem ações externas aqui).

Referências: https://neon.com/docs/connect/connection-pooling , https://neon.com/docs/connect/connect-securely , https://node-postgres.com/features/queries .
