import { useState } from 'react';
import { Box } from 'lucide-react';
import { formatIdNumber } from '../../data/curriculumData';
import { Fraction } from '../Fraction';
import { DirectProportion3DCanvas } from './three/DirectProportion3DCanvas';

interface DirectProportionLabProps {
  onInteract: () => void;
}

const RECIPES = [
  { id: 'coffee', label: 'Kopi Susu', unit: 'mL susu', perPortion: 150, color: '#0284c7' },
  { id: 'pancake', label: 'Adonan Kue', unit: 'gram tepung', perPortion: 80, color: '#0ea5e9' },
  { id: 'book', label: 'Harga Buku', unit: 'ribu rupiah', perPortion: 6, color: '#0369a1' },
];

export function DirectProportionLab({ onInteract }: DirectProportionLabProps) {
  const [recipeId, setRecipeId] = useState(RECIPES[0].id);
  const [factor, setFactor] = useState(3);
  const [visualMode, setVisualMode] = useState<'3d' | '2d'>('3d');

  const recipe = RECIPES.find((r) => r.id === recipeId)!;
  const maxX = 6;
  const maxY = recipe.perPortion * maxX;

  // SVG Coordinate setup
  const svgW = 420;
  const svgH = 265;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toSvgX = (x: number) => padL + (x / maxX) * plotW;
  const toSvgY = (y: number) => padT + plotH - (y / maxY) * plotH;

  const activeX = factor;
  const activeY = recipe.perPortion * factor;
  const rows = [1, 2, 3, 4, 5, 6];

  return (
    <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Laboratorium Mini: Faktor Pengali &amp; Grafik Senilai
          </h3>
          <p className="text-sm text-slate-600">
            Ubah faktor pengali (jumlah porsi) untuk melihat bagaimana tabel dan titik grafik naik lurus dari (0, 0).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                visualMode === '3d'
                  ? 'bg-sky-600 text-white shadow-sm'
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

          <div className="flex flex-wrap items-center gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-200">
            {RECIPES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRecipeId(r.id);
                  onInteract();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  recipeId === r.id
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-sky-900 hover:bg-sky-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live 3D Stage or 2D SVG Cartesian Graph */}
        <div className="lg:col-span-7 bg-sky-50/60 border border-sky-200 rounded-2xl p-3">
          {visualMode === '3d' ? (
            <DirectProportion3DCanvas
              factor={factor}
              perPortion={recipe.perPortion}
              unit={recipe.unit}
            />
          ) : (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto"
            role="img"
            aria-label={`Grafik garis lurus perbandingan senilai pada titik (${activeX}, ${activeY})`}
          >
            {/* Gridlines */}
            {rows.map((r) => {
              const gx = toSvgX(r);
              const gy = toSvgY(r * recipe.perPortion);
              return (
                <g key={r}>
                  <line x1={gx} y1={padT} x2={gx} y2={padT + plotH} stroke="#bae6fd" strokeWidth="1" />
                  <line x1={padL} y1={gy} x2={padL + plotW} y2={gy} stroke="#bae6fd" strokeWidth="1" />
                  {/* Axis tick labels */}
                  <text x={gx} y={padT + plotH + 18} textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                    {r}
                  </text>
                  <text x={padL - 8} y={gy + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#334155">
                    {r * recipe.perPortion}
                  </text>
                </g>
              );
            })}

            {/* Origin label */}
            <text x={padL - 8} y={padT + plotH + 16} textAnchor="end" fontSize="11" fontWeight="700" fill="#0369a1">
              0
            </text>

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.5" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.5" />

            {/* Straight line through origin (0,0) */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(maxX)}
              y2={toSvgY(maxY)}
              stroke="#0284c7"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Dashed guides for active point */}
            <line
              x1={toSvgX(activeX)}
              y1={padT + plotH}
              x2={toSvgX(activeX)}
              y2={toSvgY(activeY)}
              stroke="#0369a1"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <line
              x1={padL}
              y1={toSvgY(activeY)}
              x2={toSvgX(activeX)}
              y2={toSvgY(activeY)}
              stroke="#0369a1"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* All integer points */}
            <circle cx={toSvgX(0)} cy={toSvgY(0)} r="5" fill="#0f172a" />
            {rows.map((r) => (
              <circle
                key={r}
                cx={toSvgX(r)}
                cy={toSvgY(r * recipe.perPortion)}
                r={r === activeX ? 8.5 : 4.5}
                fill={r === activeX ? '#f59e0b' : '#ffffff'}
                stroke={r === activeX ? '#92400e' : '#0284c7'}
                strokeWidth={r === activeX ? 3 : 2.5}
              />
            ))}

            {/* Active point callout label */}
            <g transform={`translate(${Math.min(toSvgX(activeX) - 24, svgW - 115)}, ${Math.max(toSvgY(activeY) - 34, 8)})`}>
              <rect width="92" height="24" rx="7" fill="#0f172a" />
              <text x="46" y="16" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                ({activeX}, {activeY})
              </text>
            </g>

            {/* Axis Titles */}
            <text x={padL + plotW / 2} y={svgH - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
              Jumlah Porsi / Unit (x)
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
              Total ({recipe.unit})
            </text>
          </svg>
          )}
        </div>

        {/* Slider & Proportion Table */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
            <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-2">
              <label htmlFor="factor-slider">Faktor Pengali / Jumlah (x)</label>
              <span className="font-mono text-lg text-sky-700 tabular-nums">×{factor}</span>
            </div>
            <input
              id="factor-slider"
              type="range"
              min={1}
              max={6}
              step={1}
              value={factor}
              onChange={(e) => {
                setFactor(Number(e.target.value));
                onInteract();
              }}
              style={{ '--slider-color': '#0284c7' } as React.CSSProperties}
              className="slider-lab w-full bg-sky-200"
            />
            <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
              {rows.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-sky-200 flex items-center justify-between text-sm">
              <span className="text-slate-700 font-medium inline-flex items-center gap-1">
                <span>Nilai Satuan (k =</span>
                <Fraction num="y" den="x" size="xs" />
                <span>):</span>
              </span>
              <span className="font-mono font-bold text-sky-900 tabular-nums">
                {recipe.perPortion} {recipe.unit}
              </span>
            </div>
          </div>

          {/* Equivalent Ratio Table */}
          <div className="border border-sky-200 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="py-2 px-3 text-left font-bold">Jumlah (x)</th>
                  <th className="py-2 px-3 text-right font-bold">Total (y)</th>
                  <th className="py-2 px-3 text-right font-bold">
                    <span className="inline-flex items-center gap-1">
                      Rasio
                      <Fraction num="y" den="x" size="xs" />
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 bg-white">
                {rows.map((r) => {
                  const isActive = r === factor;
                  const total = r * recipe.perPortion;
                  return (
                    <tr
                      key={r}
                      onClick={() => {
                        setFactor(r);
                        onInteract();
                      }}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-amber-100 font-bold text-slate-950' : 'hover:bg-sky-50 text-slate-700'
                      }`}
                    >
                      <td className="py-2 px-3 tabular-nums">
                        {r} unit {isActive ? '← aktif' : ''}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {formatIdNumber(total)} {recipe.unit}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {recipe.perPortion}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
