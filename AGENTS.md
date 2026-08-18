# AGENTS.md — Frontend

> Instructions pour l'IA travaillant sur **homecyclhome-frontend** uniquement.

## Contexte

- Application Next.js **indépendante**
- API backend séparée : `../homecyclhome-api/` (NestJS)
- Contrat API via **Swagger** — types locaux dans `lib/types/api.ts`

## Règles

### Sécurité
- Jamais de secrets dans le code
- Variables publiques : préfixe `NEXT_PUBLIC_` uniquement
- Pas de logique métier sensible côté client — l'API valide tout

### Code
- TypeScript strict
- UI en **français**
- Client API centralisé : `lib/api/`
- Ne pas modifier `HomeExperience.tsx` sans demande explicite

### Communication API
- Base URL : `NEXT_PUBLIC_API_URL` + `/api/v1`
- Types dans `lib/types/api.ts` — mettre à jour si Swagger change

## Commandes

```bash
npm install
npm run dev      # :3000
npm run build
npm run lint
```
