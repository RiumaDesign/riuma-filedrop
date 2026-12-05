import React from 'react';
import { ArrowUpCircle } from 'lucide-react';
import type { UploadProgressEvent } from '../types';
import { formatBytes, formatSpeed } from '../utils/format';

interface UploadProgressProps {
  progress: UploadProgressEvent | null;
  filesCount: number;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({ progress, filesCount }) => {
  const percentage = progress ? progress.percentage : 0;
  const loadedFormatted = progress ? formatBytes(progress.loaded) : '0 B';
  const totalFormatted = progress ? formatBytes(progress.total) : '0 B';
  const speedFormatted = progress ? formatSpeed(progress.speedBytesPerSec) : '';
  const etaText = progress && progress.etaSeconds > 0 
    ? `Estimated time: ~${progress.etaSeconds}s`
    : 'Calculating time remaining...';

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
      <div style={{
        width: '60px',
        height: '60px',
        margin: '0 auto 1.25rem',
        borderRadius: '50%',
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 25px rgba(56, 189, 248, 0.2)'
      }}>
        <ArrowUpCircle size={32} color="var(--accent-cyan)" />
      </div>

      <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.35rem' }}>
        Uploading {filesCount} {filesCount === 1 ? 'file' : 'files'}...
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
        Preparing your local share session. Please keep this tab open.
      </p>

      {/* Progress Bar Container */}
      <div style={{
        height: '14px',
        width: '100%',
        backgroundColor: 'rgba(10, 13, 20, 0.8)',
        borderRadius: '9999px',
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        position: 'relative',
        marginBottom: '1rem'
      }}>
        <div 
          className="shimmer-progress"
          style={{
            height: '100%',
            width: `${Math.max(percentage, 5)}%`,
            borderRadius: '9999px',
            transition: 'width 0.2s ease',
            boxShadow: '0 0 15px rgba(56, 189, 248, 0.6)'
          }}
        />
      </div>

      {/* Numerical Stats */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.85rem',
        color: 'var(--text-secondary)',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
            {percentage}%
          </span>
          <span>({loadedFormatted} / {totalFormatted})</span>
        </div>

        <div>
          {speedFormatted && (
            <span style={{ color: 'var(--accent-emerald)', fontWeight: 600, marginRight: '0.75rem' }}>
              {speedFormatted}
            </span>
          )}
          <span style={{ color: 'var(--text-muted)' }}>
            {etaText}
          </span>
        </div>
      </div>
    </div>
  );
};
