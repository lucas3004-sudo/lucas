# Cahier des charges — SaaS de cartes de fidélité Wallet

> Nom provisoire : la variable `APP_NAME` (voir `fidelite/config/app.ts` dès la phase 1).
> Tant que le fondateur n'a pas choisi, `APP_NAME = "Fidélio"` *(nom de travail, jamais publié)*.
> Dernière mise à jour : 2026-12-03 (phase 0).
> Sources de l'étude : [ETUDE-CONCURRENCE.md](ETUDE-CONCURRENCE.md).

## 1. Le produit en une phrase
Un commerçant crée en quelques minutes une carte de fidélité qui va dans l'Apple Wallet ou le
Google Wallet de ses clients ; le client l'ajoute en moins de 10 secondes en scannant une affiche ;
c'est le commerçant qui crédite la carte à chaque passage ; les notifications font revenir les
clients ; le tableau de bord montre combien la carte rapporte en euros.

## 2. Les personnes
| Qui | Ce qu'il fait | Comment il se connecte |
|---|---|---|
| Commerçant (propriétaire) | Abonnement, cartes, offres, statistiques, employés | E-mail + lien magique ou mot de passe (Supabase Auth) |
| Employé | Scanne les cartes, crédite, remet les récompenses. Ne voit ni l'argent ni l'abonnement | Invitation par lien, connexion Supabase Auth, rôle `employe` |
| Client final | Ajoute la carte, la présente, reçoit les notifications | **Aucun compte, aucun mot de passe** : e-mail ou téléphone seulement, pour récupérer sa carte |
| Fondateur | Suivi de la plateforme | Compte administrateur |

## 3. Règles de base (non négociables)
1. **Le client ne peut jamais se créditer lui-même.** Seul un commerçant ou un employé connecté
   crédite, et uniquement une carte de **son** commerce.
2. QR code de la carte = identifiant + **signature HMAC** (impossible à fabriquer).
3. **Délai minimum entre deux passages** : 4 h par défaut, réglable par carte.
4. Tout marche **sans comptes Apple/Google** : « carte web » de secours (page avec la carte et
   son QR code, installable sur l'écran d'accueil). Les boutons Wallet s'allument tout seuls dès
   que les clés sont présentes dans les variables d'environnement.
5. Données hébergées dans l'UE (Supabase région Francfort ou Paris, Vercel fonctions en `cdg1`/`fra1`).
6. Interface 100 % en français, pensée d'abord pour le téléphone.
7. On ne copie jamais le nom, le logo, les textes, les illustrations ni le design d'un concurrent.
8. Aucune fausse donnée présentée comme réelle ; aucun faux avis sur le site vitrine
   (emplacements vides). Les données de démo sont marquées « Démo ».

## 4. Inscription client (notre avantage n°1)
Objectif mesuré : **carte dans le Wallet en moins de 10 secondes, 2 appuis maximum.**
- Page ouverte par le QR code de l'affiche (ou un sticker NFC qui ouvre la même adresse).
- **Un seul champ** : e-mail OU téléphone, détection automatique de ce qui est tapé ;
  `autocomplete="tel"` / `autocomplete="email"` pour un remplissage en 1 appui.
- Prénom facultatif (champ replié « Ajouter mon prénom »).
- Ton : le site et l'espace commerçant tutoient le commerçant ; les pages du client final le vouvoient.
- Détection du téléphone : **seulement** Apple Wallet sur iPhone, **seulement** Google Wallet sur
  Android, carte web sur ordinateur ou si les clés manquent.
- Appui 1 : remplir (saisie auto). Appui 2 : « Ajouter à mon Wallet ».
- RGPD léger mais conforme : une ligne sous le bouton, au **vouvoiement** (le commerce parle à ses
  clients) : « Votre carte reçoit les nouvelles et offres de [commerce] dans votre Wallet.
  Données en UE, suppression en 1 clic. » + lien vers la politique. Les notifications Wallet
  (offres comprises) font partie du service demandé et se coupent à tout moment depuis le Wallet
  ou la carte. Une case **séparée, non pré-cochée**, est demandée seulement pour recevoir des
  offres par **e-mail ou SMS** (règle CNIL sur la prospection). *À faire valider par un juriste
  avant le lancement.*
