import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { StageCalibration } from './components/StageCalibration';
import { StageQuestions } from './components/StageQuestions';
import { StageReading } from './components/StageReading';
import { StageReport } from './components/StageReport';
import { TelemetrySidebar } from './components/TelemetrySidebar';
import {
  computeReport,
  fillMissingAnswers,
  getSimBaselineEye,
  QUESTIONS,
} from './lib/screeningData';
import type {
  ChildAge,
  EyeMetrics,
  GazeMode,
  QuestionAnswer,
  ScreeningStep,
  SimProfile,
} from './types/screening';

export default function App() {
  const [step, setStep] = useState<ScreeningStep>(1);
  const [childName, setChildName] = useState('Aarav M. (ID-042)');
  const [childAge, setChildAge] = useState<ChildAge>(7);
  const [gazeMode, setGazeMode] = useState<GazeMode>('simulated');
  const [simProfile, setSimProfile] = useState<SimProfile>('dyslexia');
  const [calStep, setCalStep] = useState(0);
  const [readingElapsedSec, setReadingElapsedSec] = useState(0);

  const [eye, setEye] = useState<EyeMetrics>(() => getSimBaselineEye('dyslexia'));
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(QuestionAnswer | undefined)[]>([]);

  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [webcamStatusLabel, setWebcamStatusLabel] = useState('Webcam Standby');
  const [webcamChipLabel, setWebcamChipLabel] = useState('Ready');
  const [webcamChipTone, setWebcamChipTone] = useState<'neutral' | 'success' | 'warning'>(
    'neutral'
  );
  const [webcamFeedback, setWebcamFeedback] = useState(
    'Uses on-device browser video only; no video frames leave this workstation.'
  );

  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleSimProfileChange = useCallback((profile: SimProfile) => {
    setSimProfile(profile);
    setEye(getSimBaselineEye(profile));
  }, []);

  const handleEnableWebcam = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setGazeMode('simulated');
      setWebcamChipLabel('Simulated Mode');
      setWebcamChipTone('warning');
      setWebcamFeedback(
        'Webcam API unavailable in this browser context. Switched to Simulated Gaze mode.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 360 },
      });
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      streamRef.current = stream;
      setWebcamStream(stream);
      setGazeMode('webcam');
      setWebcamChipLabel('Live Camera');
      setWebcamChipTone('success');
      setWebcamStatusLabel('Webcam Active');
      setWebcamFeedback(
        'Live webcam active and linked to Reading Check. Eye-region motion tracking ready.'
      );
    } catch {
      setGazeMode('simulated');
      setWebcamChipLabel('Simulated Mode');
      setWebcamChipTone('warning');
      setWebcamFeedback(
        'Camera permission unavailable; using Simulated Child Gaze so you can run the full screening.'
      );
    }
  }, []);

  const handleUseSimulated = useCallback(() => {
    setGazeMode('simulated');
    setWebcamChipLabel('Simulated Ready');
    setWebcamChipTone('success');
    setWebcamStatusLabel('Simulated Gaze');
    setWebcamFeedback(
      'Simulated 60Hz gaze profile active. Tap the 5 calibration dots or proceed to Reading Check.'
    );
  }, []);

  const handleCalDotClick = useCallback((idx: number) => {
    setCalStep((prev) => Math.max(prev, idx + 1));
  }, []);

  const handleSelectAnswer = useCallback(
    (qIndex: number, optIndex: number, rtMs: number) => {
      const q = QUESTIONS[qIndex];
      setAnswers((prev) => {
        const next = [...prev];
        next[qIndex] = {
          domain: q.domain,
          selectedIndex: optIndex,
          correct: optIndex === q.correctIndex,
          rtMs,
        };
        return next;
      });
    },
    []
  );

  const handleNextQuestion = useCallback(() => {
    setAnswers((prev) => {
      if (prev[currentQ]) return prev;
      const q = QUESTIONS[currentQ];
      const isControl = simProfile === 'control';
      const next = [...prev];
      next[currentQ] = {
        domain: q.domain,
        selectedIndex: isControl ? q.correctIndex : (q.correctIndex + 1) % q.options.length,
        correct: isControl,
        rtMs: isControl ? 1450 : 2850,
      };
      return next;
    });
    setCurrentQ((prev) => Math.min(QUESTIONS.length - 1, prev + 1));
  }, [currentQ, simProfile]);

  const handleGenerateReport = useCallback(() => {
    setAnswers((prev) => fillMissingAnswers(prev, simProfile));
    setStep(4);
  }, [simProfile]);

  const handleReset = useCallback(() => {
    setCalStep(0);
    setCurrentQ(0);
    setAnswers([]);
    setReadingElapsedSec(0);
    setEye(getSimBaselineEye(simProfile));
    setStep(1);
  }, [simProfile]);

  const answeredCount = useMemo(
    () => answers.filter((a) => a !== undefined).length,
    [answers]
  );

  const displayName = childName.trim() || 'Unnamed Participant';

  const report = useMemo(
    () => computeReport(eye, answers, simProfile),
    [eye, answers, simProfile]
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Header
        step={step}
        gazeMode={gazeMode}
        webcamStatusLabel={webcamStatusLabel}
        onNavigate={setStep}
        onReset={handleReset}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-lg py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {step === 1 && (
            <StageCalibration
              childName={childName}
              childAge={childAge}
              gazeMode={gazeMode}
              simProfile={simProfile}
              webcamStream={webcamStream}
              webcamChipLabel={webcamChipLabel}
              webcamChipTone={webcamChipTone}
              webcamFeedback={webcamFeedback}
              calStep={calStep}
              onChildNameChange={setChildName}
              onChildAgeChange={setChildAge}
              onSimProfileChange={handleSimProfileChange}
              onEnableWebcam={handleEnableWebcam}
              onUseSimulated={handleUseSimulated}
              onCalDotClick={handleCalDotClick}
              onNext={() => setStep(2)}
            />
          )}

          {step === 2 && (
            <StageReading
              gazeMode={gazeMode}
              simProfile={simProfile}
              webcamStream={webcamStream}
              eye={eye}
              readingElapsedSec={readingElapsedSec}
              onTimerUpdate={setReadingElapsedSec}
              onEyeUpdate={setEye}
              onResetEyeBaseline={() => setEye(getSimBaselineEye(simProfile))}
              onBack={() => setStep(1)}
              onNext={() => setStep(3)}
            />
          )}

          {step === 3 && (
            <StageQuestions
              currentQ={currentQ}
              answers={answers}
              onSelectAnswer={handleSelectAnswer}
              onNextQuestion={handleNextQuestion}
              onGenerateReport={handleGenerateReport}
              onBack={() => setStep(2)}
            />
          )}

          {step === 4 && (
            <StageReport
              childName={displayName}
              childAge={childAge}
              gazeMode={gazeMode}
              report={report}
              onBack={() => setStep(3)}
            />
          )}
        </section>

        <TelemetrySidebar eye={eye} answeredCount={answeredCount} />
      </main>
    </div>
  );
}
