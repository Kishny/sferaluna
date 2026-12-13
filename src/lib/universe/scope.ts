// src/lib/universe/scope.ts
import type { UniverseId } from "./config";

/**
 * Filtre obligatoire pour toute requête sur une collection propre à un
 * univers (UniverseProfile, puis interactions 40+). L'univers est toujours
 * imposé : un filtre qui en réclame un autre lève une erreur au lieu de
 * renvoyer silencieusement des données d'un autre univers.
 */
export function scoped<T extends Record<string, unknown>>(universe: UniverseId, filter: T): T & { universe: UniverseId } {
  if (filter && "universe" in filter && filter.universe !== universe) {
    throw new Error(`Filtre incohérent : univers ${String(filter.universe)} demandé dans ${universe}`);
  }
  return { ...filter, universe };
}
