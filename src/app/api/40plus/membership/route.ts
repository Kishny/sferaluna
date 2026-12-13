// src/app/api/40plus/membership/route.ts
//
// Adhésion à SferaLuna 40+ (web uniquement, phase 1).
//   POST                         → rejoindre (ou revenir)
//   PATCH { action: "pause" | "resume" }
//   DELETE                       → quitter et supprimer le profil 40+
//
// Route dédiée à 40+ : n'est pas utilisée par l'app iOS ni par Women.

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { joinFortyPlus, leaveFortyPlus, setFortyPlusPaused, type JoinResult } from "@/lib/universe/server";

export const dynamic = "force-dynamic";

async function currentUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

function toResponse(result: JoinResult) {
  if (result.ok) return NextResponse.json({ ok: true, status: result.status, created: result.created });
  return NextResponse.json(
    { ok: false, code: result.code, error: result.error, eligibleFrom: result.eligibleFrom ?? null },
    { status: result.status }
  );
}

export async function POST() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Non authentifiée" }, { status: 401 });
  return toResponse(await joinFortyPlus(userId));
}

const patchSchema = z.object({ action: z.enum(["pause", "resume"]) });

export async function PATCH(req: NextRequest) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Non authentifiée" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Action invalide" }, { status: 400 });

  return toResponse(await setFortyPlusPaused(userId, parsed.data.action === "pause"));
}

export async function DELETE() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Non authentifiée" }, { status: 401 });
  return toResponse(await leaveFortyPlus(userId));
}
