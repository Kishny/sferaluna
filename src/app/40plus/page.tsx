// src/app/40plus/page.tsx

import { buildMeta } from "@/app/layout-meta";
import FortyLanding from "@/components/forty/Landing";

export const metadata = buildMeta(
  "SferaLuna 40+ — Rencontres après 40 ans",
  "SferaLuna 40+ : rencontres sérieuses, amitiés et relations libres et consenties pour les adultes de 40 ans et plus, tous genres et toutes orientations. Âge et identité vérifiés.",
  "/40plus",
  { image: "/og-40plus.jpg" }
);

export default function FortyPlusPage() {
  return <FortyLanding />;
}
