import FeaturesPage from "@/components/features/FeaturesPage";
import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Fonctionnalités SferaLuna 40+ — Disponibles et en préparation",
  "SferaLuna 40+ : profil complet, vérification d’identité et confidentialité choisie dès aujourd’hui ; LifeMatch, Affinités de la semaine et rencontres progressives en préparation.",
  "/40plus/fonctionnalites",
  { image: "/og-40plus.jpg" }
);

export default function Page() {
  return <FeaturesPage universe="40plus" />;
}
