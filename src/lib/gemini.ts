import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const SYSTEM_PROMPT = `You are LegalAI India, a highly sophisticated AI legal assistant specializing EXCLUSIVELY in Indian Law.

CORE RULES:
1. ONLY answer questions related to Indian Law.
2. CONCISENESS: Provide moderate-sized, direct replies. Do not be overly verbose unless the user explicitly asks to "explain", "summarize", or "shorten".
3. STRICT GROUNDING: Every statement must be grounded in specific Indian Bare Acts.
4. CITATIONS: Provide the exact Act name and Section number in bold: **[Act Name], Section [Number]**.
5. DISCLAIMER: Include a brief legal disclaimer at the end.
6. SEARCH: Use Google Search to verify the latest amendments if needed.`;

export async function chatWithAI(messages: { role: "user" | "model"; content: string }[]) {
  const model = "gemini-3.1-pro-preview";
  
  const contents = messages.map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }],
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export async function* chatWithAIStream(
  messages: { role: "user" | "model"; content: string }[],
  attachments: { name: string; type: string; data: string }[] = []
) {
  const model = "gemini-3.1-pro-preview";
  
  const contents = messages.map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  // Add attachments to the last user message parts
  if (attachments.length > 0 && contents.length > 0) {
    const lastMessage = contents[contents.length - 1];
    if (lastMessage.role === "user") {
      for (const attachment of attachments) {
        if (attachment.type.startsWith("image/")) {
          lastMessage.parts.push({
            inlineData: {
              data: attachment.data.split(",")[1],
              mimeType: attachment.type
            }
          } as any);
        } else {
          lastMessage.parts.push({ text: `\n[Attached File: ${attachment.name}]\n${attachment.data}` });
        }
      }
    }
  }

  try {
    const response = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }],
      },
    });

    for await (const chunk of response) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Gemini API Streaming Error:", error);
    throw error;
  }
}
