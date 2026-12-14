import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { config } from "../config/index.ts";

const google = createGoogleGenerativeAI({ apiKey: config.aiApiKey });

const { text, usage } = await generateText({
  model: google(config.aiModel),
  system: "Tu es un professeur de IT. tu enseigne en Français",
  prompt: "C'est quoi une variable en programmation ? ",
  temperature: 0.2
});

console.log(text);
console.log(usage);
