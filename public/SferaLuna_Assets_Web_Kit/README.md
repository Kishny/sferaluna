# SferaLuna — kit d'assets Web

Kit de ressources séparées pour intégrer les maquettes validées : portail commun, Women 18+, 40+.

## Contenu
- `photos/` : 6 photographies/compositions **sans texte HTML**, en WebP.
- `icons/currentcolor/` : 31 pictogrammes SVG à colorer via `currentColor` lorsqu'ils sont inclus en inline dans le DOM.
- `icons/women/` : mêmes pictogrammes, trait rose.
- `icons/40plus/` : mêmes pictogrammes, trait champagne.
- `brand/` : pictogramme lune + 3 exemples de wordmarks SVG et icône PNG.
- `backgrounds/` : gradients et éléments lunaires légers, SVG et PNG.
- `integration/` : jetons CSS et exemple pour Next.js.
- `previews/` : planche d'aperçu.

## Import / bonnes pratiques
Copiez les sous-dossiers souhaités dans `public/assets/sferaluna/` de l'application.
Utilisez les photos dans des composants `Image` et **conservez le texte comme vrai HTML**, pas dans les images.
Sur mobile, adaptez `object-position` pour ne pas couper les visages.
Prévoir un overlay pour garantir le contraste des titres : `linear-gradient(90deg, #301628 0%, transparent 75%)`.
Utilisez `loading="lazy"` pour les photos hors écran et chargez les héros en priorité.

## Limites importantes
Certaines photos sont des **recadrages de maquettes générées** : `hero-40plus.webp`, `card-*.webp`, `scene-*.webp`. Leurs résolutions sont limitées par les compositions originales. Prévoir à terme des photos sources HD autorisées pour publication.
`hero-women.webp` est un visuel original généré pour ce kit.
Ces images mettent en scène des personnes fictives : ne pas les présenter comme des membres réels ou des témoignages authentiques.
Les variantes de logo sont des **propositions de travail**, et ne doivent pas remplacer sans validation le logo officiel du projet.
Ne pas afficher les captures de maquettes comme si elles étaient des fonctionnalités réellement disponibles.

## Couleurs
Women : #321842, #51235E, #BA579C, #E6D7F2, #FCF8FC
40+ : #291529, #653B55, #B78A63, #F4EAE3, #241E21

*Kit destiné à l'intégration et à l'itération de design.*
