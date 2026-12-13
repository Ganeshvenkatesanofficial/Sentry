/** Twilio Media Streams WebSocket helpers. Decodes/encodes μ-law frames and marks. */
import type { TwilioMediaFrame } from "./types.js";

export function parseFrame(data: string | Buffer): TwilioMediaFrame | null {
  try { return JSON.parse(typeof data === "string" ? data : data.toString("utf-8")); }
  catch { return null; }
}

export function encodeMediaOut(streamSid: string, payloadBase64: string): string {
  return JSON.stringify({ event: "media", streamSid, media: { payload: payloadBase64 } });
}

export function encodeMark(streamSid: string, name: string): string {
  return JSON.stringify({ event: "mark", streamSid, mark: { name } });
}
