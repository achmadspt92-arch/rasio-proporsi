export type BranchId = 'ratio' | 'direct' | 'inverse' | 'scale';

export type ActivePage = 'home' | BranchId | 'quiz';

export type MapViewMode = 'canvas' | 'tree' | 'list';

export enum MasteryStatus {
  NotStarted = 'not_started',
  InProgress = 'in_progress',
  Mastered = 'mastered',
}

export interface SubConceptNode {
  id: string;
  label: string;
  detail: string;
}

export interface MisconceptionComparison {
  title: string;
  commonMistakeTitle: string;
  commonMistake: string;
  mistakeExample: string;
  correctTitle: string;
  correctApproach: string;
  correctExample: string;
  tip: string;
}

export interface MiniCheckQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BranchContent {
  id: BranchId;
  orderLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  cpTag: string;
  bgClass: string;
  accentHex: string;
  accentDarkHex: string;
  buttonBg: string;
  buttonShadow: string;
  nodeBg: string;
  nodeBorder: string;
  formulaBoxBg: string;
  formulaBoxBorder: string;
  summary: string;
  formula: string;
  formulaLabel: string;
  formulaNote: string;
  contextExample: string;
  subConcepts: SubConceptNode[];
  misconception: MisconceptionComparison;
  miniCheck: MiniCheckQuestion;
}

export interface QuizQuestion {
  id: string;
  branchId: BranchId;
  contextTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  steps: string[];
  keyTakeaway: string;
}
