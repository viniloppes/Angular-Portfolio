# Redesign bento branco

Design aprovado: https://claude.ai/artifact/Ead7jPG3VJXffWAArRapBd

## Ordem

1. Lógica pura com testes: tags e filtros, link do case, slug.
2. Dados: campos novos em `PortfolioCase` e no `PortfolioDataService`.
3. Visual: tema branco, card, índice com filtros, Home, Projetos, página `/projects/:slug`, demais páginas e Snake.
4. Admin: campos novos no formulário.
5. Mídias em `src/assets/projects/`.
6. Banco: migração aditiva e conteúdo (aplicar antes do deploy).
7. Verificação local, PR para `master`, PR `master` para `production`, conferir o Coolify.

## Preservar

Snake (`/game`) e coleção, `/games`, `/articles`, `/contact`, menu mobile, trajetória na Home, admin e RLS.
