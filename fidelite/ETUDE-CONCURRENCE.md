# Étude de la concurrence — cartes de fidélité Apple Wallet / Google Wallet

Date : 2026-12-03. Phase 0.

## ⚠️ À lire d'abord : limites de cette étude
Le réseau de la session de travail **bloque** les sites suivants : revoila.app, instagram.com,
facebook.com (donc la bibliothèque publicitaire Meta), tiktok.com, capterra.com, trustpilot.com,
reddit.com, developers.google.com. Les agents n'ont donc **pas pu lire ces pages directement** :
tout vient des **extraits du moteur de recherche**, qui citent ces pages et des annuaires
(Capterra, G2, GetApp, La Fabrique du Net…).
- Les **prix** sont à revérifier sur les sites officiels (les sources se contredisent parfois).
- Les **réseaux sociaux et publicités** n'ont **pas pu être analysés** (aucun post, aucune pub vue).
  À vérifier à la main (liens en partie 6).
- « Non trouvé » veut dire « la recherche n'a rien donné », pas « la fonction n'existe pas ».
- Règle respectée : on reprend des **idées de fonctionnalités**, jamais les noms, logos, textes,
  visuels ou design des concurrents.

---

## 1. Revoila — le concurrent principal

### Qui ils sont
- Startup de **Lyon**, 2 à 10 personnes, création annoncée en **2026** (La Fabrique du Net,
  Les Pépites Tech). Fondateurs et levée de fonds : non trouvés.
- Chiffres affichés sur leur accueil : 20 000 cartes créées, 300 000 membres, 1 000 restaurants
  partenaires. **Déclaratifs, non vérifiés**, et très élevés pour une société aussi jeune.
- Appli **« Revoila Scanner »** (App Store + Google Play) pour le personnel ; tableau de bord web
  sur un sous-domaine « pro ».

### Leurs arguments de vente (résumés)
- Fidélité directement dans Apple Wallet et Google Wallet, remplace la carte en carton.
- Pas d'appli, pas de compte, pas de mot de passe pour le client : un QR code et c'est fait.
- Notifications sur l'écran verrouillé **gratuites et illimitées** (pas de coût par SMS).
- Pas de terminal à acheter, pas de branchement à la caisse : un smartphone suffit.
- Budget maîtrisé, formules claires.

### Fonctionnalités relevées
| Fonction | Revoila |
|---|---|
| Tampons, points, cashback, réductions/paliers | ✔ (4 mécaniques) |
| Notifications manuelles sur écran verrouillé | ✔ |
| Relance automatique des inactifs | ✔ (contrôle quotidien, 30 jours par défaut) |
| Notifications géolocalisées | ✔ (1 adresse en entrée de gamme, 10 en haut de gamme) |
| Parrainage | ✔ seulement formules moyenne et haute |
| Collecte d'avis | ✔ (plateforme non précisée, formule incertaine) |
| Accès scanner employés + permissions manager | ✔ |
| Plusieurs tampons en un scan | ✔ |
| Segmentation des clients | ✔ (cité par un annuaire) |
| Inscription par QR code ou tag NFC | ✔ |
| Statistiques avancées, export, intégration caisse, carte cadeau, API | non trouvé |
| Témoignages clients nommés | non trouvé |

