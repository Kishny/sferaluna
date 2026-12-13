import { buildMeta } from "@/app/layout-meta";
import FortyAppShell from "@/components/forty/AppShell";

export const metadata = buildMeta("Mon espace — SferaLuna 40+", "Votre espace membre SferaLuna 40+.", "/40plus/app", { noIndex: true });

export default function FortyAppLayout({ children }: { children: React.ReactNode }) {
  return <FortyAppShell>{children}</FortyAppShell>;
}
