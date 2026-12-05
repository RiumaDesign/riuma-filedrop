import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import os from 'os';
import archiver from 'archiver';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

import {
  UPLOADS_DIR,
  createSession,
  getSession,
  verifyPassword,
  getFilePath,
  incrementDownload,
  deleteSession
} from './services/storage.js';
import { startCleanupService } from './services/cleanup.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const CLIENT_PORT = process.env.CLIENT_PORT || 5173;

// 100MB default max file size (in bytes)
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE_BYTES || '', 10) || 100 * 1024 * 1024;
const MAX_FILES_PER_UPLOAD = 30;

// Setup temp folder for uploads
const TEMP_DIR = path.join(UPLOADS_DIR, 'temp');
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Multer configuration
const upload = multer({
  dest: TEMP_DIR,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES_PER_UPLOAD
  }
});

app.use(cors());
app.use(express.json());

// Helper to get local LAN IPv4 address
export function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Look for external IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        // Prioritize Wi-Fi and Ethernet interfaces
        const lowerName = name.toLowerCase();
        const isVirtual = lowerName.includes('virtual') || lowerName.includes('wsl') || lowerName.includes('vEthernet') || lowerName.includes('docker');
        candidates.push({
          address: iface.address,
          name,
          priority: isVirtual ? 1 : 2
        });
      }
    }
  }

  candidates.sort((a, b) => b.priority - a.priority);
  return candidates.length > 0 ? candidates[0].address : 'localhost';
}

// System & Network Info API
app.get('/api/info', (req, res) => {
  const lanIp = getLocalIpAddress();
  res.json({
    lanIp,
    port: PORT,
    clientPort: CLIENT_PORT,
    maxFileSize: MAX_FILE_SIZE,
    maxFileSizeReadable: `${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB`,
    maxFiles: MAX_FILES_PER_UPLOAD,
    version: '1.0.0'
  });
});

// Upload endpoint
app.post('/api/upload', (req, res) => {
  upload.array('files', MAX_FILES_PER_UPLOAD)(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: `File exceeds the maximum allowed size of ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB.`
        });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          error: `Maximum ${MAX_FILES_PER_UPLOAD} files allowed per upload.`
        });
      }
      return res.status(400).json({ error: err.message || 'File upload failed' });
    }

    try {
      const files = req.files;
      if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const { expiration, password } = req.body;
      const session = await createSession({
        files,
        expiration: expiration || '1h',
        password: password || null
      });

      const lanIp = getLocalIpAddress();
      const originHost = req.get('host');
      const protocol = req.protocol;

      // In production, backend serves the client on PORT. In dev, client runs on CLIENT_PORT
      const isProduction = process.env.NODE_ENV === 'production' || fs.existsSync(path.resolve(__dirname, '../../client/dist'));
      const shareBasePort = isProduction ? PORT : CLIENT_PORT;

      const localShareUrl = `${protocol}://localhost:${shareBasePort}/share/${session.id}`;
      const lanShareUrl = `${protocol}://${lanIp}:${shareBasePort}/share/${session.id}`;

      res.status(201).json({
        success: true,
        shareId: session.id,
        localShareUrl,
        lanShareUrl,
        expiresAt: session.expiresAt,
        totalSize: session.totalSize,
        filesCount: session.files.length,
        hasPassword: session.hasPassword,
        files: session.files.map(f => ({
          fileId: f.fileId,
          name: f.originalName,
          size: f.size,
          mimeType: f.mimeType
        }))
      });
    } catch (uploadError) {
      console.error('[Upload] Error processing upload:', uploadError);
      res.status(500).json({ error: 'Internal server error processing files' });
    }
  });
});

// Get share session details
app.get('/api/share/:id', async (req, res) => {
  const { id } = req.params;
  const session = getSession(id);

  if (!session) {
    return res.status(404).json({ error: 'Share session not found or does not exist.' });
  }

  if (session.expired) {
    await deleteSession(id);
    return res.status(410).json({
      expired: true,
      error: 'This file share has expired. Files have been automatically removed.'
    });
  }

  // Check if password protected
  if (session.hasPassword) {
    const authHeader = req.headers.authorization;
    const pwdQuery = req.query.pwd;
    let unlocked = false;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const providedPwd = Buffer.from(authHeader.slice(7), 'base64').toString('utf-8');
      unlocked = await verifyPassword(id, providedPwd);
    } else if (pwdQuery) {
      unlocked = await verifyPassword(id, String(pwdQuery));
    }

    if (!unlocked) {
      return res.json({
        id: session.id,
        requiresPassword: true,
        hasPassword: true,
        expiresAt: session.expiresAt,
        filesCount: session.files.length,
        totalSize: session.totalSize,
        createdAt: session.createdAt
      });
    }
  }

  // Return public session information
  res.json({
    id: session.id,
    requiresPassword: false,
    hasPassword: session.hasPassword,
    expiresAt: session.expiresAt,
    createdAt: session.createdAt,
    totalSize: session.totalSize,
    downloadsCount: session.downloadsCount,
    files: session.files.map(f => ({
      fileId: f.fileId,
      name: f.originalName,
      size: f.size,
      mimeType: f.mimeType,
      downloadCount: f.downloadCount
    }))
  });
});

