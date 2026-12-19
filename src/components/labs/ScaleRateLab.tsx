import { useState } from 'react';
import { Box } from 'lucide-react';
import { formatIdNumber } from '../../data/curriculumData';
import { Fraction } from '../Fraction';
import { ScaleRate3DCanvas } from './three/ScaleRate3DCanvas';

interface ScaleRateLabProps {
  onInteract: () => void;
}

const SCALE_PRESETS = [100, 250, 500, 1000, 50000];

export function ScaleRateLab({ onInteract }: ScaleRateLabProps) {
  const [mode, setMode] = useState<'scale' | 'rate'>('scale');
  const [visualMode, setVisualMode] = useState<'3d' | '2d'>('3d');
  const [scaleDenom, setScaleDenom] = useState(500);
  const [mapCm, setMapCm] = useState(6);

  // Rate of change state
  const [y1, setY1] = useState(20);
  const [y2, setY2] = useState(110);
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(4);

  // Calculations for scale
  const actualCm = mapCm * scaleDenom;
  const actualM = actualCm / 100;
  const actualKm = actualCm / 100000;
  const formattedReal =
    actualKm >= 1
      ? `${formatIdNumber(actualKm, 2)} km`
      : `${formatIdNumber(actualM, 2)} meter`;

  // Calculations for rate of change
  const deltaY = y2 - y1;
  const deltaX = Math.max(0.5, x2 - x1);
  const rate = deltaY / deltaX;

  // Blueprint bar length in SVG (proportional visual ruler)
  const barWidth = Math.max(36, Math.min(270, (mapCm / 15) * 270));

  return (
    <div className="bg-white/95 border-2 border-violet-200 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Laboratorium Mini: {mode === 'scale' ? 'Skala Denah & Peta' : 'Laju Perubahan Rata-rata'}
          </h3>
          <p className="text-sm text-slate-600">
            {mode === 'scale'
              ? 'Pilih skala dan ukur panjang pada denah untuk menghitung ukuran sebenarnya.'
              : 'Geser titik awal dan akhir untuk melihat perubahan Δy ÷ Δx pada grafik.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                visualMode === '3d'
                  ? 'bg-violet-600 text-white shadow-sm'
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

          <div className="flex items-center gap-1.5 bg-violet-50 p-1 rounded-xl border border-violet-200">
            <button
              type="button"
              onClick={() => {
                setMode('scale');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'scale'
                  ? 'bg-violet-500 text-white shadow-sm'
                  : 'text-violet-950 hover:bg-violet-100'
              }`}
            >
              Skala Peta / Denah
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('rate');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'rate'
                  ? 'bg-violet-500 text-white shadow-sm'
                  : 'text-violet-950 hover:bg-violet-100'
              }`}
            >
              Laju Perubahan
            </button>
          </div>
        </div>
      </div>

      {mode === 'scale' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Interactive 3D Diorama or 2D Blueprint Card */}
          <div className="lg:col-span-6 bg-violet-50/70 border border-violet-200 rounded-2xl p-3">
            {visualMode === '3d' ? (
              <ScaleRate3DCanvas
                mode="scale"
                scaleDenom={scaleDenom}
                mapCm={mapCm}
                formattedReal={formattedReal}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                deltaX={deltaX}
                deltaY={deltaY}
                rate={rate}
              />
            ) : (
            <svg
              viewBox="0 0 360 220"
              className="w-full h-auto"
              role="img"
              aria-label={`Denah berskala 1 banding ${scaleDenom} dengan ukuran ${mapCm} cm`}
            >
              {/* Grid lines simulating blueprint */}
              <defs>
                <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#c4b5fd" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect x="12" y="12" width="336" height="196" rx="14" fill="url(#bp-grid)" stroke="#8b5cf6" strokeWidth="2" />

              {/* Compass Rose mini */}
              <g transform="translate(310, 44)">
                <circle r="18" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.5" />
                <polygon points="0,-13 4,0 0,-3 -4,0" fill="#7c3aed" />
                <polygon points="0,13 4,0 0,3 -4,0" fill="#cbd5e1" />
                <text x="0" y="-19" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b21b6">U</text>
              </g>

              {/* Scaled object (e.g. school field / road segment) */}
              <rect
                x="42"
                y="72"
                width={barWidth}
                height="62"
                rx="6"
                fill="#7c3aed"
                fillOpacity="0.22"
                stroke="#6d28d9"
                strokeWidth="3"
              />
              <text
                x={42 + barWidth / 2}
                y="107"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#4c1d95"
              >
                {formattedReal}
              </text>

              {/* Ruler Measurement Under Object */}
              <line x1="42" y1="154" x2={42 + barWidth} y2="154" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="42" y1="146" x2="42" y2="162" stroke="#0f172a" strokeWidth="2.5" />
              <line x1={42 + barWidth} y1="146" x2={42 + barWidth} y2="162" stroke="#0f172a" strokeWidth="2.5" />
              <text x={42 + barWidth / 2} y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                Panjang di Denah: {mapCm} cm
              </text>

              {/* Scale Bar */}
              <text x="28" y="38" fontSize="12" fontWeight="800" fill="#5b21b6">
                Skala 1 : {formatIdNumber(scaleDenom)}
              </text>
              <text x="28" y="54" fontSize="10" fontWeight="600" fill="#6d28d9">
                (1 cm denah = {scaleDenom >= 100000 ? `${formatIdNumber(scaleDenom / 100000, 2)} km` : `${formatIdNumber(scaleDenom / 100, 2)} m`} asli)
              </text>
            </svg>
            )}
          </div>

          {/* Controls & Conversion Output */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 space-y-4">
              <div>
                <p className="text-sm font-bold text-slate-900 mb-2">Pilih Skala Denah / Peta:</p>
                <div className="flex flex-wrap gap-2">
                  {SCALE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setScaleDenom(preset);
                        onInteract();
                      }}
                      className={`btn-tactile px-3 py-1.5 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                        scaleDenom === preset
                          ? 'bg-violet-600 text-white shadow-[0_2px_0_#4c1d95]'
                          : 'bg-white text-violet-900 border border-violet-300 hover:bg-violet-100'
                      }`}
                    >
                      1:{formatIdNumber(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="map-cm-slider">Ukuran pada Denah (JP)</label>
                  <span className="font-mono text-violet-700 tabular-nums">{mapCm} cm</span>
                </div>
                <input
                  id="map-cm-slider"
                  type="range"
                  min={1}
                  max={15}
                  step={0.5}
                  value={mapCm}
                  onChange={(e) => {
                    setMapCm(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#7c3aed' } as React.CSSProperties}
                  className="slider-lab w-full bg-violet-200"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                  <span>1 cm</span>
                  <span>8 cm</span>
                  <span>15 cm</span>
                </div>
              </div>
            </div>

            {/* Step-by-step Unit Conversion Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <p className="text-xs font-semibold text-slate-500">Langkah 1 (dalam cm)</p>
                <p className="font-mono text-lg font-extrabold text-slate-900 mt-1 tabular-nums">
                  {formatIdNumber(actualCm)} cm
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 tabular-nums">
                  {mapCm} × {formatIdNumber(scaleDenom)}
                </p>
              </div>

              <div className="bg-violet-100 border-2 border-violet-300 rounded-xl p-3.5">
                <p className="text-xs font-bold text-violet-900">Ukuran Sebenarnya (JS)</p>
                <p className="font-mono text-xl font-extrabold text-violet-950 mt-1 tabular-nums">
                  {formattedReal}
                </p>
                <p className="text-[11px] text-violet-800 mt-0.5 tabular-nums">
                  {actualKm >= 1 ? `(${formatIdNumber(actualCm)} ÷ 100.000)` : `(${formatIdNumber(actualCm)} ÷ 100)`}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Laju Perubahan Rata-rata Mode */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 bg-violet-50/60 border border-violet-200 rounded-2xl p-3">
            {visualMode === '3d' ? (
              <ScaleRate3DCanvas
                mode="rate"
                scaleDenom={scaleDenom}
                mapCm={mapCm}
                formattedReal={formattedReal}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                deltaX={deltaX}
                deltaY={deltaY}
                rate={rate}
              />
            ) : (
            <svg viewBox="0 0 420 245" className="w-full h-auto" role="img" aria-label="Grafik laju perubahan rata-rata">
              {/* Plot axes */}
              <line x1="52" y1="20" x2="52" y2="205" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="52" y1="205" x2="395" y2="205" stroke="#0f172a" strokeWidth="2.5" />

              {/* Map domain x: 0..6, y: 0..160 */}
              {(() => {
                const mapX = (x: number) => 52 + (x / 6) * 330;
                const mapY = (y: number) => 205 - (y / 160) * 175;
                const px1 = mapX(x1);
                const py1 = mapY(y1);
                const px2 = mapX(x2);
                const py2 = mapY(y2);
                return (
                  <g>
                    {/* Right triangle showing dx and dy */}
                    <polygon
                      points={`${px1},${py1} ${px2},${py1} ${px2},${py2}`}
                      fill="#ddd6fe"
                      opacity="0.7"
                    />
                    <line x1={px1} y1={py1} x2={px2} y2={py1} stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="5 4" />
                    <line x1={px2} y1={py1} x2={px2} y2={py2} stroke="#059669" strokeWidth="2.5" strokeDasharray="5 4" />
                    <line x1={px1} y1={py1} x2={px2} y2={py2} stroke="#5b21b6" strokeWidth="4" strokeLinecap="round" />

                    <circle cx={px1} cy={py1} r="7" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="2.5" />
                    <circle cx={px2} cy={py2} r="7" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />

                    <text x={(px1 + px2) / 2} y={py1 + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#5b21b6">
                      Δx = {formatIdNumber(deltaX, 1)} jam
                    </text>
                    <text x={px2 + 8} y={(py1 + py2) / 2 + 4} textAnchor="start" fontSize="11" fontWeight="700" fill="#047857">
                      Δy = {formatIdNumber(deltaY, 1)} km
                    </text>

                    <text x={px1} y={py1 - 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0c4a6e">
                      ({x1}, {y1})
                    </text>
                    <text x={px2} y={py2 - 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#78350f">
                      ({x2}, {y2})
                    </text>
                  </g>
                );
              })()}

              <text x="220" y="234" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                Waktu Tempuh (jam)
              </text>
              <text x="16" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a" transform="rotate(-90 16 114)">
                Jarak (km)
              </text>
            </svg>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-900 mb-1">
                  <label htmlFor="y1-slider">Jarak Awal (y₁)</label>
                  <span className="font-mono text-sky-700 tabular-nums">{y1} km</span>
                </div>
                <input
                  id="y1-slider"
                  type="range"
                  min={0}
                  max={80}
                  step={10}
                  value={y1}
                  onChange={(e) => {
                    setY1(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#0284c7' } as React.CSSProperties}
                  className="slider-lab w-full bg-sky-200"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-900 mb-1">
                  <label htmlFor="y2-slider">Jarak Akhir (y₂)</label>
                  <span className="font-mono text-amber-700 tabular-nums">{y2} km</span>
                </div>
                <input
                  id="y2-slider"
                  type="range"
                  min={40}
                  max={150}
                  step={10}
                  value={y2}
                  onChange={(e) => {
                    setY2(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#d97706' } as React.CSSProperties}
                  className="slider-lab w-full bg-amber-200"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-900 mb-1">
                  <label htmlFor="x2-slider">Selang Waktu (Δx = x₂ − x₁)</label>
                  <span className="font-mono text-violet-700 tabular-nums">{formatIdNumber(deltaX, 1)} jam</span>
                </div>
                <input
                  id="x2-slider"
                  type="range"
                  min={2}
                  max={5}
                  step={0.5}
                  value={x2}
                  onChange={(e) => {
                    const nextX2 = Number(e.target.value);
                    setX2(nextX2);
                    if (nextX2 <= x1) setX1(Math.max(0.5, nextX2 - 1));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#7c3aed' } as React.CSSProperties}
                  className="slider-lab w-full bg-violet-200"
                />
              </div>
            </div>

            <div className="bg-violet-100 border-2 border-violet-300 rounded-2xl p-4 text-center">
              <p className="text-xs font-bold text-violet-900 inline-flex items-center justify-center gap-1 flex-wrap">
                <span>Laju Perubahan Rata-rata</span>
                <span>(</span>
                <Fraction num="Δy" den="Δx" size="xs" />
                <span>)</span>
              </p>
              <p className="font-mono text-3xl font-extrabold text-violet-950 mt-1 tabular-nums">
                {formatIdNumber(rate, 1)} <span className="text-base font-bold">km/jam</span>
              </p>
              <div className="text-xs text-violet-800 mt-2 font-mono tabular-nums flex items-center justify-center gap-1.5 flex-wrap">
                <Fraction num={`${y2} − ${y1}`} den={formatIdNumber(deltaX, 1)} size="xs" />
                <span>=</span>
                <Fraction num={formatIdNumber(deltaY)} den={formatIdNumber(deltaX, 1)} size="xs" />
                <span>= {formatIdNumber(rate, 1)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
