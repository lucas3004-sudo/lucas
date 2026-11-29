# Abonnements, essai gratuit et paiement (D-057, D-079)

## L'essai gratuit : 7 jours, carte bancaire demandée (D-079)
- **Paiement en ligne activé** (clé Stripe présente, donc en production) :
  1. l'agence s'inscrit, puis arrive sur `/abonnement` : « Pour démarrer votre essai gratuit de 7 jours, choisissez une formule et enregistrez une carte bancaire » ;
  2. elle choisit une formule et saisit sa carte **chez Stripe** ;
  3. Stripe ouvre un abonnement « en essai » de 7 jours : **aucun débit**, les quotas de la formule choisie s'appliquent ;
  4. au bout de 7 jours, Stripe débite la formule, sauf si le gérant a résilié avant depuis « Gérer l'abonnement ».
  Une agence déjà abonnée une fois n'a pas de second essai.
- **Paiement pas encore activé** (préproduction, démonstrations) : 7 jours d'essai **sans carte** à partir de la création de l'agence, puis blocage. Les textes publics ne parlent alors pas de carte, pour ne rien annoncer de faux.

## Parcours
1. **Page d'accueil publique** (`/`) : présentation, captures, formules avec leurs prix et quotas, bouton « Démarrer l'essai gratuit ».
2. **Inscription** puis création de l'agence : l'essai de 7 jours commence (avec carte si le paiement est activé, voir plus haut). Un bandeau indique les jours restants au gérant.
3. **Page « Abonnement »** (`/abonnement`) :
   - état de l'essai ou de l'abonnement ;
   - les 4 formules ;
   - un bouton « Choisir » qui ouvre le paiement sécurisé Stripe, réservé au gérant ;
   - « Gérer l'abonnement » ouvre le portail Stripe : factures, carte, résiliation.
4. **Après l'essai**, sans abonnement payé, le logiciel redirige vers `/abonnement`. Rien n'est supprimé.
5. **Paiement en échec** : 7 jours de grâce avec un bandeau, puis blocage. Les données restent conservées.

## Sécurité
- Les numéros de carte ne passent jamais par ImmoPilot : ils sont saisis chez Stripe.
- Les événements Stripe sont acceptés seulement avec une **signature valide**.
- Un abonnement ne peut être écrit que par la fonction `app.apply_subscription` : le site peut lire l'abonnement, jamais le modifier directement (testé).
- La formule payée fixe les quotas (`app.agency_plans`, D-048). Une résiliation ramène l'agence aux quotas par défaut.
- Chaque ouverture du paiement ou du portail est inscrite au journal d'audit.

## Tests
- Tests unitaires de la règle d'accès : essai sans carte, essai avec carte, carte demandée, pas de second essai, abonnement, grâce, résiliation.
- Tests unitaires de la conversion Stripe vers ImmoPilot : statuts (« trialing » devient « essai »), formule, agence, fin d'essai.
- Tests des textes publics de l'essai (avec et sans paiement activé) et du tableau du fondateur.
- 3 tests d'intégration : écriture interdite au site, idempotence, résiliation, agence inconnue, statut « essai » (migration 0033).
- 1 scénario de bout en bout : page d'accueil, inscription, bandeau d'essai, page « Abonnement ». Sans clé Stripe, le paiement est annoncé « en cours d'activation ».

## Reste à faire avec le fondateur
- Créer le compte Stripe et transmettre la clé de test par le formulaire sécurisé.
- Créer les 4 prix et le point de réception, puis faire un essai complet avec la carte de test de Stripe : inscription, carte, 7 jours d'essai, puis premier débit (Stripe permet d'avancer le temps en mode test).
- Passage au paiement réel, après validation.
