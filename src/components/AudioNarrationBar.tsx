import { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  Pause,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  isSpeechSupported,
  NarrationState,
  pauseNarration,
  resumeNarration,
  startNarration,
  stopNarration,
} from '../utils/audioNarration';

interface AudioNarrationBarProps {
  title: string;
  script: string;
  accentClass?: string;
  borderClass?: string;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  rate: number;
  onChangeRate: (rate: number) => void;
  autoPlayTriggerKey: string;
}

const SPEED_OPTIONS = [
  { value: 0.85, label: '0,85×' },
  { value: 1, label: '1×' },
  { value: 1.15, label: '1,15×' },
];

export function AudioNarrationBar({
  title,
  script,
  accentClass = 'bg-sky-500 hover:bg-sky-600 text-white shadow-[0_3px_0_#0369a1]',
  borderClass = 'border-sky-200',
  autoPlay,
  onToggleAutoPlay,
  sfxEnabled,
  onToggleSfx,
  rate,
  onChangeRate,
  autoPlayTriggerKey,
}: AudioNarrationBarProps) {
  const [state, setState] = useState<NarrationState>(() =>
    isSpeechSupported() ? 'idle' : 'unsupported'
  );

  // Stop narration when unmounting or slide changes, optionally auto-play
  useEffect(() => {
    if (!isSpeechSupported()) {
      setState('unsupported');
      return;
    }

    stopNarration();
    setState('idle');

    if (autoPlay) {
      const timer = window.setTimeout(() => {
        startNarration(script, {
          rate,
          onStart: () => setState('playing'),
          onEnd: () => setState('idle'),
          onError: () => setState('idle'),
        });
      }, 250);
      return () => {
        window.clearTimeout(timer);
        stopNarration();
      };
    }

    return () => {
      stopNarration();
    };
  }, [autoPlayTriggerKey, script, autoPlay, rate]);

  const handlePlayPause = () => {
    if (!isSpeechSupported()) return;
    if (state === 'playing') {
      pauseNarration();
      setState('paused');
    } else if (state === 'paused') {
      resumeNarration();
      setState('playing');
    } else {
      startNarration(script, {
        rate,
        onStart: () => setState('playing'),
        onEnd: () => setState('idle'),
        onError: () => setState('idle'),
      });
    }
  };

  const handleStop = () => {
    stopNarration();
    setState('idle');
  };

  return (
    <div
      className={`bg-white/95 border-2 ${borderClass} rounded-2xl px-4 py-3 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3`}
      role="region"
      aria-label={`Kontrol audio narasi: ${title}`}
    >
      {/* Left: Play status & title */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            state === 'playing'
              ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
              : 'bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          {state === 'unsupported' ? (
            <VolumeX className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Volume2 className="w-5 h-5" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-slate-900 truncate">
            {title}
          </p>
          <p className="text-xs font-medium text-slate-600">
            {state === 'unsupported'
              ? 'Browser ini belum mendukung suara otomatis.'
              : state === 'playing'
              ? 'Sedang membacakan narasi Bahasa Indonesia…'
              : state === 'paused'
              ? 'Narasi dijeda — klik Lanjutkan.'
              : 'Klik Putar Audio untuk mendengarkan penjelasan slide ini.'}
          </p>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {state !== 'unsupported' && (
          <>
            <button
              type="button"
              onClick={handlePlayPause}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${accentClass}`}
            >
              {state === 'playing' ? (
                <>
                  <Pause className="w-4 h-4" />
                  Jeda Audio
                </>
              ) : state === 'paused' ? (
                <>
                  <Play className="w-4 h-4" />
                  Lanjutkan
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Putar Audio
                </>
              )}
            </button>

            {(state === 'playing' || state === 'paused') && (
              <button
                type="button"
                onClick={handleStop}
                className="btn-tactile inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 cursor-pointer whitespace-nowrap"
                aria-label="Hentikan audio"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Berhenti
              </button>
            )}

            {/* Speed selector */}
            <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeRate(opt.value)}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer tabular-nums transition-colors ${
                    rate === opt.value
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleAutoPlay}
              className={`btn-tactile px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                autoPlay
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
              title="Putar audio otomatis setiap berpindah slide"
            >
              Auto: {autoPlay ? 'Aktif' : 'Off'}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleSfx}
          className={`btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
            sfxEnabled
              ? 'bg-amber-100 border-amber-300 text-amber-950'
              : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
          }`}
          title="Aktifkan atau matikan efek suara tombol & kuis"
        >
          {sfxEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          Efek: {sfxEnabled ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
}
