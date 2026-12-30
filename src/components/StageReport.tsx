import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ClipboardList,
  Copy,
  GraduationCap,
  Info,
} from 'lucide-react';
import { QUESTIONS } from '../lib/screeningData';
import type { ChildAge, ComputedReport, GazeMode } from '../types/screening';

interface StageReportProps {
  childName: string;
  childAge: ChildAge;
  gazeMode: GazeMode;
  report: ComputedReport;
  onBack: () => void;
}

export function StageReport({
  childName,
  childAge,
  gazeMode,
  report,
  onBack,
}: StageReportProps) {
  const [copyLabel, setCopyLabel] = useState('Copy Clinical Summary');
  const [copied, setCopied] = useState(false);

  const severityBadgeClass =
    report.severityTone === 'error'
      ? 'bg-light-error-container text-light-on-error-container'
      : report.severityTone === 'warning'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-success-container text-on-success-container';

  const classLabel =
    report.prob >= 0.5
      ? 'Higher Predicted Likelihood (p ≥ 0.50)'
      : 'Lower Predicted Likelihood (p < 0.50)';

  const handleCopy = async () => {
    const summary = [
      'LexiGaze Pediatric Screening Report',
      `Participant: ${childName} (Age ${childAge})`,
      `Logistic Probability (p): ${report.probPct}% — ${classLabel}`,
      `Oculomotor AODI (T5): ${report.aodi.toFixed(1)} / 100`,
      `Cognitive Score: ${report.correctCount} / ${QUESTIONS.length} (Mean RT: ${report.meanRt.toLocaleString()} ms)`,
      `Severity: ${report.severityLabel}`,
      `Timeline: ${report.timelineText}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setCopyLabel('Summary Copied');
      window.setTimeout(() => {
        setCopied(false);
        setCopyLabel('Copy Clinical Summary');
      }, 2200);
    } catch {
      setCopyLabel('Summary Ready');
      window.setTimeout(() => {
        setCopyLabel('Copy Clinical Summary');
      }, 2200);
    }
  };

  return (
    <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Combined Dyslexia Screening Report
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Participant: {childName} · Age {childAge} · 15-Parameter Logistic + AODI Synthesis (
            {gazeMode === 'webcam' ? 'Live Webcam' : 'Simulated Gaze'})
          </p>
        </div>
        <span
          role="status"
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm font-body text-label-lg whitespace-nowrap ${severityBadgeClass}`}
        >
          {report.severityLabel}
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Logistic Risk Probability (p)
          </span>
          <span className="font-mono text-display-lg text-light-primary tabular-nums">
            {report.probPct}%
          </span>
          <span className="font-body text-body-sm text-light-on-surface">{classLabel}</span>
        </div>

        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Oculomotor Index (T5 / AODI)
          </span>
          <span className="font-mono text-display-lg text-light-on-surface tabular-nums">
            {report.aodi.toFixed(1)}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            0–100 normalized eye-strain scale
          </span>
        </div>

        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Cognitive Question Score
          </span>
          <span className="font-mono text-display-lg text-light-on-surface tabular-nums">
            {report.correctCount} / {QUESTIONS.length}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Mean RT: {report.meanRt.toLocaleString()} ms
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Oculomotor Sub-Index Breakdown (T1–T5)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm items-stretch">
          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              T1 · Basic Pace
            </span>
            <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {report.t1.toFixed(1)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Phonological decoding delay
            </span>
          </div>
          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              T2 · Regression
            </span>
            <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {report.t2.toFixed(1)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Working memory overload
            </span>
          </div>
          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              T3 · Balanced
            </span>
            <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {report.t3.toFixed(1)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Visual span constraints
            </span>
          </div>
          <div className="rounded bg-light-primary text-light-on-primary p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
            <span className="font-body text-label-sm text-light-on-primary">
              T5 · AODI Composite
            </span>
            <span className="font-mono text-headline-md text-light-on-primary tabular-nums">
              {report.t5.toFixed(1)}
            </span>
            <span className="font-body text-body-sm text-light-on-primary">
              Weighted oculomotor strain
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Cognitive &amp; Reading Domain Profile
        </h2>
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {report.domains.map((domain) => {
            const barColor =
              domain.score >= 70
                ? 'bg-success'
                : domain.score >= 45
                  ? 'bg-warning'
                  : 'bg-light-error';
            return (
              <div key={domain.label} className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface">
                    {domain.label}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {domain.score}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full transition-all duration-surface-enter ${barColor}`}
                    style={{ width: `${Math.min(100, Math.max(0, domain.score))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs h-full">
          <div className="flex items-center gap-gutter-xs">
            <ClipboardList className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span className="font-headline text-title-md text-light-on-surface">
              Recommended Follow-Up Timeline
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface text-pretty">
            {report.timelineText}
          </p>
        </div>

        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs h-full">
          <div className="flex items-center gap-gutter-xs">
            <GraduationCap className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span className="font-headline text-title-md text-light-on-surface">
              Early-Reader Support &amp; Next Steps
            </span>
          </div>
          <ul className="font-body text-body-sm text-light-on-surface flex flex-col gap-gutter-xs list-disc pl-gutter-md">
            {report.accommodations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          15-Parameter Model Breakdown
        </h2>
        <div className="w-full overflow-x-auto rounded border border-light-outline-variant bg-light-surface-container-lowest">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant"
                >
                  # &amp; Parameter
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant"
                >
                  Source
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant"
                >
                  Observed
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant"
                >
                  Z-Score
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant"
                >
                  Signal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {report.params.map((p) => {
                const sigClass =
                  p.signal === 'Elevated Risk'
                    ? 'bg-warning-container text-on-warning-container'
                    : p.signal === 'Typical Range'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-surface-container text-light-on-surface-variant';
                return (
                  <tr key={p.name}>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">
                      {p.name}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      {p.source}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {p.val}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {p.z >= 0 ? '+' : ''}
                      {p.z.toFixed(2)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm whitespace-nowrap">
                      <span
                        className={`inline-flex px-gutter-sm py-gutter-xs rounded-sm font-body text-label-sm ${sigClass}`}
                      >
                        {p.signal}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded bg-light-surface-container border border-light-outline-variant p-gutter-md flex items-start gap-gutter-sm">
        <Info className="w-4 h-4 text-light-on-surface-variant shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
          <strong className="text-light-on-surface font-semibold">Screening Scope:</strong> This
          combined logistic-regression and AODI score estimates screening likelihood from
          behavioral and oculomotor correlates. It is an aid to clinical referral decisions and
          does not establish a standalone medical diagnosis of developmental dyslexia.
        </p>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Review Questions</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-on-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          {copied ? (
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{copyLabel}</span>
        </button>
      </footer>
    </article>
  );
}
