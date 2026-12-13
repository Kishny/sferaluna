import { buildMeta } from "@/app/layout-meta";
export const metadata = buildMeta(
  "Fonctionnalités SferaLuna — Women et 40+",
  "Les fonctionnalités de SferaLuna Women (Explorer, Affinités de la semaine, Messages, LunaGather, VibePlanner, VibeMentor, VibeSphere) et de SferaLuna 40+.",
  "/fonctionnalites"
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
