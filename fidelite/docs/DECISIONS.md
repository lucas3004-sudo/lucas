# Décisions — SaaS de cartes de fidélité

Décisions techniques réversibles prises sans demander, et décisions du fondateur.

| N° | Date | Décision | Pourquoi |
|---|---|---|---|
| F-001 | 2026-12-03 | Le projet fidélité vit dans le dossier `fidelite/` du dépôt `lucas`, séparé d'ImmoPilot (aucun fichier d'ImmoPilot touché). | Le dépôt contient déjà ImmoPilot ; on évite tout mélange. Déménagement vers un dépôt dédié possible à tout moment. |
| F-002 | 2026-12-03 | Nom de travail `APP_NAME = "Fidélio"` en attendant le choix du fondateur ; jamais publié. | Le prompt demande une variable unique ; « Fidélio » est un nom générique déjà très utilisé (logiciels hôteliers) donc impossible à garder en vrai. |
| F-003 | 2026-12-03 | Scan des QR codes avec `@zxing/browser` plutôt que `html5-qrcode`. | Plus léger. À vérifier en phase 1 sur un vrai iPhone et un Android ; repli sur `html5-qrcode` si besoin. |
| F-004 | 2026-12-03 | Consentement « offres promotionnelles » séparé et non pré-coché ; les notifications liées à la carte (tampon reçu, récompense) n'en dépendent pas. | Règle CNIL sur la prospection ; inscription toujours en 2 appuis. |
| F-005 | 2026-12-03 | Fin d'essai ou d'abonnement : les cartes des clients restent lisibles, mais plus de crédit ni de notification. | Ne jamais « casser » la carte chez le client final (image du commerçant). |
| F-006 | 2026-12-03 | Formules annuelles = 10 mois payés (190 / 390 / 690 € TTC). | « 2 mois offerts en annuel » du cahier des charges. |
| F-007 | 2026-12-03 | Plafond absolu de 3 notifications par carte et par 24 h (tous types), en plus du garde-fou promo de 1 tous les 2 jours. | Limite de Google Wallet (lue via extraits, à relire en phase 5) ; Apple fusionne les pushes rapprochés et peut bloquer les rafales. |
| F-008 | 2026-12-03 | Le « sticker NFC » est un tag qui ouvre la page d'inscription, pas le NFC du Wallet. | Le NFC du Wallet exige un certificat Apple VAS obtenu sur dossier (des mois d'attente) et un terminal certifié. |
| F-009 | 2026-12-03 | Récompenses courtes par défaut dans les modèles (5 à 8 tampons). | 65 % des Français préfèrent des petites récompenses rapides (SumUp 2026). |
| F-010 | 2026-12-03 | Notifications Wallet (offres comprises) = partie du service demandé, coupables à tout moment ; case séparée seulement pour e-mail/SMS. Mention client au vouvoiement. | Garder 2 appuis à l'inscription tout en respectant la règle CNIL sur la prospection par e-mail/SMS. À faire valider par un juriste avant lancement. |
