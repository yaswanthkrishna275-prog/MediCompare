import React, { useState } from 'react';
import { X, Key, CheckCircle2, AlertCircle, Loader2, ExternalLink, RefreshCw } from 'lucide-react';
import { ApiConfigStatus } from '../services/medicineDataTypes.ts';

interface ApiSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  configStatus: ApiConfigStatus | null;
  onRefreshStatus: () => void;
}

interface TestResult {
  success: boolean;
  message: string;
  resultsFound?: number;
  responseTimeMs?: number;
  details?: string;
}

export const ApiSetupModal: React.FC<ApiSetupModalProps> = ({
  isOpen,
  onClose,
  configStatus,
  onRefreshStatus,
}) => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/test-serpapi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      setTestResult(data);
      onRefreshStatus();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      setTestResult({
        success: false,
        message: `Network error while contacting test endpoint: ${msg}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                SerpApi Setup & Diagnostics
              </h3>
              <p className="text-xs text-slate-500">
                Configure live Google Shopping results for Indian pharmacies
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-sm text-slate-600">
          {/* Status Banner */}
          <div className={`p-4 rounded-xl border flex items-start gap-3 ${
            configStatus?.hasSerpApiKey
              ? 'bg-teal-50 border-teal-200 text-teal-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            {configStatus?.hasSerpApiKey ? (
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 text-xs">
              <p className="font-bold text-sm">
                {configStatus?.hasSerpApiKey
                  ? 'SERPAPI_API_KEY Configured'
                  : 'SERPAPI_API_KEY Not Detected'}
              </p>
              <p className="mt-1 leading-relaxed">
                {configStatus?.hasSerpApiKey ? (
                  <>
                    Live Google Shopping engine is active ({configStatus.provider}). Key preview: <code className="font-mono bg-teal-100 px-1 py-0.5 rounded">{configStatus.keyPrefix}</code>.
                  </>
                ) : (
                  <>
                    The server is currently operating with the built-in pharmaceutical demonstration catalog. Add your free SerpApi key to enable live real-time price queries across India.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Setup Instructions */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2">
              How to configure SERPAPI_API_KEY:
            </h4>
            <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-600">
              <li>
                Sign up for a free account at{' '}
                <a
                  href="https://serpapi.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-700 underline font-semibold inline-flex items-center gap-0.5"
                >
                  <span>serpapi.com</span>
                  <ExternalLink className="w-3 h-3" />
                </a>{' '}
                (includes 100 free searches/month).
              </li>
              <li>
                Copy your Private API Key from your SerpApi Dashboard.
              </li>
              <li>
                In your Google AI Studio workspace, open the <strong>Secrets</strong> panel (or edit your environment file) and set key name <code>SERPAPI_API_KEY</code> with your copied token.
              </li>
              <li>
                Click <strong>Test Connection</strong> below to verify the server can communicate with Google Shopping.
              </li>
            </ol>
          </div>

          {/* SerpApi Engine Parameters */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <h4 className="font-bold text-slate-800 mb-2">Configured Search Parameters (India)</h4>
            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div><span className="font-medium text-slate-700">engine:</span> google_shopping</div>
              <div><span className="font-medium text-slate-700">gl:</span> in (India)</div>
              <div><span className="font-medium text-slate-700">hl:</span> en (English)</div>
              <div><span className="font-medium text-slate-700">google_domain:</span> google.co.in</div>
              <div className="col-span-2"><span className="font-medium text-slate-700">location:</span> India</div>
            </div>
          </div>

          {/* Test Connection Button & Result */}
          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-xs text-slate-900">Live API Verification</p>
                <p className="text-xs text-slate-500">Sends a live test query to SerpApi</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRefreshStatus}
                  className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="Refresh status"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Testing...</span>
                    </>
                  ) : (
                    <span>Test Connection</span>
                  )}
                </button>
              </div>
            </div>

            {testResult && (
              <div className={`mt-3 p-3.5 rounded-lg border text-xs ${
                testResult.success
                  ? 'bg-teal-50 border-teal-200 text-teal-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                <p className="font-bold">{testResult.message}</p>
                {testResult.success && (
                  <div className="mt-1 flex items-center gap-3 text-slate-600">
                    <span>Results found: {testResult.resultsFound}</span>
                    <span>·</span>
                    <span>Latency: {testResult.responseTimeMs} ms</span>
                  </div>
                )}
                {testResult.details && (
                  <pre className="mt-2 p-2 bg-rose-100/60 rounded text-[10px] font-mono whitespace-pre-wrap">
                    {testResult.details}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
