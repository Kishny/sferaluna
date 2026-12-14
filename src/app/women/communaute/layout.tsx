import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Communauté SferaLuna Women — Forum et entraide",
  "Le forum de SferaLuna Women : partager, échanger et trouver du soutien entre femmes, dans un espace modéré.",
  "/women/communaute",
  { image: "/og-women.jpg" }
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
