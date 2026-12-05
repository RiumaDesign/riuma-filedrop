import React from 'react';
import { X, Wifi, Shield, Zap, Trash2, Smartphone, Laptop } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem'
      }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="glass-panel animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '560px',
          padding: '2rem',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <button
          onClick={onClose}
          className="btn btn-ghost btn-sm"
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            padding: 0
          }}
        >
          <X size={18} />
        </button>

        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          About Riuma FileDrop
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.75rem' }}>
          A simple, private, and temporary local file sharing tool for devices on the same network.
        </p>

        {/* LAN Diagram */}
        <div style={{
          backgroundColor: 'rgba(10, 13, 20, 0.7)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          textAlign: 'center',
          marginBottom: '1.75rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.5rem',
            color: 'var(--text-primary)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
              <Laptop size={28} color="var(--accent-cyan)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Laptop / PC</span>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.2rem',
              color: 'var(--accent-emerald)'
            }}>
              <Wifi size={24} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Local Wi-Fi (LAN)</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Direct Transfer</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
              <Smartphone size={28} color="var(--accent-cyan)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Smartphone</span>
            </div>
          </div>
        </div>

        {/* Feature List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', gap: '0.85rem' }}>
            <Zap size={20} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h5 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.15rem' }}>Zero Cloud, Zero Login</h5>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                No registration, Google Drive, WhatsApp compression, or third-party cloud uploads. Files stay entirely inside your local network.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem' }}>
            <Shield size={20} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h5 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.15rem' }}>Encrypted & Password Protected</h5>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Protect sensitive transfers with optional bcrypt-hashed passwords and randomized unguessable session IDs.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem' }}>
            <Trash2 size={20} color="var(--accent-amber)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h5 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.15rem' }}>Automatic Expiration & Cleanup</h5>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Sessions auto-expire (10m, 30m, 1h, 6h, 24h). Expired files are permanently purged from disk automatically.
              </p>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="btn btn-primary"
          style={{ width: '100%' }}
        >
          Got it
        </button>
      </div>
    </div>
  );
};
