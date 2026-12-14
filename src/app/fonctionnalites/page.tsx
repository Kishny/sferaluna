import FeaturesOverview from "@/components/features/FeaturesOverview";

/**
 * /fonctionnalites — vue d'ensemble commune (portail SferaLuna).
 * Détail par univers : /women/fonctionnalites et /40plus/fonctionnalites.
 * L'ancienne adresse /fonctionnalites?univers=40plus est redirigée (301)
 * vers /40plus/fonctionnalites dans next.config.ts.
 */
export default function FonctionnalitesPage() {
  return <FeaturesOverview />;
}
