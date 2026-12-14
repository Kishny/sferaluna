import HowItWorksPage from "@/components/features/HowItWorksPage";
import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Comment ça marche — SferaLuna 40+, de l’inscription au profil",
  "Créer son compte, vérifier son identité, composer son profil : le parcours sur SferaLuna 40+, ouvert dès 40 ans à tous les genres et orientations.",
  "/40plus/comment-ca-marche",
  { image: "/og-40plus.jpg" }
);

export default function Page() {
  return <HowItWorksPage universe="40plus" />;
}
