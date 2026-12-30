import type {
  ComputedReport,
  DomainScore,
  EyeMetrics,
  ModelParameterRow,
  QuestionAnswer,
  ScreeningQuestion,
  SimProfile,
} from '../types/screening';

export const PASSAGE_WORDS: string[] = [
  'Sam', 'has', 'a', 'little', 'red', 'boat.',
  'He', 'takes', 'the', 'boat', 'to', 'the', 'big', 'blue', 'pond.',
  'A', 'green', 'frog', 'jumps', 'on', 'a', 'flat', 'rock', 'and', 'sees', 'Sam', 'wave.',
];

export const QUESTIONS: ScreeningQuestion[] = [
  {
    domain: 'Word Recognition (b / d discrimination)',
    prompt: 'Which word means something you sleep on at night?',
    helper: 'Tap the correct word below. Response time is recorded automatically.',
    options: ['bed', 'deb', 'bad', 'bid'],
    correctIndex: 0,
  },
  {
    domain: 'Phonological Processing (Rhyme)',
    prompt: "Which word rhymes with 'cat'?",
    helper: 'Listen to the ending sound and tap the matching word.',
    options: ['cup', 'hat', 'dog', 'sun'],
    correctIndex: 1,
  },
  {
    domain: 'Orthographic Processing',
    prompt: 'Tap the real English word spelled correctly:',
    helper: 'Look closely at the vowel letters in each choice.',
    options: ['rane', 'rayn', 'rain', 'raen'],
    correctIndex: 2,
  },
  {
    domain: 'Working Memory & RAN',
    prompt: 'Remember this sequence: 4 — 7 — 2. Which option shows the exact order?',
    helper: 'Tap the matching sequence.',
    options: ['4 — 2 — 7', '7 — 4 — 2', '4 — 7 — 2', '2 — 7 — 4'],
    correctIndex: 2,
  },
  {
    domain: 'Reading Comprehension',
    prompt: 'In the story you just read, where did Sam take his red boat?',
    helper: 'Recall the story from the eye-tracking reading check.',
    options: [
      'To the big blue pond',
      'To the tall green hill',
      'To the red barn',
      'To the sandy beach',
    ],
    correctIndex: 0,
  },
];

export function getSimBaselineEye(profile: SimProfile): EyeMetrics {
  if (profile === 'dyslexia') {
    return {
      FFD: 19.2,
      FR_TRT: 1225,
      RPD: 1265,
      TRT: 3060,
      FC: 118,
      RegIn: 98,
      RegOut: 76,
      saccadeLatency: 252,
      pupilChange: 0.36,
      blinkRate: 18.4,
      skipRate: 0.09,
    };
  }
  return {
    FFD: 13.8,
    FR_TRT: 1065,
    RPD: 1085,
    TRT: 2620,
    FC: 99,
    RegIn: 79,
    RegOut: 59,
    saccadeLatency: 178,
    pupilChange: 0.19,
    blinkRate: 13.5,
    skipRate: 0.21,
  };
}

export function computeAODI(eye: EyeMetrics): number {
  const c1 = eye.TRT / (eye.FC + 1);
  const c2 = Math.log1p(eye.RPD * eye.RegIn);
  const c3 = eye.FFD * eye.FR_TRT;

  const norm = (val: number, min: number, max: number) =>
    Math.max(0, Math.min(1, (val - min) / (max - min)));

  const n1 = norm(c1, 20.0, 31.0);
  const n2 = norm(c2, 11.2, 11.9);
  const n3 = norm(c3, 12000, 27000);

  return Math.round((0.35 * n1 + 0.35 * n2 + 0.3 * n3) * 1000) / 10;
}

export function fillMissingAnswers(
  answers: (QuestionAnswer | undefined)[],
  simProfile: SimProfile
): QuestionAnswer[] {
  return QUESTIONS.map((q, i) => {
    const existing = answers[i];
    if (existing) return existing;
    const isControl = simProfile === 'control';
    return {
      domain: q.domain,
      selectedIndex: isControl ? q.correctIndex : (q.correctIndex + 1) % q.options.length,
      correct: isControl,
      rtMs: isControl ? 1400 : 2750,
    };
  });
}

