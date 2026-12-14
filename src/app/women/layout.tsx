import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "SferaLuna Women — Rencontres entre femmes, en confiance",
  "SferaLuna Women : la plateforme de rencontres pensée par et pour les femmes qui aiment les femmes. Profils vérifiés, rencontres sérieuses ou spontanées, dès 18 ans.",
  "/women",
  { image: "/og-women.jpg" }
);

export default function WomenLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
