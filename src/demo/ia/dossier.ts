// « IA » des dossiers locataires : identifie chaque pièce, lit les montants, croise employeur / dates / revenus
// et lève un drapeau rouge quand un document ne colle pas. Elle juge les documents, jamais la personne.
import type { ChampPiece, Dossier, Piece, TypePiece } from "../../lib/types.ts";

const LIBELLES: Record<TypePiece, string> = {
  fiche_paie: "Bulletin de salaire",
  avis_imposition: "Avis d'impôt 2026 (revenus 2025)",
  contrat_travail: "Contrat de travail",
  piece_identite: "Pièce d'identité",
  quittance: "Quittance de loyer",
  autre: "Justificatif",
};

export function typeDepuisNom(nom: string, index: number): TypePiece {
  const n = nom.toLowerCase();
  if (/paie|salaire|bulletin|fiche/.test(n)) return "fiche_paie";
  if (/imp[oô]t|imposition|avis|fiscal/.test(n)) return "avis_imposition";
  if (/contrat|travail|cdi|cdd|embauche/.test(n)) return "contrat_travail";
  if (/identit|cni|passeport|carte/.test(n)) return "piece_identite";
  if (/quittance|loyer/.test(n)) return "quittance";
  return (["fiche_paie", "avis_imposition", "contrat_travail", "piece_identite"] as TypePiece[])[index] ?? "autre";
}

export function libellePiece(type: TypePiece, nom: string): string {
  if (type === "fiche_paie") {
    const mois = nom.toLowerCase().match(/janv|f[ée]v|mars|avr|mai|juin|juil|ao[uû]t|sept|oct|nov|d[ée]c/);
    return mois ? `${LIBELLES.fiche_paie} · ${mois[0]}` : `${LIBELLES.fiche_paie} · octobre`;
  }
  return LIBELLES[type];
}

/** Lecture simulée d'une pièce déposée en direct (scénario « fiche de paie qui ne colle pas »). */
export function lirePiece(type: TypePiece, premierePaie: boolean, prenom: string): { champs: ChampPiece[]; statut: Piece["statut"]; remarque?: string } {
  switch (type) {
    case "fiche_paie":
      return premierePaie
        ? {
            statut: "alerte",
            champs: [
              { label: "Employeur", valeur: "Atelier Kerbrat SAS" },
              { label: "Période", valeur: "Octobre 2026" },
              { label: "Salaire brut", valeur: "2 300,00 €", alerte: true },
              { label: "Net à payer", valeur: "2 980,00 €", alerte: true },
              { label: "Date d'entrée", valeur: "04/03/2019", alerte: true },
            ],
            remarque:
              "Le net à payer (2 980 €) est supérieur au salaire brut (2 300 €) : c'est impossible sur un bulletin réel. La date d'entrée indiquée (mars 2019) contredit le contrat de travail, qui fixe l'embauche au 1er septembre 2026.",
          }
        : {
            statut: "ok",
            champs: [
              { label: "Employeur", valeur: "Atelier Kerbrat SAS" },
              { label: "Période", valeur: "Septembre 2026" },
              { label: "Salaire brut", valeur: "2 300,00 €" },
              { label: "Net à payer", valeur: "1 794,20 €" },
            ],
          };
    case "avis_imposition":
      return {
        statut: "ok",
        champs: [
          { label: "Revenus déclarés", valeur: "22 640 €" },
          { label: "Revenu fiscal de référence", valeur: "20 376 €" },
          { label: "Nombre de parts", valeur: "1" },
        ],
      };
    case "contrat_travail":
      return {
        statut: "ok",
        champs: [
          { label: "Employeur", valeur: "Atelier Kerbrat SAS" },
          { label: "Poste", valeur: "Assistante d'atelier" },
          { label: "Type", valeur: "CDI depuis le 01/09/2026" },
          { label: "Salaire brut", valeur: "2 300 € / mois" },
        ],
      };
    case "piece_identite":
      return { statut: "ok", champs: [{ label: "Document", valeur: "Carte nationale d'identité" }, { label: "Titulaire", valeur: `${prenom} — cohérent avec le dossier` }, { label: "Validité", valeur: "En cours" }] };
    case "quittance":
      return { statut: "ok", champs: [{ label: "Loyer acquitté", valeur: "Octobre 2026" }, { label: "Bailleur", valeur: "Particulier" }] };
    default:
      return { statut: "info", champs: [{ label: "Document", valeur: "Justificatif complémentaire" }], remarque: "Pièce lue, sans incidence sur la cohérence du dossier." };
  }
}

export interface ResultatDossier {
  statut: Dossier["statut"];
  revenus: number;
  taux: number;
  synthese: string;
}

/** Synthèse finale, fondée uniquement sur les documents. */
export function synthetiser(pieces: Piece[], loyer: number, prenom: string): ResultatDossier {
  const alerte = pieces.find((p) => p.statut === "alerte");
  const info = pieces.find((p) => p.statut === "info");
  const nets = pieces
    .filter((p) => p.type === "fiche_paie" && p.statut === "ok")
    .map((p) => Number((p.champs?.find((c) => c.label === "Net à payer")?.valeur ?? "0").replace(/[^\d,]/g, "").replace(",", ".")));
  const avis = pieces.find((p) => p.type === "avis_imposition");
  const declares = Number((avis?.champs?.find((c) => /déclarés|non commerciaux/i.test(c.label))?.valeur ?? "0").replace(/[^\d]/g, ""));
  const revenus = Math.round(nets.length ? nets.reduce((a, b) => a + b, 0) / nets.length : declares / 12 || 0);
  const taux = revenus ? Math.round((loyer / revenus) * 100) : 0;
  if (alerte) {
    return {
      statut: "alerte",
      revenus,
      taux,
      synthese: `Une incohérence majeure sur « ${alerte.libelle} » : ${alerte.remarque?.split(":")[0].toLowerCase() ?? "les montants ne concordent pas"}. Les autres pièces sont cohérentes entre elles et l'avis d'imposition correspond plutôt à ${new Intl.NumberFormat("fr-FR").format(Math.round(declares / 12 / 10) * 10)} € par mois. Demander un nouveau bulletin et vérifier auprès de l'employeur avant toute décision.`,
    };
  }
  if (info) {
    return {
      statut: "a_completer",
      revenus,
      taux,
      synthese: `Les pièces de ${prenom} sont cohérentes entre elles. ${info.remarque ?? "Une pièce complémentaire est à demander."}`,
    };
  }
  return {
    statut: "complet",
    revenus,
    taux,
    synthese: `Les pièces sont cohérentes entre elles : employeur, montants et dates concordent. Taux d'effort de ${taux} % pour un loyer de ${new Intl.NumberFormat("fr-FR").format(loyer)} €.`,
  };
}
