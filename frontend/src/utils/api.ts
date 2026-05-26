import { authStorage } from './authStorage';

function resolveApiBaseUrl(): string {
  // 1. Check environment variable first
  if (import.meta.env.VITE_API_BASE_URL) {
    console.log('[API] Using VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
    return import.meta.env.VITE_API_BASE_URL;
  }

  // 2. In development, use Vite proxy
  if (import.meta.env.DEV) {
    console.log('[API] Using Vite dev proxy: /api');
    return '/api';
  }

  // 3. In production (packaged app), use current origin
  if (typeof window !== 'undefined' && window.location) {
    // If we're served from http://localhost:5100, use that
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      const url = `${window.location.protocol}//${window.location.host}/api`;
      console.log('[API] Using current origin:', url);
      return url;
    }
    // For relative API paths
    const url = `${window.location.origin}/api`;
    console.log('[API] Using origin:', url);
    return url;
  }

  // 4. Last resort
  const fallback = 'http://127.0.0.1:5100/api';
  console.log('[API] Using fallback:', fallback);
  return fallback;
}

export const API_BASE_URL = resolveApiBaseUrl();

async function parseJsonResponse(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries: number = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(0);
      lastError = error as Error;

      // Don't retry on certain errors
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        // Network error - might be worth retrying
        if (attempt < maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 500; // exponential backoff
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
      }

      throw error;
    }
  }

  throw lastError || new Error('Max retries exceeded');
}

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = authStorage.getToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetchWithRetry(url, { ...options, headers });

  if (res.status === 401 || res.status === 403) {
    authStorage.clearAll();
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    throw new Error('Session expired. Please login again.');
  }

  return res;
}

export const api = {
  healthCheck: async (): Promise<boolean> => {
    try {
      const res = await fetchWithRetry(`${API_BASE_URL}/health`, {}, 3);
      return res.ok;
    } catch {
      return false;
    }
  },

  login: async (username: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await parseJsonResponse(res);
    if (data.token) {
      authStorage.setToken(data.token);
    }
    return data;
  },

  logout: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/auth/logout`, { method: 'POST' });
    authStorage.clearAll();
    return parseJsonResponse(res);
  },

  getDashboardStats: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/dashboard/stats`);
    return parseJsonResponse(res);
  },

  getPatients: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/patients`);
    return parseJsonResponse(res);
  },

  getPatient: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/patients/${id}`);
    return parseJsonResponse(res);
  },

  createPatient: async (patient: Record<string, unknown>) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/patients`, {
      method: 'POST',
      body: JSON.stringify(patient),
    });
    return parseJsonResponse(res);
  },

  updatePatient: async (id: string, patient: Record<string, unknown>) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patient),
    });
    return parseJsonResponse(res);
  },

  deletePatient: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/patients/${id}`, { method: 'DELETE' });
    return parseJsonResponse(res);
  },

  getPatientVisits: async (patientId: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/visits/patient/${patientId}`);
    return parseJsonResponse(res);
  },

  createVisit: async (visit: Record<string, unknown>) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/visits`, {
      method: 'POST',
      body: JSON.stringify(visit),
    });
    return parseJsonResponse(res);
  },

  updateVisit: async (id: string, visit: Record<string, unknown>) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/visits/${id}`, {
      method: 'PUT',
      body: JSON.stringify(visit),
    });
    return parseJsonResponse(res);
  },

  deleteVisit: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/visits/${id}`, { method: 'DELETE' });
    return parseJsonResponse(res);
  },

  getPatientReports: async (patientId: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/reports/patient/${patientId}`);
    return parseJsonResponse(res);
  },

  uploadReport: async (patientId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetchWithAuth(`${API_BASE_URL}/reports/patient/${patientId}`, {
      method: 'POST',
      body: formData,
    });
    return parseJsonResponse(res);
  },

  deleteReport: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/reports/${id}`, { method: 'DELETE' });
    return parseJsonResponse(res);
  },

  searchPatients: async (query: string, type: string) => {
    const res = await fetchWithAuth(
      `${API_BASE_URL}/search/patients?query=${encodeURIComponent(query)}&type=${encodeURIComponent(type)}`
    );
    return parseJsonResponse(res);
  },

  createBackup: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/backup/create`, { method: 'POST' });
    return parseJsonResponse(res);
  },

  getBackups: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/backup`);
    return parseJsonResponse(res);
  },

  restoreBackup: async (backupFileName: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/backup/restore`, {
      method: 'POST',
      body: JSON.stringify({ backupFileName }),
    });
    return parseJsonResponse(res);
  },

  deleteBackup: async (backupFileName: string) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/backup/${encodeURIComponent(backupFileName)}`, {
      method: 'DELETE',
    });
    return parseJsonResponse(res);
  },

  importPatientsFile: async (file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = authStorage.getToken();
    const xhr = new XMLHttpRequest();

    return new Promise((resolve, reject) => {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener('load', () => {
        try {
          const data = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(data);
          } else {
            reject(new Error(data.error || data.message || 'Import failed'));
          }
        } catch {
          reject(new Error('Invalid server response'));
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Network error during import')));
      xhr.addEventListener('abort', () => reject(new Error('Import cancelled')));

      xhr.open('POST', `${API_BASE_URL}/import/patients`);
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    });
  },

  getCSVTemplate: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/import/template`);
    return parseJsonResponse(res);
  },

  getImportHistory: async () => {
    const res = await fetchWithAuth(`${API_BASE_URL}/import/history`);
    return parseJsonResponse(res);
  },

  downloadImportErrorReport: async (importLogId: number) => {
    const res = await fetchWithAuth(`${API_BASE_URL}/import/report/${importLogId}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `import-errors-${importLogId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  downloadImportErrorReportFile: async (fileName: string) => {
    const res = await fetchWithAuth(
      `${API_BASE_URL}/import/report-file/${encodeURIComponent(fileName)}`
    );
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  },
};
