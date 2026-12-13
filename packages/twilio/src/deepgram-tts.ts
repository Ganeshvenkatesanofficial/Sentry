/** Deepgram Aura streaming TTS adapter. Streams μ-law 8kHz audio for Twilio Media Streams. */
import { createClient } from "@deepgram/sdk";

export async function speakWithAura(opts: {
  apiKey: string;
  voice: string;
  text: string;
}): Promise<ArrayBuffer> {
  const dg = createClient(opts.apiKey);
  const res = await dg.speak.request(
    { text: opts.text },
    { model: opts.voice, encoding: "mulaw", sample_rate: 8000, container: "none" }
  );
  const stream = await res.getStream();
  if (!stream) throw new Error("no audio stream");
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.length; }
  return out.buffer;
}
