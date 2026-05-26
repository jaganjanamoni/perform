import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';

interface StartupCheckerProps {
  children: React.ReactNode;
}

export const StartupChecker: React.FC<StartupCheckerProps> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        console.log(`[Startup] Checking backend health (attempt ${attempts + 1})...`);
        const isHealthy = await api.healthCheck();

        if (isHealthy) {
          console.log('[Startup] Backend is healthy, showing app');
          setIsReady(true);
          setError(null);
        } else {
          console.log('[Startup] Backend returned unhealthy status');
          setError('Backend service not responding. Retrying...');
          setAttempts((prev) => prev + 1);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.log('[Startup] Backend health check failed:', message);
        setError(`Waiting for backend... (${message})`);
        setAttempts((prev) => prev + 1);
      }
    };

    // Initial check
    checkBackend();

    // Retry every 500ms up to 40 attempts (20 seconds)
    if (!isReady && attempts < 40) {
      const timeout = setTimeout(checkBackend, 500);
      return () => clearTimeout(timeout);
    } else if (attempts >= 40 && !isReady) {
      setError(
        'Failed to connect to backend after 20 seconds. Please restart the application.'
      );
    }
  }, [isReady, attempts]);

  if (isReady) {
    return <>{children}</>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-lg shadow-xl max-w-md text-center">
        <div className="mb-6">
          <div className="inline-block">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Clinic Management System
        </h1>
        <p className="text-gray-600 mb-4">Initializing...</p>

        {error && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded mb-4">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="flex items-center justify-center gap-1">
          <div className="h-2 w-2 bg-blue-600 rounded-full animate-bounce"></div>
          <div className="h-2 w-2 bg-blue-600 rounded-full animate-bounce delay-100"></div>
          <div className="h-2 w-2 bg-blue-600 rounded-full animate-bounce delay-200"></div>
        </div>

        {attempts > 10 && !isReady && (
          <p className="text-xs text-gray-500 mt-4">
            Still connecting... Attempt {attempts}/40
          </p>
        )}
      </div>
    </div>
  );
};
