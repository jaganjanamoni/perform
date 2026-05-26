const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const pkg = require(path.join(rootDir, 'package.json'));
const productName = pkg.build?.productName || pkg.productName || pkg.name;
const version = pkg.version;
const distDir = path.join(rootDir, 'dist');
const installerName = `${productName}-${version}-win-x64.exe`;
const portableName = `${productName}-${version}-Portable.exe`;
const installerPath = path.join(distDir, installerName);
const portablePath = path.join(distDir, portableName);
const windowsAppPath = path.join(distDir, 'win-unpacked', `${productName}.exe`);

function assertExists(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Expected file not found: ${filePath}`);
  }
  console.log(`OK: Found ${filePath}`);
}

function launchAndVerify(exePath, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const proc = spawn(exePath, [], {
      windowsHide: true,
      detached: false,
      stdio: 'ignore',
    });

    proc.on('error', (error) => {
      reject(new Error(`Failed to launch ${exePath}: ${error.message}`));
    });

    let completed = false;

    const cleanup = () => {
      if (completed) return;
      completed = true;
      if (proc.pid) {
        try {
          process.kill(proc.pid);
        } catch {
          spawn('taskkill', ['/PID', String(proc.pid), '/F', '/T'], {
            windowsHide: true,
            stdio: 'ignore',
          });
        }
      }
    };

    proc.on('exit', (code, signal) => {
      if (completed) return;
      completed = true;
      if (code === 0 || code === null) {
        resolve();
      } else {
        reject(new Error(`Process exited early with code=${code} signal=${signal}`));
      }
    });

    setTimeout(() => {
      if (!completed) {
        cleanup();
        resolve();
      }
    }, timeoutMs);
  });
}

(async () => {
  try {
    console.log('Checking dist artifacts...');
    assertExists(distDir);
    assertExists(installerPath);
    assertExists(portablePath);

    if (process.platform === 'win32') {
      assertExists(windowsAppPath);
      console.log('Launching unpacked Windows app for smoke validation...');
      await launchAndVerify(windowsAppPath, 5000);
      console.log('OK: Packaged app launched successfully and was terminated cleanly.');
    } else {
      console.log('Skipping executable launch: only Windows app smoke test is supported.');
    }

    console.log('DIST VALIDATION PASSED');
    process.exit(0);
  } catch (error) {
    console.error('DIST VALIDATION FAILED:', error.message);
    process.exit(1);
  }
})();
