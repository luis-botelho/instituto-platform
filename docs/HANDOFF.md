# Handoff

Objetivo: independência funcional do portal e revisão de armazenamento, sem publicar.
- PR: branch `review/caminhos-home-storage-2027`, base main.
- Valide o SHA do HEAD e o CI antes de qualquer conclusão. Resultados da nova revisão não são evidência de produção.
- Próximo: conferir home, navegação, URLs legadas, formulário sem banco, e decidir se haverá migração para Neon. Não faça chamadas ao Supabase de produção.
- Se for interrompido, registre neste arquivo o estado, SHA e comandos de teste. Mantenha placeholders sem dados sensíveis.
