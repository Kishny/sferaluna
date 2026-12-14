import { FaqHub } from "@/components/features/CommonHelp";
import { buildMeta } from "@/app/layout-meta";

/** /faq — FAQ commune du portail. FAQ par univers : /women/faq, /40plus/faq. */
export const metadata = buildMeta(
  "FAQ SferaLuna — Questions communes aux deux univers",
  "Compte unique, vérification d’identité, univers Women et 40+, données et suppression du compte : les réponses communes à tous les membres de SferaLuna.",
  "/faq"
);

export default function Page() {
  return <FaqHub />;
}
