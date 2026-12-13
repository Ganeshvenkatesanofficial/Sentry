# Sentry — Phase 2 Setup Checklist

Everything to collect and configure **before Phase 2 code starts**. Walk through top to bottom. Stop when every box is checked.

Est. time: ~45 minutes. Everything is free except Twilio (covered by your $15 credit).

---

## Part A — Accounts to create (free, no credit card)

### A1. Groq Cloud (primary LLM — FREE)
- [ ] Go to **https://console.groq.com**
- [ ] Sign in with Google or GitHub
- [ ] Left sidebar → **API Keys** → **Create API Key**
- [ ] Name it `sentry-hackathon`
- [ ] **Copy the key immediately** (shown only once). Starts with `gsk_...`
- [ ] Save it to a secure place (1Password, Bitwarden, Apple Keychain, or a local `.env.local` file)

### A2. Google AI Studio (Gemini fallback — FREE)
- [ ] Go to **https://aistudio.google.com**
- [ ] Sign in with Google
- [ ] Top-left: **Get API Key** → **Create API key in new project**
- [ ] **Copy the key.** Starts with `AIza...`
- [ ] Save it alongside the Groq key

### A3. GitHub repo (FREE)
- [ ] Go to **https://github.com/new**
- [ ] Owner: `Ganeshvenkatesanofficial`
- [ ] Repository name: `sentry`
- [ ] Visibility: **Public** (required by hackathon rules)
- [ ] **Do NOT** initialize with README, .gitignore, or license — leave it empty
- [ ] Click Create repository
- [ ] Save the repo URL: `https://github.com/Ganeshvenkatesanofficial/sentry`

### A4. Vercel (hosting — FREE Hobby tier)
- [ ] Go to **https://vercel.com/signup**
- [ ] Sign up with **GitHub** (easiest — auto-links repos)
- [ ] Skip "Invite team members"
- [ ] When asked plan: **Hobby (Free)** — do not pick Pro
- [ ] Once in the dashboard, you're done — we'll import the repo in Phase 2

### A5. Supabase (database — FREE Hobby tier)
- [ ] Go to **https://supabase.com** → **Start your project**
- [ ] Sign up with GitHub
- [ ] Create a new project:
  - Name: `sentry`
  - Database password: generate a strong one and **save it immediately** (used for DB migrations)
  - Region: pick the one closest to your Vercel region (US East recommended for US Twilio numbers)
  - Plan: **Free**
- [ ] Wait ~2 minutes for project to provision
- [ ] Go to **Project Settings → API** and save these 4 values:
  - **Project URL** (e.g. `https://xxxxx.supabase.co`)
  - **anon public key** (starts with `eyJ...`)
  - **service_role key** (starts with `eyJ...`) — treat as a SECRET
  - **Project reference ID** (from the URL, e.g. `xxxxx`)
- [ ] Go to **Project Settings → Database** and save:
  - **Connection string (URI)** under "Session pooler" — this is `DATABASE_URL`

### A6. Devpost (submission portal — FREE)
- [ ] Go to **https://twilio.devpost.com**
- [ ] Click **Join Hackathon**
- [ ] Sign up or log in with existing Devpost account
- [ ] Fill in the "what are you building" field with the elevator pitch from `HACKATHON-PRD.md`

### A7. Deepgram (streaming STT + Aura TTS — FREE 45k min/mo, no card)
Required by Plan B. Powers Sentry's voice I/O over Twilio Media Streams.
- [ ] Go to **https://console.deepgram.com**
- [ ] Sign up with Google or GitHub
- [ ] Left sidebar → **API Keys** → **Create a New API Key**
- [ ] Name it `sentry-hackathon`, role `Member` (read+write)
- [ ] **Copy the key immediately.** Starts with a long alphanumeric string.
- [ ] Save as `DEEPGRAM_API_KEY` in `.env.local`

---

## Part B — Twilio actions (trial-account path, zero cost, NO credit card)

> **Current state:** Trial account, no Agent Connect, no number. Plan B uses trial-compatible Twilio primitives (**Media Streams + Programmable Voice + TwiML `<Say>`**) and swaps Agent Connect's built-in STT/TTS for **Deepgram** (free tier: 45k minutes/month, no card). Latency target holds; demo-quality holds; see §"Trial limits" below.

### B1. Request the $25 Twilio promo code — DO THIS FIRST, TODAY
This is the single most important unblock. The $25 promo converts the trial to a paid account automatically — no card needed. Takes ~3 business days, so starting today gets you upgraded before the Dec 19 video record.

- [ ] Open the hackathon page: **https://twilio.devpost.com**
- [ ] Find the **Credits / Promo code request form** (linked in the hackathon rules section or the Resources tab)
- [ ] Fill it in: your Devpost username, Twilio account email, project name "Sentry"
- [ ] Submit
- [ ] Watch your Twilio email for the code (allow 3 business days — Dec 13 submit → arrives by ~Dec 17–18)
- [ ] When it arrives, redeem at **Billing → Add Funds → Promo Code** — this auto-upgrades the account

