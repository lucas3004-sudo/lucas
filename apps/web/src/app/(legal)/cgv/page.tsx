/**
 * Conditions générales de vente — projet à faire relire par un avocat (D-077). Les prix, quotas,
 * délai de grâce et crédits IA sont lus dans la grille du logiciel
 * (packages/domain/src/billing) : le texte suit automatiquement toute modification de la grille.
 */
import {
  centsLabel,
  DEFAULT_OVERAGE_CAP_CENTS,
  GRACE_DAYS,
  LEGAL_DOCUMENTS,
  MAX_OVERAGE_CAP_CENTS,
  monthlyPrice,
  OVERAGE_UNIT_CENTS,
  PLANS,
  type Plan,
} from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { EXPORT_DATASETS } from "@/lib/export/agency";
import { PAID_PLANS } from "@/lib/billing/stripe";
import { fmt } from "@/lib/format";
import { Blank, Co, Table } from "../_legal/blocks";
import { LegalPage, type LegalSection } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description: "Formules, prix, essai gratuit, crédits IA, paiement, résiliation et réversibilité des données du logiciel ImmoPilot.",
};

const L = LEGAL_DOCUMENTS;
/**
 * Essai : 7 jours avec carte enregistrée au départ (décision du fondateur, D-079, code de l'essai
 * modifié dans un chantier parallèle). À remplacer par TRIAL_DAYS une fois D-079 fusionné, si la
 * constante vaut alors 7 : le texte suivra de nouveau la grille du logiciel.
 */
const ESSAI_JOURS = 7;
const quota = (v: number | null) => (v === null ? "Illimité" : v === 0 ? "Non inclus" : fmt.number(v));
const members = (p: Plan) =>
  p.extraSeatEur ? `${p.quotas.membres} inclus, puis ${fmt.euros(p.extraSeatEur)} HT par mois et par utilisateur supplémentaire` : quota(p.quotas.membres);

function planRows() {
  return PAID_PLANS.map((id) => {
    const p = PLANS[id];
    return [
      p.name,
      `${fmt.euros(monthlyPrice(p) ?? 0)} HT`,
      members(p),
      quota(p.quotas.dossiers),
      quota(p.quotas.copilot),
      quota(p.quotas.annonces_ia),
      quota(p.quotas.contacts),
    ];
  });
}

const exportList = Object.values(EXPORT_DATASETS).map((name) => name.toLowerCase());