### Tarifs (⚠️ contradictoires selon les pages)
| Formule | Page française | Page anglaise | Contenu |
|---|---|---|---|
| Entrée (« Start ») | 22,5 €/mois en annuel (un autre extrait dit 27 €) | 25 €/mois, 21 € en annuel | 1 carte, 1 accès scanner, 1 adresse géoloc, clients illimités, pas de parrainage |
| Milieu (« Grow ») | 39,5 €/mois | 45 €/mois, 38 € en annuel | 3 cartes, 10 accès scanner, parrainage |
| Haut (« Business ») | 87 €/mois | 85 €/mois | 10 cartes, 10 adresses géoloc |
Essai : **14 jours** (fiche Google Play, qui nomme les formules autrement : Starter, Pro, Business).
Le prompt du fondateur cite 27 / 47 / 87 € : ce sont probablement d'anciens prix ou des prix mensuels
sans engagement. **À revérifier sur [revoila.app/tarifs](https://revoila.app/tarifs/).**

### Cible
Café, restaurant, bar, boulangerie, coiffeur, institut, food truck, boutique, fleuriste, salle de
sport ; articles de blog par métier (coiffure, station de lavage auto). Commerces indépendants ;
le haut de gamme vise les commerces à plusieurs adresses. Villes et clients nommés : non trouvés.

### Faiblesses repérées
1. **Prix incohérents** entre versions du site et fiche d'appli : manque de clarté.
2. **Aucun témoignage vérifiable**, chiffres de traction invérifiables.
3. Entrée de gamme très limitée : **1 seul accès scanner**, pas de parrainage.
4. Essai court (14 jours).
5. Pas de mise en avant de l'**argent rapporté** au commerçant ni d'assistant d'actions (non trouvé).
6. Le personnel doit **installer une appli** scanner (nous : page web installable, rien à télécharger).
7. Collecte d'avis floue ; pas d'intégration caisse ; pas de jeu ni de niveaux VIP visibles.

---

## 2. Les autres concurrents

| Acteur | Pays | Prix d'entrée | Essai | Points forts | Faiblesses |
|---|---|---|---|---|---|
| **WalletMe** | Belgique (BE, FR, LU) | 39 € HT/mois (Pro 59, Business 99) | 7 j | Connexion aux caisses SumUp, Loyverse, Odoo ; caisse sur tablette ; données en UE | Cher, essai court |
| **Fidtap** | France (fiche FR) | 17 €/mois en annuel (une autre fiche dit 20 €) | **30 j sans CB** | Prix bas, essai long, crédit en 2 s | Peu de fonctions documentées, peu visible |
| **MyFidelity** | non trouvé | 29,99 €/mois annuel, 34,99 € sans engagement (Pro 59,99 / 64,99) | 14 j, **CB exigée** | Cartes illimitées, IA, multi-boutiques, export, anti-fraude | CB dès l'essai, pas de géoloc ni parrainage visibles |
| **Pushwoosh** | international | gratuit annoncé, puis à l'usage | — | Vraies cartes Wallet (points, tampons, paliers), mais c'est un **outil de push généraliste** | Le commerçant doit fournir **son propre certificat Apple** : inaccessible à un petit commerce |
| **Boomerangme** | international (FR couvert) | ~69 $/mois | non trouvé | Très complet : tampons, points, cashback, abonnement, géoloc, parrainage | Prix en dollars, SMS payants à part (Twilio), plaintes sur les remboursements, jugé complexe |
| **Loopy Loyalty** | anglophone | 25 $/mois (Growth 69 $, Ultimate 95 $) | 15 j sans CB | Géoloc automatique, sous-comptes employés, multi-boutiques | Pas en français, ajout Android critiqué, appli scanner qui plante (avis) |
| **Stamp Me** | Australie/UK | 49 $/mois | 30 j sans CB | Tampons, push + SMS, parrainage | Passe par sa propre appli client ; Wallet incertain ; cher |
| **Zerosix** | France (2014) | 49 € HT/mois/établissement **+ 190 € HT de mise en service** | non trouvé | 60+ caisses connectées, VIP, parrainage, SMS/e-mail | Frais de mise en service, vise les réseaux |
| **Captain Wallet (Brevo)** | France | sur devis | — | Référence des grandes enseignes | Pas fait pour les petits commerces |
| **LesHabitués** | France | non étudié | — | Fidélité + prépaiement pour commerces de proximité | (marque à éviter pour notre nom) |
Autres repérés, non étudiés : Kivly (29 €/mois), Loyaltify (16 €/mois), StampyWallet, Fidelatoo,
Quardy, Fidiz, Fidzee, Fidélinum, FidéliQR, Waloy, FidWallet, CagnotPro, programme de fidélité SumUp.

**Lecture du marché**
- L'entrée de gamme se situe entre **16 et 39 € par mois**. Nos 19 € TTC (≈ 15,83 € HT) sont parmi
  les moins chers, et **190 € TTC/an** (≈ 15,83 € TTC/mois) bat Fidtap en annuel.
- Les essais les plus généreux : 30 jours **sans carte bancaire** (Fidtap, Stamp Me).
- « Dans le Wallet, sans appli, avec un QR code » : **tout le monde le dit**. Ce n'est plus un
  argument différenciant ; il faut vendre un **résultat** (clients qui reviennent, euros gagnés).
- Aucun acteur trouvé ne met en avant l'**assistant d'actions**, le **club du quartier** ni le
  **rappel calé sur le rythme du client** ; la demande d'avis existe chez Revoila mais reste floue :
  nos trous à occuper.

---

## 3. Ce que les commerçants et les clients reprochent (avis publics)
Échantillon faible : les acteurs français n'ont presque **aucun avis public** (Revoila, WalletMe,
Fidtap, MyFidelity : « aucun avis vérifié »). Les reproches viennent surtout des outils anglophones.