### B2. Verify your own phone number (required for trial outbound + SMS)
Trial accounts can only **call or SMS verified numbers** on outbound. Verify yours and your second-phone first.

- [ ] Twilio console → **Phone Numbers → Manage → Verified Caller IDs**
- [ ] Click **Add a new Caller ID**
- [ ] Enter your mobile in E.164 format (e.g. `+919XXXXXXXXX` for India, `+1XXXXXXXXXX` for US)
- [ ] Twilio calls or texts a 6-digit code — enter it to verify
- [ ] Repeat for the **second phone** you'll use for family-callback demos (Part E)
- [ ] For **judges' numbers** during judging: see §"Judge verification workaround" below

### B3. Buy a trial Twilio phone number (FREE on trial)
Trial accounts get one free number (no card needed).

- [ ] Sidebar: **Phone Numbers → Manage → Buy a number**
- [ ] Country: **United States** (best for hackathon reach)
- [ ] Capabilities: Voice + SMS (do not require MMS — narrows choices)
- [ ] Search → pick any available number → **Buy** (shows $0 on trial)
- [ ] Copy the number in E.164 format: `+1XXXXXXXXXX`
- [ ] Save it as `TWILIO_PHONE_NUMBER` in `.env.local`

### B4. Get Account SID + Auth Token
- [ ] Twilio console homepage → **Account Info** panel at the bottom
- [ ] Copy:
  - **Account SID** (starts with `AC...`)
  - **Auth Token** (click to reveal) — treat as SECRET
- [ ] Paste both into `.env.local` (never `.env.example`)

### B5. Create a Twilio Verify Service (for the /call-me judge flow on trial)
Enables the SMS-code verification step so judges' unverified numbers can receive outbound calls from Sentry.
- [ ] Twilio console → search **"Verify"** → **Services**
- [ ] Click **Create new**
- [ ] Friendly name: `sentry-call-me`
- [ ] Default channel: **SMS**
- [ ] Code length: 6, lifetime: 10 minutes
- [ ] Click **Create**
- [ ] Copy the **Service SID** (starts with `VA...`)
- [ ] Save as `TWILIO_VERIFY_SERVICE_SID` in `.env.local`

### B6. (After upgrade — Dec 17–18) re-verify Agent Connect availability
Once the promo lands and the account is paid:
- [ ] Twilio console → search "Agent Connect" — confirm the product page opens
- [ ] If yes: we'll optionally swap part of Plan B back to Agent Connect for cleaner stack (keeps Media Streams as fallback)
- [ ] If no (Agent Connect requires additional allowlisting): we stay on the Media Streams build we already have working

### B7. (Later, Phase 2) Configure webhook URLs on the number
Happens after Vercel deploys. You don't do it now — just know it's coming.

---

## Trial limits to design around (Plan B)

| Limit | Impact | Our workaround |
|---|---|---|
| **5-second "trial account" preamble** on every inbound and outbound call | Ugly for judges | Mitigate 1: Push to upgrade via promo before recording the demo video (Dec 18). Mitigate 2: Call out as a known trial artifact in the video. Mitigate 3: Record demo footage from an upgraded account if promo arrives. |
| **75 free minutes/month** | Enough for ~37 test calls of 2 min each | Rehearse offline; do real-call testing only when needed. |
| **SMS to verified numbers only** | Family-alert SMS blocked for non-verified targets | Verify your + second-phone numbers (B2). For judges: SMS goes only to the verified "family contact" number the user set in `/call-me`; judges don't receive the SMS themselves, they hear Sentry call their verified number back. |
| **Outbound calls to verified numbers only** | `/call-me` page can't dial any random judge number | Add a **"Verify your number"** step on `/call-me`: judge enters their phone → we send them a Twilio verify SMS → they enter the code on the page → then we trigger the outbound Sentry call. (Twilio provides a free Verify API that works on trial.) |
| **No Agent Connect / Conversation Relay** | Can't use Twilio's built-in STT/TTS/VAD | Use **Deepgram** for streaming STT (free 45k min) + **Deepgram Aura** for streaming TTS (free tier) + **Twilio Media Streams** to wire the audio. Same latency budget achievable. |
| **1 free trial number only** | Can't test with multiple numbers | Fine — one inbound number + one outbound leg per call. |

### Judge verification workaround (for Devpost submission)

The hackathon rules let you provide either a direct dial-in number **or** a trigger-outbound mechanism. Since trial can't dial judges' unverified numbers directly, we lead with a **"Call me" flow with built-in verification**:

1. Judge opens `https://<vercel-url>/call-me`.
2. Enters their phone number → clicks "Verify".
3. Receives a Twilio Verify SMS code → types it in → "Verified".
4. Clicks "Simulate a scam call" → picks scam type (bank-impersonation or job-scam) → clicks "Call me now".
5. Twilio dials their number (now verified → allowed on trial), connects them to Sentry playing the scammer role, so the judge hears Sentry in action from the user's side of the call.

