const fs = require('fs');
const path = require('path');
const { getTempDir, ensureDir } = require('./paths');

class Logger {
  constructor() {
    this.logDir = path.join(getTempDir(), 'logs');
    ensureDir(this.logDir);
    this.logFile = path.join(this.logDir, `clinic-${new Date().toISOString().split('T')[0]}.log`);
  }

  formatLog(level, message, data = null) {
    const timestamp = new Date().toISOString();
    let logEntry = `[${timestamp}] [${level}] ${message}`;
    if (data) {
      logEntry += ` ${JSON.stringify(data)}`;
    }
    return logEntry;
  }

  writeLog(entry) {
    try {
      fs.appendFileSync(this.logFile, entry + '\n', 'utf8');
    } catch (err) {
      console.error('Failed to write to log file:', err.message);
    }
  }

  info(message, data) {
    const entry = this.formatLog('INFO', message, data);
    console.log(entry);
    this.writeLog(entry);
  }

  warn(message, data) {
    const entry = this.formatLog('WARN', message, data);
    console.warn(entry);
    this.writeLog(entry);
  }

  error(message, data) {
    const entry = this.formatLog('ERROR', message, data);
    console.error(entry);
    this.writeLog(entry);
  }

  debug(message, data) {
    const entry = this.formatLog('DEBUG', message, data);
    if (process.env.DEBUG) {
      console.log(entry);
    }
    this.writeLog(entry);
  }

  logApiCall(method, path, statusCode, duration) {
    this.info(`API Call: ${method} ${path}`, { statusCode, durationMs: duration });
  }

  logError(message, error) {
    this.error(message, {
      message: error.message,
      stack: error.stack,
    });
  }

  cleanOldLogs(daysToKeep = 7) {
    try {
      const now = Date.now();
      const cutoff = now - daysToKeep * 24 * 60 * 60 * 1000;

      const files = fs.readdirSync(this.logDir);
      files.forEach((file) => {
        const filePath = path.join(this.logDir, file);
        const stats = fs.statSync(filePath);
        if (stats.mtimeMs < cutoff) {
          fs.unlinkSync(filePath);
          this.info(`Cleaned old log file: ${file}`);
        }
      });
    } catch (err) {
      this.error('Failed to clean old logs', { message: err.message });
    }
  }
}

module.exports = new Logger();
