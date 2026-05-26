# Annapurana Clinic — Production Build & Client Delivery Guide

## Prerequisites (developer machine only)

- **Node.js 20** (LTS) — required for `better-sqlite3` native module  
  Use `.nvmrc` or install from https://nodejs.org/
- Windows 10/11 for building Windows installers
- ~2 GB free disk space

Clients **do not** need Node.js. They only run the built `.exe`.

---

## 1. First-time setup

```powershell
cd c:\Users\hp\annapurana_clinic
npm run install:all
```

Place your app icon at `assets/icon.ico` (256×256 recommended).  
If missing, the build still works but uses the default Electron icon.

---

## 2. Development

```powershell
$env:PATH = "C:\nodejs1\node-v20.19.2-win-x64;" + $env:PATH
npm run dev
```

- Frontend: http://localhost:3000  
- API: http://127.0.0.1:5000/api/health  
- Login: `admin` / `admin123` (change after first login)

---

## 3. Build Windows EXE (installer + portable)

```powershell
npm run build
```

Output folder: `dist/`

| Artifact | Description |
|----------|-------------|
| `Annapurana Clinic-1.0.0-win-x64.exe` | NSIS installer (recommended for clients) |
| `Annapurana Clinic-1.0.0-Portable.exe` | Portable — no install, run from USB |

Build only portable:

```powershell
npm run build:portable
```

Build only installer:

```powershell
npm run build:installer
```

---

## 4. How the packaged app works

1. User double-clicks the EXE.  
2. Electron starts the embedded backend using **Electron as Node** (`ELECTRON_RUN_AS_NODE`) — no separate Node install.  
3. Backend serves API + React UI on `http://127.0.0.1:5000`.  
4. SQLite database is created under:  
   `%APPDATA%\clinic-management-system\` (or product name folder)  
   - `database/clinic.db`  
   - `uploads/`  
   - `backups/` (manual + daily auto-backup)

---

## 5. Deliver to client

### Option A — Installer (recommended)

1. Copy `dist\Annapurana Clinic-*-win-x64.exe` to USB or share link.  
2. Client runs installer → desktop shortcut created.  
3. Provide `README_CLIENT.md` with default login and backup instructions.

### Option B — Portable

1. Copy `dist\Annapurana Clinic-*-Portable.exe`.  
2. Client places it anywhere and double-clicks.

### Include with delivery

- Default login: `admin` / `admin123` (ask client to change password)  
- Note: 100% offline — no internet required  
- Data location: `%APPDATA%\<app name>\`

---

## 6. Folder structure (production)

```
annapurana_clinic/
├── electron/           # Main process, spawns backend
├── backend/            # Express API + SQLite
│   ├── config/         # database.js, paths.js
│   ├── services/       # importService, backupScheduler
│   ├── controllers/
│   ├── routes/
│   └── middleware/     # JWT auth
├── frontend/           # React + Vite
│   └── src/
├── assets/             # icon.ico for builds
├── dist/               # Built installers (after npm run build)
└── BUILD_GUIDE.md
```

---

## 7. Import system (for support)

- Formats: `.csv`, `.xlsx`, `.xls`  
- Flexible column names (`name`, `patient_name`, `mobile`, etc.)  
- Duplicates skipped by phone or name+age  
- Per-row errors do not stop import  
- History + error CSV: **Settings → Import History**

---

## 8. Troubleshooting builds

| Issue | Fix |
|-------|-----|
| `better-sqlite3` error | Use Node 20: `node -v` should show v20.x |
| Port 5000 in use | Close other running copies of the app |
| Blank screen in EXE | Rebuild after `npm run frontend:build`; check backend logs |
| Icon missing | Add `assets/icon.ico` and rebuild |

---

## 9. Security notes

- Passwords hashed with bcrypt  
- API protected with JWT after login  
- Electron: `contextIsolation`, no `nodeIntegration`  
- SQL: parameterized queries via `better-sqlite3`

---

## 10. Quick command reference

```powershell
npm run install:all    # Install all dependencies
npm run dev            # Dev mode
npm run frontend:build # Build React only
npm run build          # Full Windows installer + portable
npm run web            # Browser dev (no Electron)
```
