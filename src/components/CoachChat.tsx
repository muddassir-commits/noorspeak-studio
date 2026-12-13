import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Lightbulb,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS } from '../data/roleplays';
import { ChatMessage, RoleplayScenario, UserProgress } from '../types';
import {
  generateCoachReply,
  isSpeechRecognitionSupported,
  primeSpeechSynthesis,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
} from '../utils/speech';

interface CoachChatProps {
  progress: UserProgress;
  onSessionTurn: () => void;
}

type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking';

export const CoachChat: React.FC<CoachChatProps> = ({ progress, onSessionTurn }) => {
  const [scenario, setScenario] = useState<RoleplayScenario>(ROLEPLAY_SCENARIOS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'partner',
      text: ROLEPLAY_SCENARIOS[0].openingLine,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [voiceToVoice, setVoiceToVoice] = useState(true);
  const [handsFreeLoop, setHandsFreeLoop] = useState(false);
  const [speakCorrectionFirst, setSpeakCorrectionFirst] = useState(true);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('idle');
  const [liveSpeechDraft, setLiveSpeechDraft] = useState('');
  const [micNote, setMicNote] = useState<string | null>(null);
  const [aiStatusNote, setAiStatusNote] = useState<{
    source: 'gemini' | 'local';
    modelUsed?: string;
    geminiError?: string;
  } | null>(null);

  const srRef = useRef<{ stop: () => void } | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  const scenarioRef = useRef<RoleplayScenario>(scenario);
  const handsFreeRef = useRef(handsFreeLoop);
  const voiceToVoiceRef = useRef(voiceToVoice);
  const speakCorrectionRef = useRef(speakCorrectionFirst);
  const voiceTurnHandledRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    scenarioRef.current = scenario;
  }, [scenario]);

  useEffect(() => {
    handsFreeRef.current = handsFreeLoop;
  }, [handsFreeLoop]);

  useEffect(() => {
    voiceToVoiceRef.current = voiceToVoice;
  }, [voiceToVoice]);

  useEffect(() => {
    speakCorrectionRef.current = speakCorrectionFirst;
  }, [speakCorrectionFirst]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, voicePhase]);

  useEffect(() => {
    return () => {
      srRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const switchScenario = (next: RoleplayScenario) => {
    srRef.current?.stop();
    stopSpeaking();
    setVoicePhase('idle');
    setHandsFreeLoop(false);
    setLiveSpeechDraft('');
    setScenario(next);
    setInput('');
    setMicNote(null);
    setMessages([
      {
        id: `init-${next.id}`,
        sender: 'partner',
        text: next.openingLine,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleSend = async (customText?: string, fromVoiceTurn = false) => {
    const text = (customText ?? input).trim();
    if (!text || voicePhase === 'thinking') return;

    primeSpeechSynthesis();
    srRef.current?.stop();
    if (!customText) setInput('');
    setLiveSpeechDraft('');

    const userMsgId = `u-${Date.now()}`;
    const pendingUserMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };

    const updatedHistory = [...messagesRef.current, pendingUserMsg];
    setMessages(updatedHistory);
    setVoicePhase('thinking');

    const activeScenario = scenarioRef.current;
    const reply = await generateCoachReply({
      userText: text,
      scenario: activeScenario,
      history: updatedHistory,
      geminiApiKey: progress.geminiApiKey,
    });
    setAiStatusNote({
      source: reply.source,
      modelUsed: reply.modelUsed,
      geminiError: reply.geminiError,
    });

    setMessages((prev) => {
      const withCoaching = prev.map((m) =>
        m.id === userMsgId ? { ...m, coaching: reply.coaching } : m
      );
      return [
        ...withCoaching,
        {
          id: `p-${Date.now()}`,
          sender: 'partner',
          text: reply.partnerReply,
          timestamp: Date.now(),
        },
      ];
    });

    onSessionTurn();

    if (voiceToVoiceRef.current || fromVoiceTurn) {
      let spokenScript = reply.partnerReply;
      if (speakCorrectionRef.current && reply.coaching.upgradedVersion) {
        const cleanUpgrade = reply.coaching.upgradedVersion.replace(/[.!?]+$/, '');
        if (reply.coaching.hasCorrection) {
          spokenScript = `Quick polish: try saying, ${cleanUpgrade}. And here is my reply: ${reply.partnerReply}`;
        } else {
          spokenScript = `Clean English! ${reply.partnerReply}`;
        }
      }

      setVoicePhase('speaking');
      speakText(spokenScript, {
        rate: progress.ttsRate,
        voiceURI: progress.preferredVoiceURI,
        onEnd: () => {
          setVoicePhase('idle');
          if (handsFreeRef.current) {
            window.setTimeout(() => {
              if (handsFreeRef.current) {
                startVoiceTurn();
              }
            }, 450);
          }
        },
      });
    } else {
      setVoicePhase('idle');
    }
  };

  const startVoiceTurn = () => {
    setMicNote(null);
    primeSpeechSynthesis();
    stopSpeaking();

    if (!isSpeechRecognitionSupported()) {
      setMicNote('Voice-to-Voice speech input works in Safari/Chrome. You can type below anytime and still hear replies aloud!');
      setHandsFreeLoop(false);
      return;
    }

    setLiveSpeechDraft('');
    voiceTurnHandledRef.current = false;
    setVoicePhase('listening');

    const submitVoiceOnce = (transcript: string) => {
      if (voiceTurnHandledRef.current) return;
      voiceTurnHandledRef.current = true;
      if (transcript.trim()) {
        handleSend(transcript, true);
      } else {
        setVoicePhase('idle');
      }
    };

    const handle = startSpeechRecognition({
      continuous: false,
      onResult: (transcript) => {
        setLiveSpeechDraft(transcript);
        setInput(transcript);
      },
      onComplete: (finalTranscript) => {
        submitVoiceOnce(finalTranscript);
      },
      onError: (msg) => {
        voiceTurnHandledRef.current = true;
        setMicNote(msg);
        setVoicePhase('idle');
        setHandsFreeLoop(false);
      },
      onEnd: () => {
        setVoicePhase((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });

    if (!handle) {
      setVoicePhase('idle');
      setHandsFreeLoop(false);
      return;
    }
    srRef.current = handle;
  };

  const handleVoiceOrbClick = () => {
    if (voicePhase === 'listening') {
      srRef.current?.stop();
      if (!voiceTurnHandledRef.current) {
        voiceTurnHandledRef.current = true;
        if (liveSpeechDraft.trim()) {
          handleSend(liveSpeechDraft, true);
        } else {
          setVoicePhase('idle');
        }
      }
      return;
    }
    if (voicePhase === 'speaking') {
      stopSpeaking();
      setHandsFreeLoop(false);
      setVoicePhase('idle');
      return;
    }
    if (voicePhase === 'thinking') return;
    startVoiceTurn();
  };

  const toggleHandsFreeCall = () => {
    if (handsFreeLoop) {
      setHandsFreeLoop(false);
      srRef.current?.stop();
      stopSpeaking();
      setVoicePhase('idle');
    } else {
      setVoiceToVoice(true);
      setHandsFreeLoop(true);
      startVoiceTurn();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Scenario Selector */}
      <div className="chip-row">
        {ROLEPLAY_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            className={`chip ${scenario.id === sc.id ? 'active' : ''}`}
            onClick={() => switchScenario(sc)}
          >
            {sc.title}
          </button>
        ))}
      </div>

      {/* Scenario Brief Card */}
      <section className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span className="badge">{scenario.difficulty}</span>
            <span className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>
              {aiStatusNote?.source === 'gemini'
                ? `Gemini Live (${aiStatusNote.modelUsed})`
                : progress.geminiApiKey
                ? 'Gemini Live Configured'
                : 'Smart Mentor Engine Ready'}
            </span>
          </div>
          <button
            className="btn-secondary"
            style={{ padding: '5px 10px', fontSize: '0.75rem' }}
            onClick={() => switchScenario(scenario)}
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>

        <div style={{ fontWeight: 700, fontSize: '1rem' }}>
          {scenario.partnerName} <span className="xs muted">— {scenario.partnerRole}</span>
        </div>
        <div className="xs" style={{ color: 'var(--accent)' }}>{scenario.hinglishTag}</div>
        <div className="xs muted">Mission: {scenario.goal}</div>
        {aiStatusNote?.geminiError && (
          <div className="xs" style={{ color: 'var(--rose)', marginTop: 2 }}>
            Gemini key fallback note: {aiStatusNote.geminiError} (used built-in mentor so you can keep practicing)
          </div>
        )}
      </section>

      {/* Voice-to-Voice Live Console */}
      <section className="voice-call-console">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div className="small" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <PhoneCall size={15} color="var(--sage)" /> Voice-to-Voice Practice
            </div>
            <div className="xs muted">
              Speak naturally — Vikram fixes your phrasing and replies out loud!
            </div>
          </div>

          <button
            className="btn-secondary"
            style={{ padding: '6px 10px', fontSize: '0.76rem' }}
            onClick={() => {
              const next = !voiceToVoice;
              setVoiceToVoice(next);
              if (!next) {
                stopSpeaking();
                setHandsFreeLoop(false);
              }
            }}
          >
            {voiceToVoice ? <Volume2 size={14} color="var(--sage)" /> : <VolumeX size={14} />}
            {voiceToVoice ? 'Voice Reply: ON' : 'Voice Reply: OFF'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            className={`voice-orb-btn ${voicePhase === 'listening' ? 'listening' : voicePhase === 'speaking' ? 'speaking' : ''}`}
            style={{ flex: 1, minWidth: 200 }}
            onClick={handleVoiceOrbClick}
            disabled={voicePhase === 'thinking'}
          >
            {voicePhase === 'listening' ? (
              <>
                <MicOff size={18} /> Listening... Tap to Send
              </>
            ) : voicePhase === 'thinking' ? (
              <>Polishing &amp; thinking...</>
            ) : voicePhase === 'speaking' ? (
              <>
                <VolumeX size={18} /> Vikram Speaking (Tap to Stop)
              </>
            ) : (
              <>
                <Mic size={18} /> Tap &amp; Speak (Voice-to-Voice)
              </>
            )}
          </button>

          <button
            className="btn-secondary"
            style={
              handsFreeLoop
                ? { background: 'var(--sage-soft)', borderColor: 'var(--sage)', color: 'var(--sage)' }
                : undefined
            }
            onClick={toggleHandsFreeCall}
          >
            {handsFreeLoop ? <PhoneOff size={15} /> : <PhoneCall size={15} />}
            {handsFreeLoop ? 'End Call Loop' : 'Hands-Free Loop'}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <label className="xs muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={speakCorrectionFirst}
              onChange={(e) => setSpeakCorrectionFirst(e.target.checked)}
              style={{ accentColor: 'var(--accent)' }}
            />
            Speak grammar/tone polish before replying (“Quick polish: try saying...”)
          </label>
        </div>

        {liveSpeechDraft && voicePhase === 'listening' && (
          <div className="card-soft" style={{ padding: '8px 12px' }}>
            <span className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>Hearing: </span>
            <span className="small">“{liveSpeechDraft}”</span>
          </div>
        )}
      </section>

      {/* Conversation Thread */}
      <section className="chat-list">
        {messages.map((msg) => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column' }}>
            <div className={`chat-bubble ${msg.sender}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <span className="xs" style={{ fontWeight: 700, color: msg.sender === 'partner' ? 'var(--accent)' : 'var(--sage)' }}>
                  {msg.sender === 'partner' ? scenario.partnerName : 'You'}
                </span>
                <button
                  className="xs muted"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  onClick={() => {
                    primeSpeechSynthesis();
                    speakText(msg.text, { rate: progress.ttsRate, voiceURI: progress.preferredVoiceURI });
                  }}
                >
                  <Volume2 size={14} /> Listen
                </button>
              </div>
              <p style={{ lineHeight: 1.55 }}>{msg.text}</p>
            </div>

            {msg.coaching && (
              <div className="coaching-drawer">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span style={{ fontWeight: 700, color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Bot size={14} /> Vikram’s Live Breakdown
                  </span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {msg.coaching.hasCorrection && msg.coaching.correctionSummary && (
                      <span className="badge">{msg.coaching.correctionSummary}</span>
                    )}
                    <span className="badge sage">Impact {msg.coaching.warmthScore}/100</span>
                  </div>
                </div>

                <p className="xs muted">{msg.coaching.humilityNote}</p>

                <div className="card-soft" style={{ padding: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                      Corrected &amp; Elite Phrasing:
                    </span>
                    <button
                      className="xs"
                      style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}
                      onClick={() => {
                        primeSpeechSynthesis();
                        speakText(msg.coaching!.upgradedVersion, { rate: 0.9, voiceURI: progress.preferredVoiceURI });
                      }}
                    >
                      <Volume2 size={13} /> Hear it
                    </button>
                  </div>
                  <p className="small" style={{ marginTop: 4, fontWeight: 600 }}>
                    “{msg.coaching.upgradedVersion}”
                  </p>
                </div>

                <div className="xs" style={{ color: 'var(--sky)' }}>
                  <strong>Next Power Move:</strong> {msg.coaching.keepGoingHook}
                </div>
                <div className="xs" style={{ color: 'var(--gold)' }}>
                  <strong>Hinglish Mentor Note:</strong> {msg.coaching.hinglishEncouragement}
                </div>
              </div>
            )}
          </div>
        ))}

        {voicePhase === 'thinking' && (
          <div className="chat-bubble partner">
            <span className="xs muted">{scenario.partnerName} is polishing &amp; replying...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </section>

      {/* Starter Ideas */}
      <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="xs" style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--gold)', fontWeight: 700 }}>
          <Lightbulb size={14} /> Tip: {scenario.openingHinglishHint}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {scenario.suggestedReplies.map((sug, i) => (
            <button
              key={i}
              className="card-soft"
              style={{
                textAlign: 'left',
                padding: '9px 12px',
                fontSize: '0.82rem',
                borderStyle: 'dashed',
              }}
              onClick={() => setInput(sug)}
            >
              <Sparkles size={12} color="var(--accent)" style={{ marginRight: 6, verticalAlign: 'middle' }} />
              {sug}
            </button>
          ))}
        </div>
      </div>

      {/* Text Fallback Input Dock */}
      <div className="input-dock">
        {micNote && <p className="xs" style={{ color: 'var(--accent)' }}>{micNote}</p>}
        <textarea
          rows={2}
          className="text-input"
          placeholder="Or type here in English / Hinglish (Vikram will polish & reply aloud)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <button
            className="btn-secondary"
            onClick={() => {
              primeSpeechSynthesis();
              speakText(scenario.openingLine, { rate: progress.ttsRate, voiceURI: progress.preferredVoiceURI });
            }}
          >
            <Volume2 size={15} /> Replay Prompt
          </button>

          <button className="btn-primary" onClick={() => handleSend()} disabled={!input.trim() || voicePhase === 'thinking'}>
            <Send size={15} /> Send &amp; Hear Reply
          </button>
        </div>
      </div>
    </div>
  );
};
