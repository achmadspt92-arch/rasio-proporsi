import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { BRANCHES, OPTION_COLOR_STYLES, QUIZ_QUESTIONS } from '../data/curriculumData';
import { BranchId, MasteryStatus, QuizQuestion } from '../types/curriculum';
import { MasteryBadge } from './MasteryBadge';
import { AudioNarrationBar } from './AudioNarrationBar';
import { playChime } from '../utils/audioNarration';

interface QuizViewProps {
  masteryMap: Record<BranchId, MasteryStatus>;
  onUpdateMastery: (id: BranchId, status: MasteryStatus) => void;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBackHome: () => void;
  onSelectBranch: (id: BranchId) => void;
  autoPlayAudio: boolean;
  onToggleAutoPlayAudio: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  audioRate: number;
  onChangeAudioRate: (rate: number) => void;
}

interface ShuffledQuestion extends QuizQuestion {
  shuffledOptions: string[];
  shuffledCorrectIndex: number;
}

function buildShuffledQuiz(shouldShuffle: boolean): ShuffledQuestion[] {
  const qs = shouldShuffle
    ? [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5)
    : [...QUIZ_QUESTIONS];

  return qs.map((q) => {
    if (!shouldShuffle) {
      return {
        ...q,
        shuffledOptions: q.options,
        shuffledCorrectIndex: q.correctIndex,
      };
    }
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const mixed = indexed.sort(() => Math.random() - 0.5);
    return {
      ...q,
      shuffledOptions: mixed.map((m) => m.text),
      shuffledCorrectIndex: mixed.findIndex((m) => m.isCorrect),
    };
  });
}

