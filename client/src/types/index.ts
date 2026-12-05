export interface SharedFile {
  fileId: string;
  name: string;
  size: number;
  mimeType: string;
  downloadCount?: number;
}

export interface ShareSession {
  id: string;
  createdAt: number;
  expiresAt: number;
  totalSize: number;
  filesCount?: number;
  hasPassword?: boolean;
  requiresPassword?: boolean;
  downloadsCount?: number;
  files?: SharedFile[];
  expired?: boolean;
}

export interface UploadOptions {
  expiration: '10m' | '30m' | '1h' | '6h' | '24h';
  password?: string;
}

export interface UploadProgressEvent {
  loaded: number;
  total: number;
  percentage: number;
  speedBytesPerSec: number;
  etaSeconds: number;
}

export interface ServerInfo {
  lanIp: string;
  port: number;
  clientPort: number;
  maxFileSize: number;
  maxFileSizeReadable: string;
  maxFiles: number;
  version: string;
}

export interface UploadResponse {
  success: boolean;
  shareId: string;
  localShareUrl: string;
  lanShareUrl: string;
  expiresAt: number;
  totalSize: number;
  filesCount: number;
  hasPassword: boolean;
  files: SharedFile[];
}
