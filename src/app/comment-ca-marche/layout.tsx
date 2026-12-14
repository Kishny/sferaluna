import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Comment ça marche — Un compte SferaLuna, deux univers",
  "Un compte unique, le choix de votre univers, une vérification d’identité et un profil distinct dans chacun : le fonctionnement général de SferaLuna.",
  "/comment-ca-marche"
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
