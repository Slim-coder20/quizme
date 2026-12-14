# 2. Les trois façons d'appeler l'IA (`src/playground/`)

Les trois scripts posent le même genre de question à l'IA, avec un niveau d'abstraction de plus en plus élevé. Ils servent à comprendre ce qui se passe « sous le capot » avant d'utiliser le SDK.

## 2.1 `01-fetch.ts` : requête HTTP brute

On appelle directement l'**API Gemini compatible OpenAI** :

```
POST {AI_BASE_URL}/chat/completions
Authorization: Bearer {AI_API_KEY}
Content-Type: application/json

{ "model": "gemini-3.8-flash", "messages": [{ "role": "user", "content": "..." }] }
```

On lit ensuite la réponse :

```ts
const data = await response.json();
if (!response.ok) throw new Error("the AI request failed");
const answer = data.choices[0].message.content; // le texte généré
console.log(data.usage);                        // nombre de tokens consommés
```

À retenir :

- Une IA, c'est **une simple requête HTTP** : une URL, une clé et un corps JSON.
- Le format `choices[0].message.content` est celui d'OpenAI. Gemini le propose aussi via l'adresse `/v1beta/openai`, ce qui permet de changer de fournisseur sans changer le code.
- `response.ok` doit être vérifié : en cas d'erreur (clé invalide, quota dépassé…), `choices` n'existe pas.

## 2.2 `02-messages.ts` : une fonction réutilisable `ask()`

La même requête, rangée dans une fonction typée :

```ts
type Message = { role: "system" | "user" | "assistant"; content: string };

const ask = async (messages: Message[], temperature = 1): Promise<string> => { ... };
```

Notions abordées :

- **Les rôles :**
  - `system` : consignes générales (« tu es un professeur… »);
  - `user` : la question;
  - `assistant` : les réponses précédentes de l'IA.
- **Le modèle n'a pas de mémoire.** Chaque appel est indépendant. Pour une conversation, il faut renvoyer **tout l'historique** dans `messages` à chaque appel.
- **La température** (entre 0 et 2) règle la créativité. Proche de 0, les réponses sont stables et précises. Au-dessus de 1, elles sont plus variées : le script utilise 1.5 pour inventer un nom de café.

## 2.3 `03-sdk.ts` : le Vercel AI SDK

```ts
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

const google = createGoogleGenerativeAI({ apiKey: config.aiApiKey });

const { text, usage } = await generateText({
  model: google(config.aiModel),
  system: "Tu es un professeur de IT. tu enseigne en Français",
  prompt: "C'est quoi une variable en programmation ?",
  temperature: 0.2,
});
```

Ce que le SDK apporte par rapport à `fetch` :

| Avec `fetch` | Avec le SDK |
|---|---|
| On écrit l'URL, les en-têtes et le JSON à la main. | Il suffit de choisir le `model`. |
| On lit `data.choices[0].message.content`, sans type. | On récupère directement `text`, typé. |
| Changer de fournisseur oblige à réécrire les appels. | On change seulement l'adaptateur (`@ai-sdk/openai`, `@ai-sdk/anthropic`…). |
| Le streaming et les sorties structurées sont à coder soi-même. | Ils sont déjà fournis : `streamText`, `generateObject` avec Zod. |

Points importants :

- `generateText` exige **soit** `prompt` (un simple texte), **soit** `messages` (un historique). Sans l'un des deux, TypeScript affiche une erreur : `Property 'messages' is missing`.
- `@ai-sdk/google` utilise l'**API Gemini native**, pas l'adresse compatible OpenAI. `config.aiBaseUrl` **n'est donc pas utilisé** par le SDK : seuls `aiApiKey` et `aiModel` le sont.
- `usage` détaille les tokens : `inputTokens`, `outputTokens` et `outputTokenDetails.reasoningTokens`. `gemini-3.8-flash` est un modèle qui « réfléchit » avant de répondre. Lors d'un essai, sur 543 tokens de sortie, 487 étaient de la réflexion et 56 seulement le texte de la réponse. **Les tokens de réflexion sont facturés.**
