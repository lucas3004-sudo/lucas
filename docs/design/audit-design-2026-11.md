# Audit du design : ce qui fait « IA » et comment le retirer

- **Date** : 28 novembre 2026
- **Demande du fondateur** : « Le SaaS fait vraiment IA à fond. Il est beau, il y a des bons trucs, mais il fait beaucoup trop IA. » Il veut un site plus fini, plus professionnel, plus qualitatif, pour des gérants d'agence (souvent 40 à 60 ans) qui doivent lui confier leurs clients et leurs mandats.
- **Méthode** : skill `audit-ai-design-slop` (preuves, classement par gravité, « retirer d'abord »), puis `impeccable` (seuil de qualité), `interface-design` (logiciel), `landing-page` et `pricing-page` (site public), `stop-slop` (textes).
- **Captures « avant »** : `docs/captures/design-2026-11/avant/` (écran de 1440 × 900, en haute définition). Les numéros cités ci-dessous (`avant/02`…) renvoient à ces fichiers.

## Verdict

Le site public est construit comme une démonstration de start-up d'IA : fond de nuit orangée, lueurs qui bougent sans arrêt, verre dépoli, un mot en italique décoratif dans chaque titre, une scène animée qui occupe 5,6 hauteurs d'écran avant d'arriver au contenu, une maquette remplie d'exemples inventés et des compteurs qui défilent. Le logiciel est solide sur le fond (chiffres sourcés et datés, écrans denses et clairs), mais il reprend les mêmes codes : barre latérale « nuit » avec lueur, icônes « étincelles », prénom en italique, boutons en pilule, grands arrondis, lueur fixe en fond de page.

À retirer en premier : la scène animée et la maquette de la page d'accueil, puis les lueurs, dégradés et italiques décoratifs partout. À garder : les données sourcées, la densité des écrans, les libellés clairs, les rappels de règles (démarchage, mentions obligatoires), l'accessibilité et le thème sombre.

## Ce qui a été examiné

- **Site public** (sans compte) : accueil (haut de page, scène animée, captures, fonctions, tarifs, questions, page entière en mouvements réduits), connexion, inscription, page publique « Estimez votre bien » ; en clair, en sombre et sur téléphone (390 px).
- **Logiciel** (compte de démonstration « Agence de démonstration », 6 biens à Amiens, données DVF réelles) : accueil, liste des biens, page d'un bien, fiche du bien avec l'analyse du marché, carte, prospection, contacts ; en clair, en sombre et sur téléphone.
- **Code** : `globals.css`, `_site/site.css`, `src/ui/`, la page d'accueil (`page.tsx`, `_site/`), les pages publiques, la coque du logiciel (`app/layout.tsx`, `nav.tsx`, `help-button.tsx`).

## Constats

Classement : **P1** nuit nettement à la confiance ou à l'usage ; **P2** cliché répété qui affaiblit la hiérarchie et l'identité ; **P3** finition.

| Gravité | Type | Problème | Preuve | Pourquoi c'est gênant | À faire |
|---|---|---|---|---|---|
| **P1** | Preuve trompeuse | La section « Pas une maquette. Vos vrais écrans. » montre des captures **anciennes** : ancien style bleu, anciens menus (« Tableau de bord », « Investment Studio », « Biens de l'agence »), agence « Agence Démo mwtbn4vh », adresse de test `demo-carte2-…@test.invalid` visible. | `public/accueil/carte.jpg`, `fiche.jpg` ; `page.tsx` l. 127-140 ; `avant/02` | Le titre promet le vrai logiciel et montre un logiciel qui n'existe plus sous cette forme, avec des données de test. Un gérant attentif le remarque. | Refaire les captures depuis le logiciel actuel, avec une agence nommée « Agence de démonstration ». |
| **P1** | Preuve inventée | La grande maquette animée affiche une agence, des acquéreurs (« Claire M. », « Julien et Sarah P. »), des scores (« 94 % »), des notes d'agents et une recherche « ⌘K » **qui n'existe pas** dans le logiciel. La mention « Exemple » est une pastille de 10 pixels. | `_site/story.tsx` l. 244-525 (⌘K : l. 296) ; `avant/01`, `avant/01b` | Ça ressemble à un tableau de bord de démo générique ; une fonction absente est montrée comme présente. | Supprimer la maquette ; montrer de vraies captures. |
| **P1** | Mouvement-spectacle | Scène « collante » de 560 % de hauteur d'écran : le titre s'efface dans le flou, la fenêtre « s'allume » en cercle, bascule en 3D, la couleur change à chaque étape. Trois lueurs dérivent en boucle (24 à 36 s). Les blocs apparaissent en basculant avec un flou ; les chiffres défilent ; la galerie pivote au défilement. | `_site/site.css` l. 61-105, 109-231, 286-319 ; `_site/reveal.tsx` ; `_site/gallery.tsx` ; `avant/01b` | Il faut faire défiler environ 5 écrans avant d'atteindre les tarifs. Le mouvement attire l'œil au lieu d'informer : c'est la signature des sites « IA » de 2025. | Retirer la scène, les lueurs, les bascules et les compteurs. Garder un défilement normal. |
| **P2** | Décor empilé | Lueurs + dégradés + verre dépoli + grille de points sur le même écran : barre de navigation en verre flottante, cartes en verre, fond de lueurs, formule « Agency » avec halo, appel final sur fond de nuit avec logo qui s'allume. Dans le logiciel : deux lueurs dans la barre latérale et une lueur fixe derrière toutes les pages. | `page.tsx` l. 94, 143-147, 158, 205-209, 273-277 ; `_site/story.tsx` l. 165-168 ; `(public)/layout.tsx` l. 15-16 ; `app/layout.tsx` l. 116-117 ; `globals.css` l. 136-141 ; `avant/03`, `avant/04`, `avant/06`, `avant/20` | Chaque couche fait le même travail décoratif ; l'ensemble fait « démo », pas « outil de confiance ». | Fonds unis, filets fins, une seule couleur d'accent utilisée avec parcimonie. |
| **P2** | Typographie de démo | Un mot en **italique décoratif** (police Instrument Serif, en terre cuite) dans presque chaque titre : « dans un seul outil. », « Vos vrais écrans. », « complet », « pilotée », « gratuitement. », le prénom sur l'accueil du logiciel (« Bonjour *Claire* »), « Assistant *IA* ». Surtitres en capitales espacées précédés d'un point (« ● LE VRAI LOGICIEL », « ● TARIFS », « ÉTAPE 2/4 · L'ANALYSE »). Titres en Sora, police géométrique très « start-up ». | `page.tsx` l. 74-81, 131, 153, 283 ; `_site/story.tsx` l. 179, 211-214 ; `(public)/layout.tsx` l. 25 ; `estimer/[slug]/page.tsx` l. 23 ; `app/page.tsx` l. 90 ; `assistant/page.tsx` l. 24 ; `globals.css` l. 3-4, 92-93 | C'est le tic le plus reconnaissable des pages générées. Il n'apporte aucune information. | Titres droits, dans une seule famille de caractères ; supprimer les surtitres. |
| **P2** | Gabarit générique et textes creux | Six cartes identiques « icône + titre + phrase » ; bande de quatre chiffres (« 100 % de vos données exportables », « 0 € pour commencer ») ; formules toutes faites : « Pas une maquette. Vos vrais écrans. », « Simple à prendre en main, complet au quotidien. », « Rien n'est oublié. », « les bonnes affaires sautent aux yeux », « Votre agence, pilotée depuis un seul écran. », « vous validez, ils s'occupent du reste ». Description du site : « L'équipe d'assistants IA de votre agence immobilière. » | `page.tsx` l. 31-45, 156-180 ; `_site/story.tsx` l. 18-23 ; `layout.tsx` l. 7 ; `avant/03` | Ces phrases pourraient décrire n'importe quel logiciel ; un gérant cherche des faits (ce que ça fait, d'où viennent les chiffres, combien ça coûte). | Textes concrets et vérifiables ; une section qui dit d'où vient chaque chiffre. |
| **P1** | Incohérences de contenu | Tarifs : « Échanges avec le **Copilot** » alors que le logiciel dit « Assistant IA » ; pastilles « bientôt » écrites en dur sur l'IA alors que l'assistant et les agents IA existent (ils s'allument avec la clé Anthropic, D-063, D-069) ; question « Et l'IA ? » qui annonce l'analyse « prochainement » ; formule Investisseur décrite avec « Investment Studio » (ancien nom, D-060). Nom affiché « ImmoPilot **AI** » dans le logiciel, « ImmoPilot » sur le site. | `page.tsx` l. 69-71, 222-227 ; `packages/domain/src/billing/plans.ts` ; `ui/logo.tsx` l. 17 ; `avant/04`, `avant/20` | Deux noms pour la même chose, des promesses datées : ça fait inachevé. | Un seul nom par chose ; « bientôt » seulement quand l'IA est vraiment éteinte. |
| **P1** | Défauts d'interface (logiciel) | Le bouton flottant « Besoin d'aide ? » (pilule noire avec une étincelle) **cache des boutons** en bas à droite (il recouvre « Changer le statut » sur la page d'un bien). La rangée de 7 boutons de la page d'un bien **déborde** à droite (« Supprimer » sort de la colonne). Dans la barre latérale, la section « Agence » est coupée en bas d'un écran de 900 px. | `app/help-button.tsx` l. 12-17 ; `ui/surface.tsx` l. 35 (`flex gap-2` sans retour à la ligne) ; `app/layout.tsx` l. 115-126 ; `avant/20`, `avant/22` | Une commande cachée ou coupée, c'est une commande qu'on ne trouve pas. | Bouton d'aide discret et marge en bas de page ; boutons qui passent à la ligne ; menu plus compact. |

### Ce qui est bon et doit rester

- Les chiffres disent d'où ils viennent (« Source : DVF, DGFiP · données au… », statuts Vérifiée / Déclarée / Estimée) : c'est la vraie signature du produit.
- Les écrans du logiciel sont denses, lisibles, avec des libellés en français courant et des prix alignés (chiffres de même largeur).
- Les règles métier sont rappelées au bon endroit (démarchage sur accord préalable, mentions obligatoires de l'annonce).
- Contrastes calculés, focus visible, lien d'évitement, thème sombre, respect des mouvements réduits.

## Inconnues (non vérifiées)

- Le site en production avec la clé d'IA active (ici, l'IA est éteinte faute de clé).
- Safari et les vrais téléphones (seul Chromium a été utilisé).
- Les états rares : essai expiré, paiement en retard, lecture seule.
- Les 20 autres pages du logiciel n'ont pas été capturées une par une ; elles héritent des mêmes jetons et composants.

## La correction qui change le plus de choses

Retirer la scène animée et la maquette de la page d'accueil, et les remplacer par de vraies captures du logiciel actuel, présentées à plat avec un texte factuel.
