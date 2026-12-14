import { config } from "../config/index.ts";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

const ask = async (
  messages: Message[],
  temperature: number = 1,
): Promise<string> => {
  const response = await fetch(`${config.aiBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.aiApiKey}`,
    },
    body: JSON.stringify({ model: config.aiModel, messages, temperature }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("AI error", response.status, data);
    throw new Error("the AI request failed");
  }

  return data.choices[0].message.content;
};

// The model has no memory
const first = await ask(
  [
    {
      role: "user",
      content: "Give me one name for a coffe shop, only the name",
    },
  ],
  1.5,
);
console.log("1->", first);
