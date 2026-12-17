// src/app/api/stripe/change-plan/route.ts
//
// POST /api/stripe/change-plan  { plan: "essential-monthly" | "premium-monthly" | "elite-monthly" }
//
// Change la formule d'un abonnement Stripe EXISTANT, sans en créer un second.
// - Le même abonnement Stripe passe au nouveau tarif (subscriptions.update).
// - La différence est ajustée au prorata (proration_behavior "create_prorations") :
//   montée en gamme → complément ajouté à la prochaine facture ;
//   descente → crédit déduit de la prochaine facture.
// - metadata.plan est mis à jour : le webhook customer.subscription.updated
//   resynchronise ensuite MongoDB (source de vérité).
// - L'accès premium n'est jamais coupé pendant l'opération.
//
// Sans abonnement Stripe actif : 400 NO_ACTIVE_SUBSCRIPTION (le client passe
// alors par /api/stripe/create-checkout-session).

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { User } from "@/models/User";

export const runtime = "nodejs";

type PaidPlan = "essential-monthly" | "premium-monthly" | "elite-monthly";

const PLAN_LABELS: Record<PaidPlan, string> = {
  "essential-monthly": "Essentiel",
  "premium-monthly": "Premium",
  "elite-monthly": "Elite",
};

function isPaidPlan(plan: unknown): plan is PaidPlan {
  return typeof plan === "string" && plan in PLAN_LABELS;
}

function priceIdFor(plan: PaidPlan): string | null {
  const prices: Record<PaidPlan, string | undefined> = {
    "essential-monthly": process.env.STRIPE_PRICE_ESSENTIAL_MONTHLY,
    "premium-monthly": process.env.STRIPE_PRICE_PREMIUM_MONTHLY,
    "elite-monthly": process.env.STRIPE_PRICE_ELITE_MONTHLY,
  };
  return prices[plan] || null;
}

function fail(status: number, code: string, error: string) {
  return NextResponse.json({ success: false, code, error }, { status });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return fail(401, "UNAUTHORIZED", "Non autorisé. Veuillez vous connecter.");

  const body = await req.json().catch(() => null);
  const plan = body?.plan;
  if (!isPaidPlan(plan)) return fail(400, "INVALID_PLAN", "Formule invalide.");

  const priceId = priceIdFor(plan);
  if (!priceId) return fail(500, "PRICE_NOT_CONFIGURED", "Cette formule n’est pas disponible pour le moment.");

  await connectDB();
  const user = await User.findOne({ email: session.user.email.toLowerCase().trim() });
  if (!user) return fail(404, "USER_NOT_FOUND", "Utilisatrice introuvable.");

  // Abonnement pris dans l'app iPhone : c'est Apple qui le gère.
  if (user.subscriptionSource === "apple") {
    return fail(
      409,
      "APPLE_SUBSCRIPTION",
      "Votre abonnement est géré depuis l’App Store : changez de formule dans les réglages d’abonnement de votre iPhone."
    );
  }

  if (!user.stripeSubscriptionId) {
    return fail(400, "NO_ACTIVE_SUBSCRIPTION", "Aucun abonnement en cours : choisissez une formule pour vous abonner.");
  }

  let subscription;
  try {
    subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
  } catch (error) {
    console.error("[change-plan] retrieve", error);
    return fail(502, "STRIPE_ERROR", "Impossible de joindre Stripe. Réessayez dans un instant.");
  }

  if (subscription.status !== "active" && subscription.status !== "trialing") {
    if (subscription.status === "canceled" || subscription.status === "incomplete_expired") {
      return fail(400, "NO_ACTIVE_SUBSCRIPTION", "Aucun abonnement en cours : choisissez une formule pour vous abonner.");
    }
    return fail(
      409,
      "SUBSCRIPTION_NOT_ACTIVE",
      "Votre abonnement n’est pas à jour : régularisez votre paiement depuis Mon compte avant de changer de formule."
    );
  }

  if ((subscription as any).cancel_at_period_end || (subscription as any).pause_collection) {
    return fail(
      409,
      "SUBSCRIPTION_ENDING_OR_PAUSED",
      "Votre abonnement est en pause ou résilié : réactivez-le depuis Mon compte avant de changer de formule."
    );
  }

  const item = subscription.items?.data?.[0];
  if (!item) return fail(500, "STRIPE_ERROR", "Abonnement Stripe incomplet. Contactez-nous.");

  if (item.price?.id === priceId) {
    return fail(400, "SAME_PLAN", `Vous êtes déjà abonnée à la formule ${PLAN_LABELS[plan]}.`);
  }

  try {
    await stripe.subscriptions.update(subscription.id, {
      items: [{ id: item.id, price: priceId }],
      proration_behavior: "create_prorations",
      metadata: { ...(subscription.metadata ?? {}), plan },
    });
  } catch (error) {
    console.error("[change-plan] update", error);
    return fail(502, "STRIPE_ERROR", "Le changement de formule n’a pas abouti. Aucun montant n’a été modifié.");
  }

  // Affichage immédiat ; le webhook confirmera.
  await User.findByIdAndUpdate(user._id, { $set: { plan } });

  return NextResponse.json({
    success: true,
    plan,
    message: `Votre formule passe à ${PLAN_LABELS[plan]}. La différence est ajustée au prorata sur votre prochaine facture.`,
  });
}
