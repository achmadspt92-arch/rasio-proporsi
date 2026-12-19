import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FolderTree,
  GraduationCap,
  ListChecks,
  Maximize2,
  Minus,
  Network,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { BRANCHES, CENTER_NODE } from '../data/curriculumData';
import { BranchContent, BranchId, MapViewMode, MasteryStatus } from '../types/curriculum';
import { MasteryBadge } from './MasteryBadge';
import { BranchFormula, MathText } from './Fraction';
import { AudioNarrationBar } from './AudioNarrationBar';

interface ConceptMapCanvasProps {
  viewMode: MapViewMode;
  onChangeViewMode: (mode: MapViewMode) => void;
  expandedBranches: Record<BranchId, boolean>;
  onToggleExpandBranch: (id: BranchId) => void;
  onExpandAllBranches: () => void;
  onResetMapView: () => void;
  onSelectBranch: (id: BranchId) => void;
  masteryMap: Record<BranchId, MasteryStatus>;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  autoPlayAudio: boolean;
  onToggleAutoPlayAudio: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  audioRate: number;
  onChangeAudioRate: (rate: number) => void;
}

interface NodePosition {
  id: BranchId;
  x: number;
  y: number;
  subOffsets: Array<{ dx: number; dy: number }>;
}

const NODE_POSITIONS: NodePosition[] = [
  {
    id: 'ratio',
    x: 245,
    y: 165,
    subOffsets: [
      { dx: -165, dy: -66 },
      { dx: -182, dy: 8 },
      { dx: -158, dy: 82 },
    ],
  },
  {
    id: 'direct',
    x: 915,
    y: 165,
    subOffsets: [
      { dx: 165, dy: -66 },
      { dx: 182, dy: 8 },
      { dx: 158, dy: 82 },
    ],
  },
  {
    id: 'inverse',
    x: 245,
    y: 465,
    subOffsets: [
      { dx: -165, dy: -74 },
      { dx: -182, dy: 0 },
      { dx: -158, dy: 74 },
    ],
  },
  {
    id: 'scale',
    x: 915,
    y: 465,
    subOffsets: [
      { dx: 165, dy: -74 },
      { dx: 182, dy: 0 },
      { dx: 158, dy: 74 },
    ],
  },
];

const CENTER_POS = { x: 580, y: 315 };

function getBranchColorClasses(id: BranchId) {
  switch (id) {
    case 'ratio':
      return {
        card: 'bg-emerald-50 border-emerald-400 hover:bg-emerald-100/90',
        header: 'bg-emerald-500 text-white',
        stroke: '#10b981',
        subCard: 'bg-white border-emerald-300 text-emerald-950',
        subStroke: '#34d399',
        btn: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_3px_0_#047857]',
        ring: 'ring-emerald-300',
        text: 'text-emerald-700',
      };
    case 'direct':
      return {
        card: 'bg-sky-50 border-sky-400 hover:bg-sky-100/90',
        header: 'bg-sky-500 text-white',
        stroke: '#0ea5e9',
        subCard: 'bg-white border-sky-300 text-sky-950',
        subStroke: '#38bdf8',
        btn: 'bg-sky-500 hover:bg-sky-600 text-white shadow-[0_3px_0_#0369a1]',
        ring: 'ring-sky-300',
        text: 'text-sky-700',
      };
    case 'inverse':
      return {
        card: 'bg-orange-50 border-orange-400 hover:bg-orange-100/90',
        header: 'bg-orange-500 text-white',
        stroke: '#f97316',
        subCard: 'bg-white border-orange-300 text-orange-950',
        subStroke: '#fb923c',
        btn: 'bg-orange-500 hover:bg-orange-600 text-white shadow-[0_3px_0_#c2410c]',
        ring: 'ring-orange-300',
        text: 'text-orange-700',
      };
    case 'scale':
      return {
        card: 'bg-violet-50 border-violet-400 hover:bg-violet-100/90',
        header: 'bg-violet-500 text-white',
        stroke: '#8b5cf6',
        subCard: 'bg-white border-violet-300 text-violet-950',
        subStroke: '#a78bfa',
        btn: 'bg-violet-500 hover:bg-violet-600 text-white shadow-[0_3px_0_#6d28d9]',
        ring: 'ring-violet-300',
        text: 'text-violet-700',
      };
  }
}

