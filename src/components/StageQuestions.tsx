import { useEffect, useRef } from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { QUESTIONS } from '../lib/screeningData';
import type { QuestionAnswer } from '../types/screening';

interface StageQuestionsProps {
  currentQ: number;
  answers: (QuestionAnswer | undefined)[];
  onSelectAnswer: (qIndex: number, optIndex: number, rtMs: number) => void;
  onNextQuestion: () => void;
  onGenerateReport: () => void;
  onBack: () => void;
}

export function StageQuestions({
  currentQ,
  answers,
  onSelectAnswer,
  onNextQuestion,
  onGenerateReport,
  onBack,
}: StageQuestionsProps) {
  const questionStartRef = useRef<number>(performance.now());
  const question = QUESTIONS[currentQ];
  const currentAnswer = answers[currentQ];
  const isLast = currentQ === QUESTIONS.length - 1;

  useEffect(() => {
    questionStartRef.current = performance.now();
  }, [currentQ]);

  const handleOptionClick = (optIndex: number) => {
    const rtMs = Math.max(450, Math.round(performance.now() - questionStartRef.current));
    onSelectAnswer(currentQ, optIndex, rtMs);
  };

  return (
    <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Cognitive &amp; Phonological Tasks
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            5 short early-reader questions measuring word recognition, rhyming, orthography,
            working memory, and comprehension.
          </p>
        </div>
        <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
          Task {currentQ + 1} / {QUESTIONS.length}
        </span>
      </header>

      <div className="flex flex-col gap-gutter-lg">
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-body text-label-sm text-light-primary">{question.domain}</span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {question.prompt}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {question.helper}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {question.options.map((opt, idx) => {
            const isSelected = currentAnswer?.selectedIndex === idx;
            const hasSelection = currentAnswer !== undefined;

            return (
              <button
                key={`${currentQ}-${opt}`}
                type="button"
                onClick={() => handleOptionClick(idx)}
                className={`text-left rounded p-gutter-md flex items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isSelected
                    ? 'bg-light-surface-container-low border-2 border-light-primary'
                    : hasSelection
                      ? 'bg-light-surface-container-lowest border border-light-outline-variant opacity-70 hover:opacity-100 hover:border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-headline text-title-md text-light-on-surface">{opt}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {isSelected ? 'Selected' : 'Tap'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-gutter-sm">
          {!isLast ? (
            <button
              type="button"
              onClick={onNextQuestion}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container text-light-on-surface font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span>Next Question</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGenerateReport}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-on-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span>Generate Screening Report</span>
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}
