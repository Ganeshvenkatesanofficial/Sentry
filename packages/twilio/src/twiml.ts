/** TwiML builders used by inbound/outbound/transfer routes. */

export function inboundTwiml(opts: { disclosure: string; streamUrl: string }): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">${opts.disclosure}</Say>
  <Connect>
    <Stream url="${opts.streamUrl}" />
  </Connect>
</Response>`;
}

export function warmTransferTwiml(opts: { toE164: string; whisper: string }): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Dial>
    <Number url="${opts.whisper}">${opts.toE164}</Number>
  </Dial>
</Response>`;
}

export function sayTwiml(text: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response><Say voice="Polly.Joanna">${text}</Say></Response>`;
}
