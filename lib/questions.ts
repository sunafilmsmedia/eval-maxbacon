import type { Answers } from "./types";

export type QuestionId =
  | "propertyType"
  | "sellingMotivation"
  | "nextProperty"
  | "yearsOwned"
  | "estimatedValue"
  | "hasContract"
  | "region";

export type QuestionKind =
  | "choice"
  | "number"
  | "currency"
  | "boolean"
  | "region";

export interface Choice<V extends string = string> {
  value: V;
  label: string;
  hint?: string;
}

export interface QuestionDef {
  id: QuestionId;
  kind: QuestionKind;
  title: string;
  subtitle?: string;
  choices?: Choice[];
  autoAdvance?: boolean;
  showIf?: (a: Answers) => boolean;
}

export const QUESTIONS: QuestionDef[] = [
  {
    id: "propertyType",
    kind: "choice",
    title: "Quel type de propriété possédez-vous ?",
    subtitle: "On commence par le plus simple.",
    autoAdvance: true,
    choices: [
      { value: "maison", label: "Maison unifamiliale", hint: "Détachée ou jumelée" },
      { value: "condo", label: "Condo", hint: "Copropriété" },
      { value: "plex", label: "Plex", hint: "Duplex, triplex, multilogement" },
      { value: "chalet", label: "Chalet", hint: "Résidence secondaire" },
    ],
  },
  {
    id: "sellingMotivation",
    kind: "choice",
    title: "Pourquoi pensez-vous vendre ?",
    subtitle: "C'est ce qui motive votre réflexion.",
    autoAdvance: true,
    choices: [
      { value: "upsize", label: "Pour passer à plus grand", hint: "Besoin de plus d'espace" },
      { value: "downsize", label: "Pour réduire ou simplifier", hint: "Moins d'entretien, moins grand" },
      { value: "relocation", label: "Pour déménager ailleurs", hint: "Autre secteur ou autre région" },
      { value: "no_sell", label: "Je ne veux pas vendre", hint: "Je suis simplement curieux(se)" },
    ],
  },
  {
    id: "nextProperty",
    kind: "choice",
    title: "Avez-vous déjà trouvé votre prochaine propriété ?",
    subtitle: "Pour savoir où vous en êtes dans votre projet.",
    autoAdvance: true,
    choices: [
      { value: "oui", label: "Oui" },
      { value: "non", label: "Non" },
      { value: "cherche", label: "Je cherche" },
      { value: "ne_sait_pas_ou", label: "Je ne sais pas où chercher" },
      { value: "location", label: "Retour en location" },
    ],
  },
  {
    id: "yearsOwned",
    kind: "number",
    title: "Depuis combien d'années êtes-vous propriétaire ?",
    subtitle: "Une estimation suffit.",
  },
  {
    id: "estimatedValue",
    kind: "currency",
    title: "Combien pensez-vous qu'elle vaut aujourd'hui ?",
    subtitle: "Votre estimation à vous — pas besoin d'être exact.",
  },
  {
    id: "hasContract",
    kind: "boolean",
    title: "Travaillez-vous déjà avec un courtier ?",
    subtitle: "Question légale — on ne peut pas évaluer une propriété déjà sous contrat.",
    autoAdvance: true,
  },
  {
    id: "region",
    kind: "region",
    title: "Dans quel secteur se trouve votre propriété ?",
    subtitle: "Écrivez votre secteur et choisissez-le dans la liste.",
  },
];

export function getVisibleQuestions(answers: Answers): QuestionDef[] {
  return QUESTIONS.filter((q) => !q.showIf || q.showIf(answers));
}

export function isAnswered(q: QuestionDef, a: Answers): boolean {
  switch (q.id) {
    case "propertyType": return !!a.propertyType;
    case "sellingMotivation": return !!a.sellingMotivation;
    case "nextProperty": return !!a.nextProperty;
    case "yearsOwned": return typeof a.yearsOwned === "number" && a.yearsOwned >= 0;
    case "estimatedValue": return typeof a.estimatedValue === "number" && a.estimatedValue > 0;
    case "hasContract":
      // "Non" = on peut continuer. "Oui" = bloqué SAUF si la personne
      // clique "Je veux changer" (wantsToSwitch = true).
      if (a.hasContract === false) return true;
      if (a.hasContract === true && a.wantsToSwitch === true) return true;
      return false;
    case "region": return !!a.region;
  }
}
