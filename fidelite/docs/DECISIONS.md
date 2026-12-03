# Décisions — SaaS de cartes de fidélité

Décisions techniques réversibles prises sans demander, et décisions du fondateur.

| N° | Date | Décision | Pourquoi |
|---|---|---|---|
| F-001 | 2026-12-03 | Le projet fidélité vit dans le dossier `fidelite/` du dépôt `lucas`, séparé d'ImmoPilot (aucun fichier d'ImmoPilot touché). | Le dépôt contient déjà ImmoPilot ; on évite tout mélange. Déménagement vers un dépôt dédié possible à tout moment. |
| F-002 | 2026-12-03 | Nom de travail `APP_NAME = "Fidélio"` en attendant le choix du fondateur ; jamais publié. | Le prompt demande une variable unique ; « Fidélio » est un nom générique déjà très utilisé (logiciels hôteliers) donc impossible à garder en vrai. |
| F-003 | 2026-12-03 | Scan des QR codes avec `@zxing/browser` plutôt que `html5-qrcode`. | Plus léger, maintenu, fonctionne bien dans Safari iOS. |
| F-004 | 2026-12-03 | Consentement « offres promotionnelles » séparé et non pré-coché ; les notifications liées à la carte (tampon reçu, récompense) n'en dépendent pas. | Règle CNIL sur la prospection ; inscription toujours en 2 appuis. |
| F-005 | 2026-12-03 | Fin d'essai ou d'abonnement : les cartes des clients restent lisibles, mais plus de crédit ni de notification. | Ne jamais « casser » la carte chez le client final (image du commerçant). |
| F-006 | 2026-12-03 | Formules annuelles = 10 mois payés (190 / 390 / 690 € TTC). | « 2 mois offerts en annuel » du cahier des charges. |
