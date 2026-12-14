import dotenv from "dotenv";

dotenv.config();

// Une sécurité supplémentaire pour s'assurer que les variables d'environnement requises sont définies et surtout pour éviter les erreurs de typage. Cette fonction vérifie si une variable d'environnement est définie et lève une erreur si elle ne l'est pas.
const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const config = {
  port: parseInt(process.env.PORT || "3000"),
  nodeEnv: process.env.NODE_ENV || "development",

  aiApiKey: required("AI_API_KEY"),
  aiModel: process.env.AI_MODEL || "gemini-3.8-flash",
  aiBaseUrl:
    process.env.AI_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta/openai",
};
