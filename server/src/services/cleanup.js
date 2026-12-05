import fs from 'fs';
import path from 'path';
import { getAllSessions, deleteSession, UPLOADS_DIR } from './storage.js';

let cleanupTimer = null;

export function startCleanupService(intervalMs = 30000) {
  if (cleanupTimer) clearInterval(cleanupTimer);

  console.log('[Cleanup] Expiration cleanup service started (interval: 30s)');

  // Run initial sweep
  runCleanup();

  cleanupTimer = setInterval(() => {
    runCleanup();
  }, intervalMs);
}

export function stopCleanupService() {
  if (cleanupTimer) {
    clearInterval(cleanupTimer);
    cleanupTimer = null;
    console.log('[Cleanup] Cleanup service stopped');
  }
}

export async function runCleanup() {
  const sessions = getAllSessions();
  const now = Date.now();
  let count = 0;

  for (const [id, session] of Object.entries(sessions)) {
    if (now >= session.expiresAt) {
      count++;
      await deleteSession(id);
    }
  }

  // Also clean up any lingering files in uploads/temp older than 30 minutes
  try {
    const tempDir = path.join(UPLOADS_DIR, 'temp');
    if (fs.existsSync(tempDir)) {
      const files = await fs.promises.readdir(tempDir);
      for (const file of files) {
        const filePath = path.join(tempDir, file);
        const stats = await fs.promises.stat(filePath);
        if (now - stats.mtimeMs > 30 * 60 * 1000) {
          await fs.promises.unlink(filePath).catch(() => {});
        }
      }
    }
  } catch (err) {
    console.error('[Cleanup] Error during temp folder cleanup:', err);
  }

  if (count > 0) {
    console.log(`[Cleanup] Successfully purged ${count} expired share session(s).`);
  }
}
