// src/__tests__/universe-membership.test.ts
//
// Adhésion à SferaLuna 40+ et cloisonnement entre univers.
// Session NextAuth, MongoDB, modèles et Stripe Identity sont simulés :
// on teste la logique de lib/universe/server.ts et des routes dédiées.

import { describe, it, expect, vi, beforeEach } from "vitest";
import mongoose from "mongoose";

const { getServerSession } = vi.hoisted(() => ({ getServerSession: vi.fn() }));
const fetchVerifiedBirthDate = vi.hoisted(() => vi.fn());
const createAuditLog = vi.hoisted(() => vi.fn());

const userMocks = vi.hoisted(() => ({ findById: vi.fn(), updateOne: vi.fn() }));
const membershipMocks = vi.hoisted(() => ({ find: vi.fn(), findOne: vi.fn(), create: vi.fn() }));
const profileMocks = vi.hoisted(() => ({ find: vi.fn(), updateOne: vi.fn(), deleteOne: vi.fn() }));

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("@/lib/db", () => ({ connectDB: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/audit", () => ({ createAuditLog }));
vi.mock("@/lib/universe/identity", () => ({ fetchVerifiedBirthDate }));
vi.mock("@/models/User", () => ({ User: userMocks }));
vi.mock("@/models/UniverseMembership", () => ({ UniverseMembership: membershipMocks }));
vi.mock("@/models/UniverseProfile", () => ({ UniverseProfile: profileMocks }));

import { joinFortyPlus, leaveFortyPlus, requireUniverseMember, getUniverseStates } from "@/lib/universe/server";
import { GET as getUniverses } from "@/app/api/universes/route";
import { POST as joinRoute, DELETE as leaveRoute } from "@/app/api/40plus/membership/route";

/** Requête Mongoose simulée : attendable, avec .select() et .lean(). */
function q<T>(value: T) {
  const p = Promise.resolve(value) as Promise<T> & { select: () => ReturnType<typeof q<T>>; lean: () => Promise<T> };
  p.select = () => q(value);
  p.lean = () => Promise.resolve(value);
  return p;
}

const USER_ID = new mongoose.Types.ObjectId().toString();
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

function womenMember(overrides: Record<string, unknown> = {}) {
  return {
    _id: new mongoose.Types.ObjectId(USER_ID),
    age: 46,
    banned: false,
    hasCompletedProfile: true,
    identityVerified: true,
    stripeVerificationSessionId: "vs_test",
    ...overrides,
  };
}

function membershipDoc(status: string) {
  return { status, leftAt: null, pausedAt: null, eligibilityCheckedAt: null, save: vi.fn().mockResolvedValue(undefined) };
}

beforeEach(() => {
  vi.clearAllMocks();
  getServerSession.mockResolvedValue({ user: { id: USER_ID } });
  userMocks.updateOne.mockResolvedValue({});
  membershipMocks.find.mockReturnValue(q([]));
  membershipMocks.findOne.mockReturnValue(q(null));
  membershipMocks.create.mockResolvedValue({});
  profileMocks.find.mockReturnValue(q([]));
  profileMocks.updateOne.mockResolvedValue({});
  profileMocks.deleteOne.mockResolvedValue({});
});

describe("joinFortyPlus", () => {
  it("exige une identité vérifiée", async () => {
    userMocks.findById.mockReturnValue(q(womenMember({ identityVerified: false })));
    const r = await joinFortyPlus(USER_ID);
    expect(r).toMatchObject({ ok: false, status: 403, code: "identity_required" });
    expect(fetchVerifiedBirthDate).not.toHaveBeenCalled();
    expect(membershipMocks.create).not.toHaveBeenCalled();
  });

  it("reste fermé sans clé Stripe Identity, même avec un âge déclaré de 46 ans", async () => {
    userMocks.findById.mockReturnValue(q(womenMember()));
    fetchVerifiedBirthDate.mockResolvedValue({ ok: false, reason: "not_configured" });
    const r = await joinFortyPlus(USER_ID);
    expect(r).toMatchObject({ ok: false, status: 503, code: "not_configured" });
    expect(membershipMocks.create).not.toHaveBeenCalled();
  });

  it("refuse 39 ans vérifiés et n'enregistre aucune adhésion", async () => {
    userMocks.findById.mockReturnValue(q(womenMember()));
    fetchVerifiedBirthDate.mockResolvedValue({ ok: true, birthDate: utc(new Date().getUTCFullYear() - 39, 12, 31) });
    const r = await joinFortyPlus(USER_ID);
    expect(r).toMatchObject({ ok: false, status: 403, code: "too_young" });
    expect(membershipMocks.create).not.toHaveBeenCalled();
    expect(profileMocks.updateOne).not.toHaveBeenCalled();
  });

  it("une membre Women de 46 ans rejoint 40+ avec un profil vide, sans copie", async () => {
    userMocks.findById.mockReturnValue(q(womenMember()));
    fetchVerifiedBirthDate.mockResolvedValue({ ok: true, birthDate: utc(1980, 5, 10) });

    const r = await joinFortyPlus(USER_ID);

    expect(r).toEqual({ ok: true, status: "active", created: true });
    expect(userMocks.updateOne).toHaveBeenCalledWith(
      expect.anything(),
      { $set: expect.objectContaining({ birthDate: utc(1980, 5, 10), birthDateSource: "identity" }) }
    );
    expect(membershipMocks.create).toHaveBeenCalledWith(expect.objectContaining({ universe: "40plus", status: "active" }));

    const [filter, update, options] = profileMocks.updateOne.mock.calls[0];
    expect(filter).toMatchObject({ universe: "40plus" });
    expect(options).toEqual({ upsert: true });
    // Seuls des champs neutres : ni pseudo, ni bio, ni photos, ni orientation de Women.
    expect(Object.keys(update.$setOnInsert).sort()).toEqual(["discoverable", "status", "universe", "userId"]);
    expect(update.$setOnInsert).toMatchObject({ status: "draft", discoverable: false });
  });

  it("refuse un compte suspendu dans 40+", async () => {
    userMocks.findById.mockReturnValue(q(womenMember({ birthDate: utc(1980, 1, 1), birthDateSource: "identity" })));
    membershipMocks.findOne.mockReturnValue(q(membershipDoc("suspended")));
    const r = await joinFortyPlus(USER_ID);
    expect(r).toMatchObject({ ok: false, code: "suspended" });
  });

  it("refuse un compte banni", async () => {
    userMocks.findById.mockReturnValue(q(womenMember({ banned: true })));
    expect(await joinFortyPlus(USER_ID)).toMatchObject({ ok: false, code: "banned" });
  });
});

describe("requireUniverseMember — cloisonnement", () => {
  it("une membre Women seule n'entre pas dans 40+", async () => {
    userMocks.findById.mockReturnValue(q(womenMember()));
    membershipMocks.findOne.mockReturnValue(q(null));
    const g = await requireUniverseMember("40plus");
    expect(g.ok).toBe(false);
    if (!g.ok) {
      expect(g.response.status).toBe(403);
      expect((await g.response.json()).code).toBe("not_member");
    }
  });

  it("une adhésion en pause ne donne pas accès", async () => {
    userMocks.findById.mockReturnValue(q(womenMember({ birthDate: utc(1980, 1, 1), birthDateSource: "identity" })));
    membershipMocks.findOne.mockReturnValue(q({ status: "paused" }));
    const g = await requireUniverseMember("40plus");
    expect(g.ok).toBe(false);
  });

  it("une adhésion active sans date vérifiée est refusée", async () => {
    userMocks.findById.mockReturnValue(q(womenMember()));
    membershipMocks.findOne.mockReturnValue(q({ status: "active" }));
    const g = await requireUniverseMember("40plus");
    expect(g.ok).toBe(false);
    if (!g.ok) expect((await g.response.json()).code).toBe("birthdate_unverified");
  });

  it("une membre active et éligible passe", async () => {
    userMocks.findById.mockReturnValue(q(womenMember({ birthDate: utc(1980, 1, 1), birthDateSource: "identity" })));
    membershipMocks.findOne.mockReturnValue(q({ status: "active" }));
    expect(await requireUniverseMember("40plus")).toEqual({ ok: true, userId: USER_ID, universe: "40plus" });
  });

  it("refuse sans session", async () => {
    getServerSession.mockResolvedValue(null);
    const g = await requireUniverseMember("40plus");
    expect(g.ok).toBe(false);
    if (!g.ok) expect(g.response.status).toBe(401);
  });
});

describe("leaveFortyPlus", () => {
  it("supprime le profil 40+ sans toucher au compte Women", async () => {
    const doc = membershipDoc("active");
    membershipMocks.findOne.mockReturnValue(q(doc));
    const r = await leaveFortyPlus(USER_ID);
    expect(r).toMatchObject({ ok: true, status: "left" });
    expect(profileMocks.deleteOne).toHaveBeenCalledWith(expect.objectContaining({ universe: "40plus" }));
    expect(doc.status).toBe("left");
    expect(userMocks.updateOne).not.toHaveBeenCalled();
  });
});

describe("getUniverseStates", () => {
  it("une membre historique est membre de Women sans document d'adhésion", async () => {
    userMocks.findById.mockReturnValue(q(womenMember()));
    const states = await getUniverseStates(USER_ID);
    const women = states?.find((s) => s.id === "women");
    const forty = states?.find((s) => s.id === "40plus");
    expect(women).toMatchObject({ member: true, status: "active" });
    expect(forty).toMatchObject({ member: false, status: null });
  });
});

describe("routes dédiées", () => {
  it("GET /api/universes exige une session", async () => {
    getServerSession.mockResolvedValue(null);
    expect((await getUniverses()).status).toBe(401);
  });

  it("POST /api/40plus/membership exige une session", async () => {
    getServerSession.mockResolvedValue(null);
    expect((await joinRoute()).status).toBe(401);
  });

  it("DELETE /api/40plus/membership renvoie 404 hors adhésion", async () => {
    membershipMocks.findOne.mockReturnValue(q(null));
    expect((await leaveRoute()).status).toBe(404);
  });
});
