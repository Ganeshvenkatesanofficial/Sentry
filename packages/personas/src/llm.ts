/** Streaming persona LLM wrapper with Gemini classifier-only fallback. */
import { Groq } from "groq-sdk";
import type { Persona } from "./types.js";

export async function* streamPersonaReply(opts: {
  apiKey: string;
  model: string;
  persona: Persona;
  history: { role: "user" | "assistant"; content: string }[];
}): AsyncGenerator<string> {
  const client = new Groq({ apiKey: opts.apiKey });
  const stream = await client.chat.completions.create({
    model: opts.model,
    temperature: 0.7,
    stream: true,
    messages: [
      { role: "system", content: opts.persona.systemPrompt },
      ...opts.history,
    ],
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}
