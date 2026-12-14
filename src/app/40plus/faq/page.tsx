import { FortyFaq } from "@/components/features/FortyHelp";
import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "FAQ SferaLuna 40+ — Accès, vie privée, fonctionnement",
  "Qui peut rejoindre SferaLuna 40+, comment l’âge est vérifié, quelles informations restent masquées et quand ouvrent les rencontres : les réponses.",
  "/40plus/faq",
  { image: "/og-40plus.jpg" }
);

export default function Page() {
  return <FortyFaq />;
}
