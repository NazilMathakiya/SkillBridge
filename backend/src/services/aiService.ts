
export type AIMessageInput = {
  role: "user" | "assistant";
  content: string;
};

const GEMINI_MODEL = "gemini-3.1-flash-lite";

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

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
      }[];
    };
  }[];
  modelVersion?: string;
  error?: {
    message?: string;
    status?: string;
    code?: number;
  };
}

export async function generateAIReply(
  messages: AIMessageInput[],
): Promise<{ text: string; model: string }> {
  if (!messages.length) {
    throw new Error("At least one message is required.");
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing in Render environment variables.",
    );
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${GEMINI_MODEL}:generateContent`;

  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: SYSTEM_INSTRUCTIONS,
            },
          ],
        },
        contents: messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [
            {
              text: message.content,
            },
          ],
        })),
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800,
        },
      }),
      signal: AbortSignal.timeout(90000),
    });
  } catch (error) {
    console.error("Gemini connection error:", error);

    throw new Error(
      "Cannot connect to Gemini API. Please try again.",
    );
  }

  const data = (await response.json().catch(() => null)) as
    | GeminiResponse
    | null;

  if (!response.ok) {
    const errorMessage =
      data?.error?.message ||
      `Gemini API request failed: ${response.status}`;

    console.error("Gemini API error:", errorMessage);

    throw new Error(errorMessage);
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error(
      "Gemini returned an empty response. Please try again.",
    );
  }

  return {
    text,
    model: data?.modelVersion || GEMINI_MODEL,
  };
}
