export interface Critique {
  category: string;
  bulletPoint: string;
  explanation: string;
  severity: "low" | "medium" | "critical";
}

export interface ActionStep {
  step: string;
  details: string;
  difficulty: "quick-fix" | "medium-effort" | "major-redesign";
}

export interface RoastResult {
  id: string;
  timestamp: string;
  url: string;
  description: string;
  image: string | null;
  intensity: string;
  persona: string;
  overallScore: number;
  wittyOneLiner: string;
  critiqueIntro: string;
  criticalRant: string;
  categorisedCritiques: Critique[];
  actionablePlan: ActionStep[];
  tailwindsInsults: string[];
}

export interface Persona {
  id: string;
  name: string;
  icon: string;
  role: string;
  quote: string;
  color: string;
  bgColor: string;
}

export interface Intensity {
  id: string;
  name: string;
  icon: string;
  desc: string;
  badgeColor: string;
  bgColor: string;
}

export interface Template {
  name: string;
  url: string;
  description: string;
  intensity: string;
  persona: string;
  previewText: string;
}
