# Tableau de bord du fondateur

- **Date** : 28 novembre 2026 · **Décision** : D-074 (choix du fondateur, D-073)
- **Adresse** : `/fondateur` sur le site (par exemple `https://<adresse du site>/fondateur`).
- **Pour qui** : le fondateur seulement. Les agences ne le voient pas : aucun lien dans leur menu, et
  pour toute autre personne la page répond « Page introuvable », comme une adresse qui n'existe pas.

## 1. Comment y accéder

Il faut trois choses :

1. **un compte ImmoPilot** créé avec votre adresse e-mail (et une agence, même de test, pour ouvrir la page « Sécurité ») ;
2. **votre adresse dans la variable `PLATFORM_ADMIN_EMAILS`** du site, dans Vercel ;
3. **la double authentification activée** sur ce compte (code à 6 chiffres d'une application sur le téléphone).
   Sans elle, la page vous invite à l'activer, avec un bouton vers « Sécurité du compte » (`/app/securite`).

### Ajouter votre adresse dans Vercel (projet « lucas »)

1. **Créez d'abord votre compte** sur le site, avec l'adresse que vous allez déclarer.
   Tant que la vérification des adresses e-mail n'existe pas (elle viendra avec Brevo), quelqu'un
   pourrait créer un compte avec une adresse déclarée mais pas encore utilisée. Une adresse déjà
   utilisée par votre compte ne peut plus être prise par personne.
2. Ouvrez les variables d'environnement du projet :
   https://vercel.com/lucasblaevoet30-7777s-projects/lucas/settings/environment-variables
3. « Add New » : nom `PLATFORM_ADMIN_EMAILS`, valeur : votre adresse e-mail. Pour plusieurs personnes,
   séparez les adresses par des virgules (`adresse1@exemple.fr,adresse2@exemple.fr`). Les majuscules
   ne comptent pas. Cochez « Production » et « Preview ».
4. Redéployez le site (onglet « Deployments », bouton « Redeploy » sur le dernier déploiement) :
   https://vercel.com/lucasblaevoet30-7777s-projects/lucas/deployments
5. Connectez-vous, activez la double authentification si ce n'est pas fait, puis ouvrez `/fondateur`.

Pour retirer un accès : enlevez l'adresse de la variable et redéployez.

## 2. Ce qui est mesuré

Période au choix : 7, 30 ou 90 derniers jours (heure de Paris). Uniquement des **totaux** et des
**séries par jour**. Jamais de nom, d'e-mail, de téléphone ou d'adresse d'un client d'une agence ;
jamais l'e-mail d'un utilisateur. Les noms des agences et leur nombre d'utilisateurs sont affichés :
ce sont vos clients.

| Bloc | Ce qui est affiché | D'où vient le chiffre |
|---|---|---|
| Visites du site | visites et visiteurs uniques par jour (courbe) | compteur maison (section 3) |
| Pages les plus vues | accueil, connexion, inscription, pages « Estimez votre bien » | compteur maison |
| Provenance | nom du site d'où vient le visiteur (`google.com`, `linkedin.com`…), ou « accès direct » | compteur maison |
| Inscriptions | comptes créés et agences créées par jour (colonnes) | comptes et agences du logiciel |
| Utilisateurs | total, dont avec double authentification | comptes du logiciel |
| Agences actives | agences dont un membre s'est connecté ces 7 derniers jours | sessions de connexion encore enregistrées (une déconnexion les efface : c'est un minimum) |
| Essais | essais en cours (14 jours), essais terminés sans abonnement | même règle que le logiciel |
| Abonnements | agences payantes par formule, paiements en retard, abonnements terminés | abonnements Stripe enregistrés |
| Revenu mensuel estimé | prix HT de la grille des formules (Investisseur 19 €, Solo 59 €, Pro 99 €, Agency 249 € + 49 € par utilisateur supplémentaire), abonnements à jour seulement | grille de `packages/domain` |
| Intelligence artificielle | appels réussis par jour, coût pour la plateforme (dollars), crédits facturés aux agences | journal des appels à l'IA (sans le contenu des échanges) |
| Activité des agences | nombre total de biens, contacts, tâches et missions d'agents, et créations de la période | tables du logiciel, comptées sans rien lire d'autre |
| Agences | nom, date de création, formule, situation, nombre d'utilisateurs, dernière connexion connue | comptes du logiciel |

