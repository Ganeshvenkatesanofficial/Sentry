# Sentry — Architecture

Target architecture for the Twilio Voice AI Hackathon (Dec 20, 2026).

## High-level flow

```mermaid
flowchart TB
    subgraph Caller
        S[Scammer phone]
        G[User's phone]
        F[Family contact phone]
    end

    subgraph Twilio
        N[Sentry Twilio number]
        MS[Media Streams WS]
        VF[Verify API]
        PV[Programmable Voice REST]
        MS[Media Streams recorder]
        SMS[Programmable SMS]
    end

    subgraph Sentry[Sentry Next.js on Vercel]
        W[/api/twilio/voice/]
        H[/api/twilio/media-stream WS/]
        O[/api/twilio/outbound/]
        ST[/api/twilio/status/]
        CL[Classifier - Groq Llama 3.3 70B]
        PR[Persona router]
        LLM[Persona LLM - Groq Llama 3.3 70B]
        DB[(Supabase - calls, personas, consents)]
        UI[/console - live transcript & records/]
    end

    S -->|Scam call forwarded or dialed| N
    N -->|TwiML Connect Stream| W
    W --> H
    H <-->|μ-law audio frames| MS
    MS <--> S
    H -->|PCM in| DG[Deepgram STT]
    DG -->|transcript| H
    H --> CL
    CL --> PR
    PR --> LLM
    LLM -->|text reply| DA[Deepgram Aura TTS]
    DA -->|μ-law audio| H
    H --> REC[Recording to Supabase Storage]
    H --> DB

    LLM -->|Family alert trigger| O
    O --> PV
    PV --> F
    LLM -->|SMS trigger| SMS
    SMS --> G
    SMS --> F

    ST --> DB
    DB --> UI
```

## Component responsibilities

### Twilio (voice provider)
- **Inbound number** — single US number. Caller dials it; configured webhook is `POST /api/twilio/voice`.
- **Media Streams** — bidirectional WebSocket of raw μ-law audio frames (8 kHz, 20 ms). Trial-compatible. Our Node handler does STT, TTS, VAD, and barge-in by wiring Deepgram.
- **Programmable Voice REST** — outbound calls to family contacts; creates Call resource with TwiML URL that plays the alert.
- **Programmable SMS** — alerts to user and family. On trial: only to verified numbers.
- **Verify API** — SMS verification flow for the `/call-me` page so judges' numbers become callable on trial.
- **TwiML `<Dial>`** — warm-transfer leg to a human volunteer on escalation.
- **Dual-track recording** — Sentry stores both inbound (scammer) and outbound (Sentry) audio streams into Supabase Storage as the call progresses. Trial-compatible because we capture the frames ourselves from the Media Streams WS.

### Deepgram (voice I/O — free tier: 45k min/month)
- **Streaming STT** (`nova-3` or `nova-2-phonecall` model) — bidirectional WS, sub-300 ms transcription latency, partial + final transcripts.
- **Aura TTS** — streaming μ-law output, sub-200 ms first-byte latency. Multiple voices (e.g. `aura-asteria-en`, `aura-arcas-en`).
- Both consumed via Deepgram's Node SDK from our Media Streams handler.

### Next.js app (`apps/web`)
Runs on Vercel (preview URL = public webhook URL).

| Route | Verb | Purpose |
|---|---|---|
| `/api/twilio/voice` | POST | Inbound TwiML. Plays recording disclosure, then starts Media Stream to `/api/twilio/media-stream`. Writes `calls` row. |
| `/api/twilio/media-stream` | WS | μ-law audio handler. Wires Deepgram STT → classifier → persona LLM → Deepgram Aura TTS, both directions. Handles barge-in via Deepgram utterance_end. |
| `/api/twilio/verify/start` | POST | Trigger Twilio Verify SMS to a judge-entered phone (feeds `/call-me`). |
| `/api/twilio/verify/check` | POST | Confirm the code the judge typed; returns a short-lived `verified_token`. |
| `/api/twilio/status` | POST | Twilio call-status callbacks (ringing, answered, completed). Updates `calls`. |
| `/api/twilio/outbound` | POST | Triggered by LLM tool or `/call-me` page. Creates outbound call via REST. |
| `/api/twilio/sms` | POST | Internal: sends SMS via Twilio REST. |
| `/api/twilio/transfer` | POST | Returns TwiML `<Dial>` for warm-transfer to volunteer. |
| `/call-me` | page | Public form: judge enters phone number, Sentry calls them. |
| `/(console)/live` | page | Live transcript, classified scam type, recording link. |
| `/(console)/records` | page | Immutable call log, per-call drilldown, evidence download. |

