export type ScreeningStep = 1 | 2 | 3 | 4;

export type GazeMode = 'simulated' | 'webcam';

export type SimProfile = 'dyslexia' | 'control';

export type ChildAge = 6 | 7 | 8;

export interface EyeMetrics {
  FFD: number;
  FR_TRT: number;
  RPD: number;
  TRT: number;
  FC: number;
  RegIn: number;
  RegOut: number;
  saccadeLatency: number;
  pupilChange: number;
  blinkRate: number;
  skipRate: number;
}

export interface ScreeningQuestion {
  domain: string;
  prompt: string;
  helper: string;
  options: string[];
  correctIndex: number;
}

export interface QuestionAnswer {
  domain: string;
  selectedIndex: number;
  correct: boolean;
  rtMs: number;
}

export interface ModelParameterRow {
  name: string;
  source: string;
  val: string;
  z: number;
  beta: number;
  contribution: number;
  signal: 'Elevated Risk' | 'Typical Range' | 'Neutral';
}

export interface DomainScore {
  label: string;
  score: number;
}

export interface ComputedReport {
  aodi: number;
  t1: number;
  t2: number;
  t3: number;
  t5: number;
  prob: number;
  probPct: string;
  correctCount: number;
  meanRt: number;
  severityLabel: 'Mild / Minimal Impact' | 'Moderate Impact' | 'Severe / High Impact';
  severityTone: 'success' | 'warning' | 'error';
  timelineText: string;
  accommodations: string[];
  domains: DomainScore[];
  params: ModelParameterRow[];
}
