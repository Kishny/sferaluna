import FeaturesPage, { type UniverseTab } from "@/components/features/FeaturesPage";

/**
 * /fonctionnalites — onglets Women (par défaut) et 40+ (?univers=40plus).
 * Contenu et visuels : src/components/features/FeaturesPage.tsx.
 */
export default async function FonctionnalitesPage({
  searchParams,
}: {
  searchParams: Promise<{ univers?: string | string[] }>;
}) {
  const { univers } = await searchParams;
  const initial: UniverseTab = univers === "40plus" ? "40plus" : "women";
  return <FeaturesPage initial={initial} />;
}
