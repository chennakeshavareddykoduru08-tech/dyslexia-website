import { Brain } from 'lucide-react';
import { computeAODI, QUESTIONS } from '../lib/screeningData';
import type { EyeMetrics } from '../types/screening';

interface TelemetrySidebarProps {
  eye: EyeMetrics;
  answeredCount: number;
}

export function TelemetrySidebar({ eye, answeredCount }: TelemetrySidebarProps) {
  const aodi = computeAODI(eye);

  return (
    <aside className="lg:col-span-4 flex flex-col gap-gutter-md lg:sticky lg:top-24">
      <article className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
          <div className="flex flex-col">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Clinician Telemetry
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Live AODI &amp; Logistic Inputs
            </span>
          </div>
          <Brain className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
        </header>

        <div className="flex flex-col gap-gutter-sm">
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Oculomotor Metrics (Webcam / Gaze)
          </span>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                First Fixation (FFD)
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {eye.FFD.toFixed(1)} ms
              </span>
            </div>
            <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Total Reading (TRT)
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {Math.round(eye.TRT).toLocaleString()} ms
              </span>
            </div>
            <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Fixation Count (FC)
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {Math.round(eye.FC)}
              </span>
            </div>
            <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Regressions (RegIn)
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {Math.round(eye.RegIn)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              Computed AODI (T5)
            </span>
            <span className="font-mono text-headline-md text-light-primary tabular-nums">
              {aodi.toFixed(1)} / 100
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-primary transition-all duration-surface-enter"
              style={{ width: `${Math.min(100, Math.max(0, aodi))}%` }}
            />
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Mild &lt;45 · Moderate 45–64 · Severe ≥65
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Cognitive Tasks Completed
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {answeredCount} / {QUESTIONS.length}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Combined Model
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              15-Param Logit
            </span>
          </div>
        </div>
      </article>
    </aside>
  );
}
