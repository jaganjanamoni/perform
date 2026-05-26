import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Database, Download, Upload, Trash2, FileSpreadsheet, History } from 'lucide-react';

interface Backup {
  fileName: string;
  filePath: string;
  size: number;
  createdAt: string;
  modifiedAt: string;
}

interface ImportLog {
  id: number;
  file_name: string;
  total_rows: number;
  imported_count: number;
  skipped_count: number;
  failed_count: number;
  status: string;
  error_report_path: string | null;
  created_at: string;
}

interface ImportFailure {
  row: number;
  status: string;
  message: string;
  full_name?: string;
  phone_number?: string;
}

interface ImportResult {
  success: boolean;
  message?: string;
  imported: number;
  skipped: number;
  failed: number;
  totalRows?: number;
  importLogId?: number;
  errorReportFile?: string;
  failures?: ImportFailure[];
}

const Settings = () => {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [importHistory, setImportHistory] = useState<ImportLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [lastImport, setLastImport] = useState<ImportResult | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [backupData, historyData] = await Promise.all([
        api.getBackups(),
        api.getImportHistory(),
      ]);
      if (backupData.success) setBackups(backupData.backups);
      if (historyData.success) setImportHistory(historyData.logs);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to load settings';
      setAlert({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    setIsCreating(true);
    setAlert(null);
    try {
      const response = await api.createBackup();
      if (response.success) {
        setAlert({ type: 'success', message: 'Backup created successfully' });
        loadData();
      }
    } catch (error: unknown) {
      setAlert({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to create backup',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleRestoreBackup = async (backupFileName: string) => {
    if (
      !window.confirm(
        'Restore this backup? Current data will be replaced. The app will reload.'
      )
    ) {
      return;
    }

    setIsRestoring(true);
    try {
      const response = await api.restoreBackup(backupFileName);
      if (response.success) {
        setAlert({ type: 'success', message: 'Backup restored. Reloading...' });
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error: unknown) {
      setAlert({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to restore backup',
      });
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDeleteBackup = async (backupFileName: string) => {
    if (!window.confirm('Delete this backup permanently?')) return;

    try {
      await api.deleteBackup(backupFileName);
      loadData();
    } catch (error: unknown) {
      setAlert({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to delete backup',
      });
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsImporting(true);
    setUploadProgress(0);
    setAlert(null);
    setLastImport(null);

    try {
      const response = (await api.importPatientsFile(selectedFile, setUploadProgress)) as ImportResult;

      setLastImport(response);

      if (response.success) {
        setAlert({
          type: response.failed > 0 ? 'info' : 'success',
          message:
            response.message ||
            `Imported ${response.imported}, skipped ${response.skipped}, failed ${response.failed}`,
        });
        setSelectedFile(null);
        loadData();
      } else {
        setAlert({
          type: 'error',
          message: response.message || 'Import failed',
        });
      }
    } catch (error: unknown) {
      setAlert({
        type: 'error',
        message: error instanceof Error ? error.message : 'Import failed — check server is running',
      });
    } finally {
      setIsImporting(false);
      setUploadProgress(0);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const data = await api.getCSVTemplate();
      if (data.success) {
        const template = data.template[0];
        const csvContent =
          Object.keys(template).join(',') + '\n' + Object.values(template).join(',');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'patients_template.csv';
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error: unknown) {
      setAlert({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to download template',
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Math.round((bytes / k ** i) * 100) / 100} ${sizes[i]}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Settings</h1>

      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      <div className="space-y-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Database className="w-6 h-6 mr-2" />
            Database Backup
          </h2>

          <p className="text-sm text-gray-600 mb-4">
            Automatic daily backups run when the app starts. You can also create manual backups anytime.
          </p>

          <button
            onClick={handleCreateBackup}
            disabled={isCreating}
            className="btn-primary disabled:opacity-50 flex items-center mb-6"
          >
            <Download className="w-5 h-5 mr-2" />
            {isCreating ? 'Creating Backup...' : 'Create Backup Now'}
          </button>

          <h3 className="text-lg font-medium text-gray-900 mb-3">Available Backups</h3>
          {backups.length === 0 ? (
            <p className="text-gray-500">No backups yet</p>
          ) : (
            <div className="space-y-3">
              {backups.map((backup) => (
                <div
                  key={backup.fileName}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{backup.fileName}</p>
                    <p className="text-sm text-gray-600">
                      {formatFileSize(backup.size)} • {new Date(backup.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleRestoreBackup(backup.fileName)}
                      disabled={isRestoring}
                      className="btn-primary disabled:opacity-50 flex items-center text-sm"
                    >
                      <Upload className="w-4 h-4 mr-1" />
                      Restore
                    </button>
                    <button
                      onClick={() => handleDeleteBackup(backup.fileName)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      aria-label="Delete backup"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <FileSpreadsheet className="w-6 h-6 mr-2" />
            Import Patients (CSV / Excel)
          </h2>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900 mb-4">
            <p className="font-medium mb-2">Smart import features:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Supports .csv, .xlsx, .xls — flexible column names</li>
              <li>Empty rows skipped; missing fields allowed</li>
              <li>Duplicate detection by phone or name + age</li>
              <li>Failed rows do not stop the rest of the import</li>
              <li>Download error report after import</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <button onClick={handleDownloadTemplate} className="btn-secondary flex items-center">
              <Download className="w-5 h-5 mr-2" />
              Download Template
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select file (max 15 MB)
            </label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="input-field"
              disabled={isImporting}
            />
            {selectedFile && (
              <p className="text-sm text-gray-600 mt-2">
                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </p>
            )}
          </div>

          {isImporting && (
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Uploading & processing...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(uploadProgress, 5)}%` }}
                />
              </div>
            </div>
          )}

          <button
            onClick={handleImport}
            disabled={!selectedFile || isImporting}
            className="btn-primary disabled:opacity-50 flex items-center"
          >
            <Upload className="w-5 h-5 mr-2" />
            {isImporting ? 'Importing...' : 'Start Import'}
          </button>

          {lastImport?.success && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 bg-green-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-green-700">{lastImport.imported}</p>
                <p className="text-xs text-green-800">Imported</p>
              </div>
              <div className="p-3 bg-amber-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-amber-700">{lastImport.skipped}</p>
                <p className="text-xs text-amber-800">Skipped</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-red-700">{lastImport.failed}</p>
                <p className="text-xs text-red-800">Failed</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-700">{lastImport.totalRows ?? 0}</p>
                <p className="text-xs text-gray-800">Data rows</p>
              </div>
            </div>
          )}

          {lastImport?.failures && lastImport.failures.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-900 mb-2">Failed rows (sample)</h4>
              <div className="max-h-48 overflow-auto border rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Row</th>
                      <th className="px-3 py-2 text-left">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lastImport.failures.slice(0, 20).map((f, i) => (
                      <tr key={i} className="border-t">
                        <td className="px-3 py-2">{f.row}</td>
                        <td className="px-3 py-2 text-red-700">{f.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {lastImport?.importLogId && (lastImport.failed > 0 || lastImport.skipped > 0) && (
            <button
              type="button"
              className="btn-secondary mt-4 flex items-center"
              onClick={() => api.downloadImportErrorReport(lastImport.importLogId!)}
            >
              <Download className="w-4 h-4 mr-2" />
              Download Error Report
            </button>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <History className="w-6 h-6 mr-2" />
            Import History
          </h2>

          {importHistory.length === 0 ? (
            <p className="text-gray-500">No imports yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">File</th>
                    <th className="px-3 py-2 text-left">Status</th>
                    <th className="px-3 py-2 text-right">OK</th>
                    <th className="px-3 py-2 text-right">Skip</th>
                    <th className="px-3 py-2 text-right">Fail</th>
                    <th className="px-3 py-2 text-left">Report</th>
                  </tr>
                </thead>
                <tbody>
                  {importHistory.map((log) => (
                    <tr key={log.id} className="border-t">
                      <td className="px-3 py-2 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-3 py-2">{log.file_name}</td>
                      <td className="px-3 py-2 capitalize">{log.status}</td>
                      <td className="px-3 py-2 text-right text-green-700">{log.imported_count}</td>
                      <td className="px-3 py-2 text-right text-amber-700">{log.skipped_count}</td>
                      <td className="px-3 py-2 text-right text-red-700">{log.failed_count}</td>
                      <td className="px-3 py-2">
                        {log.error_report_path ? (
                          <button
                            type="button"
                            className="text-primary-600 hover:underline"
                            onClick={() => api.downloadImportErrorReport(log.id)}
                          >
                            Download
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">System Information</h2>
          <div className="space-y-2 text-gray-600 text-sm">
            <p>All data is stored locally — no internet required</p>
            <p>Database: AppData / database / clinic.db</p>
            <p>Uploads: AppData / uploads</p>
            <p>Backups: AppData / backups (includes daily auto-backup)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
