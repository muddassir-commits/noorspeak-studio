import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  Eye,
  Mic,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  Video,
  Volume2,
  Wind,
} from 'lucide-react';
import { DESENSITIZATION_LADDER, PHRASE_CARDS, REEL_SCRIPTS } from '../data/curriculum';
import { UserProgress } from '../types';
import {
  isSpeechRecognitionSupported,
  primeSpeechSynthesis,
  speakText,
  startSpeechRecognition,
} from '../utils/speech';

interface VoiceCameraStudioProps {
  progress: UserProgress;
  onRecordSeconds: (sec: number) => void;
  onUpdateCameraLevel: (lvl: number) => void;
}

function getBestAudioMime(): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') return { mimeType: '', ext: 'webm' };
  const candidates = [
    { mimeType: 'audio/mp4', ext: 'm4a' },
    { mimeType: 'audio/webm;codecs=opus', ext: 'webm' },
    { mimeType: 'audio/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: '', ext: 'webm' };
}

function getBestVideoMime(): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') return { mimeType: '', ext: 'webm' };
  const candidates = [
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: '', ext: 'webm' };
}

export const VoiceCameraStudio: React.FC<VoiceCameraStudioProps> = ({
  progress,
  onRecordSeconds,
  onUpdateCameraLevel,
}) => {
  const [mode, setMode] = useState<'voice' | 'camera'>('voice');

  // --- Voice Warmth Studio State ---
  const [breathActive, setBreathActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale slowly (4s)' | 'Hold softly (2s)' | 'Exhale with hum (4s)'>(
    'Inhale slowly (4s)'
  );
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [waveBars, setWaveBars] = useState<number[]>(new Array(20).fill(14));
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [wpm, setWpm] = useState<number | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const isRecordingAudioRef = useRef(false);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const srHandleRef = useRef<{ stop: () => void } | null>(null);
  const startTimeRef = useRef<number>(0);

  // --- Camera & Reel Studio State ---
  const [selectedScriptIdx, setSelectedScriptIdx] = useState(0);
  const [customScript, setCustomScript] = useState(
    `${REEL_SCRIPTS[0].hook}\n\n${REEL_SCRIPTS[0].body}\n\n${REEL_SCRIPTS[0].outro}`
  );
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraBlur, setCameraBlur] = useState(10);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [videoExt, setVideoExt] = useState('webm');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [prompterScrolling, setPrompterScrolling] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(22);

  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const prompterBoxRef = useRef<HTMLDivElement | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const videoRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const videoStartRef = useRef<number>(0);

  const practicePrompts = PHRASE_CARDS.slice(0, 12);
  const currentPrompt = practicePrompts[selectedPromptIdx] || practicePrompts[0];

  useEffect(() => {
    if (!breathActive) return;
    let step = 0;
    const phases: Array<'Inhale slowly (4s)' | 'Hold softly (2s)' | 'Exhale with hum (4s)'> = [
      'Inhale slowly (4s)',
      'Hold softly (2s)',
      'Exhale with hum (4s)',
    ];
    setBreathPhase(phases[0]);
    const iv = window.setInterval(() => {
      step = (step + 1) % 3;
      setBreathPhase(phases[step]);
    }, 3200);
    return () => window.clearInterval(iv);
  }, [breathActive]);

  useEffect(() => {
    if (!prompterScrolling) return;
    const iv = window.setInterval(() => {
      if (prompterBoxRef.current) {
        prompterBoxRef.current.scrollTop += 1;
      }
    }, Math.max(15, 70 - prompterSpeed));
    return () => window.clearInterval(iv);
  }, [prompterScrolling, prompterSpeed]);

  useEffect(() => {
    return () => {
      stopAudioRecording();
      stopCameraPreview();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectScript = (idx: number) => {
    setSelectedScriptIdx(idx);
    const s = REEL_SCRIPTS[idx];
    setCustomScript(`${s.hook}\n\n${s.body}\n\n${s.outro}`);
    if (prompterBoxRef.current) prompterBoxRef.current.scrollTop = 0;
  };

  const startAudioRecording = async () => {
    setVoiceError(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setLiveTranscript('');
    setWpm(null);
    setRecordSeconds(0);

    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setVoiceError('Audio recording requires Safari 14.5+ or Chrome over HTTPS.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const tickWave = () => {
          analyser.getByteFrequencyData(dataArray);
          const bars = Array.from({ length: 20 }, (_, i) => {
            const val = dataArray[i % dataArray.length] || 0;
            return Math.max(10, Math.min(62, Math.round((val / 255) * 60) + 10));
          });
          setWaveBars(bars);
          rafRef.current = requestAnimationFrame(tickWave);
        };
        tickWave();
      }

      const bestAudio = getBestAudioMime();
      const recorder = bestAudio.mimeType
        ? new MediaRecorder(stream, { mimeType: bestAudio.mimeType })
        : new MediaRecorder(stream);

      audioRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || bestAudio.mimeType || 'audio/mp4';
        const blob = new Blob(audioChunksRef.current, { type });
        setAudioUrl(URL.createObjectURL(blob));
      };
      recorder.start();

      startTimeRef.current = Date.now();
      isRecordingAudioRef.current = true;
      setIsRecordingAudio(true);

      timerRef.current = window.setInterval(() => {
        setRecordSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 400);

      // Optional live WPM transcription (fails silently on iOS if mic session is exclusive)
      if (isSpeechRecognitionSupported()) {
        try {
          srHandleRef.current = startSpeechRecognition({
            continuous: false,
            onResult: (transcript) => {
              setLiveTranscript(transcript);
              const mins = Math.max(0.08, (Date.now() - startTimeRef.current) / 60000);
              const wc = transcript.trim().split(/\s+/).filter(Boolean).length;
              if (wc >= 3) setWpm(Math.round(wc / mins));
            },
            onError: () => { },
            onEnd: () => { },
          });
        } catch {
          // keep recorder running even if SpeechRecognition skips
        }
      }
    } catch {
      setVoiceError('Microphone permission is needed to record and test your voice safely.');
    }
  };

  const stopAudioRecording = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    srHandleRef.current?.stop();
    if (audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
      audioRecorderRef.current.stop();
    }
    audioStreamRef.current?.getTracks().forEach((t) => t.stop());
    audioContextRef.current?.close().catch(() => { });
    if (isRecordingAudioRef.current) {
      const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      onRecordSeconds(elapsed);
    }
    isRecordingAudioRef.current = false;
    setIsRecordingAudio(false);
    setWaveBars(new Array(20).fill(14));
  };

  const startCameraPreview = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access requires HTTPS or Safari on iPhone.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true,
      });
      videoStreamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
          videoPreviewRef.current.play().catch(() => { });
        }
      }, 60);
    } catch {
      setCameraError('Could not access camera/mic. Please allow Camera access in Safari or browser settings.');
    }
  };

  const stopCameraPreview = () => {
    if (videoRecorderRef.current && videoRecorderRef.current.state !== 'inactive') {
      videoRecorderRef.current.stop();
    }
    videoStreamRef.current?.getTracks().forEach((t) => t.stop());
    videoStreamRef.current = null;
    setCameraActive(false);
    setIsRecordingVideo(false);
    setPrompterScrolling(false);
  };

  const toggleVideoRecording = () => {
    if (!videoStreamRef.current || typeof MediaRecorder === 'undefined') return;
    if (isRecordingVideo) {
      videoRecorderRef.current?.stop();
      setIsRecordingVideo(false);
      setPrompterScrolling(false);
      const sec = Math.max(1, Math.round((Date.now() - videoStartRef.current) / 1000));
      onRecordSeconds(sec);
      if (cameraBlur === 0 && progress.cameraComfortLevel < 5) onUpdateCameraLevel(5);
      else if (progress.cameraComfortLevel < 4) onUpdateCameraLevel(4);
      return;
    }

    if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
    setRecordedVideoUrl(null);
    videoChunksRef.current = [];
    const bestVid = getBestVideoMime();
    setVideoExt(bestVid.ext);
    const recorder = bestVid.mimeType
      ? new MediaRecorder(videoStreamRef.current, { mimeType: bestVid.mimeType })
      : new MediaRecorder(videoStreamRef.current);

    videoRecorderRef.current = recorder;
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) videoChunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const type = recorder.mimeType || bestVid.mimeType || 'video/mp4';
      const blob = new Blob(videoChunksRef.current, { type });
      setRecordedVideoUrl(URL.createObjectURL(blob));
    };
    recorder.start();
    videoStartRef.current = Date.now();
    setIsRecordingVideo(true);
    setPrompterScrolling(true);
  };

  const getWpmFeedback = (val: number | null) => {
    if (!val) return null;
    if (val < 110) return { label: `${val} WPM — Super calm & grounded`, color: 'var(--sky)' };
    if (val <= 150) return { label: `${val} WPM — Founder Sweet Spot! Warm & authoritative`, color: 'var(--sage)' };
    return { label: `${val} WPM — Slightly fast (try a 0.5s pause!)`, color: 'var(--accent)' };
  };

  const wpmBadge = getWpmFeedback(wpm);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className={`chip ${mode === 'voice' ? 'active' : ''}`}
          style={{ flex: 1, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}
          onClick={() => setMode('voice')}
        >
          <Mic size={16} /> Voice &amp; Public Speaking
        </button>
        <button
          className={`chip ${mode === 'camera' ? 'active' : ''}`}
          style={{ flex: 1, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}
          onClick={() => setMode('camera')}
        >
          <Camera size={16} /> Camera &amp; Reel Studio
        </button>
      </div>

      <div className="card-soft" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <ShieldCheck size={18} color="var(--sage)" style={{ flexShrink: 0 }} />
        <p className="xs muted">
          <strong>100% Private on Your Device:</strong> Recordings stay purely in browser memory until you save or discard them. Zero cloud upload.
        </p>
      </div>

      {mode === 'voice' ? (
        <>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ fontSize: '1.15rem' }}>Vikram’s Voice Secret: Why You Sound “Harsh” to Yourself</h2>
                <p className="xs muted" style={{ marginTop: 3 }}>
                  Inside your skull, bone vibration adds heavy bass. On mic, people hear air sound — which sounds warm and pleasant once you slow down 15%!
                </p>
              </div>
              <button className="btn-secondary" onClick={() => setBreathActive((v) => !v)}>
                <Wind size={15} /> {breathActive ? 'Stop Warmup' : '30s Calm Warmup'}
              </button>
            </div>

            {breathActive && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0', gap: 10 }}>
                <div className="breathe-circle">{breathPhase}</div>
                <p className="xs muted">Drop your shoulders and hum softly on the exhale — instant calm authority.</p>
              </div>
            )}
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge sage">Read Slowly with Pauses</span>
              <button
                className="btn-secondary"
                style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                onClick={() => setSelectedPromptIdx((i) => (i + 1) % practicePrompts.length)}
              >
                <RefreshCw size={13} /> Next Line
              </button>
            </div>

            <div className="xs muted">Situation: {currentPrompt.situation}</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, lineHeight: 1.55 }}>
              “{currentPrompt.warmAndNatural}”
            </div>
            <div className="card-soft">
              <div className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                Cadence Guide (* = stress, / = 0.5s pause):
              </div>
              <div className="small" style={{ marginTop: 4 }}>{currentPrompt.spokenGuide}</div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="btn-secondary"
                onClick={() => {
                  primeSpeechSynthesis();
                  speakText(currentPrompt.warmAndNatural, {
                    rate: progress.ttsRate,
                    voiceURI: progress.preferredVoiceURI,
                    geminiApiKey: progress.geminiApiKey,
                    geminiVoiceName: progress.geminiVoiceName,
                  });
                }}
              >
                <Volume2 size={15} /> Hear Founder Delivery
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  primeSpeechSynthesis();
                  speakText(currentPrompt.warmAndNatural, {
                    rate: 0.82,
                    voiceURI: progress.preferredVoiceURI,
                    geminiApiKey: progress.geminiApiKey,
                    geminiVoiceName: progress.geminiVoiceName,
                  });
                }}
              >
                <Sparkles size={15} /> Slow (0.82x)
              </button>
            </div>
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.05rem' }}>Voice Mirror &amp; Pace Meter</h3>
              {isRecordingAudio && <span className="badge rose">● Recording {recordSeconds}s</span>}
            </div>

            <div className="wave-bars">
              {waveBars.map((h, i) => (
                <div key={i} className="wave-bar" style={{ height: `${h}px` }} />
              ))}
            </div>

            {voiceError && <p className="xs" style={{ color: 'var(--rose)' }}>{voiceError}</p>}

            {wpmBadge && (
              <div className="card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="small" style={{ fontWeight: 700, color: wpmBadge.color }}>{wpmBadge.label}</span>
                <span className="xs muted">Sweet spot: 115–145 WPM</span>
              </div>
            )}

            {liveTranscript && (
              <div className="card-soft">
                <div className="xs muted">Live transcription:</div>
                <p className="small" style={{ marginTop: 4 }}>“{liveTranscript}”</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              {!isRecordingAudio ? (
                <button className="btn-primary" style={{ flex: 1 }} onClick={startAudioRecording}>
                  <Mic size={17} /> Record Safe Practice Take
                </button>
              ) : (
                <button
                  className="btn-primary"
                  style={{ flex: 1, background: 'var(--rose)', color: '#fff' }}
                  onClick={stopAudioRecording}
                >
                  <Square size={16} /> Stop &amp; Listen Kindly
                </button>
              )}
            </div>

            {audioUrl && (
              <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>
                  Listen as if a respected friend sent this note:
                </div>
                <audio controls src={audioUrl} style={{ width: '100%' }} />
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.1rem' }}>5-Step Camera &amp; Stage Comfort Ladder</h2>
            <p className="xs muted">
              Start with Comfort Blur (12px) so you focus on smile &amp; calm posture — then slide to 0px when ready!
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {DESENSITIZATION_LADDER.map((step) => {
                const done = progress.cameraComfortLevel >= step.level;
                return (
                  <button
                    key={step.level}
                    className="card-soft"
                    style={{
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      borderColor: done ? 'rgba(134, 184, 154, 0.45)' : undefined,
                    }}
                    onClick={() => {
                      onUpdateCameraLevel(step.level);
                      if (step.level === 3) setCameraBlur(12);
                      if (step.level === 4) setCameraBlur(4);
                      if (step.level === 5) setCameraBlur(0);
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      color={done ? 'var(--sage)' : 'var(--text-dim)'}
                      style={{ flexShrink: 0 }}
                    />
                    <div>
                      <div className="small" style={{ fontWeight: 700 }}>
                        Level {step.level}: {step.title}
                      </div>
                      <div className="xs muted">{step.hinglish} — {step.task}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: '1.05rem' }}>Reel Teleprompter &amp; Comfort Mirror</h3>
              {!cameraActive ? (
                <button className="btn-primary" onClick={startCameraPreview}>
                  <Camera size={16} /> Open Safe Mirror
                </button>
              ) : (
                <button className="btn-secondary" onClick={stopCameraPreview}>
                  Close Camera
                </button>
              )}
            </div>

            <div className="chip-row">
              {REEL_SCRIPTS.map((s, idx) => (
                <button
                  key={s.id}
                  className={`chip ${selectedScriptIdx === idx ? 'active' : ''}`}
                  onClick={() => handleSelectScript(idx)}
                >
                  {s.title} ({s.durationSec}s)
                </button>
              ))}
            </div>

            {cameraError && <p className="xs" style={{ color: 'var(--rose)' }}>{cameraError}</p>}

            <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="xs" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Eye size={14} /> Comfort Blur: {cameraBlur}px
                </span>
                <span className="xs muted">
                  {cameraBlur >= 8 ? 'Soft & shy-friendly' : cameraBlur > 0 ? 'Gentle glow' : 'Clear natural lens!'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={cameraBlur}
                onChange={(e) => setCameraBlur(Number(e.target.value))}
                className="range-slider"
              />
            </div>

            {cameraActive && (
              <div className="camera-stage">
                <video
                  ref={videoPreviewRef}
                  muted
                  playsInline
                  className="camera-video"
                  style={{ filter: `blur(${cameraBlur}px)` }}
                />
                <div ref={prompterBoxRef} className="teleprompter-overlay">
                  {customScript.split('\n').map((line, i) => (
                    <p key={i} style={{ marginBottom: line ? 10 : 4 }}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {cameraActive && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="xs muted" style={{ whiteSpace: 'nowrap' }}>Scroll Speed:</span>
                  <input
                    type="range"
                    min={8}
                    max={55}
                    value={prompterSpeed}
                    onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                    className="range-slider"
                  />
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                    onClick={() => setPrompterScrolling((s) => !s)}
                  >
                    {prompterScrolling ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                </div>

                <button
                  className="btn-primary"
                  style={isRecordingVideo ? { background: 'var(--rose)', color: '#fff' } : undefined}
                  onClick={toggleVideoRecording}
                >
                  {isRecordingVideo ? (
                    <>
                      <Square size={16} /> Stop Recording Take
                    </>
                  ) : (
                    <>
                      <Video size={16} /> Record Fun 20s Take
                    </>
                  )}
                </button>
              </div>
            )}

            {!cameraActive && (
              <div>
                <label className="xs muted" style={{ display: 'block', marginBottom: 6 }}>
                  Edit teleprompter script before opening camera:
                </label>
                <textarea
                  rows={5}
                  value={customScript}
                  onChange={(e) => setCustomScript(e.target.value)}
                  className="card-soft"
                  style={{ width: '100%', resize: 'vertical', fontSize: '0.9rem' }}
                />
              </div>
            )}

            {recordedVideoUrl && (
              <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>
                  Awesome take! Watch it calmly or save to your phone:
                </div>
                <video controls playsInline src={recordedVideoUrl} style={{ width: '100%', borderRadius: 14 }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <a
                    href={recordedVideoUrl}
                    download={`noorspeak-reel-take.${videoExt}`}
                    className="btn-primary"
                    style={{ flex: 1, textDecoration: 'none' }}
                  >
                    <Download size={15} /> Save Take
                  </a>
                  <button className="btn-secondary" onClick={() => setRecordedVideoUrl(null)}>
                    Discard Privately
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

