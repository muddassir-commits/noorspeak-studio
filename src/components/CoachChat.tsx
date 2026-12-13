import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Camera,
  CameraOff,
  Lightbulb,
  MessageSquareText,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  UserCheck,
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
  autoStartSignal?: number;
}

type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking';

export const CoachChat: React.FC<CoachChatProps> = ({
  progress,
  onSessionTurn,
  autoStartSignal = 0,
}) => {
  const [viewMode, setViewMode] = useState<'face' | 'chat'>('face');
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
  const [handsFreeLoop, setHandsFreeLoop] = useState(true);
  const [speakCorrectionFirst, setSpeakCorrectionFirst] = useState(true);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('idle');
  const [liveSpeechDraft, setLiveSpeechDraft] = useState('');
  const [micNote, setMicNote] = useState<string | null>(null);
  const [aiStatusNote, setAiStatusNote] = useState<{
    source: 'gemini' | 'local';
    modelUsed?: string;
    geminiError?: string;
  } | null>(null);

  // Face-to-Face optional self camera PiP
  const [selfCamOn, setSelfCamOn] = useState(false);
  const [selfCamBlur, setSelfCamBlur] = useState(8);
  const selfVideoRef = useRef<HTMLVideoElement | null>(null);
  const selfStreamRef = useRef<MediaStream | null>(null);

  const srRef = useRef<{ stop: () => void } | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  const scenarioRef = useRef<RoleplayScenario>(scenario);
  const handsFreeRef = useRef(handsFreeLoop);
  const voiceToVoiceRef = useRef(voiceToVoice);
  const speakCorrectionRef = useRef(speakCorrectionFirst);
  const voiceTurnHandledRef = useRef(false);
  const lastAutoSignalRef = useRef(0);
  const prevMsgLenRef = useRef(messages.length);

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
    if (viewMode === 'chat' && messages.length > prevMsgLenRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgLenRef.current = messages.length;
  }, [messages.length, viewMode]);

  useEffect(() => {
    return () => {
      srRef.current?.stop();
      stopSpeaking();
      stopSelfCam();
    };
  }, []);

  // Triggered when user clicks one-click "Communicate" CTA
  useEffect(() => {
    if (autoStartSignal > 0 && autoStartSignal !== lastAutoSignalRef.current) {
      lastAutoSignalRef.current = autoStartSignal;
      setViewMode('face');
      startFaceToFaceCall();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartSignal]);

  const stopSelfCam = () => {
    selfStreamRef.current?.getTracks().forEach((t) => t.stop());
    selfStreamRef.current = null;
    setSelfCamOn(false);
  };

  const toggleSelfCam = async () => {
    if (selfCamOn) {
      stopSelfCam();
      return;
    }
    setMicNote(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicNote('Camera preview requires Safari/Chrome over HTTPS.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      selfStreamRef.current = stream;
      setSelfCamOn(true);
      window.setTimeout(() => {
        if (selfVideoRef.current) {
          selfVideoRef.current.srcObject = stream;
          selfVideoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setMicNote('Camera permission was blocked. You can still talk smoothly with audio only!');
    }
  };

  const switchScenario = (next: RoleplayScenario) => {
    srRef.current?.stop();
    stopSpeaking();
    setVoicePhase('idle');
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

  const startFaceToFaceCall = () => {
    setMicNote(null);
    primeSpeechSynthesis();
    srRef.current?.stop();
    stopSpeaking();
    setVoiceToVoice(true);
    setHandsFreeLoop(true);
    handsFreeRef.current = true;
    voiceToVoiceRef.current = true;

    const latestPartner = [...messagesRef.current].reverse().find((m) => m.sender === 'partner');
    const greetingLine = latestPartner?.text || scenarioRef.current.openingLine;

    setVoicePhase('speaking');
    speakText(greetingLine, {
      rate: progress.ttsRate,
      voiceURI: progress.preferredVoiceURI,
      onEnd: () => {
        setVoicePhase('idle');
        if (handsFreeRef.current) {
          window.setTimeout(() => {
            if (handsFreeRef.current) startVoiceTurn();
          }, 350);
        }
      },
    });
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
            }, 420);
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
      setMicNote('Voice input requires Safari or Chrome. Type below anytime and Vikram will still speak back to you!');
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
      startVoiceTurn();
      return;
    }
    if (voicePhase === 'thinking') return;
    startVoiceTurn();
  };

  const endLiveSession = () => {
    setHandsFreeLoop(false);
    handsFreeRef.current = false;
    srRef.current?.stop();
    stopSpeaking();
    setVoicePhase('idle');
  };

  const latestPartnerMsg = [...messages].reverse().find((m) => m.sender === 'partner');
  const latestUserWithCoach = [...messages].reverse().find((m) => m.sender === 'user' && m.coaching);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* View Switcher + Scenario Selector */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className={`chip ${viewMode === 'face' ? 'active' : ''}`}
          style={{ flex: 1, padding: '9px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          onClick={() => setViewMode('face')}
        >
          <UserCheck size={15} /> Face-to-Face Call
        </button>
        <button
          className={`chip ${viewMode === 'chat' ? 'active' : ''}`}
          style={{ flex: 1, padding: '9px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          onClick={() => setViewMode('chat')}
        >
          <MessageSquareText size={15} /> Chat &amp; Notes ({messages.length})
        </button>
      </div>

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

      {/* Mode Status Strip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span className="badge">{scenario.difficulty}</span>
          <span className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>
            {aiStatusNote?.source === 'gemini'
              ? `Gemini Live (${aiStatusNote.modelUsed})`
              : progress.geminiApiKey
              ? 'Gemini Live Configured'
              : 'Smart Mentor Ready'}
          </span>
        </div>
        <button
          className="btn-secondary"
          style={{ padding: '5px 10px', fontSize: '0.75rem' }}
          onClick={() => switchScenario(scenario)}
        >
          <RotateCcw size={13} /> Reset Talk
        </button>
      </div>

      {aiStatusNote?.geminiError && (
        <div className="card-soft xs" style={{ color: 'var(--rose)' }}>
          Gemini key fallback note: {aiStatusNote.geminiError}
        </div>
      )}

      {/* ==================== FACE-TO-FACE LIVE CALL VIEW ==================== */}
      {viewMode === 'face' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <section className="face-stage">
            <div className={`mentor-frame ${voicePhase}`}>
              <img
                src="./vikram-mentor.jpg"
                alt={`${scenario.partnerName} sitting across from you`}
                className="mentor-portrait"
              />

              <div className="mentor-status-pill">
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background:
                      voicePhase === 'speaking'
                        ? '#E89D6C'
                        : voicePhase === 'listening'
                        ? '#86B89A'
                        : voicePhase === 'thinking'
                        ? '#D9A760'
                        : '#86B89A',
                  }}
                />
                {voicePhase === 'speaking'
                  ? `${scenario.partnerName} is speaking to you...`
                  : voicePhase === 'listening'
                  ? 'Listening to you... speak calmly'
                  : voicePhase === 'thinking'
                  ? `${scenario.partnerName} is thinking...`
                  : `${scenario.partnerName} · Sitting across from you`}
              </div>

              {selfCamOn && (
                <div className="self-pip">
                  <video
                    ref={selfVideoRef}
                    muted
                    playsInline
                    style={{ filter: `blur(${selfCamBlur}px)` }}
                  />
                </div>
              )}
            </div>

            {/* Live Subtitles & Instant Correction Caption */}
            <div className="mentor-captions">
              {latestUserWithCoach?.coaching && (
                <div className="card-soft" style={{ padding: '9px 12px', borderColor: 'rgba(134, 184, 154, 0.35)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>
                      {latestUserWithCoach.coaching.hasCorrection
                        ? `Quick Polish (${latestUserWithCoach.coaching.correctionSummary || 'Smoother English'})`
                        : 'Great Delivery!'}
                    </span>
                    <button
                      className="xs"
                      style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      onClick={() => {
                        primeSpeechSynthesis();
                        speakText(latestUserWithCoach.coaching!.upgradedVersion, {
                          rate: 0.9,
                          voiceURI: progress.preferredVoiceURI,
                        });
                      }}
                    >
                      <Volume2 size={13} /> Hear Line
                    </button>
                  </div>
                  <p className="small" style={{ marginTop: 3, fontWeight: 600 }}>
                    “{latestUserWithCoach.coaching.upgradedVersion}”
                  </p>
                  <p className="xs" style={{ color: 'var(--gold)', marginTop: 3 }}>
                    {latestUserWithCoach.coaching.hinglishEncouragement}
                  </p>
                </div>
              )}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                    {scenario.partnerName}:
                  </span>
                  <button
                    className="xs muted"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => {
                      if (latestPartnerMsg) {
                        primeSpeechSynthesis();
                        speakText(latestPartnerMsg.text, {
                          rate: progress.ttsRate,
                          voiceURI: progress.preferredVoiceURI,
                        });
                      }
                    }}
                  >
                    <Volume2 size={13} /> Replay
                  </button>
                </div>
                <p style={{ fontSize: '0.98rem', lineHeight: 1.5, marginTop: 3 }}>
                  {latestPartnerMsg?.text}
                </p>
              </div>

              {liveSpeechDraft && voicePhase === 'listening' && (
                <div className="card-soft" style={{ padding: '7px 11px' }}>
                  <span className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>You: </span>
                  <span className="small">“{liveSpeechDraft}”</span>
                </div>
              )}

              {micNote && <p className="xs" style={{ color: 'var(--rose)' }}>{micNote}</p>}

              {/* Primary Face-to-Face Call Bar */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 2 }}>
                {voicePhase === 'idle' ? (
                  <button
                    className="voice-orb-btn"
                    style={{ flex: 1, minWidth: 185 }}
                    onClick={startFaceToFaceCall}
                  >
                    <PhoneCall size={18} /> Communicate Live
                  </button>
                ) : (
                  <button
                    className={`voice-orb-btn ${voicePhase === 'listening' ? 'listening' : voicePhase === 'speaking' ? 'speaking' : ''}`}
                    style={{ flex: 1, minWidth: 185 }}
                    onClick={handleVoiceOrbClick}
                    disabled={voicePhase === 'thinking'}
                  >
                    {voicePhase === 'listening' ? (
                      <>
                        <MicOff size={18} /> Done Speaking (Send)
                      </>
                    ) : voicePhase === 'speaking' ? (
                      <>
                        <Mic size={18} /> Interrupt &amp; Speak
                      </>
                    ) : (
                      <>Polishing &amp; replying...</>
                    )}
                  </button>
                )}

                <button
                  className="btn-secondary"
                  style={{ padding: '11px 13px' }}
                  onClick={toggleSelfCam}
                  title="Practice eye contact with your own camera"
                >
                  {selfCamOn ? <CameraOff size={16} color="var(--sage)" /> : <Camera size={16} />}
                  <span className="xs">{selfCamOn ? 'Cam On' : 'My Cam'}</span>
                </button>

                {voicePhase !== 'idle' && (
                  <button
                    className="btn-secondary"
                    style={{ padding: '11px 13px', color: 'var(--rose)' }}
                    onClick={endLiveSession}
                    title="Pause / End live call"
                  >
                    <PhoneOff size={16} />
                  </button>
                )}
              </div>

              {selfCamOn && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="xs muted" style={{ whiteSpace: 'nowrap' }}>Self Blur ({selfCamBlur}px):</span>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    value={selfCamBlur}
                    onChange={(e) => setSelfCamBlur(Number(e.target.value))}
                    className="range-slider"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Quiet Fallback Input + Quick Starters */}
          <div className="input-dock">
            <div className="xs muted" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Lightbulb size={13} color="var(--gold)" /> {scenario.openingHinglishHint}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                className="text-input"
                placeholder="Or type here in English / Hinglish..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              <button
                className="btn-primary"
                style={{ padding: '9px 14px' }}
                onClick={() => handleSend()}
                disabled={!input.trim() || voicePhase === 'thinking'}
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== CHAT & NOTES BREAKDOWN VIEW ==================== */
        <>
          <section className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>
              {scenario.partnerName} <span className="xs muted">— {scenario.partnerRole}</span>
            </div>
            <div className="xs" style={{ color: 'var(--accent)' }}>{scenario.hinglishTag}</div>
            <div className="xs muted">Mission: {scenario.goal}</div>
          </section>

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
                    <VolumeX size={18} /> Vikram Speaking (Tap to Interrupt)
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
                onClick={() => {
                  if (handsFreeLoop) {
                    endLiveSession();
                  } else {
                    setVoiceToVoice(true);
                    setHandsFreeLoop(true);
                    startVoiceTurn();
                  }
                }}
              >
                {handsFreeLoop ? <PhoneOff size={15} /> : <PhoneCall size={15} />}
                {handsFreeLoop ? 'Loop: ON' : 'Hands-Free Loop'}
              </button>
            </div>

            <label className="xs muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={speakCorrectionFirst}
                onChange={(e) => setSpeakCorrectionFirst(e.target.checked)}
                style={{ accentColor: 'var(--accent)' }}
              />
              Speak grammar/tone polish before replying (“Quick polish: try saying...”)
            </label>
          </section>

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
        </>
      )}
    </div>
  );
};
