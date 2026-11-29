/**
 * Conditions générales d'utilisation — projet à faire relire par un avocat (D-077). Chaque
 * affirmation sur le fonctionnement du logiciel doit rester vraie : la vérifier dans le code avant
 * toute modification.
 */
import { LEGAL_DOCUMENTS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { Blank, Co } from "../_legal/blocks";
import { LegalPage, type LegalSection } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: "Règles d'utilisation du logiciel ImmoPilot par les agences immobilières et leurs utilisateurs.",
};

const L = LEGAL_DOCUMENTS;

const sections: LegalSection[] = [
  {
    id: "objet",
    title: "Objet et acceptation",
    body: (
      <>
        <p>
          Les présentes conditions générales d&apos;utilisation (« CGU ») fixent les règles d&apos;utilisation du logiciel en ligne ImmoPilot (le « Service »),
          édité par <Co f="name" /> (l&apos;« Éditeur »), présenté dans les <Link href={L.mentions.path}>mentions légales</Link>.
        </p>
        <p>
          Elles s&apos;appliquent à toute personne qui crée un compte ou utilise le Service (l&apos;« Utilisateur »). En créant un compte, l&apos;Utilisateur
          accepte les CGU dans leur version en vigueur, dont la date figure en haut de cette page.
        </p>
        <p>
          Les conditions de l&apos;abonnement souscrit par l&apos;agence figurent dans les <Link href={L.cgv.path}>conditions générales de vente</Link> (« CGV »),
          et le traitement des données des clients de l&apos;agence dans le <Link href={L.dpa.path}>contrat de traitement des données</Link>. En cas de
          contradiction, les CGV et le contrat de traitement l&apos;emportent sur les CGU.
        </p>
      </>
    ),
  },
  {
    id: "definitions",
    title: "Définitions",
    body: (
      <ul>
        <li>
          <strong>Agence</strong> : l&apos;espace d&apos;une agence immobilière dans le Service, et la personne, physique ou morale, qui l&apos;exploite (le
          « Client » des CGV).
        </li>
        <li>
          <strong>Gérant</strong> : l&apos;Utilisateur qui a créé l&apos;Agence ou qui en a reçu le rôle. Il représente l&apos;Agence dans le Service.
        </li>
        <li>
          <strong>Membre</strong> : tout Utilisateur rattaché à une Agence, quel que soit son rôle.
        </li>
        <li>
          <strong>Données de l&apos;Agence</strong> : les informations saisies, importées ou reçues par l&apos;Agence dans le Service (contacts, biens, recherches
          d&apos;acquéreurs, rendez-vous, affaires, tâches, notes, photos, annonces, etc.).
        </li>
        <li>
          <strong>Contenus générés</strong> : les textes produits par les fonctions d&apos;intelligence artificielle du Service.
        </li>
      </ul>
    ),
  },
  {
    id: "compte",
    title: "Création du compte",
    body: (
      <>
        <p>
          Le Service est réservé aux professionnels de l&apos;immobilier et à leurs collaborateurs, ainsi qu&apos;aux personnes majeures qui souscrivent la formule
          Investisseur <Blank>public de la formule Investisseur à confirmer</Blank>.
        </p>
        <p>
          L&apos;Utilisateur crée son compte avec ses nom et prénom, une adresse e-mail professionnelle et un mot de passe de 12 caractères au minimum. Il garantit
          l&apos;exactitude de ces informations et les tient à jour.
        </p>
        <p>
          Après la création de son compte, l&apos;Utilisateur crée l&apos;espace de son agence, dont il devient le Gérant, ou rejoint une Agence existante par une
          invitation de son Gérant ou d&apos;un manager. Une invitation est valable 7 jours et ne peut être acceptée qu&apos;avec l&apos;adresse e-mail à laquelle
          elle a été adressée.
        </p>
        <p>
          En créant une Agence, le Gérant déclare avoir le pouvoir d&apos;engager l&apos;entreprise qu&apos;il représente et accepte, au nom de celle-ci, les CGV et le
          contrat de traitement des données.
        </p>
      </>
    ),
  },
  {
    id: "securite-compte",
    title: "Sécurité du compte",
    body: (
      <>
        <p>
          L&apos;Utilisateur garde ses identifiants confidentiels et ne partage pas son compte : chaque personne a son propre compte. Il prévient sans délai
          l&apos;Éditeur (<Co f="email" />) et le Gérant de son Agence s&apos;il soupçonne une utilisation non autorisée.
        </p>
        <ul>
          <li>Une session de connexion dure 7 jours au plus ; l&apos;Utilisateur se déconnecte sur un appareil partagé.</li>
          <li>
            La double authentification (code à 6 chiffres d&apos;une application d&apos;authentification) est disponible pour tous et vivement recommandée. Elle est
            exigée pour l&apos;export complet des données de l&apos;Agence <Blank>et le sera pour tous les gérants et managers avant l&apos;ouverture commerciale</Blank>.
          </li>
          <li>Les tentatives de connexion répétées sont limitées automatiquement.</li>
        </ul>
        <p>
          <Blank>La vérification de l&apos;adresse e-mail et la réinitialisation du mot de passe par e-mail seront disponibles avec la mise en service de l&apos;envoi d&apos;e-mails ; d&apos;ici là, un mot de passe oublié se règle en écrivant à l&apos;Éditeur.</Blank>
        </p>
      </>
    ),
  },
  {
    id: "roles",
    title: "Rôles et droits dans l'Agence",
    body: (
      <>
        <p>Chaque Membre a l&apos;un des cinq rôles suivants, attribué par le Gérant ou un manager :</p>
        <ul>
          <li>
            <strong>Gérant</strong> : tous les droits, y compris l&apos;abonnement, la facturation, les rôles et l&apos;export complet ;
          </li>
          <li>
            <strong>Manager</strong> : gère l&apos;équipe et voit toute l&apos;Agence, sans l&apos;abonnement ; il ne peut pas nommer un gérant ;
          </li>
          <li>
            <strong>Négociateur</strong> : ses contacts et ses biens, et ce qui est partagé avec l&apos;Agence ;
          </li>
          <li>
            <strong>Assistant(e)</strong> : saisie et mise à jour pour l&apos;équipe, sans suppression ni export ;
          </li>
          <li>
            <strong>Lecture seule</strong> : consultation de ce qui est partagé avec l&apos;Agence.
          </li>
        </ul>
        <p>
          Chaque contact et chaque bien est « privé » (visible par son responsable, le Gérant et les managers) ou « partagé avec l&apos;Agence ». Le Gérant fixe la
          visibilité par défaut. Il lui appartient d&apos;attribuer des rôles adaptés aux fonctions de chacun et de retirer l&apos;accès d&apos;un Membre qui quitte
          l&apos;Agence.
        </p>
        <p>
          Le Gérant et les managers voient un tableau de pilotage de l&apos;activité de l&apos;Agence et son journal d&apos;activité.{" "}
          <Blank>Information préalable des salariés, et du CSE s&apos;il existe, sur ce suivi d&apos;activité : à préciser par l&apos;avocat</Blank>
        </p>
      </>
    ),
  },
  {
    id: "regles",
    title: "Règles d'utilisation",
    body: (
      <>
        <p>L&apos;Utilisateur utilise le Service conformément à la loi et à sa destination. Il s&apos;interdit notamment :</p>
        <ul>
          <li>de tenter d&apos;accéder aux données d&apos;une autre Agence, au code du Service ou à ses systèmes, ou d&apos;en perturber le fonctionnement ;</li>
          <li>d&apos;extraire les données du Service par des moyens automatisés, en dehors des exports prévus ;</li>
          <li>de contourner les quotas ou les limites de sa formule ;</li>
          <li>
            d&apos;importer ou de saisir des données obtenues de façon illicite, notamment des annonces ou des coordonnées copiées depuis des portails immobiliers
            sans l&apos;autorisation de leur producteur ;
          </li>
          <li>de saisir des contenus illicites, trompeurs, diffamatoires ou portant atteinte aux droits de tiers ;</li>
          <li>
            de saisir des données sensibles (santé, origine, opinions, religion, orientation sexuelle, infractions…) dans les notes ou les champs libres ;
          </li>
          <li>
            d&apos;utiliser des critères discriminatoires (origine, situation de famille, handicap, âge, etc.) : les recherches d&apos;acquéreurs ne portent que sur le
            bien et son environnement.
          </li>
        </ul>
        <h3>Prospection</h3>
        <p>
          L&apos;Utilisateur respecte les règles de la prospection commerciale. En particulier, depuis le 11 août 2026, un particulier ne peut être démarché par
          téléphone qu&apos;avec son accord préalable (article L223-1 du Code de la consommation), et la prospection par e-mail ou SMS suppose son accord (article
          L34-5 du Code des postes et des communications électroniques). Le Service enregistre ces accords (canal, date, preuve) ; leur exactitude relève de
          l&apos;Agence. <Blank>Références à confirmer dans les textes en vigueur</Blank>
        </p>
        <h3>Données foncières (DVF)</h3>
        <p>
          Les données de ventes ne doivent pas servir à identifier les vendeurs ou les acquéreurs, ni être republiées de façon à être indexées par les moteurs de
          recherche. <Blank>Base légale exacte à confirmer (Livre des procédures fiscales)</Blank>
        </p>
        <h3>Annonces</h3>
        <p>
          Le Service contrôle la présence de certaines mentions obligatoires avant la copie ou l&apos;export d&apos;une annonce (diagnostic énergétique, honoraires,
          copropriété). Ce contrôle est une aide : l&apos;Agence reste responsable du contenu et de la conformité de ses annonces.
        </p>
      </>
    ),
  },
  {
    id: "estimations",
    title: "Estimations, données publiques et simulations",
    body: (
      <>
        <p>
          Les fourchettes de prix, médianes, verdicts (« sous le marché », « dans le marché », « au-dessus »), rendements et simulations sont calculés à partir de
          données publiques (ventes DVF, diagnostics de l&apos;ADEME, Géorisques, loyers de l&apos;ANIL, zonage) et des informations saisies. Ils indiquent leur source,
          leur date et le nombre de ventes utilisées.
        </p>
        <p>
          Ce sont des <strong>repères indicatifs</strong>. Ils ne constituent ni une expertise, ni un avis de valeur, ni un conseil en investissement, juridique ou
          fiscal. Les données publiques peuvent être incomplètes ou anciennes (par exemple, les ventes d&apos;Alsace et de Moselle ne figurent pas dans DVF).
          L&apos;Utilisateur vérifie toute information avant de s&apos;en servir auprès d&apos;un client.
        </p>
      </>
    ),
  },
  {
    id: "ia",
    title: "Intelligence artificielle",
    body: (
      <>
        <p>
          Lorsqu&apos;elles sont activées, certaines fonctions s&apos;appuient sur un modèle d&apos;intelligence artificielle (Claude, de la société Anthropic) :
          l&apos;assistant IA, la rédaction et l&apos;analyse des annonces, la préparation de messages de relance et le récap rédigé. Le Service indique
          quand une réponse ou une proposition est produite par l&apos;IA (page de l&apos;assistant, demandes d&apos;approbation, analyses transmises en tâche).
        </p>
        <ul>
          <li>
            Les Contenus générés peuvent être inexacts ou incomplets. L&apos;Utilisateur les relit et les corrige avant tout usage ; une annonce rédigée par
            l&apos;IA n&apos;est enregistrée qu&apos;après son approbation, et aucun message n&apos;est envoyé par le Service.
          </li>
          <li>
            Aucune coordonnée de contact (nom, e-mail, téléphone) n&apos;est transmise au modèle par le Service. L&apos;Utilisateur ne saisit pas de données
            personnelles de ses clients dans ses questions à l&apos;assistant.
          </li>
          <li>
            Les échanges sont décomptés du quota de la formule, puis, le cas échéant, facturés à l&apos;usage dans la limite du plafond fixé par le Gérant (voir les
            CGV).
          </li>
        </ul>
        <p>
          <Blank>
            Marquage des Contenus générés au titre de l&apos;article 50 du règlement (UE) 2024/1689 sur l&apos;intelligence artificielle : une annonce approuvée
            puis enregistrée n&apos;est pas encore marquée « rédigée par IA » ; forme du marquage à valider par l&apos;avocat
          </Blank>
        </p>
      </>
    ),
  },
  {
    id: "agents",
    title: "Agents automatiques",
    body: (
      <p>
        Les agents automatiques du Service passent une fois par jour, avec les droits de l&apos;Utilisateur qui se connecte. Ils signalent des points à traiter
        (mandats et échéances qui approchent, doublons, fiches incomplètes) et préparent des tâches. Toute action qui modifie des données importantes, comme la
        fusion de deux contacts, attend l&apos;approbation d&apos;un Utilisateur. Rien n&apos;est envoyé à un client de l&apos;Agence sans action d&apos;un Utilisateur.
      </p>
    ),
  },
  {
    id: "contenus",
    title: "Données et contenus de l'Agence",
    body: (
      <>
        <p>
          L&apos;Agence reste propriétaire des Données de l&apos;Agence. Elle accorde à l&apos;Éditeur le seul droit de les héberger, de les traiter et de les
          afficher pour fournir le Service, pendant sa durée, dans les conditions du contrat de traitement des données. L&apos;Éditeur ne les utilise pas pour ses
          propres besoins et ne s&apos;en sert pas pour entraîner un modèle d&apos;intelligence artificielle.
        </p>
        <p>
          L&apos;Utilisateur garantit qu&apos;il a le droit d&apos;utiliser les contenus qu&apos;il ajoute, notamment les photos et les textes d&apos;annonces. Les
          métadonnées des photos (dont la position GPS) sont retirées à l&apos;envoi.
        </p>
      </>
    ),
  },
  {
    id: "disponibilite",
    title: "Disponibilité et évolution du Service",
    body: (
      <>
        <p>
          L&apos;Éditeur s&apos;efforce de rendre le Service accessible en permanence, sans garantie de disponibilité continue. Il peut l&apos;interrompre pour
          maintenance ou en cas d&apos;incident, en prévenant les Utilisateurs lorsque c&apos;est possible. <Blank>Engagement de disponibilité éventuel à définir</Blank>
        </p>
        <p>
          L&apos;Éditeur fait évoluer le Service. Il peut ajouter, modifier ou retirer des fonctions, sans réduire de façon substantielle les fonctions essentielles
          de la formule souscrite en cours d&apos;abonnement.
        </p>
      </>
    ),
  },
  {
    id: "suspension",
    title: "Suspension et fermeture du compte",
    body: (
      <>
        <p>
          En cas de manquement grave aux CGU (tentative d&apos;intrusion, contenu manifestement illicite, usage frauduleux), l&apos;Éditeur peut suspendre le compte
          concerné, en informant l&apos;Utilisateur et le Gérant de l&apos;Agence. Hors urgence, il les invite d&apos;abord à faire cesser le manquement.
        </p>
        <p>
          Le Gérant peut retirer un Membre de l&apos;Agence à tout moment. L&apos;Utilisateur qui souhaite fermer son compte en fait la demande à <Co f="email" />{" "}
          <Blank>fermeture du compte en libre-service à prévoir ; délai de suppression des données du compte à fixer</Blank>.
        </p>
        <p>L&apos;accès au logiciel d&apos;une Agence sans abonnement en cours est suspendu dans les conditions des CGV.</p>
      </>
    ),
  },
  {
    id: "propriete-intellectuelle",
    title: "Propriété intellectuelle",
    body: (
      <p>
        Le Service, son code, sa présentation, ses textes et sa marque appartiennent à l&apos;Éditeur. L&apos;Utilisateur reçoit un droit d&apos;usage personnel,
        non exclusif et non transférable, limité à la durée de l&apos;abonnement de son Agence. Il ne copie, ne modifie ni ne revend le Service.
      </p>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    body: (
      <>
        <p>
          L&apos;Éditeur est tenu d&apos;une obligation de moyens. Il n&apos;est pas responsable des décisions prises à partir des estimations, simulations ou Contenus
          générés, ni des contenus saisis par les Utilisateurs, ni des conséquences d&apos;une utilisation non conforme aux CGU.
        </p>
        <p>
          Les limites de responsabilité applicables à l&apos;Agence sont fixées par les CGV. <Blank>Clauses de limitation de responsabilité, notamment pour les Contenus générés par l&apos;IA, à valider par l&apos;avocat</Blank>
        </p>
      </>
    ),
  },
  {
    id: "donnees-personnelles",
    title: "Données personnelles",
    body: (
      <p>
        L&apos;Éditeur traite les données du compte de l&apos;Utilisateur comme responsable de traitement, selon la{" "}
        <Link href={L.confidentialite.path}>politique de confidentialité</Link>. Pour les Données de l&apos;Agence relatives à ses clients et prospects,
        l&apos;Agence est responsable de traitement et l&apos;Éditeur son sous-traitant, selon le <Link href={L.dpa.path}>contrat de traitement des données</Link>.
      </p>
    ),
  },
  {
    id: "modification",
    title: "Modification des CGU",
    body: (
      <p>
        L&apos;Éditeur peut modifier les CGU. La nouvelle version, datée, est publiée sur cette page et signalée dans le Service{" "}
        <Blank>délai de prévenance à fixer, par exemple 30 jours</Blank> avant son entrée en vigueur. L&apos;Utilisateur qui n&apos;accepte pas la nouvelle version
        cesse d&apos;utiliser le Service.
      </p>
    ),
  },
  {
    id: "droit",
    title: "Droit applicable et litiges",
    body: (
      <p>
        Les CGU sont soumises au droit français. En cas de litige, les parties cherchent d&apos;abord une solution amiable. À défaut, le litige est porté devant les
        tribunaux compétents <Blank>règle de compétence à valider : tribunal de commerce de la ville du siège de l&apos;Éditeur entre professionnels, règles légales pour un consommateur</Blank>.
      </p>
    ),
  },
];

export default function TermsOfUsePage() {
  return <LegalPage doc="cgu" sections={sections} />;
}
