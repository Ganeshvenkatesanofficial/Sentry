/** Programmable SMS sender. On trial, `to` must be a verified Caller ID. */
import type twilio from "twilio";

export async function sendSms(opts: {
  client: ReturnType<typeof twilio>;
  from: string;
  to: string;
  body: string;
}) {
  return opts.client.messages.create({ from: opts.from, to: opts.to, body: opts.body });
}
