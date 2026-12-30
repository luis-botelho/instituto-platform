# ADR: Caminhos independente / persistência / Guaiamu
**Status:** proposta, não aprovada para implantação.

## Evidência
Produção já roda no Next.js/Vercel. Conteúdo turístico e mapas vêm de arquivos locais. Somente POST /api/submissions e /api/demands usam Supabase. O portal antigo na raiz dependia da escolha entre Caminhos, ICPT e Observatório; o Observatório externo foi reportado indisponível. Não foram lidos registros privados.

## Decisão
Preservar Next.js, tornar / a home turística, redirecionar /caminhos na Vercel (fallback no export estático), manter ICPT e referências do Observatório locais. Não anunciar relançamento. Preservar URLs de conteúdo, sitemap, metadados e status demonstrativo. Formulários devem dar confirmação só do armazenamento real; no erro devem orientar cópia local ou manutenção dos campos.

## Armazenamento — alternativas
1. Export estático puro: barato, mas perde POST e persistência compartilhada; exigiria canais externos ou apenas geração de arquivos.
2. Neon/PostgreSQL via Marketplace Vercel: recomendação para avaliar, mantém modelo SQL e consentimentos, escala a zero com reativação automática. Provedor terceiro, limites e custos precisam ser verificados; não prometer gratuidade ou disponibilidade.
3. Blob privado: útil para objetos, mas menos adequado a protocolo único, status, consultas e relatórios.

A interface `insertIntakeRecord` encapsula a implementação atual, sem troca automática de banco. Preview nega escrita (não usar segredo de produção). Para migração futura: abstrair provider configurado explicitamente no servidor, driver PostgreSQL com queries parametrizadas e role de mínimo privilégio INSERT/RETURNING, transação, preservação de UUID, protocolo, consentimento e timestamps. Nunca armazenar dados privados em Git, localStorage ou Blob público. Não usar fallback dual-write.

## Cutover (requer aprovação)
1. Confirmar projeto, plano e titular; restaurar banco se necessário; backup criptografado e acesso restrito; inventariar apenas contagens.
2. Provisionar banco separado após aprovação de custos. Criar schema compatível (constraints, índices e permissões). Validar importação e restauração em ambiente segregado com fixtures sintéticas.
3. Testar API, confirmação, inválidos, duplicados (idempotência), timeout, indisponibilidade e limites de payload. Retentativas após timeout podem ter persistido; evitar duplicação com contrato de idempotência antes de cutover.
4. Janela controlada para suspender escrita; exportar/importar e comparar contagens, chaves e metadados. Não registrar PII em logs. Trocar somente variáveis server-side, smoke com dados fictícios permitidos; preservar rollback.
5. Manter backup conforme retenção autorizada. Excluir recursos antigos só após validação e aprovação.
Docs: https://supabase.com/docs/guides/platform/free-project-pausing ; https://neon.com/docs/introduction/scale-to-zero ; https://vercel.com/docs/storage ; https://nextjs.org/docs/app/guides/static-exports .

## Integração futura Guaiamu
Manter repositórios e marcas independentes. Caminhos = turismo territorial e participação; Guaiamu = descoberta náutica Angra/Ilha Grande. Primeiro link contextual apenas após URL pública/identidade confirmada. Contrato editorial v1 proposto (alinhado ao Guaiamu): `schemaVersion`, `source` (`caminhos` | `guaiamu`), `sourceId` estável, identificador composto `source:sourceId`, `tipo` (`lugar` | `experiencia` | `negocio`), `slug`, `titulo`, `resumo`, `canonicalUrl` HTTPS, `categoria`, região/localização pública aprovada, `fonte`/`licenca`, `status` (`demonstrativo` | `em-validacao` | `validado`), `updatedAt`. Não derive o identificador de título. Fases: inventário/mapeamento de IDs e URL aprovados; link editorial específico sem dados pessoais; somente depois snapshot JSON validado em build com fallback ao último conteúdo local válido. Nenhuma integração runtime nesta proposta. Sem dados de formulários, tokens, usuários ou autenticação compartilhada. Não copiar coordenadas sensíveis ou dados simulados como fatos. Validar links e fallback local antes de qualquer dependência. Sem pagamentos/reservas reais nesta proposta.

## Continuação da implementação
O adaptador PostgreSQL compatível com Neon já foi preparado em branch de revisão com `INTAKE_STORAGE_PROVIDER=postgres`, sem configuração de produção. Supabase continua padrão. Ver [runbook](../POSTGRES-INTAKE.md) para role mínima, TLS, integração isolada, política de preview, validação e passos que exigem autorização. A descoberta anterior de um Supabase inativo não confirma relação com Caminhos; o projeto acessível identificado pelo histórico pertence a SafeAnchor. Não restaurar nem ler dados desse projeto.
