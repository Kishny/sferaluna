// src/lib/events-access.ts

import { SUBSCRIPTION_PLANS, normalizePlanId } from "@/lib/subscription/config";

/**
 * Inscription aux événements LunaGather : formules dont la configuration
 * inclut eventsAccess (Essentiel, Premium, Elite), abonnement actif
 * (isPremium, calculé depuis le statut Stripe/Apple). Les admins gardent l'accès.
 */
export function canJoinEvents(user: { plan?: string | null; isPremium?: boolean | null; role?: string | null }): boolean {
  if (user.role === "admin") return true;
  if (!user.isPremium) return false;
  return Boolean(SUBSCRIPTION_PLANS[normalizePlanId(user.plan)].features.eventsAccess);
}
