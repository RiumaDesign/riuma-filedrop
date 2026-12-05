import React from 'react';
import { Wifi, HelpCircle, HardDriveDownload } from 'lucide-react';
import type { ServerInfo } from '../types';

interface HeaderProps {
  serverInfo: ServerInfo | null;
  onOpenAbout: () => void;
  onReset?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ serverInfo, onOpenAbout, onReset }) => {
  return (
    <header style={{
      padding: '1.25rem 0',
      borderBottom: '1px solid var(--border-subtle)',
      backgroundColor: 'rgba(10, 13, 20, 0.7)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        {/* Brand */}
        <div 
          onClick={onReset}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.85rem', 
            cursor: onReset ? 'pointer' : 'default',
            userSelect: 'none'
          }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(56, 189, 248, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <HardDriveDownload size={22} color="#ffffff" strokeWidth={2.3} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ 
                fontSize: '1.15rem', 
                fontWeight: 800, 
                letterSpacing: '-0.02em',
                background: 'linear-gradient(to right, #ffffff, #cbd5e1)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                RIUMA FILEDROP
              </span>
              <span className="badge badge-cyan" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem' }}>
                v1.0
              </span>
            </div>
            <p style={{ 
              fontSize: '0.78rem', 
              color: 'var(--text-muted)', 
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}>
              <span>Drop</span>
              <span style={{ color: 'var(--accent-cyan)' }}>•</span>
              <span>Scan</span>
              <span style={{ color: 'var(--accent-cyan)' }}>•</span>
              <span>Share</span>
            </p>
          </div>
        </div>

        {/* Right status & actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* LAN IP badge */}
          {serverInfo && (
            <div 
              title={`Network IP: ${serverInfo.lanIp} (Devices on your Wi-Fi can connect directly)`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'rgba(23, 33, 51, 0.8)',
                border: '1px solid var(--border-subtle)',
                padding: '0.35rem 0.75rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}
            >
              <div className="pulse-dot" />
              <Wifi size={14} color="var(--accent-emerald)" />
              <span className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                {serverInfo.lanIp !== 'localhost' ? serverInfo.lanIp : '127.0.0.1'}
              </span>
            </div>
          )}

          {/* About / Help */}
          <button 
            onClick={onOpenAbout}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: '9999px', padding: '0.4rem 0.8rem' }}
            title="How Riuma FileDrop works"
          >
            <HelpCircle size={15} />
            <span>About</span>
          </button>
        </div>
      </div>
    </header>
  );
};
