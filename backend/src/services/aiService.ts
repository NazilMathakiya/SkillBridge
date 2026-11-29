
export type AIMessageInput = {
  role: "user" | "assistant";
  content: string;
};

const OLLAMA_BASE_URL = (
  process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434"
).replace(/\/+$/, "");

const MODEL = process.env.OLLAMA_MODEL || "qwen3.5:4b";

const SYSTEM_INSTRUCTIONS = `
You are SkillBridge AI, the personal AI assistant inside the SkillBridge app.

Your purpose is to help users with:
- Learning new skills and understanding concepts.
- Programming and debugging.
- Study planning and career guidance.
- Writing, brainstorming, and general questions.

Guidelines:
1. Give accurate, clear and useful answers.
2. Explain difficult concepts in simple language.
3. Use examples when they help understanding.
4. For coding questions, provide correct and readable code.
5. Be friendly, professional and concise.
6. Never pretend to know information you cannot verify.
7. Stay focused on helping users learn and grow.
`;

interface OllamaResponse {
  model?: string;
  message?: {
    role: string;
    content?: string;
  };
  error?: string;
}

export async function generateAIReply(
  messages: AIMessageInput[],
): Promise<{ text: string; model: string }> {
  if (!messages.length) {
    throw new Error("At least one message is required.");
  }

  let response: Response;

  try {
    response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: SYSTEM_INSTRUCTIONS,
          },
          ...messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        ],
        stream: false,
        keep_alive: "10m",
        options: {
          temperature: 0.7,
          num_ctx: 4096,
          num_predict: 800,
        },
      }),
      signal: AbortSignal.timeout(180000),
    });
  } catch (error) {
    console.error("Ollama connection error:", error);

    throw new Error(
      "Cannot connect to Ollama. Make sure Ollama is running on your PC.",
    );
  }

  const data = (await response.json().catch(() => null)) as
    | OllamaResponse
    | null;

  if (!response.ok) {
    throw new Error(
      data?.error || `Ollama request failed: ${response.status}`,
    );
  }

  const text = data?.message?.content?.trim();

  if (!text) {
    throw new Error("Ollama returned an empty response.");
  }

  return {
    text,
    model: data?.model || MODEL,
  };
}