// Unlock password protected share
app.post('/api/share/:id/unlock', async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  const session = getSession(id);
  if (!session) {
    return res.status(404).json({ error: 'Share session not found' });
  }

  if (session.expired) {
    await deleteSession(id);
    return res.status(410).json({ expired: true, error: 'This file share has expired.' });
  }

  if (!session.hasPassword) {
    return res.json({ success: true, message: 'No password required' });
  }

  const isValid = await verifyPassword(id, password);
  if (!isValid) {
    return res.status(401).json({ error: 'Incorrect password. Please try again.' });
  }

  // Generate simple unlock token (base64 encoded password for subsequent requests)
  const token = Buffer.from(password).toString('base64');

  res.json({
    success: true,
    token,
    files: session.files.map(f => ({
      fileId: f.fileId,
      name: f.originalName,
      size: f.size,
      mimeType: f.mimeType,
      downloadCount: f.downloadCount
    })),
    expiresAt: session.expiresAt,
    totalSize: session.totalSize
  });
});

// Download single file
app.get('/api/share/:id/download/:fileId', async (req, res) => {
  const { id, fileId } = req.params;
  const session = getSession(id);

  if (!session) {
    return res.status(404).send('Share session not found.');
  }

  if (session.expired) {
    await deleteSession(id);
    return res.status(410).send('This file share has expired.');
  }

  // Password verification
  if (session.hasPassword) {
    const token = req.query.token;
    const pwd = req.query.pwd;
    let unlocked = false;

    if (token) {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      unlocked = await verifyPassword(id, decoded);
    } else if (pwd) {
      unlocked = await verifyPassword(id, pwd);
    }

    if (!unlocked) {
      return res.status(401).send('Unauthorized: Password required to download.');
    }
  }

  try {
    const fileResult = getFilePath(id, fileId);
    if (!fileResult) {
      return res.status(404).send('File not found.');
    }

    incrementDownload(id, fileId);

    res.setHeader('Content-Type', fileResult.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileResult.originalName)}"`);
    res.setHeader('Content-Length', fileResult.size);

    const fileStream = fs.createReadStream(fileResult.fullPath);
    fileStream.pipe(res);
  } catch (err) {
    console.error('[Download] Error streaming file:', err);
    res.status(500).send('Failed to download file.');
  }
});

// Download all files as a ZIP archive
app.get('/api/share/:id/download-all', async (req, res) => {
  const { id } = req.params;
  const session = getSession(id);

  if (!session) {
    return res.status(404).send('Share session not found.');
  }

  if (session.expired) {
    await deleteSession(id);
    return res.status(410).send('This file share has expired.');
  }

  // Password verification
  if (session.hasPassword) {
    const token = req.query.token;
    const pwd = req.query.pwd;
    let unlocked = false;

    if (token) {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      unlocked = await verifyPassword(id, decoded);
    } else if (pwd) {
      unlocked = await verifyPassword(id, pwd);
    }

    if (!unlocked) {
      return res.status(401).send('Unauthorized: Password required.');
    }
  }

  try {
    incrementDownload(id);

    const zipFilename = `Riuma_FileDrop_${id}.zip`;
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);

    const archive = archiver('zip', {
      zlib: { level: 6 } // Good balance between speed and compression
    });

    archive.on('error', (err) => {
      console.error('[Archiver] Error creating ZIP:', err);
      if (!res.headersSent) {
        res.status(500).send('Error generating ZIP archive.');
      }
    });

    archive.pipe(res);

    for (const file of session.files) {
      const fileResult = getFilePath(id, file.fileId);
      if (fileResult) {
        archive.file(fileResult.fullPath, { name: fileResult.originalName });
      }
    }

    await archive.finalize();
  } catch (err) {
    console.error('[Archiver] Stream error:', err);
    if (!res.headersSent) {
      res.status(500).send('Internal server error.');
    }
  }
});

// Production: serve built client app
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLocalIpAddress();
  console.log(`\n======================================================`);
  console.log(`🚀 Riuma FileDrop Server running!`);
  console.log(`📡 Local:   http://localhost:${PORT}`);
  console.log(`📶 Network: http://${lanIp}:${PORT}`);
  console.log(`⚡ Max file size: ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB`);
  console.log(`======================================================\n`);

  startCleanupService();
});
