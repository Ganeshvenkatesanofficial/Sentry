# Sentry — 3-minute demo video storyboard

For YouTube upload + Devpost submission. Target length: 2:50. Hard cap: 3:00.
Judges stop watching at 3 min.

## Structure

| Time | Segment | On-screen | Voiceover / audio |
|---|---|---|---|
| 0:00–0:08 | **Hook** | Black card, white text fading in: "$12.5B lost to phone scams in the US in 2024. $1 trillion globally." | Silence, then one phone ring. |
| 0:08–0:25 | **Real scam opener** | Waveform of a real recorded scam call (public-domain / CC source) + subtitles of the scammer. | "Hello this is from the Bank of America fraud department, your account has been compromised…" (authentic clip). |
| 0:25–0:35 | **Problem framed** | Three stat cards: "68% of adults get a scam call every week. 1 in 10 lose money. Average loss: $1,440." | VO: "Every adult gets these. Most people hang up. The scammer calls the next number." |
| 0:35–0:50 | **The idea** | Logo: SENTRY. Tagline: "Forward the call. We handle it." Phone-screen mock showing a call being forwarded. | VO: "Sentry is a hotline you forward scam calls to. It answers in a believable persona, wastes the scammer's time, and texts you what happened." |
| 0:50–1:50 | **LIVE CALL — Scam #1: bank impersonation** | Split screen: scammer transcript (left) vs Sentry transcript (right). Timer: "Scammer time wasted: 00:00 → 01:00". | Live audio of a scammer actor calling Sentry. Sentry adopts "confused older adult" persona. Scammer asks for transfer; Sentry stalls, re-asks name, confuses branch. At ~45s: scam type classified on-screen as `bank_impersonation`. |
| 1:50–2:15 | **SMS + family alert fires** | Phone screen 1: user's phone, SMS arriving — "You were targeted by a bank impersonation scam at 2:47pm. Do not transfer any money. Your son Mark has been notified." Phone screen 2: Mark's phone ringing; Mark picks up, an AI voice reads the summary. Phone screen 3: Mark calls grandma. | VO: "Two seconds after Sentry classifies the scam, your trusted contact gets a call. The chain of safety closes in under a minute." |
| 2:15–2:40 | **LIVE CALL — Scam #2: job scam (fast cut)** | Same split-screen layout. Scammer: fake recruiter demanding $200 for laptop setup. Sentry: eager-job-seeker persona, enthusiastic, defers payment to "when my husband gets home". | Short 20-second clip — proves Sentry handles multiple scam types. |
| 2:40–2:55 | **Architecture reveal** | Clean mermaid diagram animating in: Caller → Twilio number → Media Streams WS → Deepgram STT → Groq Llama 3.3 70B (classifier + persona) → Deepgram Aura TTS → back out. Branches: Twilio Verify for `/call-me`, Programmable SMS + outbound call for family. Twilio logo prominent. On-screen stat: "end-to-end latency: ~700 ms". | VO: "Built on Twilio Media Streams, Programmable Voice, Verify, and SMS. Deepgram for streaming STT and TTS. Groq Llama 3.3 70B for the brain — the fastest inference on the market. All free tier. [N] days of work." |
| 2:55–3:00 | **Call to action** | Full-screen number: **+1 (XXX) XXX-XXXX**. GitHub URL: `github.com/Ganeshvenkatesanofficial/sentry`. Devpost URL. | VO: "Call it. Try it. Code is open source. Link in the description." |

## Required capture for the recording

Record these items in advance. Edit in post. Do not attempt the whole thing live.

| Asset | How | Owner |
|---|---|---|
| Real scam-call audio clip | YouTube CC-licensed sources + captions | You |
| Three stat cards | Keynote / Figma frames (~1080p) | You |
| Logo + tagline card | Figma | You |
| Scammer-actor rehearsed script for each scam type | 1-page text, printed or on second screen | You |
| Live call #1 recording | iPhone record screen during the Twilio call | You + friend playing scammer |
| Live call #2 recording | Same | You + friend |
| Transcript overlay | OBS scene with transcript panel pulled live from `/(console)/live` | You |
| SMS screenshot | Real SMS on your phone during live call; screenshot | You |
| Family alert ringing phone | Second phone, filmed from above | You |
| Architecture mermaid rendering | Rendered PNG from `ARCHITECTURE.md` or Mermaid Live Editor | You |
| Twilio number card | Static graphic | You |
| Backup footage | Run Phase 6 test calls and save the best scammer-engagement recording as fallback in case live-record fails | You |

## Voice-over options

Record in your own voice. Write script in advance. Three takes per segment. Use the best.

## Edit stack

- **Editor:** CapCut / DaVinci Resolve (free) / Descript.
- **Music:** none in first 10s (silence is powerful). Soft ambient after 0:35 (use a royalty-free track, credit in YouTube description).
- **Captions:** burn-in. Judges may watch muted.
- **Format:** 1080p MP4, H.264, audio -14 LUFS (YouTube target).

## Rehearsal checklist (Dec 18–19)

- [ ] Script read-through: full VO under 3:00 with 10s buffer.
- [ ] Scammer-friend knows all 2 scam scripts.
- [ ] Phones charged, on speakerphone, recording tested.
- [ ] Console page open at `/(console)/live` with transcript visible.
- [ ] `/call-me` page loads clean.
- [ ] Twilio number verified reachable from 3 different carriers.
- [ ] Backup recording exists.

## Post-production checklist (Dec 19)

- [ ] Final cut under 3:00.
- [ ] Captions burned in and proofread.
- [ ] No copyrighted music.
- [ ] No real phone numbers of friends shown unblurred.
- [ ] Sentry Twilio number visible for ≥ 3 seconds at the end.
- [ ] GitHub URL visible at the end.
- [ ] Export at 1080p MP4.
- [ ] Upload to YouTube, set to Public, title: "Sentry — AI scam-shield built on Twilio".
- [ ] Description: pitch + GitHub URL + Devpost URL + music credits.
- [ ] Devpost submission: paste YouTube link + GitHub link + Twilio number + writeup.

## Submission form fill (Devpost — ready to paste on Dec 20)

**Title:** Sentry — AI scam-shield hotline
**Tagline:** Forward any scam call. Sentry handles it.
**Elevator pitch (2–3 sentences):** [PRD §"Devpost Option A" text]
**Built with:** Twilio Media Streams, Twilio Programmable Voice, Twilio Verify, Twilio Programmable SMS, Deepgram Nova-3 STT, Deepgram Aura TTS, Next.js, TypeScript, Groq (Llama 3.3 70B), Google Gemini 2.0 Flash (fallback), Supabase, Vercel.
**Try it:** Call **+1 (XXX) XXX-XXXX** — or trigger an outbound call at `https://<vercel-domain>/call-me`.
**Video:** YouTube URL.
**Repo:** `github.com/Ganeshvenkatesanofficial/sentry` (MIT LICENSE).
