import type { Answers, ScoringFactor, ScoringResult, Verdict } from "./types";

const BASE_SCORE = 50;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Seuil affiché au client sur la page de résultat (voir SCORE_THRESHOLD) :
//  >= 65  → favorable      "C'est un bon moment pour vendre !"
//  50-64  → moyen          "Vous y êtes presque." (à valider avec le courtier)
//  < 50   → defavorable    "Ce n'est pas encore le bon moment."
export const SCORE_THRESHOLD = 65;

function verdictFor(score: number): Verdict {
  if (score >= SCORE_THRESHOLD) return "favorable";
  if (score >= 50) return "moyen";
  return "defavorable";
}

export function computeScoring(answers: Answers): ScoringResult {
  const factors: ScoringFactor[] = [];
  let score = BASE_SCORE;

  const years = Math.max(0, answers.yearsOwned ?? 0);
  const value = Math.max(0, answers.estimatedValue ?? 0);

  // Années de possession (proxy d'équité accumulée)
  if (years >= 10) {
    score += 15;
    factors.push({
      label: `Équité bien établie (${years} ans de possession)`,
      delta: 15,
      tone: "positive",
    });
  } else if (years >= 6) {
    score += 10;
    factors.push({
      label: `Équité solide (${years} ans de possession)`,
      delta: 10,
      tone: "positive",
    });
  } else if (years >= 3) {
    score += 2;
    factors.push({
      label: `Équité en construction (${years} ans)`,
      delta: 2,
      tone: "neutral",
    });
  } else if (years > 0) {
    score -= 10;
    factors.push({
      label: `Possession récente (${years} ans) — équité limitée`,
      delta: -10,
      tone: "negative",
    });
  }

  // Motivation de vente (signal le plus fort de la nouvelle version)
  switch (answers.sellingMotivation) {
    case "relocation":
      score += 14;
      factors.push({
        label: "Déménagement planifié — intention claire",
        delta: 14,
        tone: "positive",
      });
      break;
    case "upsize":
      score += 12;
      factors.push({
        label: "Besoin d'espace identifié — moment naturel pour bouger",
        delta: 12,
        tone: "positive",
      });
      break;
    case "downsize":
      score += 11;
      factors.push({
        label: "Volonté de simplifier — moment naturel pour vendre",
        delta: 11,
        tone: "positive",
      });
      break;
    // "no_sell" est court-circuité avant le scoring — n'arrive pas ici
  }

  // Prochaine propriété (« what's next ») : plus le projet d'après est
  // concret, plus la vente est mûre.
  switch (answers.nextProperty) {
    case "oui":
      score += 14;
      factors.push({
        label: "Prochaine propriété déjà trouvée — projet concret",
        delta: 14,
        tone: "positive",
      });
      break;
    case "cherche":
      score += 9;
      factors.push({
        label: "Recherche active de la prochaine propriété",
        delta: 9,
        tone: "positive",
      });
      break;
    case "location":
      score += 8;
      factors.push({
        label: "Retour en location — aucun achat à coordonner",
        delta: 8,
        tone: "positive",
      });
      break;
    case "non":
      score += 2;
      factors.push({
        label: "Prochaine propriété à trouver",
        delta: 2,
        tone: "neutral",
      });
      break;
    case "ne_sait_pas_ou":
      score -= 5;
      factors.push({
        label: "Secteur de la prochaine propriété à définir",
        delta: -5,
        tone: "negative",
      });
      break;
  }

  const finalScore = Math.round(clamp(score, 0, 100));
  return {
    score: finalScore,
    verdict: verdictFor(finalScore),
    factors,
    metrics: {
      yearsOwned: years,
      estimatedValue: value,
    },
  };
}
