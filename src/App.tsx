import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FlaskConical,
  Home,
  MessageCircleHeart,
  Mic,
  Settings,
  Smartphone,
} from 'lucide-react';
import { CoachChat } from './components/CoachChat';
import { CommunicationLabs } from './components/CommunicationLabs';
import { CurriculumLibrary } from './components/CurriculumLibrary';
import { HomeDashboard } from './components/HomeDashboard';
import { IOSInstallModal } from './components/IOSInstallModal';
import { SettingsModal } from './components/SettingsModal';
import { VoiceCameraStudio } from './components/VoiceCameraStudio';
import { PillarId, TabId, UserProgress } from './types';
import { primeSpeechSynthesis } from './utils/speech';

const STORAGE_KEY = 'noorspeak_progress_v2';

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_PROGRESS: UserProgress = {
  comfortStreak: 1,
  lastActiveDate: todayISO(),
  secondsSpoken: 0,
  sessionsCompleted: 0,
  cameraComfortLevel: 1,
  savedPhraseIds: ['gr-1', 'ns-1', 'ws-1'],
  completedChallenges: [],
  checkedHabitsToday: [],
  dailyMood: 'hungry',
  theme: 'dark',
  ttsRate: 1.0,
  preferredVoiceURI: '',
  geminiApiKey: '',
  geminiVoiceName: 'Charon',
};

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const today = todayISO();
    const sameDay = parsed.lastActiveDate === today;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      checkedHabitsToday: sameDay ? parsed.checkedHabitsToday || [] : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [libraryPillar, setLibraryPillar] = useState<PillarId | 'all' | 'saved'>('all');
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [communicateSignal, setCommunicateSignal] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', progress.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota issues
    }
  }, [progress]);

  const touchActivity = (patch: Partial<UserProgress> = {}) => {
    const today = todayISO();
    setProgress((prev) => {
      let nextStreak = prev.comfortStreak;
      if (prev.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        nextStreak = prev.lastActiveDate === yesterday ? prev.comfortStreak + 1 : 1;
      }
      return {
        ...prev,
        ...patch,
        lastActiveDate: today,
        comfortStreak: nextStreak,
      };
    });
  };

  const handleNavigate = (tab: TabId, pillar?: PillarId) => {
    if (pillar) setLibraryPillar(pillar);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartCommunicate = () => {
    primeSpeechSynthesis();
    setCommunicateSignal((s) => s + 1);
    setActiveTab('coach');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleHabit = (id: string) => {
    const exists = progress.checkedHabitsToday.includes(id);
    const next = exists
      ? progress.checkedHabitsToday.filter((h) => h !== id)
      : [...progress.checkedHabitsToday, id];
    touchActivity({ checkedHabitsToday: next });
  };

  const handleToggleSavePhrase = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedPhraseIds: prev.savedPhraseIds.includes(id)
        ? prev.savedPhraseIds.filter((x) => x !== id)
        : [...prev.savedPhraseIds, id],
    }));
  };

  const handleCompleteChallenge = (id: string) => {
    touchActivity({
      completedChallenges: progress.completedChallenges.includes(id)
        ? progress.completedChallenges
        : [...progress.completedChallenges, id],
    });
  };

  return (
    <div className="app-shell">
      {/* Sticky Header */}
      <header className="top-header">
        <div className="brand-wrap" onClick={() => handleNavigate('home')} style={{ cursor: 'pointer' }}>
          <div className="brand-mark">
            <span className="brand-bar" style={{ height: 10 }} />
            <span className="brand-bar" style={{ height: 18 }} />
            <span className="brand-bar" style={{ height: 22 }} />
            <span className="brand-bar" style={{ height: 14 }} />
          </div>
          <div>
            <div className="brand-title">NoorSpeak</div>
            <div className="brand-sub">Vikram Mentor · Voice &amp; Scale Studio</div>
          </div>
        </div>

        <div className="header-actions">
          <button className="icon-pill" onClick={() => setShowInstallModal(true)} title="Add to iOS Home Screen">
            <Smartphone size={14} color="var(--accent)" />
            <span className="xs">iOS App</span>
          </button>
          <button className="icon-pill" onClick={() => setShowSettingsModal(true)} title="Settings">
            <Settings size={15} />
          </button>
        </div>
      </header>

      {/* Main View */}
      <main className="main-content">
        {activeTab === 'home' && (
          <HomeDashboard
            progress={progress}
            onNavigate={handleNavigate}
            onStartCommunicate={handleStartCommunicate}
            onSelectMood={(mood) => touchActivity({ dailyMood: mood })}
            onToggleHabit={handleToggleHabit}
            onOpenInstallGuide={() => setShowInstallModal(true)}
          />
        )}

        {activeTab === 'coach' && (
          <CoachChat
            progress={progress}
            autoStartSignal={communicateSignal}
            onSessionTurn={() =>
              touchActivity({
                sessionsCompleted: progress.sessionsCompleted + 1,
                secondsSpoken: progress.secondsSpoken + 20,
              })
            }
          />
        )}

        {activeTab === 'studio' && (
          <VoiceCameraStudio
            progress={progress}
            onRecordSeconds={(sec) =>
              touchActivity({
                secondsSpoken: progress.secondsSpoken + sec,
                sessionsCompleted: progress.sessionsCompleted + 1,
              })
            }
            onUpdateCameraLevel={(lvl) =>
              touchActivity({ cameraComfortLevel: Math.max(progress.cameraComfortLevel, lvl) })
            }
          />
        )}

        {activeTab === 'labs' && (
          <CommunicationLabs
            progress={progress}
            onCompleteChallenge={handleCompleteChallenge}
          />
        )}

        {activeTab === 'library' && (
          <CurriculumLibrary
            progress={progress}
            activePillar={libraryPillar}
            onChangePillar={setLibraryPillar}
            onToggleSave={handleToggleSavePhrase}
          />
        )}
      </main>

      {/* Bottom iOS-Style Tab Bar */}
      <nav className="bottom-nav" aria-label="Main navigation">
        <div className="bottom-nav-inner">
          <button className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => handleNavigate('home')}>
            <Home size={19} />
            <span>Home</span>
          </button>
          <button className={`nav-item ${activeTab === 'coach' ? 'active' : ''}`} onClick={() => handleNavigate('coach')}>
            <MessageCircleHeart size={19} />
            <span>Vikram</span>
          </button>
          <button className={`nav-item ${activeTab === 'studio' ? 'active' : ''}`} onClick={() => handleNavigate('studio')}>
            <Mic size={19} />
            <span>Studio</span>
          </button>
          <button className={`nav-item ${activeTab === 'labs' ? 'active' : ''}`} onClick={() => handleNavigate('labs')}>
            <FlaskConical size={19} />
            <span>Labs</span>
          </button>
          <button className={`nav-item ${activeTab === 'library' ? 'active' : ''}`} onClick={() => handleNavigate('library')}>
            <BookOpen size={19} />
            <span>Playbook</span>
          </button>
        </div>
      </nav>

      {showInstallModal && <IOSInstallModal onClose={() => setShowInstallModal(false)} />}
      {showSettingsModal && (
        <SettingsModal
          progress={progress}
          onUpdate={(patch) => setProgress((prev) => ({ ...prev, ...patch }))}
          onResetProgress={() => setProgress(DEFAULT_PROGRESS)}
          onClose={() => setShowSettingsModal(false)}
        />
      )}
    </div>
  );
}
