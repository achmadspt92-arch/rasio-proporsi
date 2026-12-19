import React from 'react';
import { BranchId } from '../types/curriculum';

interface FractionProps {
  num: React.ReactNode;
  den: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders a crisp stacked mathematical fraction using a horizontal bar (garis mendatar)
 * instead of a slash (/).
 */
export function Fraction({ num, den, size = 'sm', className = '' }: FractionProps) {
  const textSize =
    size === 'xs'
      ? 'text-[0.82em]'
      : size === 'sm'
      ? 'text-[0.88em]'
      : size === 'lg'
      ? 'text-[0.95em]'
      : 'text-[0.92em]';

  const padX = size === 'xs' ? 'px-0.5' : 'px-1';
  const barThickness = size === 'lg' ? 'border-b-2' : 'border-b-[1.75px]';

  return (
    <span
      className={`inline-flex flex-col items-center justify-center align-middle mx-1 leading-[1.05] font-mono tabular-nums ${textSize} ${className}`}
    >
      <span className={`${padX} pb-[2px] ${barThickness} border-current w-full text-center`}>
        {num}
      </span>
      <span className={`${padX} pt-[2px] w-full text-center`}>{den}</span>
    </span>
  );
}

interface BranchFormulaProps {
  branchId: BranchId;
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * Displays each branch's core formula with horizontal fraction bars for division.
 */
export function BranchFormula({ branchId, size = 'lg', className = '' }: BranchFormulaProps) {
  const baseCls =
    size === 'lg'
      ? 'text-base sm:text-lg font-bold text-slate-950'
      : 'text-xs sm:text-sm font-bold text-slate-900';
  const fracSize = size === 'lg' ? 'lg' : 'xs';

  if (branchId === 'ratio') {
    return (
      <div
        className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-2 font-mono ${baseCls} ${className}`}
      >
        <span>a : b</span>
        <span>=</span>
        <Fraction num="a" den="b" size={fracSize} />
        <span>=</span>
        <Fraction num="a ÷ FPB" den="b ÷ FPB" size={fracSize} />
      </div>
    );
  }

  if (branchId === 'direct') {
    return (
      <div
        className={`inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 font-mono ${baseCls} ${className}`}
      >
        <span className="inline-flex items-center">
          <Fraction num="y" den="x" size={fracSize} />
          <span className="ml-1">= k</span>
        </span>
        <span aria-hidden="true" className="text-sky-600">
          ↔
        </span>
        <span>y = k · x</span>
      </div>
    );
  }

  if (branchId === 'inverse') {
    return (
      <div
        className={`inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 font-mono ${baseCls} ${className}`}
      >
        <span>x · y = k</span>
        <span aria-hidden="true" className="text-orange-600">
          ↔
        </span>
        <span className="inline-flex items-center">
          <span>y =</span>
          <Fraction num="k" den="x" size={fracSize} />
        </span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono ${baseCls} ${className}`}
    >
      <span className="inline-flex items-center">
        <span>Skala =</span>
        <Fraction num="JP" den="JS" size={fracSize} />
      </span>
      <span aria-hidden="true" className="text-violet-400">
        |
      </span>
      <span className="inline-flex items-center">
        <span>Laju =</span>
        <Fraction num="Δy" den="Δx" size={fracSize} />
      </span>
    </div>
  );
}

/**
 * Replaces inline division/fraction tokens (e.g. a/b, 2/3, 4/5, 4/6, 12/6, y/x, Δy / Δx)
 * with stacked horizontal-bar <Fraction /> elements for easy classroom reading.
 */
const FRACTION_REGEX = /(Δy\s*\/\s*Δx|\b(?:a\/b|y\s*\/\s*x|2\/3|4\/5|4\/6|12\/6|JP\s*\/\s*JS)\b)/g;

export function MathText({ text }: { text: string }) {
  const parts = text.split(FRACTION_REGEX);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.includes('/')) {
          const [rawNum, rawDen] = part.split('/');
          return (
            <Fraction
              key={idx}
              num={rawNum.trim()}
              den={rawDen.trim()}
              size="sm"
            />
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