### Sentry "brain" — classifier + persona router + persona LLM

Three LLM calls per session, not one. Keeps each small and fast.

1. **Classifier** — runs once after ~10 s of scammer speech. Input: transcript. Output: one of `bank_impersonation | job_scam | crypto | grandchild | tech_support | immigration | tax_scare | delivery | romance | unknown`. Groq Llama 3.3 70B (non-streaming), ~200 input tokens, ~10 output tokens, <150 ms. Falls back to Gemini 2.0 Flash on Groq rate-limit error.
2. **Persona router** — pure function (not an LLM call): maps classification → persona system prompt + voice choice.
3. **Persona LLM** — streaming Groq Llama 3.3 70B. System prompt = selected persona. Running conversation. Tool-calls for: `send_sms`, `call_family`, `request_transfer`, `end_call`, `log_scam_signal`. First-token latency ~80–120 ms (Groq is currently the fastest token-stream provider available).

### Data model (Supabase / Postgres)

Reuses the existing `packages/db` migrations. Adds one migration.

```sql
-- 0006_sentry.sql
alter table calls add column twilio_call_sid text unique;
alter table calls add column twilio_stream_sid text;
alter table calls add column from_e164 text;
alter table calls add column to_e164 text;
alter table calls add column classified_scam_type text;
alter table calls add column persona_key text;

create table scam_signals (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null references calls(id),
  signal_type text not null,
  payload jsonb not null,
  captured_at timestamptz not null default now()
);

create table user_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  phone_e164 text not null,
  label text,
  is_family_alert boolean default false,
  created_at timestamptz not null default now()
);
```

`calls` stays append-only (ADR 0004). `scam_signals` is append-only too.

### What we KEEP from the existing codebase

| Package / file | Why it survives the pivot |
|---|---|
| `packages/core/src/calls.ts` | Provider-agnostic call domain |
| `packages/core/src/registry.ts` | Tool registry for LLM function-calling |
| `packages/core/src/compliance/{policy,audit}.ts` | Consent-recording law + audit logging — needed for Twilio recording |
| `packages/core/src/callbacks/slots.ts` | Schedule family check-in callbacks |
| `packages/core/src/documents/*` | SMS a PDF scam report to the user |
| `packages/db/drizzle/*` | All 5 existing migrations + add `0006_sentry.sql` |
| `packages/ui/*` | Design system, unchanged |
| `packages/evals/*` | Harness reused; new dataset of 10 scam scripts |
| `apps/web/app/sign-in`, `/auth`, `/u/[token]` | Supabase auth + public token flows |
| `apps/web/app/(console)/callbacks`, `/documents`, `/compliance` | Domain logic unchanged |
| Monorepo scaffolding: `pnpm-workspace`, `turbo.json`, `tsconfig`, `eslint`, `tokens.css` | Unchanged |

### What we REPLACE

| Area | From | To |
|---|---|---|
| Voice provider | Sarvam + LiveKit + Vobiz SIP | Twilio Media Streams + Deepgram (STT + Aura TTS) |
| Bridge runtime | Python worker (`spikes/bridge/*.py`) | Node WS handler in Next.js |
| Agent SDK | `packages/sarvam/*` | `packages/twilio/*` (new) |
| Inbound webhooks | `apps/web/app/api/webhooks/sarvam/*` and `/api/sarvam/*` | `apps/web/app/api/twilio/*` |
| Bridge API | `apps/web/app/api/bridge/*` | folded into `/api/twilio/*` |
| Call-status types | `packages/core/src/types/bridge.ts` | `packages/core/src/types/voice.ts` (Twilio-shaped) |

Full file-by-file map: see [MIGRATION-MAP.md](MIGRATION-MAP.md).

## Scam personas (nine; two shipped v1)