- Anniversaire demandé plus tard (notification « Dis-nous ta date d'anniversaire, on t'offre… »).
- Récupération : « J'ai changé de téléphone » → code envoyé par e-mail ou SMS → carte réinstallée.
- Jeu à l'inscription (formules Pro et Premium) : roue ou carte à gratter avec un cadeau de bienvenue.
- **Android soigné autant que l'iPhone** (environ 2 téléphones sur 3 sous Android en France selon StatCounter, source secondaire) ; aucune pop-up de relance.
- Sticker NFC = simple tag qui ouvre la page d'inscription (le NFC du Wallet demande un certificat
  Apple spécial obtenu sur dossier, hors périmètre).

## 5. Types de cartes
| Type | Fonctionnement | Formules |
|---|---|---|
| Tampons | X tampons = 1 récompense (ex. 10e café offert) | Toutes |
| Points | X points par passage ou par euro, paliers de récompenses | Toutes |
| Cashback | % du montant crédité en cagnotte, utilisable plus tard | Pro et Premium |
| Réduction / membre | Remise permanente ou niveau VIP | Pro et Premium |
| Niveaux VIP | Bronze, Argent, Or automatiques selon passages | Pro et Premium |

**Modèles par métier** (1 clic : carte, récompense, couleurs, affiche, 5 offres prêtes) :
Récompenses **courtes par défaut** (5 à 8 tampons selon le métier : 65 % des Français préfèrent
des petites récompenses rapides). Chaque modèle fournit aussi **la phrase à dire au comptoir**.
Métiers : restaurant, café, boulangerie, coiffeur, barbier, institut de beauté, onglerie, snack/fast-food,
pizzeria, boutique de vêtements, fleuriste, caviste, librairie, pressing, salle de sport, autre.
La carte se modifie **sans réimprimer l'affiche** (le QR de l'affiche pointe vers une adresse fixe).

## 6. Scanner (commerçant et employés)
- Page « Scanner » de l'espace commerçant, installable (PWA), caméra du navigateur
  (`@zxing/browser`). Saisie manuelle du code de secours.
- Après scan : nom/prénom, solde, niveau, bouton « +1 tampon » avec **choix du nombre** (+2, +3… si
  le client a pris plusieurs produits) ou montant pour points/cashback,
  bouton « Remettre la récompense ». Annulation possible pendant 5 minutes.
- Contrôles côté serveur : signature HMAC, carte du bon commerce, délai minimum, rôle autorisé.
- Journal de chaque opération (qui, quand, quelle carte) pour le commerçant, et nombre de scans
  par employé.
- Tampon manuel de secours (client retrouvé par prénom ou téléphone) si la carte ne s'affiche pas.
- Rien à télécharger pour l'équipe : page web installable, testée sur iPhone et Android à chaque version.

## 7. Notifications (notre arme principale)
Types :
- **Manuelles** : offre du jour, à envoyer tout de suite ou **programmées**.
- **Automatiques** : bienvenue ; anniversaire ; récompense presque atteinte ; récompense gagnée ;
  client absent (X jours) ; **rappel calé sur le rythme du client** (intervalle médian de ses
  visites : coupe toutes les 4 semaines → rappel à 4 semaines) ; heures creuses ; fêtes
  (Saint-Valentin, fête des mères, fête des pères, Noël, rentrée, Halloween…) ; demande d'avis ;
  parrainage.
- **Géolocalisées** : passage près du commerce : jusqu'à 10 lieux dans la carte Apple (`locations`,
  texte choisi par le commerçant) et Google (`merchantLocations`, texte choisi par Google). C'est une
  suggestion sur l'écran verrouillé, pas une vraie notification.
