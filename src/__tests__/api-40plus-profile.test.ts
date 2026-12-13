// src/__tests__/api-40plus-profile.test.ts
//
// Route /api/40plus/profile : accès réservé aux membres 40+, consentement
// obligatoire pour les données sensibles, retrait du consentement,
// complétion du profil et pseudonyme unique dans l'univers.

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const requireUniverseMember = vi.hoisted(() => vi.fn());
const profileMocks = vi.hoisted(() => ({ findOne: vi.fn(), exists: vi.fn() }));
const createAuditLog = vi.hoisted(() => vi.fn());

vi.mock("@/lib/universe/server", async () => {
  const scope = await import("@/lib/universe/scope");
  return { requireUniverseMember, scoped: scope.scoped };
});
vi.mock("@/models/UniverseProfile", () => ({ UniverseProfile: profileMocks }));
vi.mock("@/lib/audit", () => ({ createAuditLog }));

import { GET, PUT } from "@/app/api/40plus/profile/route";

const USER = "6a40f6ae107d26eef01394da";

/** Document Mongoose simulé, avec set() et save(). */
function profileDoc(overrides: Record<string, unknown> = {}) {
  const doc: Record<string, unknown> & { set: (k: string, v: unknown) => void; save: ReturnType<typeof vi.fn> } = {
    userId: USER,
    universe: "40plus",
    status: "draft",
    discoverable: false,
    pseudonyme: "",
    bio: "",
    departement: "",
    rayon: "departement",
    genderVisible: false,
    orientationVisible: false,
    situationVisible: false,
    relationshipStructureVisible: false,
    sensitiveDataConsentAt: null,
    intentions: [],
    seekingGenders: [],
    searchAgeMin: 40,
    searchAgeMax: 99,
    limites: [],
    activites: [],
    sorties: [],
    disponibilites: [],
    rythmeCommunication: "",
    valeurs: [],
    interets: [],
    contactPolicy: "affinites_mutuelles",
    completedAt: null,
    ...overrides,
    set(k: string, v: unknown) {
      (doc as Record<string, unknown>)[k] = v;
    },
    save: vi.fn().mockResolvedValue(undefined),
  };
  return doc;
}

const put = (body: unknown) =>
  PUT({ json: async () => body } as unknown as NextRequest);

beforeEach(() => {
  vi.clearAllMocks();
  requireUniverseMember.mockResolvedValue({ ok: true, userId: USER, universe: "40plus" });
  profileMocks.exists.mockResolvedValue(null);
});

describe("/api/40plus/profile", () => {
  it("refuse une personne qui n'est pas membre de 40+", async () => {
    requireUniverseMember.mockResolvedValue({ ok: false, response: NextResponse.json({ code: "not_member" }, { status: 403 }) });
    expect((await GET()).status).toBe(403);
    expect((await put({ bio: "x" })).status).toBe(403);
    expect(profileMocks.findOne).not.toHaveBeenCalled();
  });

  it("cherche toujours le profil dans l'univers 40+", async () => {
    profileMocks.findOne.mockResolvedValue(profileDoc());
    await GET();
    expect(profileMocks.findOne).toHaveBeenCalledWith({ userId: USER, universe: "40plus" });
  });

  it("refuse une orientation sans consentement", async () => {
    const doc = profileDoc();
    profileMocks.findOne.mockResolvedValue(doc);
    const res = await put({ orientation: "lesbienne", orientationVisible: true });
    expect(res.status).toBe(400);
    expect((await res.json()).field).toBe("sensitiveDataConsent");
    expect(doc.save).not.toHaveBeenCalled();
  });

  it("enregistre l'orientation avec consentement", async () => {
    const doc = profileDoc();
    profileMocks.findOne.mockResolvedValue(doc);
    const res = await put({ orientation: "gay", orientationVisible: false, sensitiveDataConsent: true });
    expect(res.status).toBe(200);
    expect(doc.orientation).toBe("gay");
    expect(doc.sensitiveDataConsentAt).toBeInstanceOf(Date);
  });

  it("efface les données sensibles quand le consentement est retiré", async () => {
    const doc = profileDoc({ gender: "homme", genderVisible: true, situation: "veuve", sensitiveDataConsentAt: new Date() });
    profileMocks.findOne.mockResolvedValue(doc);
    const res = await put({ sensitiveDataConsent: false });
    expect(res.status).toBe(200);
    expect(doc.gender).toBeUndefined();
    expect(doc.situation).toBeUndefined();
    expect(doc.genderVisible).toBe(false);
    expect(doc.sensitiveDataConsentAt).toBeNull();
  });

  it("refuse une valeur hors liste", async () => {
    profileMocks.findOne.mockResolvedValue(profileDoc());
    expect((await put({ intentions: ["aventure-secrete"] })).status).toBe(400);
  });

  it("refuse des champs inconnus", async () => {
    profileMocks.findOne.mockResolvedValue(profileDoc());
    expect((await put({ userId: "autre", universe: "women" })).status).toBe(400);
  });

  it("ne termine pas un profil incomplet", async () => {
    const doc = profileDoc({ pseudonyme: "Hélène" });
    profileMocks.findOne.mockResolvedValue(doc);
    const res = await put({ complete: true });
    expect(res.status).toBe(400);
    expect((await res.json()).missing).toEqual(["departement", "intentions", "seekingGenders"]);
    expect(doc.status).toBe("draft");
  });

  it("termine un profil complet et applique la visibilité choisie", async () => {
    const doc = profileDoc({ pseudonyme: "Hélène", departement: "37", intentions: ["serieuse"], seekingGenders: ["hommes"] });
    profileMocks.findOne.mockResolvedValue(doc);
    const res = await put({ complete: true, discoverable: true, contactPolicy: "compatibles" });
    expect(res.status).toBe(200);
    expect(doc.status).toBe("complete");
    expect(doc.discoverable).toBe(true);
    expect(createAuditLog).toHaveBeenCalledWith(expect.objectContaining({ action: "universe.profile_completed" }));
  });

  it("refuse un pseudonyme déjà pris dans 40+", async () => {
    profileMocks.findOne.mockResolvedValue(profileDoc({ pseudonyme: "Ancien" }));
    profileMocks.exists.mockResolvedValue({ _id: "x" });
    const res = await put({ pseudonyme: "Nouveau" });
    expect(res.status).toBe(409);
    expect(profileMocks.exists).toHaveBeenCalledWith(expect.objectContaining({ universe: "40plus" }));
  });
});
