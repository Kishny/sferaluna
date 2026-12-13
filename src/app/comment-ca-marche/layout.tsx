import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Comment ça marche — SferaLuna Women et 40+",
  "Créer son compte, composer son profil, découvrir ses affinités et rencontrer : le parcours sur SferaLuna Women et SferaLuna 40+.",
  "/comment-ca-marche"
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