**Commerçants** (du plus fréquent au moins fréquent)
1. Fonctions limitées, **pas d'intégration caisse** (Loopy, Boomerangme, RepeatRewards).
2. **Clients Android** qui n'arrivent pas à ajouter la carte ; pop-ups d'inscription gênants (Loopy).
3. Prix jugé trop élevé ; **remboursements ignorés** (Boomerangme sur Trustpilot).
4. Mise en place difficile, **support absent**, certificat Apple à payer soi-même (PassKit).
5. **Appli scanner qui plante** au moment d'encaisser, boucles de connexion (Loopy Stamper).
6. Trop compliqué à cause du nombre de fonctions (Boomerangme).
7. Export des données peu pratique (pas de choix des dates/champs).
8. Rendu visuel basique.
9. SMS en double ou non reçus (Square).
10. **Employés à former** : sans une phrase à dire au comptoir, personne ne parle du programme.

**Clients finaux**
- Devoir **installer une appli** (seuls 32 % accepteraient, Bizrate ; 58 % moins enclins, Harris/Wilbur).
- **Trop de notifications** : 1re frustration pour 32 % des utilisateurs d'applis de fidélité (Royaume-Uni).
- Formulaires longs, peur du spam, trop de données demandées.
- Récompense **trop lointaine** : 35 % des Français ont abandonné un programme pour ça (SumUp).
- Carte papier oubliée ou perdue ; cartes à récupérer quand une appli ferme (fin de Stocard).

**Ce qu'ils apprécient** : simplicité, support réactif, pas d'appli pour le client, pouvoir
ajouter un tampon oublié à la main.

**Chiffres utiles (avec réserves)**
- France : **≈ 63-65 % d'Android**, ≈ 35 % d'iPhone (StatCounter 2026, via sites secondaires)
  → Google Wallet est aussi important qu'Apple Wallet.
- 50 % des Français connaissent le wallet mobile ; 86 % de ceux qui l'utilisent y rangent des cartes
  de fidélité (Ifop pour Captain Wallet).
- 65 % des Français préfèrent des **petites récompenses rapides** ; 55 % changeraient de commerce
  pour un meilleur programme ; 36 % préfèrent encore la carte physique (SumUp 2026).
- 82 % des Français sont membres d'au moins un programme (YouGov 2026).
- Efficacité réelle sur le panier ou le taux de retour : **aucune source indépendante trouvée**.

---

## 4. Règles d'Apple Wallet et de Google Wallet pour les notifications
Sources officielles Apple lues en entier ; pages Google lues via extraits (à relire avant de coder).

**Apple Wallet**
- Une notification apparaît quand **la valeur d'un champ change** et que ce champ a un
  `changeMessage` (avec `%@`). Mécanique : push APNs vide → l'iPhone recharge la carte depuis notre
  serveur. Sans changement de valeur : mise à jour silencieuse.
- Apple **ne publie aucun quota**, mais fusionne les pushes rapprochés ; un développeur signale un
  blocage après ~30 min de mises à jour en rafale. Des éditeurs annoncent 10 à 20/jour (non vérifié).
- ⚠️ Le guide de design d'Apple dit de **ne jamais utiliser les change messages pour du marketing**,
  alors que la page commerciale d'Apple sur les cartes de fidélité vante les offres et campagnes.
  Il n'y a pas de validation par Apple pour les cartes : le vrai risque est que le client **coupe
  les mises à jour ou supprime la carte**. D'où notre garde-fou anti-spam.
