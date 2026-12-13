// src/app/api/universes/route.ts
//
// GET : état des univers du compte connecté (onglet « Mes univers »).
// Nouvelle route : aucune route Women existante n'est modifiée.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getUniverseStates } from "@/lib/universe/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Non authentifiée" }, { status: 401 });

  const universes = await getUniverseStates(userId);
  if (!universes) return NextResponse.json({ error: "Compte introuvable" }, { status: 404 });

  return NextResponse.json({ universes });
}
