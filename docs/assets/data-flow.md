# Sentry data flow (Plan B — Twilio Media Streams + Deepgram + Groq)

Source of truth: this mermaid. Renders on GitHub. Exported SVG version is `data-flow.svg` in the same folder; regenerate it with Mermaid Live Editor (https://mermaid.live) whenever this changes.

```mermaid
flowchart LR
  subgraph Phones
    S[Scammer phone]
    U[User's phone / Judge]
    F[Family / Volunteer phone]
  end

  subgraph Twilio[Twilio]
    N[Sentry number<br/>+1-XXX-XXX-XXXX]
    PV[Programmable Voice<br/>REST + TwiML]
    MSR[Media Streams WS]
    SMS[Programmable SMS]
    VF[Verify API]
  end

  subgraph Sentry[Sentry]
    subgraph Vercel[Next.js on Vercel]
      V1[/api/twilio/voice<br/>inbound TwiML/]
      V2[/api/twilio/status/]
      V3[/api/twilio/outbound/]
      V4[/api/twilio/sms/]
      V5[/api/twilio/verify/*/]
      V6[/call-me page/]
      UI[/console/live transcript/]
    end
    subgraph Fly[WS worker on Fly.io]
      WS[Media Streams handler]
      DG_STT[Deepgram Nova-3 STT]
      DG_TTS[Deepgram Aura TTS]
    end
    subgraph Brain[Persona brain]
      CL[Classifier<br/>Groq Llama 3.3 70B]
      PR[Persona router]
      LLM[Persona LLM<br/>Groq streaming]
      TOOLS[Tools: send_sms, call_family,<br/>request_transfer, end_call,<br/>log_scam_signal]
    end
    DB[(Supabase<br/>calls, scam_signals,<br/>user_contacts)]
  end

  S -->|dials| N
  U -->|dials or verified callback| N
  N -->|TwiML Connect Stream| V1
  V1 --> MSR
  MSR <-->|μ-law 8kHz| WS
  WS -->|audio in| DG_STT
  DG_STT -->|transcript| WS
  WS --> CL
  CL --> PR
  PR --> LLM
  LLM -->|text stream| DG_TTS
  DG_TTS -->|μ-law stream| WS
  WS --> MSR
  MSR --> N
  N --> S

  LLM --> TOOLS
  TOOLS --> V4
  TOOLS --> V3
  V4 --> SMS
  SMS --> U
  SMS --> F
  V3 --> PV
  PV --> F

  V6 --> V5
  V5 --> VF
  VF --> U
  V6 --> V3

  WS --> DB
  V2 --> DB
  DB --> UI

  classDef twilio fill:#F22F46,stroke:#A91D33,color:#fff
  classDef deepgram fill:#13EF93,stroke:#0F9E60,color:#000
  classDef groq fill:#F55036,stroke:#B23A28,color:#fff
  classDef data fill:#3ECF8E,stroke:#2B9971,color:#000

  class N,PV,MSR,SMS,VF twilio
  class DG_STT,DG_TTS deepgram
  class CL,LLM,PR groq
  class DB,UI data
```

## Legend
- **Red (Twilio)** — carrier-facing primitives, trial-compatible
- **Green (Deepgram)** — streaming STT + Aura TTS (free 45k min/mo)
- **Orange (Groq)** — Llama 3.3 70B (free tier)
- **Teal (Supabase)** — persistence + live transcript

## Call paths

1. **Inbound (forwarded scam)** — Scammer → Twilio → TwiML Connect Stream → Fly WS → Deepgram STT → Groq LLM → Deepgram Aura TTS → back through Twilio → Scammer. Transcript writes to Supabase live.
2. **Outbound (/call-me)** — Judge enters number on web page → Verify API SMS code → verified token → outbound call via Programmable Voice REST → same Media Streams path as inbound.
3. **Family alert** — Persona LLM tool-call `call_family` → outbound call to family contact with spoken summary.
4. **SMS alert** — Persona LLM tool-call `send_sms` → Twilio SMS to user + family.
5. **Warm transfer** — Persona LLM tool-call `request_transfer` → TwiML `<Dial>` to volunteer number, with whisper summary.
