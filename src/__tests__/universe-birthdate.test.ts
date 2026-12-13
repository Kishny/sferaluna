// src/__tests__/universe-birthdate.test.ts
//
// Enregistrement de la date de naissance vérifiée depuis le webhook Stripe
// Identity : jamais bloquant, jamais de date dans les logs.

import { describe, it, expect, vi, beforeEach } from "vitest";
import mongoose from "mongoose";

const fetchVerifiedBirthDate = vi.hoisted(() => vi.fn());
const createAuditLog = vi.hoisted(() => vi.fn());
const userMocks = vi.hoisted(() => ({ updateOne: vi.fn() }));

vi.mock("@/lib/universe/identity", () => ({ fetchVerifiedBirthDate }));
vi.mock("@/lib/audit", () => ({ createAuditLog }));
vi.mock("@/models/User", () => ({ User: userMocks }));

import { recordVerifiedBirthDate } from "@/lib/universe/birthdate";

const USER_ID = new mongoose.Types.ObjectId().toString();
const DOB = new Date(Date.UTC(1979, 3, 2));

beforeEach(() => {
  vi.clearAllMocks();
  userMocks.updateOne.mockResolvedValue({});
});

describe("recordVerifiedBirthDate", () => {
  it("enregistre la date lue sur la session vérifiée", async () => {
    fetchVerifiedBirthDate.mockResolvedValue({ ok: true, birthDate: DOB });
    expect(await recordVerifiedBirthDate(USER_ID, "vs_1")).toBe("stored");
    expect(fetchVerifiedBirthDate).toHaveBeenCalledWith("vs_1");
    expect(userMocks.updateOne).toHaveBeenCalledWith(
      { _id: USER_ID },
      { $set: expect.objectContaining({ birthDate: DOB, birthDateSource: "identity" }) }
    );
  });

  it("n'écrit pas la date dans le journal d'audit", async () => {
    fetchVerifiedBirthDate.mockResolvedValue({ ok: true, birthDate: DOB });
    await recordVerifiedBirthDate(USER_ID, "vs_1");
    expect(JSON.stringify(createAuditLog.mock.calls)).not.toContain("1979");
  });

  it("ne fait rien sans clé configurée", async () => {
    fetchVerifiedBirthDate.mockResolvedValue({ ok: false, reason: "not_configured" });
    expect(await recordVerifiedBirthDate(USER_ID, "vs_1")).toBe("skipped");
    expect(userMocks.updateOne).not.toHaveBeenCalled();
    expect(createAuditLog).not.toHaveBeenCalled();
  });

  it("journalise une date illisible sans écrire", async () => {
    fetchVerifiedBirthDate.mockResolvedValue({ ok: false, reason: "no_dob" });
    expect(await recordVerifiedBirthDate(USER_ID, "vs_1")).toBe("failed");
    expect(userMocks.updateOne).not.toHaveBeenCalled();
    expect(createAuditLog).toHaveBeenCalledWith(expect.objectContaining({ action: "identity.birthdate_unavailable" }));
  });

  it("ne lève jamais d'erreur, même si la base échoue", async () => {
    fetchVerifiedBirthDate.mockResolvedValue({ ok: true, birthDate: DOB });
    userMocks.updateOne.mockRejectedValue(new Error("Mongo indisponible"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(recordVerifiedBirthDate(USER_ID, "vs_1")).resolves.toBe("failed");
  });

  it("ignore un identifiant de compte invalide", async () => {
    expect(await recordVerifiedBirthDate("pas-un-id", "vs_1")).toBe("skipped");
    expect(fetchVerifiedBirthDate).not.toHaveBeenCalled();
  });
});
