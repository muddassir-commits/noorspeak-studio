import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Search, TrendingUp, Volume2 } from 'lucide-react';
import { HABIT_PLAYBOOK, PHRASE_CARDS, PILLARS } from '../data/curriculum';
import { PillarId, UserProgress } from '../types';
import { speakText } from '../utils/speech';

interface CurriculumLibraryProps {
  progress: UserProgress;
  activePillar: PillarId | 'all' | 'saved';
  onChangePillar: (p: PillarId | 'all' | 'saved') => void;
  onToggleSave: (id: string) => void;
}

export const CurriculumLibrary: React.FC<CurriculumLibraryProps> = ({
  progress,
  activePillar,
  onChangePillar,
  onToggleSave,
}) => {
  const [query, setQuery] = useState('');

  const filteredPhrases = useMemo(() => {
    return PHRASE_CARDS.filter((card) => {
      if (activePillar === 'saved' && !progress.savedPhraseIds.includes(card.id)) return false;
      if (activePillar !== 'all' && activePillar !== 'saved' && card.pillar !== activePillar) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        card.situation.toLowerCase().includes(q) ||
        card.warmAndNatural.toLowerCase().includes(q) ||
        card.hinglishWhy.toLowerCase().includes(q) ||
        card.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activePillar, progress.savedPhraseIds, query]);

  const currentPillarMeta = PILLARS.find((p) => p.id === activePillar);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Search Bar */}
      <div className="card-soft" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px' }}>
        <Search size={16} className="muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search greetings, negotiation, humility, Hinglish, leverage..."
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            width: '100%',
            fontSize: '0.9rem',
          }}
        />
      </div>

      {/* Pillar Chips */}
      <div className="chip-row">
        <button className={`chip ${activePillar === 'all' ? 'active' : ''}`} onClick={() => onChangePillar('all')}>
          All Playbooks
        </button>
        <button className={`chip ${activePillar === 'saved' ? 'active' : ''}`} onClick={() => onChangePillar('saved')}>
          Saved ({progress.savedPhraseIds.length})
        </button>
        {PILLARS.map((p) => (
          <button
            key={p.id}
            className={`chip ${activePillar === p.id ? 'active' : ''}`}
            onClick={() => onChangePillar(p.id)}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* Pillar Core Rule */}
      {currentPillarMeta && (
        <section className="card" style={{ borderColor: `${currentPillarMeta.accentColor}55` }}>
          <div className="xs" style={{ color: currentPillarMeta.accentColor, fontWeight: 700 }}>
            {currentPillarMeta.hinglishSubtitle}
          </div>
          <h2 style={{ fontSize: '1.12rem', marginTop: 4 }}>{currentPillarMeta.title}</h2>
          <p className="xs muted" style={{ marginTop: 4 }}>{currentPillarMeta.description}</p>
          <div className="card-soft" style={{ marginTop: 10 }}>
            <span className="xs" style={{ fontWeight: 700, color: currentPillarMeta.accentColor }}>
              Vikram’s Golden Rule:
            </span>{' '}
            <span className="xs">{currentPillarMeta.coreRule}</span>
          </div>
        </section>
      )}

      {/* Wealth, Habits & Smart Loopholes Section when viewing wealth-habits or all */}
      {(activePillar === 'wealth-habits' || activePillar === 'all') && !query.trim() && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={18} color="var(--sage)" />
            <h3 style={{ fontSize: '1.05rem' }}>Millionaire Mindset, Finance &amp; Legal Leverage</h3>
          </div>
          {HABIT_PLAYBOOK.map((hb) => (
            <div key={hb.id} className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{hb.title}</span>
                <span className="badge sage">{hb.category}</span>
              </div>
              <div className="xs" style={{ color: 'var(--gold)', fontWeight: 600 }}>{hb.hinglishHook}</div>
              <div className="compare-box" style={{ marginTop: 4 }}>
                <div className="compare-avoid">
                  <div className="xs" style={{ color: 'var(--rose)', fontWeight: 700 }}>Middle-Class Trap:</div>
                  <div className="xs" style={{ marginTop: 2 }}>{hb.middleClassTrap}</div>
                </div>
                <div className="compare-warm">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>Millionaire / Builder Shift:</span>
                    <button
                      className="xs"
                      style={{ color: 'var(--sage)', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}
                      onClick={() =>
                        speakText(hb.millionaireShift, {
                          rate: progress.ttsRate,
                          voiceURI: progress.preferredVoiceURI,
                          geminiApiKey: progress.geminiApiKey,
                          geminiVoiceName: progress.geminiVoiceName,
                        })
                      }
                    >
                      <Volume2 size={13} /> Hear
                    </button>
                  </div>
                  <div className="xs" style={{ marginTop: 2 }}>{hb.millionaireShift}</div>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Phrase Cards */}
      {filteredPhrases.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <p className="muted small">No saved or matching cards yet. Tap the bookmark icon on any phrase to save it here!</p>
        </div>
      ) : (
        filteredPhrases.map((card) => {
          const isSaved = progress.savedPhraseIds.includes(card.id);
          return (
            <section key={card.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <span className="xs muted">{card.situation}</span>
                </div>
                <button
                  onClick={() => onToggleSave(card.id)}
                  title={isSaved ? 'Remove bookmark' : 'Save to Phrasebook'}
                  style={{ color: isSaved ? 'var(--accent)' : 'var(--text-dim)', padding: 4 }}
                >
                  {isSaved ? <BookmarkCheck size={19} /> : <Bookmark size={19} />}
                </button>
              </div>

              <div className="compare-box" style={{ marginTop: 0 }}>
                <div className="compare-avoid">
                  <div className="xs" style={{ color: 'var(--rose)', fontWeight: 700 }}>Avoid (Dry / Weak / Harsh):</div>
                  <p className="small" style={{ marginTop: 4 }}>“{card.harshOrDry}”</p>
                </div>
                <div className="compare-warm">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>Elite Warm &amp; Humble:</span>
                    <button
                      className="xs"
                      style={{ color: 'var(--sage)', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}
                      onClick={() =>
                        speakText(card.warmAndNatural, {
                          rate: progress.ttsRate,
                          voiceURI: progress.preferredVoiceURI,
                          geminiApiKey: progress.geminiApiKey,
                          geminiVoiceName: progress.geminiVoiceName,
                        })
                      }
                    >
                      <Volume2 size={14} /> Hear
                    </button>
                  </div>
                  <p className="small" style={{ marginTop: 4, fontWeight: 600 }}>“{card.warmAndNatural}”</p>
                </div>
              </div>

              <div className="card-soft">
                <div className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  Voice Cadence (* = stress, / = pause):
                </div>
                <div className="xs" style={{ marginTop: 3 }}>{card.spokenGuide}</div>
              </div>

              <div className="xs" style={{ color: 'var(--gold)' }}>
                <strong>Hinglish Breakdown:</strong> {card.hinglishWhy}
              </div>
              <div className="xs muted">
                <strong>Delivery Tip:</strong> {card.followUpTip}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
};
