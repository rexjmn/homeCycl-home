# Usage de l'IA — Frontend

## Outils

- Cursor (Composer) pour UI et intégration API
- Skills `.claude/skills/ui-ux-pro-max/` pour conventions design

## Ce que l'IA génère

- Composants UI, sections landing
- Client API (`lib/api/`)
- Documentation

## Ce que l'humain valide

- Textes français et UX
- Intégration API (sécurité, flux auth)
- Performance 3D (Three.js)
- Accessibilité

## Journal des décisions

| Date | Décision |
|------|----------|
| 2026-06-29 | Frontend et API en projets séparés (pas de monorepo) |
| 2026-06-29 | Contrat API via Swagger + types locaux `lib/types/api.ts` |
