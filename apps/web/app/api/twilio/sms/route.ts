/** Internal SMS trigger. Called by persona tools (send_sms). */
import { NextRequest } from "next/server";
import { twilioClient, sendSms } from "@canopy/twilio";

export async function POST(req: NextRequest) {
  const { to, body } = (await req.json()) as { to?: string; body?: string };
  if (!to || !body) return new Response("bad request", { status: 400 });

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  if (!sid || !token || !from) return new Response("missing twilio env", { status: 500 });

  const client = twilioClient(sid, token);
  const msg = await sendSms({ client, from, to, body });
  return Response.json({ messageSid: msg.sid });
}
