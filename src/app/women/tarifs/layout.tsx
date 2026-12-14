import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Tarifs SferaLuna Women — Gratuit, Essentiel, Premium, Elite",
  "Les offres de SferaLuna Women : un profil gratuit pour commencer, puis Essentiel (9,99 €/mois), Premium (19,99 €/mois) ou Elite (34,99 €/mois). Sans engagement.",
  "/women/tarifs",
  { image: "/og-women.jpg" }
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
