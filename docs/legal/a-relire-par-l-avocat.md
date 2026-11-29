# Textes légaux d'ImmoPilot : guide de relecture pour l'avocat

- **Date** : 29 novembre 2026 · **Décision** : D-077
- **Statut** : **projets**, rédigés par Claude à partir du code réel du logiciel, **pas un avis juridique**. Chaque page affiche
  en haut « Version provisoire, en cours de relecture juridique » et sa date de version.
- **Méthode** : aucune information sur la société n'a été inventée ; aucune mesure de sécurité n'est annoncée si elle n'existe
  pas dans le code. Ce qui manque ou reste à décider est écrit **entre crochets et surligné** sur les pages
  (par exemple « [Raison sociale] »).

## 1. Les cinq textes

| Texte | Adresse sur le site | Fichier source |
|---|---|---|
| Mentions légales (LCEN, article 6) | `/mentions-legales` | `apps/web/src/app/(legal)/mentions-legales/page.tsx` |
| Conditions générales d'utilisation | `/cgu` | `apps/web/src/app/(legal)/cgu/page.tsx` |
| Conditions générales de vente | `/cgv` | `apps/web/src/app/(legal)/cgv/page.tsx` |
| Politique de confidentialité | `/confidentialite` | `apps/web/src/app/(legal)/confidentialite/page.tsx` |
| Contrat de traitement des données (RGPD, article 28) | `/contrat-de-traitement` | `apps/web/src/app/(legal)/contrat-de-traitement/page.tsx` |

Éléments communs (champs de la société, tableau des sous-traitants, services publics interrogés) :
`apps/web/src/app/(legal)/_legal/blocks.tsx`. Dates de version : `packages/domain/src/legal/documents.ts`.

Les pages s'impriment proprement (en-tête, sommaire et pied de page masqués) : « Imprimer » puis « Enregistrer en PDF »
dans le navigateur donne un document à annoter.

### Où le client accepte les textes

- **Inscription** : la phrase « En créant un compte, vous acceptez les CGU et la politique de confidentialité », avec les deux liens.
- **Création de l'agence** : case obligatoire « J'accepte, au nom de l'agence, les CGV et le contrat de traitement des données ».
  Le serveur refuse la création si la case n'est pas cochée. L'acceptation est enregistrée dans la base (table
  `app.legal_acceptances`, migration 0031) : agence, version des CGV, version du contrat de traitement, identifiant, nom et
  e-mail du gérant, date et heure. Elle ne peut être ni modifiée ni supprimée par le site.
- **Paramètres** : tous les membres voient la version acceptée, par qui et quand. Les agences créées avant ce chantier ne sont
  pas bloquées : leur gérant voit une invitation à accepter, et peut le faire depuis « Paramètres ».
- **Nouvelle version** : changer la date de version des CGV ou du contrat dans `packages/domain/src/legal/documents.ts`
  invite chaque gérant à accepter la nouvelle version, sans couper l'accès.

## 2. Champs à remplir par le fondateur

Tous dans `apps/web/src/app/(legal)/_legal/blocks.tsx`, objet `COMPANY` (renseigner `value`, le champ s'affiche alors
normalement sur toutes les pages) :

