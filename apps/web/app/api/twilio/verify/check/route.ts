/** Confirm Twilio Verify code. Returns a short-lived token used by /api/twilio/outbound. */
import { NextRequest } from "next/server";
import { twilioClient, checkVerification } from "@canopy/twilio";
import { randomBytes } from "node:crypto";

export async function POST(req: NextRequest) {
  const { to, code } = (await req.json()) as { to?: string; code?: string };
  if (!to || !code) return new Response("bad request", { status: 400 });

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const svc = process.env.TWILIO_VERIFY_SERVICE_SID;
  if (!sid || !token || !svc) return new Response("missing twilio env", { status: 500 });

  const client = twilioClient(sid, token);
  const c = await checkVerification({ client, serviceSid: svc, to, code });
  if (c.status !== "approved") return new Response("invalid code", { status: 401 });

  // TODO Phase 5: sign token with HMAC and bind to `to` + 10-min expiry
  const verifiedToken = randomBytes(24).toString("hex");
  return Response.json({ verifiedToken });
}
