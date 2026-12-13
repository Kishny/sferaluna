import { buildMeta } from "@/app/layout-meta";

export const metadata = buildMeta("Inscription — SferaLuna 40+", "Créez votre profil SferaLuna 40+.", "/40plus/inscription", { noIndex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
