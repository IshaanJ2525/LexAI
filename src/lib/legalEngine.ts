import { chatWithAIStream } from "./gemini";
import { chatWithMistralOnline, chatWithMistralOffline } from "./huggingface";

export type EngineType = "gemini-online" | "mistral-online" | "mistral-offline";

export function getSelectedEngine(): EngineType {
  return (localStorage.getItem("legal_engine") as EngineType) || "gemini-online";
}

export function setSelectedEngine(engine: EngineType) {
  localStorage.setItem("legal_engine", engine);
}

export async function* chatWithEngineStream(
  messages: { role: "user" | "model"; content: string }[],
  attachments: { name: string; type: string; data: string }[] = []
) {
  const engine = getSelectedEngine();
  
  switch (engine) {
    case "gemini-online":
      yield* chatWithAIStream(messages); // Gemini handles attachments via system prompt/parts in gemini.ts if I update it
      break;
    case "mistral-online":
      yield* chatWithMistralOnline(messages);
      break;
    case "mistral-offline":
      yield* chatWithMistralOffline(messages);
      break;
    default:
      yield* chatWithAIStream(messages);
  }
}
