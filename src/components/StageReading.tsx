import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Square } from 'lucide-react';
import { PASSAGE_WORDS } from '../lib/screeningData';
import type { EyeMetrics, GazeMode, SimProfile } from '../types/screening';

interface StageReadingProps {
  gazeMode: GazeMode;
  simProfile: SimProfile;
  webcamStream: MediaStream | null;
  eye: EyeMetrics;
  readingElapsedSec: number;
  onTimerUpdate: (sec: number) => void;
  onEyeUpdate: (updater: (prev: EyeMetrics) => EyeMetrics) => void;
  onResetEyeBaseline: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function StageReading({
  gazeMode,
  simProfile,
  webcamStream,
  readingElapsedSec,
  onTimerUpdate,
  onEyeUpdate,
  onResetEyeBaseline,
  onBack,
  onNext,
}: StageReadingProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [gazePos, setGazePos] = useState<{ x: number; y: number } | null>(null);
  const [statusText, setStatusText] = useState(
    'Press Start Gaze Recording (uses webcam if enabled) or Run Simulated Eye Scan.'
  );

  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const passageBoxRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const timerIdRef = useRef<number | null>(null);
  const scanIdRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  const isWebcamVisible = Boolean(webcamStream && gazeMode === 'webcam');

  useEffect(() => {
    const video = pipVideoRef.current;
    if (!video) return;
    if (webcamStream && gazeMode === 'webcam') {
      video.srcObject = webcamStream;
    } else {
      video.srcObject = null;
    }
  }, [webcamStream, gazeMode]);

  const stopAllTracks = useCallback((message?: string) => {
    if (scanIdRef.current !== null) {
      window.clearInterval(scanIdRef.current);
      scanIdRef.current = null;
    }
    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    activeRef.current = false;
    setIsRecording(false);
    setGazePos(null);
    if (message) {
      setStatusText(message);
    } else {
      setStatusText('Reading gaze metrics locked for report.');
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAllTracks();
    };
  }, [stopAllTracks]);

  const startWebcamTracking = () => {
    stopAllTracks();
    activeRef.current = true;
    setIsRecording(true);
    setStatusText('Live webcam tracking active — child reading aloud...');

    const startTs = performance.now();
    let liveFC = 85;
    let liveRegIn = 65;
    let prevCentroidX = 0.5;
    let smoothedX = 0.5;
    let smoothedY = 0.5;

    if (!offscreenCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = 96;
      c.height = 54;
      offscreenCanvasRef.current = c;
    }
    const offCtx = offscreenCanvasRef.current.getContext('2d', {
      willReadFrequently: true,
    });

    timerIdRef.current = window.setInterval(() => {
      const elapsedMs = performance.now() - startTs;
      onTimerUpdate(elapsedMs / 1000);
      onEyeUpdate((prev) => ({
        ...prev,
        TRT: Math.max(1800, Math.round(elapsedMs)),
      }));
    }, 100);

    const trackFrame = () => {
      if (!activeRef.current) return;
      const video = pipVideoRef.current;
      const box = passageBoxRef.current;

      if (video && video.readyState >= 2 && offCtx && box) {
        offCtx.drawImage(video, 0, 0, 96, 54);
        const frame = offCtx.getImageData(24, 12, 48, 18).data;
        let sumX = 0;
        let sumY = 0;
        let weightSum = 0;

        for (let y = 0; y < 18; y++) {
          for (let x = 0; x < 48; x++) {
            const idx = (y * 48 + x) * 4;
            const luma = 0.299 * frame[idx] + 0.587 * frame[idx + 1] + 0.114 * frame[idx + 2];
            const darkness = Math.max(0, 140 - luma);
            if (darkness > 20) {
              sumX += (47 - x) * darkness;
              sumY += y * darkness;
              weightSum += darkness;
            }
          }
        }

        if (weightSum > 0) {
          const cx = sumX / weightSum / 47;
          const cy = sumY / weightSum / 17;
          smoothedX = smoothedX * 0.72 + cx * 0.28;
          smoothedY = smoothedY * 0.72 + cy * 0.28;

          if (smoothedX < prevCentroidX - 0.035) liveRegIn += 1;
          if (Math.abs(smoothedX - prevCentroidX) > 0.015) liveFC += 1;
          prevCentroidX = smoothedX;

          const bRect = box.getBoundingClientRect();
          const px = Math.round(smoothedX * Math.max(200, bRect.width - 48) + 24);
          const py = Math.round(smoothedY * Math.max(80, bRect.height - 48) + 24);
          setGazePos({ x: px, y: py });

          const wordIdx = Math.min(
            PASSAGE_WORDS.length - 1,
            Math.max(0, Math.floor(smoothedX * PASSAGE_WORDS.length))
          );
          setActiveWordIdx(wordIdx);

          onEyeUpdate((prev) => ({
            ...prev,
            FC: Math.min(145, liveFC),
            RegIn: Math.min(115, liveRegIn),
            FFD: Number((13.5 + (liveRegIn - 65) * 0.14).toFixed(1)),
            FR_TRT: Math.round(1050 + (liveFC - 85) * 4.5),
            RPD: Math.round(1080 + (liveRegIn - 65) * 5.2),
          }));
        }
      }

      rafIdRef.current = requestAnimationFrame(trackFrame);
    };

    rafIdRef.current = requestAnimationFrame(trackFrame);
  };

  const startSimulatedScan = () => {
    stopAllTracks();
    onResetEyeBaseline();
    activeRef.current = true;
    setIsRecording(true);
    setStatusText('Tracking simulated child gaze across passage...');

    const startTs = performance.now();
    timerIdRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTs) / 1000;
      onTimerUpdate(elapsed);
    }, 100);

    let idx = 0;
    let regressions = 0;
    const stepMs = simProfile === 'dyslexia' ? 210 : 140;

    scanIdRef.current = window.setInterval(() => {
      if (idx >= PASSAGE_WORDS.length) {
        setActiveWordIdx(null);
        stopAllTracks('Reading scan complete. Oculomotor metrics locked.');
        return;
      }

      setActiveWordIdx(idx);
      const wordEl = wordRefs.current[idx];
      const boxEl = passageBoxRef.current;
      if (wordEl && boxEl) {
        const wRect = wordEl.getBoundingClientRect();
        const bRect = boxEl.getBoundingClientRect();
        setGazePos({
          x: Math.round(wRect.left - bRect.left + wRect.width / 2 - 10),
          y: Math.round(wRect.top - bRect.top + wRect.height / 2 - 10),
        });
      }

      if (simProfile === 'dyslexia' && idx > 3 && idx % 6 === 0 && regressions < 4) {
        idx -= 2;
        regressions += 1;
      } else {
        idx += 1;
      }
    }, stepMs);
  };

  const handleStart = () => {
    if (isWebcamVisible) {
      startWebcamTracking();
    } else {
      startSimulatedScan();
    }
  };

  const handleBack = () => {
    stopAllTracks();
    onBack();
  };

  const handleNext = () => {
    stopAllTracks();
    onNext();
  };

  return (
    <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Oculomotor Reading Check
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Have the child read the short story aloud while the eye-tracker logs fixations,
            saccades, and regressions.
          </p>
        </div>
        <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
          {readingElapsedSec.toFixed(1).padStart(4, '0')} s
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-stretch">
        <div
          ref={passageBoxRef}
          className="md:col-span-9 relative rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-xl flex items-center"
        >
          <p className="font-body text-body-lg text-light-on-surface leading-loose select-none">
            {PASSAGE_WORDS.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                className={`inline-block px-1 rounded-sm transition-colors duration-state-change mr-1 ${
                  activeWordIdx === idx
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : ''
                }`}
              >
                {word}
              </span>
            ))}
          </p>
          {gazePos && (
            <div
              className="absolute w-5 h-5 rounded-full bg-light-secondary opacity-80 pointer-events-none transition-all duration-state-change"
              style={{ left: `${gazePos.x}px`, top: `${gazePos.y}px` }}
              aria-hidden="true"
            />
          )}
        </div>

        <div className="md:col-span-3 rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-col justify-between gap-gutter-xs">
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Live Eye Input
          </span>
          <div className="relative w-full aspect-video rounded bg-light-inverse-surface overflow-hidden flex items-center justify-center">
            <video
              ref={pipVideoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover scale-x-[-1] ${
                isWebcamVisible ? 'block' : 'hidden'
              }`}
            />
            {!isWebcamVisible && (
              <span className="font-body text-label-sm text-light-inverse-on-surface text-center px-gutter-xs">
                Simulated Gaze
              </span>
            )}
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {gazePos ? `x: ${gazePos.x} · y: ${gazePos.y}` : 'x: — · y: —'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-on-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Start Gaze Recording</span>
          </button>
          {isRecording && (
            <button
              type="button"
              onClick={() => stopAllTracks()}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-secondary text-light-on-secondary font-body text-label-lg whitespace-nowrap hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              <Square className="w-3.5 h-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>Stop &amp; Lock Gaze</span>
            </button>
          )}
          <button
            type="button"
            onClick={startSimulatedScan}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span>Run Simulated Eye Scan</span>
          </button>
        </div>

        <span className="font-body text-body-sm text-light-on-surface-variant">{statusText}</span>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-on-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span>Continue to Questions</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