**Pas encore mesuré** (affiché comme tel, jamais estimé) :

- les visites d'avant l'installation du compteur ;
- la transformation des visites en comptes (le compteur ne relie jamais un visiteur à un compte, par choix) ;
- le montant réellement encaissé, les remboursements et la TVA : voir Stripe, https://dashboard.stripe.com/ ;
- les résiliations au fil du temps (seul l'état actuel de chaque abonnement est connu) ;
- le temps passé, les appareils et les pays des visiteurs (non collectés, par choix).

## 3. Le compteur de visiteurs, sans cookie

- **Aucune bannière cookies n'est nécessaire** : le compteur ne dépose aucun cookie, n'écrit rien
  dans le navigateur et n'utilise aucun identifiant qui dure.
- **Pages comptées** : l'accueil (tarifs compris, ils sont sur l'accueil), la connexion, l'inscription
  et les pages « Estimez votre bien » des agences. Le logiciel des agences (`/app`) et ce tableau ne
  sont jamais comptés.
- **Un visiteur** est reconnu pour la journée seulement, par une empreinte : un calcul à sens unique
  (sha256) de l'adresse IP et du navigateur, mélangés à une valeur secrète qui change chaque jour.
  L'adresse IP n'est jamais enregistrée, et le lendemain la même personne a une autre empreinte :
  impossible de suivre quelqu'un d'un jour à l'autre. Le total « visiteurs » additionne les
  visiteurs de chaque jour (une personne venue deux jours compte deux fois).
- **Origine** : seulement le nom du site (`google.com`), jamais l'adresse complète de la page
  d'origine (qui peut contenir une recherche).
- **Ignorés** : les robots (moteurs de recherche, aperçus de liens, outils automatiques), les
  visiteurs qui demandent à ne pas être suivis (réglages « Global Privacy Control » ou « Do Not
  Track » du navigateur), et, au-delà de 300 pages vues dans la journée, une même empreinte (robot
  non déclaré).
- **Conservation** : 13 mois, puis effacement automatique.

## 4. Sécurité

- La page vérifie l'adresse (liste `PLATFORM_ADMIN_EMAILS`) et la double authentification.
- La base de données refuse elle aussi les chiffres à un compte sans double authentification.
- La table des visites est fermée au site : seules deux fonctions de la base y écrivent ou en
  tirent des totaux (migration 0029).
- La fonction des statistiques ne renvoie que des nombres et la liste des agences. Elle compte les
  éléments de toutes les agences sans jamais en lire le contenu.

## 5. À faire valider par l'avocat

Mentionner le compteur de visites dans la politique de confidentialité du site (finalité : mesure
d'audience ; données : empreinte du jour, page vue, site d'origine ; durée : 13 mois ; refus
possible par les réglages du navigateur).

## 6. Tests

- **Base** (6 tests) : pages acceptées et refusées, champs trop longs ou mal formés, aucune lecture
  ni écriture directe par le site, plafond de 300 pages vues par jour et par empreinte, effacement
  après 13 mois, double authentification exigée, périodes acceptées, totaux exacts, aucune donnée
  personnelle dans la réponse.
- **Unitaires** (21 tests) : empreinte, robots, pages comptées, origine, liste des administrateurs,
  essais, revenu estimé.
- **De bout en bout** (`apps/web/e2e/fondateur.spec.ts`) : un visiteur et un utilisateur ordinaire
  reçoivent « Page introuvable » ; l'administrateur sans double authentification voit l'invitation ;
  avec, il voit les chiffres ; une visite de l'accueil fait monter le compteur, sans cookie ni
  stockage ; accessibilité de la page (WCAG 2.1 AA, thèmes clair et sombre).
