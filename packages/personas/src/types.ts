/** Shared persona types. */
export type ScamType =
  | "bank_impersonation" | "job_scam" | "grandchild_in_trouble"
  | "tech_support" | "crypto" | "immigration" | "tax_scare"
  | "delivery" | "romance" | "unknown";

export type PersonaKey = Exclude<ScamType, "unknown">;

export type Persona = {
  key: PersonaKey;
  label: string;
  voice: string;              // Deepgram Aura voice id
  systemPrompt: string;
  openingLines: string[];
};
