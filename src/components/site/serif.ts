// src/components/site/serif.ts

import { Cormorant_Garamond } from "next/font/google";

/**
 * Serif de la maquette « SferaLuna, rencontres sous la lune » :
 * titres du portail, noms d'univers (« Women », « 40+ » en italique),
 * engagements. Le texte courant reste en Geist.
 */
export const brandSerif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});
