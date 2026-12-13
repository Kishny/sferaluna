// src/app/api/40plus/identity-verification/route.ts
//
// POST : ouvre une vérification Stripe Identity depuis le parcours 40+.
// Même vérification que Women (pièce + selfie en direct), seul le retour
// diffère : /40plus/inscription. La route Women /api/identity-verification
// n'est pas modifiée (utilisée par l'app iOS).
// Le webhook identity.verification_session.verified marque l'identité
// vérifiée et enregistre la date de naissance (lib/universe/birthdate.ts).

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Non authentifiée" }, { status: 401 });

  await connectDB();
  const user = await User.findById(userId).select("identityVerified banned");
  if (!user) return NextResponse.json({ error: "Compte introuvable" }, { status: 404 });
  if (user.banned) return NextResponse.json({ error: "Compte suspendu" }, { status: 403 });
  if (user.identityVerified) return NextResponse.json({ error: "Identité déjà vérifiée", code: "already_verified" }, { status: 400 });

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://www.sferaluna.com").replace(/\/$/, "");

  const verification = await stripe.identity.verificationSessions.create({
    type: "document",
    metadata: { userId, universe: "40plus" },
    options: {
      document: {
        allowed_types: ["id_card", "passport", "driving_license"],
        require_id_number: false,
        require_live_capture: true,
        require_matching_selfie: true,
      },
    },
    return_url: `${appUrl}/40plus/inscription?verification=retour`,
  });

  await User.updateOne(
    { _id: userId },
    { $set: { stripeVerificationSessionId: verification.id, identityVerificationStatus: "pending" } }
  );

  return NextResponse.json({ url: verification.url });
}
