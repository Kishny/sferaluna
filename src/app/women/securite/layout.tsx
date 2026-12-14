import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta(
  "Sécurité SferaLuna Women — Des rencontres sereines entre femmes",
  "Vérification d’identité, Mode Fantôme, modération, signalement et blocage : comment SferaLuna Women protège ses membres.",
  "/women/securite",
  { image: "/og-women.jpg" }
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
