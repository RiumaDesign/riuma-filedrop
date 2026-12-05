import type { ServerInfo, UploadOptions, UploadProgressEvent, UploadResponse, ShareSession } from '../types';

const API_BASE = '/api';

export async function fetchServerInfo(): Promise<ServerInfo> {
  const res = await fetch(`${API_BASE}/info`);
  if (!res.ok) {
    throw new Error('Failed to retrieve server information');
  }
  return res.json();
}

export function uploadFilesWithProgress(
  files: File[],
  options: UploadOptions,
  onProgress?: (progress: UploadProgressEvent) => void
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    files.forEach(file => {
      formData.append('files', file);
    });

    formData.append('expiration', options.expiration);
    if (options.password && options.password.trim()) {
      formData.append('password', options.password.trim());
    }

    const startTime = Date.now();

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const now = Date.now();
        const durationSec = (now - startTime) / 1000;
        const percentage = Math.round((event.loaded / event.total) * 100);

        let speed = 0;
        let eta = 0;

        if (durationSec > 0.3) {
          speed = event.loaded / durationSec; // bytes per sec
          const remainingBytes = event.total - event.loaded;
          eta = speed > 0 ? Math.ceil(remainingBytes / speed) : 0;
        }

        if (onProgress) {
          onProgress({
            loaded: event.loaded,
            total: event.total,
            percentage,
            speedBytesPerSec: speed,
            etaSeconds: eta
          });
        }
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response: UploadResponse = JSON.parse(xhr.responseText);
          resolve(response);
        } catch {
          reject(new Error('Invalid response format from server'));
        }
      } else {
        try {
          const errorObj = JSON.parse(xhr.responseText);
          reject(new Error(errorObj.error || `Upload failed with status ${xhr.status}`));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during file upload. Please check connection.'));
    };

    xhr.open('POST', `${API_BASE}/upload`);
    xhr.send(formData);
  });
}

export async function fetchShareSession(shareId: string, token?: string): Promise<ShareSession> {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/share/${shareId}`, { headers });
  if (res.status === 410) {
    const data = await res.json();
    return { id: shareId, createdAt: 0, expiresAt: 0, totalSize: 0, expired: true, ...data };
  }
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to fetch share session (${res.status})`);
  }
  return res.json();
}

export async function unlockShareSession(shareId: string, password: string): Promise<{ success: boolean; token: string; files: any[]; expiresAt: number; totalSize: number }> {
  const res = await fetch(`${API_BASE}/share/${shareId}/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to unlock with password');
  }

  return res.json();
}

export function getFileDownloadUrl(shareId: string, fileId: string, token?: string): string {
  let url = `${API_BASE}/share/${shareId}/download/${fileId}`;
  if (token) {
    url += `?token=${encodeURIComponent(token)}`;
  }
  return url;
}

export function getDownloadAllUrl(shareId: string, token?: string): string {
  let url = `${API_BASE}/share/${shareId}/download-all`;
  if (token) {
    url += `?token=${encodeURIComponent(token)}`;
  }
  return url;
}
