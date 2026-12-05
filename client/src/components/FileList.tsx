import React from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  Film, 
  Music, 
  Archive, 
  Code, 
  File, 
  X, 
  Trash2, 
  Plus 
} from 'lucide-react';
import { formatBytes, getFileCategory } from '../utils/format';

interface FileListProps {
  files: File[];
  onRemoveFile: (index: number) => void;
  onClearAll: () => void;
  onAddMore: () => void;
}

export const FileList: React.FC<FileListProps> = ({
  files,
  onRemoveFile,
  onClearAll,
  onAddMore
}) => {
  const totalSize = files.reduce((acc, f) => acc + f.size, 0);

  const getIcon = (filename: string, type: string) => {
    const category = getFileCategory(filename, type);
    switch (category) {
      case 'image':   return <ImageIcon size={18} color="#38bdf8" />;
      case 'video':   return <Film size={18} color="#c084fc" />;
      case 'audio':   return <Music size={18} color="#f472b6" />;
      case 'pdf':     return <FileText size={18} color="#f87171" />;
      case 'archive': return <Archive size={18} color="#fbbf24" />;
      case 'code':    return <Code size={18} color="#34d399" />;
      default:        return <File size={18} color="#94a3b8" />;
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Header bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem',
        paddingBottom: '0.75rem',
        borderBottom: '1px solid var(--border-subtle)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>
            Selected Files ({files.length})
          </h4>
          <span className="badge badge-cyan mono">
            {formatBytes(totalSize)}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            type="button" 
            onClick={onAddMore}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
          >
            <Plus size={14} />
            <span>Add More</span>
          </button>
          <button 
            type="button" 
            onClick={onClearAll}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem', color: 'var(--accent-rose)' }}
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Files List */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        maxHeight: '260px',
        overflowY: 'auto',
        paddingRight: '0.25rem'
      }}>
        {files.map((file, idx) => (
          <div 
            key={`${file.name}-${idx}-${file.size}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(10, 13, 20, 0.6)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem 0.85rem',
              transition: 'background-color 0.15s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0, flex: 1 }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                backgroundColor: 'rgba(23, 33, 51, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {getIcon(file.name, file.type)}
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <p 
                  title={file.name}
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {file.name}
                </p>
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {formatBytes(file.size)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRemoveFile(idx)}
              className="btn btn-ghost btn-sm"
              title="Remove file"
              style={{
                width: '28px',
                height: '28px',
                padding: 0,
                borderRadius: '50%',
                color: 'var(--text-muted)',
                flexShrink: 0
              }}
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
