// src/lib/universe/server.ts — serveur uniquement.
//
// Contexte d'univers d'un compte, garde des routes et service d'adhésion.
// Les routes Women existantes n'utilisent PAS ce fichier : leur
// comportement et leur contrat d'API restent inchangés.

import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { User } from "@/models/User";
import { UniverseMembership, type MembershipStatus } from "@/models/UniverseMembership";
import { UniverseProfile } from "@/models/UniverseProfile";
import {
  UNIVERSES,
  UNIVERSE_IDS,
  checkEligibility,
  type EligibilityResult,
  type UniverseId,
} from "./config";
import { fetchVerifiedBirthDate } from "./identity";

/* ------------------------------------------------------------------ */
/*  Lecture                                                            */
/* ------------------------------------------------------------------ */

interface UserFacts {
  _id: mongoose.Types.ObjectId;
  age?: number;
  banned?: boolean;
  hasCompletedProfile?: boolean;
  identityVerified?: boolean;
  stripeVerificationSessionId?: string | null;
  birthDate?: Date | null;
  birthDateSource?: "identity" | null;
}

async function loadFacts(userId: string): Promise<UserFacts | null> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return null;
  return (await User.findById(userId)
    .select("_id age banned hasCompletedProfile identityVerified stripeVerificationSessionId +birthDate +birthDateSource")
    .lean()) as UserFacts | null;
}

function verifiedBirthDate(u: UserFacts): Date | null {
  return u.birthDateSource === "identity" && u.birthDate ? new Date(u.birthDate) : null;
}

export interface UniverseState {
  id: UniverseId;
  name: string;
  signature: string;
  member: boolean;
  status: MembershipStatus | null;
  profileStatus: "draft" | "complete" | null;
  eligibility: Pick<EligibilityResult, "eligible" | "reason" | "eligibleFrom">;
}

/**
 * État de chaque univers pour un compte.
 * Women : adhésion implicite des membres historiques (profil complété).
 */
export async function getUniverseStates(userId: string): Promise<UniverseState[] | null> {
  await connectDB();
  const u = await loadFacts(userId);
  if (!u) return null;

  const [memberships, profiles] = await Promise.all([
    UniverseMembership.find({ userId: u._id }).select("universe status").lean(),
    UniverseProfile.find({ userId: u._id }).select("universe status").lean(),
  ]);

  return UNIVERSE_IDS.map((id) => {
    const cfg = UNIVERSES[id];
    const m = memberships.find((x) => x.universe === id);
    const p = profiles.find((x) => x.universe === id);
    const e = checkEligibility(id, { age: u.age, verifiedBirthDate: verifiedBirthDate(u) });

    if (id === "women") {
      const status: MembershipStatus | null = m?.status ?? (u.hasCompletedProfile ? "active" : null);
      return {
        id,
        name: cfg.name,
        signature: cfg.signature,
        member: status === "active" && !u.banned,
        status,
        profileStatus: u.hasCompletedProfile ? "complete" : "draft",
        eligibility: { eligible: e.eligible, reason: e.reason, eligibleFrom: e.eligibleFrom },
      };
    }

    return {
      id,
      name: cfg.name,
      signature: cfg.signature,
      member: m?.status === "active" && !u.banned && e.eligible,
      status: m?.status ?? null,
      profileStatus: p?.status ?? null,
      eligibility: { eligible: e.eligible, reason: e.reason, eligibleFrom: e.eligibleFrom },
    };
  });
}

/* ------------------------------------------------------------------ */
/*  Garde des routes d'un univers                                      */
/* ------------------------------------------------------------------ */

export type UniverseGuard =
  | { ok: true; userId: string; universe: UniverseId }
  | { ok: false; response: NextResponse };

const deny = (status: number, error: string, code: string): UniverseGuard => ({
  ok: false,
  response: NextResponse.json({ error, code }, { status }),
});

/**
 * À appeler en tête de chaque route d'un univers non historique (40+).
 * Vérifie : session, compte non banni, adhésion active, âge toujours éligible.
 */
export async function requireUniverseMember(
  universe: Exclude<UniverseId, "women">,
  options: { allowPaused?: boolean } = {}
): Promise<UniverseGuard> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return deny(401, "Non authentifiée", "unauthenticated");

  await connectDB();
  const u = await loadFacts(userId);
  if (!u) return deny(401, "Compte introuvable", "unauthenticated");
  if (u.banned) return deny(403, "Compte suspendu", "banned");

  const membership = await UniverseMembership.findOne({ userId: u._id, universe }).select("status").lean();
  const allowed = membership && (membership.status === "active" || (options.allowPaused && membership.status === "paused"));
  if (!allowed) {
    return deny(403, `Accès réservé aux membres de ${UNIVERSES[universe].name}`, "not_member");
  }

  const e = checkEligibility(universe, { age: u.age, verifiedBirthDate: verifiedBirthDate(u) });
  if (!e.eligible) return deny(403, "Conditions d'accès non remplies", e.reason);

  return { ok: true, userId: String(u._id), universe };
}

export { scoped } from "./scope";

/* ------------------------------------------------------------------ */
/*  Adhésion 40+                                                       */
/* ------------------------------------------------------------------ */

export type JoinResult =
  | { ok: true; status: MembershipStatus; created: boolean }
  | { ok: false; status: number; code: string; error: string; eligibleFrom?: Date | null };

