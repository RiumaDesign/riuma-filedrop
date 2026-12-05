import React, { useState } from 'react';
import { DropZone } from '../components/DropZone';
import { FileList } from '../components/FileList';
import { ShareOptions } from '../components/ShareOptions';
import { UploadProgress } from '../components/UploadProgress';
import { ShareResult } from '../components/ShareResult';
import type { UploadOptions, UploadProgressEvent, UploadResponse, ServerInfo } from '../types';
import { uploadFilesWithProgress } from '../services/api';
import { formatBytes } from '../utils/format';
import { Send, AlertCircle, ShieldCheck, Zap, Globe } from 'lucide-react';

interface HomeProps {
  serverInfo: ServerInfo | null;
}

export const Home: React.FC<HomeProps> = ({ serverInfo }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [options, setOptions] = useState<UploadOptions>({
    expiration: '1h',
    password: ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgressEvent | null>(null);
  const [shareResult, setShareResult] = useState<UploadResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const maxFileSize = serverInfo?.maxFileSize || 100 * 1024 * 1024;
  const maxFileSizeReadable = serverInfo?.maxFileSizeReadable || '100 MB';

  const handleFilesSelected = (newFiles: File[]) => {
    setErrorMessage(null);

    // Filter files exceeding max individual size limit
    const validFiles: File[] = [];
    const oversizedFiles: string[] = [];

    newFiles.forEach(file => {
      if (file.size > maxFileSize) {
        oversizedFiles.push(file.name);
      } else {
        validFiles.push(file);
      }
    });

    if (oversizedFiles.length > 0) {
      setErrorMessage(
        `The following file(s) exceed the maximum allowed size of ${maxFileSizeReadable}: ${oversizedFiles.join(', ')}`
      );
    }

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    if (selectedFiles.length <= 1) {
      setErrorMessage(null);
    }
  };

  const handleClearAll = () => {
    setSelectedFiles([]);
    setErrorMessage(null);
  };

  const handleStartUpload = async () => {
    if (selectedFiles.length === 0) return;

    try {
      setIsUploading(true);
      setErrorMessage(null);
      setUploadProgress(null);

      const response = await uploadFilesWithProgress(
        selectedFiles,
        options,
        (progress) => {
          setUploadProgress(progress);
        }
      );

      setShareResult(response);
      setSelectedFiles([]);
    } catch (err: any) {
      setErrorMessage(err.message || 'File upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleResetToUpload = () => {
    setShareResult(null);
    setSelectedFiles([]);
    setUploadProgress(null);
    setErrorMessage(null);
    setOptions({ expiration: '1h', password: '' });
  };

  return (
    <main className="container" style={{ padding: '3.5rem 1rem 5rem', maxWidth: '720px' }}>
      {/* If Share is already created */}
      {shareResult ? (
        <ShareResult result={shareResult} onShareAnother={handleResetToUpload} />
      ) : isUploading ? (
        /* Uploading State */
        <UploadProgress progress={uploadProgress} filesCount={selectedFiles.length} />
      ) : (
        /* Normal Drop & Staging Flow */
        <div>
          {/* Hero Header */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h1 style={{ 
              fontSize: '2.6rem', 
              fontWeight: 800, 
              lineHeight: 1.15,
              letterSpacing: '-0.03em', 
              marginBottom: '0.85rem' 
            }}>
              Share files.<br />
              <span style={{
                background: 'linear-gradient(135deg, #38bdf8 0%, #3b82f6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                No account required.
              </span>
            </h1>
            <p style={{ 
              color: 'var(--text-secondary)', 
              fontSize: '1.05rem', 
              maxWidth: '460px', 
              margin: '0 auto',
              lineHeight: 1.5
            }}>
              Transfer files between your devices simply, privately, and fast over your local Wi-Fi network.
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div 
              className="animate-fade-in"
              style={{
                backgroundColor: 'rgba(244, 63, 94, 0.12)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#fca5a5',
                padding: '0.9rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '0.9rem'
              }}
            >
              <AlertCircle size={18} color="var(--accent-rose)" style={{ flexShrink: 0 }} />
              <div>{errorMessage}</div>
            </div>
          )}

          {/* Drag & Drop Area */}
          <div style={{ marginBottom: selectedFiles.length > 0 ? '1.5rem' : '3rem' }}>
            <DropZone 
              onFilesSelected={handleFilesSelected}
              maxFileSizeReadable={maxFileSizeReadable}
            />
          </div>

          {/* Staged Files & Options */}
          {selectedFiles.length > 0 && (
            <div className="animate-fade-in">
              <FileList 
                files={selectedFiles}
                onRemoveFile={handleRemoveFile}
                onClearAll={handleClearAll}
                onAddMore={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.multiple = true;
                  input.onchange = (e: any) => {
                    if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                  };
                  input.click();
                }}
              />

              <ShareOptions 
                options={options}
                onChange={setOptions}
              />

              {/* Upload Action Button */}
              <button
                type="button"
                onClick={handleStartUpload}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginBottom: '3rem' }}
              >
                <Send size={18} />
                <span>
                  Share {selectedFiles.length} {selectedFiles.length === 1 ? 'File' : 'Files'} ({formatBytes(selectedFiles.reduce((acc, f) => acc + f.size, 0))})
                </span>
              </button>
            </div>
          )}

          {/* Feature Highlights Footer */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '1.5rem',
            textAlign: 'center',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-subtle)'
          }}>
            <div>
              <div style={{ color: 'var(--accent-cyan)', marginBottom: '0.35rem', display: 'flex', justifyContent: 'center' }}>
                <Zap size={22} />
              </div>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.2rem' }}>Fast</h5>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Direct Wi-Fi speeds</p>
            </div>

            <div>
              <div style={{ color: 'var(--accent-emerald)', marginBottom: '0.35rem', display: 'flex', justifyContent: 'center' }}>
                <Globe size={22} />
              </div>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.2rem' }}>No Account</h5>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Zero signup required</p>
            </div>

            <div>
              <div style={{ color: 'var(--accent-cyan)', marginBottom: '0.35rem', display: 'flex', justifyContent: 'center' }}>
                <ShieldCheck size={22} />
              </div>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.2rem' }}>Private</h5>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Files stay on local LAN</p>
            </div>

            <div>
              <div style={{ color: 'var(--accent-amber)', marginBottom: '0.35rem', display: 'flex', justifyContent: 'center' }}>
                <ShieldCheck size={22} />
              </div>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.2rem' }}>Auto-expiring</h5>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Purged automatically</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
