import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  HeartHandshake,
  ShieldAlert,
  Sparkles,
  Volume2,
  Wand2,
  Waves,
  XCircle,
} from 'lucide-react';
import {
  CURIOSITY_FORMULAS,
  DEAD_END_CHALLENGES,
  HUMILITY_CHALLENGES,
  NEGOTIATION_CHALLENGES,
  WORLD_SMART_CHALLENGES,
} from '../data/curriculum';
import { UserProgress } from '../types';
import { speakText } from '../utils/speech';

interface CommunicationLabsProps {
  progress: UserProgress;
  onCompleteChallenge: (id: string) => void;
}

const SOFTENER_EXAMPLES = [
  'Do one thing, send me the details fast.',
  'Please sir give me work, I will do at low price.',
  'You are wrong, listen to me.',
  'I am fine.',
];

function transformSentenceWarmly(raw: string): {
  warm: string;
  humble: string;
  powerFounder: string;
  hinglishTip: string;
} {
  const s = raw.trim();
  const lower = s.toLowerCase();

  if (/low price|cheap|please sir|give me work|discount/.test(lower)) {
    return {
      warm: "I'd love to help you get strong results on this! Let's look at what outcome matters most to you first.",
      humble: "I genuinely appreciate you considering me — rather than cutting quality, we can shape a lean starter scope that fits your budget cleanly.",
      powerFounder: "Normally a full rollout sits higher, though if we focus purely on the fastest revenue bottleneck first, we can launch a tight starter sprint at [X].",
      hinglishTip: 'Kabhi kaam maangte waqt gidgidao mat ("please sir / low price"). Value aur starter scope offer karne se client khud izzat deta hai!',
    };
  }

  if (/do one thing|send.*fast|revert back|tell me fast/.test(lower)) {
    return {
      warm: "Tell you what — whenever you get a quick window today, could you please share those details over?",
      humble: "No rush if you're tied up right now — whenever you get two quiet minutes, I'd really appreciate an update.",
      powerFounder: "So we can keep momentum high on your launch, send over those details by 5 PM if possible — that way we hit tomorrow's target smoothly.",
      hinglishTip: '"Do one thing" ya "fast" hatakar time-respecting reason dena high-status founders ki pehchaan hai.',
    };
  }

  if (/wrong|stupid|nonsense|listen to me/.test(lower)) {
    return {
      warm: "I see where you're coming from! Let's test one more angle together.",
      humble: "Maybe I'm missing a piece here — from what I noticed in the numbers, another side could be...",
      powerFounder: "I completely respect your intent; looking purely at downside risk, let's run a small 48-hour test before committing full budget.",
      hinglishTip: 'Sidha attack karne se ego jagta hai; "downside risk" aur "small test" bolne se log aapki baat maante hain.',
    };
  }

  if (/^(i am |i'm )?(fine|good|ok|okay|nothing much)\.?$/i.test(lower)) {
    return {
      warm: "Pretty energized actually! Testing a couple of new ideas this week — how's your week treating you?",
      humble: "Grateful things are moving steadily! Still learning a ton every day. What's keeping you busy lately?",
      powerFounder: "Super focused right now — building out a new system and enjoying the process. What exciting thing are you working on?",
      hinglishTip: '1-word reply ("Fine/Good") opportunity kill karta hai. Passion + open question dalne se rooms khul jaate hain!',
    };
  }

  const cleaned = s.replace(/[.!?]+$/, '');
  return {
    warm: `Hey, quick thought — ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1)}. What do you think?`,
    humble: `I'd genuinely value your view on this — ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1)}, if that makes sense to you.`,
    powerFounder: `Here's how we can win fast on this: ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1)} — curious how that lands on your side?`,
    hinglishTip: 'Kisi bhi sentence mein warm opening + calm closing question jodne se authority aur humility dono balance rehti hain.',
  };
}

export const CommunicationLabs: React.FC<CommunicationLabsProps> = ({
  progress,
  onCompleteChallenge,
}) => {
  const [lab, setLab] = useState<'world' | 'negotiation' | 'flow' | 'humility' | 'curiosity' | 'softener'>('world');
  const [selectedDeadEnd, setSelectedDeadEnd] = useState<Record<string, string>>({});
  const [selectedHumility, setSelectedHumility] = useState<Record<string, string>>({});
  const [selectedWorld, setSelectedWorld] = useState<Record<string, string>>({});
  const [selectedNeg, setSelectedNeg] = useState<Record<string, string>>({});
  const [sandboxText, setSandboxText] = useState(SOFTENER_EXAMPLES[0]);

  const softened = transformSentenceWarmly(sandboxText || 'I am fine.');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Lab Switcher */}
      <div className="chip-row">
        <button className={`chip ${lab === 'world' ? 'active' : ''}`} onClick={() => setLab('world')}>
          <ShieldAlert size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
          World Street-Smarts
        </button>
        <button className={`chip ${lab === 'negotiation' ? 'active' : ''}`} onClick={() => setLab('negotiation')}>
          <Briefcase size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
          Negotiation &amp; Sales
        </button>
        <button className={`chip ${lab === 'flow' ? 'active' : ''}`} onClick={() => setLab('flow')}>
          <Waves size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
          Keep Talks Alive
        </button>
        <button className={`chip ${lab === 'humility' ? 'active' : ''}`} onClick={() => setLab('humility')}>
          <HeartHandshake size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
          Humility &amp; Grace
        </button>
        <button className={`chip ${lab === 'curiosity' ? 'active' : ''}`} onClick={() => setLab('curiosity')}>
          <Sparkles size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
          Spark Curiosity
        </button>
        <button className={`chip ${lab === 'softener' ? 'active' : ''}`} onClick={() => setLab('softener')}>
          <Wand2 size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
          Power Reframer
        </button>
      </div>

      {/* LAB: WORLD STREET-SMARTS & CUNNINGNESS DEFENSE */}
      {lab === 'world' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="card">
            <h2 style={{ fontSize: '1.15rem' }}>Street-Smarts: Reading the Cunningness of the World</h2>
            <p className="xs muted" style={{ marginTop: 4 }}>
              Coming from a trusting middle-class home, sweet talk can easily fool you. Practice spotting hidden motives and shutting traps down politely!
            </p>
          </section>

          {WORLD_SMART_CHALLENGES.map((wc) => {
            const pickedId = selectedWorld[wc.id];
            const picked = wc.vikramMoves.find((m) => m.id === pickedId);
            return (
              <section key={wc.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <span className="badge rose">{wc.hinglishTag}</span>
                  <h3 style={{ fontSize: '1.03rem', marginTop: 6 }}>{wc.trapTitle}</h3>
                </div>

                <div className="card-soft">
                  <div className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>What the smooth-talker says:</div>
                  <p className="small" style={{ marginTop: 3, fontWeight: 600 }}>“{wc.whatTheySay}”</p>
                  <div className="xs" style={{ color: 'var(--rose)', marginTop: 8 }}>
                    <strong>Hidden motive:</strong> {wc.hiddenMotive}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {wc.vikramMoves.map((mv) => {
                    const isPicked = pickedId === mv.id;
                    return (
                      <button
                        key={mv.id}
                        className="card-soft"
                        style={{
                          textAlign: 'left',
                          borderColor: isPicked ? (mv.isBest ? 'var(--sage)' : 'var(--rose)') : undefined,
                          borderWidth: isPicked ? 2 : 1,
                        }}
                        onClick={() => {
                          setSelectedWorld((p) => ({ ...p, [wc.id]: mv.id }));
                          if (mv.isBest) onCompleteChallenge(wc.id);
                        }}
                      >
                        <div className="small" style={{ fontWeight: 600 }}>“{mv.text}”</div>
                        {isPicked && (
                          <div style={{ marginTop: 8 }}>
                            <span className={`badge ${mv.isBest ? 'sage' : 'rose'}`}>{mv.strategy}</span>
                            <p className="xs muted" style={{ marginTop: 5 }}>{mv.breakdown}</p>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <button
                    className="btn-secondary"
                    style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => speakText(picked.text, { rate: progress.ttsRate, voiceURI: progress.preferredVoiceURI })}
                  >
                    <Volume2 size={14} /> Hear Vikram’s Delivery
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* LAB: NEGOTIATION, SALES & FAST LEVERAGE */}
      {lab === 'negotiation' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="card">
            <h2 style={{ fontSize: '1.15rem' }}>Negotiation, Sales, Marketing &amp; Legal Leverage</h2>
            <p className="xs muted" style={{ marginTop: 4 }}>
              Master closing deals calmly, protecting your margins, and using asymmetric growth shortcuts without burning cash.
            </p>
          </section>

          {NEGOTIATION_CHALLENGES.map((nc) => {
            const pickedId = selectedNeg[nc.id];
            const picked = nc.options.find((o) => o.id === pickedId);
            return (
              <section key={nc.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge">{nc.category}</span>
                </div>
                <div className="small" style={{ fontWeight: 700 }}>{nc.scenario}</div>
                <div className="card-soft">
                  <div className="xs muted">Situation / Prospect says:</div>
                  <div className="small" style={{ marginTop: 3, fontWeight: 600 }}>“{nc.prospectLine}”</div>
                  <div className="xs" style={{ color: 'var(--rose)', marginTop: 6 }}>
                    Common mistake: {nc.commonMistake}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {nc.options.map((opt) => {
                    const isPicked = pickedId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        className="card-soft"
                        style={{
                          textAlign: 'left',
                          borderColor: isPicked ? (opt.isBest ? 'var(--sage)' : 'var(--rose)') : undefined,
                          borderWidth: isPicked ? 2 : 1,
                        }}
                        onClick={() => {
                          setSelectedNeg((p) => ({ ...p, [nc.id]: opt.id }));
                          if (opt.isBest) onCompleteChallenge(nc.id);
                        }}
                      >
                        <div className="small" style={{ fontWeight: 600 }}>“{opt.text}”</div>
                        {isPicked && (
                          <div style={{ marginTop: 8 }}>
                            <span className={`badge ${opt.isBest ? 'sage' : 'rose'}`}>{opt.principle}</span>
                            <p className="xs muted" style={{ marginTop: 5 }}>{opt.whyItWorks}</p>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <button
                    className="btn-secondary"
                    style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => speakText(picked.text, { rate: progress.ttsRate, voiceURI: progress.preferredVoiceURI })}
                  >
                    <Volume2 size={14} /> Hear Sales Delivery
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* LAB: DEAD-END RESCUE */}
      {lab === 'flow' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="card">
            <h2 style={{ fontSize: '1.15rem' }}>Dead-End Rescue Lab</h2>
            <p className="xs muted" style={{ marginTop: 4 }}>
              Conversation ko continue kaise rakhe? Pick the response that keeps warmth and curiosity alive.
            </p>
          </section>

          {DEAD_END_CHALLENGES.map((ch) => {
            const chosenId = selectedDeadEnd[ch.id];
            const chosen = ch.options.find((o) => o.id === chosenId);
            return (
              <section key={ch.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="xs muted">{ch.context}</div>
                <div className="card-soft">
                  <div className="xs" style={{ color: 'var(--accent)', fontWeight: 700 }}>They said:</div>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>“{ch.otherPersonSaid}”</div>
                  <div className="xs muted" style={{ marginTop: 6 }}>
                    Dry trap: <span style={{ color: 'var(--rose)' }}>“{ch.dryReply}”</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {ch.options.map((opt) => {
                    const isPicked = chosenId === opt.id;
                    let borderColor: string | undefined;
                    if (isPicked) {
                      borderColor =
                        opt.score === 'great' ? 'var(--sage)' : opt.score === 'okay' ? 'var(--gold)' : 'var(--rose)';
                    }
                    return (
                      <button
                        key={opt.id}
                        className="card-soft"
                        style={{ textAlign: 'left', borderColor, borderWidth: isPicked ? 2 : 1 }}
                        onClick={() => {
                          setSelectedDeadEnd((p) => ({ ...p, [ch.id]: opt.id }));
                          if (opt.score === 'great') onCompleteChallenge(ch.id);
                        }}
                      >
                        <div className="small" style={{ fontWeight: 600 }}>“{opt.text}”</div>
                        {isPicked && (
                          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              {opt.score === 'great' ? (
                                <CheckCircle2 size={15} color="var(--sage)" />
                              ) : (
                                <XCircle size={15} color={opt.score === 'okay' ? 'var(--gold)' : 'var(--rose)'} />
                              )}
                              <span className="xs" style={{ fontWeight: 700 }}>{opt.technique}</span>
                            </div>
                            <p className="xs muted">{opt.feedback}</p>
                            <p className="xs" style={{ color: 'var(--gold)' }}>{opt.hinglishTip}</p>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <button
                    className="btn-secondary"
                    style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => speakText(chosen.text, { rate: progress.ttsRate, voiceURI: progress.preferredVoiceURI })}
                  >
                    <Volume2 size={14} /> Hear Selected Reply
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* LAB: HUMILITY */}
      {lab === 'humility' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="card">
            <h2 style={{ fontSize: '1.15rem' }}>Humility &amp; Ego-Softening Lab</h2>
            <p className="xs muted" style={{ marginTop: 4 }}>
              Samne walo ke liye humble kaise bane — even when you win, earn big, or disagree!
            </p>
          </section>

          {HUMILITY_CHALLENGES.map((hc) => {
            const chosenId = selectedHumility[hc.id];
            return (
              <section key={hc.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="small" style={{ fontWeight: 700 }}>{hc.situation}</div>
                <div className="compare-avoid">
                  <div className="xs" style={{ color: 'var(--rose)', fontWeight: 700 }}>Ego / Harsh Trap:</div>
                  <div className="small" style={{ marginTop: 3 }}>“{hc.bluntOrEgoPhrase}”</div>
                  <div className="xs muted" style={{ marginTop: 4 }}>{hc.whyItHurts}</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {hc.betterOptions.map((opt) => {
                    const isPicked = chosenId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        className="card-soft"
                        style={{
                          textAlign: 'left',
                          borderColor: isPicked ? (opt.isBest ? 'var(--sage)' : 'var(--rose)') : undefined,
                          borderWidth: isPicked ? 2 : 1,
                        }}
                        onClick={() => {
                          setSelectedHumility((p) => ({ ...p, [hc.id]: opt.id }));
                          if (opt.isBest) onCompleteChallenge(hc.id);
                        }}
                      >
                        <div className="small" style={{ fontWeight: 600 }}>“{opt.text}”</div>
                        {isPicked && (
                          <div style={{ marginTop: 8 }}>
                            <span className={`badge ${opt.isBest ? 'sage' : 'rose'}`}>{opt.toneLabel}</span>
                            <p className="xs muted" style={{ marginTop: 5 }}>{opt.explanation}</p>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* LAB: CURIOSITY */}
      {lab === 'curiosity' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="card">
            <h2 style={{ fontSize: '1.15rem' }}>Spark Interest &amp; Curiosity (Dilchapsi)</h2>
            <p className="xs muted" style={{ marginTop: 4 }}>
              Make your stories, Reels, and pitches impossible to ignore:
            </p>
          </section>

          {CURIOSITY_FORMULAS.map((cf) => (
            <section key={cf.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.03rem' }}>{cf.name}</div>
                <div className="xs" style={{ color: 'var(--gold)', fontWeight: 600 }}>{cf.hinglishName}</div>
              </div>

              <div className="compare-box">
                <div className="compare-avoid">
                  <div className="xs" style={{ color: 'var(--rose)', fontWeight: 700 }}>Flat / Forgettable:</div>
                  <div className="small" style={{ marginTop: 4 }}>“{cf.boringVersion}”</div>
                </div>
                <div className="compare-warm">
                  <div className="xs" style={{ color: 'var(--sage)', fontWeight: 700 }}>Curious &amp; Magnetic:</div>
                  <div className="small" style={{ marginTop: 4 }}>“{cf.magneticVersion}”</div>
                </div>
              </div>

              <div className="card-soft">
                <div className="xs" style={{ fontWeight: 700, marginBottom: 4 }}>Why it hooks listeners:</div>
                {cf.breakdown.map((b, i) => (
                  <div key={i} className="xs muted">• {b}</div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="xs" style={{ color: 'var(--sky)' }}>{cf.practicePrompt}</span>
                <button
                  className="btn-secondary"
                  style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                  onClick={() => speakText(cf.magneticVersion, { rate: 0.9, voiceURI: progress.preferredVoiceURI })}
                >
                  <Volume2 size={14} /> Hear Delivery
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* LAB: POWER REFRAMER SANDBOX */}
      {lab === 'softener' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: '1.15rem' }}>Tone Softener &amp; Founder Reframer</h2>
            <p className="xs muted" style={{ marginTop: 4 }}>
              Type any weak, needy, harsh, or Hinglish sentence — convert it into Warm, Humble, and High-Status Founder English!
            </p>
          </div>

          <div className="chip-row">
            {SOFTENER_EXAMPLES.map((ex) => (
              <button key={ex} className="chip" onClick={() => setSandboxText(ex)}>
                “{ex}”
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={sandboxText}
            onChange={(e) => setSandboxText(e.target.value)}
            placeholder="Type any sentence to upgrade..."
            className="card-soft"
            style={{ width: '100%', fontSize: '0.95rem', resize: 'none' }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Warm & Friendly', text: softened.warm, badge: 'sage' },
              { label: 'Humble & Respectful', text: softened.humble, badge: 'sky' },
              { label: 'Founder / Persuasive Authority', text: softened.powerFounder, badge: '' },
            ].map((item) => (
              <div key={item.label} className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge ${item.badge}`}>{item.label}</span>
                  <button
                    className="xs muted"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => speakText(item.text, { rate: progress.ttsRate, voiceURI: progress.preferredVoiceURI })}
                  >
                    <Volume2 size={14} /> Hear
                  </button>
                </div>
                <p className="small" style={{ fontWeight: 600 }}>“{item.text}”</p>
              </div>
            ))}

            <div className="card-soft" style={{ borderColor: 'rgba(217, 167, 96, 0.35)' }}>
              <div className="xs" style={{ color: 'var(--gold)', fontWeight: 700 }}>Vikram’s Insight:</div>
              <p className="xs muted" style={{ marginTop: 3 }}>{softened.hinglishTip}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
