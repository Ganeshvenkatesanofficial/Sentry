/** Pure mapping from ScamType to the Persona Sentry adopts. */
import type { Persona, PersonaKey, ScamType } from "./types.js";
import { bankImpersonation } from "./personas/bank_impersonation.js";
import { jobScam } from "./personas/job_scam.js";

const PERSONAS: Partial<Record<PersonaKey, Persona>> = {
  bank_impersonation: bankImpersonation,
  job_scam: jobScam,
};

export function routePersona(scam: ScamType): Persona {
  if (scam === "unknown") return bankImpersonation; // safest default
  return PERSONAS[scam] ?? bankImpersonation;
}
