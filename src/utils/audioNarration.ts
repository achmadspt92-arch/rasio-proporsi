export type NarrationState = 'idle' | 'playing' | 'paused' | 'unsupported';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay resume rejection before user gesture
    });
  }
  return audioCtx;
}

export function playChime(type: 'navigate' | 'correct' | 'wrong' | 'click', enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (freq: number, startOffset: number, duration: number, vol = 0.08, wave: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.linearRampToValueAtTime(vol, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'correct') {
    playTone(523.25, 0, 0.22, 0.09, 'triangle'); // C5
    playTone(659.25, 0.1, 0.24, 0.09, 'triangle'); // E5
    playTone(783.99, 0.2, 0.34, 0.1, 'triangle'); // G5
  } else if (type === 'wrong') {
    playTone(329.63, 0, 0.22, 0.07, 'sine'); // E4
    playTone(261.63, 0.14, 0.28, 0.07, 'sine'); // C4
  } else if (type === 'navigate') {
    playTone(587.33, 0, 0.13, 0.055, 'sine'); // D5
    playTone(783.99, 0.07, 0.16, 0.045, 'sine'); // G5
  } else {
    playTone(660, 0, 0.08, 0.04, 'sine');
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function getBestIndonesianVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'id-id') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
    voices.find((v) => v.name.toLowerCase().includes('indonesia')) ||
    null
  );
}

export function stopNarration() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech cancel issues
  }
}

export function pauseNarration() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.pause();
  } catch {
    // Ignore
  }
}

export function resumeNarration() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    // Ignore
  }
}

export function startNarration(
  text: string,
  options: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  } = {}
) {
  if (!isSpeechSupported()) {
    options.onError?.();
    return;
  }

  stopNarration();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  utterance.rate = options.rate ?? 1;
  utterance.pitch = 1.02;

  const voice = getBestIndonesianVoice();
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = (e) => {
    // Ignore intentional cancel/interrupted events when switching slides
    if (e.error === 'canceled' || e.error === 'interrupted') return;
    options.onError?.();
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    options.onError?.();
  }
}
