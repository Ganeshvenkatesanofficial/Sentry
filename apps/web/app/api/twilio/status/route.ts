/** Twilio call-status callbacks: ringing, answered, completed, etc. Updates calls table. */
import { NextRequest } from "next/server";
import { verifyTwilioSignature } from "@canopy/twilio";

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const form = await req.formData();
  const params: Record<string, string> = {};
  form.forEach((v, k) => { if (typeof v === "string") params[k] = v; });

  const authToken = process.env.TWILIO_AUTH_TOKEN ?? "";
  if (!verifyTwilioSignature({
    authToken,
    signatureHeader: req.headers.get("x-twilio-signature"),
    fullUrl: url.toString(),
    params,
  }) && process.env.NODE_ENV === "production") {
    return new Response("invalid signature", { status: 403 });
  }

  // TODO Phase 3: update calls table by CallSid, append status event
  return new Response(null, { status: 204 });
}
