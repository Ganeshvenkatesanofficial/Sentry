/** Thin wrapper around Twilio REST for outbound call creation + call-status reads. */
import twilio from "twilio";

export function twilioClient(accountSid: string, authToken: string) {
  return twilio(accountSid, authToken);
}

export async function createOutboundCall(opts: {
  client: ReturnType<typeof twilio>;
  from: string;
  to: string;
  twimlUrl: string;
  statusCallback?: string;
}) {
  return opts.client.calls.create({
    from: opts.from,
    to: opts.to,
    url: opts.twimlUrl,
    statusCallback: opts.statusCallback,
    statusCallbackEvent: ["initiated", "ringing", "answered", "completed"],
  });
}
