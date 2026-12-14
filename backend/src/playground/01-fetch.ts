import { config } from "../config/index.ts";

const response = await fetch(`${config.aiBaseUrl}/chat/completions`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${config.aiApiKey}`,
  },
  body: JSON.stringify({
    model: config.aiModel,
    messages: [
      {
        role: "user",
        content: "La différence entre le backend et le frontend.",
      },
    ],
  }),
});

const data = await response.json();

if (!response.ok) {
  console.error("AI error", response.status, data);
  throw new Error("the AI request failed");
}

const answer = data.choices[0].message.content;
console.log(answer);
console.log("token:", data.usage);
