import HowItWorksPage from "@/components/features/HowItWorksPage";
import type { UniverseTab } from "@/components/features/shared";

/**
 * /comment-ca-marche — onglets Women (par défaut) et 40+ (?univers=40plus).
 * Contenu : src/components/features/HowItWorksPage.tsx.
 */
export default async function CommentCaMarchePage({
  searchParams,
}: {
  searchParams: Promise<{ univers?: string | string[] }>;
}) {
  const { univers } = await searchParams;
  const initial: UniverseTab = univers === "40plus" ? "40plus" : "women";
  return <HowItWorksPage initial={initial} />;
}
