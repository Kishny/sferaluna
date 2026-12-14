import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "FAQ SferaLuna Women — Questions fréquentes",
  "Les réponses aux questions sur SferaLuna Women : profil, Affinités de la semaine, abonnements, sécurité, événements et suppression du compte.",
  "/women/faq",
  { image: "/og-women.jpg" }
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
