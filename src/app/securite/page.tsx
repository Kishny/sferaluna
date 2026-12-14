import { SecurityHub } from "@/components/features/CommonHelp";
import { buildMeta } from "@/app/layout-meta";

/**
 * /securite — sécurité commune du portail. Pages par univers : /women/securite,
 * /40plus/securite. Les ancres #moderation et #signalement (liens des CGU) sont ici.
 */
export const metadata = buildMeta(
  "Sécurité SferaLuna — Vérification, modération et signalement",
  "Membres vérifiés, univers séparés, modération humaine, signalement et blocage : ce qui protège tous les membres de SferaLuna, et les règles de chaque univers.",
  "/securite"
);

export default function Page() {
  return <SecurityHub />;
}
