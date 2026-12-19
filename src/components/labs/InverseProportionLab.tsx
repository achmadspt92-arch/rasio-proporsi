import { useState } from 'react';
import { Box } from 'lucide-react';
import { formatIdNumber } from '../../data/curriculumData';
import { Fraction } from '../Fraction';
import { InverseProportion3DCanvas } from './three/InverseProportion3DCanvas';

interface InverseProportionLabProps {
  onInteract: () => void;
}

export function InverseProportionLab({ onInteract }: InverseProportionLabProps) {
  const [scenario, setScenario] = useState<'speed' | 'workers'>('speed');
  const [visualMode, setVisualMode] = useState<'3d' | '2d'>('3d');
  const [speed, setSpeed] = useState(60); // km/jam
  const [distance, setDistance] = useState(120); // km
  const [workers, setWorkers] = useState(6); // orang
  const [workLoad, setWorkLoad] = useState(60); // orang-hari
  const [showTrapLine, setShowTrapLine] = useState(true);

  const isSpeed = scenario === 'speed';
  const activeX = isSpeed ? speed : workers;
  const constantK = isSpeed ? distance : workLoad;
  const activeY = constantK / activeX;

  // Graph domain
  const minX = isSpeed ? 20 : 2;
  const maxX = isSpeed ? 120 : 20;
  const maxY = isSpeed ? Math.max(6, Math.ceil(distance / 20)) : Math.max(30, Math.ceil(workLoad / 2));

  const svgW = 430;
  const svgH = 265;
  const padL = 54;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toSvgX = (x: number) => padL + (x / maxX) * plotW;
  const toSvgY = (y: number) => padT + plotH - (y / maxY) * plotH;

  // Build hyperbola path
  const curvePoints: string[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const x = minX + ((maxX - minX) * i) / steps;
    const y = Math.min(maxY, constantK / x);
    curvePoints.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
  }
  const curvePath = curvePoints.join(' ');

  // Trap line (if students wrongly assume direct proportion rising from baseline midpoint)
  const baseX = isSpeed ? 60 : 6;
  const baseY = constantK / baseX;
  const trapEndY = Math.min(maxY, (maxX / baseX) * baseY);

  return (
    <div className="bg-white/95 border-2 border-orange-200 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Laboratorium Mini: Kurva Berbalik Nilai (x · y = tetap)
          </h3>
          <p className="text-sm text-slate-600">
            Perhatikan bagaimana luas persegi panjang di bawah titik selalu sama meskipun posisinya berubah!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                visualMode === '3d'
                  ? 'bg-orange-600 text-white shadow-sm'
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

          <div className="flex items-center gap-1.5 bg-orange-50 p-1 rounded-xl border border-orange-200">
            <button
              type="button"
              onClick={() => {
                setScenario('speed');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                isSpeed
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-orange-950 hover:bg-orange-100'
              }`}
            >
              Kecepatan vs Waktu
            </button>
            <button
              type="button"
              onClick={() => {
                setScenario('workers');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                !isSpeed
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-orange-950 hover:bg-orange-100'
              }`}
            >
              Pekerja vs Hari
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live 3D Hyperbola Stage or 2D SVG Chart */}
        <div className="lg:col-span-7 bg-orange-50/55 border border-orange-200 rounded-2xl p-3">
          {visualMode === '3d' ? (
            <InverseProportion3DCanvas
              scenario={scenario}
              activeX={activeX}
              activeY={activeY}
              constantK={constantK}
              maxX={maxX}
              maxY={maxY}
              showTrapLine={showTrapLine}
            />
          ) : (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto"
            role="img"
            aria-label={`Kurva hiperbola perbandingan berbalik nilai pada titik (${activeX}, ${formatIdNumber(activeY, 2)})`}
          >
            {/* Shaded constant-area rectangle proving x * y = k */}
            <rect
              x={toSvgX(0)}
              y={toSvgY(Math.min(maxY, activeY))}
              width={toSvgX(activeX) - toSvgX(0)}
              height={padT + plotH - toSvgY(Math.min(maxY, activeY))}
              fill="#fed7aa"
              opacity="0.65"
              stroke="#ea580c"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text
              x={(toSvgX(0) + toSvgX(activeX)) / 2}
              y={(padT + plotH + toSvgY(Math.min(maxY, activeY))) / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#9a3412"
            >
              Luas = {constantK}
            </text>

            {/* Grid ticks */}
            {[0.25, 0.5, 0.75, 1].map((f) => {
              const tx = Math.round(maxX * f);
              const ty = Math.round(maxY * f);
              return (
                <g key={f}>
                  <line x1={toSvgX(tx)} y1={padT} x2={toSvgX(tx)} y2={padT + plotH} stroke="#ffedd5" strokeWidth="1" />
                  <line x1={padL} y1={toSvgY(ty)} x2={padL + plotW} y2={toSvgY(ty)} stroke="#ffedd5" strokeWidth="1" />
                  <text x={toSvgX(tx)} y={padT + plotH + 17} textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
                    {tx}
                  </text>
                  <text x={padL - 8} y={toSvgY(ty) + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#475569">
                    {ty}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.5" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.5" />

            {/* Optional Common Trap Comparison Line */}
            {showTrapLine && (
              <g>
                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(0)}
                  x2={toSvgX(maxX)}
                  y2={toSvgY(trapEndY)}
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                  strokeDasharray="6 5"
                />
                <text x={toSvgX(maxX * 0.73)} y={toSvgY(trapEndY * 0.78) - 8} fontSize="10" fontWeight="700" fill="#64748b">
                  Jebakan (bukan garis lurus!)
                </text>
              </g>
            )}

            {/* Hyperbola Curve */}
            <path d={curvePath} fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />

            {/* Active point */}
            <circle
              cx={toSvgX(activeX)}
              cy={toSvgY(Math.min(maxY, activeY))}
              r="8.5"
              fill="#f59e0b"
              stroke="#7c2d12"
              strokeWidth="3"
            />

            {/* Callout */}
            <g
              transform={`translate(${Math.min(toSvgX(activeX) + 10, svgW - 118)}, ${Math.max(
                toSvgY(Math.min(maxY, activeY)) - 26,
                8
              )})`}
            >
              <rect width="102" height="24" rx="7" fill="#0f172a" />
              <text x="51" y="16" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                ({activeX}, {formatIdNumber(activeY, 2)})
              </text>
            </g>

            {/* Axis Labels */}
            <text x={padL + plotW / 2} y={svgH - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
              {isSpeed ? 'Kecepatan (km/jam)' : 'Jumlah Pekerja (orang)'}
            </text>
            <text
              x={15}
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0f172a"
              transform={`rotate(-90 15 ${padT + plotH / 2})`}
            >
              {isSpeed ? 'Waktu Tempuh (jam)' : 'Lama Pengerjaan (hari)'}
            </text>
          </svg>
          )}

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showTrapLine}
                onChange={(e) => setShowTrapLine(e.target.checked)}
                className="w-4 h-4 accent-orange-500 rounded"
              />
              Tampilkan garis jebakan (jika dikira senilai)
            </label>
          </div>
        </div>

        {/* Sliders & Live Readouts */}
        <div className="lg:col-span-5 space-y-4">
          {isSpeed ? (
            <div className="space-y-4 bg-orange-50 border border-orange-200 rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="speed-slider">Kecepatan Kendaraan</label>
                  <span className="font-mono text-orange-700 tabular-nums">{speed} km/jam</span>
                </div>
                <input
                  id="speed-slider"
                  type="range"
                  min={20}
                  max={120}
                  step={10}
                  value={speed}
                  onChange={(e) => {
                    setSpeed(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#ea580c' } as React.CSSProperties}
                  className="slider-lab w-full bg-orange-200"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                  <span>20 km/jam</span>
                  <span>60 km/jam</span>
                  <span>120 km/jam</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="distance-slider">Jarak Total (Tetap)</label>
                  <span className="font-mono text-slate-800 tabular-nums">{distance} km</span>
                </div>
                <input
                  id="distance-slider"
                  type="range"
                  min={60}
                  max={240}
                  step={30}
                  value={distance}
                  onChange={(e) => {
                    setDistance(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#475569' } as React.CSSProperties}
                  className="slider-lab w-full bg-slate-200"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4 bg-orange-50 border border-orange-200 rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="worker-slider">Jumlah Pekerja</label>
                  <span className="font-mono text-orange-700 tabular-nums">{workers} orang</span>
                </div>
                <input
                  id="worker-slider"
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={workers}
                  onChange={(e) => {
                    setWorkers(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#ea580c' } as React.CSSProperties}
                  className="slider-lab w-full bg-orange-200"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                  <span>2 orang</span>
                  <span>10 orang</span>
                  <span>20 orang</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-1.5">
                  <label htmlFor="workload-slider">Total Beban Proyek</label>
                  <span className="font-mono text-slate-800 tabular-nums">{workLoad} orang-hari</span>
                </div>
                <input
                  id="workload-slider"
                  type="range"
                  min={30}
                  max={120}
                  step={15}
                  value={workLoad}
                  onChange={(e) => {
                    setWorkLoad(Number(e.target.value));
                    onInteract();
                  }}
                  style={{ '--slider-color': '#475569' } as React.CSSProperties}
                  className="slider-lab w-full bg-slate-200"
                />
              </div>
            </div>
          )}

          {/* Live Numeric Results */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-orange-100/80 border-2 border-orange-300 rounded-2xl p-4 text-center">
              <p className="text-xs font-bold text-orange-900">
                {isSpeed ? 'Estimasi Waktu' : 'Lama Pengerjaan'}
              </p>
              <p className="font-mono text-2xl font-extrabold text-orange-950 mt-1 tabular-nums">
                {formatIdNumber(activeY, 2)}
              </p>
              <p className="text-xs font-semibold text-orange-800">{isSpeed ? 'jam' : 'hari'}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
              <p className="text-xs font-bold text-slate-700">Hasil Kali Tetap (k)</p>
              <p className="font-mono text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {constantK}
              </p>
              <p className="text-xs font-semibold text-slate-600">
                {isSpeed ? 'km' : 'orang-hari'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-orange-200 rounded-xl p-3.5 text-sm text-slate-800 tabular-nums space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <strong>Bukti Pembagian:</strong>
              <span>{isSpeed ? 't =' : 'h ='}</span>
              <Fraction num={constantK} den={activeX} size="xs" className="font-bold text-orange-800" />
              <span>=</span>
              <span className="font-mono font-bold text-orange-800">
                {formatIdNumber(activeY, 2)} {isSpeed ? 'jam' : 'hari'}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Hasil kali tetap: <span className="font-mono font-semibold text-slate-800">{activeX} × {formatIdNumber(activeY, 2)} = {constantK}</span>.{' '}
              {isSpeed
                ? `Makin cepat melaju (${speed} km/jam), makin singkat waktu tiba.`
                : `Makin banyak pekerja (${workers} orang), makin sedikit hari dibutuhkan.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