export function QuizView({
  masteryMap,
  onUpdateMastery,
  teacherMode,
  onToggleTeacherMode,
  onBackHome,
  onSelectBranch,
  autoPlayAudio,
  onToggleAutoPlayAudio,
  sfxEnabled,
  onToggleSfx,
  audioRate,
  onChangeAudioRate,
}: QuizViewProps) {
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [hideAnswersForClass, setHideAnswersForClass] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const questions = useMemo(
    () => buildShuffledQuiz(shuffleSeed > 0),
    [shuffleSeed]
  );

  const currentQuestion = questions[currentIndex];
  const selectedIdx = answers[currentQuestion.id] ?? null;
  const isAnswered = selectedIdx !== null;
  const isCorrect = selectedIdx === currentQuestion.shuffledCorrectIndex;
  const answeredCount = Object.keys(answers).length;
  const score = questions.filter(
    (q) => answers[q.id] === q.shuffledCorrectIndex
  ).length;

  const canShowFeedback = isAnswered && !(teacherMode && hideAnswersForClass);

  const handleSelectOption = (optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
    if (optionIdx === currentQuestion.shuffledCorrectIndex) {
      if (!(teacherMode && hideAnswersForClass)) {
        playChime('correct', sfxEnabled);
      } else {
        playChime('click', sfxEnabled);
      }
      onUpdateMastery(currentQuestion.branchId, MasteryStatus.Mastered);
    } else {
      if (!(teacherMode && hideAnswersForClass)) {
        playChime('wrong', sfxEnabled);
      } else {
        playChime('click', sfxEnabled);
      }
      if (masteryMap[currentQuestion.branchId] === MasteryStatus.NotStarted) {
        onUpdateMastery(currentQuestion.branchId, MasteryStatus.InProgress);
      }
    }
  };

  const activeQuizScript = showSummary
    ? `Kuis selesai! Skor akhir kamu adalah ${score} dari ${questions.length} soal. ${
        score === 5
          ? 'Luar biasa! Semua konsep Rasio dan Proporsi berhasil kamu kuasai.'
          : score >= 3
          ? 'Hebat! Sebagian besar konsep sudah mantap. Yuk cek kembali cabang yang masih perlu diperdalam.'
          : 'Tetap semangat! Coba ulangi laboratorium 3D dan fitur Bandingkan Miskonsepsi di tiap cabang.'
      }`
    : `Soal nomor ${currentIndex + 1}. ${currentQuestion.question} Pilihan A: ${
        currentQuestion.shuffledOptions[0]
      }. Pilihan B: ${currentQuestion.shuffledOptions[1]}. Pilihan C: ${
        currentQuestion.shuffledOptions[2]
      }. Pilihan D: ${currentQuestion.shuffledOptions[3]}.`;

  const handleShuffle = () => {
    setShuffleSeed((s) => s + 1);
    setCurrentIndex(0);
    setAnswers({});
    setShowSummary(false);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setShowSummary(false);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setShowSummary(true);
    }
  };

  return (
    <section className="theme-bg-quiz min-h-[calc(100vh-4rem)] pb-16">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Top Row: Back + Title + Mode Guru Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="btn-tactile inline-flex items-center gap-1.5 text-sm font-bold text-amber-900 bg-white/90 border border-amber-300 rounded-xl px-3.5 py-1.5 mb-3 shadow-[0_2px_0_#fcd34d] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Peta Konsep
            </button>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Kuis Cepat: Rasio &amp; Proporsi
            </h1>
            <p className="text-sm sm:text-base text-slate-700 mt-1">
              5 soal kontekstual dengan umpan balik langkah demi langkah.
            </p>
          </div>

          {/* Mode Guru Toolbar */}
          <div className="bg-white/95 border-2 border-amber-300 rounded-2xl p-3 shadow-sm flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTeacherMode}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                teacherMode
                  ? 'bg-amber-400 text-slate-950 shadow-[0_3px_0_#b45309]'
                  : 'bg-slate-100 text-slate-800 border border-slate-300'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Mode Guru: {teacherMode ? 'Aktif' : 'Nonaktif'}
            </button>

            {teacherMode && (
              <button
                type="button"
                onClick={() => setHideAnswersForClass((h) => !h)}
                className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                  hideAnswersForClass
                    ? 'bg-sky-500 text-white shadow-[0_3px_0_#0369a1]'
                    : 'bg-emerald-500 text-white shadow-[0_3px_0_#047857]'
                }`}
              >
                {hideAnswersForClass ? (
                  <>
                    <Eye className="w-4 h-4" /> Tampilkan Jawaban
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" /> Sembunyikan Jawaban
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleShuffle}
              className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-violet-500 hover:bg-violet-600 text-white shadow-[0_3px_0_#6d28d9] cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4" />
              Acak Soal
            </button>
          </div>
        </div>

        {/* Slide Audio Narration Bar for Active Question or Summary */}
        <AudioNarrationBar
          title={
            showSummary
              ? 'Audio Hasil Kuis Cepat'
              : `Audio Bacakan Soal ${currentIndex + 1} dari ${questions.length}`
          }
          script={activeQuizScript}
          accentClass="bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]"
          borderClass="border-amber-300"
          autoPlay={autoPlayAudio}
          onToggleAutoPlay={onToggleAutoPlayAudio}
          sfxEnabled={sfxEnabled}
          onToggleSfx={onToggleSfx}
          rate={audioRate}
          onChangeRate={onChangeAudioRate}
          autoPlayTriggerKey={showSummary ? 'quiz-summary' : `quiz-${currentQuestion.id}-${shuffleSeed}`}
        />

        {/* Question Stepper Pills */}
        {!showSummary && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 border border-amber-200 rounded-2xl p-3 shadow-sm">
            <div className="flex items-center gap-2 flex-wrap">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isCurrent = idx === currentIndex;
                const answeredRight = ans !== undefined && ans === q.shuffledCorrectIndex;
                const answeredWrong = ans !== undefined && ans !== q.shuffledCorrectIndex;

                let cls = 'bg-slate-100 text-slate-700 border-slate-300';
                if (teacherMode && hideAnswersForClass && ans !== undefined) {
                  cls = 'bg-amber-200 text-amber-950 border-amber-400';
                } else if (answeredRight) {
                  cls = 'bg-emerald-500 text-white border-emerald-700';
                } else if (answeredWrong) {
                  cls = 'bg-rose-500 text-white border-rose-700';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-10 h-10 rounded-xl font-display text-sm font-extrabold border-2 cursor-pointer transition-transform ${cls} ${
                      isCurrent ? 'ring-3 ring-amber-400 scale-105' : ''
                    }`}
                    aria-label={`Pindah ke soal ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
              {teacherMode && hideAnswersForClass ? (
                <span>{answeredCount}/{questions.length} terjawab (kunci disembunyikan)</span>
              ) : (
                <span>Skor Sementara: {score} / {questions.length}</span>
              )}
            </div>
          </div>
        )}

        {/* Active Quiz Card */}
        {!showSummary ? (
          <div className="bg-white/95 border-2 border-amber-300 rounded-3xl p-5 sm:p-8 shadow-md space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-amber-900 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full">
                Soal {currentIndex + 1} dari {questions.length} · {currentQuestion.contextTag}
              </span>
              {shuffleSeed > 0 && (
                <span className="text-xs font-semibold text-violet-700">Urutan Diacak</span>
              )}
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {currentQuestion.question}
            </h2>

            {/* Colorful Option Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQuestion.shuffledOptions.map((opt, idx) => {
                const style = OPTION_COLOR_STYLES[idx];
                const isSelected = selectedIdx === idx;
                const isKey = idx === currentQuestion.shuffledCorrectIndex;

                let btnClass = `${style.base} ${style.shadow}`;
                if (canShowFeedback && isKey) {
                  btnClass =
                    'bg-emerald-100 border-emerald-500 text-emerald-950 ring-3 ring-emerald-300 shadow-[0_4px_0_#047857]';
                } else if (canShowFeedback && isSelected && !isKey) {
                  btnClass =
                    'bg-rose-100 border-rose-500 text-rose-950 ring-3 ring-rose-300 shadow-[0_4px_0_#be123c]';
                } else if (isSelected && teacherMode && hideAnswersForClass) {
                  btnClass = `${style.base} ring-3 ring-amber-400 ${style.shadow}`;
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`btn-tactile flex items-center gap-3.5 p-4 rounded-2xl border-2 text-left text-base font-bold cursor-pointer ${btnClass}`}
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-base font-extrabold shrink-0 ${style.badge}`}
                    >
                      {style.label}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Teacher Hidden Feedback State */}
            {isAnswered && teacherMode && hideAnswersForClass && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-sm text-amber-950 flex flex-wrap items-center justify-between gap-3">
                <span>
                  <strong>Mode Presentasi Aktif:</strong> Jawaban &amp; pembahasan sedang disembunyikan. Ajak siswa berdiskusi dulu sebelum menampilkan kunci.
                </span>
                <button
                  type="button"
                  onClick={() => setHideAnswersForClass(false)}
                  className="btn-tactile px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow-[0_3px_0_#b45309] cursor-pointer whitespace-nowrap"
                >
                  Tampilkan Jawaban Sekarang
                </button>
              </div>
            )}

            {/* Step-by-step Feedback */}
            {canShowFeedback && (
              <div
                className={`rounded-2xl p-5 border-2 space-y-3 ${
                  isCorrect
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-lg font-extrabold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                      Benar! Kerja bagus!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                      Belum tepat — yuk lihat langkah penyelesaiannya!
                    </>
                  )}
                </div>

                <ol className="list-decimal list-inside space-y-1.5 text-sm sm:text-base text-slate-900 bg-white/90 rounded-xl p-4 border border-slate-200">
                  {currentQuestion.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>

                <p className="text-sm font-bold text-slate-800">
                  Kesimpulan: <span className="font-semibold">{currentQuestion.keyTakeaway}</span>
                </p>
              </div>
            )}

            {/* Footer Prev/Next Navigation */}
            <div className="flex items-center justify-between pt-2 border-t border-amber-200/80 gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 border border-slate-300 text-sm font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold shadow-[0_4px_0_#0369a1] cursor-pointer"
              >
                {currentIndex < questions.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Kuis'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Quiz Summary View */
          <div className="bg-white/95 border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-md text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center">
              <Award className="w-9 h-9 text-amber-600" aria-hidden="true" />
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Hasil Kuis Cepat
              </h2>
              <p className="font-mono text-4xl font-extrabold text-amber-600 mt-2 tabular-nums">
                {score} / {questions.length}
              </p>
              <p className="text-sm sm:text-base text-slate-700 mt-2 max-w-xl mx-auto">
                {score === 5
                  ? 'Luar biasa! Semua soal kontekstual Rasio dan Proporsi berhasil kamu kuasai dengan sempurna.'
                  : score >= 3
                  ? 'Hebat! Sebagian besar konsep sudah mantap. Yuk cek kembali cabang yang masih perlu diperdalam.'
                  : 'Terus berlatih! Coba eksplorasi ulang laboratorium mini dan fitur Bandingkan Miskonsepsi di tiap cabang.'}
              </p>
            </div>

            {/* Mastery per branch grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
              {BRANCHES.map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => onSelectBranch(branch.id)}
                  className="btn-tactile bg-slate-50 hover:bg-white border-2 border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{branch.orderLabel}</p>
                    <p className="font-display font-bold text-slate-900 text-sm sm:text-base">
                      {branch.title}
                    </p>
                  </div>
                  <MasteryBadge status={masteryMap[branch.id]} compact />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-[0_4px_0_#b45309] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi Kuis
              </button>
              <button
                type="button"
                onClick={handleShuffle}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-500 hover:bg-violet-600 text-white font-bold text-sm shadow-[0_4px_0_#6d28d9] cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Acak &amp; Mulai Lagi
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-[0_4px_0_#0369a1] cursor-pointer"
              >
                Kembali ke Peta Konsep
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