const sections: LegalSection[] = [
  {
    id: "objet",
    title: "Objet et champ d'application",
    body: (
      <>
        <p>
          Les présentes conditions générales de vente (« CGV ») régissent l&apos;abonnement au logiciel en ligne ImmoPilot (le « Service ») conclu entre{" "}
          <Co f="name" /> (l&apos;« Éditeur ») et l&apos;agence immobilière ou la personne qui le souscrit (le « Client »), représentée par son gérant.
        </p>
        <p>
          Le Client agit à des fins professionnelles. <Blank>Formule Investisseur : préciser si elle est ouverte aux particuliers ; dans ce cas, l&apos;article « Clients consommateurs » s&apos;applique</Blank>
        </p>
        <p>Le contrat est formé des documents suivants, par ordre de priorité décroissant :</p>
        <ol>
          <li>
            le <Link href={L.dpa.path}>contrat de traitement des données</Link> (article 28 du RGPD), pour tout ce qui concerne les données personnelles des clients
            du Client ;
          </li>
          <li>les présentes CGV ;</li>
          <li>
            les <Link href={L.cgu.path}>conditions générales d&apos;utilisation</Link> ;
          </li>
          <li>la description des formules affichée sur le site au jour de la souscription.</li>
        </ol>
        <h3>Acceptation</h3>
        <p>
          À la création de l&apos;espace de l&apos;agence, le gérant coche une case par laquelle il accepte, au nom du Client, les CGV et le contrat de traitement des
          données. Le Service enregistre cette acceptation : agence, versions des textes, identité du gérant, date et heure. Le gérant retrouve la version acceptée
          dans « Paramètres ». Les conditions générales d&apos;achat du Client ne s&apos;appliquent pas, sauf accord écrit de l&apos;Éditeur.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "Description du Service",
    body: (
      <>
        <p>
          Le Service est un logiciel de gestion d&apos;agence immobilière accessible dans un navigateur : biens et mandats, contacts et recherches
          d&apos;acquéreurs, rapprochement entre les biens et les recherches, prospection, page publique « Estimez votre bien », agenda et comptes rendus de visite,
          affaires, annonces avec contrôle des mentions obligatoires et export au format des portails, analyse du prix à partir des ventes publiques, simulateur
          d&apos;investissement, agents automatiques, journal d&apos;activité et export des données. Les fonctions d&apos;intelligence artificielle sont
          disponibles lorsque l&apos;Éditeur les a activées.
        </p>
        <p>
          Le Service est fourni « en ligne » : l&apos;Éditeur l&apos;héberge et le maintient. Aucune installation n&apos;est nécessaire. Le Client dispose d&apos;un
          accès internet et d&apos;un navigateur récent.
        </p>
      </>
    ),
  },
  {
    id: "essai",
    title: "Essai gratuit",
    body: (
      <>
        <p>
          Chaque nouvelle agence bénéficie d&apos;un essai gratuit de <strong>{ESSAI_JOURS} jours</strong>, sans engagement{" "}
          <Blank>point de départ exact à confirmer avec la mise en œuvre de D-079 : création de l&apos;espace de l&apos;agence ou enregistrement de la carte</Blank>.
        </p>
        <ul>
          <li>
            Au début de l&apos;essai, le gérant choisit une formule et <strong>enregistre une carte bancaire</strong> sur la page de paiement sécurisée de Stripe,
            prestataire de paiement de l&apos;Éditeur. L&apos;Éditeur ne reçoit ni ne conserve le numéro de carte.
          </li>
          <li>
            <strong>Aucun débit n&apos;a lieu pendant l&apos;essai</strong>{" "}
            <Blank>préciser si Stripe réalise une vérification de la carte sans débit</Blank>.
          </li>
          <li>
            À la fin de l&apos;essai, le prix de la formule choisie est <strong>prélevé automatiquement</strong>, puis chaque mois, <strong>sauf résiliation avant
            la fin de l&apos;essai</strong>.
          </li>
          <li>
            Le gérant peut <strong>résilier à tout moment</strong>, pendant l&apos;essai comme après, depuis son espace : page « Abonnement », bouton « Gérer
            l&apos;abonnement ». Une résiliation pendant l&apos;essai évite tout prélèvement.{" "}
            <Blank>rappel envoyé avant la fin de l&apos;essai : à prévoir avec la mise en service des e-mails, et à valider par l&apos;avocat</Blank>
          </li>
        </ul>
        <p>
          <Blank>
            Quotas applicables pendant l&apos;essai à confirmer avec la mise en œuvre de D-079 : ceux de la formule choisie, ou ceux de l&apos;essai actuel du
            logiciel ({fmt.number(PLANS.essai.quotas.dossiers ?? 0)} dossiers de biens par mois, {fmt.number(PLANS.essai.quotas.contacts ?? 0)} contacts,{" "}
            {PLANS.essai.quotas.membres} utilisateurs, sans IA)
          </Blank>
        </p>
        <p>
          Si l&apos;essai se termine sans formule active (résiliation pendant l&apos;essai ou paiement refusé), l&apos;accès au logiciel est suspendu dans les
          conditions de l&apos;article <a href="#suspension">« Suspension de l&apos;accès sans formule »</a> ; les données sont conservées.{" "}
          <Blank>agences créées avant D-079 (essai de 14 jours sans carte) : mention éventuelle à décider</Blank>
        </p>
      </>
    ),
  },
  {
    id: "formules",
    title: "Formules et prix",
    body: (
      <>
        <p>
          Les formules sont mensuelles. Les prix sont indiqués en euros hors taxes ; la TVA au taux en vigueur s&apos;y ajoute <Blank>taux applicable et mentions de la facture à valider</Blank>.
        </p>
        <Table
          caption="Formules, prix mensuels hors taxes et quotas"
          head={["Formule", "Prix par mois", "Utilisateurs", "Dossiers de biens par mois", "Échanges avec l'assistant IA par mois", "Annonces rédigées par IA par mois", "Contacts"]}
          rows={planRows()}
        />
        <ul>
          <li>
            Les quotas « par mois » repartent de zéro le 1er de chaque mois à minuit, heure de Paris. Les contacts et les utilisateurs sont des quotas en nombre total.
          </li>
          <li>
            Quand un quota est atteint, l&apos;action est refusée avec un message clair ; rien n&apos;est facturé en plus, sauf les <a href="#credits-ia">crédits IA à l&apos;usage</a>, et
            aucun élément existant n&apos;est bloqué ni supprimé.
          </li>
          <li>
            Les quotas d&apos;IA ne s&apos;appliquent que lorsque les fonctions d&apos;IA sont activées ; tant qu&apos;elles ne le sont pas, aucune consommation
            d&apos;IA n&apos;est facturée.
          </li>
          <li>
            Utilisateurs supplémentaires de la formule {PLANS.agency.name} : <Blank>modalités de souscription à préciser ; ils ne peuvent pas encore être ajoutés en ligne</Blank>.
          </li>
        </ul>
        <p>
          L&apos;Éditeur peut modifier ses prix. Le nouveau prix s&apos;applique à l&apos;abonnement en cours après information du gérant au moins{" "}
          <Blank>délai à fixer, par exemple 30 jours</Blank> avant l&apos;échéance concernée ; le Client peut résilier avant cette échéance.
        </p>
      </>
    ),
  },
  {
    id: "credits-ia",
    title: "Crédits IA à l'usage",
    body: (
      <>
        <p>
          Au-delà des échanges et annonces d&apos;IA inclus dans sa formule, un Client abonné peut continuer à utiliser l&apos;IA, facturée à l&apos;usage :
        </p>
        <ul>
          <li>
            <strong>{centsLabel(OVERAGE_UNIT_CENTS.copilot * 100)} HT les 100 échanges</strong> avec l&apos;assistant (soit {centsLabel(OVERAGE_UNIT_CENTS.copilot)}{" "}
            HT l&apos;échange) ; les analyses d&apos;annonces, messages de relance et récaps rédigés comptent comme des échanges ;
          </li>
          <li>
            <strong>{centsLabel(OVERAGE_UNIT_CENTS.annonces_ia)} HT l&apos;annonce</strong> rédigée par IA.
          </li>
        </ul>
        <p>Conditions :</p>
        <ul>
          <li>
            seul un appel réussi est facturé, au prix en vigueur au moment de l&apos;appel ;
          </li>
          <li>
            les crédits sont réservés aux Clients abonnés, qui ont enregistré un moyen de paiement{" "}
            <Blank>application pendant l&apos;essai gratuit à confirmer avec la mise en œuvre de D-079</Blank> ;
          </li>
          <li>
            le gérant fixe un plafond mensuel dans « Formule » : {centsLabel(DEFAULT_OVERAGE_CAP_CENTS)} HT par défaut, de 0 à {centsLabel(MAX_OVERAGE_CAP_CENTS)}{" "}
            HT ; un plafond de 0 désactive les crédits. Le plafond atteint, l&apos;IA s&apos;arrête jusqu&apos;au 1er du mois suivant, avec un message clair ;
          </li>
          <li>
            les crédits consommés pendant une période d&apos;abonnement sont ajoutés, sur une ligne distincte « Crédits IA au-delà du forfait », à la facture du
            renouvellement suivant ;
          </li>
          <li>
            pour maîtriser ses coûts, l&apos;Éditeur peut suspendre temporairement les fonctions d&apos;IA de tous les Clients lorsqu&apos;un plafond global de
            dépenses est atteint ; aucun crédit n&apos;est alors facturé.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "souscription",
    title: "Souscription",
    body: (
      <p>
        Seul le gérant peut souscrire, modifier ou résilier l&apos;abonnement, depuis la page « Abonnement » du logiciel. Il choisit une formule et est dirigé vers la
        page de paiement sécurisée de Stripe, prestataire de paiement de l&apos;Éditeur, où il saisit son moyen de paiement, l&apos;adresse de facturation et, le
        cas échéant, le numéro de TVA du Client. Le contrat d&apos;abonnement est conclu à l&apos;enregistrement de la carte au début de l&apos;essai ; le
        premier prélèvement a lieu à la fin de l&apos;essai (article <a href="#essai">« Essai gratuit »</a>). <Blank>Confirmation de la commande par e-mail : à prévoir avec la mise en service de l&apos;envoi d&apos;e-mails</Blank>
      </p>
    ),
  },
  {
    id: "paiement",
    title: "Paiement et facturation",
    body: (
      <>
        <ul>
          <li>
            Le prix de la formule est payable d&apos;avance, chaque mois, par carte bancaire, prélevé automatiquement par Stripe à chaque échéance, la
            première fois à la fin de l&apos;essai gratuit.{" "}
            <Blank>autres moyens de paiement éventuels à préciser</Blank>
          </li>
          <li>
            Les numéros de carte sont saisis chez Stripe : l&apos;Éditeur ne les reçoit ni ne les conserve.
          </li>
          <li>Les factures sont émises par Stripe pour le compte de l&apos;Éditeur et disponibles dans « Gérer l&apos;abonnement » (portail Stripe).</li>
          <li>
            En cas d&apos;échec de paiement, l&apos;accès est maintenu pendant <strong>{GRACE_DAYS} jours</strong>, avec un bandeau invitant le gérant à mettre à jour
            sa carte. Passé ce délai, l&apos;accès au logiciel est suspendu dans les conditions de l&apos;article <a href="#suspension">« Suspension de l&apos;accès sans formule »</a>.
          </li>
          <li>
            Entre professionnels, toute somme impayée à l&apos;échéance porte de plein droit des pénalités de retard au taux de <Blank>taux à fixer, au moins trois fois le taux d&apos;intérêt légal</Blank>{" "}
            et donne lieu à une indemnité forfaitaire pour frais de recouvrement de 40 euros (articles L441-10 et D441-5 du Code de commerce).{" "}
            <Blank>À valider par l&apos;avocat</Blank>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "duree",
    title: "Durée, sans engagement et résiliation",
    body: (
      <>
        <p>
          L&apos;abonnement est conclu pour une durée d&apos;un mois, renouvelée automatiquement chaque mois. Il est <strong>sans engagement</strong> : le gérant peut
          le résilier à tout moment depuis « Gérer l&apos;abonnement ». La résiliation prend effet <Blank>à la fin de la période mensuelle déjà payée, à confirmer selon le réglage du portail Stripe</Blank>
          ; la période en cours n&apos;est pas remboursée <Blank>à valider</Blank>.
        </p>
        <p>
          Le changement de formule se fait depuis la même page. <Blank>Effet du changement (immédiat ou à l&apos;échéance) et calcul au prorata : à confirmer selon le réglage du portail Stripe</Blank>
        </p>
        <p>
          L&apos;Éditeur peut résilier l&apos;abonnement en cas de manquement grave du Client non corrigé dans les <Blank>15 jours</Blank> suivant une mise en
          demeure, ou en respectant un préavis de <Blank>3 mois</Blank> s&apos;il cesse de fournir le Service.
        </p>
      </>
    ),
  },
  {
    id: "suspension",
    title: "Suspension de l'accès sans formule",
    body: (
      <>
        <p>
          L&apos;accès au logiciel est suspendu lorsque l&apos;agence n&apos;a pas de formule en cours : essai terminé sans formule active, abonnement résilié et
          arrivé à son terme, ou paiement en échec au-delà du délai de grâce. Les utilisateurs de l&apos;agence sont alors dirigés vers la page
          « Abonnement », où le gérant peut souscrire une formule et retrouver l&apos;accès immédiatement.
        </p>
        <p>
          Pendant la suspension, <strong>les données de l&apos;agence ne sont pas supprimées</strong>. Le gérant qui a activé la double authentification peut
          toujours les exporter depuis la page « Abonnement » (article <a href="#reversibilite">« Export des données et réversibilité »</a>) ; à défaut, il
          demande l&apos;export à l&apos;Éditeur (<Co f="email" />). Elles sont conservées <Blank>durée à fixer, par exemple 3 mois après la fin de l&apos;essai ou de l&apos;abonnement</Blank>, puis supprimées
          dans les conditions du contrat de traitement des données. <Blank>Cette suppression n&apos;est pas encore automatisée : la réaliser sur demande en attendant</Blank>
        </p>
      </>
    ),
  },
  {
    id: "reversibilite",
    title: "Export des données et réversibilité",
    body: (
      <>
        <p>Les données du Client lui appartiennent. Il peut les récupérer à tout moment, gratuitement :</p>
        <ul>
          <li>
            <strong>export complet</strong> : le gérant télécharge un fichier CSV, lisible par Excel, par type de données : {exportList.join(", ")}. Les colonnes des
            contacts et des biens sont celles de l&apos;import, ce qui permet de les reprendre dans un autre logiciel ;
          </li>
          <li>
            <strong>annonces</strong> : export au format SeLoger « Poliris », lu par les portails, les passerelles et la plupart des logiciels d&apos;agence ;
          </li>
          <li>
            <strong>données d&apos;un contact</strong> : export de toutes les données d&apos;une personne, pour répondre à une demande d&apos;accès ou de portabilité.
          </li>
        </ul>
        <p>
          Par sécurité, l&apos;export complet est réservé au gérant et exige la double authentification ; chaque export est inscrit au journal d&apos;activité. Les
          photos des biens ne sont pas encore incluses dans l&apos;export complet <Blank>à compléter</Blank>.
        </p>
        <p>
          À la fin du contrat, les données sont restituées puis supprimées selon l&apos;article « Fin du contrat » du contrat de traitement des données. Sur demande,
          l&apos;Éditeur aide le Client à transférer ses données vers un autre prestataire <Blank>conditions et prix éventuels de cette assistance à préciser</Blank>.
        </p>
      </>
    ),
  },
  {
    id: "obligations-editeur",
    title: "Obligations de l'Éditeur",
    body: (
      <>
        <p>L&apos;Éditeur s&apos;engage à :</p>
        <ul>
          <li>fournir le Service conforme à sa description, avec diligence, dans le cadre d&apos;une obligation de moyens ;</li>
          <li>
            protéger les données du Client par les mesures de sécurité décrites dans le contrat de traitement des données (annexe 2) ;
          </li>
          <li>
            répondre aux demandes d&apos;assistance envoyées à <Co f="email" /> <Blank>délais et horaires de l&apos;assistance à préciser</Blank> ;
          </li>
          <li>informer le Client des évolutions importantes du Service.</li>
        </ul>
      </>
    ),
  },
  {
    id: "obligations-client",
    title: "Obligations du Client",
    body: (
      <>
        <p>Le Client s&apos;engage à :</p>
        <ul>
          <li>payer le prix de sa formule et, le cas échéant, des crédits IA consommés ;</li>
          <li>faire respecter les CGU par ses utilisateurs, et attribuer à chacun un compte et un rôle adaptés ;</li>
          <li>
            respecter ses obligations de responsable de traitement envers ses propres clients et prospects (information, consentements de prospection, durées de
            conservation), et ses obligations professionnelles (mentions des annonces, mandats, réglementation de son activité) ;
          </li>
          <li>vérifier les estimations, analyses et textes produits par le Service avant de s&apos;en servir.</li>
        </ul>
      </>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    body: (
      <>
        <p>
          Chaque partie répond des dommages directs causés par ses manquements. L&apos;Éditeur n&apos;est pas responsable des dommages indirects (perte de chiffre
          d&apos;affaires, de clientèle ou d&apos;une chance), ni des décisions prises par le Client à partir des estimations, simulations, analyses ou textes
          produits par le Service, qui restent des aides à la décision.
        </p>
        <p>
          La responsabilité totale de l&apos;Éditeur est limitée <Blank>plafond à valider, par exemple aux sommes payées par le Client au cours des 12 mois précédant le fait générateur</Blank>
          , sauf faute lourde ou dolosive et sauf dommage corporel.
        </p>
      </>
    ),
  },
  {
    id: "donnees",
    title: "Données personnelles",
    body: (
      <p>
        Pour les données des clients et prospects du Client, le Client est responsable de traitement et l&apos;Éditeur son sous-traitant, dans les conditions du{" "}
        <Link href={L.dpa.path}>contrat de traitement des données</Link>, qui fait partie du contrat. Pour les comptes des utilisateurs, la facturation et la
        sécurité du Service, l&apos;Éditeur est responsable de traitement (<Link href={L.confidentialite.path}>politique de confidentialité</Link>).
      </p>
    ),
  },
  {
    id: "propriete",
    title: "Propriété intellectuelle et confidentialité",
    body: (
      <>
        <p>
          L&apos;Éditeur reste titulaire de tous les droits sur le Service. Le Client reçoit un droit d&apos;usage non exclusif et non transférable, pour ses
          utilisateurs, pendant la durée de l&apos;abonnement.
        </p>
        <p>
          Chaque partie garde confidentielles les informations de l&apos;autre dont elle a connaissance à l&apos;occasion du contrat, pendant sa durée et{" "}
          <Blank>durée à fixer, par exemple 2 ans</Blank> après sa fin.
        </p>
      </>
    ),
  },
  {
    id: "force-majeure",
    title: "Force majeure",
    body: (
      <p>
        Aucune partie n&apos;est responsable d&apos;un manquement causé par un cas de force majeure au sens de l&apos;article 1218 du Code civil, notamment une
        défaillance générale des réseaux ou d&apos;un hébergeur indépendante de sa volonté. Si l&apos;empêchement dure plus de <Blank>30 jours</Blank>, chaque partie
        peut résilier le contrat sans indemnité.
      </p>
    ),
  },
  {
    id: "modification",
    title: "Modification des CGV",
    body: (
      <p>
        L&apos;Éditeur peut modifier les CGV et le contrat de traitement des données. Il en informe le gérant au moins <Blank>30 jours</Blank> avant leur entrée en
        vigueur ; le logiciel invite alors le gérant à accepter la nouvelle version au nom du Client, sans couper l&apos;accès. Le Client qui la refuse peut résilier
        son abonnement avant cette date.
      </p>
    ),
  },
  {
    id: "consommateurs",
    title: "Clients consommateurs",
    body: (
      <>
        <p>
          <Blank>Article à conserver seulement si la formule Investisseur est vendue à des particuliers. À valider entièrement par l&apos;avocat.</Blank>
        </p>
        <ul>
          <li>
            Le consommateur dispose d&apos;un délai de 14 jours à compter de la souscription pour se rétracter, sans motif (article L221-18 du Code de la
            consommation), en écrivant à <Co f="email" /> <Blank>formulaire type de rétractation à joindre</Blank>. S&apos;il demande que le Service commence avant
            la fin de ce délai, il paie la part du prix correspondant au service fourni jusqu&apos;à sa rétractation (article L221-25).
          </li>
          <li>
            Il bénéficie de la garantie légale de conformité des contenus et services numériques (articles L224-25-12 et suivants du Code de la consommation).
          </li>
          <li>
            En cas de litige, il peut recourir gratuitement au médiateur de la consommation : <Co f="mediator" /> (article L612-1 du Code de la consommation).
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "droit",
    title: "Droit applicable et litiges",
    body: (
      <p>
        Le contrat est soumis au droit français. Les parties recherchent d&apos;abord une solution amiable. Entre professionnels, à défaut d&apos;accord, tout litige est
        porté devant le tribunal de commerce de <Co f="court" /> <Blank>à valider</Blank>.
      </p>
    ),
  },
];

export default function TermsOfSalePage() {
  return <LegalPage doc="cgv" sections={sections} />;
}
