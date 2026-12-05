import React, { useState, useRef } from 'react';
import { UploadCloud, Plus, FileText, Image, Film, Archive } from 'lucide-react';

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
  maxFileSizeReadable: string;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesSelected, maxFileSizeReadable }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      onFilesSelected(filesArray);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      onFilesSelected(filesArray);
      // Reset input value so re-selecting same file works
      e.target.value = '';
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      style={{
        border: `2px dashed ${isDragOver ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
        backgroundColor: isDragOver ? 'rgba(56, 189, 248, 0.08)' : 'rgba(16, 22, 34, 0.4)',
        borderRadius: 'var(--radius-xl)',
        padding: '3.5rem 1.5rem',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isDragOver ? '0 0 30px rgba(56, 189, 248, 0.25)' : 'none',
        transform: isDragOver ? 'scale(1.01)' : 'scale(1)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <input 
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
      />

      {/* Decorative Glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '260px',
        height: '260px',
        background: isDragOver ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        transition: 'all 0.3s ease'
      }} />

      {/* Center Icon */}
      <div style={{
        width: '74px',
        height: '74px',
        margin: '0 auto 1.5rem',
        borderRadius: '20px',
        background: isDragOver 
          ? 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' 
          : 'rgba(23, 33, 51, 0.9)',
        border: `1px solid ${isDragOver ? '#38bdf8' : 'var(--border-subtle)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease',
        boxShadow: isDragOver ? '0 10px 25px rgba(56, 189, 248, 0.4)' : '0 4px 15px rgba(0, 0, 0, 0.3)'
      }}>
        {isDragOver ? (
          <Plus size={36} color="#ffffff" strokeWidth={2.5} />
        ) : (
          <UploadCloud size={34} color="var(--accent-cyan)" strokeWidth={1.8} />
        )}
      </div>

      <h3 style={{ 
        fontSize: '1.4rem', 
        fontWeight: 700, 
        marginBottom: '0.5rem',
        letterSpacing: '-0.01em',
        color: 'var(--text-primary)'
      }}>
        {isDragOver ? 'Release to drop your files' : 'Drop your files here'}
      </h3>

      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.75rem' }}>
        or <span style={{ color: 'var(--accent-cyan)', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '3px' }}>browse from your device</span>
      </p>

      {/* Pill formats */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0.5rem',
        maxWidth: '500px',
        margin: '0 auto 1rem'
      }}>
        <span className="badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-secondary)' }}>
          <FileText size={12} /> PDF & Documents
        </span>
        <span className="badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-secondary)' }}>
          <Image size={12} /> JPG, PNG & Images
        </span>
        <span className="badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-secondary)' }}>
          <Film size={12} /> MP4 & Media
        </span>
        <span className="badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-secondary)' }}>
          <Archive size={12} /> ZIP & Archives
        </span>
      </div>

      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Max {maxFileSizeReadable} per file • Multiple files supported
      </div>
    </div>
  );
};
