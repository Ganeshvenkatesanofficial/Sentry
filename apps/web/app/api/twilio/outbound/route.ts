/** Trigger an outbound Twilio call. Used by /call-me after Verify succeeds. */
import { NextRequest } from "next/server";
import { twilioClient, createOutboundCall } from "@canopy/twilio";

export async function POST(req: NextRequest) {
  const { to, verifiedToken } = (await req.json()) as { to?: string; verifiedToken?: string };
  if (!to || !verifiedToken) return new Response("bad request", { status: 400 });
  // TODO Phase 5: validate verifiedToken (short-lived, tied to `to`)

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  const publicUrl = (process.env.PUBLIC_WEBHOOK_URL ?? "").replace(/\/$/, "");
  if (!sid || !token || !from || !publicUrl) {
    return new Response("missing twilio env", { status: 500 });
  }

  const client = twilioClient(sid, token);
  const call = await createOutboundCall({
    client, from, to,
    twimlUrl: `${publicUrl}/api/twilio/voice`,
    statusCallback: `${publicUrl}/api/twilio/status`,
  });
  return Response.json({ callSid: call.sid });
}
