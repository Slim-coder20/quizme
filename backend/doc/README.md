# Documentation — Intégration de l'IA dans le backend Quizme

Cette documentation explique comment le backend est configuré pour communiquer avec une IA (Google Gemini).

## Sommaire

1. [Configuration et variables d'environnement](01-configuration.md) : les paquets, le fichier `.env` et le module `config`.
2. [Les trois façons d'appeler l'IA](02-appels-ia.md) : les scripts du dossier `src/playground/`, du plus bas niveau au plus haut.
3. [État actuel et prochaines étapes](03-etat-et-suite.md) : ce qui est déjà en place, ce qui manque et les points d'attention.

## En résumé

```
.env  ──►  src/config/index.ts  ──►  config.aiApiKey / aiModel / aiBaseUrl
                                            │
              ┌─────────────────────────────┼──────────────────────────────┐
              ▼                             ▼                              ▼
   01-fetch.ts (fetch brut)    02-messages.ts (fonction ask)    03-sdk.ts (Vercel AI SDK)
              │                             │                              │
              └──── API Gemini « compatible OpenAI » ────┘        API Gemini native
```

- **Fournisseur d'IA :** Google Gemini, modèle `gemini-3.8-flash` par défaut.
- **Deux manières de l'appeler :** à la main avec `fetch`, ou avec le **Vercel AI SDK** (`ai` + `@ai-sdk/google`).
- **Validation des données :** avec **Zod** (le schéma de quiz est encore à écrire).
- **Important :** pour l'instant, l'IA n'est utilisée que dans les scripts d'essai (`src/playground/`). Aucune route de l'API Express ne l'appelle encore.

## Structure du backend

```
backend/
├── .env                    # secrets et réglages (non versionné)
├── package.json            # dépendances et scripts
├── tsconfig.json           # configuration TypeScript
├── doc/                    # cette documentation
└── src/
    ├── server.ts           # démarre le serveur HTTP
    ├── app.ts              # application Express (middlewares + routes)
    ├── config/index.ts     # lecture et vérification des variables d'environnement
    ├── routes/index.ts     # routes de l'API (/api/health)
    ├── services/
    │   └── quiz.schema.ts  # schéma Zod pour créer un quiz (vide)
    ├── utils/reponse.ts    # format standard des réponses JSON
    └── playground/         # scripts d'apprentissage pour appeler l'IA
        ├── 01-fetch.ts
        ├── 02-messages.ts
        └── 03-sdk.ts
```
