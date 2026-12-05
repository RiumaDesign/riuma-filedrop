import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { 
  Check, 
  Copy, 
  Clock, 
  ShieldCheck, 
  ExternalLink, 
  RotateCcw, 
  Wifi
} from 'lucide-react';
import type { UploadResponse } from '../types';
import { formatBytes, formatTimeRemaining } from '../utils/format';

interface ShareResultProps {
  result: UploadResponse;
  onShareAnother: () => void;
}

export const ShareResult: React.FC<ShareResultProps> = ({ result, onShareAnother }) => {
  const [copied, setCopied] = useState(false);
  const [useLanUrl, setUseLanUrl] = useState(true);
  const [timeLeft, setTimeLeft] = useState(result.expiresAt - Date.now());

  // Determine active share link
  const activeUrl = useLanUrl && result.lanShareUrl ? result.lanShareUrl : result.localShareUrl;

  // Trigger celebration confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#38bdf8', '#3b82f6', '#10b981', '#ffffff']
      });
    } catch {
      // Ignore if confetti fails
    }
  }, []);

  // Live countdown timer for expiration
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = result.expiresAt - Date.now();
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [result.expiresAt]);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(activeUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = activeUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem 1.5rem', textAlign: 'center' }}>
      {/* Badge / Success indicator */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        color: 'var(--accent-emerald)',
        padding: '0.4rem 1rem',
        borderRadius: '9999px',
        fontSize: '0.85rem',
        fontWeight: 600,
        marginBottom: '1rem'
      }}>
        <Check size={16} strokeWidth={3} />
        <span>Files Ready to Share!</span>
      </div>

      <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
        Drop. Scan. Share.
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '480px', margin: '0 auto 1.75rem' }}>
        Scan the QR code with your mobile camera or copy the link below. No login or internet connection required.
      </p>

      {/* QR Code Container */}
      <div style={{
        display: 'inline-block',
        padding: '1.25rem',
        backgroundColor: '#ffffff',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 15px 35px rgba(0, 0, 0, 0.5), 0 0 30px rgba(56, 189, 248, 0.2)',
        marginBottom: '1.5rem',
        border: '4px solid #38bdf8'
      }}>
        <QRCodeSVG 
          value={activeUrl}
          size={210}
          level="M"
          includeMargin={false}
        />
      </div>

      {/* LAN Wi-Fi notice */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        fontSize: '0.85rem',
        color: 'var(--text-secondary)',
        marginBottom: '1.5rem'
      }}>
        <Wifi size={16} color="var(--accent-cyan)" />
        <span>Connect devices to the <strong>same Wi-Fi network</strong> to download.</span>
      </div>

      {/* Link Sharing Box */}
      <div style={{
        maxWidth: '560px',
        margin: '0 auto 1.5rem',
        backgroundColor: 'rgba(10, 13, 20, 0.8)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '0.5rem 0.5rem 0.5rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem'
      }}>
        <div style={{
          minWidth: 0,
          flex: 1,
          textAlign: 'left',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.9rem',
          color: 'var(--accent-cyan)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {activeUrl}
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className={`btn ${copied ? 'btn-secondary' : 'btn-primary'} btn-sm`}
          style={{
            flexShrink: 0,
            minWidth: '110px',
            backgroundColor: copied ? 'rgba(16, 185, 129, 0.2)' : undefined,
            borderColor: copied ? 'var(--accent-emerald)' : undefined,
            color: copied ? 'var(--accent-emerald)' : undefined
          }}
        >
          {copied ? (
            <>
              <Check size={14} />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>

      {/* URL Toggle if LAN differs from localhost */}
      {result.lanShareUrl && result.localShareUrl !== result.lanShareUrl && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          marginBottom: '1.75rem'
        }}>
          <button
            type="button"
            onClick={() => setUseLanUrl(true)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: useLanUrl ? 'var(--accent-cyan)' : 'var(--text-muted)',
              fontWeight: useLanUrl ? 600 : 400,
              textDecoration: useLanUrl ? 'underline' : 'none'
            }}
          >
            Wi-Fi IP (For Mobile)
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setUseLanUrl(false)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: !useLanUrl ? 'var(--accent-cyan)' : 'var(--text-muted)',
              fontWeight: !useLanUrl ? 600 : 400,
              textDecoration: !useLanUrl ? 'underline' : 'none'
            }}
          >
            Localhost (This PC)
          </button>
        </div>
      )}

      {/* Share Session Details pill cards */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        marginBottom: '2rem'
      }}>
        <div className="badge badge-amber" style={{ padding: '0.35rem 0.85rem' }}>
          <Clock size={14} />
          <span>Expires in {formatTimeRemaining(timeLeft)}</span>
        </div>

        {result.hasPassword && (
          <div className="badge badge-emerald" style={{ padding: '0.35rem 0.85rem' }}>
            <ShieldCheck size={14} />
            <span>Password Protected</span>
          </div>
        )}

        <div className="badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)', padding: '0.35rem 0.85rem' }}>
          <span>{result.filesCount} {result.filesCount === 1 ? 'file' : 'files'} ({formatBytes(result.totalSize)})</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <a
          href={activeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
        >
          <ExternalLink size={16} />
          <span>Open Share Page</span>
        </a>

        <button
          type="button"
          onClick={onShareAnother}
          className="btn btn-primary"
        >
          <RotateCcw size={16} />
          <span>Share More Files</span>
        </button>
      </div>
    </div>
  );
};
