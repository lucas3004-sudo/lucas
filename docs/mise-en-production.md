# Mise en production : plan

- **Date** : 29 novembre 2026.
- **But** : passer de la préproduction, gratuite et faite pour tester, au vrai site qui accueille des agences payantes.
- **Règle** : aucun achat ni aucun compte n'est créé sans l'accord du fondateur. Ce document dit **quoi** acheter et **quand**. Les prix sont ceux affichés par chaque fournisseur, à vérifier le jour de l'achat : aucun prix n'est inventé ici.

---

## 1. Deux limites des offres gratuites (vérifiées)

| Service | Offre actuelle | Ce qui bloque pour de vraies agences payantes | Source |
|---|---|---|---|
| **Vercel** (le site) | Hobby, gratuite | Réservée à un **usage personnel et non commercial**. Un logiciel vendu à des agences est un usage commercial : il faut l'offre **Pro**. | [Conditions de Vercel](https://vercel.com/legal/terms) · [Tarifs](https://vercel.com/pricing) |
| **Supabase** (la base) | Free, gratuite | Le projet est **mis en pause après 7 jours de faible activité**, et ses sauvegardes **ne sont pas téléchargeables**. Ce n'est pas acceptable pour les données de clients. Il faut l'offre **Pro**. | [Mise en pause](https://supabase.com/docs/guides/platform/free-project-pausing) · [Liste de mise en production](https://supabase.com/docs/guides/deployment/going-into-prod) · [Tarifs](https://supabase.com/pricing) |

**Conséquence** : tant qu'il s'agit de tests et de démonstrations sans paiement, les offres gratuites suffisent. **Avant d'encaisser la première agence**, il faut passer Vercel et Supabase en Pro. Le budget mensuel « IA environ 20 €, le reste gratuit » ne tient donc que pendant la phase de test.

---

## 2. Les étapes, dans l'ordre

| # | Étape | Qui | Coût |
|---|---|---|---|
| 1 | **Informations de la société**, à reporter dans les pages légales : raison sociale, SIRET, adresse, contact | Fondateur | — |
| 2 | **Relecture des pages légales** par un avocat (CGU, CGV, confidentialité, contrat de traitement) | Fondateur et avocat | Honoraires de l'avocat |
| 3 | **Nom de domaine**, par exemple chez le registraire de son choix ou via Vercel | Fondateur (achat) ; Claude branche le domaine | Prix affiché au moment de l'achat |
| 4 | **Supabase Pro** et **nouveau projet de production**, séparé de la préproduction, région Paris (`eu-west-3`) | Fondateur (abonnement) ; Claude crée les rôles et applique les migrations 0001 à la dernière | Prix Supabase Pro |
| 5 | **Données publiques** (DVF, loyers, zonage) chargées dans la base de production, département par département | Claude, par le workflow d'ingestion | Gratuit |
| 6 | **Vercel Pro** et variables de production (liste ci-dessous) | Fondateur (abonnement, clés) ; Claude vérifie | Prix Vercel Pro |
| 7 | **Stripe en mode réel** : vérification de la société par Stripe, puis clés réelles et adresse du webhook | Fondateur | Commission Stripe par paiement |
| 8 | **E-mails** : compte Brevo, adresse d'envoi validée sur le nouveau domaine | Fondateur (compte) ; Claude vérifie l'envoi | Offre de Brevo, à vérifier |
| 9 | **IA** : clé Anthropic de production, plafond mensuel | Fondateur | Selon l'usage, plafonné |
| 10 | **Contrôles finaux** sur le vrai site : création d'agence, paiement test, e-mails, isolation entre agences, sauvegarde et restauration | Claude | — |

### Variables de production chez Vercel

Les **nouveaux secrets** de production ne doivent jamais reprendre ceux de la préproduction :

- `DATABASE_URL`, `DATABASE_URL_AUTH` : base de production, rôles `app_user` et `app_auth` ;
- `BETTER_AUTH_SECRET` : un **nouveau** secret ;
- `BETTER_AUTH_URL` : l'adresse du domaine ;
- `AUTH_TRUSTED_ORIGINS` si besoin ;
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` : les clés **réelles** ;
- `ANTHROPIC_API_KEY`, `AI_MODEL`, `AI_MONTHLY_BUDGET_USD` ;
- `BREVO_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME` ;
- `PLATFORM_ADMIN_EMAILS` : l'adresse du fondateur, avec un compte déjà créé et la double authentification activée.

---

## 3. Sauvegardes et surveillance

- **Sauvegardes** : avec Supabase Pro, sauvegardes quotidiennes ; une restauration sur un projet de test sera essayée avant l'ouverture. L'export complet de chaque agence (D-052) reste disponible pour le gérant.
- **Surveillance** : la route publique `/api/health` dit si la base répond et si elle est à jour. Un service de surveillance gratuit pourra l'appeler toutes les quelques minutes et prévenir le fondateur par e-mail. Ce service est à choisir, et c'est un compte à créer.
- **Erreurs** : les journaux de Vercel ; un outil de suivi des erreurs pourra venir plus tard (compte à créer).

---

## 4. Ce qui est déjà prêt

- L'isolation entre agences, la double authentification et l'audit de sécurité (D-073).
- Les durées de conservation appliquées automatiquement (D-078).
- Le tableau de bord du fondateur (D-074).
- Les e-mails et les pages légales : chantiers en cours (D-076, D-077).
- La procédure de migration, testée à chaque fusion sur la préproduction ([déploiement de la préproduction](deploiement-preprod.md)).
