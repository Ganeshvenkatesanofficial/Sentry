/** Verify X-Twilio-Signature on inbound webhooks. Uses Twilio's RequestValidator. */
import { validateRequest } from "twilio";

export function verifyTwilioSignature(opts: {
  authToken: string;
  signatureHeader: string | null;
  fullUrl: string;
  params: Record<string, string>;
}): boolean {
  if (!opts.signatureHeader) return false;
  return validateRequest(opts.authToken, opts.signatureHeader, opts.fullUrl, opts.params);
}
