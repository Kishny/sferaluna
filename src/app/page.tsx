// src/app/page.tsx
//
// Portail SferaLuna : présente les deux univers.
// L'accueil historique de SferaLuna Women est désormais sur /women.

import { buildMeta } from "@/app/layout-meta";
import Portal from "@/components/portal/Portal";

export const metadata = buildMeta(
  "SferaLuna — Chaque rencontre a son univers",
  "SferaLuna réunit deux univers de rencontres : SferaLuna Women, entre femmes dès 18 ans, et SferaLuna 40+, pour les adultes de 40 ans et plus. Profils vérifiés, confidentialité maîtrisée.",
  ""
);

export default function Home() {
  return <Portal />;
}
