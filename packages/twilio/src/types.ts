/** Shared types for Sentry's Twilio integration. Shaped after Twilio's Media Streams payloads. */

export type E164 = `+${number}` | string;

export type TwilioMediaFrame = {
  event: "connected" | "start" | "media" | "stop" | "mark";
  sequenceNumber?: string;
  streamSid?: string;
  media?: { track: "inbound" | "outbound"; chunk: string; timestamp: string; payload: string };
  start?: { streamSid: string; accountSid: string; callSid: string; tracks: string[] };
  stop?: { accountSid: string; callSid: string };
};

export type TwilioCallStatus =
  | "queued" | "initiated" | "ringing" | "in-progress"
  | "completed" | "busy" | "failed" | "no-answer" | "canceled";
