# HomeCycl'Home — Frontend

Application **Next.js 16** pour la plateforme de maintenance vélo à domicile (Lyon).

> Projet **indépendant**. L'API backend est dans `../homecyclhome-api/`.

## Stack

- Next.js 16, React 19, Tailwind CSS 4
- Three.js (expérience 3D vélo)
- Client HTTP : `lib/api/`

## Démarrage

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

### Variables d'environnement

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | URL de l'API (défaut : `http://localhost:4000`) |

## Structure

```
app/              # Routes App Router
components/       # UI (layout, sections, three)
lib/
  api/            # Client HTTP vers l'API
  constants/      # Données statiques
  hooks/          # Hooks React
  types/          # Types UI + contrat API
```

## Connexion à l'API

Toutes les requêtes passent par `lib/api/` :

```typescript
import { login, getHealth } from '@/lib/api'
```

Contrat API documenté via Swagger : `http://localhost:4000/api/docs`

## Documentation

- [AGENTS.md](./AGENTS.md) — règles pour l'IA
- [docs/AI_USAGE.md](./docs/AI_USAGE.md) — traçabilité usage IA

## Design

- Fond `#0a0a0a`, accent `#22c55e`
- UI en **français**
- Fonts : Bodoni Moda (titres), Jost (corps)