export function ConceptMapCanvas({
  viewMode,
  onChangeViewMode,
  expandedBranches,
  onToggleExpandBranch,
  onExpandAllBranches,
  onResetMapView,
  onSelectBranch,
  masteryMap,
  teacherMode,
  onToggleTeacherMode,
  autoPlayAudio,
  onToggleAutoPlayAudio,
  sfxEnabled,
  onToggleSfx,
  audioRate,
  onChangeAudioRate,
}: ConceptMapCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [selectedInfoBranch, setSelectedInfoBranch] = useState<BranchId>('ratio');

  const masteredCount = BRANCHES.filter((b) => masteryMap[b.id] === MasteryStatus.Mastered).length;
  const inProgressCount = BRANCHES.filter((b) => masteryMap[b.id] === MasteryStatus.InProgress).length;
  const allExpanded = BRANCHES.every((b) => expandedBranches[b.id]);

  const handleResetAll = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    onResetMapView();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: Math.max(-360, Math.min(360, dragStartRef.current.panX + dx)),
      y: Math.max(-240, Math.min(240, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Number(Math.max(0.65, Math.min(1.45, z + delta)).toFixed(2)));
  };

  const getBranch = (id: BranchId): BranchContent => BRANCHES.find((b) => b.id === id)!;
  const infoBranch = getBranch(selectedInfoBranch);

  return (
    <section className="theme-bg-home min-h-[calc(100vh-4rem)] pb-14">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9">
        {/* Hero Intro */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-6">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold text-sky-700 mb-1.5">
              {CENTER_NODE.cpInfo}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              Peta Konsep Interaktif: Rasio dan Proporsi
            </h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-slate-700 leading-relaxed max-w-[66ch]">
              {CENTER_NODE.description}
            </p>
          </div>

          {/* Mastery Progress Summary */}
          <div className="bg-white/90 border border-sky-200 rounded-2xl p-4 shadow-sm shrink-0 lg:min-w-[290px]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-sm font-bold text-slate-900">Progres Penguasaan</span>
              <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                {masteredCount} / {BRANCHES.length} Tuntas
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${(masteredCount / BRANCHES.length) * 100}%` }}
              />
              <div
                className="bg-amber-400 h-full transition-all duration-300"
                style={{ width: `${(inProgressCount / BRANCHES.length) * 100}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center gap-3 text-xs font-medium text-slate-600 tabular-nums">
              <span>{masteredCount} Tuntas</span>
              <span aria-hidden="true">·</span>
              <span>{inProgressCount} Dipelajari</span>
              <span aria-hidden="true">·</span>
              <span>{BRANCHES.length - masteredCount - inProgressCount} Belum Dicek</span>
            </div>
          </div>
        </div>

        {/* Slide Audio Narration Bar */}
        <div className="mb-5">
          <AudioNarrationBar
            title="Audio Penjelasan: Peta Konsep Rasio & Proporsi"
            script="Selamat datang di Peta Konsep Interaktif Rasio dan Proporsi untuk Kelas 7 SMP. Rasio adalah cara membandingkan dua besaran, sedangkan proporsi menyatakan kesamaan antara dua rasio. Ada empat cabang utama yang bisa kamu pelajari: pertama Konsep Rasio, kedua Rasio Ekuivalen dan Perbandingan Senilai, ketiga Perbandingan Berbalik Nilai, serta keempat Skala dan Laju Perubahan. Klik salah satu cabang berwarna untuk mencoba laboratorium 3D, atau buka Kuis Cepat untuk menguji pemahamanmu!"
            accentClass="bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_3px_0_#4338ca]"
            borderClass="border-indigo-200"
            autoPlay={autoPlayAudio}
            onToggleAutoPlay={onToggleAutoPlayAudio}
            sfxEnabled={sfxEnabled}
            onToggleSfx={onToggleSfx}
            rate={audioRate}
            onChangeRate={onChangeAudioRate}
            autoPlayTriggerKey="slide-home"
          />
        </div>

        {/* Workspace Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 border border-slate-200/90 rounded-2xl p-3 shadow-sm mb-6">
          {/* View Mode Segmented Buttons */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih mode tampilan peta konsep">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'canvas'}
              onClick={() => onChangeViewMode('canvas')}
              className={`btn-tactile inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                viewMode === 'canvas'
                  ? 'bg-sky-500 text-white shadow-[0_3px_0_#0369a1]'
                  : 'bg-sky-50 text-sky-900 hover:bg-sky-100'
              }`}
            >
              <Network className="w-4 h-4" aria-hidden="true" />
              Kanvas Peta
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'tree'}
              onClick={() => onChangeViewMode('tree')}
              className={`btn-tactile inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                viewMode === 'tree'
                  ? 'bg-emerald-500 text-white shadow-[0_3px_0_#047857]'
                  : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <FolderTree className="w-4 h-4" aria-hidden="true" />
              Tampilan Pohon
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => onChangeViewMode('list')}
              className={`btn-tactile inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-violet-500 text-white shadow-[0_3px_0_#6d28d9]'
                  : 'bg-violet-50 text-violet-900 hover:bg-violet-100'
              }`}
            >
              <ListChecks className="w-4 h-4" aria-hidden="true" />
              Daftar Terpandu
            </button>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExpandAllBranches}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_3px_0_#4338ca] cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
              {allExpanded ? 'Cabang Terbuka' : 'Buka Semua Cabang'}
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 shadow-[0_3px_0_#cbd5e1] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Tampilan
            </button>

            <button
              type="button"
              onClick={onToggleTeacherMode}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                teacherMode
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_3px_0_#b45309] ring-2 ring-amber-200'
                  : 'bg-white hover:bg-amber-50 text-slate-800 border border-amber-300 shadow-[0_3px_0_#fcd34d]'
              }`}
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Mode Guru: {teacherMode ? 'Aktif' : 'Nonaktif'}</span>
              {teacherMode ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Teacher Mode Info Strip */}
        {teacherMode && (
          <div className="mb-5 bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-950">
            <div className="flex items-center gap-2.5 font-medium">
              <GraduationCap className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                <strong>Mode Guru Aktif:</strong> Jawaban kuis dan cek pemahaman dapat disembunyikan atau ditampilkan sesuai ritme diskusi kelas.
              </span>
            </div>
            <span className="text-xs font-semibold text-amber-800">
              Siap Proyektor Kelas
            </span>
          </div>
        )}

        {/* VIEW 1: Interactive Pannable & Zoomable Concept Map Canvas */}
        {viewMode === 'canvas' && (
          <div className="space-y-5">
            <div className="relative bg-white/85 border border-sky-200 rounded-3xl shadow-sm overflow-hidden">
              {/* Zoom Controls Overlay */}
              <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-white/95 border border-slate-200 rounded-xl p-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Number(Math.max(0.65, z - 0.1).toFixed(2)))}
                  aria-label="Perkecil peta"
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs font-semibold text-slate-700 w-12 text-center tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Number(Math.min(1.45, z + 0.1).toFixed(2)))}
                  aria-label="Perbesar peta"
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="hidden sm:block absolute bottom-3 left-4 z-10 text-xs font-medium text-slate-500 bg-white/90 px-3 py-1 rounded-lg border border-slate-200">
                Geser kanvas dengan mouse/sentuhan · Klik cabang untuk membuka laboratorium
              </div>

              {/* Desktop / Tablet Interactive SVG Canvas */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
                className={`hidden md:block w-full h-[600px] lg:h-[630px] select-none touch-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(2,132,199,0.16) 1.2px, transparent 1.2px)',
                  backgroundSize: '26px 26px',
                }}
              >
                <div
                  className="w-full h-full flex items-center justify-center origin-center"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div className="relative w-[1160px] h-[630px] shrink-0">
                    {/* Crisp SVG Curved Connectors */}
                    <svg
                      viewBox="0 0 1160 630"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      aria-hidden="true"
                    >
                      {NODE_POSITIONS.map((pos) => {
                        const colors = getBranchColorClasses(pos.id);
                        const midX = (CENTER_POS.x + pos.x) / 2;
                        const isExpanded = expandedBranches[pos.id];
                        return (
                          <g key={pos.id}>
                            {/* Main branch curve */}
                            <path
                              d={`M ${CENTER_POS.x} ${CENTER_POS.y} C ${midX} ${CENTER_POS.y}, ${midX} ${pos.y}, ${pos.x} ${pos.y}`}
                              fill="none"
                              stroke={colors.stroke}
                              strokeWidth="5"
                              strokeLinecap="round"
                              opacity="0.9"
                            />
                            {/* Connector dots at anchor */}
                            <circle cx={pos.x} cy={pos.y} r="7" fill={colors.stroke} />

                            {/* Sub-concept curves when expanded */}
                            {isExpanded &&
                              pos.subOffsets.map((off, idx) => {
                                const sx = pos.x + off.dx;
                                const sy = pos.y + off.dy;
                                const smidX = (pos.x + sx) / 2;
                                return (
                                  <path
                                    key={idx}
                                    d={`M ${pos.x} ${pos.y} C ${smidX} ${pos.y}, ${smidX} ${sy}, ${sx} ${sy}`}
                                    fill="none"
                                    stroke={colors.subStroke}
                                    strokeWidth="2.5"
                                    strokeDasharray="6 5"
                                    strokeLinecap="round"
                                  />
                                );
                              })}
                          </g>
                        );
                      })}
                    </svg>

                    {/* Center Node */}
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-10 w-[236px]"
                      style={{ left: CENTER_POS.x, top: CENTER_POS.y }}
                    >
                      <div className="bg-slate-900 text-white rounded-3xl p-5 text-center border-4 border-sky-300 shadow-[0_10px_28px_rgba(2,132,199,0.28)]">
                        <p className="text-xs font-semibold text-sky-300 mb-1">Simpul Pusat</p>
                        <h2 className="font-display text-2xl font-extrabold leading-tight">
                          {CENTER_NODE.title}
                        </h2>
                        <p className="text-sm text-slate-200 mt-1">
                          ({CENTER_NODE.subtitle})
                        </p>
                      </div>
                    </div>

                    {/* 4 Main Branch Nodes + Expandable Sub-Concept Nodes */}
                    {NODE_POSITIONS.map((pos) => {
                      const branch = getBranch(pos.id);
                      const colors = getBranchColorClasses(pos.id);
                      const isExpanded = expandedBranches[pos.id];
                      const isSelected = selectedInfoBranch === pos.id;
                      return (
                        <React.Fragment key={pos.id}>
                          {/* Sub-concept leaves */}
                          {isExpanded &&
                            branch.subConcepts.map((sub, idx) => {
                              const off = pos.subOffsets[idx];
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => onSelectBranch(pos.id)}
                                  className={`btn-tactile absolute -translate-x-1/2 -translate-y-1/2 z-10 w-[138px] px-2.5 py-2 rounded-xl border-2 text-left shadow-sm cursor-pointer ${colors.subCard}`}
                                  style={{ left: pos.x + off.dx, top: pos.y + off.dy }}
                                >
                                  <span className="block text-[11px] font-bold leading-snug">
                                    {sub.label}
                                  </span>
                                  <span className="block text-[10px] text-slate-600 leading-tight mt-0.5 line-clamp-2">
                                    <MathText text={sub.detail} />
                                  </span>
                                </button>
                              );
                            })}

                          {/* Main Branch Card */}
                          <div
                            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 w-[238px]"
                            style={{ left: pos.x, top: pos.y }}
                            onMouseEnter={() => setSelectedInfoBranch(pos.id)}
                          >
                            <div
                              className={`rounded-2xl border-2 overflow-hidden transition-shadow ${colors.card} ${
                                isSelected ? `ring-4 ${colors.ring} shadow-lg` : 'shadow-md'
                              }`}
                            >
                              <div className={`${colors.header} px-3.5 py-1.5 flex items-center justify-between text-xs font-bold`}>
                                <span>{branch.orderLabel}</span>
                                <span>{branch.cpTag}</span>
                              </div>
                              <div className="p-3.5">
                                <button
                                  type="button"
                                  onClick={() => onSelectBranch(pos.id)}
                                  className="text-left w-full cursor-pointer group"
                                >
                                  <h3 className="font-display text-base font-extrabold text-slate-900 leading-snug group-hover:underline">
                                    {branch.title}
                                  </h3>
                                  <p className="text-xs text-slate-700 mt-1 leading-relaxed line-clamp-2">
                                    {branch.subtitle}
                                  </p>
                                </button>

                                <div className="mt-3 flex items-center justify-between gap-2">
                                  <MasteryBadge status={masteryMap[pos.id]} compact />
                                  <button
                                    type="button"
                                    onClick={() => onToggleExpandBranch(pos.id)}
                                    className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-700 hover:text-slate-900 bg-white/80 border border-slate-300 rounded-lg px-2 py-1 cursor-pointer whitespace-nowrap"
                                    title={isExpanded ? 'Tutup sub-cabang' : 'Buka sub-cabang'}
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp className="w-3.5 h-3.5" /> Tutup
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="w-3.5 h-3.5" /> Rinci
                                      </>
                                    )}
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onSelectBranch(pos.id)}
                                  className={`btn-tactile mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${colors.btn}`}
                                >
                                  Buka Laboratorium
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Friendly Concept Map Cards */}
              <div className="md:hidden p-4 space-y-4">
                <div className="bg-slate-900 text-white rounded-2xl p-4 text-center border-2 border-sky-300">
                  <p className="text-xs font-semibold text-sky-300">Simpul Pusat</p>
                  <h2 className="font-display text-xl font-extrabold">{CENTER_NODE.title}</h2>
                  <p className="text-xs text-slate-200 mt-0.5">{CENTER_NODE.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {BRANCHES.map((branch) => {
                    const colors = getBranchColorClasses(branch.id);
                    const isExpanded = expandedBranches[branch.id];
                    return (
                      <div key={branch.id} className={`rounded-2xl border-2 overflow-hidden ${colors.card}`}>
                        <div className={`${colors.header} px-4 py-1.5 flex items-center justify-between text-xs font-bold`}>
                          <span>{branch.orderLabel}</span>
                          <span>{branch.cpTag}</span>
                        </div>
                        <div className="p-4">
                          <h3 className="font-display text-lg font-extrabold text-slate-900">
                            {branch.title}
                          </h3>
                          <p className="text-sm text-slate-700 mt-1">{branch.subtitle}</p>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <MasteryBadge status={masteryMap[branch.id]} compact />
                            <button
                              type="button"
                              onClick={() => onToggleExpandBranch(branch.id)}
                              className="text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-lg px-2.5 py-1 cursor-pointer"
                            >
                              {isExpanded ? 'Sembunyikan Poin' : 'Lihat Poin'}
                            </button>
                          </div>

                          {isExpanded && (
                            <ul className="mt-3 space-y-1.5 bg-white/85 rounded-xl p-3 border border-slate-200">
                              {branch.subConcepts.map((s) => (
                                <li key={s.id} className="text-xs text-slate-800">
                                  <strong>{s.label}:</strong> {s.detail}
                                </li>
                              ))}
                            </ul>
                          )}

                          <button
                            type="button"
                            onClick={() => onSelectBranch(branch.id)}
                            className={`btn-tactile mt-3 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${colors.btn}`}
                          >
                            Buka Laboratorium Mini
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Spotlight Preview Strip for hovered/selected node */}
            <div className="bg-white/95 border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-bold text-slate-500">
                    Pratinjau {infoBranch.orderLabel}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <MasteryBadge status={masteryMap[infoBranch.id]} compact />
                </div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  {infoBranch.title}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  <MathText text={infoBranch.summary} />
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectBranch(infoBranch.id)}
                className={`btn-tactile inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${infoBranch.buttonBg} ${infoBranch.buttonShadow}`}
              >
                Pelajari &amp; Coba Lab
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* VIEW 2: Tree View (Tampilan Pohon) */}
        {viewMode === 'tree' && (
          <div className="bg-white/90 border border-emerald-200 rounded-3xl p-5 sm:p-8 shadow-sm">
            {/* Root */}
            <div className="flex justify-center">
              <div className="bg-slate-900 text-white rounded-2xl px-7 py-4 text-center border-4 border-sky-300 shadow-md">
                <p className="text-xs font-semibold text-sky-300">Akar Konsep Utama</p>
                <h2 className="font-display text-2xl font-extrabold">{CENTER_NODE.title}</h2>
                <p className="text-xs text-slate-300 mt-0.5">{CENTER_NODE.cpInfo}</p>
              </div>
            </div>

            {/* Vertical connector + horizontal rail */}
            <div className="hidden lg:block max-w-5xl mx-auto">
              <svg viewBox="0 0 1000 54" className="w-full h-14" aria-hidden="true">
                <line x1="500" y1="0" x2="500" y2="26" stroke="#64748b" strokeWidth="3" />
                <line x1="125" y1="26" x2="875" y2="26" stroke="#64748b" strokeWidth="3" />
                <line x1="125" y1="26" x2="125" y2="54" stroke="#10b981" strokeWidth="3.5" />
                <line x1="375" y1="26" x2="375" y2="54" stroke="#0ea5e9" strokeWidth="3.5" />
                <line x1="625" y1="26" x2="625" y2="54" stroke="#f97316" strokeWidth="3.5" />
                <line x1="875" y1="26" x2="875" y2="54" stroke="#8b5cf6" strokeWidth="3.5" />
              </svg>
            </div>
            <div className="lg:hidden h-6" />

            {/* Tree Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {BRANCHES.map((branch) => {
                const colors = getBranchColorClasses(branch.id);
                const isExpanded = expandedBranches[branch.id];
                return (
                  <div key={branch.id} className="flex flex-col">
                    <div className={`rounded-2xl border-2 overflow-hidden flex-1 flex flex-col ${colors.card}`}>
                      <div className={`${colors.header} px-4 py-2 text-xs font-bold flex items-center justify-between`}>
                        <span>{branch.orderLabel}</span>
                        <span>{branch.cpTag}</span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-display text-lg font-extrabold text-slate-900 leading-snug">
                          {branch.title}
                        </h3>
                        <div className="bg-white/90 rounded-lg px-2.5 py-2 border border-slate-200 mt-3 flex justify-center">
                          <BranchFormula branchId={branch.id} size="sm" />
                        </div>

                        <div className="mt-3">
                          <MasteryBadge status={masteryMap[branch.id]} compact />
                        </div>

                        {/* Sub-branches in tree */}
                        <div className="mt-4 space-y-2 flex-1">
                          <button
                            type="button"
                            onClick={() => onToggleExpandBranch(branch.id)}
                            className="text-xs font-bold text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {isExpanded ? 'Tutup sub-topik' : 'Tampilkan sub-topik'}
                          </button>

                          {isExpanded && (
                            <div className="space-y-2 pt-1">
                              {branch.subConcepts.map((sub) => (
                                <div
                                  key={sub.id}
                                  className={`rounded-xl border px-3 py-2 text-xs ${colors.subCard}`}
                                >
                                  <p className="font-bold">{sub.label}</p>
                                  <p className="text-slate-600 mt-0.5 leading-snug">{sub.detail}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectBranch(branch.id)}
                          className={`btn-tactile mt-4 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${colors.btn}`}
                        >
                          Buka Cabang
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: Guided List (Daftar Terpandu) */}
        {viewMode === 'list' && (
          <div className="space-y-4">
            {BRANCHES.map((branch, idx) => {
              const colors = getBranchColorClasses(branch.id);
              return (
                <article
                  key={branch.id}
                  className={`rounded-2xl border-2 p-5 sm:p-6 transition-shadow hover:shadow-md ${colors.card}`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-700">
                        <span className={`${colors.header} px-2.5 py-0.5 rounded-md font-bold`}>
                          0{idx + 1}. {branch.orderLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{branch.cpTag}</span>
                        <span aria-hidden="true">·</span>
                        <MasteryBadge status={masteryMap[branch.id]} compact />
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                        {branch.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        <MathText text={branch.summary} />
                      </p>

                      <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-700">
                        {branch.subConcepts.map((s) => (
                          <span key={s.id} className="bg-white/85 border border-slate-200 rounded-lg px-2.5 py-1">
                            {s.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0 lg:min-w-[230px]">
                      <div className="bg-white/90 border border-slate-200 rounded-xl px-3.5 py-2.5 flex justify-center">
                        <BranchFormula branchId={branch.id} size="sm" />
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectBranch(branch.id)}
                        className={`btn-tactile inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${colors.btn}`}
                      >
                        Masuk ke Materi &amp; Lab
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
