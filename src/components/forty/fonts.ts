// src/components/forty/fonts.ts

import { Newsreader } from "next/font/google";

/**
 * Titres de l'univers SferaLuna 40+.
 * Une serif éditoriale calme : elle distingue 40+ de Women (Geist + note
 * manuscrite) tout en gardant Geist pour le texte courant, commun à la marque.
 * Auto-hébergée par next/font.
 */
export const fortyDisplay = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
