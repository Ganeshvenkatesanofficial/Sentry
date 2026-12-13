# Sentry — Hackathon PRD

**Event:** Twilio Voice AI Hackathon
**Track:** 1 — The Voice AI Agent
**Submission deadline:** 2026-12-20
**Repo:** https://github.com/Ganeshvenkatesanofficial/voice-agent-stack (to be renamed to `sentry`)

## One-line pitch

A voice-first hotline that intercepts scam calls on your behalf — detects the scam, picks a matching AI persona, engages the scammer, and SMSes you a report.

## Problem

Phone scams cost $12.5B in the US and over $1T globally in 2024. Every adult demographic has its scam: bank-impersonation, job scams, crypto, grandchild-in-trouble, fake tech support, immigration, IRS/HMRC, delivery, romance. Existing defenses are blocklists (reactive, incomplete) or hang-up (leaves the scammer free to target the next victim).

## Proposition

Forward (or auto-forward) a suspicious call to Sentry's Twilio number. Sentry:

1. Classifies the scam type in the first ~10 seconds of the call.
2. Adopts the matching AI persona (one of nine).
3. Engages the scammer convincingly, wasting their time and capturing their script.
4. SMSes the user and their chosen family contact with a summary.
5. If the scammer gets aggressive or extracts critical info, warm-transfers the call to a trained human volunteer.

## Primary users

Any adult who receives an unsolicited call they suspect is a scam. v1 demo targets US English speakers; architecture is region- and language-neutral.

## In scope for the demo

- Inbound call to Sentry's public Twilio US number.
- "Call me" button on a public web page that triggers Sentry outbound to any judge-entered number.
- Real-time scam classification over the first ~10 s of the call.
- Two production-quality personas: **bank-impersonation** and **job-scam**.
- SMS alert to the user's phone + an outbound call to a designated family contact.
- `<Dial>` warm-transfer to a human volunteer on an escalation keyword.
- Live call view in the console with transcript + classified scam type.
- Immutable call records (reusing ADR 0004).
- Consent recording per Twilio compliance (reusing `packages/core/compliance`).

## Explicitly out of scope

- Native iOS/Android app.
- Multi-tenant billing, paid tiers, auth beyond Supabase basic.
- Real-time scammer phone-number lookup or blocklist DB integration.
- Law-enforcement reporting API integration (PDF export only).
- Voice-cloning of specific real people.
- Scam types beyond the two shipped personas (architected for all 9; shipped: 2).
- Languages beyond English (architected i18n; shipped: EN only).
- ElevenLabs or other third-party TTS beyond Deepgram Aura (which is our free-tier choice for v1).
- Playwright E2E suite expansion (manual acceptance only).
- Accessibility audit beyond basic landmark structure.

## Success metrics (what "done" means)

| Metric | Target | How measured |
|---|---|---|
| End-to-end latency, user end-of-speech → agent audio out | ≤ 800 ms p50, ≤ 1200 ms p95 | Instrumented in Media Streams WS handler |
| Classification accuracy on 10 held-out scam scripts | ≥ 8/10 correctly labeled by end of first user turn | Manual eval, recorded in `packages/evals` |
| Persona adherence — scammer-side believability | ≥ 90 s median session before scammer hangs up (3-call average per persona) | Manual timing on test calls |
| Family-alert latency | SMS within 10 s of scam classification; outbound call within 60 s | Twilio logs |
| Judge dialability | Number dials & demo flows run 10/10 cold | Manual sweep day of submission |

## Twilio primitives used (for Stage-1 pass + Tech criterion)

1. **Media Streams** — bidirectional μ-law audio WebSocket; primary conversation path. Trial-compatible.
2. **Programmable Voice** (REST + TwiML) — inbound answer, outbound alerts, warm transfer via `<Dial>`.
3. **Verify API** — SMS verification on the `/call-me` page so judges' numbers become callable on trial.
4. **Programmable SMS** — user + family alerts (to verified numbers on trial).
5. **TwiML `<Dial>`** — warm-transfer leg to a human volunteer.
6. **(Post-upgrade, optional)** **Agent Connect** — swap in once the $25 promo arrives for a cleaner stack, time permitting.

## Non-negotiables

- MIT LICENSE on the repo root (submission requirement).
- `README.md` with: what it does, how to dial, how to run, architecture summary, demo video link.
- Public GitHub repo.
- YouTube-hosted 3-minute demo.
- Devpost submission form completed.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Latency over 1 s on live call | Use Groq Llama 3.3 70B (fastest token-stream LLM on the market); split into classifier + persona-reply paths; measure every Phase. |
| Scammer detects AI and hangs up fast | Design personas with disfluencies, pauses, "sorry what was that?" stall patterns. |
| Legal: recording in two-party-consent US states | Add TwiML `<Say>` disclosure at call start — doubles as scammer-disruption. README documents applicable law per state. |
| Trial account has no card for paid upgrade | Request $25 Twilio hackathon promo (3 business days). Build on Media Streams + Deepgram in the meantime — fully trial-compatible. |
| Trial "This is a Twilio trial account" ~5 s preamble on calls | Push to upgrade via promo before recording demo video on Dec 19. If not upgraded in time, mitigate via the `/call-me` outbound flow (preamble less jarring there) and call it out as a known trial artifact in the writeup. |
| Trial SMS + outbound limited to verified numbers | `/call-me` page gates on Twilio Verify; family-contact numbers pre-verified in the console. |
| Demo call fails live during judging video | Pre-record a successful call segment as backup footage in the video. |
| Scope creep into 9 personas | Hard-locked at 2 shipped. "Architected for 9" called out in README. |

## Timeline — 7-day sprint (Dec 13–20, 2026)

| Day | Phase | Deliverable |
|---|---|---|
| Dec 13 (today) | Phase 1 | PRD, Architecture, Migration Map, Demo Script — all paper |
| Dec 14 | Phase 2 | Twilio account live, legacy code moved, scaffold up, "hello Sentry" TwiML call works |
| Dec 15 | Phase 3 | Media Streams WS + Deepgram STT/TTS + Groq Llama 3.3 70B loop + barge-in + <800 ms latency |
| Dec 16 | Phase 4 | 2 personas + scam classifier + immutable call record |
| Dec 17 | Phase 5 | SMS alerts + outbound family callback + warm-transfer + `/call-me` page |
| Dec 18 | Phase 6 | Error paths, polish, 3 real friend test calls |
| Dec 19 | Phase 7 | README, LICENSE, architecture SVG, HACKATHON.md, video storyboard, record & upload video |
| Dec 20 | Submit | Final sweep + Devpost submission |

## Decisions locked (as of 2026-12-13)

- Idea: Sentry — universal AI scam-shield
- Track: 1 — Voice AI Agent
- Audience: all adults (v1 demo English-US)
- Scam types shipped in demo: bank-impersonation, job-scam
- Language: English only (v1)
- Voices: Deepgram Aura TTS (`aura-asteria-en`, `aura-arcas-en`) — streaming, free tier
- Voice provider: Twilio Media Streams (trial-compatible) with Agent Connect as a post-upgrade option
- Twilio account: trial → upgraded via $25 hackathon promo (card-free path)
- LLM: Groq Llama 3.3 70B (primary) + Google Gemini 2.0 Flash (classifier fallback) — both free tier, no credit card
- Budget: $15 Twilio credit + optional $25 promo. **Zero other paid services.**
- Demo access: both — public US dial-in number AND `/call-me` web trigger
