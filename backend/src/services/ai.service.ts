import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { config } from "../config/index.ts";

const google = createGoogleGenerativeAI({ apiKey: config.aiApiKey });

export const generateQuizText = async (lesson: string, count: number) => {
  const { text, usage } = await generateText({
    model: google(config.aiModel),
    temperature: 0.2,
    system: `Vous lisez un texte en français et vous générez un quiz basé sur ce texte. Le quiz doit contenir ${count} des questions à choix multiples avec 4 options, dont une seule est correcte. Chaque question doit être claire et concise.`,
    prompt: lesson,
  });
  return { quiz: text, usage };
};
