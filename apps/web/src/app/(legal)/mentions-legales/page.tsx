/**
 * Mentions légales (loi n° 2004-575 du 21 juin 2004, dite LCEN, article 6) — projet à faire relire
 * par un avocat (D-077). Aucune information sur la société n'est inventée : les champs restent
 * entre crochets tant qu'ils ne sont pas remplis (voir _legal/blocks.tsx).
 */
import { LEGAL_DOCUMENTS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { Blank, Co } from "../_legal/blocks";
import { LegalPage, type LegalSection } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, hébergeurs et informations légales du site et du logiciel ImmoPilot.",
};

const sections: LegalSection[] = [
  {
    id: "editeur",
    title: "Éditeur du site et du logiciel",
    body: (
      <>
        <p>
          Le site et le logiciel ImmoPilot (ci-après « le Service ») sont édités par <Co f="name" />, <Co f="form" /> au capital de <Co f="capital" />, dont le
          siège social est situé <Co f="address" />, immatriculée au registre du commerce et des sociétés sous le numéro <Co f="rcs" /> (SIRET <Co f="siret" />
          ), numéro de TVA intracommunautaire <Co f="vat" /> (ci-après « l&apos;Éditeur »).
        </p>
        <ul>
          <li>
            Adresse e-mail : <Co f="email" />
          </li>
          <li>
            Téléphone : <Co f="phone" />
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "publication",
    title: "Directeur de la publication",
    body: (
      <p>
        Le directeur de la publication est <Co f="director" />.
      </p>
    ),
  },
  {
    id: "hebergement",
    title: "Hébergement",
    body: (
      <>
        <h3>Site et logiciel</h3>
        <p>
          Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis <Blank>adresse à revérifier sur la page officielle de Vercel</Blank>. Téléphone :{" "}
          <Blank>numéro de téléphone de l&apos;hébergeur à obtenir</Blank>. Les fonctions du site s&apos;exécutent dans la région de Paris (France).
        </p>
        <h3>Base de données</h3>
        <p>
          <Blank>Raison sociale, adresse et téléphone de Supabase à confirmer selon l&apos;entité contractante</Blank>. Les données sont hébergées dans la région
          eu-west-3 (Paris, France).
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "Nature du Service",
    body: (
      <>
        <p>
          ImmoPilot est un logiciel de gestion destiné aux agences immobilières. L&apos;Éditeur n&apos;exerce aucune activité d&apos;agent immobilier : il ne
          détient pas de mandat, ne reçoit aucun fonds pour le compte de tiers et ne réalise aucune transaction immobilière. Les agences qui utilisent le Service
          restent seules responsables de leur activité et de leurs annonces.
        </p>
        <p>
          Les estimations et analyses de prix affichées sont des repères indicatifs calculés à partir de données publiques. Elles ne constituent ni une expertise, ni
          un avis de valeur, ni un conseil en investissement ou fiscal.
        </p>
      </>
    ),
  },
  {
    id: "propriete",
    title: "Propriété intellectuelle",
    body: (
      <>
        <p>
          La marque ImmoPilot, le logo, la présentation du site, les textes et le logiciel sont la propriété de l&apos;Éditeur{" "}
          <Blank>titularité de la marque et du nom de domaine à confirmer (dépôt éventuel auprès de l&apos;INPI)</Blank>. Toute reproduction ou représentation, totale
          ou partielle, sans autorisation écrite est interdite, sauf dans les limites prévues par le Code de la propriété intellectuelle.
        </p>
        <p>
          Les données et contenus saisis par une agence restent sa propriété (voir les <Link href={LEGAL_DOCUMENTS.cgu.path}>conditions générales d&apos;utilisation</Link>
          ).
        </p>
      </>
    ),
  },
  {
    id: "donnees-publiques",
    title: "Données publiques réutilisées",
    body: (
      <>
        <p>Le Service réutilise des données publiques, en citant leur source et leur date de mise à jour :</p>
        <ul>
          <li>Demandes de valeurs foncières (DVF), Direction générale des Finances publiques, diffusées par Etalab ;</li>
          <li>diagnostics de performance énergétique, ADEME ;</li>
          <li>Géorisques, BRGM et ministère chargé de la Transition écologique ;</li>
          <li>carte des loyers, estimations de l&apos;ANIL ;</li>
          <li>Base Adresse Nationale et fonds de carte de la Géoplateforme de l&apos;IGN ;</li>
          <li>zonage A, B, C, ministère chargé du Logement.</li>
        </ul>
        <p>
          Ces données sont réutilisées sous Licence Ouverte <Blank>licence exacte de chaque jeu de données à vérifier</Blank>. Conformément aux conditions de
          réutilisation des données DVF, le Service n&apos;affiche pas l&apos;adresse des ventes, ne cherche pas à identifier les personnes concernées et ses pages de
          données ne sont pas indexées par les moteurs de recherche.
        </p>
      </>
    ),
  },
  {
    id: "donnees-personnelles",
    title: "Données personnelles et cookies",
    body: (
      <p>
        Le traitement des données personnelles est décrit dans la <Link href={LEGAL_DOCUMENTS.confidentialite.path}>politique de confidentialité</Link>. Pour les
        données des clients des agences, l&apos;Éditeur agit comme sous-traitant de l&apos;agence, selon le{" "}
        <Link href={LEGAL_DOCUMENTS.dpa.path}>contrat de traitement des données</Link>. Le site ne dépose aucun cookie de publicité ni de mesure d&apos;audience : seuls
        des cookies nécessaires à la connexion sont utilisés.
      </p>
    ),
  },
  {
    id: "signalement",
    title: "Signaler un contenu illicite",
    body: (
      <>
        <p>
          Le Service héberge des contenus saisis par les agences (annonces, textes, photos). Toute personne peut signaler un contenu qu&apos;elle estime illicite en
          écrivant à <Co f="email" />, en indiquant :
        </p>
        <ul>
          <li>ses nom et coordonnées ;</li>
          <li>la description précise du contenu et l&apos;adresse de la page où il se trouve ;</li>
          <li>les raisons pour lesquelles le contenu est illicite, avec les dispositions légales concernées si possible.</li>
        </ul>
        <p>
          L&apos;Éditeur examine chaque signalement dans les meilleurs délais et informe son auteur de la suite donnée.{" "}
          <Blank>Procédure à valider au regard de l&apos;article 6 de la LCEN et du règlement (UE) 2022/2065 sur les services numériques (point de contact, motivation des décisions)</Blank>
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Pour toute question sur le site ou le Service : <Co f="email" />. Pour les données personnelles : <Co f="privacyEmail" />.
      </p>
    ),
  },
];

export default function LegalNoticePage() {
  return <LegalPage doc="mentions" sections={sections} />;
}
