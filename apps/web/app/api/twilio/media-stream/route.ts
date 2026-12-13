/** Twilio Media Streams WebSocket handler. Wires Deepgram STT + Groq LLM + Deepgram TTS. */
// NOTE: Next.js App Router does not yet support WebSocket upgrade from a route handler.
// In Phase 3 we move this to either (a) Vercel's experimental WS support, or (b) a dedicated
// Node server on Fly.io/Render. This file currently serves as the protocol spec.
export const runtime = "nodejs";

export async function GET() {
  return new Response(
    JSON.stringify({
      message: "This endpoint accepts Twilio Media Stream WebSocket connections. HTTP GET is informational only.",
      protocol: "twilio-media-streams",
      inputCodec: "mulaw-8khz",
      outputCodec: "mulaw-8khz",
    }),
    { headers: { "content-type": "application/json" } }
  );
}
