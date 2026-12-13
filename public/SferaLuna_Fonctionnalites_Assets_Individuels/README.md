# SferaLuna – Kit d’assets INDIVIDUELS : Fonctionnalités

Ce kit contient des fichiers **séparés**, chacun utilisable dans une page HTML/React sans découper de planche. Palette officielle *Prune Nocturne & Rose Champagne*.

## Dossiers
- `01_hero/` : 3 visuels de grande bannière WebP **sans textes, boutons ni interface**. Chaque visuel possède également une version optimisée 1280px.
- `02_photos/` : photo de scène de groupe LunaGather, photographie Women, plus une **extraction provisoire** du visuel 40+ de la maquette (résolution plus faible, à remplacer pour une production HD).
- `03_vignettes/` : 6 fonds illustrés, chacun dans un SVG et WebP distinct : culture, nature, bien-être, VibeSphere, VibeMentor, VibePlanner.
- `04_icones/svg-adaptables/` : 38 icônes SVG autonomes en `currentColor` ; versions prêtes à utiliser dans `women/` (rose), `40plus/` (champagne), `ivoire/` ; PNG séparés dans `png/`.
- `05_decorations/` : croissant de lune, lune, fleurs, séparateur, étoiles et overlay latéral transparent, fichiers autonomes.
- `06_fonds/` : 4 fonds vectoriels sans texte pour cartes, bannière CTA, Woman et 40+.
- `07_reference/` : les deux planches précédentes **uniquement pour comparaison**, ne pas les intégrer telles quelles.
- `08_apercus/` : une page d’aperçu pour choisir les fichiers.
- `tokens.css` / `palette.json` : couleurs officielles.

## Liste des 7 fonctionnalités principales
Explorer librement → `04_icones/svg-adaptables/search.svg`
Affinités de la semaine → `affinites.svg`
Messages → `message.svg`
LunaGather → `lunagather.svg`
VibePlanner → `vibeplanner.svg`
VibeMentor → `vibementor.svg`
VibeSphere → `vibesphere.svg`

## Intégration Next.js / React
Copier les dossiers sous `public/assets/sferaluna/fonctionnalites/`. Exemple : `<img src="/assets/sferaluna/fonctionnalites/04_icones/women/lunagather.svg" alt="" />`. Garder **tous les textes et boutons en HTML** : ils ne sont pas inclus dans les fonds. Les SVG `currentColor` peuvent être importés comme composants inline si le pipeline Next.js le permet, sinon utiliser les versions aux couleurs fixes.

Women : 18 ans et plus, femmes qui aiment les femmes. 40+ : 40 ans et plus, tous genres et orientations. Les fonctions de 40+ annoncées mais non livrées doivent être indiquées comme indisponibles, jamais simulées.

## Notes d’origine
- Les photos et bannières sont des rendus créatifs, avec personnes fictives. Ne jamais les présenter comme des membres réels.
- `40plus-couple-extrait-maquette.webp` est un recadrage de maquette : **non recommandé comme photo HD finale**.
- Toutes les autres ressources SVG sont des fichiers vectoriels indépendants.
- Le logo officiel du site existant n’a pas été modifié.
