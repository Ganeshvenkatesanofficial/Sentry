/** First-turn scam classifier. ~10s of scammer speech in → ScamType out. */
import { Groq } from "groq-sdk";
import type { ScamType } from "./types.js";

const SCAM_TYPES: ScamType[] = [
  "bank_impersonation", "job_scam", "grandchild_in_trouble", "tech_support",
  "crypto", "immigration", "tax_scare", "delivery", "romance", "unknown",
];

export async function classifyScam(opts: {
  apiKey: string;
  model: string;
  transcript: string;
}): Promise<ScamType> {
  const client = new Groq({ apiKey: opts.apiKey });
  const res = await client.chat.completions.create({
    model: opts.model,
    temperature: 0,
    max_tokens: 20,
    messages: [
      { role: "system", content:
        `Classify the caller's intent as ONE of: ${SCAM_TYPES.join(", ")}. Respond with only the label.` },
      { role: "user", content: opts.transcript.slice(0, 2000) },
    ],
  });
  const raw = (res.choices[0]?.message?.content ?? "unknown").trim().toLowerCase();
  const hit = SCAM_TYPES.find((t) => raw.includes(t));
  return hit ?? "unknown";
}
