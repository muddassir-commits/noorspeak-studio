import React, { useState } from 'react';
import { Check, Copy, PlusSquare, Share, Smartphone, X } from 'lucide-react';

interface IOSInstallModalProps {
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Smartphone size={20} color="var(--accent)" />
            <h2 style={{ fontSize: '1.18rem' }}>Add to iPhone Home Screen</h2>
          </div>
          <button onClick={onClose} style={{ padding: 4, color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <p className="xs muted">
          Yeh app iOS PWA (Standalone App) ke liye built hai — Home Screen par add karne ke baad yeh bilkul ek native iPhone app ki tarah full-screen khulega!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-soft" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span className="badge">1</span>
            <div>
              <div className="small" style={{ fontWeight: 700 }}>Open in Safari on iPhone</div>
              <p className="xs muted">
                Open your live HTTPS link in <strong>Apple Safari</strong> (iOS requires Safari to install Home Screen web apps).
              </p>
            </div>
          </div>

          <div className="card-soft" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span className="badge">2</span>
            <div>
              <div className="small" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                Tap the Share icon <Share size={14} color="var(--accent)" />
              </div>
              <p className="xs muted">
                Tap the square-with-up-arrow Share button at the bottom bar of Safari.
              </p>
            </div>
          </div>

          <div className="card-soft" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span className="badge">3</span>
            <div>
              <div className="small" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                Tap “Add to Home Screen” <PlusSquare size={14} color="var(--sage)" />
              </div>
              <p className="xs muted">
                Scroll down slightly, tap <strong>Add to Home Screen</strong>, keep the name <strong>NoorSpeak</strong>, and tap <strong>Add</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="xs" style={{ fontWeight: 700, color: 'var(--gold)' }}>
            Making it Live for iPhone Camera/Mic:
          </div>
          <p className="xs muted">
            iOS Safari enables Camera &amp; Mic on <strong>HTTPS</strong> links (or local network). Deploy the <code>dist/</code> folder free in 30 seconds to Vercel, Netlify, or Cloudflare Pages so it works anywhere on your iPhone!
          </p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              readOnly
              value={currentUrl}
              className="card-soft"
              style={{ flex: 1, fontSize: '0.78rem', padding: '7px 10px' }}
            />
            <button className="btn-secondary" style={{ padding: '7px 11px', fontSize: '0.78rem' }} onClick={copyLink}>
              {copied ? <Check size={14} color="var(--sage)" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <button className="btn-primary" onClick={onClose}>
          Got It
        </button>
      </div>
    </div>
  );
};
