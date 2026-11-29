# E-mails du logiciel (Brevo, D-076)

Date : 2026-11-29.

## En bref
- Le logiciel sait envoyer ses e-mails par **Brevo** : lien « Mot de passe oublié », confirmation de l'adresse à l'inscription, invitations des collaborateurs.
- **Tout est éteint tant que la clé Brevo n'est pas ajoutée dans Vercel.** Le site se comporte alors exactement comme avant.
- Pour l'allumer : créer le compte Brevo, valider l'adresse ou le domaine d'envoi, créer une clé, l'ajouter dans Vercel (pas à pas ci-dessous, environ 20 minutes, plus le délai de validation du domaine).
- **Ce qui a été testé** : tout le fonctionnement, contre un **faux serveur Brevo** installé sur la machine de test. Aucun e-mail réel n'a été envoyé : l'adresse de Brevo n'était pas joignable depuis l'environnement de développement. Le premier envoi réel reste à vérifier avec votre clé (voir « Après l'ajout de la clé »).

## Ce que fait le logiciel, selon que la clé est là ou non

| | Sans clé (aujourd'hui) | Avec la clé |
|---|---|---|
| Inscription | Le compte est ouvert tout de suite | Un e-mail de confirmation part ; le compte s'ouvre quand on clique sur le lien (valable 24 heures) |
| Comptes créés avant la clé | — | **Jamais bloqués**, même sans adresse confirmée. Ils peuvent la confirmer quand ils veulent, dans « Sécurité du compte » |
| Mot de passe oublié | La page explique que la récupération par e-mail n'est pas encore ouverte | Un lien arrive par e-mail : valable 30 minutes, il ne sert qu'une fois |
| Invitations | Lien à copier et à transmettre soi-même | L'invitation part aussi par e-mail ; le lien à copier reste affiché |
| Après un changement de mot de passe | — | Les autres appareils connectés sont déconnectés et un e-mail prévient le titulaire |
| Inscription avec une adresse déjà utilisée | Message « Un compte existe déjà » | Même écran qu'une inscription normale (personne ne peut savoir qui est inscrit) ; le titulaire de l'adresse reçoit un e-mail « Vous avez déjà un compte » |

Pour revenir en arrière à tout moment : retirer la variable `BREVO_API_KEY` dans Vercel et redéployer. Plus aucun e-mail ne part et plus personne n'est bloqué.

## Pas à pas pour allumer les e-mails

### 1. Créer le compte Brevo
1. Ouvrir https://www.brevo.com et créer un compte au nom d'ImmoPilot (de préférence avec une adresse que vous gardez longtemps).
2. **Offre et prix : à vérifier sur le site de Brevo** (https://www.brevo.com/pricing/). Seule indication trouvée : le titre de la page officielle https://www.brevo.com/features/email-api/ annonce « 300 emails/day to start » (vu le 28/11/2026 dans un moteur de recherche ; je n'ai pas pu ouvrir la page). À vérifier avant de compter dessus.
3. Créer un compte externe et accepter ses conditions : c'est **votre décision** (CLAUDE.md). Brevo deviendra un sous-traitant au sens du RGPD : à ajouter dans la politique de confidentialité (voir « Données confiées à Brevo »).

### 2. Valider l'adresse ou le domaine d'envoi
Brevo n'envoie qu'au nom d'une adresse ou d'un domaine que vous avez prouvé posséder.
- **Recommandé : votre domaine** (par exemple celui du site). Brevo donne des lignes à ajouter chez votre hébergeur de domaine (enregistrements DNS). Une fois validées, les e-mails ont beaucoup moins de risques de finir en courrier indésirable.
- **À défaut : une adresse seule.** Brevo envoie un e-mail de vérification à cette adresse. Une adresse Gmail, Outlook ou Yahoo comme expéditeur risque de faire classer les e-mails en indésirables : à vérifier dans l'aide de Brevo.
- Pages Brevo (je n'ai pas pu les ouvrir d'ici ; si l'adresse a changé, passez par le menu « Expéditeurs, domaines et IP dédiées » de Brevo) :
  - expéditeurs : https://app.brevo.com/senders/list
  - domaines : https://app.brevo.com/senders/domain/list
- Choisir l'adresse d'expédition, par exemple `ne-pas-repondre@votre-domaine.fr` ou `contact@votre-domaine.fr`.

### 3. Créer la clé
1. Page des clés API de Brevo : https://app.brevo.com/settings/keys/api (même remarque : si l'adresse a changé, menu « SMTP et API », onglet « Clés API »).
2. Créer une clé nommée « ImmoPilot ». La copier tout de suite et ne jamais l'envoyer par e-mail ni dans une discussion.
3. Si Brevo propose de limiter la clé à certaines adresses IP, **ne pas l'activer** : les serveurs de Vercel changent d'adresse et les envois seraient refusés (à vérifier dans les réglages de sécurité de Brevo).

### 4. Ajouter la clé dans Vercel
1. Ouvrir https://vercel.com/lucasblaevoet30-7777s-projects/lucas/settings/environment-variables
2. Ajouter ces variables, en cochant **Production** et **Preview** :

| Variable | Valeur | Obligatoire |
|---|---|---|
| `BREVO_API_KEY` | la clé créée à l'étape 3 (cocher « Sensitive ») | oui |
| `EMAIL_FROM` | l'adresse d'expédition validée à l'étape 2 | oui |
| `EMAIL_FROM_NAME` | le nom affiché, par exemple `ImmoPilot` (70 caractères au plus) | non (`ImmoPilot` par défaut) |

   Ne **jamais** ajouter `BREVO_BASE_URL` : elle sert seulement aux tests (et le logiciel l'ignore si elle ne désigne pas la machine elle-même).
3. Redéployer : https://vercel.com/lucasblaevoet30-7777s-projects/lucas/deployments, menu « … » du dernier déploiement, « Redeploy ».
4. La base de préproduction doit avoir la migration **0032** (je l'applique après la fusion, comme les autres migrations testées). Sans elle, le site affiche « Mise à jour en cours ».

### 5. Après l'ajout de la clé : vérifier le premier envoi réel
1. Sur le site, « Mot de passe oublié ? » avec votre propre adresse : l'e-mail doit arriver en quelques minutes. Regarder aussi dans les indésirables.
2. Créer un compte de test avec une autre de vos adresses : l'e-mail de confirmation doit arriver, et le lien doit ouvrir le compte.
3. Dans Brevo, le journal des e-mails transactionnels doit montrer ces envois (menu « Transactionnel »).
4. Brevo peut suivre les ouvertures et les clics. S'il réécrit les liens, les liens de réinitialisation passent par un serveur de Brevo avant d'arriver sur le site : à vérifier dans les réglages des e-mails transactionnels, et à désactiver si possible.
5. Si rien n'arrive : le journal de Vercel indique « E-mail non envoyé (…) : brevo:401 » (clé refusée), « brevo:400 » (expéditeur non validé, en général) ou « brevo:429 » (trop d'envois). Il ne contient jamais l'adresse du destinataire.

## Données confiées à Brevo
- Pour chaque e-mail : l'adresse du destinataire, le sujet et le contenu.
- Le contenu ne reprend aucun nom de client des agences. Les liens de réinitialisation et de confirmation y figurent (ils sont personnels, courts et à usage unique ou limité dans le temps).
- Pour une invitation : le nom de l'agence, le nom de la personne qui invite et le rôle proposé. Pas son adresse e-mail.
- Le nom du destinataire n'est pas transmis.
- À faire au passage en réel : mentionner Brevo comme sous-traitant dans la politique de confidentialité (partie légale, `docs/legal/fiche-juridique.md`).

## Protections
- **Aucune fuite d'existence d'un compte** : « Mot de passe oublié » et l'inscription répondent pareil que l'adresse ait un compte ou non. Les e-mails partent après la réponse du site, pour que le temps de réponse ne trahisse rien.
- **Lien de réinitialisation** : 30 minutes, usage unique (la bibliothèque l'efface dans la même opération que le changement de mot de passe), toujours vers la page fixe du site.
- **Liens de confirmation** : 24 heures ; ils ne ramènent que vers une liste fermée de pages du site.
- **Limites d'essais** par adresse IP : 3 demandes d'e-mail par minute, 10 saisies de nouveau mot de passe par minute ; **et par compte** : au plus 3 e-mails de réinitialisation, 3 de confirmation, 2 « compte existant » par heure, et 20 invitations par heure et par auteur. Une boîte ne peut pas être inondée, le quota de Brevo ne peut pas être épuisé par un seul compte.
- Les noms saisis (agence, personne qui invite) sont échappés : ils ne peuvent pas injecter de lien ni de code dans l'e-mail.
- La clé ne part que vers Brevo : l'adresse de test `BREVO_BASE_URL` n'est acceptée que si elle désigne la machine elle-même.
- Après un changement de mot de passe, toutes les sessions sont fermées, et l'adresse est considérée comme confirmée (le lien est arrivé dans cette boîte).

## Tests
- **Tests unitaires** : adaptateur Brevo avec un faux `fetch` (format exact de la requête, en-tête de la clé, erreurs 400, 401, 429, 500, coupure, délai), réglages allumé/éteint, gabarits (texte et HTML, échappement, durées annoncées, aucune adresse dans le texte), configuration de la connexion avec et sans clé, plafonds par compte, invitations.
- **Bout en bout avec le faux serveur Brevo** (`apps/web/playwright.emails.config.ts`, `apps/web/e2e-emails/`) : confirmation de l'adresse (et impossibilité de s'en exempter en trafiquant la demande), inscription avec une adresse déjà utilisée, invitation par e-mail et panne simulée, mot de passe oublié (compte inconnu, lien à usage unique, ancien mot de passe refusé, autres sessions fermées), compte ancien jamais bloqué, accessibilité des nouveaux écrans. Cette suite tourne dans la CI, après celle de l'IA.
- **Suite habituelle sans clé** : rien ne change ; un test vérifie que la récupération est annoncée comme pas encore ouverte et qu'aucune route d'envoi ne fonctionne.
- **Contre-épreuves faites** : sans le blocage des comptes non confirmés, le scénario d'inscription échoue ; sans la fermeture des sessions, le scénario du mot de passe oublié échoue.
- **Format de l'API Brevo** : vérifié le 2026-11-28 dans le kit officiel de Brevo (`@getbrevo/brevo` 6.2.0, généré depuis leur spécification d'API), car le site de documentation https://developers.brevo.com n'était pas joignable : `POST https://api.brevo.com/v3/smtp/email`, clé dans l'en-tête `api-key`, réponse `messageId`.

## Fichiers
- Envoi : `apps/web/src/lib/email/` (réglages, adaptateur Brevo, gabarits, envoi).
- Connexion : `apps/web/src/lib/auth/options.ts`, `emails.ts`, `paths.ts`, `server.ts`.
- Pages : `apps/web/src/app/(public)/mot-de-passe-oublie`, `nouveau-mot-de-passe`, `adresse-confirmee`, connexion et inscription ; « Sécurité du compte » ; écran « Équipe ».
- Invitations : `apps/web/src/lib/agency/invitation-email.ts`.
- Base : `packages/db/migrations/0032_email_verification.sql`.