Canaux : Apple Wallet (mise à jour du pass + APNs), Google Wallet (messages), carte web
(Web Push si accepté), e-mail/SMS en option payante plus tard.
En phases 2 à 4, sans clés Wallet, les notifications partent par la carte web (Web Push, iPhone
seulement si la carte est ajoutée à l'écran d'accueil) ; elles sont stockées et rejouées vers les
Wallets dès la phase 5.
**Garde-fou anti-spam** réglable : par défaut **1 notification promotionnelle par client tous les
2 jours** ; les notifications de service (tampon reçu, récompense gagnée) ne comptent pas.
**Plafond absolu : 3 notifications par carte et par 24 h, tous types confondus** (limite
de Google Wallet lue via des extraits de sa documentation, à relire en phase 5 ; appliquée aussi à
Apple). Les suggestions géolocalisées ne comptent pas : ce sont Apple et Google qui les déclenchent. Au-delà, le message est ajouté à la carte
sans notification.
Plages silencieuses (pas d'envoi entre 21 h et 9 h). Mises à jour rapprochées regroupées.
Apple : un champ « Message » dédié au dos de la carte, avec `changeMessage`, qui change à chaque envoi.
⚠️ Le guide de design d'Apple déconseille ce mécanisme pour le marketing (aucune validation Apple
n'existe pour les cartes, le risque est que le client coupe les mises à jour) : les offres restent
rares (garde-fou) et toujours liées à la carte (récompense, avantage client), jamais de pub générique. Résultats par notification : envoyées,
clients revenus dans les 7 jours, argent rapporté estimé.
Règles détaillées Apple/Google : voir ETUDE-CONCURRENCE.md, partie « Règles des Wallets ».

## 8. Tableau de bord commerçant
Chiffres **en temps réel** (mis à jour à chaque scan, sans recharger la page).
Accueil : 4 chiffres du mois comparés au mois dernier
1. clients revenus grâce à la carte ; 2. **argent rapporté** (passages × panier moyen indiqué par le
commerçant) ; 3. nouvelles cartes ; 4. taux de retour.
Puis l'**assistant d'actions** (« 12 clients ne sont pas revenus depuis 30 jours → les relancer en
1 clic », « Mardi est ton jour le plus calme → lancer une offre ») et 3 boutons rapides :
Scanner, Nouvelle offre, Mon affiche.
Pages : Mes clients (liste, passages, dernière visite, niveau VIP, top 10) · Clients à relancer ·
Notifications et offres (avec résultats) · Parrainage · Avis · Statistiques (jours et heures
d'affluence, fréquence de visite) · Employés · Ma carte · Kit de communication · Abonnement.
Rapport mensuel envoyé par e-mail le 1er du mois (toutes formules ; version détaillée par boutique
et comparaisons sur 12 mois en Premium = « rapports avancés »). Export CSV avec choix des dates et
des champs (toutes formules).

## 9. Croissance et jeu
- Cadeau de bienvenue, roue ou carte à gratter (gains et probabilités réglés par le commerçant,
  pas de faux gros lots).
- Niveaux VIP automatiques Bronze / Argent / Or.
- **Parrainage en 1 appui** depuis la carte (lien WhatsApp / SMS prérempli), récompense aux deux.
- **Demande d'avis Google** après N passages (N = 3 par défaut), lien direct vers la fiche.
  Pas de filtrage des avis (interdit par Google).
- **Club du quartier** (Premium) : commerces voisins qui se recommandent avec des offres croisées.

## 10. Kit de communication (généré automatiquement)
Affiche A4, sticker de vitrine, chevalet de comptoir, post et story Instagram, chacun avec le QR
code, le logo et les couleurs du commerce. PDF et PNG. Option sticker NFC (adresse à programmer).

## 11. Rédaction automatique
Modèles d'offres et de notifications par métier et par occasion. IA en option (si la clé API est
ajoutée) pour réécrire une offre dans le ton du commerce. Sans clé : uniquement les modèles.

## 12. Formules (Stripe, sans engagement, 30 jours d'essai, 2 mois offerts en annuel)
| | Basique 19 € TTC/mois | Pro 39 € TTC/mois | Premium 69 € TTC/mois |
|---|---|---|---|
| Annuel (10 mois payés) | 190 €/an | 390 €/an | 690 €/an |
| Cartes | 1 | 3 | 10 |
| Accès employés | 2 | 10 | 50 |
| Boutiques | 1 | 1 | plusieurs |
| Tampons, points | ✔ | ✔ | ✔ |
| Cashback, réductions, VIP, jeu | — | ✔ | ✔ |
| Notifications manuelles et programmées | ✔ | ✔ | ✔ |
| Notifications automatiques et géolocalisées | — | ✔ | ✔ |
| Tableau de bord, affiche QR | ✔ | ✔ | ✔ |
| Assistant d'actions, parrainage, avis, kit de communication | — | ✔ | ✔ |
| Club du quartier, rapports avancés | — | — | ✔ |
Blocage propre : la fonction reste visible avec un cadenas et un bouton « Passer à Pro » ;
le serveur refuse aussi l'action (pas seulement l'interface).
Résiliation en 1 clic depuis l'espace commerçant (portail Stripe), sans appel ni e-mail.
Les limites de cartes et d'accès (1/3/10 cartes, 2/10/50 accès) sont celles fixées par le fondateur ;
notre différence porte sur le prix, l'essai et les fonctions.
Fin d'essai sans paiement : les cartes des clients continuent de fonctionner en lecture
(jamais de carte « cassée » chez le client), mais plus de crédit ni de notification.