| Persona key | Target scam | Voice | Core behaviors |
|---|---|---|---|
| `bank_impersonation` (**v1**) | "Your account was compromised, transfer to safe account" | Polyglot-compatible neutral adult | Slow confusion, re-asks for name/branch, never gives real digits |
| `job_scam` (**v1**) | Fake recruiter, upfront equipment fee | Eager fresh-grad | Enthusiastic, asks lots of clarifying questions, defers "payment" to "my laptop" |
| `grandchild_in_trouble` | "Grandma, I'm in jail…" | Worried older adult | Emotional but needs specifics: full name, which jail, what charge |
| `tech_support` | Fake Microsoft/Apple support | Non-technical user | "I don't see that button", "can you say that again slowly" |
| `crypto` | Fake investment opportunity | Curious newcomer | Asks for whitepaper, pretends to not understand MetaMask |
| `immigration` | Fake ICE/visa threat | Nervous newcomer | Requests badge number, offers to call back officially |
| `tax_scare` | Fake IRS/HMRC | Anxious taxpayer | Demands written notice, asks for case number |
| `delivery` | Fake package pickup | Distracted parent | Can never find the tracking number, puts scammer on hold |
| `romance` (post-v1) | Long-form emotional manipulation | Lonely retiree | **Deferred** — ethical review needed |

All personas share a **universal no-go list**: never give real SSN, DOB, bank, card, OTP, password, or any PII. Sentry fabricates plausible but fake values.

## Latency budget

Target: user end-of-speech → first audio frame out ≤ 600 ms p50.

| Stage | Budget |
|---|---|
| Twilio VAD end-of-speech detection | ~150 ms (Twilio-side) |
| Deepgram STT final transcript (utterance_end) | ~200–300 ms |
| Classifier LLM (first turn only; cached otherwise) | 0 ms on reply-path after turn 1 |
| Persona LLM first streaming token (Groq Llama 3.3 70B) | ~80–120 ms |
| Our Node → Deepgram Aura TTS first μ-law byte | ~150–200 ms |
| Media Streams audio delivery back to Twilio | ~20–50 ms |
| **Total p50** | **~600–800 ms** |

Trial-account preamble (first call only, Twilio-forced) adds ~5 s on top — mitigated by upgrading before the demo video via the $25 promo.

We measure every segment in `logs.latency_ms` on each turn.

## Security & privacy

- **Webhook signing** — verify `X-Twilio-Signature` on every inbound webhook.
- **Secret handling** — `TWILIO_AUTH_TOKEN`, `GROQ_API_KEY`, `GOOGLE_API_KEY`, Supabase keys in Vercel env, never committed.
- **Recording consent** — call opens with TwiML `<Say>` disclosure: "This call may be recorded for your safety."
- **PII** — no real numbers from the user's address book stored unencrypted; `user_contacts.phone_e164` is encrypted at rest via Supabase RLS + column-level encryption.
- **Outbound allowlist** — `/api/twilio/outbound` only dials numbers that are (a) in the caller's `user_contacts` table or (b) entered on the `/call-me` page by the current session. No wildcard.
- **Rate limit** — `/call-me` throttled per IP (5 outbound calls / hour) to prevent abuse.

## Deployment

- **App:** Vercel, Node 24 runtime. Custom domain optional.
- **DB:** Supabase project. Migrations via `pnpm db:migrate`.
- **Secrets:** Vercel env vars + Supabase dashboard; `.env.local.example` in repo.
- **Twilio webhook URLs:** set on the number in the Twilio console pointing to `https://<vercel-domain>/api/twilio/voice`, `/api/twilio/status`, etc.
- **Local dev:** `pnpm dev` + `ngrok http 3000` → paste the ngrok URL into Twilio number config.

## Open questions (Phase 1 to close before Phase 2)

- Does Twilio Media Streams work from Vercel serverless functions (Edge runtime WebSocket)? **Action:** verify Phase 2. Fallback: deploy the WS handler to Fly.io (free tier) or Render; keep the rest on Vercel.
- Which Deepgram Aura voice reads best as the "mildly confused adult" vs "eager job-seeker"? **Action:** A/B two voices per persona during Phase 4.
- Once the Twilio promo lands and upgrades the account, do we migrate the voice path from Media Streams + Deepgram back to Agent Connect (less code, Twilio-managed STT/TTS)? **Decision Phase 5:** only swap if there's clear time left; current Media Streams build is the submission's baseline.

## References

- Twilio Media Streams: https://www.twilio.com/docs/voice/media-streams
- Twilio Verify API: https://www.twilio.com/docs/verify/api
- Programmable Voice TwiML: https://www.twilio.com/docs/voice/twiml
- Twilio Agent Connect (post-upgrade option): https://www.twilio.com/docs/voice/agent-connect
- Deepgram Streaming STT: https://developers.deepgram.com/docs/live-streaming-audio
- Deepgram Aura TTS: https://developers.deepgram.com/docs/tts-streaming
- FTC Consumer Sentinel Data Book 2024: https://www.ftc.gov/reports/consumer-sentinel-network-data-book-2024
