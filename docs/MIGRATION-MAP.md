# Sentry — Migration Map

Phase 2 execution checklist. Every path in the current repo is classified: **KEEP**, **REPLACE** (rewrite internals; keep the file's role), **REMOVE** (move to `/legacy/`), or **ADD** (net-new).

## Phase 2 execution order

1. `git checkout -b twilio-pivot`
2. Create `/legacy/` and `git mv` every REMOVE path into it (reversible until deleted).
3. Rewrite root `.env.example` and add `apps/web/.env.local.example`.
4. Create `packages/twilio/` scaffold.
5. Create new `apps/web/app/api/twilio/*` route stubs.
6. Add `packages/db/drizzle/0006_sentry.sql`.
7. Install deps:
   - `pnpm --filter @canopy/twilio add twilio ws @deepgram/sdk`
   - `pnpm --filter @canopy/personas add groq-sdk @google/generative-ai`
8. Push to new empty GitHub repo (or rename existing to `sentry`) with MIT `LICENSE`.
9. Verify `pnpm build` passes.

## Voice path

| Path | Action | Note |
|---|---|---|
| `spikes/bridge/outbound.py` | REMOVE | Twilio handles both legs |
| `spikes/bridge/supervision.py` | REMOVE | Rewritten in TS as `/api/twilio/transfer` |
| `spikes/bridge/keypad.py` | REMOVE | DTMF via Twilio Gather |
| `spikes/bridge/test_*.py` | REMOVE | Python runtime deleted |
| `spikes/bridge/requirements.txt` | REMOVE | |
| `spikes/bridge/harbor-*.service`, `*.timer` | REMOVE | systemd units for the Python worker |
| `spikes/bridge/.env.example` | REMOVE | superseded by root `.env.example` |
| `packages/sarvam/` | REMOVE (whole package) | replaced by `packages/twilio/` |
| `apps/web/app/api/webhooks/sarvam/` | REMOVE | replaced by `/api/twilio/status` |
| `apps/web/app/api/sarvam/` | REMOVE | replaced by `/api/twilio/media-stream` |
| `apps/web/app/api/bridge/` | REMOVE | folded into `/api/twilio/*` |
| `apps/web/proxy.ts` | REMOVE **if** only used for LiveKit | verify imports first |

## Domain logic (KEEP)

| Path | Action | Note |
|---|---|---|
| `packages/core/src/calls.ts` | KEEP | provider-agnostic |
| `packages/core/src/registry.ts` | KEEP | tool registry for LLM |
| `packages/core/src/keypad.ts` | REPLACE (internals only) | same API; Twilio Gather results in, not Sarvam |
| `packages/core/src/callbacks/slots.ts` | KEEP | calendar logic neutral |
| `packages/core/src/compliance/policy.ts` | KEEP | DND + consent rules |
| `packages/core/src/compliance/audit.ts` | KEEP | audit log rules |
| `packages/core/src/documents/upload.ts` | KEEP | |
| `packages/core/src/documents/bill.ts` | KEEP | |
| `packages/core/src/types/bridge.ts` | REPLACE → rename to `types/voice.ts` | Twilio-shaped types (CallSid, StreamSid, media frame) |
| `packages/core/src/types/documents.ts` | KEEP | |
| `packages/core/src/types/compliance.ts` | KEEP | |
| `packages/core/src/types/index.ts` | KEEP (update exports) | |
| `packages/evals/` | KEEP structure; new datasets | 10 scam-script dataset in `packages/evals/datasets/scam-*.json` |

## Database

| Path | Action |
|---|---|
| `packages/db/drizzle/0000_base.sql` | KEEP |
| `0001_append_only_calls.sql` | KEEP (ADR 0004) |
| `0002_server_data_access.sql` | KEEP |
| `0003_callbacks.sql` | KEEP |
| `0004_compliance.sql` | KEEP |
| `0005_documents.sql` | KEEP |
| `0006_sentry.sql` | **ADD** — see schema in `ARCHITECTURE.md` |

## Web app routes

| Path | Action | Note |
|---|---|---|
| `apps/web/app/sign-in/`, `app/auth/` | KEEP | Supabase auth |
| `apps/web/app/u/[token]/` | KEEP | public upload token |
| `apps/web/app/(console)/agents/` | REPLACE internals | "Agents" = Twilio-number ↔ persona config |
| `apps/web/app/(console)/live/` | REPLACE internals | Live transcript streamed from the Media Streams WS handler |
| `apps/web/app/(console)/callbacks/` | KEEP | |
| `apps/web/app/(console)/dial-lists/` | KEEP | |
| `apps/web/app/(console)/compliance/` | KEEP | |
| `apps/web/app/(console)/documents/` | KEEP | |
| `apps/web/app/(console)/[feature]/` | KEEP | dynamic catch-all |
| `apps/web/app/api/tools/` | KEEP | LLM tool-call endpoints |
| `apps/web/app/api/agent-tools/` | KEEP | |
| `apps/web/app/api/compliance/` | KEEP | |
| `apps/web/app/api/documents/` | KEEP | |
| `apps/web/app/api/cron/` | KEEP | |
| `apps/web/app/api/twilio/voice/route.ts` | **ADD** | inbound TwiML |
| `apps/web/app/api/twilio/media-stream/route.ts` | **ADD** | μ-law WS handler; wires Deepgram STT + Aura TTS + Groq LLM |
| `apps/web/app/api/twilio/verify/start/route.ts` | **ADD** | Twilio Verify SMS send |
| `apps/web/app/api/twilio/verify/check/route.ts` | **ADD** | Twilio Verify code confirm |
| `apps/web/app/api/twilio/status/route.ts` | **ADD** | call-status callbacks |
| `apps/web/app/api/twilio/outbound/route.ts` | **ADD** | outbound call trigger |
| `apps/web/app/api/twilio/sms/route.ts` | **ADD** | SMS trigger |
| `apps/web/app/api/twilio/transfer/route.ts` | **ADD** | `<Dial>` warm-transfer TwiML |
| `apps/web/app/call-me/page.tsx` | **ADD** | public "call me" form |

## New package

| Path | Action | Note |
|---|---|---|
| `packages/twilio/package.json` | **ADD** | name `@canopy/twilio` (keep `@canopy/*` scope for now; rename later) |
| `packages/twilio/src/index.ts` | **ADD** | |
| `packages/twilio/src/media-stream.ts` | **ADD** | μ-law WebSocket protocol wrapper |
| `packages/twilio/src/verify.ts` | **ADD** | Twilio Verify API wrapper |
| `packages/twilio/src/deepgram-stt.ts` | **ADD** | Deepgram streaming STT adapter |
| `packages/twilio/src/deepgram-tts.ts` | **ADD** | Deepgram Aura streaming TTS adapter |
| `packages/twilio/src/programmable-voice.ts` | **ADD** | REST client wrapper |
| `packages/twilio/src/twiml.ts` | **ADD** | TwiML builders |
| `packages/twilio/src/sms.ts` | **ADD** | SMS sender |
| `packages/twilio/src/signing.ts` | **ADD** | `X-Twilio-Signature` verification |
| `packages/twilio/src/types.ts` | **ADD** | |
| `packages/twilio/test/` | **ADD** | unit tests for TwiML + signing |

## New persona package (keeps LLM logic out of routes)

| Path | Action |
|---|---|
| `packages/personas/package.json` | **ADD** |
| `packages/personas/src/index.ts` | **ADD** |
| `packages/personas/src/classifier.ts` | **ADD** — 10-second scam classification |
| `packages/personas/src/router.ts` | **ADD** — maps classification → persona key |
| `packages/personas/src/personas/bank_impersonation.ts` | **ADD** |
| `packages/personas/src/personas/job_scam.ts` | **ADD** |
| `packages/personas/src/personas/*.ts` | **ADD** — remaining 7 as empty stubs |
| `packages/personas/src/tools.ts` | **ADD** — `send_sms`, `call_family`, `request_transfer`, `end_call`, `log_scam_signal` |
| `packages/personas/src/llm.ts` | **ADD** — Anthropic client wrapper with streaming |
| `packages/personas/test/` | **ADD** |

## Env file

### REMOVE from `.env.example`
`SARVAM_*` (all 7), `LIVEKIT_*` (3), `SIP_OUTBOUND_TRUNK_ID`, `CANOPY_BRIDGE_*` (2), `SARVAM_WEBHOOK_SECRET`, `VOICE_AGENT_TEST_PHONE`, `CANOPY_PIN_*`, `CANOPY_MCP_TOKEN_KEY`, `CANOPY_TOOL_SECRET` (keep if MCP stays), `CANOPY_CALLBACK_CRON_SECRET`, `CANOPY_DOCUMENT_*` (keep if docs flow stays).

### ADD to `.env.example`
```bash
# Twilio
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=            # E.164, e.g. +15551234567
TWILIO_API_KEY_SID=             # optional, for scoped REST
TWILIO_API_KEY_SECRET=

# LLM — both free tier, no credit card
GROQ_API_KEY=                   # console.groq.com
GOOGLE_API_KEY=                 # aistudio.google.com (fallback)
LLM_PRIMARY_MODEL=llama-3.3-70b-versatile
LLM_FALLBACK_MODEL=gemini-2.0-flash-exp

# Deepgram — STT + Aura TTS (free tier: 45k min/month, no card)
DEEPGRAM_API_KEY=               # console.deepgram.com
DEEPGRAM_STT_MODEL=nova-3
DEEPGRAM_TTS_VOICE=aura-asteria-en

# Twilio Verify (Verify Service SID, created once in Twilio console)
TWILIO_VERIFY_SERVICE_SID=      # Twilio console → Verify → Services → Create

# Public webhook URL (Vercel URL in prod, ngrok URL in dev)
PUBLIC_WEBHOOK_URL=

# Sentry service config
SENTRY_VOLUNTEER_E164=          # warm-transfer destination
SENTRY_RECORDING_DISCLOSURE=    # TTS text for call-open disclosure
```

### KEEP
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `CANOPY_PUBLIC_URL`, `CANOPY_UPLOAD_PUBLIC_URL`, `BINDU_DEV_EMAIL`, `BINDU_DEV_PASS`.

## Docs

| Path | Action |
|---|---|
| `README.md` | REPLACE (Phase 7) |
| `AGENTS.md` | REPLACE — strip Sarvam/Harbor refs |
| `GLOSSARY.md` | REPLACE — Twilio terms |
| `design.md` | REPLACE |
| `voice-agent-ops-brief.md` | REMOVE → `/legacy/docs/` |
| `voice-agent-platform-gaps.md` | REMOVE → `/legacy/docs/` |
| `docs/adr/0001-every-call-through-the-bridge.md` | REPLACE text (concept stays) |
| `docs/adr/0002-wrap-sarvam-agents-provision-via-mcp.md` | REMOVE |
| `docs/adr/0003-python-bridge-worker.md` | REMOVE |
| `docs/adr/0004-immutable-call-record.md` | KEEP |
| `docs/adr/0005-nextjs-routes-thin-logic-in-packages.md` | KEEP |
| `docs/call-sequence.md` | REPLACE diagrams |
| `docs/compliance-rules.md` | REPLACE where carrier-specific |
| `docs/agent-first-demo.md` | REMOVE |
| `docs/plan/*` | REMOVE (all 10 files) → `/legacy/docs-plan/` |
| `docs/assets/data-flow.*` | REMOVE or rebuild for Twilio |
| `docs/assets/{overview,compliance,callbacks}.png` | REMOVE |
| `docs/plan/ui-mocks/*.png` | REMOVE |
| `docs/HACKATHON-PRD.md` | KEEP (Phase 1) |
| `docs/ARCHITECTURE.md` | KEEP (Phase 1) |
| `docs/MIGRATION-MAP.md` | KEEP (this file, Phase 1) |
| `docs/DEMO-SCRIPT.md` | KEEP (Phase 1) |
| `docs/adr/0006-twilio-media-streams-plan-b.md` | **ADD** Phase 2 — records the trial-account pivot |
| `docs/HACKATHON.md` | **ADD** Phase 7 — Devpost writeup |
| `LICENSE` | **ADD** Phase 2 — MIT |

## Monorepo scaffolding — unchanged

`package.json`, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `eslint.config.mjs`, `postcss.config.mjs`, `tokens.css`, `packages/ui/*`, `supabase/config.jsonc`, `.github/*`, Playwright config.

## Rough LOC impact

- Deleted / moved to `/legacy/`: ~1,634 LOC Python + ~800 LOC Sarvam TS + ~400 LOC bridge/webhook routes ≈ **~2,800 LOC**.
- Added: ~400 LOC `packages/twilio` + ~300 LOC `packages/personas` + ~400 LOC new API routes + ~150 LOC `/call-me` ≈ **~1,250 LOC**.
- Net: leaner, Twilio-centric, same domain features.

## Rollback

Everything REMOVED goes to `/legacy/` not deletion in Phase 2. If we need to roll back, `git mv` back. Final `/legacy/` deletion happens only after Phase 6 verification passes.
