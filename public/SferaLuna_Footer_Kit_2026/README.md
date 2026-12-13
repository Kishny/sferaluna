# SferaLuna – Kit d’assets et icônes pour le footer

Palette officielle **Prune Nocturne & Rose Champagne**.

## Contenu

- `icons/line/`: 32 icônes SVG en `currentColor` (privilégier ces versions pour changer la couleur en CSS).
- `icons/women/`, `icons/40plus/`, `icons/ivory/`: les mêmes icônes en rose, champagne et ivoire.
- `icons/png/`: icônes PNG 128x128 à fond transparent, deux variantes.
- `logos/`: propositions de monogramme et wordmark pour le footer. **Ne remplacent pas automatiquement le logo officiel existant.**
- `universes/`: fonds de carte sans texte, pour Women et 40+.
- `decorations/`: lune, croissant, branche florale et séparateur étoilé en SVG et PNG transparent.
- `backgrounds/`: deux décors de footer sans interface ni texte en SVG, PNG et WebP.
- `design-tokens.css`: couleurs officielles.
- `exemple-footer.html`: exemple HTML/CSS responsive, avec Women et 40+ distincts ; à adapter aux routes et au backend.
- `reference/`: planches d'ambiance générées, non destinées à être placées telles quelles dans la page.

## Identité commune

Utiliser la signature générale **« Chaque rencontre a son univers. »** pour le portail SferaLuna : la signature « Rencontrer au féminin » reste réservée à Women et ne doit pas qualifier les deux univers.

- **Women (18+)** : uniquement les femmes qui aiment les femmes, accent `#DEA5E1`.
- **40+** : adultes de 40 ans et plus, tous genres et orientations, accent `#E8BF90`.

## Intégration suggérée Next.js

Copier les répertoires `icons`, `logos`, `universes`, `decorations`, `backgrounds` sous `public/assets/sferaluna/footer/`. Pour une icône adaptable : `<img src="/assets/sferaluna/footer/icons/women/heart.svg" alt="" />` ; pour la version `currentColor`, utiliser un composant SVG React inline afin que `color` se propage correctement.

Texte, boutons, liens, formulaire et badges de confiance doivent rester des éléments HTML accessibles. Ne pas traiter les libellés de sécurité comme des garanties sans vérification réelle. Les liens `#` de l’exemple et le formulaire newsletter sont des placeholders et doivent être remplacés.

Toutes les images de `backgrounds` et `decorations` sont des illustrations originales produites pour ce kit ; les icônes SVG sont des formes vectorielles dessinées pour le kit. Vérifier la lisibilité et les contrastes finaux sur les vrais écrans.
