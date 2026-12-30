import { useEffect, useRef } from 'react';
import { ArrowRight, Video } from 'lucide-react';
import type { ChildAge, GazeMode, SimProfile } from '../types/screening';

interface StageCalibrationProps {
  childName: string;
  childAge: ChildAge;
  gazeMode: GazeMode;
  simProfile: SimProfile;
  webcamStream: MediaStream | null;
  webcamChipLabel: string;
  webcamChipTone: 'neutral' | 'success' | 'warning';
  webcamFeedback: string;
  calStep: number;
  onChildNameChange: (name: string) => void;
  onChildAgeChange: (age: ChildAge) => void;
  onSimProfileChange: (profile: SimProfile) => void;
  onEnableWebcam: () => void;
  onUseSimulated: () => void;
  onCalDotClick: (index: number) => void;
  onNext: () => void;
}

const DOT_POSITIONS = [
  'top-4 left-4',
  'top-4 right-4',
  'inset-0 m-auto',
  'bottom-4 left-4',
  'bottom-4 right-4',
];

const AGES: ChildAge[] = [6, 7, 8];

export function StageCalibration({
  childName,
  childAge,
  gazeMode,
  simProfile,
  webcamStream,
  webcamChipLabel,
  webcamChipTone,
  webcamFeedback,
  calStep,
  onChildNameChange,
  onChildAgeChange,
  onSimProfileChange,
  onEnableWebcam,
  onUseSimulated,
  onCalDotClick,
  onNext,
}: StageCalibrationProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (webcamStream && gazeMode === 'webcam') {
      video.srcObject = webcamStream;
    } else {
      video.srcObject = null;
    }
  }, [webcamStream, gazeMode]);

  const chipClass =
    webcamChipTone === 'success'
      ? 'bg-success-container text-on-success-container'
      : webcamChipTone === 'warning'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-light-surface-container text-light-on-surface-variant';

  const isWebcamVisible = Boolean(webcamStream && gazeMode === 'webcam');

  return (
    <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Session Setup &amp; Gaze Calibration
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
            Enter the child&apos;s details, enable the webcam for eyeball tracking (or launch
            simulated gaze for immediate testing), and complete the 5-point dot check.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <label className="w-full flex flex-col gap-gutter-xs">
          <span className="font-body text-label-lg text-light-on-surface">
            Child ID or First Name
          </span>
          <input
            type="text"
            value={childName}
            onChange={(e) => onChildNameChange(e.target.value)}
            placeholder="e.g., Aarav M. (ID-042)"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-body text-label-lg text-light-on-surface">
            Child Age (Early Reader)
          </span>
          <div className="grid grid-cols-3 gap-gutter-sm">
            {AGES.map((age) => {
              const active = age === childAge;
              return (
                <button
                  key={age}
                  type="button"
                  onClick={() => onChildAgeChange(age)}
                  className={`min-h-10 rounded border font-body text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {age} yrs
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-title-md text-light-on-surface">
              Webcam Eye Region
            </span>
            <span
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm font-body text-label-sm ${chipClass}`}
            >
              {webcamChipLabel}
            </span>
          </div>

          <div className="relative w-full aspect-video rounded bg-light-inverse-surface overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover scale-x-[-1] ${
                isWebcamVisible ? 'block' : 'hidden'
              }`}
            />
            {!isWebcamVisible && (
              <div className="flex flex-col items-center justify-center gap-gutter-sm p-gutter-md text-center">
                <Video
                  className="w-9 h-9 text-light-inverse-primary"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-light-inverse-on-surface max-w-[240px]">
                  Position child 50 cm from screen with even front lighting
                </span>
              </div>
            )}
            <div className="absolute inset-x-12 top-1/3 bottom-1/3 border border-dashed border-light-inverse-primary rounded opacity-70 pointer-events-none flex items-center justify-between px-gutter-lg">
              <span className="w-6 h-4 rounded-full border border-light-inverse-primary" />
              <span className="w-6 h-4 rounded-full border border-light-inverse-primary" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onEnableWebcam}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-on-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Video className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Enable Webcam</span>
            </button>
            <button
              type="button"
              onClick={onUseSimulated}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span>Use Simulated Gaze</span>
            </button>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">{webcamFeedback}</p>
        </div>

        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-title-md text-light-on-surface">
              5-Point Dot Calibration
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {calStep} / 5 points
            </span>
          </div>

          <div className="relative w-full aspect-video rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center">
            <p className="font-body text-body-sm text-light-on-surface-variant text-center px-gutter-md max-w-[260px]">
              {calStep >= 5
                ? 'Calibration complete! Ready to begin the Reading Check.'
                : 'Ask the child to look at each coral dot and tap it when ready.'}
            </p>
            {DOT_POSITIONS.map((posClass, idx) => {
              const isCompleted = idx < calStep;
              const isCurrent = idx === calStep;
              if (!isCompleted && !isCurrent) return null;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onCalDotClick(idx)}
                  aria-label={`Calibration point ${idx + 1}`}
                  className={`absolute ${posClass} w-7 h-7 rounded-full flex items-center justify-center font-mono text-mono-sm transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isCompleted
                      ? 'bg-success text-on-success'
                      : 'bg-light-secondary text-light-on-secondary hover:scale-110'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              Simulated Cohort Profile:
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => onSimProfileChange('dyslexia')}
                className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap transition-colors duration-state-change ${
                  simProfile === 'dyslexia'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                }`}
              >
                Dyslexia-Risk
              </button>
              <button
                type="button"
                onClick={() => onSimProfileChange('control')}
                className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap transition-colors duration-state-change ${
                  simProfile === 'control'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                }`}
              >
                Typical Control
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Stage 1 of 4 — Calibration locks baseline gaze bounds before reading.
        </span>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-on-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span>Begin Reading Check</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
