/** Deepgram streaming STT adapter. Opens a live transcription connection and emits transcripts. */
import { createClient, LiveTranscriptionEvents } from "@deepgram/sdk";
import type { LiveClient } from "@deepgram/sdk";

export function openDeepgramStt(opts: {
  apiKey: string;
  model: string;
  onFinalTranscript: (text: string) => void;
  onUtteranceEnd: () => void;
}): LiveClient {
  const dg = createClient(opts.apiKey);
  const conn = dg.listen.live({
    model: opts.model,
    encoding: "mulaw",
    sample_rate: 8000,
    channels: 1,
    punctuate: true,
    interim_results: false,
    utterance_end_ms: 1000,
    vad_events: true,
  });
  conn.on(LiveTranscriptionEvents.Transcript, (ev: any) => {
    const alt = ev?.channel?.alternatives?.[0];
    if (alt?.transcript && ev.is_final) opts.onFinalTranscript(alt.transcript);
  });
  conn.on(LiveTranscriptionEvents.UtteranceEnd, () => opts.onUtteranceEnd());
  return conn;
}