**Bonus:** this flow is actually more impressive than a bare dial-in number, because judges see Sentry both initiate and handle the call. We'll frame it as a feature in the video, not a trial-limitation workaround.

---

---

## Part C — Vercel ↔ GitHub ↔ Local setup (I'll walk you through in Phase 2)

Phase 2 will:
1. Push the Sentry scaffold to the empty `sentry` repo.
2. Import that repo in Vercel → auto-deploys on push.
3. Add all env vars to Vercel's dashboard (Project → Settings → Environment Variables).
4. Vercel assigns a URL like `https://sentry-ganeshvenkatesanofficial.vercel.app`.
5. That URL becomes `PUBLIC_WEBHOOK_URL` and goes into Twilio's phone-number webhook config.

**You don't do anything in Vercel yet beyond signup — Phase 2 drives it.**

---

## Part D — The master credential sheet (fill as you go)

Save this into a `.env.local` on your laptop OR into your password manager. **Do NOT commit, do NOT paste in chat.**

```bash
# Twilio
TWILIO_ACCOUNT_SID=AC________________________________
TWILIO_AUTH_TOKEN=________________________________
TWILIO_PHONE_NUMBER=+1__________
TWILIO_VERIFY_SERVICE_SID=VA________________________________

# Groq (primary LLM) — free
GROQ_API_KEY=gsk_________________________________

# Google Gemini (fallback classifier) — free
GOOGLE_API_KEY=AIza______________________________

# Deepgram (STT + TTS) — free 45k min/mo
DEEPGRAM_API_KEY=________________________________
DEEPGRAM_STT_MODEL=nova-3
DEEPGRAM_TTS_VOICE=aura-asteria-en

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://__________.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJ_______________
SUPABASE_SERVICE_ROLE_KEY=eyJ____________________
DATABASE_URL=postgresql://postgres.________:__________@__________.pooler.supabase.com:5432/postgres

# Sentry runtime config (set in Phase 2)
PUBLIC_WEBHOOK_URL=                 # Vercel URL, filled in Phase 2
SENTRY_VOLUNTEER_E164=+1__________  # your second phone for warm-transfer demos
SENTRY_RECORDING_DISCLOSURE=This call may be recorded for your safety.
LLM_PRIMARY_MODEL=llama-3.3-70b-versatile
LLM_FALLBACK_MODEL=gemini-2.0-flash-exp

# GitHub
GITHUB_REPO_URL=https://github.com/Ganeshvenkatesanofficial/sentry

# Devpost
DEVPOST_URL=                        # populate after submitting form in Part A6
```

---

## Part E — Second phone for the family-callback demo (Phase 5)

You need a **second phone number** reachable by Twilio. Options in order of preference:

- [ ] **Your own second SIM / dual-SIM phone** — easiest
- [ ] **A friend or family member's phone** (ask permission; use for 2 test days)
- [ ] **Free Google Voice number** (US-only, requires US verification): https://voice.google.com
- [ ] **A second Twilio number** ($1.15/mo — only if above fail)

Save as `SENTRY_VOLUNTEER_E164` once you have it. Not needed until Phase 5.

---

## Part F — Final handoff to me

Once every box in Parts A and B is checked, reply with **one message**:

> **"Setup done. Keys loaded in [1Password / Bitwarden / Vercel / .env.local on my laptop]. Repo at [URL]. Phone number is [+1XXXXXXXXXX]. Ready for Phase 2."**

Then I will:
1. Run the legacy move (reversible `git mv` into `/legacy/`).
2. Rewrite `.env.example` and `apps/web/.env.local.example`.
3. Scaffold `packages/twilio/` and `packages/personas/`.
4. Add `0006_sentry.sql` migration.
5. Create the new `/api/twilio/*` route stubs.
6. Push to your empty GitHub repo + add MIT `LICENSE`.
7. Import the repo in Vercel.
8. Walk you through configuring the Twilio number webhook to point at Vercel.
9. Make one test call to prove "hello Sentry" works end-to-end.

That's Phase 2. One day.

---

## Checklist summary (tear-off version)

- [ ] A1. Groq API key created & saved
- [ ] A2. Google AI Studio API key created & saved
- [ ] A3. Empty GitHub `sentry` repo created (public, no init files)
- [ ] A4. Vercel account created (GitHub login)
- [ ] A5. Supabase project + 4 keys + DATABASE_URL saved
- [ ] A6. Devpost registered with elevator-pitch field submitted
- [ ] A7. Deepgram API key created & saved
- [ ] B1. $25 Twilio promo code requested (3-day lead)
- [ ] B2. Your mobile verified as Caller ID
- [ ] B3. Free trial US number bought, E.164 saved
- [ ] B4. Twilio Account SID + Auth Token saved
- [ ] B5. Twilio Verify Service created, `VA...` SID saved
- [ ] D. Master credential sheet filled in (`.env.local` or password manager)
- [ ] E. Second phone secured for Phase 5 (can defer)
- [ ] F. Final "Setup done" message sent
