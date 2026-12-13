import React from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  Flame,
  HeartHandshake,
  Languages,
  MessageCircleHeart,
  Mic,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Sun,
  TrendingUp,
  Video,
  Waves,
} from 'lucide-react';
import { DESENSITIZATION_LADDER, HABIT_PLAYBOOK, PILLARS } from '../data/curriculum';
import { PillarId, TabId, UserProgress } from '../types';

interface HomeDashboardProps {
  progress: UserProgress;
  onNavigate: (tab: TabId, pillar?: PillarId) => void;
  onStartCommunicate: () => void;
  onSelectMood: (mood: string) => void;
  onToggleHabit: (id: string) => void;
  onOpenInstallGuide: () => void;
}

const MOODS = [
  { id: 'shy', label: 'Nervous / Shy', note: 'Zero pressure: start with 30s breathing & Voice Mirror.' },
  { id: 'hungry', label: 'Hungry to Build', note: 'Talk to Vikram about business, negotiation & smart leverage!' },
  { id: 'curious', label: 'Ready to Learn', note: 'Explore World Street-Smarts & Humility labs today.' },
  { id: 'playful', label: 'Camera Ready', note: 'Jump into Blurred Camera Studio for a 15s Reel take!' },
];

function PillarIcon({ name, color }: { name: string; color: string }) {
  const props = { size: 18, color };
  switch (name) {
    case 'Sun':
      return <Sun {...props} />;
    case 'Waves':
      return <Waves {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'HeartHandshake':
      return <HeartHandshake {...props} />;
    case 'Briefcase':
      return <Briefcase {...props} />;
    case 'ShieldAlert':
      return <ShieldAlert {...props} />;
    case 'TrendingUp':
      return <TrendingUp {...props} />;
    case 'Languages':
      return <Languages {...props} />;
    case 'Video':
      return <Video {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  progress,
  onNavigate,
  onStartCommunicate,
  onSelectMood,
  onToggleHabit,
  onOpenInstallGuide,
}) => {
  const activeMood = MOODS.find((m) => m.id === progress.dailyMood) || MOODS[0];
  const currentLadder =
    DESENSITIZATION_LADDER.find((l) => l.level === progress.cameraComfortLevel) ||
    DESENSITIZATION_LADDER[0];

  const minutesSpoken = progress.secondsSpoken > 0 ? Math.max(1, Math.round(progress.secondsSpoken / 60)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Hero Mentor Card */}
      <section className="hero-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <span className="badge">
            <Sparkles size={13} /> Mentor: Vikram (Zero-to-Scale Founder)
          </span>
          <button className="icon-pill accent" onClick={onOpenInstallGuide}>
            <Smartphone size={14} /> Add to iPhone
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
          <img
            src="./vikram-mentor.jpg"
            alt="Vikram Mentor"
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              border: '2px solid rgba(232, 157, 108, 0.55)',
              flexShrink: 0,
            }}
          />
          <div>
            <h1 style={{ fontSize: '1.42rem', lineHeight: 1.2 }}>
              Sit across from Vikram &amp; talk live.
            </h1>
          </div>
        </div>
        <p className="muted small" style={{ marginTop: 8, maxWidth: '64ch' }}>
          Overcome voice &amp; camera fear, master warm humble English, keep conversations flowing,
          negotiate &amp; sell without begging, spot the cunningness of the world, and build millionaire habits.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
          <button className="btn-primary" onClick={onStartCommunicate}>
            <MessageCircleHeart size={17} /> Communicate Live
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('studio')}>
            <Mic size={16} /> Voice &amp; Reel Studio
          </button>
        </div>
      </section>

      {/* Progress Stats */}
      <section className="stats-grid">
        <div className="stat-tile">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accent)' }}>
            <Flame size={15} />
            <span className="xs" style={{ fontWeight: 700 }}>STREAK</span>
          </div>
          <div className="stat-val">{progress.comfortStreak}d</div>
          <div className="stat-label">Daily compounding</div>
        </div>
        <div className="stat-tile">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--sage)' }}>
            <Mic size={15} />
            <span className="xs" style={{ fontWeight: 700 }}>SPOKEN</span>
          </div>
          <div className="stat-val">{minutesSpoken}m</div>
          <div className="stat-label">{progress.sessionsCompleted} mentor reps</div>
        </div>
        <div className="stat-tile">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--sky)' }}>
            <Video size={15} />
            <span className="xs" style={{ fontWeight: 700 }}>CAMERA</span>
          </div>
          <div className="stat-val">Lvl {progress.cameraComfortLevel}/5</div>
          <div className="stat-label">{currentLadder.title}</div>
        </div>
      </section>

      {/* Mood Check-in */}
      <section className="card">
        <h2 style={{ fontSize: '1.08rem' }}>How are you showing up today?</h2>
        <p className="xs muted" style={{ marginTop: 2 }}>
          Aaj ka mood select karo — app aapke energy ke hisaab se guide karega:
        </p>
        <div className="chip-row" style={{ marginTop: 12 }}>
          {MOODS.map((m) => (
            <button
              key={m.id}
              className={`chip ${progress.dailyMood === m.id ? 'active' : ''}`}
              onClick={() => onSelectMood(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="card-soft" style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <p className="small" style={{ color: 'var(--sage)' }}>{activeMood.note}</p>
          <button
            className="btn-secondary"
            style={{ flexShrink: 0, padding: '7px 11px', fontSize: '0.78rem' }}
            onClick={() =>
              onNavigate(
                progress.dailyMood === 'playful'
                  ? 'studio'
                  : progress.dailyMood === 'hungry'
                    ? 'coach'
                    : 'labs'
              )
            }
          >
            Go <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* Daily Millionaire & Confidence Operating System */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.08rem' }}>Daily Builder &amp; Millionaire Habits</h2>
            <p className="xs muted">Tap each habit as you complete it today:</p>
          </div>
          <span className="badge sage">
            {progress.checkedHabitsToday.length}/{HABIT_PLAYBOOK.length} Done
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {HABIT_PLAYBOOK.map((h) => {
            const done = progress.checkedHabitsToday.includes(h.id);
            return (
              <button
                key={h.id}
                className="card-soft"
                style={{
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  borderColor: done ? 'rgba(134, 184, 154, 0.45)' : undefined,
                }}
                onClick={() => onToggleHabit(h.id)}
              >
                {done ? (
                  <CheckCircle2 size={18} color="var(--sage)" style={{ marginTop: 2, flexShrink: 0 }} />
                ) : (
                  <Circle size={18} color="var(--text-dim)" style={{ marginTop: 2, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <span className="small" style={{ fontWeight: 700, textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.72 : 1 }}>
                      {h.title}
                    </span>
                    <span className="xs" style={{ color: 'var(--accent)', fontWeight: 600 }}>{h.category}</span>
                  </div>
                  <div className="xs muted" style={{ marginTop: 2 }}>{h.actionToday}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 9 Mastery Pillars */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <h2 style={{ fontSize: '1.18rem' }}>Your 9 Mastery Pillars</h2>
          <button className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }} onClick={() => onNavigate('library')}>
            Open Full Playbook →
          </button>
        </div>

        <div className="pillars-grid">
          {PILLARS.map((pillar) => (
            <button
              key={pillar.id}
              className="card"
              style={{
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                padding: 16,
              }}
              onClick={() =>
                pillar.id === 'camera-reels'
                  ? onNavigate('studio')
                  : onNavigate('library', pillar.id)
              }
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    background: `${pillar.accentColor}22`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <PillarIcon name={pillar.iconName} color={pillar.accentColor} />
                </div>
                <ArrowRight size={15} className="muted" />
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{pillar.title}</div>
              <div className="xs" style={{ color: pillar.accentColor, fontWeight: 600 }}>
                {pillar.hinglishSubtitle}
              </div>
              <p className="xs muted" style={{ lineHeight: 1.45 }}>
                {pillar.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

