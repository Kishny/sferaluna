import HowItWorksOverview from "@/components/features/HowItWorksOverview";

/**
 * /comment-ca-marche — fonctionnement général de SferaLuna (portail).
 * Parcours détaillés : /women/comment-ca-marche et /40plus/comment-ca-marche.
 * L'ancienne adresse /comment-ca-marche?univers=40plus est redirigée (301)
 * vers /40plus/comment-ca-marche dans next.config.ts.
 */
export default function CommentCaMarchePage() {
  return <HowItWorksOverview />;
}
