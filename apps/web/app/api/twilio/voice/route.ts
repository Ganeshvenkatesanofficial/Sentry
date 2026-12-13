/** Inbound Twilio webhook. Returns TwiML that plays the disclosure and opens a Media Stream. */
import { NextRequest } from "next/server";
import { verifyTwilioSignature, inboundTwiml } from "@canopy/twilio";

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const form = await req.formData();
  const params: Record<string, string> = {};
  form.forEach((v, k) => { if (typeof v === "string") params[k] = v; });

  const authToken = process.env.TWILIO_AUTH_TOKEN ?? "";
  const ok = verifyTwilioSignature({
    authToken,
    signatureHeader: req.headers.get("x-twilio-signature"),
    fullUrl: url.toString(),
    params,
  });
  if (!ok && process.env.NODE_ENV === "production") {
    return new Response("invalid signature", { status: 403 });
  }

  const publicUrl = (process.env.PUBLIC_WEBHOOK_URL ?? "").replace(/\/$/, "");
  const wsUrl = publicUrl.replace(/^http/, "ws") + "/api/twilio/media-stream";
  const disclosure = process.env.SENTRY_RECORDING_DISCLOSURE ?? "This call may be recorded for your safety.";

  return new Response(inboundTwiml({ disclosure, streamUrl: wsUrl }), {
    headers: { "content-type": "text/xml" },
  });
}
