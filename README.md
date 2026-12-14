# Quizme

Quizme est une application de quiz dont les questions sont **générées par une IA** (Google Gemini) à partir d'un texte de leçon. L'utilisateur colle une leçon, choisit un nombre de questions, et l'API renvoie un quiz à choix multiples (4 options, une seule bonne réponse).

> **État du projet :** le backend est en cours de construction. L'API Express démarre et expose une route de santé, l'appel à l'IA est validé dans des scripts d'essai et un premier service (`ai.service.ts`) existe. Aucune route de l'API n'appelle encore l'IA, et le frontend (React) n'est pas encore créé. Voir [Feuille de route](#feuille-de-route).

## Technologies utilisées

| Domaine | Technologie | Rôle |
|---|---|---|
| Langage | **TypeScript** (mode strict) | Typage du code. Node exécute directement les fichiers `.ts` : `tsc` sert seulement à vérifier (`noEmit`). |
| Runtime | **Node.js** (24 ou plus), modules ES | Exécution du serveur et des scripts. |
| Serveur HTTP | **Express 5** + **CORS** | API REST consommée par le frontend React. |
| Frontend (prévu) | **React** + **Vite** | Interface : saisie de la leçon, affichage et passage du quiz. Vite sert de serveur de développement et d'outil de build. |
| IA | **Google Gemini** via le **Vercel AI SDK** (`ai` + `@ai-sdk/google`) | Génération du texte du quiz (`generateText`). |
| Validation | **Zod 4** | Vérification des données reçues (corps des requêtes) et, à terme, de la réponse de l'IA. |
| Configuration | **dotenv** | Chargement des variables d'environnement depuis `.env`. |
| Développement | **nodemon** | Redémarrage automatique du serveur. |

## Architecture

Le dépôt est organisé en deux parties : `backend/` (API Express, existant) et `frontend/` (application React avec Vite, prévue). Côté backend, l'architecture est en couches : chaque dossier a une responsabilité unique.

```
quizme/
├── README.md
├── frontend/                     # (prévu) application React + Vite qui consomme l'API
└── backend/
    ├── .env                      # secrets et réglages (non versionné)
    ├── package.json
    ├── tsconfig.json
    ├── doc/                      # documentation détaillée de l'intégration IA
    └── src/
        ├── server.ts             # point d'entrée : démarre le serveur HTTP
        ├── app.ts                # application Express (CORS, JSON, montage des routes)
        ├── config/index.ts       # lecture et vérification des variables d'environnement
        ├── routes/index.ts       # routes de l'API (préfixe /api)
        ├── middleware/
        │   └── validate.middleware.ts  # validation du body avec un schéma Zod
        ├── services/
        │   ├── ai.service.ts     # appel à Gemini pour générer le quiz
        │   └── quiz.schema.ts    # schéma Zod de la demande de création de quiz
        ├── utils/reponse.ts      # format standard des réponses JSON
        └── playground/           # scripts d'essai pour apprendre à appeler l'IA
            ├── 01-fetch.ts       # requête HTTP brute (API compatible OpenAI)
            ├── 02-messages.ts    # fonction ask() : rôles, température
            └── 03-sdk.ts         # Vercel AI SDK
```

### Flux d'une requête (cible)

```
Client (React) ──► Express (app.ts) ──► route ──► validateBody(schéma Zod) ──► service IA ──► Gemini
                                                │                          │
                                       400 si invalide              texte du quiz
                                                                           │
Client ◄───────────── successResponse / errorResponse ◄─────────────────┘
```

### Rôle de chaque couche

- **`config`** : seul endroit qui lit `process.env`. La fonction `required()` arrête l'application au démarrage si `AI_API_KEY` manque, au lieu de produire une erreur 401 au premier appel.
- **`routes`** : déclarent les endpoints sous `/api`. Pour l'instant, `GET /api/health` renvoie l'état de l'API.
- **`middleware`** : `validateBody(schema)` valide `req.body` avec Zod. En cas d'échec, il répond 400 avec la liste `{ field, message }`. Sinon il remplace le body par les données validées et passe au handler suivant.
- **`services`** : la logique métier. `quiz.schema.ts` définit l'entrée attendue (`lesson` de 50 à 8000 caractères, `count` de 1 à 10, optionnel). `ai.service.ts` envoie un prompt système et un prompt utilisateur à Gemini avec une température de 0,2, pour des questions stables et précises.
- **`utils/reponse.ts`** : `successResponse` et `errorResponse` produisent un format JSON uniforme `{ status, message, data | error }`.
- **`playground`** : trois scripts qui montrent le même appel à l'IA avec un niveau d'abstraction croissant (`fetch`, fonction `ask`, SDK).

## Installation et lancement

Prérequis : Node.js 24 ou plus, et une clé d'API Google AI Studio.

```bash
cd backend
npm install
```

Créez `backend/.env` (ce fichier est ignoré par Git) :

```env
PORT=3000
NODE_ENV=development

# Fournisseur d'IA
AI_API_KEY=votre_cle_ici
AI_MODEL=gemini-3.8-flash
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
```

| Variable | Obligatoire | Défaut | Rôle |
|---|---|---|---|
| `AI_API_KEY` | oui | aucun | Clé d'API Google AI Studio. |
| `AI_MODEL` | non | `gemini-3.8-flash` | Modèle utilisé. |
| `AI_BASE_URL` | non | `https://generativelanguage.googleapis.com/v1beta/openai` | Adresse « compatible OpenAI », utilisée seulement par le script `01-fetch.ts`. |
| `PORT` | non | `3000` | Port du serveur. |
| `NODE_ENV` | non | `development` | Environnement d'exécution. |

Commandes :

```bash
npm run dev                          # serveur avec rechargement automatique
node src/playground/03-sdk.ts        # essai d'un appel à l'IA avec le SDK
npx tsc --noEmit -p .                # vérification des types
```

Test rapide une fois le serveur lancé :

```bash
curl http://localhost:3000/api/health
```

## Documentation détaillée

Le dossier [`backend/doc/`](backend/doc/README.md) détaille l'intégration de l'IA :

1. [Configuration et variables d'environnement](backend/doc/01-configuration.md)
2. [Les trois façons d'appeler l'IA](backend/doc/02-appels-ia.md)
3. [État actuel et prochaines étapes](backend/doc/03-etat-et-suite.md)

## Feuille de route

- [x] Serveur Express, configuration typée, route `GET /api/health`
- [x] Appels à Gemini validés (`fetch`, puis Vercel AI SDK)
- [x] Schéma Zod de création de quiz et middleware de validation
- [ ] Finaliser `ai.service.ts` (retourner le texte généré, sortie structurée avec `generateObject` et un schéma Zod)
- [ ] Route `POST /api/quiz` : validation, appel au service, réponse
- [ ] Codes HTTP corrects dans `errorResponse` (400 pour les données invalides) et messages d'erreur sans détails internes
- [ ] Limites de coût : nombre maximal de questions, limitation du débit
- [ ] Frontend React (Vite) : formulaire de leçon, appel à `POST /api/quiz`, affichage et correction du quiz

## Sécurité

- `.env` est dans `.gitignore` : ne versionnez jamais la clé d'API. Si elle a été exposée, régénérez-la dans Google AI Studio.
- Les tokens de réflexion de Gemini sont facturés : gardez des limites strictes sur la taille de la leçon et le nombre de questions.
