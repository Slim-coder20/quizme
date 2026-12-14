import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { config } from "../config/index.ts";
import { buildQuizSystemPrompt, wrapLesson } from "../prompt/quiz.prompt.ts";

const google = createGoogleGenerativeAI({ apiKey: config.aiApiKey });

export const generateQuizText = async (lesson: string, count: number) => {
  const { text, usage } = await generateText({
    model: google(config.aiModel),
    temperature: 0.2,
    system: buildQuizSystemPrompt(count),
    messages: [{ role: "user", content: wrapLesson(lesson) }],
  });
  return { quiz: text.trim(), usage };
};
