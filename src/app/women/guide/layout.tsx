import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Guide SferaLuna Women — Bien commencer",
  "Créer un profil qui vous ressemble, trouver vos affinités et vivre des rencontres sereines : le guide de SferaLuna Women.",
  "/women/guide",
  { image: "/og-women.jpg" }
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
