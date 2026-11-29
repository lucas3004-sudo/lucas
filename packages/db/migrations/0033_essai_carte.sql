-- Essai de 7 jours avec carte bancaire (D-079). Quand le paiement en ligne est activé, l'essai
-- commence au moment où le gérant enregistre sa carte chez Stripe : l'abonnement Stripe en période
-- d'essai (« trialing ») est enregistré avec le statut « essai », avec la formule choisie (ses quotas
-- s'appliquent pendant l'essai) et la date de fin d'essai comme échéance.
-- (Numéro 0033 : 0031 et 0032 sont réservés à des chantiers menés en parallèle.)
ALTER TABLE app.agency_subscriptions DROP CONSTRAINT agency_subscriptions_status_check;
ALTER TABLE app.agency_subscriptions ADD CONSTRAINT agency_subscriptions_status_check
  CHECK (status IN ('essai', 'actif', 'en_retard', 'annule'));
