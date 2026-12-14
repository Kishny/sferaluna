import HowItWorksPage from "@/components/features/HowItWorksPage";
import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Comment ça marche — SferaLuna Women, en cinq étapes",
  "Créer son compte, composer son profil, découvrir ses affinités, échanger et se rencontrer : le parcours sur SferaLuna Women, réservé aux femmes dès 18 ans.",
  "/women/comment-ca-marche",
  { image: "/og-women.jpg" }
);

export default function Page() {
  return <HowItWorksPage universe="women" />;
}