- **Géolocalisation** : jusqu'à **10 lieux** par carte, avec un texte choisi (`relevantText`) ;
  le rayon ne peut qu'être réduit. Ce n'est **pas une vraie notification** : la carte est
  **suggérée sur l'écran verrouillé** à l'approche (le client peut le désactiver par carte).
  Gratuit et hors quota. À tester sur un vrai iPhone.
- `relevantDate` est déprécié (remplacé par `relevantDates`), surtout pour billets et embarquements.
- **NFC** : demande un certificat Apple spécial (VAS) obtenu sur dossier, souvent **des mois
  d'attente**, et un terminal certifié. → Notre « sticker NFC » sera un simple tag qui **ouvre la
  page d'inscription** (aucune autorisation Apple nécessaire), pas le NFC du Wallet.
- Liens cliquables possibles au dos de la carte (parrainage, avis Google, site).

**Google Wallet**
- Message `addMessage` avec `TEXT_AND_NOTIFY` = message au dos + notification.
- **Limite : 3 notifications par carte et par 24 h** (lue via les extraits de la documentation Google), au-delà erreur de quota ; Google
  peut réduire ce quota en cas de spam. Le client doit avoir activé les notifications.
- Changement de solde de points (`loyaltyPoints.balance`) avec `notifyPreference: notifyOnUpdate`
  → notification (compte dans le même quota, probablement).
- Géolocalisation : `merchantLocations`, **10 max** ; **Google choisit seul** le rayon et le texte.
- Compte émetteur : démarre en **mode démo** (cartes marquées « TEST ONLY », seulement pour des
  comptes de test) ; passage en production sur demande, relecture ~2 jours ouvrés (2023, à revérifier).
- Lien « Ajouter à Google Wallet » = `pay.google.com/gp/v/save/<JWT>` ; créer classe et objet par
  l'API, puis ne mettre que l'identifiant dans le JWT (< 1 800 caractères).

**Ce que nous en retenons (intégré dans SPEC.md)**
1. Un champ dédié « Message » au dos de la carte Apple, qui change à chaque notification.
2. Plafond absolu de **3 notifications par carte et par 24 h, tous types confondus** (règle Google
   appliquée aussi à Apple), et garde-fou promotionnel par défaut **1 tous les 2 jours**.
3. Les notifications de **service** (tampon reçu, récompense gagnée, niveau VIP) passent le mieux :
   elles sont utiles et conformes partout. Les offres sont envoyées avec parcimonie.
4. Pas d'envoi la nuit ; regroupement des mises à jour rapprochées ; file d'envoi unique avec
   gestion des erreurs de quota (bascule en message sans notification).
5. La géolocalisation est un **bonus gratuit** qui ne consomme pas le quota.

---

## 5. Réseaux sociaux et publicités
**Non analysables depuis la session** (sites bloqués). Ce qu'on sait :
- Revoila a un compte Instagram **@heyrevoila** (lien présent dans leur site). Abonnés, fréquence,
  formats : non vus. TikTok, Threads, Facebook, LinkedIn, YouTube : non trouvés.
- WalletMe, Fidtap, MyFidelity : aucun compte trouvé par la recherche.
- Publicités : **aucune vue**. Aucun article ne mentionne de campagne.

**À vérifier à la main par le fondateur (5 minutes, sur téléphone)** :
- Bibliothèque publicitaire Meta : https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=FR&q=revoila
  (refaire la recherche avec « walletme », « fidtap », « myfidelity », « carte de fidélité wallet »)
- Google : https://adstransparency.google.com/?region=FR (chercher « Revoila »)
- TikTok : https://library.tiktok.com/ads
- Instagram : https://www.instagram.com/heyrevoila/

**Idées marketing pour nous (déduites, sans copier)**
1. Vendre un **résultat**, pas la technique : « tes clients reviennent, tu vois combien ça te
   rapporte en euros ».
2. Vidéos courtes (Reels/TikTok) qui montrent **en 10 secondes** : scan de l'affiche → carte dans
   le Wallet → notification sur l'écran verrouillé.
3. Une page et une vidéo **par métier** (coiffeur, boulangerie, barbier, café…) avec des exemples
   d'offres prêtes.
4. **Prix affiché clairement** + 30 jours d'essai : c'est la norme du marché, il faut faire au moins aussi bien.
5. De **vrais** témoignages, ville par ville, avec accord écrit, dès les premiers commerçants
   (jamais de faux).

