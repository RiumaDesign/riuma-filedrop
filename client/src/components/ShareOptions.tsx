import React, { useState } from 'react';
import { Clock, Shield, Lock, Eye, EyeOff } from 'lucide-react';
import type { UploadOptions } from '../types';

interface ShareOptionsProps {
  options: UploadOptions;
  onChange: (updated: UploadOptions) => void;
}

export const ShareOptions: React.FC<ShareOptionsProps> = ({ options, onChange }) => {
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [revealPassword, setRevealPassword] = useState(false);

  const expirationChoices: { label: string; value: UploadOptions['expiration'] }[] = [
    { label: '10 min', value: '10m' },
    { label: '30 min', value: '30m' },
    { label: '1 hour', value: '1h' },
    { label: '6 hours', value: '6h' },
    { label: '24 hours', value: '24h' }
  ];

  const handleExpirationChange = (value: UploadOptions['expiration']) => {
    onChange({ ...options, expiration: value });
  };

  const handlePasswordCheckboxToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setShowPasswordInput(isChecked);
    if (!isChecked) {
      onChange({ ...options, password: '' });
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...options, password: e.target.value });
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Expiration Section */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <Clock size={16} color="var(--accent-cyan)" />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Link Expiration
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            (Files auto-deleted after expiry)
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
          gap: '0.5rem'
        }}>
          {expirationChoices.map((choice) => {
            const isSelected = options.expiration === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => handleExpirationChange(choice.value)}
                style={{
                  padding: '0.6rem 0.5rem',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  borderRadius: 'var(--radius-md)',
                  border: isSelected ? '1px solid var(--accent-cyan)' : '1px solid var(--border-subtle)',
                  backgroundColor: isSelected ? 'rgba(56, 189, 248, 0.15)' : 'rgba(10, 13, 20, 0.6)',
                  color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem'
                }}
              >
                {isSelected && (
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-cyan)'
                  }} />
                )}
                {choice.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Password Protection Section */}
      <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
        <label style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.6rem', 
          cursor: 'pointer', 
          userSelect: 'none' 
        }}>
          <input
            type="checkbox"
            checked={showPasswordInput}
            onChange={handlePasswordCheckboxToggle}
            style={{
              width: '16px',
              height: '16px',
              accentColor: 'var(--accent-cyan)',
              cursor: 'pointer'
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Shield size={16} color={showPasswordInput ? "var(--accent-cyan)" : "var(--text-secondary)"} />
            <span style={{ 
              fontSize: '0.9rem', 
              fontWeight: 600, 
              color: showPasswordInput ? 'var(--text-primary)' : 'var(--text-secondary)' 
            }}>
              Protect with password (optional)
            </span>
          </div>
        </label>

        {showPasswordInput && (
          <div className="animate-fade-in" style={{ marginTop: '0.85rem', position: 'relative' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock 
                size={16} 
                color="var(--text-muted)" 
                style={{ position: 'absolute', left: '0.85rem', pointerEvents: 'none' }} 
              />
              <input
                type={revealPassword ? 'text' : 'password'}
                value={options.password || ''}
                onChange={handlePasswordChange}
                placeholder="Enter a secret password"
                className="input-text"
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setRevealPassword(!revealPassword)}
                className="btn btn-ghost"
                style={{
                  position: 'absolute',
                  right: '0.4rem',
                  padding: '0.4rem',
                  color: 'var(--text-muted)',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {revealPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem', marginLeft: '0.25rem' }}>
              Recipients will be required to enter this password to view and download files.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