export function computeReport(
  eye: EyeMetrics,
  rawAnswers: (QuestionAnswer | undefined)[],
  simProfile: SimProfile
): ComputedReport {
  const answers = fillMissingAnswers(rawAnswers, simProfile);
  const aodi = computeAODI(eye);
  const correctCount = answers.filter((a) => a.correct).length;
  const meanRt = Math.round(
    answers.reduce((acc, a) => acc + a.rtMs, 0) / Math.max(1, answers.length)
  );

  const qAcc = (idx: number) => (answers[idx]?.correct ? 1 : 0);
  const qRt = (idx: number) => answers[idx]?.rtMs ?? 2000;

  const rawParams = [
    {
      name: '1. Saccade latency',
      source: 'Webcam Gaze',
      val: `${eye.saccadeLatency} ms`,
      z: (eye.saccadeLatency - 205) / 35,
      beta: 0.32,
    },
    {
      name: '2. First-pass reading time',
      source: 'Webcam Gaze',
      val: `${eye.FR_TRT} ms`,
      z: (eye.FR_TRT - 1140) / 60,
      beta: 0.35,
    },
    {
      name: '3. Refixation rate',
      source: 'Webcam Gaze',
      val: `${((eye.RegIn / eye.FC) * 100).toFixed(1)}%`,
      z: (eye.RegIn / eye.FC - 0.8) / 0.05,
      beta: 0.34,
    },
    {
      name: '4. Pupil dilation change',
      source: 'Webcam Gaze',
      val: `+${eye.pupilChange.toFixed(2)} mm`,
      z: (eye.pupilChange - 0.25) / 0.08,
      beta: 0.14,
    },
    {
      name: '5. Blink rate',
      source: 'Webcam Gaze',
      val: `${eye.blinkRate.toFixed(1)} /min`,
      z: (eye.blinkRate - 15.5) / 2.5,
      beta: 0.12,
    },
    {
      name: '6. Word recognition accuracy',
      source: 'Question 1',
      val: qAcc(0) ? '100%' : '0%',
      z: (qAcc(0) - 0.75) / 0.43,
      beta: -0.45,
    },
    {
      name: '7. Phonological processing',
      source: 'Question 2',
      val: qAcc(1) ? '100%' : '0%',
      z: (qAcc(1) - 0.75) / 0.43,
      beta: -0.48,
    },
    {
      name: '8. RAN naming time',
      source: 'Task Latency',
      val: `${qRt(3)} ms`,
      z: (qRt(3) - 1900) / 600,
      beta: 0.38,
    },
    {
      name: '9. Visual attention span',
      source: 'Fixation Load',
      val: `${eye.FC} fix`,
      z: (eye.FC - 108) / 10,
      beta: 0.3,
    },
    {
      name: '10. Orthographic processing',
      source: 'Question 3',
      val: qAcc(2) ? '100%' : '0%',
      z: (qAcc(2) - 0.75) / 0.43,
      beta: -0.42,
    },
    {
      name: '11. Auditory processing',
      source: 'Rhyme Latency',
      val: `${qRt(1)} ms`,
      z: (qRt(1) - 1850) / 550,
      beta: 0.26,
    },
    {
      name: '12. Working memory',
      source: 'Question 4',
      val: qAcc(3) ? '100%' : '0%',
      z: (qAcc(3) - 0.75) / 0.43,
      beta: -0.4,
    },
    {
      name: '13. Reading comprehension',
      source: 'Question 5',
      val: qAcc(4) ? '100%' : '0%',
      z: (qAcc(4) - 0.75) / 0.43,
      beta: -0.36,
    },
    {
      name: '14. Error recovery time',
      source: 'Mean RT',
      val: `${meanRt} ms`,
      z: (meanRt - 1950) / 550,
      beta: 0.31,
    },
    {
      name: '15. Text skipping rate',
      source: 'Webcam Gaze',
      val: `${(eye.skipRate * 100).toFixed(0)}%`,
      z: (eye.skipRate - 0.15) / 0.06,
      beta: -0.18,
    },
  ];

  let logitZ = -0.15;
  const params: ModelParameterRow[] = rawParams.map((p) => {
    const contribution = p.beta * p.z;
    logitZ += contribution;
    const signal: ModelParameterRow['signal'] =
      contribution > 0.25 ? 'Elevated Risk' : contribution < -0.15 ? 'Typical Range' : 'Neutral';
    return { ...p, contribution, signal };
  });

  const prob = 1 / (1 + Math.exp(-logitZ));
  const probPct = (prob * 100).toFixed(1);

  const compositeRisk = Math.max(aodi, prob * 100);
  let severityLabel: ComputedReport['severityLabel'] = 'Mild / Minimal Impact';
  let severityTone: ComputedReport['severityTone'] = 'success';
  let timelineText =
    'Standard Baseline: Routine school-year baseline checks; no immediate clinical diagnostics recommended.';

  if (compositeRisk >= 65) {
    severityLabel = 'Severe / High Impact';
    severityTone = 'error';
    timelineText =
      'Immediate Action: Initiate comprehensive pediatric & educational dyslexia evaluation within 1–2 months.';
  } else if (compositeRisk >= 45 || prob >= 0.5) {
    severityLabel = 'Moderate Impact';
    severityTone = 'warning';
    timelineText =
      'Precautionary Action: Schedule specialized phonological & reading assessment within 3–6 months.';
  }

  const clamp100 = (v: number) => Math.max(0, Math.min(100, v));
  const t1 = clamp100(
    0.5 * (((eye.FFD - 10) / 15) * 100) + 0.5 * (((eye.TRT - 2500) / 700) * 100)
  );
  const t2 = clamp100(
    0.4 * (((eye.RPD - 1000) / 350) * 100) +
      0.3 * (((eye.RegIn - 75) / 30) * 100) +
      0.3 * (((eye.RegOut - 55) / 30) * 100)
  );
  const t3 = clamp100(
    0.25 * (((eye.FFD - 10) / 15) * 100) +
      0.2 * (((eye.FR_TRT - 1000) / 300) * 100) +
      0.25 * (((eye.RPD - 1000) / 350) * 100) +
      0.15 * (((eye.TRT - 2500) / 700) * 100) +
      0.15 * (((eye.FC - 95) / 30) * 100)
  );

  const domains: DomainScore[] = [
    {
      label: 'Phonological Decoding',
      score: Math.round(qAcc(1) * 60 + Math.max(0, 40 - t1 * 0.4)),
    },
    {
      label: 'Working Memory & RAN',
      score: Math.round(qAcc(3) * 60 + Math.max(0, 40 - t2 * 0.4)),
    },
    {
      label: 'Visual Attention Span',
      score: Math.round(Math.max(15, 100 - t3 * 0.85)),
    },
    {
      label: 'Orthographic & Word Recognition',
      score: Math.round(((qAcc(0) + qAcc(2)) / 2) * 100),
    },
    {
      label: 'Reading Comprehension',
      score: Math.round(qAcc(4) * 100),
    },
  ];

  const accommodations =
    compositeRisk >= 65
      ? [
          'Refer to a pediatric neuropsychologist or reading specialist for formal phonological evaluation.',
          'Provide structured multisensory phonics (Orton-Gillingham style) 3–5x weekly.',
          'Use wide-letter-spacing text, colored reading rulers, and untimed oral reading checks.',
        ]
      : compositeRisk >= 45 || prob >= 0.5
        ? [
            'Schedule targeted phonological & rapid-naming follow-up in 3–6 months.',
            'Pair classroom reading with finger-tracking or line-focus guides to reduce regressions.',
            'Re-screen with LexiGaze after one school term of guided fluency practice.',
          ]
        : [
            'Continue grade-level early-reader fluency practice and routine annual check-ins.',
            'Monitor b/d letter reversals during normal classroom writing.',
            'No immediate specialist referral indicated from current screening metrics.',
          ];

  return {
    aodi,
    t1,
    t2,
    t3,
    t5: aodi,
    prob,
    probPct,
    correctCount,
    meanRt,
    severityLabel,
    severityTone,
    timelineText,
    accommodations,
    domains,
    params,
  };
}
