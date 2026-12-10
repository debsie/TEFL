import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { LessonItem, LessonModule } from '../data/lessons';

interface StudentPlayerProps {
  module: LessonModule;
  previousStars?: number;
  onBack: () => void;
  onComplete: (moduleId: string, stars: number) => void;
}

interface WordToken {
  word: string;
  start: number;
  end: number;
}

function tokenizeWords(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return tokens;
}

function shuffleTiles(tiles: string[]): { id: number; label: string }[] {
  const indexed = tiles.map((label, id) => ({ id, label }));
  if (indexed.length <= 1) return indexed;
  const copy = [...indexed];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const sameOrder = copy.every((item, idx) => item.label === tiles[idx]);
  if (sameOrder) {
    [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
  }
  return copy;
}

export const StudentPlayer: React.FC<StudentPlayerProps> = ({
  module,
  previousStars = 0,
  onBack,
  onComplete,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [perfectIds, setPerfectIds] = useState<Record<string, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);

  // Listen (TTS) state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const fallbackTimerRef = useRef<number | null>(null);
  const boundaryFiredRef = useRef(false);

  // Build (tile) state
  const [availableTiles, setAvailableTiles] = useState<{ id: number; label: string }[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<{ id: number; label: string }[]>([]);
  const [buildStatus, setBuildStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  // Challenge (multiple choice) state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  // Speak (recording) state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const item: LessonItem | undefined = module.items[currentIndex];
  const wordTokens = useMemo(() => (item ? tokenizeWords(item.text) : []), [item]);

  const clearFallbackTimer = () => {
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  const stopSpeech = () => {
    clearFallbackTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveWordIdx(-1);
  };

  const stopRecordingCleanup = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  };

  // Reset per-item state when switching items or modules
  useEffect(() => {
    stopSpeech();
    stopRecordingCleanup();
    setSelectedOption(null);
    setChallengeStatus('idle');
    setBuildStatus('idle');
    setMicError(null);
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });

    if (item?.type === 'build') {
      const sourceTiles = item.tiles ?? item.text.split(/\s+/);
      setAvailableTiles(shuffleTiles(sourceTiles));
      setSelectedTiles([]);
    } else {
      setAvailableTiles([]);
      setSelectedTiles([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, module.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      stopRecordingCleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markItemCompleted = (itemId: string, wasClean = true) => {
    setCompletedIds((prev) => ({ ...prev, [itemId]: true }));
    if (wasClean) {
      setPerfectIds((prev) => ({ ...prev, [itemId]: true }));
    }
  };

  const handlePlayTTS = () => {
    if (!item) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      stopSpeech();
      return;
    }

    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.lang = 'en-US';
    utterance.rate = speechRate;
    boundaryFiredRef.current = false;

    setIsSpeaking(true);
    setActiveWordIdx(0);

    utterance.onboundary = (event) => {
      if (typeof event.charIndex === 'number') {
        boundaryFiredRef.current = true;
        clearFallbackTimer();
        const idx = wordTokens.findIndex(
          (tok) => event.charIndex >= tok.start && event.charIndex <= tok.end
        );
        if (idx !== -1) {
          setActiveWordIdx(idx);
        }
      }
    };

    // Fallback progression for voices that don't emit onboundary
    const approxMsPerWord = Math.round(420 / speechRate);
    let fallbackIdx = 0;
    fallbackTimerRef.current = window.setInterval(() => {
      if (boundaryFiredRef.current) {
        clearFallbackTimer();
        return;
      }
      fallbackIdx += 1;
      if (fallbackIdx < wordTokens.length) {
        setActiveWordIdx(fallbackIdx);
      } else {
        clearFallbackTimer();
      }
    }, approxMsPerWord);

    utterance.onend = () => {
      clearFallbackTimer();
      setIsSpeaking(false);
      setActiveWordIdx(-1);
      if (item.type === 'listen') {
        markItemCompleted(item.id, true);
      }
    };

    utterance.onerror = () => {
      clearFallbackTimer();
      setIsSpeaking(false);
      setActiveWordIdx(-1);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleSelectTile = (tile: { id: number; label: string }) => {
    if (buildStatus === 'correct') return;
    setBuildStatus('idle');
    setAvailableTiles((prev) => prev.filter((t) => t.id !== tile.id));
    setSelectedTiles((prev) => [...prev, tile]);
  };

  const handleRemoveTile = (tile: { id: number; label: string }) => {
    if (buildStatus === 'correct') return;
    setBuildStatus('idle');
    setSelectedTiles((prev) => prev.filter((t) => t.id !== tile.id));
    setAvailableTiles((prev) => [...prev, tile]);
  };

  const handleResetTiles = () => {
    if (!item) return;
    const sourceTiles = item.tiles ?? item.text.split(/\s+/);
    setAvailableTiles(shuffleTiles(sourceTiles));
    setSelectedTiles([]);
    setBuildStatus('idle');
  };

  const handleCheckBuild = () => {
    if (!item) return;
    const builtSentence = selectedTiles.map((t) => t.label).join(' ').trim();
    const target = item.text.trim();
    if (builtSentence.toLowerCase() === target.toLowerCase()) {
      setBuildStatus('correct');
      markItemCompleted(item.id, buildStatus === 'idle');
    } else {
      setBuildStatus('incorrect');
    }
  };

  const handleCheckChallenge = (option: string) => {
    if (!item) return;
    setSelectedOption(option);
    if (option === item.correctOption) {
      setChallengeStatus('correct');
      markItemCompleted(item.id, challengeStatus === 'idle');
    } else {
      setChallengeStatus('incorrect');
    }
  };

  const handleToggleRecording = async () => {
    if (!item) return;
    setMicError(null);

    if (isRecording) {
      stopRecordingCleanup();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
        markItemCompleted(item.id, true);
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone access was denied. You can still listen to the model and continue.');
    }
  };

  const handleNext = () => {
    if (currentIndex < module.items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const completedCount = Object.keys(completedIds).length;
      const cleanCount = Object.keys(perfectIds).length;
      const total = module.items.length;
      let earnedStars = 1;
      if (completedCount >= total && cleanCount >= Math.ceil(total * 0.75)) {
        earnedStars = 3;
      } else if (completedCount >= Math.ceil(total * 0.5)) {
        earnedStars = 2;
      }
      setIsFinished(true);
      onComplete(module.id, Math.max(earnedStars, previousStars));
    }
  };

  const handleRestart = () => {
    setIsFinished(false);
    setCurrentIndex(0);
    setCompletedIds({});
    setPerfectIds({});
  };

  if (isFinished) {
    const completedCount = Object.keys(completedIds).length;
    const cleanCount = Object.keys(perfectIds).length;
    const total = module.items.length;
    const earnedStars =
      completedCount >= total && cleanCount >= Math.ceil(total * 0.75)
        ? 3
        : completedCount >= Math.ceil(total * 0.5)
          ? 2
          : 1;

    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-indigo-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Award className="h-9 w-9" />
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          {module.levelLabel} · {module.cefr}
        </span>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">Lesson Complete!</h2>
        <p className="mt-1 text-sm text-slate-600">{module.title}</p>

        <div className="my-6 flex items-center justify-center gap-2">
          {[1, 2, 3].map((starNum) => (
            <Star
              key={starNum}
              className={`h-10 w-10 transition-transform ${
                starNum <= earnedStars
                  ? 'fill-amber-400 text-amber-400 scale-110'
                  : 'text-slate-200'
              }`}
            />
          ))}
        </div>

        <p className="text-sm font-medium text-slate-700">
          You earned <span className="font-bold text-indigo-600">{earnedStars} / 3 stars</span>{' '}
          ({completedCount} of {total} activities completed).
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Practice Again
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Back to Lessons
          </button>
        </div>
      </div>
    );
  }

  if (!item) return null;

  const progressPct = Math.round(((currentIndex + 1) / module.items.length) * 100);
  const typeBadgeMap: Record<LessonItem['type'], string> = {
    listen: 'Listen & Follow',
    build: 'Sentence Builder',
    challenge: 'Quick Challenge',
    speak: 'Speak & Record',
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            stopRecordingCleanup();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          All Lessons
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">
            {module.levelLabel} · {module.cefr}
          </span>
          <span>
            Activity {currentIndex + 1} of {module.items.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
            {item.emoji && <span className="text-base">{item.emoji}</span>}
            {typeBadgeMap[item.type]}
          </span>
          {completedIds[item.id] && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              Completed
            </span>
          )}
        </div>

        <h2 className="text-xl font-bold text-slate-900">{item.prompt}</h2>
        {item.hint && <p className="mt-1 text-sm text-slate-500">Tip: {item.hint}</p>}

        {/* LISTEN ACTIVITY */}
        {item.type === 'listen' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6">
              <p className="flex flex-wrap gap-x-2 gap-y-2 text-xl leading-relaxed font-medium text-slate-800">
                {wordTokens.map((tok, idx) => (
                  <span
                    key={`${tok.word}-${idx}`}
                    className={`rounded-lg px-1.5 py-0.5 transition-colors ${
                      idx === activeWordIdx
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-800'
                    }`}
                  >
                    {tok.word}
                  </span>
                ))}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePlayTTS}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Stop Audio
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    Listen Now
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSpeechRate((r) => (r < 0.85 ? 0.95 : 0.72))}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Speed: {speechRate < 0.85 ? 'Slow (0.72x)' : 'Normal (0.95x)'}
              </button>
            </div>
          </div>
        )}

        {/* BUILD ACTIVITY */}
        {item.type === 'build' && (
          <div className="mt-6 space-y-5">
            <div className="min-h-20 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-4">
              {selectedTiles.length === 0 ? (
                <p className="text-sm text-slate-400">Tap the word tiles below to build the sentence here...</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedTiles.map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleRemoveTile(tile)}
                      className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-800 shadow-xs hover:bg-indigo-100"
                    >
                      {tile.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {availableTiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleSelectTile(tile)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs hover:border-indigo-300 hover:bg-slate-50"
                >
                  {tile.label}
                </button>
              ))}
            </div>

            {buildStatus === 'correct' && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Nice work! "{item.text}"
              </div>
            )}
            {buildStatus === 'incorrect' && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                <XCircle className="h-5 w-5 shrink-0" />
                Not quite yet—check the word order and try again.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCheckBuild}
                disabled={selectedTiles.length === 0}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Check Answer
              </button>
              <button
                type="button"
                onClick={handleResetTiles}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={handlePlayTTS}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Volume2 className="h-4 w-4" />
                Hear Sentence
              </button>
            </div>
          </div>
        )}

        {/* CHALLENGE ACTIVITY */}
        {item.type === 'challenge' && (
          <div className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {(item.options ?? []).map((option) => {
                const isSelected = selectedOption === option;
                const isCorrect = option === item.correctOption;
                let style = 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                if (challengeStatus !== 'idle' && isSelected) {
                  style = isCorrect
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-rose-400 bg-rose-50 text-rose-800';
                }
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleCheckChallenge(option)}
                    className={`rounded-2xl border p-4 text-left text-sm font-semibold transition ${style}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {challengeStatus === 'correct' && (
              <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>{item.explanation ?? `Correct! "${item.text}"`}</span>
              </div>
            )}
            {challengeStatus === 'incorrect' && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <span>Try another option!</span>
              </div>
            )}
          </div>
        )}

        {/* SPEAK ACTIVITY */}
        {item.type === 'speak' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="flex flex-wrap gap-x-2 gap-y-1 text-lg font-semibold text-slate-800">
                {wordTokens.map((tok, idx) => (
                  <span
                    key={`${tok.word}-${idx}`}
                    className={`rounded-md px-1 ${
                      idx === activeWordIdx ? 'bg-indigo-600 text-white' : ''
                    }`}
                  >
                    {tok.word}
                  </span>
                ))}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleToggleRecording}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    Record Voice
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePlayTTS}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Play className="h-4 w-4" />
                {isSpeaking ? 'Stop Model' : 'Listen to Model'}
              </button>
            </div>

            {micError && (
              <p className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
                {micError}
              </p>
            )}

            {recordedUrl && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Your Recording
                </p>
                <audio controls src={recordedUrl} className="w-full" />
              </div>
            )}
          </div>
        )}

        {/* Footer navigation */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {currentIndex === module.items.length - 1 ? 'Finish Lesson' : 'Next Activity'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
