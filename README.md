# Riuma FileDrop

> **Drop. Scan. Share.**  
> A simple, private, and temporary file-sharing tool for devices on the same local network.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19-cyan.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.x-blue.svg)

---

## 💡 The Concept

Transferring a photo, PDF, or video from your PC to your phone (or vice versa) often requires emailing yourself, uploading to Google Drive, or using WhatsApp Web—causing unnecessary cloud uploads, compression, and privacy risks.

**Riuma FileDrop** solves this by keeping your files on your local machine and streaming them over your local Wi-Fi network:

```text
Laptop ───── Wi-Fi (LAN) ───── Smartphone / Tablet
   │                                   │
   └────────── Riuma FileDrop ─────────┘
```

**Zero external cloud. Zero login. Zero hassle.**

---

## ✨ Features

### 1. 🗂️ Drag & Drop Multi-file Upload
- Intuitive drag-and-drop zone with animated glowing states.
- Batch multiple files (PDF, DOCX, JPG, PNG, MP4, ZIP, etc.) into a **single share session**.
- Real-time client-side and server-side file size validation (Default limit: 100 MB per file, configurable).

### 2. 📱 Instant QR Code & Network Link
- Auto-detects your local LAN IPv4 address (e.g. `http://192.168.1.10:3001/share/a8F92x`).
- Generates a high-contrast scannable QR Code that phones on the same Wi-Fi can scan directly with their camera.
- One-click link copying with feedback.

### 3. ⏳ Auto-Expiration & Disk Cleanup
- Choose session lifespan: **10 minutes**, **30 minutes**, **1 hour** (default), **6 hours**, or **24 hours**.
- Background cleanup worker periodically purges expired files and directories permanently from disk.

### 4. 🔒 Optional Password Protection
- Protect sensitive transfers with an optional password.
- Passwords are securely hashed with **bcrypt** on the server (never stored as plaintext).
- Files and download links are hidden until the recipient unlocks with the correct password.

### 5. 📦 Download All as ZIP (V2)
- One-click **"Download All"** streams a dynamically generated `.zip` archive using streaming compression (`archiver`), saving recipient time and bandwidth.
- Individual file download buttons with download hit counters.

### 6. 📊 Real-Time Upload Progress
- Accurate progress bar with percentage, uploaded MB / total MB, transfer speed, and estimated time remaining (ETA).

---

## 🛡️ Security Best Practices

- **Random Unguessable IDs:** Cryptographically secure short IDs (e.g., `qfpsff`).
- **Path Traversal Protection:** All file paths are strictly resolved within isolated `uploads/<shareId>/` subdirectories.
- **Filename Sanitization:** Strips directory indicators (`../`), control characters, and dangerous symbols.
- **No Direct Upload Directory Exposure:** Files are served through controlled streaming endpoints that enforce expiration and password checks.
- **Auto Cleanup:** Background worker purges expired sessions every 30 seconds.

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ or v20+

### Installation

Clone and install dependencies for both client and server:

```bash
# Install root dependencies
npm install

# Install server dependencies
npm --prefix server install

# Install client dependencies
npm --prefix client install
```

### Running Locally (Production Mode)

Build the React frontend and run the unified server:

```bash
# Build client
npm run build:client

# Start server (serves both API & Frontend on port 3001)
npm start
```

Visit:
- **Local:** `http://localhost:3001`
- **Network (Wi-Fi):** `http://<YOUR_LAN_IP>:3001`

### Running in Development Mode

Run backend and Vite hot-reloading dev server simultaneously:

```bash
npm run dev
```

- Vite dev server: `http://localhost:5173`
- Express API server: `http://localhost:3001`

---

## 📡 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/info` | Returns server LAN IP, port, and maximum file size |
| `POST` | `/api/upload` | Uploads multipart files, generates share session |
| `GET` | `/api/share/:id` | Returns session info (checks expiration & password lock) |
| `POST` | `/api/share/:id/unlock` | Verifies password and returns access token |
| `GET` | `/api/share/:id/download/:fileId` | Streams single file attachment |
| `GET` | `/api/share/:id/download-all` | Streams dynamically compressed ZIP archive |

---

## 🗺️ Project Structure

```text
riuma-filedrop/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AboutModal.tsx      # LAN diagram & feature info
│   │   │   ├── DropZone.tsx        # Drag & drop upload area
│   │   │   ├── FileList.tsx        # Selected files stage list
│   │   │   ├── Header.tsx          # Brand, LAN IP status, About trigger
│   │   │   ├── ShareOptions.tsx    # Expiry selector & password toggle
│   │   │   ├── ShareResult.tsx     # QR code, copy link & countdown
│   │   │   └── UploadProgress.tsx  # Percentage, speed & ETA
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Main sender page
│   │   │   └── SharePage.tsx       # Recipient download page
│   │   ├── services/
│   │   │   └── api.ts              # API client & XHR upload progress
│   │   ├── utils/
│   │   │   └── format.ts           # Byte formatting & category detector
│   │   ├── App.tsx                 # Routing & state container
│   │   ├── index.css               # Utility modern dark aesthetic
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   ├── services/
│   │   │   ├── cleanup.js          # Timed expiration cleaner
│   │   │   └── storage.js          # File saving, metadata & path security
│   │   └── server.js               # Express application & endpoints
│   ├── uploads/                    # Isolated local file storage
│   └── package.json
├── package.json
└── README.md
```

---

## 📄 License

MIT © [Riuma](https://github.com/riuma)
