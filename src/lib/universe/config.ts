/**
 * Univers SferaLuna — configuration centrale.
 *
 * Un compte SferaLuna (User) peut appartenir à plusieurs univers.
 * - "women" : l'univers historique. Ses données restent dans les collections
 *   existantes (User, Like, Match, Message…) et ses endpoints ne changent pas.
 * - "40plus" : univers web distinct. Ses données vivent dans des collections
 *   dédiées (UniverseMembership, UniverseProfile, Entitlement, puis les
 *   interactions 40+), jamais dans les collections Women.
 *
 * Ce fichier ne dépend ni de Mongoose ni de Next : il est importable partout
 * (serveur, client, tests).
 */

export const UNIVERSE_IDS = ["women", "40plus"] as const;
export type UniverseId = (typeof UNIVERSE_IDS)[number];

export const DEFAULT_UNIVERSE: UniverseId = "women";

export interface UniverseConfig {
  id: UniverseId;
  name: string;
  signature: string;
  /** Âge minimum, inclus. */
  minAge: number;
  /** Âge maximum, inclus (null = pas de limite). */
  maxAge: number | null;
  /** Préfixe des pages membres. */
  appPath: string;
  /** Préfixe de la page publique. */
  landingPath: string;
  /**
   * Source d'âge exigée pour l'éligibilité :
   * - "declared" : âge déclaré à l'inscription (règle historique Women) ;
   * - "verified" : date de naissance lue sur la vérification d'identité.
   */
  ageSource: "declared" | "verified";
}

export const UNIVERSES: Record<UniverseId, UniverseConfig> = {
  women: {
    id: "women",
    name: "SferaLuna Women",
    signature: "Entre femmes, des liens qui comptent.",
    minAge: 18,
    maxAge: null,
    appPath: "/mon-compte",
    landingPath: "/women",
    ageSource: "declared",
  },
  "40plus": {
    id: "40plus",
    name: "SferaLuna 40+",
    signature: "Après 40 ans, tout reste à vivre.",
    minAge: 40,
    maxAge: null,
    appPath: "/40plus/app",
    landingPath: "/40plus",
    ageSource: "verified",
  },
};

/** Âge minimum Women, partagé par les validations front, API et Mongoose. */
export const WOMEN_MIN_AGE = UNIVERSES.women.minAge;
export const WOMEN_MIN_AGE_MESSAGE = `Vous devez avoir au moins ${WOMEN_MIN_AGE} ans`;

export const FORTY_PLUS_MIN_AGE = UNIVERSES["40plus"].minAge;

export function isUniverseId(value: unknown): value is UniverseId {
  return typeof value === "string" && (UNIVERSE_IDS as readonly string[]).includes(value);
}

/**
 * Âge révolu à une date donnée, calculé sur les composantes UTC
 * (les dates de naissance sont stockées à minuit UTC).
 */
export function ageOn(birthDate: Date, on: Date = new Date()): number {
  let age = on.getUTCFullYear() - birthDate.getUTCFullYear();
  const beforeBirthday =
    on.getUTCMonth() < birthDate.getUTCMonth() ||
    (on.getUTCMonth() === birthDate.getUTCMonth() && on.getUTCDate() < birthDate.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export type EligibilityReason =
  | "ok"
  | "too_young"
  | "too_old"
  | "birthdate_unverified"
  | "age_missing";

export interface EligibilityInput {
  /** Âge déclaré (Women). */
  age?: number | null;
  /** Date de naissance vérifiée par la vérification d'identité. */
  verifiedBirthDate?: Date | null;
}

export interface EligibilityResult {
  eligible: boolean;
  reason: EligibilityReason;
  age: number | null;
  /** Date à laquelle la personne deviendra éligible (trop jeune + date connue). */
  eligibleFrom: Date | null;
}

/**
 * Éligibilité d'une personne à un univers.
 * Recalculée à chaque appel : aucun âge n'est figé en base pour 40+.
 */
export function checkEligibility(
  universe: UniverseId,
  input: EligibilityInput,
  now: Date = new Date()
): EligibilityResult {
  const cfg = UNIVERSES[universe];

  let age: number | null = null;
  if (cfg.ageSource === "verified") {
    if (!input.verifiedBirthDate) {
      return { eligible: false, reason: "birthdate_unverified", age: null, eligibleFrom: null };
    }
    age = ageOn(input.verifiedBirthDate, now);
  } else {
    if (input.verifiedBirthDate) age = ageOn(input.verifiedBirthDate, now);
    else if (typeof input.age === "number" && Number.isFinite(input.age)) age = input.age;
    if (age === null) {
      return { eligible: false, reason: "age_missing", age: null, eligibleFrom: null };
    }
  }

  if (age < cfg.minAge) {
    const eligibleFrom = input.verifiedBirthDate
      ? new Date(
          Date.UTC(
            input.verifiedBirthDate.getUTCFullYear() + cfg.minAge,
            input.verifiedBirthDate.getUTCMonth(),
            input.verifiedBirthDate.getUTCDate()
          )
        )
      : null;
    return { eligible: false, reason: "too_young", age, eligibleFrom };
  }
  if (cfg.maxAge !== null && age > cfg.maxAge) {
    return { eligible: false, reason: "too_old", age, eligibleFrom: null };
  }
  return { eligible: true, reason: "ok", age, eligibleFrom: null };
}
