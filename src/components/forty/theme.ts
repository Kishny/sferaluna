// src/components/forty/theme.ts

/**
 * Jetons visuels de SferaLuna 40+.
 *
 *   prune     #291529  fond principal
 *   charbon   #241E21  fond profond, texte sur champagne
 *   bordeaux  #653B55  surfaces, bordures
 *   champagne #B78A63  accent, actions principales
 *   ivoire    #F4EAE3  texte
 *
 * Contrastes vérifiés : ivoire sur prune ≈ 13:1, charbon sur champagne ≈ 5,4:1.
 */
export const FORTY = {
  plum: "#291529",
  charcoal: "#241E21",
  bordeaux: "#653B55",
  champagne: "#B78A63",
  ivory: "#F4EAE3",
} as const;

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Bouton principal 40+ : champagne plein, texte charbon. */
export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#B78A63] px-6 h-12 text-[15px] font-semibold text-[#241E21] transition hover:bg-[#c99d77] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4EAE3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#291529] disabled:cursor-not-allowed disabled:opacity-50";

/** Bouton secondaire 40+ : contour ivoire discret. */
export const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#F4EAE3]/30 px-6 h-12 text-[15px] font-medium text-[#F4EAE3] transition hover:border-[#F4EAE3]/60 hover:bg-[#F4EAE3]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#291529] disabled:cursor-not-allowed disabled:opacity-50";

/** Lien d'action discret. */
export const LINK = "text-[#E2C29F] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63] rounded";

/** Surface : bordeaux très sombre, bord fin. */
export const PANEL = "rounded-[28px] border border-[#653B55]/60 bg-[#33192F]/70";

/** Champ de formulaire. */
export const INPUT =
  "w-full rounded-2xl border border-[#653B55] bg-[#241E21]/70 px-4 py-3 text-[15px] text-[#F4EAE3] placeholder:text-[#F4EAE3]/40 focus:border-[#B78A63] focus:outline-none focus:ring-2 focus:ring-[#B78A63]/40";
