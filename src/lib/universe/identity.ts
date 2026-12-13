// src/lib/universe/identity.ts — serveur uniquement (clé Stripe).
import Stripe from "stripe";

/**
 * Lecture de la date de naissance vérifiée par Stripe Identity.
 *
 * Stripe ne donne pas accès à verified_outputs.dob avec la clé secrète
 * standard : il faut une clé restreinte disposant de l'accès aux résultats
 * de vérification sensibles. Variable dédiée : STRIPE_IDENTITY_RESTRICTED_KEY.
 * Sans elle, l'adhésion 40+ reste fermée (aucun âge déclaré n'est accepté).
 */
export type BirthDateLookup =
  | { ok: true; birthDate: Date }
  | { ok: false; reason: "not_configured" | "no_session" | "not_verified" | "no_dob" | "redacted" | "error" };

let client: Stripe | null = null;
function identityClient(): Stripe | null {
  const key = process.env.STRIPE_IDENTITY_RESTRICTED_KEY;
  if (!key) return null;
  if (!client) client = new Stripe(key);
  return client;
}

/** Convertit un dob Stripe en Date UTC, ou null s'il est incomplet / expurgé. */
export function dobToDate(dob: { year?: number | null; month?: number | null; day?: number | null } | null | undefined): Date | null | "redacted" {
  if (!dob || !dob.year || !dob.month || !dob.day) return null;
  // Une session expurgée renvoie { year: 1, month: 1, day: 1 }.
  if (dob.year < 1900) return "redacted";
  const d = new Date(Date.UTC(dob.year, dob.month - 1, dob.day));
  if (d.getUTCFullYear() !== dob.year || d.getUTCMonth() !== dob.month - 1 || d.getUTCDate() !== dob.day) return null;
  return d;
}

export async function fetchVerifiedBirthDate(sessionId: string | null | undefined): Promise<BirthDateLookup> {
  if (!sessionId) return { ok: false, reason: "no_session" };
  const stripe = identityClient();
  if (!stripe) return { ok: false, reason: "not_configured" };

  try {
    const session = await stripe.identity.verificationSessions.retrieve(sessionId, {
      expand: ["verified_outputs.dob"],
    });
    if (session.status !== "verified") return { ok: false, reason: "not_verified" };
    const parsed = dobToDate(session.verified_outputs?.dob ?? null);
    if (parsed === "redacted") return { ok: false, reason: "redacted" };
    if (!parsed) return { ok: false, reason: "no_dob" };
    return { ok: true, birthDate: parsed };
  } catch (error) {
    console.error("Lecture date de naissance Stripe Identity impossible :", (error as Error).message);
    return { ok: false, reason: "error" };
  }
}
