# 3. État actuel et prochaines étapes

## 3.1 Ce qui est en place

| Élément | Fichier | État |
|---|---|---|
| Chargement et vérification de la config IA | `src/config/index.ts` | ✅ fonctionnel |
| Appel brut à Gemini (`fetch`) | `src/playground/01-fetch.ts` | ✅ testé |
| Fonction `ask()` avec rôles et température | `src/playground/02-messages.ts` | ✅ fonctionnel |
| Appel via le Vercel AI SDK | `src/playground/03-sdk.ts` | ✅ testé |
| Serveur Express et route `GET /api/health` | `src/app.ts`, `src/routes/index.ts` | ✅ fonctionnel |
| Format standard des réponses JSON | `src/utils/reponse.ts` | ✅ |
| Schéma Zod pour créer un quiz | `src/services/quiz.schema.ts` | ⏳ vide |
| Route de l'API qui appelle l'IA | aucun fichier | ❌ pas encore créée |

## 3.2 Prochaines étapes suggérées

1. **Compléter `createQuizSchema`** : il décrit ce que le frontend envoie pour créer un quiz. Exemple :
   ```ts
   export const createQuizSchema = z.object({
     topic: z.string().min(1),
     numberOfQuestions: z.number().int().min(1).max(20),
     difficulty: z.enum(["easy", "medium", "hard"]),
   });
   ```
2. **Définir un schéma pour la réponse de l'IA** : par exemple une liste de `{ question, choices, answerIndex }`.
3. **Créer un service** (par exemple `src/services/quiz.service.ts`). Il utilisera `generateObject({ model, schema, prompt })` du SDK pour que Gemini renvoie directement un quiz au bon format, déjà vérifié par Zod.
4. **Créer une route** `POST /api/quiz` qui :
   - vérifie `req.body` avec `createQuizSchema.safeParse()` ;
   - renvoie une erreur 400 si les données sont invalides ;
   - appelle le service, puis renvoie le résultat avec `successResponse`.

## 3.3 Points d'attention

- **`AI_BASE_URL` n'est utile que pour les appels `fetch`.** Si tout passe par le SDK, cette variable peut être supprimée.
- **`errorResponse` renvoie toujours le code 500.** Une donnée invalide envoyée par l'utilisateur devrait plutôt donner un 400. On peut ajouter un paramètre `statusCode` à cette fonction.
- **Ne jamais renvoyer l'objet d'erreur brut au client** (`error` dans `errorResponse`). Il peut contenir des détails internes. En production, il vaut mieux renvoyer seulement un message.
- **Coût et quotas.** Chaque appel consomme des tokens, y compris les tokens de réflexion. Il faut prévoir une limite sur `numberOfQuestions` et éventuellement une limite de requêtes par utilisateur.
- **Le fichier `.env` ne doit jamais être versionné** (il est déjà dans `.gitignore`). Si une clé a été exposée, il faut la régénérer dans Google AI Studio.
