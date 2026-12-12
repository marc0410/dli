export const categories = [
  "Verbes",
  "Phrasal verbs",
  "Expressions quotidiennes",
  "Structures grammaticales",
  "Collocations",
  "Idiomes",
  "Connecteurs",
  "Prépositions et combinaisons",
  "Adjectifs",
  "Adverbes",
  "Noms",
  "Pronoms, auxiliaires, contractions",
] as const;
export type Category = (typeof categories)[number];
export type Cycle = 1 | 2 | 3;
export type Stage =
  "unseen" | "exposed" | "recognized" | "automatic" | "retained";
export type Outcome =
  "correct" | "partial" | "incorrect" | "uncertain" | "skipped";
export type Exercise =
  | "probe"
  | "recall"
  | "transfer"
  | "typing"
  | "personal"
  | "assessment"
  | "contrast";
export type Step =
  | "probe"
  | "discovery"
  | "recall"
  | "transfer"
  | "typing"
  | "personal"
  | "feedback"
  | "summary";
export interface Sense {
  id: string;
  fr: string;
  construction?: string;
  notes?: string;
}
export interface Unit {
  id: string;
  rank: number;
  senses: Sense[];
  canonical: string;
  category: Category;
  fr: string;
  construction: string;
  notes: string;
  variants: string[];
  tags: string[];
  prerequisites: string[];
  related: string[];
  level: "A2" | "B1";
  separability?: "separable" | "inseparable" | "intransitive";
  irregular?: string;
  register: string;
  version: number;
  provenance: string;
  reviewed: boolean;
}
export interface Example {
  id: string;
  unitId: string;
  senseId: string;
  cycle: Cycle;
  en: string;
  fr: string;
  target: string;
  context: string;
  recycledUnitIds: string[];
  difficulty: number;
  version: number;
}
export interface Attempt {
  id: string;
  unitId: string;
  senseId: string;
  exampleId: string;
  cycle: Cycle;
  exercise: Exercise;
  answer: string;
  outcome: Outcome;
  hints: number;
  independent: boolean;
  recognitionMs?: number;
  typingMs?: number;
  createdAt: string;
  contentVersion: number;
  source: "self" | "deterministic";
}
export interface UnitProgress {
  stage: Stage;
  confidence: number;
  successfulContextIds: string[];
  firstCorrect?: string;
  lastSeen?: string;
  dueAt?: string;
  interval: number;
}
export interface Settings {
  minutes: number;
  block: 25 | 50;
  dailyLimit: number;
  full: boolean;
  theme: "light" | "dark";
  fontSize: number;
  lineHeight: number;
  translation: boolean;
  reducedMotion: boolean;
  recognizedContexts: number;
  automaticContexts: number;
  shortcuts: boolean;
}
export interface Enrollment {
  startDate: string;
  timezone: string;
  day: number;
  paused: boolean;
  settings: Settings;
}
export interface Session {
  id: string;
  queue: string[];
  cursor: number;
  cycle: Cycle;
  day: number;
  mode: "learn" | "review" | "assessment" | "contrast";
  step: Step;
  exercise: Exercise;
  exampleId: string;
  draft: string;
  submitted: boolean;
  hints: number;
  recognitionMs?: number;
  promptMs: number;
  typingMs: number;
  elapsedMs: number;
  paused: boolean;
  full: boolean;
  lastOutcome?: Outcome;
  nextStep?: Step;
  assessmentQuestionIds?: string[];
  completed: string[];
  startedAt: string;
  fresh: boolean;
}
export interface SavedItem {
  unitId: string;
  note: string;
  favorite: boolean;
}
export interface Exposure {
  unitId: string;
  exampleId: string;
  createdAt: string;
}
export interface Assessment {
  id: string;
  cycle: Cycle;
  attemptIds: string[];
  createdAt: string;
  kind: string;
  score?: number;
  total?: number;
  passageId?: string;
}
export interface MissionState {
  version: 1;
  contentVersion: number;
  revision: number;
  enrollment: Enrollment;
  attempts: Attempt[];
  exposures: Exposure[];
  saved: SavedItem[];
  assessments: Assessment[];
  session: Session | null;
  completedDays: number[];
  netMs: number;
}
export const stageLabels: Record<Stage, string> = {
  unseen: "À découvrir",
  exposed: "Exposée",
  recognized: "Reconnue",
  automatic: "Automatique",
  retained: "Retenue",
};
