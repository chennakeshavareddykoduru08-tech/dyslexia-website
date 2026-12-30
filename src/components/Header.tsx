import { ChevronRight, Eye, RefreshCw } from 'lucide-react';
import type { GazeMode, ScreeningStep } from '../types/screening';

interface HeaderProps {
  step: ScreeningStep;
  gazeMode: GazeMode;
  webcamStatusLabel: string;
  onNavigate: (step: ScreeningStep) => void;
  onReset: () => void;
}

const STEPS: { num: ScreeningStep; label: string }[] = [
  { num: 1, label: 'Calibration' },
  { num: 2, label: 'Eye Reading' },
  { num: 3, label: 'Questions' },
  { num: 4, label: 'Report' },
];

export function Header({
  step,
  gazeMode,
  webcamStatusLabel,
  onNavigate,
  onReset,
}: HeaderProps) {
  const modeToneClass =
    webcamStatusLabel === 'Webcam Standby'
      ? 'bg-light-surface-container text-light-on-surface-variant'
      : gazeMode === 'webcam' || webcamStatusLabel === 'Simulated Gaze'
        ? 'bg-success-container text-on-success-container'
        : 'bg-warning-container text-on-warning-container';

  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant sticky top-0 z-20">
      <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface whitespace-nowrap">
              LexiGaze Pediatric
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant whitespace-nowrap">
              Oculomotor &amp; Cognitive Screening (Ages 6–8)
            </span>
          </div>
        </div>

        <nav aria-label="Screening stages" className="flex flex-wrap items-center gap-gutter-xs">
          {STEPS.map((item, idx) => {
            const isActive = item.num === step;
            const isCompleted = item.num < step;
            const pillClass = isActive
              ? 'bg-light-primary text-light-on-primary'
              : isCompleted
                ? 'bg-success-container text-on-success-container hover:brightness-95'
                : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high';

            return (
              <div key={item.num} className="inline-flex items-center gap-gutter-xs">
                {idx > 0 && (
                  <ChevronRight
                    className="w-4 h-4 text-light-on-surface-variant shrink-0"
                    aria-hidden="true"
                  />
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(item.num)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${pillClass}`}
                >
                  <span className="font-mono text-mono-sm tabular-nums">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span
            role="status"
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm font-body text-label-sm whitespace-nowrap ${modeToneClass}`}
          >
            {webcamStatusLabel}
          </span>
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset screening session"
            title="Reset screening session"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
