# ADR 0006 — Voice path on Twilio Media Streams + Deepgram (Plan B)

**Date:** 2026-12-13
**Status:** Accepted
**Supersedes:** ADR 0001 (every call through the bridge), ADR 0002 (Sarvam MCP wrap), ADR 0003 (Python bridge worker)

## Context

Sentry pivots the voice path to Twilio for the hackathon. The ideal design uses Twilio **Agent Connect** (Twilio-managed STT/TTS/VAD/barge-in). Agent Connect requires a paid Twilio account, and the project's Twilio account is on trial with no payment method available before the submission deadline (2026-12-20). The $25 Twilio hackathon promo code — the no-card path to upgrade — has a 3-business-day processing SLA and may not arrive in time to be the critical path.

## Decision

The voice path is built on **Twilio Media Streams** (trial-compatible) combined with **Deepgram** for streaming STT and Aura TTS, both on free tiers (45k min/month, no card). Sentry's Node handler wires:

```
Twilio Media Streams WS  ←→  Deepgram STT (nova-3)
                         ←→  Groq LLM (llama-3.3-70b-versatile)
                         ←→  Deepgram Aura TTS (aura-asteria-en)
```

Twilio Verify adds an SMS-code step to `/call-me` so judges' unverified numbers can receive outbound Sentry calls on trial.

## Alternatives considered

- **Agent Connect** — cleaner stack, Twilio-managed audio. Blocked on paid upgrade.
- **Conversation Relay** — same block.
- **Stay on Sarvam + LiveKit + Vobiz** — fails hackathon Stage-1 (must use Twilio primitives).
- **Virtual card** — considered; not pursued at user's instruction.

## Consequences

Positive:
- Ships on trial. No paid dependency.
- All services free tier — zero ongoing cost beyond Twilio minutes.
- Latency target holds (~600–800 ms p50).
- Deepgram adapters are useful if we later run on providers that lack Agent Connect.

Negative:
- ~300 extra LOC vs Agent Connect for Deepgram adapters and audio framing.
- 5-second "trial account" preamble plays on calls until upgrade. Mitigated by pushing promo-code redemption before demo video on 2026-12-19.
- Trial restricts outbound + SMS to Twilio-verified numbers; `/call-me` compensates with a Verify SMS step.

## Follow-up

If the $25 promo arrives by 2026-12-16, consider swapping the voice path to Agent Connect for a cleaner demo stack. Decision deferred to Phase 5 and documented in a future ADR.
