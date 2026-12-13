import React, { useEffect, useState } from 'react';
import { KeyRound, Moon, RotateCcw, Sun, Volume2, X } from 'lucide-react';
import { UserProgress } from '../types';
import { getAvailableEnglishVoices, primeSpeechSynthesis, speakText, testGeminiConnection } from '../utils/speech';

interface SettingsModalProps {
  progress: UserProgress;
  onUpdate: (patch: Partial<UserProgress>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  progress,
  onUpdate,
  onResetProgress,
  onClose,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [apiKeyDraft, setApiKeyDraft] = useState(progress.geminiApiKey);
  const [keySavedFlash, setKeySavedFlash] = useState(false);
  const [testState, setTestState] = useState<{ status: 'idle' | 'testing' | 'ok' | 'fail'; message?: string }>({
    status: 'idle',
  });

  useEffect(() => {
    const load = () => setVoices(getAvailableEnglishVoices());
    load();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = load;
    }
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.18rem' }}>Studio Settings</h2>
          <button onClick={onClose} style={{ padding: 4, color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Theme */}
        <div className="card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="small" style={{ fontWeight: 700 }}>Studio Theme</div>
            <div className="xs muted">Warm Dark Studio or Soft Daylight Linen</div>
          </div>
          <button
            className="btn-secondary"
            onClick={() => onUpdate({ theme: progress.theme === 'dark' ? 'light' : 'dark' })}
          >
            {progress.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            {progress.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        {/* TTS Pace & Voice */}
        <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="small" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Volume2 size={15} /> Coach Voice Pace ({progress.ttsRate.toFixed(2)}x)
            </span>
            <button
              className="xs"
              style={{ color: 'var(--accent)', fontWeight: 700 }}
              onClick={() => {
                primeSpeechSynthesis();
                speakText("Hey brother! Take a breath, relax your shoulders, and let's talk calmly like old friends.", {
                  rate: progress.ttsRate,
                  voiceURI: progress.preferredVoiceURI,
                  geminiApiKey: progress.geminiApiKey,
                  geminiVoiceName: progress.geminiVoiceName,
                });
              }}
            >
              Test Voice
            </button>
          </div>
          <input
            type="range"
            min={0.78}
            max={1.2}
            step={0.02}
            value={progress.ttsRate}
            onChange={(e) => onUpdate({ ttsRate: Number(e.target.value) })}
            className="range-slider"
          />

          <div>
            <label className="xs muted" style={{ display: 'block', marginBottom: 4 }}>
              Human AI Voice Style (Active when Gemini Key is set):
            </label>
            <select
              value={progress.geminiVoiceName || 'Charon'}
              onChange={(e) =>
                onUpdate({
                  geminiVoiceName: e.target.value as UserProgress['geminiVoiceName'],
                })
              }
              className="card-soft"
              style={{ width: '100%', padding: '8px 10px', fontSize: '0.84rem' }}
            >
              <option value="Charon">Charon — Calm, Grounded Mentor</option>
              <option value="Fenrir">Fenrir — Passionate Founder Energy</option>
              <option value="Orus">Orus — Warm, Deep &amp; Steady</option>
              <option value="Puck">Puck — Friendly &amp; Conversational</option>
              <option value="Kore">Kore — Soft &amp; Encouraging</option>
            </select>
          </div>

          {voices.length > 0 && (
            <div>
              <label className="xs muted" style={{ display: 'block', marginBottom: 4 }}>
                Fallback Device Voice (Used offline):
              </label>
              <select
                value={progress.preferredVoiceURI}
                onChange={(e) => onUpdate({ preferredVoiceURI: e.target.value })}
                className="card-soft"
                style={{ width: '100%', padding: '8px 10px', fontSize: '0.84rem' }}
              >
                <option value="">Auto (Warmest Available)</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Optional Gemini Live AI Key */}
        <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="small" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <KeyRound size={15} color="var(--sage)" /> Optional Gemini API Key (Live Unlimited AI)
          </div>
          <p className="xs muted">
            The app works 100% free out of the box with its built-in Smart Mentor Engine. Adding your personal Gemini API key unlocks open-ended generative conversations with Vikram — stored only on your device.
          </p>
          <input
            type="password"
            value={apiKeyDraft}
            onChange={(e) => setApiKeyDraft(e.target.value)}
            placeholder="Paste AIza... key (optional)"
            className="card-soft"
            style={{ width: '100%', padding: '8px 10px', fontSize: '0.84rem' }}
          />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '0.8rem' }}
              onClick={() => {
                onUpdate({ geminiApiKey: apiKeyDraft.trim() });
                setKeySavedFlash(true);
                setTimeout(() => setKeySavedFlash(false), 2000);
              }}
            >
              {keySavedFlash ? 'Saved Locally ✓' : 'Save API Key Locally'}
            </button>
            <button
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '0.8rem' }}
              disabled={testState.status === 'testing'}
              onClick={async () => {
                const trimmed = apiKeyDraft.trim();
                onUpdate({ geminiApiKey: trimmed });
                setTestState({ status: 'testing' });
                const res = await testGeminiConnection(trimmed);
                if (res.ok) {
                  setTestState({ status: 'ok', message: `Connected ✓ (${res.model})` });
                } else {
                  setTestState({ status: 'fail', message: res.error || 'Connection failed' });
                }
              }}
            >
              {testState.status === 'testing' ? 'Testing...' : 'Test Gemini Key'}
            </button>
          </div>
          {testState.status === 'ok' && (
            <p className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>{testState.message}</p>
          )}
          {testState.status === 'fail' && (
            <p className="xs" style={{ color: 'var(--rose)', fontWeight: 600 }}>{testState.message}</p>
          )}
        </div>

        {/* Reset */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <button
            className="btn-secondary"
            style={{ color: 'var(--rose)', fontSize: '0.8rem' }}
            onClick={() => {
              onResetProgress();
              onClose();
            }}
          >
            <RotateCcw size={14} /> Reset Progress
          </button>
          <button className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
