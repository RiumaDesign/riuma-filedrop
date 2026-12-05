import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
export const METADATA_FILE = path.join(UPLOADS_DIR, 'metadata.json');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// In-memory sessions store, backed by metadata.json
let sessions = {};

// Load existing metadata if available
try {
  if (fs.existsSync(METADATA_FILE)) {
    const data = fs.readFileSync(METADATA_FILE, 'utf-8');
    sessions = JSON.parse(data);
  }
} catch (err) {
  console.error('[Storage] Error loading metadata:', err);
  sessions = {};
}

function saveMetadata() {
  try {
    fs.writeFileSync(METADATA_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Storage] Error saving metadata:', err);
  }
}

// Sanitize filename to prevent directory traversal and illegal characters
export function sanitizeFileName(name) {
  if (!name || typeof name !== 'string') return 'file';
  // Strip null bytes and control chars
  let clean = name.replace(/\0/g, '').replace(/[\r\n\t]/g, '');
  // Extract base filename (removes directory components)
  clean = path.basename(clean);
  // Replace potentially dangerous characters
  clean = clean.replace(/[^a-zA-Z0-9.\-_ ()[\]]/g, '_');
  // Trim spaces and dots
  clean = clean.trim().replace(/^\.+/, '');
  return clean || 'file_' + Date.now();
}

// Generate cryptographically random, friendly share code (e.g. 6 chars like a8f92x)
export function generateShareId(length = 6) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789'; // human friendly, no 0/O, 1/l
  let result = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

// Parse expiration string into milliseconds
export function parseDuration(durationStr) {
  switch (durationStr) {
    case '10m': return 10 * 60 * 1000;
    case '30m': return 30 * 60 * 1000;
    case '1h':  return 60 * 60 * 1000;
    case '6h':  return 6 * 60 * 60 * 1000;
    case '24h': return 24 * 60 * 60 * 1000;
    default:    return 60 * 60 * 1000; // default 1 hour
  }
}

export async function createSession({ files, expiration = '1h', password = null }) {
  let shareId;
  let attempts = 0;
  do {
    shareId = generateShareId(6);
    attempts++;
  } while (sessions[shareId] && attempts < 10);

  const sessionDir = path.join(UPLOADS_DIR, shareId);
  await fs.promises.mkdir(sessionDir, { recursive: true });

  const now = Date.now();
  const durationMs = parseDuration(expiration);
  const expiresAt = now + durationMs;

  let passwordHash = null;
  if (password && typeof password === 'string' && password.trim().length > 0) {
    passwordHash = await bcrypt.hash(password.trim(), 10);
  }

  const processedFiles = [];
  let totalSize = 0;

  for (let i = 0; i < files.length; i++) {
    const rawFile = files[i];
    const sanitizedName = sanitizeFileName(rawFile.originalname || `file_${i + 1}`);
    const fileId = crypto.randomBytes(4).toString('hex');
    const storedName = `${fileId}_${sanitizedName}`;
    const destinationPath = path.join(sessionDir, storedName);

    // Move file from multer temp to session directory
    await fs.promises.rename(rawFile.path, destinationPath);

    totalSize += rawFile.size;
    processedFiles.push({
      fileId,
      originalName: sanitizedName,
      storedName,
      size: rawFile.size,
      mimeType: rawFile.mimetype || 'application/octet-stream',
      downloadCount: 0
    });
  }

  const sessionData = {
    id: shareId,
    createdAt: now,
    expiresAt,
    expirationOption: expiration,
    hasPassword: !!passwordHash,
    passwordHash,
    totalSize,
    downloadsCount: 0,
    files: processedFiles
  };

  sessions[shareId] = sessionData;
  saveMetadata();

  return sessionData;
}

export function getSession(shareId) {
  const session = sessions[shareId];
  if (!session) return null;

  // Check if expired
  if (Date.now() >= session.expiresAt) {
    return { ...session, expired: true };
  }

  return { ...session, expired: false };
}

export async function verifyPassword(shareId, password) {
  const session = sessions[shareId];
  if (!session || !session.hasPassword) return false;
  if (!password) return false;
  return await bcrypt.compare(password, session.passwordHash);
}

export function getFilePath(shareId, fileId) {
  const session = sessions[shareId];
  if (!session) return null;

  const fileInfo = session.files.find(f => f.fileId === fileId);
  if (!fileInfo) return null;

  const sessionDir = path.join(UPLOADS_DIR, shareId);
  const fullPath = path.resolve(sessionDir, fileInfo.storedName);

  // Path traversal safety check
  if (!fullPath.startsWith(sessionDir)) {
    throw new Error('Access denied: Invalid file path');
  }

  if (!fs.existsSync(fullPath)) return null;

  return {
    fullPath,
    originalName: fileInfo.originalName,
    mimeType: fileInfo.mimeType,
    size: fileInfo.size,
    fileInfo
  };
}

export function incrementDownload(shareId, fileId = null) {
  const session = sessions[shareId];
  if (!session) return;

  session.downloadsCount = (session.downloadsCount || 0) + 1;
  if (fileId) {
    const file = session.files.find(f => f.fileId === fileId);
    if (file) {
      file.downloadCount = (file.downloadCount || 0) + 1;
    }
  }
  saveMetadata();
}

export async function deleteSession(shareId) {
  try {
    const sessionDir = path.join(UPLOADS_DIR, shareId);
    if (fs.existsSync(sessionDir)) {
      await fs.promises.rm(sessionDir, { recursive: true, force: true });
    }
    delete sessions[shareId];
    saveMetadata();
    console.log(`[Storage] Deleted expired session: ${shareId}`);
  } catch (err) {
    console.error(`[Storage] Failed to delete session ${shareId}:`, err);
  }
}

export function getAllSessions() {
  return sessions;
}
