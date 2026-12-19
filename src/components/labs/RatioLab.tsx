import { useState } from 'react';
import { Box } from 'lucide-react';
import { formatIdNumber, gcd } from '../../data/curriculumData';
import { Fraction } from '../Fraction';
import { Ratio3DCanvas } from './three/Ratio3DCanvas';

interface RatioLabProps {
  onInteract: () => void;
}

export function RatioLab({ onInteract }: RatioLabProps) {
  const [mode, setMode] = useState<'same' | 'different'>('same');
  const [visualMode, setVisualMode] = useState<'3d' | '2d'>('3d');
  const [waterMl, setWaterMl] = useState(300);
  const [syrupMl, setSyrupMl] = useState(100);
  const [cups, setCups] = useState(2);
  const [sugarSpoons, setSugarSpoons] = useState(3);

  const divisor = gcd(waterMl, syrupMl);
  const simpleWater = waterMl / divisor;
  const simpleSyrup = syrupMl / divisor;
  const totalMl = waterMl + syrupMl;
  const syrupPercent = (syrupMl / totalMl) * 100;
  const waterPerSyrup = waterMl / syrupMl;

  // Color interpolation for syrup drink inside the SVG beaker
  const intensity = Math.min(1, Math.max(0.12, syrupPercent / 50));
  const drinkFillColor = `rgba(16, 185, 129, ${0.22 + intensity * 0.65})`;
  const syrupLayerHeight = Math.max(12, Math.round((syrupMl / 750) * 170));
  const waterLayerHeight = Math.max(18, Math.round((waterMl / 750) * 170));
  const totalFillHeight = Math.min(176, syrupLayerHeight + waterLayerHeight);

  const applyPreset = (w: number, s: number) => {
    setMode('same');
    setWaterMl(w);
    setSyrupMl(s);
    onInteract();
  };

  return (
    <div className="bg-white/95 border-2 border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Laboratorium Mini: Takaran Minuman Segar
          </h3>
          <p className="text-sm text-slate-600">
            Geser slider air dan sirup untuk melihat rasio paling sederhana dan rasa campurannya.
          </p>
        </div>

        {/* Toggles: 3D/2D & Satuan Sama vs Berbeda */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                visualMode === '3d'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D
            </button>
            <button
              type="button"
              onClick={() => setVisualMode('2d')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                visualMode === '2d'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              2D
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-emerald-50 p-1 rounded-xl border border-emerald-200">
            <button
              type="button"
              onClick={() => {
                setMode('same');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'same'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              Satuan Sama (mL)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('different');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'different'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              Satuan Berbeda
            </button>
          </div>
        </div>
      </div>

      {mode === 'same' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Interactive 3D / 2D Visual Beaker */}
          <div className="lg:col-span-5 bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 flex flex-col items-center">
            {visualMode === '3d' ? (
              <Ratio3DCanvas
                mode="same"
                waterMl={waterMl}
                syrupMl={syrupMl}
                cups={cups}
                sugarSpoons={sugarSpoons}
              />
            ) : (
            <svg
              viewBox="0 0 260 235"
              className="w-full max-w-[260px] h-auto"
              role="img"
              aria-label={`Visualisasi gelas takar berisi ${waterMl} mL air dan ${syrupMl} mL sirup`}
            >
              {/* Subtle base shadow */}
              <ellipse cx="130" cy="216" rx="74" ry="10" fill="#a7f3d0" opacity="0.7" />

              {/* Clip path for beaker interior */}
              <defs>
                <clipPath id="beaker-clip">
                  <path d="M68 38 H192 V188 Q192 206 174 206 H86 Q68 206 68 188 Z" />
                </clipPath>
              </defs>

              {/* Liquid fill inside beaker */}
              <g clipPath="url(#beaker-clip)">
                {/* Mixed drink layer */}
                <rect
                  x="64"
                  y={206 - totalFillHeight}
                  width="132"
                  height={totalFillHeight}
                  fill={drinkFillColor}
                />
                {/* Bottom syrup tint band */}
                <rect
                  x="64"
                  y={206 - Math.min(totalFillHeight, syrupLayerHeight)}
                  width="132"
                  height={Math.min(totalFillHeight, syrupLayerHeight)}
                  fill="#059669"
                  opacity="0.45"
                />
                {/* Surface wave line */}
                <path
                  d={`M64 ${206 - totalFillHeight} Q100 ${202 - totalFillHeight} 130 ${206 - totalFillHeight} T196 ${206 - totalFillHeight}`}
                  fill="none"
                  stroke="#047857"
                  strokeWidth="2.5"
                />
                {/* Bubbles */}
                <circle cx="102" cy={206 - totalFillHeight * 0.4} r="5" fill="#ffffff" opacity="0.55" />
                <circle cx="148" cy={206 - totalFillHeight * 0.62} r="3.5" fill="#ffffff" opacity="0.6" />
                <circle cx="164" cy={206 - totalFillHeight * 0.3} r="4.5" fill="#ffffff" opacity="0.5" />
                <circle cx="118" cy={206 - totalFillHeight * 0.78} r="3" fill="#ffffff" opacity="0.65" />
              </g>

              {/* Glass beaker outline */}
              <path
                d="M60 32 H68 V188 Q68 206 86 206 H174 Q192 206 192 188 V32 H200"
                fill="none"
                stroke="#065f46"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Ruler tick marks */}
              {[1, 2, 3, 4].map((tick) => {
                const y = 206 - tick * 40;
                const ml = tick * 180;
                return (
                  <g key={tick}>
                    <line x1="68" y1={y} x2="84" y2={y} stroke="#065f46" strokeWidth="2" />
                    <text x="58" y={y + 4} textAnchor="end" fontSize="11" fill="#065f46" fontWeight="600">
                      {ml}
                    </text>
                  </g>
                );
              })}

              {/* Label of sweetness level */}
              <text x="130" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065f46">
                Total Campuran: {totalMl} mL
              </text>
            </svg>
            )}

            <div className="mt-2.5 text-center">
              <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-white border border-emerald-300 text-emerald-900">
                {syrupPercent < 18
                  ? 'Rasa Ringan (Segar & Tidak Terlalu Manis)'
                  : syrupPercent <= 32
                  ? 'Rasa Pas (Racikan Seimbang)'
                  : 'Rasa Sangat Manis (Pekat)'}
              </span>
            </div>
          </div>

          {/* Controls & Live Readouts */}
          <div className="lg:col-span-7 space-y-5">
            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="water-slider">Volume Air (mL)</label>
                  <span className="font-mono text-sky-700 tabular-nums">{waterMl} mL</span>
                </div>
                <input
                  id="water-slider"
                  type="range"
                  min={50}
                  max={500}
                  step={25}
                  value={waterMl}
                  onChange={(e) => {
                    setWaterMl(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#0284c7' } as React.CSSProperties}
                  className="slider-lab w-full bg-sky-200"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                  <span>50 mL</span>
                  <span>250 mL</span>
                  <span>500 mL</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="syrup-slider">Volume Sirup (mL)</label>
                  <span className="font-mono text-emerald-700 tabular-nums">{syrupMl} mL</span>
                </div>
                <input
                  id="syrup-slider"
                  type="range"
                  min={25}
                  max={250}
                  step={25}
                  value={syrupMl}
                  onChange={(e) => {
                    setSyrupMl(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#059669' } as React.CSSProperties}
                  className="slider-lab w-full bg-emerald-200"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                  <span>25 mL</span>
                  <span>125 mL</span>
                  <span>250 mL</span>
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 mr-1">Coba Resep:</span>
              <button
                type="button"
                onClick={() => applyPreset(400, 100)}
                className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 cursor-pointer"
              >
                Ringan (4 : 1)
              </button>
              <button
                type="button"
                onClick={() => applyPreset(300, 100)}
                className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 cursor-pointer"
              >
                Ideal (3 : 1)
              </button>
              <button
                type="button"
                onClick={() => applyPreset(200, 100)}
                className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 cursor-pointer"
              >
                Manis (2 : 1)
              </button>
            </div>

            {/* Readout Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-slate-500">Rasio Awal</p>
                <p className="font-mono text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                  {waterMl} : {syrupMl}
                </p>
              </div>
              <div className="bg-emerald-50 border-2 border-emerald-300 rounded-xl p-3">
                <p className="text-[11px] font-bold text-emerald-800">Rasio Sederhana</p>
                <p className="font-mono text-lg font-extrabold text-emerald-900 mt-0.5 tabular-nums">
                  {simpleWater} : {simpleSyrup}
                </p>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-sky-800">Nilai Satuan</p>
                <div className="font-mono text-sm font-bold text-sky-950 mt-0.5 tabular-nums flex items-center gap-1 flex-wrap">
                  <span>{formatIdNumber(waterPerSyrup, 1)}</span>
                  <Fraction num="mL air" den="1 mL sirup" size="xs" />
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-amber-900">Porsi Sirup</p>
                <p className="font-mono text-base font-bold text-amber-950 mt-0.5 tabular-nums">
                  {formatIdNumber(syrupPercent, 1)}%
                </p>
              </div>
            </div>

            {/* Visual Simplification Strip */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm text-emerald-950 flex flex-wrap items-center gap-x-1.5 gap-y-2">
              <strong>Langkah Penyederhanaan:</strong>
              <span>FPB({waterMl}, {syrupMl}) = <span className="font-mono font-bold">{divisor}</span>, jadi</span>
              <Fraction num={waterMl} den={syrupMl} size="xs" />
              <span>=</span>
              <Fraction num={`${waterMl} ÷ ${divisor}`} den={`${syrupMl} ÷ ${divisor}`} size="xs" />
              <span>=</span>
              <Fraction num={simpleWater} den={simpleSyrup} size="xs" className="font-bold text-emerald-900" />
              <span>({simpleWater} : {simpleSyrup}).</span>
            </div>
          </div>
        </div>
      ) : (
        /* Mode Satuan Berbeda */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-950 leading-relaxed">
              Pada <strong>rasio satuan berbeda</strong>, kita tidak menyamakan satuan menjadi mL semua, melainkan menyebutkan satuannya secara jelas sebagai <em>laju per satuan</em> (misalnya sendok gula per gelas teh).
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                <label htmlFor="sugar-slider">Jumlah Sendok Gula</label>
                <span className="font-mono text-emerald-700 tabular-nums">{sugarSpoons} sendok</span>
              </div>
              <input
                id="sugar-slider"
                type="range"
                min={1}
                max={12}
                step={1}
                value={sugarSpoons}
                onChange={(e) => {
                  setSugarSpoons(Number(e.target.value));
                  onInteract();
                }}
                style={{ '--slider-color': '#059669' } as React.CSSProperties}
                className="slider-lab w-full bg-emerald-200"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                <label htmlFor="cup-slider">Jumlah Gelas Teh</label>
                <span className="font-mono text-sky-700 tabular-nums">{cups} gelas</span>
              </div>
              <input
                id="cup-slider"
                type="range"
                min={1}
                max={6}
                step={1}
                value={cups}
                onChange={(e) => {
                  setCups(Number(e.target.value));
                  onInteract();
                }}
                style={{ '--slider-color': '#0284c7' } as React.CSSProperties}
                className="slider-lab w-full bg-sky-200"
              />
            </div>
          </div>

          <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-2xl p-4 space-y-4">
            {visualMode === '3d' ? (
              <Ratio3DCanvas
                mode="different"
                waterMl={waterMl}
                syrupMl={syrupMl}
                cups={cups}
                sugarSpoons={sugarSpoons}
              />
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3 py-4">
                {Array.from({ length: cups }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white border-2 border-sky-300 rounded-xl px-3 py-2 text-center shadow-sm"
                  >
                    <div className="w-8 h-9 mx-auto rounded-b-lg bg-amber-300/80 border-2 border-amber-600 mb-1" />
                    <span className="text-[11px] font-bold text-slate-700">Gelas {i + 1}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="bg-white rounded-xl p-4 border border-emerald-200 text-center space-y-1">
              <p className="text-xs font-semibold text-slate-500">Rasio Satuan Berbeda</p>
              <p className="font-mono text-2xl font-extrabold text-emerald-800 tabular-nums">
                {sugarSpoons} sendok : {cups} gelas
              </p>
              <p className="text-sm font-semibold text-sky-800 pt-1 tabular-nums inline-flex items-center justify-center flex-wrap gap-1">
                <span>Rata-rata =</span>
                <Fraction num={`${sugarSpoons} sendok`} den={`${cups} gelas`} size="xs" />
                <span>= {formatIdNumber(sugarSpoons / cups, 2)} sendok gula per gelas</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
