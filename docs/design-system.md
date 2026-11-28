# Design system — ImmoPilot

- **Dernière refonte** : 28 novembre 2026, style « étude » (D-075), qui remplace l'ambiance « heure dorée » de D-058 et D-059.
- **Pourquoi** : le fondateur trouvait que le site et le logiciel « faisaient IA à fond ». L'audit et les captures avant/après sont dans `docs/design/audit-design-2026-11.md` et `docs/captures/design-2026-11/`.
- **Pour qui** : des gérants et des négociateurs d'agences indépendantes, qui confient au logiciel leurs clients et leurs mandats. Le ton visuel est celui d'un outil métier sérieux : une étude de notaire moderne, une banque privée, pas une démonstration de start-up.

## Principes
1. **Sobre et dense en information.** Chaque bloc affiche une donnée réelle ou une action réelle. Pas de décor : ni dégradé, ni lueur, ni verre dépoli, ni grille de points.
2. **Une seule profondeur : le filet.** Les cartes ont une bordure fine ; l'ombre est réservée à ce qui flotte (menus, liste d'adresses, bouton d'aide).
3. **Une seule couleur d'accent**, la brique, utilisée avec parcimonie : liens, élément actif du menu, focus, petites puces. L'action principale est à l'encre.
4. **Titres droits.** Titres de page en Source Serif 4, jamais en italique décorative ni avec un mot mis en couleur ; pas de surtitre en capitales au-dessus d'un titre.
5. **Lisibilité des chiffres.** Chiffres en Inter, de même largeur (`.tabular`) dans les tableaux, les prix et les indicateurs.
6. **Chaque chiffre dit d'où il vient** (« Source : DVF, DGFiP · données au… », statuts Vérifiée / Déclarée / Estimée) : c'est la signature du produit, sur le site comme dans le logiciel.
7. **Aucun bouton sans action.** La navigation ne montre que les modules construits et testés.
8. **Accessibilité.** Texte à 4,5:1 au moins, bordure des champs à 3:1, focus visible, libellés sur tous les champs, navigation au clavier, `aria-current` sur la page active. Vérifié par l'audit axe-core de toutes les pages, en clair et en sombre.
9. **Thème sombre automatique**, selon le réglage de l'appareil, avec les mêmes jetons.
10. **Mouvement utile et court.** Fondu de 160 ms à l'arrivée sur une page du logiciel, pression des boutons, ouverture du menu mobile et des questions, barres de consommation. Pas de scène au défilement, de bascule 3D, de compteur qui défile ni d'animation en boucle. Tout est coupé si l'appareil demande moins de mouvement.

## Jetons (`apps/web/src/app/globals.css`)

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `canvas` | Fond de page et barre latérale | #f6f4ef | #121110 |
| `surface` / `surface-muted` | Cartes, panneaux / fonds discrets | #fdfcf9 / #efece6 | #1a1917 / #242220 |
| `line` / `line-strong` | Filets / séparations marquées | #e2ded5 / #cdc7bb | #302d29 / #47433d |
| `control-line` | Bordure des champs de saisie (3:1) | #8f887c | #756f65 |
| `ink` / `ink-muted` / `ink-subtle` | Texte principal, secondaire, discret | #1c1a17 / #57524a / #69635a | #f2efe9 / #b8b1a6 / #a59e93 |
| `brand` / `brand-text` / `brand-soft` | Brique : accent, liens, fond léger | #8e3420 / #8a321e / #f5e6df | #df9478 / #eda88e / #36211a |
| `success` / `warning` / `danger` | États, chacun avec une variante `-soft` pour les fonds | vert / ambre / rouge | — |
| `viz-1` / `viz-2` | Séries des graphiques du tableau du fondateur (D-074) ; validées par le script du skill dataviz (daltonisme, contraste). Exception assumée à la couleur d'accent unique | #b13f20 / #257de0 | #e8714f / #338ced |

- **Contrastes calculés** (texte sur chaque fond) : de 5,0:1 (texte discret sur fond discret) à 15,8:1, dans les deux thèmes.
- **Arrondis** : cartes 10 px (`--radius-card`), contrôles et boutons 7 px (`--radius-control`), étiquettes 5 px (`--radius-tag`). Pas de pilule.
- **Polices** : `font-display` = Source Serif 4 (titres) ; `font-sans` = Inter (tout le reste). Les deux sont hébergées par le site (paquets `@fontsource-variable`), conformément à la CSP.
- **Règle** : les composants n'utilisent que ces jetons, jamais de couleur en dur. Exceptions documentées : couleurs officielles des étiquettes DPE, couleurs des repères de la carte (D-055).

## Composants (`apps/web/src/ui/`)
- `Button`, `LinkButton`, `buttonClass` : variantes `primary` (encre), `secondary`, `ghost`, `danger` ; tailles `sm` et `md`.
- `Input`, `Select`, `Textarea`, `Check`, `Field` : libellé, aide, champ.
- `Card`, `CardHeader`, `CardBody`, `PageHeader` (titre en Source Serif, filet dessous, actions qui passent à la ligne), `Badge` (étiquette), `Alert`.
- `SubmitButton`, `ActionForm`, `CopyField`, `ConfirmSubmit`, `CopyTextButton` : composants côté navigateur.
- `StatusBadge`, `SourceLine`, `MissingNote` : provenance des données.
- `Logo`, `LogoMark` : un toit dont l'intérieur forme une flèche de navigation, à l'encre, avec le nom « ImmoPilot ».

## Site public
- Mêmes jetons et mêmes polices que le logiciel (plus de palette séparée).
- Captures de la page d'accueil : `apps/web/public/accueil/`, prises dans le logiciel avec une agence nommée « Agence de démonstration » (ventes DVF réelles), en clair et en sombre. Les bandeaux d'essai et le bouton d'aide sont masqués sur ces captures. À refaire quand l'interface change.
