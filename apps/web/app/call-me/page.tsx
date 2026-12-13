"use client";

/**
 * Judge-callable page. Judge enters their phone → receives SMS code → verifies → Sentry calls them.
 * Satisfies the hackathon submission requirement for a dial-in/trigger-outbound mechanism, and
 * works around trial-account restrictions (outbound only to Twilio-verified numbers).
 */
import { useState } from "react";

type Step = "enter" | "verify" | "calling" | "done" | "error";

export default function CallMePage() {
  const [step, setStep] = useState<Step>("enter");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function startVerify() {
    setError(null);
    const res = await fetch("/api/twilio/verify/start", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ to: phone }),
    });
    if (!res.ok) { setError("couldn't send code"); setStep("error"); return; }
    setStep("verify");
  }

  async function confirmCode() {
    setError(null);
    const res = await fetch("/api/twilio/verify/check", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ to: phone, code }),
    });
    if (!res.ok) { setError("invalid code"); return; }
    const { verifiedToken } = await res.json();
    setToken(verifiedToken);
    await triggerCall(verifiedToken);
  }

  async function triggerCall(tok: string) {
    setStep("calling");
    const res = await fetch("/api/twilio/outbound", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ to: phone, verifiedToken: tok }),
    });
    if (!res.ok) { setError("call failed"); setStep("error"); return; }
    setStep("done");
  }

  return (
    <main style={{ maxWidth: 480, margin: "4rem auto", padding: "0 1rem", fontFamily: "system-ui" }}>
      <h1>Sentry — try it live</h1>
      <p>Enter your phone. We&apos;ll text a verification code, then Sentry will call you, playing the role of a scammer so you can hear how it engages.</p>

      {step === "enter" && (
        <>
          <input type="tel" placeholder="+15551234567" value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ width: "100%", padding: "0.75rem", fontSize: "1rem" }} />
          <button onClick={startVerify} disabled={!phone}
            style={{ marginTop: "1rem", padding: "0.75rem 1.5rem" }}>Send verification code</button>
        </>
      )}

      {step === "verify" && (
        <>
          <p>Code sent to {phone}. Enter the 6-digit code:</p>
          <input type="text" inputMode="numeric" maxLength={6} value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{ width: "100%", padding: "0.75rem", fontSize: "1.25rem", letterSpacing: "0.5rem" }} />
          <button onClick={confirmCode} disabled={code.length !== 6}
            style={{ marginTop: "1rem", padding: "0.75rem 1.5rem" }}>Verify & call me</button>
          {error && <p style={{ color: "red" }}>{error}</p>}
        </>
      )}

      {step === "calling" && <p>Dialing {phone}…</p>}
      {step === "done" && <p>Sentry should be calling now. Pick up!</p>}
      {step === "error" && (
        <>
          <p style={{ color: "red" }}>{error}</p>
          <button onClick={() => setStep("enter")}>Try again</button>
        </>
      )}
    </main>
  );
}
