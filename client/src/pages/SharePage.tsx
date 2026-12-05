import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Download, 
  Archive, 
  Clock, 
  FileText, 
  Image as ImageIcon, 
  Film, 
  Music, 
  Code, 
  File, 
  AlertTriangle, 
  ArrowLeft,
  Loader2,
  HardDriveDownload
} from 'lucide-react';
import type { ShareSession } from '../types';
import { 
  fetchShareSession, 
  unlockShareSession, 
  getFileDownloadUrl, 
  getDownloadAllUrl 
} from '../services/api';
import { formatBytes, formatTimeRemaining, getFileCategory } from '../utils/format';

interface SharePageProps {
  shareId: string;
  onGoHome: () => void;
}

export const SharePage: React.FC<SharePageProps> = ({ shareId, onGoHome }) => {
  const [session, setSession] = useState<ShareSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Load session metadata on mount
  useEffect(() => {
    loadSession();
  }, [shareId]);

  // Live timer for countdown
  useEffect(() => {
    if (!session || !session.expiresAt) return;

    const timer = setInterval(() => {
      const remaining = session.expiresAt - Date.now();
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        setSession(prev => prev ? { ...prev, expired: true } : null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [session?.expiresAt]);

  const loadSession = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchShareSession(shareId);
      setSession(data);
      if (data.expiresAt) {
        setTimeLeft(data.expiresAt - Date.now());
      }
    } catch (err: any) {
      setError(err.message || 'Unable to access share session');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setPasswordError('Please enter a password');
      return;
    }

    try {
      setUnlocking(true);
      setPasswordError(null);
      const result = await unlockShareSession(shareId, password.trim());
      setUnlockToken(result.token);
      setSession(prev => prev ? {
        ...prev,
        requiresPassword: false,
        files: result.files,
        totalSize: result.totalSize,
        expiresAt: result.expiresAt
      } : null);
    } catch (err: any) {
      setPasswordError(err.message || 'Incorrect password. Please try again.');
    } finally {
      setUnlocking(false);
    }
  };

  const getIcon = (filename: string, type: string) => {
    const category = getFileCategory(filename, type);
    switch (category) {
      case 'image':   return <ImageIcon size={20} color="#38bdf8" />;
      case 'video':   return <Film size={20} color="#c084fc" />;
      case 'audio':   return <Music size={20} color="#f472b6" />;
      case 'pdf':     return <FileText size={20} color="#f87171" />;
      case 'archive': return <Archive size={20} color="#fbbf24" />;
      case 'code':    return <Code size={20} color="#34d399" />;
      default:        return <File size={20} color="#94a3b8" />;
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
          <Loader2 size={24} className="animate-spin" color="var(--accent-cyan)" />
          <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Loading shared files...</span>
        </div>
      </div>
    );
  }

  // Session Expired
  if (session?.expired || (session?.expiresAt && Date.now() >= session.expiresAt)) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', maxWidth: '520px' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            margin: '0 auto 1.5rem',
            borderRadius: '50%',
            backgroundColor: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Clock size={32} color="var(--accent-rose)" />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            This share session has expired
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem', lineHeight: 1.6 }}>
            The time limit for this transfer has elapsed. All associated files have been permanently removed from the host machine for security.
          </p>

          <button onClick={onGoHome} className="btn btn-secondary" style={{ width: '100%' }}>
            <ArrowLeft size={16} />
            <span>Go to Riuma FileDrop</span>
          </button>
        </div>
      </div>
    );
  }

  // Error / Not Found
  if (error || !session) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', maxWidth: '520px' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            margin: '0 auto 1.5rem',
            borderRadius: '50%',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <AlertTriangle size={32} color="var(--accent-amber)" />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Share not found
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem' }}>
            {error || 'The requested share session does not exist or may have already been cleaned up.'}
          </p>

          <button onClick={onGoHome} className="btn btn-secondary" style={{ width: '100%' }}>
            <ArrowLeft size={16} />
            <span>Go to Riuma FileDrop</span>
          </button>
        </div>
      </div>
    );
  }

  // Password Protected Gate
  if (session.requiresPassword) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', maxWidth: '480px' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
          <div style={{
            width: '60px',
            height: '60px',
            margin: '0 auto 1.25rem',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px rgba(56, 189, 248, 0.3)'
          }}>
            <Lock size={28} color="#ffffff" />
          </div>

          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Password Protected
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            This share session ({session.filesCount} {session.filesCount === 1 ? 'file' : 'files'}, {formatBytes(session.totalSize)}) is encrypted with a password.
          </p>

          <form onSubmit={handleUnlock}>
            <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
              <input
                type="password"
                placeholder="Enter password to access"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-text"
                autoFocus
              />
              {passwordError && (
                <p style={{ color: 'var(--accent-rose)', fontSize: '0.8rem', marginTop: '0.4rem', fontWeight: 500 }}>
                  {passwordError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={unlocking}
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: '1rem' }}
            >
              {unlocking ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Unlocking...</span>
                </>
              ) : (
                <>
                  <Lock size={16} />
                  <span>Unlock Files</span>
                </>
              )}
            </button>
          </form>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Expires in {formatTimeRemaining(timeLeft)}
          </div>
        </div>
      </div>
    );
  }

  // Active Download View
  const files = session.files || [];
  const downloadAllUrl = getDownloadAllUrl(shareId, unlockToken || undefined);

  return (
    <div className="container" style={{ padding: '3rem 1rem', maxWidth: '680px' }}>
      {/* Return button */}
      <div style={{ marginBottom: '1.25rem' }}>
        <button 
          onClick={onGoHome}
          className="btn btn-ghost btn-sm"
          style={{ padding: '0.35rem 0.65rem' }}
        >
          <ArrowLeft size={15} />
          <span>New Share</span>
        </button>
      </div>

      <div className="glass-panel animate-fade-in" style={{ padding: '2rem 1.75rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            color: 'var(--accent-cyan)',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginBottom: '0.85rem'
          }}>
            <HardDriveDownload size={14} />
            <span>Files Available</span>
          </div>

          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            Someone shared files with you
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Direct transfer from local network. Fast, private, and secure.
          </p>

          {/* Expiration Bar */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            color: 'var(--accent-amber)',
            padding: '0.3rem 0.85rem',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginTop: '1rem'
          }}>
            <Clock size={13} />
            <span>Expires in {formatTimeRemaining(timeLeft)}</span>
          </div>
        </div>

        {/* Primary Action: Download All Button */}
        {files.length > 1 && (
          <div style={{ marginBottom: '1.75rem' }}>
            <a
              href={downloadAllUrl}
              download
              className="btn btn-primary btn-lg"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              <Archive size={18} />
              <span>Download All as ZIP ({formatBytes(session.totalSize)})</span>
            </a>
          </div>
        )}

        {/* Files List Card */}
        <div style={{
          backgroundColor: 'rgba(10, 13, 20, 0.7)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          marginBottom: '1.5rem'
        }}>
          <div style={{
            padding: '0.85rem 1.25rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            fontWeight: 600
          }}>
            <span>Files ({files.length})</span>
            <span className="mono">{formatBytes(session.totalSize)}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {files.map((file, idx) => {
              const fileDownloadUrl = getFileDownloadUrl(shareId, file.fileId, unlockToken || undefined);

              return (
                <div
                  key={file.fileId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem 1.25rem',
                    borderBottom: idx < files.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    gap: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: 1 }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(23, 33, 51, 0.8)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {getIcon(file.name, file.mimeType)}
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p 
                        title={file.name}
                        style={{
                          fontSize: '0.95rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {file.name}
                      </p>
                      <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <span className="mono">{formatBytes(file.size)}</span>
                        {typeof file.downloadCount === 'number' && file.downloadCount > 0 && (
                          <span>• Downloaded {file.downloadCount} {file.downloadCount === 1 ? 'time' : 'times'}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <a
                    href={fileDownloadUrl}
                    download={file.name}
                    className="btn btn-secondary btn-sm"
                    style={{ flexShrink: 0 }}
                  >
                    <Download size={14} />
                    <span>Download</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Single file primary download if only 1 file */}
        {files.length === 1 && (
          <div style={{ marginTop: '1rem' }}>
            <a
              href={getFileDownloadUrl(shareId, files[0].fileId, unlockToken || undefined)}
              download={files[0].name}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              <Download size={18} />
              <span>Download File ({formatBytes(files[0].size)})</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
