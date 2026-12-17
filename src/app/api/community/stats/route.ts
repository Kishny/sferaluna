// src/app/api/community/stats/route.ts
// Endpoint public — compteurs réels du forum (aucun contenu de discussion).

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { CommunityPost } from "@/models/CommunityPost";

export const revalidate = 300; // cache 5 minutes

/** GET /api/community/stats — nombre de discussions et de réponses. */
export async function GET() {
  try {
    await connectDB();
    const [discussions, agg] = await Promise.all([
      CommunityPost.countDocuments({}),
      CommunityPost.aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: { $size: { $ifNull: ["$comments", []] } } } } }]),
    ]);
    return NextResponse.json({ success: true, stats: { discussions, reponses: agg[0]?.total ?? 0 } });
  } catch (err) {
    console.error("GET /api/community/stats :", err);
    return NextResponse.json({ success: false, stats: { discussions: 0, reponses: 0 } });
  }
}
