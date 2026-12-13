/** Twilio Verify API — SMS code send + check. Used by /call-me judge-verification flow. */
import type twilio from "twilio";

export async function startVerification(opts: {
  client: ReturnType<typeof twilio>;
  serviceSid: string;
  to: string;
}) {
  return opts.client.verify.v2
    .services(opts.serviceSid)
    .verifications.create({ to: opts.to, channel: "sms" });
}

export async function checkVerification(opts: {
  client: ReturnType<typeof twilio>;
  serviceSid: string;
  to: string;
  code: string;
}) {
  return opts.client.verify.v2
    .services(opts.serviceSid)
    .verificationChecks.create({ to: opts.to, code: opts.code });
}
