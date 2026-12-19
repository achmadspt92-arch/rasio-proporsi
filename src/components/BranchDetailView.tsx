import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lightbulb,
  Scale,
  XCircle,
} from 'lucide-react';
import { BRANCHES, OPTION_COLOR_STYLES } from '../data/curriculumData';
import { BranchContent, BranchId, MasteryStatus } from '../types/curriculum';
import { MasteryBadge } from './MasteryBadge';
import { BranchFormula, MathText } from './Fraction';
import { RatioLab } from './labs/RatioLab';
import { DirectProportionLab } from './labs/DirectProportionLab';
import { InverseProportionLab } from './labs/InverseProportionLab';
import { ScaleRateLab } from './labs/ScaleRateLab';
import { AudioNarrationBar } from './AudioNarrationBar';
import { playChime } from '../utils/audioNarration';

interface BranchDetailViewProps {
  branch: BranchContent;
  masteryStatus: MasteryStatus;
  onUpdateMastery: (id: BranchId, status: MasteryStatus) => void;
  onBackHome: () => void;
  onSelectBranch: (id: BranchId) => void;
  onOpenQuiz: () => void;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  autoPlayAudio: boolean;
  onToggleAutoPlayAudio: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  audioRate: number;
  onChangeAudioRate: (rate: number) => void;
}

