import { useEffect, useState } from 'react';
import { BRANCHES } from './data/curriculumData';
import { ActivePage, BranchId, MapViewMode, MasteryStatus } from './types/curriculum';
import { TopNav } from './components/TopNav';
import { ConceptMapCanvas } from './components/ConceptMapCanvas';
import { BranchDetailView } from './components/BranchDetailView';
import { QuizView } from './components/QuizView';
import { playChime } from './utils/audioNarration';

const STORAGE_KEY = 'rasio-proporsi-smp7-state-v1';

const DEFAULT_MASTERY: Record<BranchId, MasteryStatus> = {
  ratio: MasteryStatus.NotStarted,
  direct: MasteryStatus.NotStarted,
  inverse: MasteryStatus.NotStarted,
  scale: MasteryStatus.NotStarted,
};

const DEFAULT_EXPANDED: Record<BranchId, boolean> = {
  ratio: false,
  direct: false,
  inverse: false,
  scale: false,
};

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as {
      masteryMap?: Partial<Record<BranchId, MasteryStatus>>;
      teacherMode?: boolean;
      autoPlayAudio?: boolean;
      sfxEnabled?: boolean;
      audioRate?: number;
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [mapViewMode, setMapViewMode] = useState<MapViewMode>('canvas');
  const [expandedBranches, setExpandedBranches] =
    useState<Record<BranchId, boolean>>(DEFAULT_EXPANDED);

  const [masteryMap, setMasteryMap] = useState<Record<BranchId, MasteryStatus>>(() => {
    const saved = loadInitialState();
    return { ...DEFAULT_MASTERY, ...(saved?.masteryMap ?? {}) };
  });

  const [teacherMode, setTeacherMode] = useState<boolean>(() => {
    const saved = loadInitialState();
    return saved?.teacherMode ?? false;
  });

  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(() => {
    const saved = loadInitialState();
    return saved?.autoPlayAudio ?? false;
  });

  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => {
    const saved = loadInitialState();
    return saved?.sfxEnabled ?? true;
  });

  const [audioRate, setAudioRate] = useState<number>(() => {
    const saved = loadInitialState();
    return saved?.audioRate ?? 1;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ masteryMap, teacherMode, autoPlayAudio, sfxEnabled, audioRate })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [masteryMap, teacherMode, autoPlayAudio, sfxEnabled, audioRate]);

  const handleNavigate = (page: ActivePage) => {
    if (page !== activePage) {
      playChime('navigate', sfxEnabled);
    }
    setActivePage(page);
    if (page !== 'home' && page !== 'quiz') {
      setMasteryMap((prev) =>
        prev[page] === MasteryStatus.NotStarted
          ? { ...prev, [page]: MasteryStatus.InProgress }
          : prev
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateMastery = (id: BranchId, status: MasteryStatus) => {
    setMasteryMap((prev) => ({ ...prev, [id]: status }));
  };

  const handleToggleExpandBranch = (id: BranchId) => {
    setExpandedBranches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandAllBranches = () => {
    const allOpen = BRANCHES.every((b) => expandedBranches[b.id]);
    setExpandedBranches({
      ratio: !allOpen,
      direct: !allOpen,
      inverse: !allOpen,
      scale: !allOpen,
    });
  };

  const handleResetMapView = () => {
    setExpandedBranches(DEFAULT_EXPANDED);
    setMapViewMode('canvas');
  };

  const activeBranch =
    activePage !== 'home' && activePage !== 'quiz'
      ? BRANCHES.find((b) => b.id === activePage) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <ConceptMapCanvas
            viewMode={mapViewMode}
            onChangeViewMode={setMapViewMode}
            expandedBranches={expandedBranches}
            onToggleExpandBranch={handleToggleExpandBranch}
            onExpandAllBranches={handleExpandAllBranches}
            onResetMapView={handleResetMapView}
            onSelectBranch={(id) => handleNavigate(id)}
            masteryMap={masteryMap}
            teacherMode={teacherMode}
            onToggleTeacherMode={() => setTeacherMode((v) => !v)}
            autoPlayAudio={autoPlayAudio}
            onToggleAutoPlayAudio={() => setAutoPlayAudio((v) => !v)}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => setSfxEnabled((v) => !v)}
            audioRate={audioRate}
            onChangeAudioRate={setAudioRate}
          />
        )}

        {activeBranch && (
          <BranchDetailView
            key={activeBranch.id}
            branch={activeBranch}
            masteryStatus={masteryMap[activeBranch.id]}
            onUpdateMastery={handleUpdateMastery}
            onBackHome={() => handleNavigate('home')}
            onSelectBranch={(id) => handleNavigate(id)}
            onOpenQuiz={() => handleNavigate('quiz')}
            teacherMode={teacherMode}
            onToggleTeacherMode={() => setTeacherMode((v) => !v)}
            autoPlayAudio={autoPlayAudio}
            onToggleAutoPlayAudio={() => setAutoPlayAudio((v) => !v)}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => setSfxEnabled((v) => !v)}
            audioRate={audioRate}
            onChangeAudioRate={setAudioRate}
          />
        )}

        {activePage === 'quiz' && (
          <QuizView
            masteryMap={masteryMap}
            onUpdateMastery={handleUpdateMastery}
            teacherMode={teacherMode}
            onToggleTeacherMode={() => setTeacherMode((v) => !v)}
            onBackHome={() => handleNavigate('home')}
            onSelectBranch={(id) => handleNavigate(id)}
            autoPlayAudio={autoPlayAudio}
            onToggleAutoPlayAudio={() => setAutoPlayAudio((v) => !v)}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => setSfxEnabled((v) => !v)}
            audioRate={audioRate}
            onChangeAudioRate={setAudioRate}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Peta Konsep Interaktif: Rasio dan Proporsi (Kelas VII SMP) · Selaras CP Matematika Fase D Kurikulum Merdeka
          </span>
          <button
            type="button"
            onClick={() => {
              setMasteryMap(DEFAULT_MASTERY);
              handleResetMapView();
            }}
            className="text-slate-600 hover:text-slate-900 font-semibold underline underline-offset-2 cursor-pointer"
          >
            Reset Progres Belajar
          </button>
        </div>
      </footer>
    </div>
  );
}