---

## 6. Synthèse

### Ce qu'ils font bien (à égaler au minimum)
- Carte Apple + Google Wallet sans appli ni compte pour le client.
- Tampons, points, cashback, réductions, paliers.
- Notifications illimitées : manuelles, relance des inactifs, géolocalisées.
- Accès scanner employés avec permissions, plusieurs tampons en un scan.
- Parrainage, collecte d'avis, modification de la carte sans réimprimer l'affiche.
- Données en UE, essai gratuit, prix simples, sans engagement.
- Connexion aux caisses (WalletMe, Zerosix) — **à prévoir plus tard** (SumUp en premier).

### Leurs faiblesses (à battre)
1. Prix incohérents ou chers (39 €+ chez WalletMe, frais de mise en service chez Zerosix).
2. Essais courts (7 à 15 jours) ou avec carte bancaire.
3. Entrée de gamme bridée (1 seul accès scanner chez Revoila).
4. Appli scanner à installer, qui plante parfois.
5. Ajout difficile sur Android, pop-ups qui gênent l'inscription.
6. Aucun chiffre en euros pour le commerçant, pas d'assistant qui dit quoi faire.
7. Support lent, remboursements ignorés.
8. Outils anglophones en dollars, ou outils techniques (certificat Apple à fournir).

### Leur cible
Commerces indépendants de proximité : cafés, restaurants, boulangeries, coiffeurs, barbiers,
instituts, boutiques, fleuristes, salles de sport, food trucks, stations de lavage. Villes : non
trouvées (Revoila est lyonnais).

### Leurs messages publicitaires
Non vus directement. Messages répétés sur leurs sites : « sans appli », « dans le Wallet »,
« notifications gratuites sur l'écran verrouillé », « pas de matériel à acheter ».

### Nos idées pour faire mieux
1. **Inscription en 2 appuis** (un champ, saisie automatique, bon Wallet détecté) — et un
   chronomètre dans nos tests pour garantir moins de 10 s.
2. **Google Wallet soigné autant qu'Apple** (65 % d'Android en France).
3. **Scanner dans le navigateur** (rien à installer, page installable), tampon manuel de secours,
   annulation 5 min, statistiques de scans par employé.
4. **L'argent rapporté en euros** comparé au mois dernier + **assistant d'actions** en 1 clic.
5. **Rappel calé sur le rythme de chaque client** (aucun concurrent trouvé ne le propose).
6. **Garde-fou anti-spam** et plafond calé sur les règles Google : les clients gardent la carte.
7. **Récompenses courtes par défaut** (5 à 8 tampons selon le métier) — 65 % des Français
   préfèrent des petites récompenses rapides.
8. **Modèles par métier** prêts en 1 clic, avec une **phrase à dire au comptoir** pour les employés.
9. **Club du quartier** et **jeu** à l'inscription : aucun concurrent trouvé ne les propose.
   **Demande d'avis Google automatique après N passages** : Revoila collecte des avis, mais sans
   détail visible ; on fera mieux (déclenchement automatique, lien direct, suivi des résultats).
10. **Prix bas et clairs**, 30 jours d'essai, résiliation et remboursement en 1 clic, export CSV
    avec choix des dates et des champs.
