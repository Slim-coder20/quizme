# 1. Configuration et variables d'environnement

## 1.1 Les paquets installés (`package.json`)

| Paquet | Rôle dans l'intégration IA |
|---|---|
| `ai` | **Vercel AI SDK** : fonctions communes à tous les fournisseurs (`generateText`, `streamText`, `generateObject`…). |
| `@ai-sdk/google` | « Adaptateur » du SDK pour Google Gemini. |
| `zod` | Décrit et vérifie la forme des données (entrée utilisateur, réponse de l'IA). |
| `dotenv` | Charge le fichier `.env` dans `process.env`. |
| `express`, `cors` | Serveur HTTP qui exposera l'IA au frontend. |
| `typescript`, `@types/*`, `nodemon` | Outils de développement (typage, redémarrage automatique). |

Le projet est en **modules ES** (`"type": "module"`). On peut donc utiliser `import`/`export` et `await` directement au niveau du fichier, sans fonction `async` autour.

## 1.2 Exécuter du TypeScript sans compilation

- Le script `dev` lance `nodemon --exec node src/server.ts`. Les versions récentes de Node (24 et plus) savent exécuter un fichier `.ts` directement : elles retirent les types au lancement.
- Dans `tsconfig.json` :
  - `"noEmit": true` : TypeScript sert uniquement à **vérifier** le code et ne produit pas de fichiers `.js`.
  - `"allowImportingTsExtensions": true` : permet d'écrire `import ... from "./config/index.ts"`, avec l'extension `.ts`, ce que Node exige dans ce mode.
  - `"strict": true` et `"noUncheckedIndexedAccess": true` : vérifications strictes. Par exemple, `data.choices[0]` est considéré comme pouvant être `undefined`.

Pour lancer un script d'essai :

```bash
cd backend
node src/playground/03-sdk.ts
```

Pour vérifier les types :

```bash
npx tsc --noEmit -p .
```

## 1.3 Le fichier `.env`

Il contient les réglages et les secrets. Il est listé dans `.gitignore` et **ne doit jamais être versionné**.

| Variable | Obligatoire | Valeur par défaut | Rôle |
|---|---|---|---|
| `AI_API_KEY` | **oui** | aucune | Clé d'API Google AI Studio (Gemini). |
| `AI_MODEL` | non | `gemini-3.8-flash` | Nom du modèle à utiliser. |
| `AI_BASE_URL` | non | `https://generativelanguage.googleapis.com/v1beta/openai` | Adresse de l'API Gemini « compatible OpenAI » (utilisée seulement par les appels `fetch`). |
| `PORT` | non | `3000` | Port du serveur Express. |
| `NODE_ENV` | non | `development` | Environnement d'exécution. |

Exemple :

```env
PORT=3000
NODE_ENV=development

# ia provider
AI_API_KEY=ta_cle_ici
AI_MODEL=gemini-3.8-flash
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
```

> ⚠️ Mets seulement la valeur après le `=`. Une erreur déjà rencontrée : avoir collé `AI_BASE_URL=curl "https://..."`. Le mot `curl` faisait partie de la valeur, et `fetch` échouait avec `Failed to parse URL`. Les guillemets seuls sont acceptés, car `dotenv` les retire.

## 1.4 Le module `config` (`src/config/index.ts`)

C'est **le seul endroit** du code qui lit `process.env`. Tous les autres fichiers importent `config`.

```ts
const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

export const config = {
  port: parseInt(process.env.PORT || "3000"),
  nodeEnv: process.env.NODE_ENV || "development",
  aiApiKey: required("AI_API_KEY"),
  aiModel: process.env.AI_MODEL || "gemini-3.8-flash",
  aiBaseUrl: process.env.AI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai",
};
```

Pourquoi l'organiser ainsi :

- **Échouer tôt.** Si la clé manque, l'application s'arrête au démarrage avec un message clair, au lieu d'une erreur 401 incompréhensible au premier appel à l'IA.
- **Typage.** `process.env.X` est de type `string | undefined`. `required()` renvoie un `string` garanti, et les valeurs par défaut (`||`) évitent le `undefined`.
- **Centralisation.** Pour changer de modèle ou de fournisseur, il suffit de modifier `.env` ou ce fichier.
