// src/__tests__/universe-config.test.ts
//
// Règles d'éligibilité des univers (âge minimum Women, 40+ sur date de
// naissance vérifiée), lecture du dob Stripe et filtre d'univers.

import { describe, it, expect } from "vitest";
import {
  UNIVERSES,
  WOMEN_MIN_AGE,
  ageOn,
  checkEligibility,
  isUniverseId,
} from "@/lib/universe/config";
import { scoped } from "@/lib/universe/scope";
import { dobToDate } from "@/lib/universe/identity";

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const NOW = utc(2026, 12, 12);

describe("configuration des univers", () => {
  it("Women est ouvert dès 18 ans, 40+ dès 40 ans", () => {
    expect(WOMEN_MIN_AGE).toBe(18);
    expect(UNIVERSES.women.minAge).toBe(18);
    expect(UNIVERSES["40plus"].minAge).toBe(40);
    expect(UNIVERSES["40plus"].ageSource).toBe("verified");
  });

  it("reconnaît les identifiants d'univers", () => {
    expect(isUniverseId("women")).toBe(true);
    expect(isUniverseId("40plus")).toBe(true);
    expect(isUniverseId("men")).toBe(false);
    expect(isUniverseId(undefined)).toBe(false);
  });
});

describe("ageOn", () => {
  it("compte l'âge révolu, anniversaire inclus", () => {
    expect(ageOn(utc(1986, 12, 12), NOW)).toBe(40);
    expect(ageOn(utc(1986, 12, 13), NOW)).toBe(39);
    expect(ageOn(utc(1980, 1, 1), NOW)).toBe(46);
  });

  it("gère le 29 février", () => {
    expect(ageOn(utc(1984, 2, 29), utc(2024, 2, 28))).toBe(39);
    expect(ageOn(utc(1984, 2, 29), utc(2024, 2, 29))).toBe(40);
  });
});

describe("checkEligibility — Women", () => {
  it("accepte 18 ans déclarés", () => {
    expect(checkEligibility("women", { age: 18 }, NOW)).toMatchObject({ eligible: true, reason: "ok" });
  });

  it("refuse 17 ans déclarés", () => {
    expect(checkEligibility("women", { age: 17 }, NOW)).toMatchObject({ eligible: false, reason: "too_young" });
  });

  it("signale un âge manquant", () => {
    expect(checkEligibility("women", {}, NOW).reason).toBe("age_missing");
  });

  it("accepte toujours les membres historiques de 28 ans et plus", () => {
    expect(checkEligibility("women", { age: 28 }, NOW).eligible).toBe(true);
    expect(checkEligibility("women", { age: 74 }, NOW).eligible).toBe(true);
  });
});

describe("checkEligibility — 40+", () => {
  it("n'accepte jamais un âge seulement déclaré", () => {
    expect(checkEligibility("40plus", { age: 55 }, NOW)).toMatchObject({
      eligible: false,
      reason: "birthdate_unverified",
    });
  });

  it("refuse 39 ans vérifiés et donne la date d'ouverture", () => {
    const r = checkEligibility("40plus", { verifiedBirthDate: utc(1987, 3, 4) }, NOW);
    expect(r).toMatchObject({ eligible: false, reason: "too_young", age: 39 });
    expect(r.eligibleFrom?.toISOString()).toBe("2027-03-04T00:00:00.000Z");
  });

  it("accepte le jour des 40 ans", () => {
    expect(checkEligibility("40plus", { verifiedBirthDate: utc(1986, 12, 12) }, NOW).eligible).toBe(true);
  });

  it("refuse la veille des 40 ans", () => {
    expect(checkEligibility("40plus", { verifiedBirthDate: utc(1986, 12, 13) }, NOW).eligible).toBe(false);
  });

  it("n'a pas de limite d'âge supérieure", () => {
    expect(checkEligibility("40plus", { verifiedBirthDate: utc(1931, 5, 1) }, NOW).eligible).toBe(true);
  });

  it("la date vérifiée l'emporte sur un âge déclaré contradictoire", () => {
    expect(checkEligibility("40plus", { age: 45, verifiedBirthDate: utc(1990, 1, 1) }, NOW).eligible).toBe(false);
  });
});

describe("dobToDate (Stripe Identity)", () => {
  it("convertit un dob complet en date UTC", () => {
    expect((dobToDate({ year: 1980, month: 6, day: 15 }) as Date).toISOString()).toBe("1980-06-15T00:00:00.000Z");
  });

  it("repère une session expurgée", () => {
    expect(dobToDate({ year: 1, month: 1, day: 1 })).toBe("redacted");
  });

  it("rejette un dob incomplet ou impossible", () => {
    expect(dobToDate(null)).toBeNull();
    expect(dobToDate({ year: 1980, month: null, day: 2 })).toBeNull();
    expect(dobToDate({ year: 1981, month: 2, day: 29 })).toBeNull();
  });
});

describe("scoped", () => {
  it("impose l'univers dans le filtre", () => {
    expect(scoped("40plus", { userId: "a" })).toEqual({ userId: "a", universe: "40plus" });
  });

  it("refuse un filtre qui vise un autre univers", () => {
    expect(() => scoped("40plus", { universe: "women" })).toThrow(/incohérent/);
  });
});
