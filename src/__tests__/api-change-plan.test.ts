// src/__tests__/api-change-plan.test.ts
//
// POST /api/stripe/change-plan : changement de formule sur l'abonnement
// Stripe existant (jamais un second abonnement), avec prorata.
// Stripe, MongoDB et NextAuth sont simulés.

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

const { getServerSession } = vi.hoisted(() => ({ getServerSession: vi.fn() }));
const userMocks = vi.hoisted(() => ({ findOne: vi.fn(), findByIdAndUpdate: vi.fn() }));
const stripeMocks = vi.hoisted(() => ({
  subscriptions: { retrieve: vi.fn(), update: vi.fn(), create: vi.fn() },
  checkout: { sessions: { create: vi.fn() } },
}));

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("@/lib/db", () => ({ connectDB: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/stripe", () => ({ stripe: stripeMocks }));
vi.mock("@/models/User", () => ({ User: userMocks }));

import { POST } from "@/app/api/stripe/change-plan/route";

const PRICES = {
  STRIPE_PRICE_ESSENTIAL_MONTHLY: "price_essential",
  STRIPE_PRICE_PREMIUM_MONTHLY: "price_premium",
  STRIPE_PRICE_ELITE_MONTHLY: "price_elite",
};

function request(body: unknown) {
  return { json: async () => body } as unknown as NextRequest;
}

function subscription(overrides: Record<string, unknown> = {}) {
  return {
    id: "sub_123",
    status: "active",
    cancel_at_period_end: false,
    pause_collection: null,
    metadata: { userId: "u1", plan: "essential-monthly" },
    items: { data: [{ id: "si_1", price: { id: "price_essential" } }] },
    ...overrides,
  };
}

const baseUser = {
  _id: "u1",
  email: "membre@example.com",
  stripeSubscriptionId: "sub_123",
  subscriptionSource: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(process.env, PRICES);
  getServerSession.mockResolvedValue({ user: { email: "membre@example.com" } });
  userMocks.findOne.mockResolvedValue({ ...baseUser });
  userMocks.findByIdAndUpdate.mockResolvedValue(undefined);
  stripeMocks.subscriptions.retrieve.mockResolvedValue(subscription());
  stripeMocks.subscriptions.update.mockResolvedValue(subscription());
});

describe("POST /api/stripe/change-plan", () => {
  it("refuse une personne non connectée", async () => {
    getServerSession.mockResolvedValue(null);
    const res = await POST(request({ plan: "premium-monthly" }));
    expect(res.status).toBe(401);
  });

  it("refuse une formule invalide ou gratuite", async () => {
    expect((await POST(request({ plan: "free" }))).status).toBe(400);
    expect((await POST(request({ plan: "gold" }))).status).toBe(400);
  });

  it("change le tarif du même abonnement, avec prorata, et met à jour metadata.plan", async () => {
    const res = await POST(request({ plan: "premium-monthly" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toMatchObject({ success: true, plan: "premium-monthly" });
    expect(stripeMocks.subscriptions.update).toHaveBeenCalledWith("sub_123", {
      items: [{ id: "si_1", price: "price_premium" }],
      proration_behavior: "create_prorations",
      metadata: { userId: "u1", plan: "premium-monthly" },
    });
    expect(stripeMocks.subscriptions.create).not.toHaveBeenCalled();
    expect(stripeMocks.checkout.sessions.create).not.toHaveBeenCalled();
    expect(userMocks.findByIdAndUpdate).toHaveBeenCalledWith("u1", { $set: { plan: "premium-monthly" } });
  });

  it("ne touche à rien si c'est déjà la formule en cours", async () => {
    const res = await POST(request({ plan: "essential-monthly" }));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("SAME_PLAN");
    expect(stripeMocks.subscriptions.update).not.toHaveBeenCalled();
  });

  it("renvoie NO_ACTIVE_SUBSCRIPTION sans abonnement Stripe (le client passe alors par Checkout)", async () => {
    userMocks.findOne.mockResolvedValue({ ...baseUser, stripeSubscriptionId: "" });
    const res = await POST(request({ plan: "premium-monthly" }));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("NO_ACTIVE_SUBSCRIPTION");
  });

  it("renvoie NO_ACTIVE_SUBSCRIPTION si l'abonnement Stripe est terminé", async () => {
    stripeMocks.subscriptions.retrieve.mockResolvedValue(subscription({ status: "canceled" }));
    const res = await POST(request({ plan: "premium-monthly" }));
    expect((await res.json()).code).toBe("NO_ACTIVE_SUBSCRIPTION");
    expect(stripeMocks.subscriptions.update).not.toHaveBeenCalled();
  });

  it("refuse un abonnement impayé, en pause ou résilié en fin de période", async () => {
    stripeMocks.subscriptions.retrieve.mockResolvedValueOnce(subscription({ status: "past_due" }));
    expect((await (await POST(request({ plan: "elite-monthly" }))).json()).code).toBe("SUBSCRIPTION_NOT_ACTIVE");

    stripeMocks.subscriptions.retrieve.mockResolvedValueOnce(subscription({ cancel_at_period_end: true }));
    expect((await (await POST(request({ plan: "elite-monthly" }))).json()).code).toBe("SUBSCRIPTION_ENDING_OR_PAUSED");

    stripeMocks.subscriptions.retrieve.mockResolvedValueOnce(subscription({ pause_collection: { behavior: "void" } }));
    expect((await (await POST(request({ plan: "elite-monthly" }))).json()).code).toBe("SUBSCRIPTION_ENDING_OR_PAUSED");

    expect(stripeMocks.subscriptions.update).not.toHaveBeenCalled();
  });

  it("renvoie vers l'App Store pour un abonnement Apple", async () => {
    userMocks.findOne.mockResolvedValue({ ...baseUser, subscriptionSource: "apple" });
    const res = await POST(request({ plan: "premium-monthly" }));
    expect(res.status).toBe(409);
    expect((await res.json()).code).toBe("APPLE_SUBSCRIPTION");
    expect(stripeMocks.subscriptions.retrieve).not.toHaveBeenCalled();
  });

  it("ne modifie pas MongoDB si Stripe refuse la mise à jour", async () => {
    stripeMocks.subscriptions.update.mockRejectedValue(new Error("card_declined"));
    const res = await POST(request({ plan: "elite-monthly" }));
    expect(res.status).toBe(502);
    expect(userMocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});

// ─────────────────────────────────────────────
// Garde de /api/stripe/create-checkout-session
// ─────────────────────────────────────────────

import { POST as CHECKOUT } from "@/app/api/stripe/create-checkout-session/route";

describe("POST /api/stripe/create-checkout-session (abonnée Stripe)", () => {
  it("refuse un second abonnement et ne coupe pas l'accès en cours", async () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://www.sferaluna.com";
    const save = vi.fn();
    const user = {
      ...baseUser,
      plan: "essential-monthly",
      isPremium: true,
      subscriptionStatus: "active",
      save,
    };
    userMocks.findOne.mockResolvedValue(user);

    const res = await CHECKOUT(request({ plan: "premium-monthly", withdrawalWaiver: true }));
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.code).toBe("STRIPE_SUBSCRIPTION_ACTIVE");
    expect(save).not.toHaveBeenCalled();
    expect(user.isPremium).toBe(true);
    expect(stripeMocks.checkout.sessions.create).not.toHaveBeenCalled();
  });
});