export function BranchDetailView({
  branch,
  masteryStatus,
  onUpdateMastery,
  onBackHome,
  onSelectBranch,
  onOpenQuiz,
  teacherMode,
  onToggleTeacherMode,
  autoPlayAudio,
  onToggleAutoPlayAudio,
  sfxEnabled,
  onToggleSfx,
  audioRate,
  onChangeAudioRate,
}: BranchDetailViewProps) {
  const [showMisconception, setShowMisconception] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealTeacherAnswer, setRevealTeacherAnswer] = useState(false);

  const currentIdx = BRANCHES.findIndex((b) => b.id === branch.id);
  const prevBranch = currentIdx > 0 ? BRANCHES[currentIdx - 1] : null;
  const nextBranch = currentIdx < BRANCHES.length - 1 ? BRANCHES[currentIdx + 1] : null;

  const isCorrect = selectedOption === branch.miniCheck.correctIndex;
  const showExplanation =
    selectedOption !== null && (!teacherMode || revealTeacherAnswer);

  const handleLabInteract = () => {
    if (masteryStatus === MasteryStatus.NotStarted) {
      onUpdateMastery(branch.id, MasteryStatus.InProgress);
    }
  };

  const handleAnswerMiniCheck = (idx: number) => {
    setSelectedOption(idx);
    if (idx === branch.miniCheck.correctIndex) {
      playChime('correct', sfxEnabled);
      onUpdateMastery(branch.id, MasteryStatus.Mastered);
    } else {
      playChime('wrong', sfxEnabled);
      if (masteryStatus === MasteryStatus.NotStarted) {
        onUpdateMastery(branch.id, MasteryStatus.InProgress);
      }
    }
  };

  const branchNarrationScript = `${branch.orderLabel}: ${branch.title}. ${branch.summary} Contoh kontekstual: ${branch.contextExample} Hati-hati terhadap kesalahan umum: ${branch.misconception.commonMistake} ${branch.misconception.correctApproach} Yuk coba geser slider pada laboratorium 3D di bawah lalu jawab cek pemahaman kilat!`;

  return (
    <section className={`${branch.bgClass} min-h-[calc(100vh-4rem)] pb-16`}>
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 border border-slate-300 text-slate-900 font-bold text-sm shadow-[0_3px_0_#cbd5e1] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Peta Konsep
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <MasteryBadge status={masteryStatus} />

            <button
              type="button"
              onClick={() =>
                onUpdateMastery(
                  branch.id,
                  masteryStatus === MasteryStatus.Mastered
                    ? MasteryStatus.InProgress
                    : MasteryStatus.Mastered
                )
              }
              className="btn-tactile px-3 py-1.5 rounded-xl text-xs font-bold bg-white/95 border border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              {masteryStatus === MasteryStatus.Mastered ? 'Tandai Sedang Dipelajari' : 'Tandai Tuntas'}
            </button>

            <button
              type="button"
              onClick={onToggleTeacherMode}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                teacherMode
                  ? 'bg-amber-400 text-slate-950 shadow-[0_2px_0_#b45309]'
                  : 'bg-white/95 border border-amber-300 text-slate-800'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Mode Guru: {teacherMode ? 'Aktif' : 'Off'}
            </button>
          </div>
        </div>

        {/* Slide Audio Narration Bar */}
        <AudioNarrationBar
          title={`Audio Penjelasan: ${branch.orderLabel} — ${branch.shortTitle}`}
          script={branchNarrationScript}
          accentClass={`${branch.buttonBg} ${branch.buttonShadow}`}
          borderClass={branch.formulaBoxBorder}
          autoPlay={autoPlayAudio}
          onToggleAutoPlay={onToggleAutoPlayAudio}
          sfxEnabled={sfxEnabled}
          onToggleSfx={onToggleSfx}
          rate={audioRate}
          onChangeRate={onChangeAudioRate}
          autoPlayTriggerKey={`branch-${branch.id}`}
        />

        {/* 1. Header + Summary & Core Formula Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-white/95 border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 mb-1.5">
                {branch.orderLabel} · {branch.cpTag} · Kelas VII SMP
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight [text-wrap:balance]">
                {branch.title}
              </h1>
              <p className="mt-3 text-base text-slate-800 leading-relaxed">
                <MathText text={branch.summary} />
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap gap-2">
              {branch.subConcepts.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"
                >
                  <strong className="text-slate-900">{sub.label}:</strong> <MathText text={sub.detail} />
                </div>
              ))}
            </div>
          </div>

          <div
            className={`lg:col-span-5 ${branch.formulaBoxBg} border-2 ${branch.formulaBoxBorder} rounded-3xl p-6 shadow-sm flex flex-col justify-between`}
          >
            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">
                Rumus Inti — {branch.formulaLabel}
              </p>
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-5 text-center shadow-xs">
                <BranchFormula branchId={branch.id} size="lg" />
              </div>
              <p className="mt-3 text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                {branch.formulaNote}
              </p>
            </div>

            <div className="mt-4 bg-white/85 border border-slate-200/90 rounded-2xl p-3.5 text-sm text-slate-800">
              <strong className="text-slate-950">Contoh Kontekstual:</strong>{' '}
              {branch.contextExample}
            </div>
          </div>
        </div>

        {/* 2. Interactive Mini Lab */}
        {branch.id === 'ratio' && <RatioLab onInteract={handleLabInteract} />}
        {branch.id === 'direct' && <DirectProportionLab onInteract={handleLabInteract} />}
        {branch.id === 'inverse' && <InverseProportionLab onInteract={handleLabInteract} />}
        {branch.id === 'scale' && <ScaleRateLab onInteract={handleLabInteract} />}

        {/* 3. Tombol "Bandingkan Miskonsepsi" */}
        <div className="bg-white/95 border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-300 flex items-center justify-center shrink-0 mt-0.5">
                <Scale className="w-5 h-5 text-rose-700" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                  Waspadai Jebakan Soal!
                </h2>
                <p className="text-sm text-slate-600">
                  {branch.misconception.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowMisconception((prev) => !prev);
                handleLabInteract();
              }}
              className={`btn-tactile inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                showMisconception
                  ? 'bg-slate-800 hover:bg-slate-900 text-white shadow-[0_3px_0_#0f172a]'
                  : 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_4px_0_#be123c]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              {showMisconception ? 'Tutup Perbandingan' : 'Bandingkan Miskonsepsi'}
            </button>
          </div>

          {showMisconception && (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-rose-800 font-bold text-sm mb-2">
                    <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {branch.misconception.commonMistakeTitle}
                  </div>
                  <p className="text-sm text-rose-950 leading-relaxed">
                    {branch.misconception.commonMistake}
                  </p>
                  <div className="mt-3 bg-white border border-rose-200 rounded-xl p-3 text-xs sm:text-sm font-medium text-rose-900 leading-relaxed">
                    <strong>Contoh Salah:</strong> <MathText text={branch.misconception.mistakeExample} />
                  </div>
                </div>

                <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {branch.misconception.correctTitle}
                  </div>
                  <p className="text-sm text-emerald-950 leading-relaxed">
                    {branch.misconception.correctApproach}
                  </p>
                  <div className="mt-3 bg-white border border-emerald-200 rounded-xl p-3 text-xs sm:text-sm font-medium text-emerald-900 leading-relaxed">
                    <strong>Contoh Benar:</strong> <MathText text={branch.misconception.correctExample} />
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-sm text-amber-950">
                <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Trik Ingat Cepat:</strong> {branch.misconception.tip}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 4. Mini Cek Pemahaman Cabang */}
        <div className="bg-white/95 border-2 border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                Cek Pemahaman Kilat
              </h2>
              <p className="text-sm text-slate-600">
                Jawab benar untuk menandai cabang ini sebagai <strong>Tuntas</strong>.
              </p>
            </div>
            {teacherMode && selectedOption !== null && (
              <button
                type="button"
                onClick={() => setRevealTeacherAnswer((v) => !v)}
                className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 shadow-[0_3px_0_#b45309] cursor-pointer"
              >
                {revealTeacherAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {revealTeacherAnswer ? 'Sembunyikan Kunci' : 'Tampilkan Kunci Guru'}
              </button>
            )}
          </div>

          <p className="text-base font-semibold text-slate-900 mb-4 leading-relaxed">
            {branch.miniCheck.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {branch.miniCheck.options.map((opt, idx) => {
              const color = OPTION_COLOR_STYLES[idx];
              const isSelected = selectedOption === idx;
              const isKey = idx === branch.miniCheck.correctIndex;
              let stateStyle = `${color.base} ${color.shadow}`;

              if (showExplanation && isKey) {
                stateStyle =
                  'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-300 shadow-[0_3px_0_#047857]';
              } else if (showExplanation && isSelected && !isKey) {
                stateStyle =
                  'bg-rose-100 border-rose-500 text-rose-950 ring-2 ring-rose-300 shadow-[0_3px_0_#be123c]';
              } else if (isSelected) {
                stateStyle = `${color.base} ring-3 ring-amber-400 ${color.shadow}`;
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswerMiniCheck(idx)}
                  className={`btn-tactile flex items-center gap-3 p-3.5 rounded-2xl border-2 text-left font-bold text-sm sm:text-base cursor-pointer ${stateStyle}`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-display text-sm font-extrabold shrink-0 ${color.badge}`}
                  >
                    {color.label}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {selectedOption !== null && teacherMode && !revealTeacherAnswer && (
            <p className="mt-4 text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5">
              Jawaban siswa sudah dipilih. Klik tombol <strong>Tampilkan Kunci Guru</strong> di atas saat siap membahas bersama kelas.
            </p>
          )}

          {showExplanation && (
            <div
              className={`mt-4 rounded-2xl p-4 border-2 text-sm leading-relaxed ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <p className="font-extrabold flex items-center gap-2 mb-1">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    Tepat sekali! Cabang ini sekarang Tuntas.
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    Belum tepat, mari kita cek langkahnya:
                  </>
                )}
              </p>
              <p>{branch.miniCheck.explanation}</p>
            </div>
          )}
        </div>

        {/* Bottom Branch Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {prevBranch ? (
            <button
              type="button"
              onClick={() => onSelectBranch(prevBranch.id)}
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-bold shadow-[0_3px_0_#cbd5e1] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {prevBranch.shortTitle}
            </button>
          ) : (
            <div />
          )}

          {nextBranch ? (
            <button
              type="button"
              onClick={() => onSelectBranch(nextBranch.id)}
              className={`btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${nextBranch.buttonBg} ${nextBranch.buttonShadow}`}
            >
              Lanjut: {nextBranch.shortTitle}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenQuiz}
              className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_4px_0_#b45309] cursor-pointer"
            >
              Lanjut ke Kuis Cepat (5 Soal)
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
