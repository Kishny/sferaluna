// src/lib/universe/birthdate.ts — serveur uniquement.
//
// Enregistre la date de naissance vérifiée par Stripe Identity sur le compte.
// Appelé par le webhook identity.verification_session.verified : Stripe ne
// rend la date de naissance lisible (clé restreinte « Recent Detailed
// Verification Results ») que pendant 48 h après la vérification.
//
// Ne lève jamais d'erreur : un échec ici ne doit pas faire échouer le webhook
// ni la vérification d'identité Women. La date de naissance n'est jamais
// écrite dans les logs.

import mongoose from "mongoose";

import { createAuditLog } from "@/lib/audit";
import { User } from "@/models/User";
import { fetchVerifiedBirthDate } from "./identity";

export type RecordBirthDateResult = "stored" | "skipped" | "failed";

export async function recordVerifiedBirthDate(
  userId: string,
  verificationSessionId: string
): Promise<RecordBirthDateResult> {
  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) return "skipped";

    const lookup = await fetchVerifiedBirthDate(verificationSessionId);
    if (!lookup.ok) {
      if (lookup.reason !== "not_configured") {
        await createAuditLog({
          userId,
          action: "identity.birthdate_unavailable",
          details: { reason: lookup.reason },
        });
      }
      return lookup.reason === "not_configured" ? "skipped" : "failed";
    }

    await User.updateOne(
      { _id: userId },
      {
        $set: {
          birthDate: lookup.birthDate,
          birthDateSource: "identity",
          birthDateVerifiedAt: new Date(),
        },
      }
    );
    await createAuditLog({ userId, action: "identity.birthdate_stored", details: { source: "webhook" } });
    return "stored";
  } catch (error) {
    console.error("Enregistrement date de naissance impossible :", (error as Error).message);
    return "failed";
  }
}