| Champ | Où il apparaît |
|---|---|
| Raison sociale | Toutes les pages |
| Forme juridique | Mentions légales |
| Montant du capital social | Mentions légales |
| Adresse du siège social | Mentions légales, confidentialité |
| Ville et numéro d'immatriculation au RCS | Mentions légales |
| Numéro SIRET | Mentions légales |
| Numéro de TVA intracommunautaire | Mentions légales |
| Nom et qualité du directeur de la publication | Mentions légales |
| Adresse e-mail de contact | Mentions légales, CGU, CGV, contrat de traitement |
| Numéro de téléphone | Mentions légales |
| Adresse e-mail pour les données personnelles | Mentions légales, confidentialité |
| Délégué à la protection des données (s'il est désigné) | Confidentialité |
| Ville du tribunal compétent | CGV |
| Médiateur de la consommation (si la formule Investisseur est vendue à des particuliers) | CGV |

Autres crochets à compléter dans les textes eux-mêmes :

- **hébergeurs** : téléphone de Vercel ; raison sociale, adresse et téléphone de Supabase (voir section 3) ;
- **entités contractantes** de Supabase, Anthropic, Brevo et Stripe, et la garantie de transfert retenue pour chacun ;
- **durées** encore à fixer : compte après sa fermeture, journal des appels à l'IA, abonnement après sa fin, échanges avec
  l'assistance, preuve d'acceptation après la fin du contrat (5 ans proposés), conservation des données d'une agence sans
  formule avant suppression (3 mois proposés), effacement des sauvegardes ;
- **délais** : prévenance avant modification des CGU, des CGV ou des prix (30 jours proposés), notification d'une violation
  au client (48 heures proposées), information avant un nouveau sous-traitant (30 jours proposés), préavis d'audit
  (30 jours, une fois par an proposés), mise en demeure avant résiliation (15 jours), préavis d'arrêt du service (3 mois),
  confidentialité après le contrat (2 ans), force majeure (30 jours) ;
- **montants** : taux des pénalités de retard ; plafond de responsabilité (12 mois de facturation proposés).

## 3. Sources officielles consultées (adresses)

- **Vercel** : « Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis ». Adresse donnée par la page
  officielle [Privacy Notice de Vercel](https://vercel.com/legal/privacy-notice) (en vigueur le 1er juin 2026), lue le
  28 novembre 2026 **par l'intermédiaire d'un moteur de recherche** : le site vercel.com n'était pas joignable depuis
  l'environnement de travail. Les mêmes coordonnées figurent dans l'avenant de traitement de Vercel
  ([DPA](https://vercel.com/legal/dpa)). **À revérifier en ouvrant la page.** Vercel ne publie pas de numéro de
  téléphone : à obtenir (la LCEN demande le téléphone de l'hébergeur).
- **Supabase** : **non renseigné**. Les documents publics citent deux entités, Supabase Pte. Ltd. (Singapour, éditrice de
  la [politique de confidentialité](https://supabase.com/privacy)) et Supabase, Inc. (Delaware, citée par les
  [conditions d'utilisation](https://supabase.com/terms) et l'avenant de traitement). L'entité contractante dépend du
  compte : à vérifier dans le tableau de bord Supabase du projet.
- **CNIL** : « 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07 », adresse du service des plaintes
  ([cnil.fr, porter plainte](https://www.cnil.fr/fr/falc-porter-plainte)).
- Régions d'hébergement : `cdg1` (Paris) pour le site, dans `apps/web/vercel.json` ; `eu-west-3` (Paris) pour la base,
  dans `docs/deploiement-preprod.md`.

## 4. Points à valider

### 4.1 Questions générales

1. **Rôles** : ImmoPilot responsable de traitement (comptes, connexion, facturation, sécurité, mesure d'audience, preuve
   d'acceptation, statistiques de la plateforme) et sous-traitant des agences pour les données de leurs clients, y compris
   la page « Estimez votre bien » et le journal d'activité. La qualification de l'empreinte d'adresse IP qui limite les
   envois de cette page (classée côté ImmoPilot, sécurité de la plateforme) est-elle juste ?
2. **Formule d'inscription** : la phrase demandée est « vous acceptez les CGU et la politique de confidentialité ». Une
   politique de confidentialité ne s'accepte pas, elle s'affiche (information, articles 13 et 14 du RGPD). Proposition :
   « … vous acceptez les CGU et reconnaissez avoir pris connaissance de la politique de confidentialité ».
3. **Valeur de la case cochée** comme acceptation de CGV entre professionnels, et preuve conservée (nom, e-mail,
   identifiant, versions, date). Faut-il conserver le texte intégral de chaque version (aujourd'hui : la date de version
   et l'historique du code) ?
4. **Pouvoir du gérant** d'engager l'entreprise : la CGU lui fait déclarer ce pouvoir. Suffisant ?
5. **Preuve après la fin du contrat** : la ligne d'acceptation est supprimée avec l'agence (suppression en cascade). Le
   logiciel ne permet pas aujourd'hui de supprimer une agence. Faut-il la conserver séparément (prescription) ?

### 4.2 Mentions légales

6. Procédure de signalement de contenu illicite : LCEN (article 6) et règlement (UE) 2022/2065 sur les services numériques
   (point de contact, motivation des décisions). ImmoPilot héberge les annonces et photos des agences.
7. Licence exacte de chaque jeu de données publiques (DVF, ADEME, Géorisques, ANIL, BAN, IGN, zonage).
8. Titularité de la marque « ImmoPilot » et du nom de domaine.

### 4.3 CGU

9. **Public de la formule Investisseur** : professionnels seulement, ou aussi des particuliers ? Toute la partie
   consommateurs des CGV en dépend.
10. **Suivi d'activité des salariés** (pilotage du gérant, journal) : information préalable des salariés et du CSE
    (question n° 9 de la fiche juridique).
11. Références de la prospection (article L223-1 du Code de la consommation depuis le 11/08/2026, article L34-5 du CPCE).
12. Base légale de l'interdiction de réidentification des données DVF (Livre des procédures fiscales) et condition de
    non-indexation (question n° 7 de la fiche juridique).
13. **IA, article 50 du règlement (UE) 2024/1689** : l'assistant indique que ses réponses sont produites par l'IA, et les
    demandes d'approbation et analyses le signalent ; une annonce approuvée puis enregistrée n'est **pas** marquée comme
    rédigée par l'IA. Faut-il la marquer, et sous quelle forme (question n° 2 de la fiche juridique) ?
14. Limitation de responsabilité pour les estimations, simulations et contenus générés (question n° 8).
15. Règle de compétence (tribunal de commerce entre professionnels, règles légales pour un consommateur).

### 4.4 CGV

16. **Essai gratuit, décision du fondateur D-079** : 7 jours, carte bancaire enregistrée chez Stripe au départ, aucun débit
    pendant l'essai, prélèvement automatique de la formule choisie à la fin de l'essai sauf résiliation avant, résiliation
    possible à tout moment depuis l'espace du gérant. Points à valider :
    - un rappel avant la fin de l'essai (obligatoire pour un consommateur ? bonne pratique pour un professionnel) ;
    - fonctionnement retenu dans le logiciel (D-079) : l'essai commence quand le gérant enregistre sa carte ; les quotas de
      la formule choisie s'appliquent ; une agence déjà abonnée une fois n'a pas de second essai. Aucune vraie agence n'a été
      créée avec l'ancien essai de 14 jours (seulement des comptes de test en préproduction).
    La durée affichée dans les CGV est lue dans la règle du logiciel (`TRIAL_DAYS`).
17. **Résiliation** : prise d'effet (fin de la période payée ou immédiate) et changement de formule : cela dépend du
    réglage du portail Stripe, à vérifier dans le tableau de bord Stripe. Non-remboursement de la période en cours.
18. **Pénalités de retard** (article L441-10 du Code de commerce) et indemnité forfaitaire de 40 € (article D441-5) :
    taux à fixer.
19. **Factures** émises par Stripe : mentions obligatoires (article L441-9 du Code de commerce) et TVA à configurer.
20. **Plafond de responsabilité** et exclusions.
21. **Conservation après la fin** : durée avant suppression des données d'une agence sans formule (aujourd'hui : rien n'est
    jamais supprimé).
22. **Clients consommateurs** (si la formule Investisseur leur est ouverte) : droit de rétractation (articles L221-18 et
    L221-25), formulaire type, garantie de conformité des services numériques (articles L224-25-12 et suivants), médiateur
    (article L612-1), règles des contrats reconduits tacitement.
23. **Crédits IA à l'usage** : la facturation sur la facture suivante est testée avec des factures simulées, pas encore contre
    Stripe (D-065). Pendant l'essai, ils ne sont pas facturés : au-delà du quota de la formule, l'usage de l'IA s'arrête jusqu'au premier paiement (D-079).

### 4.5 Politique de confidentialité

24. **Bases légales** : contrat pour le gérant ; intérêt légitime pour les membres invités ; intérêt légitime pour la mesure
    d'audience sans cookie (empreinte du jour, sans dépôt ni lecture dans le terminal) : exemption de consentement au regard
    de l'article 82 de la loi Informatique et Libertés ?
25. **Durées à fixer** (liste en section 2). Durées réelles déjà appliquées par la base : sessions effacées 7 jours après leur
    expiration, jetons et compteurs de tentatives un jour après, journal d'activité 1 an, visites 13 mois, empreintes IP de
    la page d'estimation 2 jours, contacts sans échange depuis 3 ans signalés au gérant sans effacement d'office
    (migrations 0028, 0029 et 0030, D-078).
26. **Transferts** : garantie retenue pour Vercel, Supabase, Anthropic, Stripe et Brevo ; accès possible depuis les
    États-Unis même avec un hébergement à Paris.
27. **Journaux techniques de Vercel** (adresses IP des requêtes) : durée de conservation à vérifier.
28. **Fonds de carte IGN** : le navigateur les charge directement depuis data.geopf.fr, qui reçoit l'adresse IP. Mention
    suffisante ?
29. **Délégué à la protection des données** : obligatoire ou non pour ImmoPilot (traitement à grande échelle pour le
    compte des agences) ?
30. **Anthropic** : absence d'utilisation des données pour l'entraînement et durée de conservation dans ses conditions
    commerciales et son avenant de traitement.

### 4.6 Contrat de traitement des données

31. Délai de notification d'une violation (48 heures proposées) et canal (e-mail au gérant : l'envoi d'e-mails n'est pas encore
    en service).
32. Information préalable avant un nouveau sous-traitant (30 jours proposés) et droit d'opposition par la résiliation.
33. Audits : fréquence, préavis, frais, confidentialité.
34. Restitution et suppression : délai, sauvegardes, attestation. La suppression en fin de contrat n'est **pas encore
    automatisée** : elle se fait sur demande.
35. Registre des activités du sous-traitant (article 30.2) : à établir.
36. Confidentialité de l'équipe de l'Éditeur : préciser les personnes habilitées à l'accès d'administration de la base.
37. Stripe exclu de la liste des sous-traitants ultérieurs (il ne reçoit aucune donnée des clients des agences) : correct ?
38. Services publics interrogés (IGN, ADEME, Géorisques, API Géo) : ils reçoivent une adresse, une position ou une commune,
    jamais un nom ni une coordonnée. Ni sous-traitants ni destinataires au sens strict ?
39. Texte d'information de la page « Estimez votre bien » (D-067), publié par l'agence responsable de traitement.
40. Annexe 2 : la liste sépare les mesures en place de celles prévues avant l'accueil d'agences réelles. Formulation
    acceptable pour un contrat signé dès maintenant ?

## 5. Écarts entre le logiciel et les textes (à corriger dans le logiciel)

Relevés en rédigeant. Les textes ne promettent rien de ce qui suit ; ils le signalent entre crochets.

| Écart | Conséquence dans les textes |
|---|---|
| Pas de fermeture de compte, ni de changement de nom, d'e-mail ou de mot de passe dans le logiciel | Droits d'effacement et de rectification : sur demande par e-mail |
| Pas de suppression automatique des données à la fin du contrat | Réalisée sur demande en attendant |
| Photos absentes de l'export complet | Signalé dans les CGV et le contrat de traitement |
| Export complet impossible pour un gérant sans double authentification une fois l'accès suspendu (la page « Sécurité » est alors inaccessible) | Export envoyé par l'Éditeur sur demande |
| Utilisateurs supplémentaires de la formule Agency : pas d'achat en ligne | Modalités à préciser |
| La description de la formule Pro annonçait « PDF à votre marque », fonction qui n'existe pas | **Retirée de la grille le 2026-11-29** (demande du fondateur) ; non reprise dans les CGV |
| Annonce rédigée par l'IA non marquée après approbation | Point 13 |
| Connexion entre le site et la base sans chiffrement imposé par le code | Listé dans les mesures prévues (annexe 2) |
| Pas de contrôle automatique régulier des failles des bibliothèques | Listé dans les mesures prévues (annexe 2) |
| Pas d'e-mail de confirmation de commande ni de rappel avant la fin de l'essai | Prévu avec Brevo |
| Textes « 14 jours sans carte » encore présents dans le logiciel (accueil, connexion, abonnement) | Mis à jour par le chantier D-079 |

## 6. Après la relecture

1. Remplir `COMPANY` et corriger les textes selon les remarques de l'avocat.
2. Retirer le bandeau « Version provisoire » (composant `LegalPage`) et mettre à jour la date de version des textes modifiés
   dans `packages/domain/src/legal/documents.ts`.
3. Si les CGV ou le contrat de traitement changent, les gérants sont invités à accepter la nouvelle version dans le logiciel.
