import FeaturesPage from "@/components/features/FeaturesPage";
import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Fonctionnalités SferaLuna Women — Explorer, Affinités, Messages, LunaGather",
  "Toutes les fonctionnalités de SferaLuna Women : Explorer, Affinités de la semaine, messagerie, événements LunaGather, VibePlanner, VibeMentor et VibeSphere.",
  "/women/fonctionnalites",
  { image: "/og-women.jpg" }
);

export default function Page() {
  return <FeaturesPage universe="women" />;
}
