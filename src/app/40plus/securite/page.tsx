import { FortySecurity } from "@/components/features/FortyHelp";
import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Sécurité SferaLuna 40+ — Votre vie privée, vos règles",
  "Identité et âge vérifiés, informations sensibles masquées par défaut, profil séparé : comment SferaLuna 40+ vous protège, et ce qui arrive avec les échanges.",
  "/40plus/securite",
  { image: "/og-40plus.jpg" }
);

export default function Page() {
  return <FortySecurity />;
}
