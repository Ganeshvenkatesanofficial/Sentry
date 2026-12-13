/** Trigger Twilio Verify SMS to a judge-entered phone number. */
import { NextRequest } from "next/server";
import { twilioClient, startVerification } from "@canopy/twilio";

export async function POST(req: NextRequest) {
  const { to } = (await req.json()) as { to?: string };
  if (!to) return new Response("bad request", { status: 400 });

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const svc = process.env.TWILIO_VERIFY_SERVICE_SID;
  if (!sid || !token || !svc) return new Response("missing twilio env", { status: 500 });

  const client = twilioClient(sid, token);
  const v = await startVerification({ client, serviceSid: svc, to });
  return Response.json({ status: v.status });
}