const JOIN_ERRORS: Record<string, string> = {
  identity_required: "Vérifiez d'abord votre identité depuis votre compte.",
  not_configured: "L'adhésion à 40+ n'est pas encore ouverte.",
  birthdate_unverified: "Votre date de naissance n'a pas pu être lue sur votre vérification d'identité. Contactez-nous.",
  too_young: "SferaLuna 40+ est réservé aux personnes de 40 ans et plus.",
  suspended: "Votre accès à cet univers est suspendu.",
  banned: "Compte suspendu.",
};

/**
 * Rejoindre 40+ (ou y revenir après l'avoir quitté).
 * - exige une identité vérifiée ;
 * - lit la date de naissance sur la vérification Stripe si elle n'est pas
 *   encore connue, et l'enregistre (select: false) ;
 * - crée une adhésion active et un profil 40+ vide (brouillon, non visible).
 * Rien n'est copié depuis Women.
 */
export async function joinFortyPlus(userId: string): Promise<JoinResult> {
  const universe = "40plus" as const;
  await connectDB();
  const u = await loadFacts(userId);
  if (!u) return { ok: false, status: 401, code: "unauthenticated", error: "Non authentifiée" };
  if (u.banned) return { ok: false, status: 403, code: "banned", error: JOIN_ERRORS.banned };
  if (!u.identityVerified) {
    return { ok: false, status: 403, code: "identity_required", error: JOIN_ERRORS.identity_required };
  }

  let birthDate = verifiedBirthDate(u);
  if (!birthDate) {
    const lookup = await fetchVerifiedBirthDate(u.stripeVerificationSessionId);
    if (!lookup.ok) {
      const code = lookup.reason === "not_configured" ? "not_configured" : "birthdate_unverified";
      await createAuditLog({ userId, action: "universe.join_blocked", details: { universe, reason: lookup.reason } });
      return { ok: false, status: code === "not_configured" ? 503 : 422, code, error: JOIN_ERRORS[code] };
    }
    birthDate = lookup.birthDate;
    await User.updateOne(
      { _id: u._id },
      { $set: { birthDate, birthDateSource: "identity", birthDateVerifiedAt: new Date() } }
    );
  }

  const e = checkEligibility(universe, { verifiedBirthDate: birthDate });
  if (!e.eligible) {
    await createAuditLog({ userId, action: "universe.join_refused", details: { universe, reason: e.reason } });
    return { ok: false, status: 403, code: e.reason, error: JOIN_ERRORS[e.reason] ?? "Accès refusé", eligibleFrom: e.eligibleFrom };
  }

  const existing = await UniverseMembership.findOne({ userId: u._id, universe });
  if (existing?.status === "suspended") {
    return { ok: false, status: 403, code: "suspended", error: JOIN_ERRORS.suspended };
  }

  const now = new Date();
  let created = false;
  if (!existing) {
    await UniverseMembership.create({ userId: u._id, universe, status: "active", joinedAt: now, eligibilityCheckedAt: now });
    created = true;
  } else if (existing.status !== "active") {
    existing.status = "active";
    existing.leftAt = null;
    existing.pausedAt = null;
    existing.eligibilityCheckedAt = now;
    await existing.save();
  }

  await UniverseProfile.updateOne(
    { userId: u._id, universe },
    { $setOnInsert: { userId: u._id, universe, status: "draft", discoverable: false } },
    { upsert: true }
  );

  await createAuditLog({ userId, action: created ? "universe.joined" : "universe.rejoined", details: { universe } });
  return { ok: true, status: "active", created };
}

/** Mettre en pause / reprendre : le profil n'apparaît plus dans la découverte. */
export async function setFortyPlusPaused(userId: string, paused: boolean): Promise<JoinResult> {
  const universe = "40plus" as const;
  await connectDB();
  const _id = new mongoose.Types.ObjectId(userId);
  const m = await UniverseMembership.findOne({ userId: _id, universe });
  if (!m || (m.status !== "active" && m.status !== "paused")) {
    return { ok: false, status: 404, code: "not_member", error: "Vous n'êtes pas membre de cet univers." };
  }
  m.status = paused ? "paused" : "active";
  m.pausedAt = paused ? new Date() : null;
  await m.save();
  if (paused) await UniverseProfile.updateOne({ userId: _id, universe }, { $set: { discoverable: false } });
  await createAuditLog({ userId, action: paused ? "universe.paused" : "universe.resumed", details: { universe } });
  return { ok: true, status: m.status, created: false };
}

/**
 * Quitter 40+ : le profil 40+ est supprimé (droit à l'effacement limité à
 * cet univers). Le compte et l'univers Women ne sont pas touchés.
 */
export async function leaveFortyPlus(userId: string): Promise<JoinResult> {
  const universe = "40plus" as const;
  await connectDB();
  const _id = new mongoose.Types.ObjectId(userId);
  const m = await UniverseMembership.findOne({ userId: _id, universe });
  if (!m || m.status === "left") {
    return { ok: false, status: 404, code: "not_member", error: "Vous n'êtes pas membre de cet univers." };
  }
  if (m.status === "suspended") {
    return { ok: false, status: 403, code: "suspended", error: JOIN_ERRORS.suspended };
  }
  await UniverseProfile.deleteOne({ userId: _id, universe });
  m.status = "left";
  m.leftAt = new Date();
  m.pausedAt = null;
  await m.save();
  await createAuditLog({ userId, action: "universe.left", details: { universe, profileDeleted: true } });
  return { ok: true, status: "left", created: false };
}