## 12 bis. Site vitrine
Notre propre identité. Sections : la promesse (faire revenir les clients, l'argent rapporté en
euros) ; comment ça marche en 3 étapes ; une démo (carte de démo à ajouter soi-même) ; pages par
métier ; tarifs ; FAQ ; bouton « Essai gratuit 30 jours ». **Aucun faux avis ni faux témoignage** :
emplacements vides tant qu'il n'y a pas de vrais commerçants (avec leur accord écrit).

## 13. Choix techniques
- Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui ; PWA pour l'espace commerçant.
- Supabase (région UE) : Postgres, Auth (commerçants et employés), Storage (logos), **RLS** sur
  toutes les tables (chaque commerçant ne voit que ses données).
- Vercel (région UE pour les fonctions), tâches planifiées par Vercel Cron.
- Stripe Billing (Checkout + portail client), TVA incluse.
- Apple Wallet : `passkit-generator` + web service Apple (enregistrement des appareils, envoi des
  mises à jour) + APNs.
- Google Wallet : API Wallet (classes et objets `loyalty`), lien « Ajouter à Google Wallet » (JWT),
  messages pour les notifications.
- Scan : `@zxing/browser`.
- Tests : Vitest (règles métier, HMAC, garde-fou anti-spam), Playwright (parcours complets),
  tests RLS sur une base Postgres de test.

## 14. RGPD
Consentement séparé pour les offres ; politique de confidentialité ; registre des traitements ;
le client supprime sa carte et ses données en 1 clic depuis la carte ; export de ses données ;
durées de conservation (client inactif 3 ans → suppression automatique) ; sous-traitants listés
(Supabase, Vercel, Stripe, Apple, Google) ; contrat de sous-traitance (DPA) proposé aux commerçants.

## 15. Données de démo
Un faux commerce « Café Démo » avec ~150 faux clients et ~6 mois de faux passages, marqué « Démo »
partout, pour voir le tableau de bord rempli. Jamais mélangé aux vraies données.

## 16. Phases
| Phase | Contenu |
|---|---|
| 0 | Étude de la concurrence, noms, ce cahier des charges |
| 1 | Projet, base de données, connexion commerçant, carte avec modèles par métier, inscription client ultra-rapide, carte web, scanner, tampons et points, récompenses, RGPD côté client (consentement, politique, suppression de la carte), données de démo |
| 2 | Tableau de bord en temps réel, notifications manuelles et programmées (carte web), modèles de textes, employés, affiche QR et kit de communication, export CSV |
| 3 | Abonnements Stripe, blocage par formule, site vitrine |
| 4 | Notifications automatiques et géolocalisées, assistant d'actions, jeu et VIP, parrainage, avis, club du quartier, rapport mensuel, rédaction par IA (si clé) |
| 5 | Apple Wallet et Google Wallet (guide pas à pas), mise en ligne Vercel |
