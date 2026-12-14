import { buildMeta } from "@/app/layout-meta";

/** La page est un composant client : ses métadonnées sont déclarées ici. */
export const metadata = buildMeta(
  "Conditions générales d’utilisation",
  "Les règles d’utilisation de SferaLuna Women et SferaLuna 40+ : accès, vérification d’identité, comportement, abonnements, résiliation.",
  "/conditions"
);

export default function ConditionsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
