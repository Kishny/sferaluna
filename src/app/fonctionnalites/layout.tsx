import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Fonctionnalités SferaLuna — Vue d’ensemble des deux univers",
  "L’essentiel des fonctionnalités de SferaLuna Women et de SferaLuna 40+, avec un accès au détail de chaque univers.",
  "/fonctionnalites"
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
