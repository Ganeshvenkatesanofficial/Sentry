/** Returns TwiML <Dial> for warm-transfer to a human volunteer. */
import { warmTransferTwiml } from "@canopy/twilio";

export async function POST() {
  const to = process.env.SENTRY_VOLUNTEER_E164;
  if (!to) return new Response("no volunteer configured", { status: 500 });
  const publicUrl = (process.env.PUBLIC_WEBHOOK_URL ?? "").replace(/\/$/, "");
  const whisper = `${publicUrl}/api/twilio/voice`; // Phase 5: dedicated whisper TwiML
  return new Response(warmTransferTwiml({ toE164: to, whisper }), {
    headers: { "content-type": "text/xml" },
  });
}
