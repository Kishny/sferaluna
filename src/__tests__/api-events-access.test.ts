// src/__tests__/api-events-access.test.ts
//
// Inscription aux événements LunaGather réservée aux formules qui incluent
// les événements (Essentiel, Premium, Elite). Désinscription toujours possible.

import { describe, it, expect, vi, beforeEach } from "vitest";
import mongoose from "mongoose";
import type { NextRequest } from "next/server";

const { getServerSession } = vi.hoisted(() => ({ getServerSession: vi.fn() }));
const userMocks = vi.hoisted(() => ({ findOne: vi.fn() }));
const eventMocks = vi.hoisted(() => ({ findById: vi.fn() }));

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("@/lib/db", () => ({ connectDB: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/models/User", () => ({ User: userMocks }));
vi.mock("@/models/LunaEvent", () => ({ LunaEvent: eventMocks }));

import { POST } from "@/app/api/events/[id]/route";
import { canJoinEvents } from "@/lib/events-access";

const userId = new mongoose.Types.ObjectId();
const eventId = new mongoose.Types.ObjectId().toString();

function userQuery(user: Record<string, unknown>) {
  const chain = { select: () => chain, lean: () => Promise.resolve(user) };
  return chain;
}

function event(attendees: mongoose.Types.ObjectId[] = []) {
  return { attendees, maxAttendees: 10, save: vi.fn().mockResolvedValue(undefined) };
}

const call = () => POST({} as NextRequest, { params: Promise.resolve({ id: eventId }) });

beforeEach(() => {
  vi.clearAllMocks();
  getServerSession.mockResolvedValue({ user: { email: "membre@example.com" } });
});

describe("canJoinEvents", () => {
  it("suit la configuration des formules", () => {
    expect(canJoinEvents({ plan: "free", isPremium: false })).toBe(false);
    expect(canJoinEvents({ plan: "essential-monthly", isPremium: true })).toBe(true);
    expect(canJoinEvents({ plan: "premium-monthly", isPremium: true })).toBe(true);
    expect(canJoinEvents({ plan: "elite-monthly", isPremium: true })).toBe(true);
  });

  it("refuse un abonnement inactif et laisse l'accès aux admins", () => {
    expect(canJoinEvents({ plan: "premium-monthly", isPremium: false })).toBe(false);
    expect(canJoinEvents({ plan: "free", isPremium: false, role: "admin" })).toBe(true);
  });
});

describe("POST /api/events/[id]", () => {
  it("refuse l'inscription d'une membre gratuite (403, sans enregistrer)", async () => {
    userMocks.findOne.mockReturnValue(userQuery({ _id: userId, plan: "free", isPremium: false }));
    const ev = event();
    eventMocks.findById.mockResolvedValue(ev);

    const res = await call();
    expect(res.status).toBe(403);
    expect((await res.json()).code).toBe("EVENTS_PLAN_REQUIRED");
    expect(ev.save).not.toHaveBeenCalled();
    expect(ev.attendees).toHaveLength(0);
  });

  it("inscrit une membre Essentiel", async () => {
    userMocks.findOne.mockReturnValue(userQuery({ _id: userId, plan: "essential-monthly", isPremium: true }));
    const ev = event();
    eventMocks.findById.mockResolvedValue(ev);

    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ success: true, registered: true, attendeeCount: 1 });
  });

  it("laisse une ancienne abonnée se désinscrire", async () => {
    userMocks.findOne.mockReturnValue(userQuery({ _id: userId, plan: "free", isPremium: false }));
    const ev = event([userId]);
    eventMocks.findById.mockResolvedValue(ev);

    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ success: true, registered: false, attendeeCount: 0 });
  });
});
