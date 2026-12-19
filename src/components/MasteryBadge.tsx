import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { MasteryStatus } from '../types/curriculum';

interface MasteryBadgeProps {
  status: MasteryStatus;
  compact?: boolean;
}

export function MasteryBadge({ status, compact = false }: MasteryBadgeProps) {
  if (status === MasteryStatus.Mastered) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-semibold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-full whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
        }`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        Tuntas
      </span>
    );
  }

  if (status === MasteryStatus.InProgress) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-full whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
        }`}
      >
        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        Sedang Dipelajari
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-full whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
    >
      <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
      Belum Dicek
    </span>
  );
}
