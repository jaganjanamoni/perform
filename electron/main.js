const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

const isDev = !app.isPackaged;
const userDataPath = app.getPath('userData');
process.env.ELECTRON_USER_DATA = path.join(userDataPath, 'database');

const requiredDirs = [
  path.join(userDataPath, 'database'),
  path.join(userDataPath, 'uploads'),
  path.join(userDataPath, 'backups'),
  path.join(userDataPath, 'temp'),
  path.join(userDataPath, 'temp', 'import-reports'),
];

requiredDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

function getBackendPath() {
  if (isDev) {
    return path.join(__dirname, '..', 'backend');
  }
  // In production, the backend is unpacked by asarUnpack directive
  const unpackedPath = path.join(process.resourcesPath, 'app.asar.unpacked', 'backend');
  if (fs.existsSync(unpackedPath)) {
    return unpackedPath;
  }
  // Fallback for different .asar layout
  return path.join(process.resourcesPath, 'backend');
}

function getBackendScript() {
  const backendPath = getBackendPath();
  return path.join(backendPath, 'server.js');
}

function getFrontendDistPath() {
  if (isDev) {
    return path.join(__dirname, '..', 'frontend', 'dist');
  }
  return path.join(process.resourcesPath, 'frontend', 'dist');
}

const DEFAULT_BACKEND_PORT = parseInt(process.env.PORT, 10) || 5100;
const BACKEND_HOST = '127.0.0.1';
const BACKEND_PORTS = [DEFAULT_BACKEND_PORT, DEFAULT_BACKEND_PORT + 1, DEFAULT_BACKEND_PORT + 2, DEFAULT_BACKEND_PORT + 3];
let currentBackendPort = DEFAULT_BACKEND_PORT;

function getBackendUrl(port = currentBackendPort) {
  return `http://${BACKEND_HOST}:${port}`;
}

function getBackendHealthUrl(port = currentBackendPort) {
  return `${getBackendUrl(port)}/api/health`;
}

function waitForBackend(port, maxAttempts = 40) {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const check = () => {
      const req = http.get(getBackendHealthUrl(port), (res) => {
        res.resume();
        if (res.statusCode === 200) {
          resolve();
        } else {
          retry();
        }
      });

      req.on('error', retry);
      req.setTimeout(2000, () => {
        req.destroy();
        retry();
      });
    };

    const retry = () => {
      attempts += 1;
      if (attempts >= maxAttempts) {
        reject(new Error(`Backend did not become ready on port ${port}`));
        return;
      }
      setTimeout(check, 500);
    };

    check();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
      // Additional security settings
      sandbox: true,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    title: 'Clinic Management System',
    show: false,
  });

  const startUrl = isDev ? 'http://localhost:3000' : `http://127.0.0.1:${currentBackendPort}`;

  console.log(`[Window] Loading URL: ${startUrl}`);
  mainWindow.loadURL(startUrl).catch((err) => {
    console.error(`[Window] Failed to load URL: ${err.message}`);
  });

  mainWindow.once('ready-to-show', () => {
    console.log('[Window] Showing main window');
    mainWindow.show();
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error(`[Window] Failed to load (code ${errorCode}): ${errorDescription}`);
  });

  mainWindow.webContents.on('crashed', () => {
    console.error('[Window] Renderer process crashed');
    const { dialog } = require('electron');
    dialog.showErrorBox('Renderer Error', 'The application renderer process has crashed. Please restart the application.');
  });

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createBackendProcess(port, backendPath, serverScript, frontendDist) {

  console.log(`Starting backend with Electron Node runtime`);
  console.log(`Backend script: ${serverScript}`);

  backendProcess = spawn(process.execPath, [serverScript], {
    cwd: backendPath,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    detached: false,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(port),
      FRONTEND_DIST: frontendDist,
      ELECTRON_USER_DATA: process.env.ELECTRON_USER_DATA,
      JWT_SECRET: process.env.JWT_SECRET || 'clinic-offline-jwt-secret-v1',
      ELECTRON_RUN_AS_NODE: '1'
    },
  });

  backendProcess.stdout?.on('data', (data) => {
    console.log(`[backend:${port}] ${data.toString().trim()}`);
  });

  backendProcess.stderr?.on('data', (data) => {
    console.error(`[backend:${port}] ${data.toString().trim()}`);
  });

  backendProcess.on('error', (err) => {
    console.error('Backend process error:', err);
  });

  return backendProcess;
}

async function startBackend() {
  if (isDev) {
    return waitForBackend(DEFAULT_BACKEND_PORT);
  }

  const backendPath = getBackendPath();
  const serverScript = getBackendScript();
  const frontendDist = getFrontendDistPath();

  console.log('Starting backend from:', serverScript);
  console.log('Backend cwd:', backendPath);
  console.log('Frontend dist:', frontendDist);
  console.log('Trying backend ports:', BACKEND_PORTS.join(', '));

  let lastError = null;

  for (const port of BACKEND_PORTS) {
    currentBackendPort = port;
    console.log(`Attempting backend on port ${port}...`);

    createBackendProcess(port, backendPath, serverScript, frontendDist);

    const backendProcessFailure = new Promise((_, reject) => {
      backendProcess.on('error', (error) => {
        reject(new Error(`Backend process failed to start on port ${port}: ${error.message}`));
      });
      backendProcess.on('close', (code, signal) => {
        reject(new Error(`Backend process exited on port ${port} with code=${code} signal=${signal}`));
      });
    });

    try {
      await Promise.race([waitForBackend(port), backendProcessFailure]);
      console.log(`Backend is ready on port ${port}`);
      return;
    } catch (error) {
      lastError = error;
      console.error(`Backend failed on port ${port}: ${error.message}`);
      if (backendProcess) {
        backendProcess.kill();
        backendProcess = null;
      }
    }
  }

  throw new Error(
    `Could not start backend on ports ${BACKEND_PORTS.join(', ')}. Last error: ${lastError?.message || 'unknown'}.`
  );
}

ipcMain.handle('get-user-data-path', () => userDataPath);
ipcMain.handle('get-uploads-path', () => path.join(userDataPath, 'uploads'));
ipcMain.handle('get-backups-path', () => path.join(userDataPath, 'backups'));
ipcMain.handle('get-app-version', () => app.getVersion());

ipcMain.handle('open-external', (event, url) => {
  const { shell } = require('electron');
  shell.openExternal(url);
});

app.whenReady().then(async () => {
  try {
    await startBackend();
    createWindow();
  } catch (error) {
    console.error(error.message);
    const { dialog } = require('electron');
    dialog.showErrorBox(
      'Startup Error',
      `Could not start the clinic server.\n\n${error.message}\n\nTried ports: ${BACKEND_PORTS.join(', ')}.\n` +
      'If another copy is running, close it first.\n' +
      'Or set PORT to a different port before launching the app.'
    );
    app.quit();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (backendProcess) {
      backendProcess.kill();
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
});

app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
});
