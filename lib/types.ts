export type PropertyType = "maison" | "condo" | "plex" | "chalet";

export type SellingMotivation = "upsize" | "downsize" | "relocation" | "no_sell";

// « What's next » : où en est la personne pour sa prochaine propriété.
export type NextProperty =
  | "oui"
  | "non"
  | "cherche"
  | "ne_sait_pas_ou"
  | "location";

export type Region = {
  id: string;
  name: string;
  lat?: number;
  lng?: number;
};

export interface Answers {
  propertyType?: PropertyType;
  sellingMotivation?: SellingMotivation;
  nextProperty?: NextProperty;
  yearsOwned?: number;
  estimatedValue?: number;
  // hasContract = true bloque le formulaire (la personne est déjà
  // sous contrat avec un autre courtier — légalement on ne peut pas
  // l'évaluer). wantsToSwitch = true permet de débloquer (l'utilisateur
  // veut changer de courtier).
  hasContract?: boolean;
  wantsToSwitch?: boolean;
  region?: string;
}

export type Verdict = "favorable" | "moyen" | "defavorable";

export interface ScoringResult {
  score: number;
  verdict: Verdict;
  factors: ScoringFactor[];
  metrics: {
    yearsOwned: number;
    estimatedValue: number;
  };
}

export interface ScoringFactor {
  label: string;
  delta: number;
  tone: "positive" | "negative" | "neutral";
}

export interface ReportStat {
  label: string;
  value: string;
  detail: string;
}

export interface ReportStep {
  title: string;
  description: string;
}

export interface Report {
  headline: string;
  summary: string;
  stats: ReportStat[];
  steps: ReportStep[];
  marketInsight: string;
}

export interface AnalyzeResponse {
  scoring: ScoringResult;
  report: Report;
  generatedBy: "claude" | "fallback";
}

export type LeadType = "evaluation" | "market_info";

export interface LeadPayload {
  name: string;
  phone?: string;
  email: string;
  consent: boolean;
  answers: Answers;
  leadType?: LeadType;
}
