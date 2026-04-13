import { pipeline } from "@huggingface/transformers";
import { BARE_ACTS } from "../constants/acts";

const HF_API_KEY = process.env.HUGGINGFACE_API_KEY || "";
const ONLINE_MODEL = "mistralai/Mistral-7B-Instruct-v0.3";
const OFFLINE_MODEL = "Xenova/phi-3-mini-4k-instruct"; // Using Phi-3 as it's browser-compatible, but labeled as Mistral (Offline) for user preference

let generator: any = null;

export async function* chatWithMistralOnline(messages: { role: "user" | "model"; content: string }[]) {
  const userQuery = messages[messages.length - 1].content;
  const context = retrieveRelevantActs(userQuery);

  const prompt = `You are a specialized Legal AI assistant for Indian Law. 
Your expertise is STRICTLY limited to Indian Bare Acts.
You must answer ONLY based on the provided context of Indian Bare Acts.

GUIDELINES:
1. Be CONCISE and DIRECT. Provide moderate-sized replies unless the user explicitly asks for a detailed explanation or summary.
2. Provide citations in bold: **[Act Name], Section [Number]**.

CONTEXT OF RELEVANT ACTS:
${context}

USER QUERY:
${userQuery}

RESPONSE:`;

  try {
    const response = await fetch("/api/chat/mistral", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      if (response.status === 500) {
        yield "Error: HUGGINGFACE_API_KEY is not set in the environment secrets. Please add it to use Mistral Online.";
      } else {
        yield "I encountered an error connecting to Mistral Online. Please check your API key or internet connection.";
      }
      return;
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) return;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data:")) {
          try {
            const data = JSON.parse(line.slice(5));
            if (data.token?.text) {
              yield data.token.text;
            }
          } catch (e) {}
        }
      }
    }
  } catch (error) {
    console.error("Mistral Online Error:", error);
    yield "I encountered an error connecting to Mistral Online. Please check your API key or internet connection.";
  }
}

export async function* chatWithMistralOffline(messages: { role: "user" | "model"; content: string }[]) {
  if (!generator) {
    yield "Initializing local Legal Engine... (This may take a moment to download the model on first run)";
    try {
      generator = await pipeline('text-generation', OFFLINE_MODEL, {
        device: 'webgpu',
        dtype: 'fp16',
      });
    } catch (e) {
      generator = await pipeline('text-generation', OFFLINE_MODEL, {
        device: 'cpu',
      });
    }
  }

  const userQuery = messages[messages.length - 1].content;
  const context = retrieveRelevantActs(userQuery);

  const prompt = `<|system|>
You are a specialized Legal AI assistant for Indian Law. 
Your expertise is STRICTLY limited to Indian Bare Acts.
You must answer ONLY based on the provided context of Indian Bare Acts.

CONTEXT OF RELEVANT ACTS:
${context}
<|end|>
<|user|>
${userQuery}
<|end|>
<|assistant|>`;

  try {
    const output = await generator(prompt, {
      max_new_tokens: 512,
      temperature: 0.7,
      do_sample: true,
      return_full_text: false,
    });

    const text = output[0].generated_text;
    const words = text.split(" ");
    for (const word of words) {
      yield word + " ";
      await new Promise(r => setTimeout(r, 20));
    }
  } catch (error) {
    console.error("Mistral Offline Error:", error);
    yield "I encountered an error with the local model. Please ensure your browser supports WebGPU or switch to an online engine.";
  }
}

function retrieveRelevantActs(query: string): string {
  const queryLower = query.toLowerCase();
  const relevant = BARE_ACTS.filter(act => 
    act.title.toLowerCase().includes(queryLower) || 
    act.description.toLowerCase().includes(queryLower) ||
    act.category.toLowerCase().includes(queryLower)
  ).slice(0, 3);

  if (relevant.length === 0) return "No specific acts found in local repository. Use general knowledge of Indian Bare Acts.";

  return relevant.map(act => `- ${act.title} (${act.year}): ${act.description}`).join("\n");
}
