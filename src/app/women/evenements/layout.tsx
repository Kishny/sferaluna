import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Événements SferaLuna Women — Sorties LunaGather",
  "Les sorties et événements LunaGather de SferaLuna Women : soirées, ateliers et rencontres en personne entre membres.",
  "/women/evenements",
  { image: "/og-women.jpg" }
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
