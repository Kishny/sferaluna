// src/__tests__/api-community-stats.test.ts
//
// Compteurs publics du forum : uniquement des nombres, jamais de contenu.

import { describe, it, expect, vi, beforeEach } from "vitest";

const postMocks = vi.hoisted(() => ({ countDocuments: vi.fn(), aggregate: vi.fn(), find: vi.fn() }));

vi.mock("@/lib/db", () => ({ connectDB: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/models/CommunityPost", () => ({ CommunityPost: postMocks }));

import { GET } from "@/app/api/community/stats/route";

beforeEach(() => vi.clearAllMocks());

describe("GET /api/community/stats", () => {
  it("renvoie le nombre de discussions et de réponses", async () => {
    postMocks.countDocuments.mockResolvedValue(4);
    postMocks.aggregate.mockResolvedValue([{ _id: null, total: 9 }]);
    const res = await GET();
    const body = await res.json();
    expect(body).toEqual({ success: true, stats: { discussions: 4, reponses: 9 } });
    expect(postMocks.find).not.toHaveBeenCalled();
  });

  it("renvoie 0 réponse quand il n'y a aucune discussion", async () => {
    postMocks.countDocuments.mockResolvedValue(0);
    postMocks.aggregate.mockResolvedValue([]);
    const body = await (await GET()).json();
    expect(body.stats).toEqual({ discussions: 0, reponses: 0 });
  });

  it("renvoie des zéros si la base est indisponible", async () => {
    postMocks.countDocuments.mockRejectedValue(new Error("down"));
    postMocks.aggregate.mockResolvedValue([]);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const body = await (await GET()).json();
    expect(body).toEqual({ success: false, stats: { discussions: 0, reponses: 0 } });
  });
});