11. Kit de communication complet généré automatiquement (affiche, vitrine, chevalet, post, story).
12. Plus tard : connexion aux caisses (SumUp d'abord) pour créditer sans scanner.

---

## 7. Propositions de noms
Disponibilité vérifiée le 2026-12-03 avec l'outil de domaines de Shopify (qui interroge les
registres ; testé sur des cas connus), les registres officiels étant bloqués depuis la session. C'est une photo à l'instant T : **réserver vite** le nom choisi. Conflits
de marque : recherche web rapide seulement ; **une recherche INPI** (https://data.inpi.fr) est à
faire avant de déposer le nom.

| # | Nom | Domaine disponible | Idée | Conflit repéré |
|---|---|---|---|---|
| 1 | **Bon Retour** | **bonretour.app** (.fr pris) | Ce qu'on dit à un habitué qui revient ; la promesse même du produit | aucun trouvé |
| 2 | **Tamponnez** | **tamponnez.app** et **tamponnez.fr** (et .com) | Verbe d'action, on comprend tout de suite (tampons) | aucun trouvé |
| 3 | **À la prochaine** | **alaprochaine.app** (et .com ; .fr pris) | Ce qu'on dit en rendant la monnaie : le client va revenir | aucun trouvé |
| 4 | **Passou** | **passou.app** et **passou.fr** | Court, sympa, évoque le « passage » en boutique et le « pass » Wallet | faible : « Gwassou » (appli iPad de fidélité) |
| 5 | **Clin d'œil** | **clindoeil.app** | Le petit geste du commerçant envers ses habitués | aucun trouvé (mot courant, marque plus faible) |

Noms écartés : « L'Habitué » / « Les Habitués » (marque LesHabitués existante, même secteur),
« Rebond » (appli de fidélité roumaine), « Revenez » et « Revoyons » (trop proches de Revoila),
« Tampy »/« Tampoo » (connotation hygiénique), « Fidelo », « Fideliz », « Fidzy » (marques proches).

**Ma recommandation : « Bon Retour » (bonretour.app)** — c'est exactement la promesse (faire
revenir), facile à dire au comptoir, chaleureux, et aucun concurrent repéré.
Second choix : « Tamponnez », le seul avec .app **et** .fr libres.

---

## 8. Sources principales
Revoila : https://revoila.app/tarifs/ · https://revoila.app/en/ · https://revoila.app/en/blogs/what-is-a-digital-loyalty-card/ ·
https://revoila.app/en/blogs/best-loyalty-program-hair-salons/ · https://pro.revoila.app/legal/confidentialite?lang=en ·
https://apps.apple.com/fr/app/revoila-scanner/id6782852448 · https://play.google.com/store/apps/details?id=app.revoila.pro ·
https://www.lafabriquedunet.fr/logiciel/revoila · https://lespepitestech.com/node/34831
Concurrents : https://www.lafabriquedunet.fr/logiciel/walletme · https://www.capterra.com/p/10045050/Fidtap/ ·
https://www.getapp.com/all-software/a/myfidelity/ · https://www.pushwoosh.com/fr/products/digital-loyalty-card/ ·
https://docs.pushwoosh.com/product/messaging-channels/apple-wallet-passes/ · https://www.capterra.com/p/241848/Boomerangme ·
https://www.g2.com/products/boomerangme/pricing · https://www.loopyloyalty.com/pricing · https://www.loopyloyalty.com/features/messaging/ ·
https://stampme.com/ · https://www.lafabriquedunet.fr/logiciel/zerosix · https://www.brevo.com/fr/features/wallet/ · https://passkit.com/pricing/faq/
Avis : https://www.capterra.com/p/160859/Loopy-Loyalty/reviews · https://dk.trustpilot.com/review/boomerangme.biz ·
https://sourceforge.net/software/product/PassKit · https://marlvel.ai/apps/loopy-loyalty-stamper ·
https://community.squareup.com/t5/Customer-Engagement/Customer-Loyalty-Part-2-My-Experiences-with-Rewards-Programs/m-p/266367 ·
https://bizrateinsights.com/?p=26701 · https://retailtimes.co.uk/points-pricing-and-personalisation-new-research-highlights-hits-and-misses-for-loyalty-apps/ ·
https://www.sumup.com/fr-fr/press/sumup-lance-son-programme-de-fidelite/ · https://yougov.com/fr-fr/articles/55888-programmes-de-fidelite-ce-que-les-francais-attendent-vraiment-des-marques ·
https://leclaireur.fnac.com/article/586715-ios-contre-android-le-fosse-generationnel-se-creuse-en-france/
Wallets : https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/PassKit_PG/Updating.html ·
https://developer.apple.com/documentation/walletpasses/passfieldcontent · https://developer.apple.com/design/human-interface-guidelines/wallet ·
https://developer.apple.com/wallet/loyalty-passes/ · https://developer.apple.com/documentation/walletpasses/showing-a-pass-on-the-lock-screen ·
https://developers.google.com/wallet/retail/loyalty-cards/use-cases/trigger-push-notifications ·
https://developers.google.com/wallet/reference/rest/v1/loyaltyobject · https://developers.google.com/wallet/retail/loyalty-cards/getting-started/issuer-onboarding ·
https://developers.google.com/wallet/generic/use-cases/jwt
